// Networks, public endpoints and thresholds. No API keys are needed.
// `pools` is the PoolManager of Uniswap v4: https://docs.uniswap.org/contracts/v4/deployments
export const CHAINS = Object.freeze({
  base: { id: 8453, pools: '0x498581ff718922c3f8e6a244956af099b2652b2b', dex: 'base', rpc: ['https://base-rpc.publicnode.com', 'https://mainnet.base.org'], explorer: 'https://basescan.org/token/', clankerV5: '0x572e88D3cD7f23E4241EB6ceDD96667271bF09A0' },
  ethereum: { id: 1, pools: '0x000000000004444c5dc75cb358380d2e3de08a90', dex: 'ethereum', rpc: ['https://ethereum-rpc.publicnode.com'], explorer: 'https://etherscan.io/token/' },
  bnb: { id: 56, pools: '0x28e2ea090877bf75740558f6bfb36a5ffee9e9df', dex: 'bsc', rpc: ['https://bsc-rpc.publicnode.com'], explorer: 'https://bscscan.com/token/' },
});

export const LIMITS = Object.freeze({
  timeoutMs: 12_000,
  lowLiquidityUsd: 10_000,
  goodLiquidityUsd: 100_000,
  newTokenDays: 7,
  oldTokenDays: 180,
  highTaxPercent: 10,
  lowTaxPercent: 2,
  topHoldersRiskPercent: 50,
  topHoldersGoodPercent: 20,
  contractHoldersPercent: 20,
});

export const ZERO = '0x0000000000000000000000000000000000000000';
export const DEAD = '0x000000000000000000000000000000000000dead';

// Storage slots where proxies keep the address of their logic contract.
export const LOGIC_SLOTS = Object.freeze({
  eip1967: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
  zeppelinos: '0x7050c9e0f4ca769c69bd3a8ef740bc37934f8e2c036e5a723fd8ee048ed3f8c3',
  eip1822: '0xc5f16f0fcc639fa48a6947836d9850f504798523bf8c9a3a87d5876cf622bcf7',
});
export const BEACON_SLOT = '0xa3f0ad74e5423aebfd80d3ef4346578335a9a72aeaee59ff6cb3582b35133d50';

export const TRANSFER = 'a9059cbb';
export const HAS_ROLE = '91d14854';

export const CALLS = Object.freeze({
  name: '0x06fdde03', symbol: '0x95d89b41', decimals: '0x313ce567', totalSupply: '0x18160ddd',
  owner: '0x8da5cb5b', getOwner: '0x893d20e8', balanceOf: '0x70a08231', implementation: '0x5c60da1b',
  isLaunchToken: '0xa5e7afc0', creatorRights: '0x39b372a1',
});

// Function selectors that give someone power over holders. test/unit.test.mjs checks the shape.
export const POWERS = Object.freeze({
  mint: { '40c10f19': 'mint(address,uint256)', 'a0712d68': 'mint(uint256)', '6a627842': 'mint(address)', 'cc872b66': 'issue(uint256)' },
  pause: { '8456cb59': 'pause()', '1031e36e': 'pauseTrading()', '16c38b3c': 'setPaused(bool)', 'c2e5ec04': 'setTradingEnabled(bool)', '8f70ccf7': 'setTrading(bool)' },
  block: {
    'f9f92be4': 'blacklist(address)', '44337ea1': 'addToBlacklist(address)', '0ecb93c0': 'addBlackList(address)',
    '153b0d1e': 'setBlacklist(address,bool)', '455a4396': 'blacklistAddress(address,bool)', 'b515566a': 'setBots(address[])',
    'd34628cc': 'addBots(address[])', '342aa8b5': 'setBot(address,bool)', '8d1fdf2f': 'freeze(address)',
    'ad2bb1b3': 'blockAddress(address)', '3371bfff': 'denylist(address)', 'fe575a87': 'isBlacklisted(address)',
  },
  tax: {
    '69fe0e2d': 'setFee(uint256)', '0b78f9c0': 'setFees(uint256,uint256)', '2e5bb6ff': 'setTax(uint256)', 'c647b20e': 'setTaxes(uint256,uint256)',
    '0cc835a3': 'setBuyFee(uint256)', '8b4cee08': 'setSellFee(uint256)', '6db79437': 'updateFees(uint256,uint256)',
    '8095d564': 'updateBuyFees(uint256,uint256,uint256)', 'c17b5b8c': 'updateSellFees(uint256,uint256,uint256)',
    '061c82d0': 'setTaxFeePercent(uint256)', '8ee88c53': 'setLiquidityFeePercent(uint256)', 'c0324c77': 'setParams(uint256,uint256)',
  },
});
