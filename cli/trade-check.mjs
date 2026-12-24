#!/usr/bin/env node
// Can people really buy and sell this token now? Usage: node cli/trade-check.mjs [address]
// Without an address it checks our own token. GitHub runs it every six hours and sends an email when it fails.
import { isAddress } from '../site/js/decode.js';
import { ETH, USDC, quoteBuy, quoteSell, toWei } from './quotes.mjs';
import { COINS, askService } from '../site/js/pay.js';
import { TOKEN_ADDRESS } from '../site/js/token.js';

const token = process.argv[2] ?? TOKEN_ADDRESS;
if (token === null) { console.log('The token does not exist yet. There is nothing to check.'); process.exit(0); }
if (!isAddress(token)) { console.error('Usage: node cli/trade-check.mjs <address>'); process.exit(2); }

const show = (units) => `${Number(units / 10n ** 18n).toLocaleString('en-US')} tokens (${(Number(units / 10n ** 18n) / 1e7).toFixed(2)}% of the supply)`;
const orders = [
  ['ETH', ETH, 0.01, toWei(0.01), 1e18],
  ['USDC', USDC, 15, 15_000_000n, 1e6],
  ['USDC', USDC, 1500, 1_500_000_000n, 1e6],
];
let works = true;
for (const [name, coin, amount, raw, unit] of orders) {
  const units = await quoteBuy(token, coin, raw);
  if (units === null) { works = false; console.log(`BUY  with ${amount} ${name}: no offer`); continue; }
  console.log(`BUY  with ${amount} ${name}: ${show(units)}`);
  if (amount > 100) continue;
  const back = await quoteSell(token, coin, units);
  console.log(back ? `SELL the same tokens: ${(Number(back) / unit).toFixed(6)} ${name}` : 'SELL no offer. The usual cause is that nobody has bought yet. Run this again after the first buy.');
}

// Coins from other networks. Relay limits free use, so we ask it only when Jumper has no offer.
const others = Object.keys(COINS).filter((key) => !key.endsWith('Base'));
async function checkCoin(key) {
  const jumper = await askService('jumper', key, token);
  if (jumper) return [key, 'Jumper'];
  const relay = await askService('relay', key, token);
  if (relay) return [key, 'Relay'];
  return [key, jumper === false && relay === false ? 'no offer' : 'could not find out'];
}
for (let i = 0; i < others.length; i += 4) {
  for (const [key, result] of await Promise.all(others.slice(i, i + 4).map(checkCoin))) {
    if (result === 'no offer') works = false;
    console.log(`PAY  with ${key}: ${result}`);
  }
}
if (!works) { console.error('Buying does not work with every coin.'); process.exit(1); }
