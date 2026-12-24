// Which way can a buyer pay with the coin they have? Two services change coins on the way: LI.FI (the Jumper site) and Relay.
// We ask both for an offer. This only reads. Nothing is signed or sent.
const ZERO = '0x0000000000000000000000000000000000000000'; // means the network's own coin
const BASE = 8453;
const RECEIVER = '0x000000000000000000000000000000000000dEaD'; // the services want an account; this one belongs to no one
const SOLANA = { chain: 1151111081099710, relayChain: 792703809, from: '1nc1nerator11111111111111111111111111111111' };
const coin = (chain, token, amount, more = {}) => Object.freeze({ chain, token, amount, relayChain: chain, relayToken: token, from: RECEIVER, ...more });

// The amount is about 10 to 40 dollars, in the smallest unit of the coin.
export const COINS = Object.freeze({
  ethBase: coin(BASE, ZERO, '10000000000000000'),
  usdcBase: coin(BASE, '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', '20000000'),
  bnb: coin(56, ZERO, '50000000000000000'),
  usdtBnb: coin(56, '0x55d398326f99059fF775485246999027B3197955', '20000000000000000000'),
  btc: coin(20000000000001, 'bitcoin', '50000', { relayChain: 8253038, relayToken: 'bc1qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqmql8k8', from: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa' }),
  sol: coin(SOLANA.chain, '11111111111111111111111111111111', '200000000', SOLANA),
  usdcSolana: coin(SOLANA.chain, 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', '20000000', SOLANA),
  ethEthereum: coin(1, ZERO, '10000000000000000'),
  usdtEthereum: coin(1, '0xdAC17F958D2ee523a2206206994597C13D831ec7', '20000000'),
  usdtTron: coin(728126428, 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t', '20000000', { from: 'T9yD14Nj9j7xAB4dbGeiX9h8unkKHxuWwb' }),
  pol: coin(137, ZERO, '100000000000000000000'),
  avax: coin(43114, ZERO, '2000000000000000000'),
  ethArbitrum: coin(42161, ZERO, '10000000000000000'),
});

const url = (base, query) => `${base}?${new URLSearchParams(query)}`;
// KyberSwap only trades on Base. It gave an offer for a new v5 token in our test (2026-12-23).
export const kyberLink = (address) => `https://kyberswap.com/swap/base/eth-to-${address}`;
export const payLink = (service, { chain, token, relayChain, relayToken }, address) => (service === 'jumper'
  ? url('https://jumper.xyz/', { fromChain: chain, fromToken: token, toChain: BASE, toToken: address })
  : url('https://relay.link/bridge/base', { fromChainId: relayChain, fromCurrency: relayToken, toCurrency: address }));

// true: there is an offer. false: the service says there is none. null: we could not find out.
async function ask(request, hasOffer, signal) {
  try {
    const limit = AbortSignal.timeout(20_000);
    const response = await fetch(request[0], { ...request[1], signal: signal ? AbortSignal.any([signal, limit]) : limit });
    if (response.ok) return hasOffer(await response.json());
    return [400, 404].includes(response.status) ? false : null;
  } catch {
    return null;
  }
}

const ASK = {
  jumper: ({ chain, token, amount, from }, address, signal) => ask([
    url('https://li.quest/v1/quote', { fromChain: chain, toChain: BASE, fromToken: token, toToken: address, fromAmount: amount, fromAddress: from, toAddress: RECEIVER }),
  ], (body) => Number(body.estimate?.toAmount) > 0, signal),
  relay: ({ relayChain, relayToken, amount, from }, address, signal) => ask(['https://api.relay.link/quote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user: from, recipient: RECEIVER, originChainId: relayChain, destinationChainId: BASE, originCurrency: relayToken, destinationCurrency: address, amount, tradeType: 'EXACT_INPUT' }),
  }], (body) => Number(body.details?.currencyOut?.amount) > 0, signal),
};
export const SERVICES = Object.freeze(Object.keys(ASK));
export const askService = (service, key, address, signal) => ASK[service](COINS[key], address, signal);

// Services with an offer come first. A service that says no is left out, unless every service says no.
export function rankServices(answers) {
  const order = [true, null, false];
  const sorted = [...answers].sort((a, b) => order.indexOf(a.offer) - order.indexOf(b.offer));
  const useful = sorted.filter(({ offer }) => offer !== false);
  return useful.length ? useful : sorted;
}
export async function findWays(key, address, signal) {
  return rankServices(await Promise.all(SERVICES.map(async (service) => ({ service, offer: await askService(service, key, address, signal) }))));
}
