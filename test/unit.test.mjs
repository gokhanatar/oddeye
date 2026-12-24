import { verdict } from '../site/js/verdict.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cloneTarget, isAddress, isContractCode, selectorsIn, toText, wordToAddress } from '../site/js/decode.js';
import { assess } from '../site/js/assess.js';
import { DEAD, HAS_ROLE, POWERS, TRANSFER, ZERO } from '../site/js/config.js';
import { t } from '../site/js/i18n.js';
import { ScanError, scan } from '../site/js/scan.js';
import { CHAINS } from '../site/js/config.js';
import { isAnswer, readContract, readHolders, readMarket } from '../site/js/sources.js';
import { readQuery, shareUrl } from '../site/js/share.js';
import { buyLinks, trackLinks } from '../site/js/token.js';
import en from '../site/locales/en.js';

const ids = (list) => list.map((n) => n.id);
const contract = (over = {}) => ({ owner: null, ownerIsContract: false, logic: null, upgradeable: false, selectors: new Set([TRANSFER]), ...over });
const judge = (over, rest = {}) => assess({ contract: contract(over), ...rest });
const failed = { error: 'down' };

test('address format', () => {
  assert.ok(isAddress('0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE'));
  for (const bad of ['', '0x12', '95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE', '0xZZaD61b0a150d79219dCF64E1E6Cc01f0B64C4cE']) assert.ok(!isAddress(bad));
});

test('selectors come from PUSH4 only, not from data inside PUSH32', () => {
  assert.deepEqual([...selectorsIn('0x6340c10f1914')], ['40c10f19']);
  assert.equal(selectorsIn(`0x7f6340c10f19${'00'.repeat(27)}`).size, 0);
});

test('reads string and bytes32 names', () => {
  const word = (n) => n.toString(16).padStart(64, '0');
  assert.equal(toText(`0x${word(32)}${word(4)}${'53484942'.padEnd(64, '0')}`), 'SHIB');
  assert.equal(toText(`0x${'4d4b52'.padEnd(64, '0')}`), 'MKR');
  assert.equal(toText('0x'), null);
});

test('address words, clones and EIP-7702 wallets', () => {
  assert.equal(wordToAddress(`0x${'0'.repeat(64)}`), ZERO);
  assert.equal(wordToAddress('0x'), null);
  const target = 'ab'.repeat(20);
  assert.equal(cloneTarget(`0x363d3d373d3d3d363d73${target}5af43d82803e903d91602b57fd5bf3`), `0x${target}`);
  assert.equal(isContractCode(`0xef0100${target}`), false);
  assert.equal(isContractCode('0x6080'), true);
});

test('a clean contract gets good signs and no risk', () => {
  const r = judge();
  assert.deepEqual(r.risks, []);
  assert.ok(ids(r.good).includes('noOwner') && ids(r.good).includes('mintMissing'));
});

test('every known power is reported as a risk', () => {
  for (const [power, table] of Object.entries(POWERS)) for (const selector of Object.keys(table)) {
    const r = judge({ selectors: new Set([TRANSFER, selector]) });
    assert.ok(ids(r.risks).includes(`${power}Found`));
    assert.ok(!ids(r.good).includes('noOwner'));
  }
});

test('unreadable code never earns a good sign', () => {
  const r = judge({ selectors: new Set() });
  assert.deepEqual(r.good, []);
  assert.ok(ids(r.unknown).includes('codeUnreadable'));
});

test('an empty owner is good only when no power is left', () => {
  assert.ok(ids(judge({ owner: DEAD }).good).includes('renounced'));
  const r = judge({ owner: ZERO, selectors: new Set([TRANSFER, '40c10f19']) });
  assert.ok(!ids(r.good).includes('renounced') && ids(r.unknown).includes('renouncedWithPowers'));
});

test('failed sources become open questions', () => {
  const r = judge({}, { market: failed, trade: failed, holders: failed });
  for (const id of ['marketUnknown', 'sellUnknown', 'holdersUnknown']) assert.ok(ids(r.unknown).includes(id));
});

test('market, trade and holder limits', () => {
  const trade = (o) => ({ value: { simulated: true, canSell: true, buyTax: 0, sellTax: 0, ...o } });
  const market = (liquidityUsd, ageDays) => ({ value: { listed: true, liquidityUsd, ageDays } });
  assert.ok(ids(judge({}, { trade: trade({ canSell: false }) }).risks).includes('cannotSell'));
  assert.ok(ids(judge({}, { trade: trade({ sellTax: 99 }) }).risks).includes('highTax'));
  assert.ok(ids(judge({}, { trade: trade({ sellTax: null }) }).unknown).includes('taxUnknown'));
  assert.deepEqual(ids(judge({}, { market: market(500, 1) }).risks), ['lowLiquidity', 'newToken']);
  assert.ok(ids(judge({}, { market: { value: { listed: false } } }).risks).includes('notListed'));
  assert.ok(ids(judge({}, { holders: { value: { topWalletsPercent: 80 } } }).risks).includes('concentrated'));
});

test('every note the code can produce has text', async () => {
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('../site/js/assess.js', import.meta.url), 'utf8');
  const literal = [...source.matchAll(/note\((?:[^'()]*\? )?'(\w+)'(?: : '(\w+)')?/g)].flatMap((m) => [m[1], m[2]].filter(Boolean));
  const powers = Object.keys(POWERS).flatMap((p) => [`${p}Found`, `${p}Missing`]);
  assert.ok(literal.length > 20);
  for (const id of [...literal, ...powers]) assert.ok(en.notes[id], `no text for ${id}`);
});

test('every data-t key in the page exists', async () => {
  const { readFile } = await import('node:fs/promises');
  const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
  for (const [, key] of html.matchAll(/data-t="([^"]+)"/g)) assert.ok(t(key));
});

test('bad input stops before any network call', async () => {
  await assert.rejects(scan('base', 'hello'), (e) => e instanceof ScanError && e.code === 'badAddress');
  await assert.rejects(scan('solana', DEAD), (e) => e.code === 'badChain');
});

test('roles are a risk, except in a token that the Clanker v5 factory confirms', () => {
  const selectors = new Set([TRANSFER, HAS_ROLE]);
  const plain = judge({ selectors, clanker: null });
  assert.ok(ids(plain.risks).includes('rolesFound') && ids(plain.unknown).includes('lockUnknown'));
  const open = judge({ selectors, clanker: { metadataLocked: false } });
  assert.deepEqual(open.risks, []);
  assert.ok(ids(open.good).includes('launchLocked') && ids(open.unknown).includes('metadataEditable'));
  assert.ok(!ids(open.unknown).includes('lockUnknown'));
  assert.ok(ids(judge({ selectors, clanker: { metadataLocked: true } }).good).includes('metadataLocked'));
});

test('a Clanker token with a mint function is still a risk', () => {
  assert.ok(ids(judge({ selectors: new Set([TRANSFER, '40c10f19']), clanker: { metadataLocked: true } }).risks).includes('mintFound'));
});

test('shared links round-trip and bad links are ignored', () => {
  const address = '0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE';
  const url = shareUrl('https://example.com/oddeye/?old=1#token', 'ethereum', address);
  assert.equal(url, `https://example.com/oddeye/?chain=ethereum&address=${address}`);
  assert.deepEqual(readQuery(new URL(url).search), { chain: 'ethereum', address });
  for (const bad of ['', '?chain=ethereum', `?chain=toString&address=${address}`, '?chain=base&address=<b>']) assert.equal(readQuery(bad), null);
});

test('buy links exist only when the token has an address', () => {
  assert.deepEqual([...buyLinks(null), ...trackLinks(null)], []);
  assert.ok([...buyLinks('0xabc'), ...trackLinks('0xabc')].every(([key, href]) => en.buy[key] && href.endsWith('/0xabc')));
});

test('code that can be replaced never gets a good sign for a missing power', () => {
  const r = judge({ selectors: new Set([TRANSFER]), upgradeable: true, logic: DEAD });
  assert.ok(!ids(r.good).some((id) => id.endsWith('Missing')));
  assert.ok(ids(r.unknown).includes('missingToday'));
});

test('the verdict answers the title question and stays careful', () => {
  const notes = (...list) => list.map((id) => ({ id }));
  const calm = notes('canSell', 'pauseMissing', 'blockMissing', 'notUpgradeable');
  assert.equal(verdict({ good: calm, risks: [] }).id, 'clear');
  assert.equal(verdict({ good: calm, risks: notes('rolesFound') }).id, 'open');
  assert.equal(verdict({ good: calm.slice(1), risks: [] }).id, 'untested');
  assert.equal(verdict({ good: calm.slice(0, 3), risks: [] }).id, 'open');
  assert.equal(verdict({ good: calm, risks: notes('cannotSell') }).id, 'trap');
  const found = verdict({ good: [], risks: notes('pauseFound', 'upgradeable') });
  assert.deepEqual(found, { id: 'ways', ways: ['pause', 'replace'] });
  for (const id of ['trap', 'ways', 'clear', 'untested', 'open']) assert.ok(en.result.verdict[id]);
  for (const way of ['pause', 'block', 'replace']) assert.ok(en.result.ways[way]);
});

/** Runs work with a fake network. `reply` gets the address and the body. */
async function withNet(reply, work) {
  const real = globalThis.fetch;
  globalThis.fetch = async (url, init) => Response.json(reply(String(url), init?.body ? JSON.parse(init.body) : null));
  try { return await work(); } finally { globalThis.fetch = real; }
}
const ADDRESS = `0x${'12'.repeat(20)}`;
const word = (n) => `0x${BigInt(n).toString(16).padStart(64, '0')}`;
const node = (over) => (url, body) => body.map(({ id, method, params }) => ({ id, ...(method === 'eth_getCode' ? { result: '0x63a9059cbb14' } : method === 'eth_getStorageAt' ? { result: word(0) } : over(params[0]?.data ?? '') ?? { error: { code: 3, message: 'execution reverted' } }) }));

test('a busy node is not the same as a contract that says no', async () => {
  assert.ok(isAnswer({ result: '0x' }) && isAnswer({ error: { code: 3 } }) && isAnswer({ error: { code: -32000, message: 'execution reverted' } }));
  for (const item of [undefined, {}, { result: null }, { error: { code: -32005, message: 'rate limit exceeded' } }]) assert.ok(!isAnswer(item));
  const busy = (data) => (data.startsWith('0x8da5cb5b') ? { error: { code: -32005, message: 'rate limit exceeded' } } : null);
  await assert.rejects(withNet(node(busy), () => readContract(CHAINS.ethereum, ADDRESS)));
  assert.equal((await withNet(node(() => null), () => readContract(CHAINS.ethereum, ADDRESS))).owner, null);
});

test('a trick with the decimals cannot stop the check', async () => {
  const huge = (data) => (data.startsWith('0x313ce567') ? { result: `0x${'f'.repeat(64)}` } : null);
  await withNet(node(huge), () => scan('ethereum', ADDRESS)).then(() => {}, (error) => assert.ok(error instanceof ScanError));
});

test('market data without a pool size is not a small pool', async () => {
  const pair = { chainId: 'ethereum', baseToken: { address: ADDRESS }, pairCreatedAt: 1 };
  await assert.rejects(withNet(() => ({ pairs: [pair] }), () => readMarket(CHAINS.ethereum, ADDRESS)));
  await assert.rejects(withNet(() => [pair], () => readMarket(CHAINS.ethereum, ADDRESS)));
});

test('holders: pools and burned coins do not count, unknown contracts do', async () => {
  const read = (holders) => withNet(() => ({ code: 1, result: { [ADDRESS]: { holders, dex: [{ pair: '0xPOOL' }] } } }), () => readHolders(CHAINS.ethereum, ADDRESS));
  const r = await read([{ address: '0xpool', is_contract: 1, is_locked: 0, percent: '0.5' }, { address: DEAD, is_contract: 0, is_locked: 0, percent: '0.1' }, { address: '0xsafe', is_contract: 1, is_locked: 0, percent: '0.3' }, { address: '0xme', is_contract: 0, is_locked: 0, percent: '0.05' }]);
  assert.deepEqual([r.topWalletsPercent, r.contractsPercent], [5, 30]);
  await assert.rejects(read([{ address: '0xme', percent: '0.9' }]));
  const notes = judge({}, { holders: { value: r } });
  assert.ok(ids(notes.unknown).includes('contractHolders') && !ids(notes.good).includes('spread'));
});

test('a name cannot hide marks that turn or join the text', () => {
  const hex = Buffer.from('US\u202EDC\u200B\u0007').toString('hex').padEnd(64, '0');
  assert.equal(toText(`0x${hex}`), 'USDC');
});
