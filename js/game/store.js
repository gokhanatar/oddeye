import { NAMES } from './kinds.js';
import { OUTFITS } from './outfits.js';

const KEY = 'oddeye-game';
const NEW = { best: 0, coins: 0, level: 1, found: [], outfit: 'none', sound: true };
const whole = (value, low) => (Number.isSafeInteger(value) && value >= low ? value : low);
export const isOpen = (state, outfit) => state.found.length >= outfit.need;

/** Makes a safe game from anything, because everyone can change what the browser keeps. */
export function clean(saved) {
  const raw = saved && typeof saved === 'object' ? saved : {};
  const found = NAMES.filter((name) => Array.isArray(raw.found) && raw.found.includes(name));
  const outfit = OUTFITS.find((o) => o.id === raw.outfit && found.length >= o.need) ?? OUTFITS[0];
  return { ...NEW, best: whole(raw.best, 0), coins: whole(raw.coins, 0), level: whole(raw.level, 1), found, outfit: outfit.id, sound: raw.sound !== false };
}
// This is only for the picture on this device. A prize must never read it.
export function load() {
  try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return clean(null); }
}
export function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* the game works, it only forgets */ }
  return state;
}

/** Adds a finished throw to the saved game. Returns the new game and what was new in it. */
export function record(state, result) {
  const fresh = result.met.filter((name) => !state.found.includes(name));
  const next = {
    ...state, found: [...state.found, ...fresh], coins: state.coins + result.coins,
    best: Math.max(state.best, result.metres), level: state.level + (result.passed ? 1 : 0),
  };
  return { state: next, fresh, opened: OUTFITS.filter((o) => isOpen(next, o) && !isOpen(state, o)).map((o) => o.id), newBest: result.metres > state.best };
}

export function choose(state, id) {
  const outfit = OUTFITS.find((o) => o.id === id);
  return outfit && isOpen(state, outfit) ? { ...state, outfit: id } : state;
}
