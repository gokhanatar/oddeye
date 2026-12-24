// The coins of a throw are chance, not skill. They are drawn at the moment of the throw and the flight then hands them out.
// So a perfect bot, a changed browser and a child all get the same average, and the cost of the game is known.
const PRIZES = [[0, 48], [1, 34], [2, 12], [3, 4.5], [5, 1.3], [10, 0.2]];
const TOTAL = PRIZES.reduce((sum, [, share]) => sum + share, 0);
/** The average number of coins of one throw. */
export const AVERAGE = PRIZES.reduce((sum, [coins, share]) => sum + coins * share, 0) / TOTAL;
export const chances = () => PRIZES.map(([coins, share]) => ({ coins, share: share / TOTAL }));

/** Dice that always fall in the same order for the same seed. */
export function dice(seed) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function prizeOf(seed) {
  let at = dice(seed ^ 0x5bd1e995)() * TOTAL;
  for (const [coins, share] of PRIZES) if ((at -= share) < 0) return coins;
  return 0;
}

const FIRST = 24;
/**
 * Puts the drawn coins on the way of the cat. `path` holds [x, y] for each tick and `gifts` the ticks of the meetings.
 * A coin on the path is visible from far. A coin from a meeting jumps out of the thing. Other coins hang where the cat will not pass.
 */
export function placeCoins(seed, path, gifts) {
  const roll = dice(seed ^ 0x2545f491);
  const coins = [];
  const count = prizeOf(seed);
  const room = Math.max(count, path.length - 1 - FIRST);
  for (let i = 0; i < count; i++) {
    const low = FIRST + (room * i) / count;
    const high = FIRST + (room * (i + 1)) / count;
    const inside = gifts.filter((tick) => tick >= low && tick < high);
    const gift = inside.length > 0 && roll() < 0.45 ? inside[Math.floor(roll() * inside.length)] : 0;
    const tick = Math.min(path.length - 1, gift || Math.floor(low + roll() * (high - low)));
    coins.push({ x: path[tick][0] + (gift ? 0 : roll() * 40), y: path[tick][1] - (gift ? 60 : roll() * 24), tick, hidden: gift > 0 });
  }
  const end = path[path.length - 1][0] + 2600;
  for (let x = 1100 + roll() * 1400; x < end; x += 1500 + roll() * 2300) {
    const y = -(90 + roll() * 560);
    if (path.every(([px, py]) => (px - x) ** 2 + (py - y) ** 2 > 24000)) coins.push({ x, y, tick: 0, hidden: false });
  }
  return coins;
}
