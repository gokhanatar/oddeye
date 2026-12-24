// The recovery code: the whole game as a short text that a player can keep and use in another browser.
// Old codes must always work. New things go to the end of KINDS and OUTFITS. A new order needs a new VERSION.
import { NAMES } from './kinds.js';
import { OUTFITS } from './outfits.js';
import { clean } from './store.js';

const VERSION = 1;
const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O and U, because people mix them up
const MOST = 1e9; // a larger number is not from this game
const KEY_BYTES = 32;
const CHECK_BYTES = 3;

const numberBytes = (n) => (n < 128 ? [n] : [128 + (n % 128), ...numberBytes(Math.floor(n / 128))]);
/** Finds typing mistakes. It is not a lock: the coins of the game have no value, and the server counts the prize itself. */
function check(bytes) {
  const sum = bytes.reduce((hash, byte) => Math.imul(hash ^ byte, 16777619), 2166136261) >>> 0;
  return [sum >>> 24, (sum >>> 16) & 255, (sum ^ (sum >>> 8)) & 255];
}

function toText(bytes) {
  const bits = bytes.map((byte) => byte.toString(2).padStart(8, '0')).join('');
  const letters = bits.match(/.{1,5}/g).map((five) => LETTERS[parseInt(five.padEnd(5, '0'), 2)]).join('');
  return letters.match(/.{1,4}/g).join('-');
}
function toBytes(text) {
  const letters = [...text.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1')].map((letter) => LETTERS.indexOf(letter));
  if (letters.includes(-1)) return null;
  const bits = letters.map((n) => n.toString(2).padStart(5, '0')).join('');
  return (bits.match(/.{8}/g) ?? []).map((eight) => parseInt(eight, 2));
}

/** `key` is the key of the prize player, or null. */
export function writeCode(state, key = null) {
  const album = Array.from({ length: Math.ceil(NAMES.length / 8) }, (_, i) => NAMES.slice(i * 8, i * 8 + 8).reduce((byte, name, bit) => byte + (state.found.includes(name) ? 2 ** bit : 0), 0));
  const numbers = [state.coins, state.best, state.level].flatMap((n) => numberBytes(Math.min(n, MOST)));
  const secret = key ? key.match(/../g).map((two) => parseInt(two, 16)) : [];
  const bytes = [VERSION, OUTFITS.findIndex((o) => o.id === state.outfit), ...numbers, album.length, ...album, ...secret];
  return toText([...bytes, ...check(bytes)]);
}

/** Reads a code that a person typed or pasted. Returns null when anything in it is wrong. */
export function readCode(text) {
  if (typeof text !== 'string' || text.length > 400) return null;
  const all = toBytes(text);
  if (!all || all.length <= CHECK_BYTES) return null;
  const bytes = all.slice(0, -CHECK_BYTES);
  if (check(bytes).some((byte, i) => byte !== all[bytes.length + i]) || bytes[0] !== VERSION) return null;
  let at = 2;
  const number = () => {
    let n = 0;
    for (let size = 1; at < bytes.length && size < 2 ** 35; size *= 128) { const byte = bytes[at++]; n += (byte % 128) * size; if (byte < 128) return n; }
    return NaN;
  };
  const [coins, best, level] = [number(), number(), number()];
  if (![coins, best, level].every((n) => n <= MOST)) return null;
  const album = bytes.slice(at + 1, at + 1 + bytes[at]);
  const secret = bytes.slice(at + 1 + album.length);
  if (album.length !== bytes[at] || ![0, KEY_BYTES].includes(secret.length)) return null;
  const found = NAMES.filter((_, i) => (album[i >> 3] ?? 0) & (1 << (i & 7)));
  return {
    state: clean({ coins, best, level, found, outfit: OUTFITS[bytes[1]]?.id }),
    key: secret.length ? secret.map((byte) => byte.toString(16).padStart(2, '0')).join('') : null,
  };
}
