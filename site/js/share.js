import { CHAINS } from './config.js';
import { isAddress } from './decode.js';

// The link is untrusted input. Anything that is not a known network and a valid address is ignored.
export function readQuery(search) {
  const query = new URLSearchParams(search);
  const chain = query.get('chain') ?? '';
  const address = query.get('address') ?? '';
  return Object.hasOwn(CHAINS, chain) && isAddress(address) ? { chain, address } : null;
}

export function shareUrl(href, chain, address) {
  const url = new URL(href);
  url.search = new URLSearchParams({ chain, address }).toString();
  url.hash = '';
  return url.href;
}
