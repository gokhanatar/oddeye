// The next flag in the street: first the goal of the level, then the best distance or the next round number.
const EVERY = 250;

export const firstMark = (goal) => ({ from: 0, n: goal, best: false });

/** The mark after `metres`. `best` is the record before this throw. */
export function nextMark(metres, best) {
  const round = (Math.floor(metres / EVERY) + 1) * EVERY;
  return best > metres && best <= round ? { from: metres, n: best, best: true } : { from: metres, n: round, best: false };
}

export const shareOf = (mark, metres) => Math.min(1, Math.max(0, (metres - mark.from) / (mark.n - mark.from)));
