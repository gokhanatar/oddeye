import { DEAD, HAS_ROLE, LIMITS, POWERS, TRANSFER, ZERO } from './config.js';

const note = (id, values = {}) => ({ id, values });

function assessContract(contract) {
  const good = [], risks = [], unknown = [];
  // If we cannot even see transfer(), we do not understand this code. "Not found" then means nothing.
  const readable = contract.selectors.has(TRANSFER);
  if (!readable) unknown.push(note('codeUnreadable'));

  // In a Clanker v5 token the only role edits the name and image. It has no power over balances.
  const hasRoles = contract.selectors.has(HAS_ROLE) && !contract.clanker;
  const hasPower = Object.values(POWERS).some((table) => Object.keys(table).some((s) => contract.selectors.has(s)));
  const ownerless = contract.owner === ZERO || contract.owner === DEAD;
  if (ownerless && (hasPower || contract.upgradeable || !readable)) unknown.push(note('renouncedWithPowers'));
  else if (ownerless) good.push(note('renounced'));
  else if (contract.owner) risks.push(note(contract.ownerIsContract ? 'ownerContract' : 'ownerWallet', { owner: contract.owner }));
  else if (readable && !hasPower && !contract.upgradeable && !hasRoles) good.push(note('noOwner'));
  else unknown.push(note('controlUnknown'));
  if (hasRoles) risks.push(note('rolesFound'));
  if (contract.clanker) {
    good.push(note('launchLocked'));
    if (contract.clanker.metadataLocked) good.push(note('metadataLocked'));
    else unknown.push(note('metadataEditable'));
  }

  if (contract.upgradeable) risks.push(contract.logic ? note('upgradeable', { logic: contract.logic }) : note('upgradeableHidden'));
  else if (readable) good.push(note('notUpgradeable'));

  // An upgrade can add any power later, so a missing power is only a good sign in code that cannot change.
  let missing = 0;
  for (const [power, table] of Object.entries(POWERS)) {
    const names = Object.keys(table).filter((s) => contract.selectors.has(s)).map((s) => table[s]);
    if (names.length) risks.push(note(`${power}Found`, { functions: names.join(', ') }));
    else if (readable && contract.upgradeable) missing += 1;
    else if (readable) good.push(note(`${power}Missing`));
  }
  if (missing) unknown.push(note('missingToday'));
  return { good, risks, unknown };
}

function assessMarket(market) {
  if (!market.listed) return { good: [], risks: [note('notListed')], unknown: [] };
  const good = [], risks = [], unknown = [];
  const usd = Math.round(market.liquidityUsd);
  if (usd < LIMITS.lowLiquidityUsd) risks.push(note('lowLiquidity', { usd }));
  else if (usd >= LIMITS.goodLiquidityUsd) good.push(note('goodLiquidity', { usd }));
  else unknown.push(note('mediumLiquidity', { usd }));
  if (market.ageDays === null) unknown.push(note('ageUnknown'));
  else if (market.ageDays < LIMITS.newTokenDays) risks.push(note('newToken', { days: market.ageDays }));
  else if (market.ageDays >= LIMITS.oldTokenDays) good.push(note('oldToken', { days: market.ageDays }));
  return { good, risks, unknown };
}

function assessTrade(trade) {
  if (!trade.simulated) return { good: [], risks: [], unknown: [note('sellUnknown')] };
  if (!trade.canSell) return { good: [], risks: [note('cannotSell')], unknown: [] };
  const good = [note('canSell')], risks = [];
  const taxes = [trade.buyTax, trade.sellTax];
  if (!taxes.every(Number.isFinite)) return { good, risks, unknown: [note('taxUnknown')] };
  const values = { buy: Number(trade.buyTax.toFixed(1)), sell: Number(trade.sellTax.toFixed(1)) };
  const highest = Math.max(...taxes);
  if (highest >= LIMITS.highTaxPercent) risks.push(note('highTax', values));
  else if (highest <= LIMITS.lowTaxPercent) good.push(note('lowTax', values));
  else risks.push(note('someTax', values));
  return { good, risks, unknown: [] };
}

function assessHolders({ topWalletsPercent, contractsPercent = 0 }) {
  const values = { percent: Number(topWalletsPercent.toFixed(1)) };
  if (topWalletsPercent >= LIMITS.topHoldersRiskPercent) return { good: [], risks: [note('concentrated', values)], unknown: [] };
  // A large share in a contract that we do not know can belong to one team, so it is never a good sign.
  if (contractsPercent >= LIMITS.contractHoldersPercent) return { good: [], risks: [], unknown: [note('contractHolders', { percent: Number(contractsPercent.toFixed(1)) })] };
  if (topWalletsPercent <= LIMITS.topHoldersGoodPercent) return { good: [note('spread', values)], risks: [], unknown: [] };
  return { good: [], risks: [], unknown: [note('mediumHolders', values)] };
}

// Each part is { value } or { error }. A failed source becomes "unknown", never "good".
export function assess({ contract, market, trade, holders }) {
  const read = (part, judge, missing) => (part?.value ? judge(part.value) : { good: [], risks: [], unknown: [note(missing)] });
  const parts = [
    read(trade, assessTrade, 'sellUnknown'),
    assessContract(contract),
    read(market, assessMarket, 'marketUnknown'),
    read(holders, assessHolders, 'holdersUnknown'),
  ];
  return {
    good: parts.flatMap((p) => p.good),
    risks: parts.flatMap((p) => p.risks),
    unknown: [...parts.flatMap((p) => p.unknown), ...(contract.clanker ? [] : [note('lockUnknown')])],
  };
}
