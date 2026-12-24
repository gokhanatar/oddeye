// Asks Clanker what a trade would give right now. It only reads. Nothing is signed or sent.
export const ETH = '0x0000000000000000000000000000000000000000';  // the zero address means ETH
export const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const NOBODY = '0x000000000000000000000000000000000000dEaD'; // the service wants an account; this one belongs to no one

export const toWei = (eth) => BigInt(Math.round(eth * 1e6)) * 10n ** 12n;
export const readAmount = (value) => (/^(__bigint__:)?\d+$/.test(String(value ?? '')) ? BigInt(String(value).split(':').pop()) : null);

async function quote(inputToken, outputToken, amount) {
  const query = new URLSearchParams({ chainId: '8453', inputToken, outputToken, inputAmount: String(amount), swapperAccount: NOBODY });
  const response = await fetch(`https://www.clanker.world/api/quotes?${query}`, { signal: AbortSignal.timeout(25_000) });
  if ([400, 404].includes(response.status)) return null; // no price, or this coin cannot pay here
  if (!response.ok) throw new Error(`clanker.world answered HTTP ${response.status}`);
  return readAmount((await response.json()).outputAmount);
}

export const quoteBuy = (token, coin, amount) => quote(coin, token, amount);
export const quoteSell = (token, coin, amount) => quote(token, coin, amount);
