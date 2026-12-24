import test from 'node:test';
import assert from 'node:assert/strict';
import { checkLaunch } from '../cli/launch-check.mjs';
import { COINS, kyberLink, payLink, rankServices } from '../site/js/pay.js';
import en from '../site/locales/en.js';
import { readAmount, toWei } from '../cli/quotes.mjs';

const token = (tax = {}) => ({
  name: 'ODDEYE', symbol: 'ODDEYE', chain_id: 8453, supply: '1000000000000000000000000000', tx_hash: '0x1', starting_market_cap: 4008.97,
  pool_config: { pairedToken: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' },
  factory_address: '0x572e88D3cD7f23E4241EB6ceDD96667271bF09A0',
  extensions: { tax: { launchFunction: 'createLaunch', launchBuy: null, fees: { buyTaxRate: 3e6, sellTaxRate: 3e6, recipients: [{ recipient: '0xabc' }] }, split: { creatorAllocationShare: 1e8, burnAllocationShare: 0, dividendAllocationShare: 0 }, ...tax } },
});
const result = { name: 'ODDEYE', symbol: 'ODDEYE', good: [{ id: 'launchLocked' }], risks: [{ id: 'newToken' }, { id: 'lowLiquidity' }] };
const failures = (...input) => checkLaunch(...input).rules.filter(({ pass }) => !pass).map(({ rule }) => rule);

test('a launch that keeps every promise passes', () => {
  assert.deepEqual(checkLaunch(token(), result).recipients, ['0xabc']);
  assert.ok(checkLaunch(token(), result).ok);
});

test('a launch with a burn, a wrong tax, a copied name or a contract risk fails', () => {
  assert.deepEqual(failures(token({ split: { creatorAllocationShare: 5e7, burnAllocationShare: 5e7, dividendAllocationShare: 0 } }), result), ['our whole share goes to the project']);
  assert.deepEqual(failures(token({ split: { creatorAllocationShare: 8e7, integratorAllocationShare: 2e7, burnAllocationShare: 0, dividendAllocationShare: 0 } }), result), ['our whole share goes to the project']);
  assert.deepEqual(failures(token({ fees: { buyTaxRate: 1e6, sellTaxRate: 1e6, recipients: [] } }), result), ['buy and sell tax are 3%']);
  assert.deepEqual(failures({ ...token(), pool_config: { pairedToken: '0x0' } }, result), ['pool uses USDC']);
  assert.deepEqual(failures({ ...token(), starting_market_cap: 40_089 }, result), ['opening value is about $4,009']);
  assert.deepEqual(failures(token({ launchFunction: 'createLaunchAndBuy', launchBuy: { amountIn: '1' } }), result), ['the creator bought nothing in the launch']);
  assert.deepEqual(failures({ ...token(), name: 'ODD EYE' }, result), ['name is ODDEYE']);
  assert.deepEqual(failures(token(), { ...result, risks: [{ id: 'mintFound' }] }), ['our own check finds no contract risk']);
});

test('missing data never passes', () => {
  assert.equal(checkLaunch(undefined, { good: [], risks: [] }).ok, false);
});

test('quote amounts stay exact and a broken answer is not a number', () => {
  assert.equal(toWei(0.01), 10n ** 16n);
  assert.equal(readAmount('__bigint__:3836024658004736022276622'), 3836024658004736022276622n);
  assert.equal(readAmount(undefined), null);
  assert.equal(readAmount('error'), null);
});

test('every coin in the list has a name and links that end in our token', () => {
  assert.deepEqual(Object.keys(en.pay.coins).filter((key) => key !== 'none').sort(), Object.keys(COINS).sort());
  assert.ok(en.buy.kyberswap && kyberLink('0xabc').endsWith('-0xabc'));
  for (const coin of Object.values(COINS)) {
    const jumper = new URL(payLink('jumper', coin, '0xabc')).searchParams;
    const relay = new URL(payLink('relay', coin, '0xabc'));
    assert.deepEqual([jumper.get('fromChain'), jumper.get('fromToken'), jumper.get('toChain'), jumper.get('toToken')], [String(coin.chain), coin.token, '8453', '0xabc']);
    assert.deepEqual([relay.pathname, relay.searchParams.get('fromChainId'), relay.searchParams.get('toCurrency')], ['/bridge/base', String(coin.relayChain), '0xabc']);
  }
});

test('a service with an offer comes first and a refusal is left out', () => {
  const rank = (jumper, relay) => rankServices([{ service: 'jumper', offer: jumper }, { service: 'relay', offer: relay }]).map((x) => x.service);
  assert.deepEqual(rank(null, true), ['relay', 'jumper']);
  assert.deepEqual(rank(false, true), ['relay']);
  assert.deepEqual(rank(false, null), ['relay']);
  assert.deepEqual(rank(false, false), ['jumper', 'relay']);
});

test('the buy question has an answer for before and after the launch', () => {
  assert.equal(en.faq.live[0], en.faq.items[0][0]);
  assert.match(en.faq.items[0][1], /not launched/);
  assert.doesNotMatch(en.faq.live[1], /not launched/);
});
