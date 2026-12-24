import { BEACON_SLOT, CALLS, DEAD, LIMITS, LOGIC_SLOTS, ZERO } from './config.js';
import { cloneTarget, isContractCode, selectorsIn, toBigInt, toText, wordToAddress } from './decode.js';

async function getJson(url, options = {}) {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), LIMITS.timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: abort.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// A contract that says no is an answer. A busy node that says no is not: then the next node must be asked.
const REFUSED = /revert|invalid opcode|invalid jump|bad jump|out of gas|stack underflow/i;
export const isAnswer = (item) => typeof item?.result === 'string' || item?.error?.code === 3 || REFUSED.test(item?.error?.message ?? '');

async function rpc(chain, requests) {
  const body = JSON.stringify(requests.map(([method, params], id) => ({ jsonrpc: '2.0', id, method, params })));
  let lastError;
  for (const url of chain.rpc) {
    try {
      const reply = await getJson(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body });
      if (!Array.isArray(reply)) throw new Error('Unexpected node reply');
      const items = requests.map((_, id) => reply.find((item) => item?.id === id));
      if (!items.every(isAnswer)) throw new Error('The node did not answer every question');
      return items;
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

const realAddress = (word) => {
  const address = wordToAddress(word);
  return address && address !== ZERO ? address : null;
};

async function findLogic(chain, address, code, slots, beaconWord) {
  const clone = cloneTarget(code);
  if (clone) return { logic: clone, upgradeable: false };
  const direct = slots.map(realAddress).find(Boolean);
  if (direct) return { logic: direct, upgradeable: true };
  const beacon = realAddress(beaconWord);
  const [reply] = await rpc(chain, [['eth_call', [{ to: beacon ?? address, data: CALLS.implementation }, 'latest']]]);
  const logic = realAddress(reply.result);
  return { logic, upgradeable: Boolean(logic || beacon) };
}

// Clanker v5 tokens share one verified contract. The factory confirms on chain that it made this token.
// A failed read gives null, so the scan falls back to the normal, stricter questions.
async function readClanker(chain, address) {
  if (!chain.clankerV5) return null;
  const word = address.slice(2).toLowerCase().padStart(64, '0');
  const ask = (data) => ['eth_call', [{ to: chain.clankerV5, data: data + word }, 'latest']];
  try {
    const [made, rights] = await rpc(chain, [ask(CALLS.isLaunchToken), ask(CALLS.creatorRights)]);
    if (toBigInt(made.result) !== 1n) return null;
    // The last of the six words says if the creator can still edit the metadata.
    const editable = rights.result?.length === 2 + 6 * 64 ? toBigInt(`0x${rights.result.slice(-64)}`) : null;
    return { metadataLocked: editable === 0n };
  } catch {
    return null;
  }
}

export async function readContract(chain, address) {
  const call = (data) => ['eth_call', [{ to: address, data }, 'latest']];
  const slot = (key) => ['eth_getStorageAt', [address, key, 'latest']];
  const first = await rpc(chain, [
    ['eth_getCode', [address, 'latest']],
    call(CALLS.name), call(CALLS.symbol), call(CALLS.decimals), call(CALLS.totalSupply), call(CALLS.owner), call(CALLS.getOwner),
    call(CALLS.balanceOf + DEAD.slice(2).padStart(64, '0')),
    slot(BEACON_SLOT), ...Object.values(LOGIC_SLOTS).map(slot),
  ]);
  const [code, name, symbol, decimals, supply, owner, getOwner, burned, beacon, ...slots] = first.map((item) => item.result);
  // A failed read must stop the scan. It must never look like a clean contract.
  if (typeof code !== 'string' || ![beacon, ...slots].every((word) => typeof word === 'string')) {
    throw new Error('The node did not return the contract data');
  }
  if (!isContractCode(code)) return { exists: false };

  const { logic, upgradeable } = await findLogic(chain, address, code, slots, beacon);
  const size = toBigInt(decimals) ?? 18n;
  // ERC-20 keeps the decimals in one byte. A larger number is broken, or a trick to stop this check.
  if (size > 255n) return { exists: true, supply: null };
  const ownerAddress = wordToAddress(owner) ?? wordToAddress(getOwner);
  const [clanker, codes] = await Promise.all([readClanker(chain, address), rpc(chain, [
    ['eth_getCode', [logic ?? address, 'latest']],
    ['eth_getCode', [ownerAddress ?? ZERO, 'latest']],
  ])]);
  const [logicCode, ownerCode] = codes.map((item) => item.result);
  if (typeof logicCode !== 'string') throw new Error('The node did not return the logic code');

  return {
    exists: true,
    name: toText(name), symbol: toText(symbol),
    decimals: Number(size),
    supply: toBigInt(supply), burned: toBigInt(burned),
    owner: ownerAddress, ownerIsContract: Boolean(ownerAddress) && isContractCode(ownerCode),
    logic, upgradeable, clanker, selectors: selectorsIn(logicCode),
  };
}

export async function readMarket(chain, address, now = Date.now()) {
  const pairs = await getJson(`https://api.dexscreener.com/token-pairs/v1/${chain.dex}/${address}`);
  if (!Array.isArray(pairs)) throw new Error('Unexpected market reply');
  // Stablecoins are often the quote side of a pool, so both sides count.
  if (pairs.length === 0) return { listed: false };
  const sizes = pairs.map((pair) => pair.liquidity?.usd).filter(Number.isFinite);
  if (sizes.length === 0) throw new Error('No pool size in the market reply');
  const created = pairs.map((pair) => pair.pairCreatedAt).filter(Number.isFinite);
  return {
    listed: true,
    liquidityUsd: sizes.reduce((sum, usd) => sum + usd, 0),
    ageDays: created.length ? Math.floor((now - Math.min(...created)) / 86_400_000) : null,
  };
}

export async function readTrade(chain, address) {
  const data = await getJson(`https://api.honeypot.is/v2/IsHoneypot?address=${address}&chainID=${chain.id}`);
  if (typeof data.simulationSuccess !== 'boolean') throw new Error('Unexpected simulation reply');
  if (!data.simulationSuccess) return { simulated: false };
  if (typeof data.honeypotResult?.isHoneypot !== 'boolean') throw new Error('Unexpected simulation reply');
  return {
    simulated: true,
    canSell: !data.honeypotResult.isHoneypot,
    buyTax: data.simulationResult?.buyTax ?? null,
    sellTax: data.simulationResult?.sellTax ?? null,
  };
}

export async function readHolders(chain, address) {
  const data = await getJson(`https://api.gopluslabs.io/api/v1/token_security/${chain.id}?contract_addresses=${address}`);
  const entry = data.result?.[address.toLowerCase()];
  if (!Array.isArray(entry?.holders) || entry.holders.length === 0) throw new Error('No holder data');
  const known = new Set([ZERO, DEAD, chain.pools, ...(entry.dex ?? []).map((pool) => pool.pair)].map((a) => String(a).toLowerCase()));
  const list = entry.holders.map((h) => ({ contract: h.is_contract === 1, skip: h.is_locked === 1 || known.has(String(h.address).toLowerCase()), share: Number(h.percent) }));
  if (entry.holders.some((h) => ![0, 1].includes(h.is_contract)) || !list.every((h) => h.share >= 0)) throw new Error('Unreadable holder data');
  // Pools, lockers and burn addresses cannot dump like a person can. Any other contract can be the wallet of a team.
  const sum = (contract) => list.filter((h) => !h.skip && h.contract === contract).reduce((total, h) => total + h.share, 0) * 100;
  return { topWalletsPercent: sum(false), contractsPercent: sum(true) };
}
