// The rules we promised on the site. Launch day compares the real token with this list.
import { CHAINS } from '../site/js/config.js';

const RATE = 3_000_000; // 3% in Clanker units
const USDC = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'; // this pool can be traded with ETH and with USDC
const WHOLE = 100_000_000; // 100% in Clanker units
const OPENING = [3_800, 4_200]; // US dollars. Clanker starts a USDC pool at about 4,009. One of its wallets can change that number on the way.

// `token` is one item of clanker.world/api/tokens, `result` is our own scan of the same address.
export function checkLaunch(token, result) {
  const tax = token?.extensions?.tax;
  const opening = token?.starting_market_cap;
  const rules = [
    ['name is ODDEYE', token?.name === 'ODDEYE' && result.name === 'ODDEYE'],
    ['ticker is ODDEYE', token?.symbol === 'ODDEYE' && result.symbol === 'ODDEYE'],
    ['network is Base', token?.chain_id === 8453],
    ['factory is Clanker v5', token?.factory_address?.toLowerCase() === CHAINS.base.clankerV5.toLowerCase()],
    ['pool uses USDC', token?.pool_config?.pairedToken?.toLowerCase() === USDC],
    ['supply is 1,000,000,000', token?.supply === `1${'0'.repeat(27)}`],
    ['buy and sell tax are 3%', tax?.fees?.buyTaxRate === RATE && tax?.fees?.sellTaxRate === RATE],
    ['our whole share goes to the project', tax?.split?.creatorAllocationShare === WHOLE && tax.split.burnAllocationShare === 0],
    ['no holder dividends', tax?.split?.dividendAllocationShare === 0],
    ['opening value is about $4,009', opening >= OPENING[0] && opening <= OPENING[1]],
    ['the creator bought nothing in the launch', tax?.launchFunction === 'createLaunch' && !tax.launchBuy],
    ['launch liquidity is locked', result.good.some(({ id }) => id === 'launchLocked')],
    ['our own check finds no contract risk', !result.risks.some(({ id }) => /Found$|cannotSell|upgradeable|owner/i.test(id))],
  ];
  return {
    ok: rules.every(([, pass]) => pass === true),
    rules: rules.map(([rule, pass]) => ({ rule, pass: pass === true })),
    recipients: (tax?.fees?.recipients ?? []).map(({ recipient }) => recipient),
    launchTx: token?.tx_hash ?? null,
  };
}
