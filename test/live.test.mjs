// Real tokens on real networks. Needs internet. The cases run at the same time.
import { COINS } from '../site/js/pay.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { scan } from '../site/js/scan.js';

const CASES = [
  ['SHIB has no hidden powers', 'ethereum', '0x95aD61b0a150d79219dCF64E1E6Cc01f0B64C4cE', { good: ['noOwner', 'notUpgradeable', 'mintMissing'], risks: [] }],
  ['PEPE gave up control', 'ethereum', '0x6982508145454Ce325dDbE47a25d4ec3d2311933', { good: ['renounced'], risks: [] }],
  ['USDC on Base can be replaced, minted, paused and blocked', 'base', '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', { good: [], risks: ['upgradeable', 'mintFound', 'pauseFound', 'blockFound'] }],
  ['USDT can be minted, paused and blocked, and has real liquidity', 'ethereum', '0xdAC17F958D2ee523a2206206994597C13D831ec7', { good: ['goodLiquidity'], risks: ['mintFound', 'pauseFound', 'blockFound'] }],
  ['CAKE can be minted', 'bnb', '0x0E09FaBB73Bd3Ade0a17ECC321fD13a19e81cE82', { good: [], risks: ['mintFound'] }],
  ['a Clanker v5 token has locked launch liquidity and no owner', 'base', '0xb334eC47d648f1874f6DcA64706A5cC6cd5eCccc', { good: ['launchLocked', 'noOwner'], risks: [] }],
];
test('live scans', { concurrency: true }, async (group) => {
  await Promise.all(CASES.map(([title, chain, address, want]) => group.test(title, async () => {
    const result = await scan(chain, address);
    for (const side of ['good', 'risks']) for (const id of want[side]) {
      assert.ok(result[side].some((n) => n.id === id), `${id} missing from ${side}: ${result[side].map((n) => n.id)}`);
    }
  })));
  await group.test('an empty address is refused', () => assert.rejects(scan('base', `0x${'1'.padStart(40, '0')}`), (e) => e.code === 'noContract'));
});

test('Relay knows every network in the list and our Bitcoin code is its own', async () => {
  const response = await fetch('https://api.relay.link/chains', { signal: AbortSignal.timeout(25_000) });
  const { chains } = await response.json();
  const byId = new Map(chains.map((chain) => [chain.id, chain]));
  for (const [key, coin] of Object.entries(COINS)) assert.ok(byId.has(coin.relayChain), key);
  assert.equal(COINS.btc.relayToken, byId.get(COINS.btc.relayChain).currency.address);
});
