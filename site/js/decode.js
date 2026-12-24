// Small, dependency-free decoders for EVM data.
export const isAddress = (value) => /^0x[0-9a-fA-F]{40}$/.test(value);

export function wordToAddress(word) {
  if (typeof word !== 'string' || !/^0x[0-9a-fA-F]{64}/.test(word)) return null;
  return `0x${word.slice(26, 66).toLowerCase()}`;
}

export function toBigInt(hex) {
  return typeof hex === 'string' && /^0x[0-9a-fA-F]+$/.test(hex) ? BigInt(hex) : null;
}

// Marks that turn, hide or join text can make a name look like another name.
const HIDDEN = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu;

export function toText(hex) {
  if (typeof hex !== 'string' || hex.length < 66) return null;
  const body = hex.slice(2, 2 + 2 * (64 + 256));
  const bytes = body.match(/../g).map((pair) => parseInt(pair, 16));
  // Old tokens (MKR) return bytes32. Newer tokens return an ABI-encoded string.
  let raw = bytes;
  if (bytes.length >= 64) {
    const length = Number(BigInt(`0x${body.slice(64, 128)}`));
    if (!Number.isSafeInteger(length) || length > 256) return null;
    raw = bytes.slice(64, 64 + length);
  }
  const text = new TextDecoder().decode(new Uint8Array(raw.filter((b) => b !== 0))).replace(HIDDEN, '').trim();
  return text ? text.slice(0, 64) : null;
}

// EIP-1167 clones carry the fixed logic address inside their own code.
export function cloneTarget(code) {
  const match = /^0x363d3d373d3d3d363d73([0-9a-f]{40})5af43d82803e903d91602b57fd5bf3/i.exec(code ?? '');
  return match ? `0x${match[1].toLowerCase()}` : null;
}

// An EIP-7702 wallet has a short code that starts with 0xef0100. It is still a wallet.
export const isContractCode = (code) => typeof code === 'string' && code !== '0x' && !code.toLowerCase().startsWith('0xef0100');

// Walks real opcodes, so constant data inside a PUSH32 does not create false matches.
export function selectorsIn(code) {
  const hex = typeof code === 'string' ? code.replace(/^0x/, '').toLowerCase() : '';
  const found = new Set();
  for (let i = 0; i < hex.length; i += 2) {
    const op = parseInt(hex.slice(i, i + 2), 16);
    if (op < 0x60 || op > 0x7f) continue;
    const size = op - 0x5f;
    if (size === 4) found.add(hex.slice(i + 2, i + 10));
    i += size * 2;
  }
  return found;
}
