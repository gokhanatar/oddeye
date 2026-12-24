#!/usr/bin/env node
// Shows where a Base token is visible to the public. Usage: node cli/listings.mjs <address>
import { isAddress } from '../site/js/decode.js';

const address = process.argv[2] ?? '';
if (!isAddress(address)) {
  console.error('Usage: node cli/listings.mjs <address>');
  process.exit(2);
}
const read = async (url, headers = {}) => {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
};
const pairs = await read(`https://api.dexscreener.com/token-pairs/v1/base/${address}`).catch((error) => error);
const symbol = pairs?.[0]?.baseToken?.symbol;
const pools = Array.isArray(pairs) ? pairs.map((pair) => pair.pairAddress.toLowerCase()) : [];

const checks = {
  'DEX Screener': async () => { if (pairs instanceof Error) throw pairs; return pairs?.[0]?.url; },
  GeckoTerminal: async () => (await read(`https://api.geckoterminal.com/api/v2/networks/base/tokens/${address}/pools`))?.data?.length && `https://www.geckoterminal.com/base/tokens/${address}`,
  CoinGecko: async () => { const coin = await read(`https://api.coingecko.com/api/v3/coins/base/contract/${address.toLowerCase()}`); return coin?.id && `https://www.coingecko.com/en/coins/${coin.id}`; },
  TradingView: async () => {
    if (!symbol) return null;
    const found = await read(`https://symbol-search.tradingview.com/symbol_search/v3/?text=${encodeURIComponent(symbol)}&search_type=crypto&domain=production`, { origin: 'https://www.tradingview.com' });
    // The description holds the first 20 bytes of the pool id, so a coin with the same ticker does not match.
    const hit = found?.symbols?.find((item) => pools.some((pool) => item.description?.toLowerCase().includes(pool.slice(0, 42))));
    return hit && `https://www.tradingview.com/symbols/${hit.symbol.replace(/<[^>]+>/g, '')}/`;
  },
};
await Promise.all(Object.entries(checks).map(async ([name, check]) => {
  const result = await check().then((url) => url || 'not visible yet', (error) => `could not check (${error.message})`);
  console.log(`${name}: ${result}`);
}));
