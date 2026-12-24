// Set this to the real address on launch day. Until then the site says "not launched yet".
export const TOKEN_ADDRESS = null;
// The project's X user name without @. The footer shows no X link while this is null.
export const X_ACCOUNT = null;
// The server that draws the coins of the game. The prize is closed while this is null. Change it with: npm run prize
export const PRIZE = null;
export const EXAMPLE = Object.freeze({ chain: 'base', address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' });

// Both places are on Clanker's list of platforms that can trade v5 tokens.
export const buyLinks = (address) => (address ? [
  ['clanker', `https://www.clanker.world/clanker/${address}`],
  ['uniswap', `https://app.uniswap.org/explore/tokens/base/${address}`],
] : []);

// These sites add a pool by themselves after the first trades.
export const trackLinks = (address) => (address ? [
  ['dexscreener', `https://dexscreener.com/base/${address}`],
  ['geckoterminal', `https://www.geckoterminal.com/base/tokens/${address}`],
] : []);
