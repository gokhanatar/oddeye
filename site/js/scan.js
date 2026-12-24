import { CHAINS } from './config.js';
import { isAddress } from './decode.js';
import { readContract, readHolders, readMarket, readTrade } from './sources.js';
import { assess } from './assess.js';

export class ScanError extends Error {
  constructor(code, cause) {
    super(code, { cause });
    this.code = code;
  }
}

const settle = (promise) => promise.then((value) => ({ value }), (error) => ({ error: String(error?.message ?? error) }));

export async function scan(chainKey, rawAddress) {
  const chain = CHAINS[chainKey];
  const address = String(rawAddress ?? '').trim();
  if (!chain) throw new ScanError('badChain');
  if (!isAddress(address)) throw new ScanError('badAddress');

  const [contract, market, trade, holders] = await Promise.all([
    settle(readContract(chain, address)), settle(readMarket(chain, address)),
    settle(readTrade(chain, address)), settle(readHolders(chain, address)),
  ]);
  if (contract.error) throw new ScanError('nodeFailed', contract.error);
  if (!contract.value.exists) throw new ScanError('noContract');
  if (contract.value.supply === null) throw new ScanError('notToken');

  const { name, symbol, supply, decimals, burned } = contract.value;
  return {
    chain: chainKey, address, explorer: chain.explorer + address, name, symbol,
    supply: supply / 10n ** BigInt(decimals),
    burned: burned === null ? null : burned / 10n ** BigInt(decimals),
    ...assess({ contract: contract.value, market, trade, holders }),
  };
}
