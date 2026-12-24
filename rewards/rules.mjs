// The rules of the prize. All limits are here, so that everyone can read them in one place.
import { AVERAGE } from '../site/js/game/luck.js';

export const RULES = {
  dailyThrows: 20, // throws with a prize per player and day
  dailyThrowsPerNetwork: 60, // the same for one network address, so a family can still play
  dailyPlayersPerNetwork: 3,
  weekCoins: 20000, // all coins that the game gives in one week, for all players together
  minCoins: 300, // a player can ask for coins from here
  minLevel: 10,
  minDays: 14, // age of the player when they ask
  maxPerCoin: 10, // ODDEYE for one game coin, at most
  maxUsdPerCoin: 0.005, // half a US cent for one game coin, at most, so a high price does not empty the project
  incomeShare: 0.2, // this part of the income of the week can go to players, never more
};
/** A perfect bot and a child get the same: this many coins on average per day. */
export const DAILY_AVERAGE = RULES.dailyThrows * AVERAGE;

const DAY = 86400000;
export const dayOf = (now) => Math.floor(now / DAY);
export const weekOf = (now) => Math.floor((dayOf(now) + 3) / 7); // weeks start on Monday, UTC
export const ageOf = (created, now) => Math.floor((now - created) / DAY);

const DEAD = new Set(['0x0000000000000000000000000000000000000000', '0x000000000000000000000000000000000000dead']);
export const cleanAddress = (text) => {
  const address = typeof text === 'string' ? text.trim().toLowerCase() : '';
  return /^0x[0-9a-f]{40}$/.test(address) && !DEAD.has(address) ? address : null;
};

/** ODDEYE that the project can give this week. No income means no prize. */
export function poolOf(incomeUsd, priceUsd) {
  if (!(incomeUsd >= 0 && priceUsd > 0 && Number.isFinite(incomeUsd / priceUsd))) throw new Error('The income and the price must be numbers.');
  return Math.floor(Math.min(RULES.weekCoins * RULES.maxPerCoin, incomeUsd * RULES.incomeShare / priceUsd));
}

/** Shares the pool. The sum is never more than the pool, so the game cannot cost more than planned. */
export function share(claims, pool, priceUsd = 0) {
  const all = claims.reduce((sum, claim) => sum + claim.coins, 0);
  const cap = priceUsd > 0 ? Math.min(RULES.maxPerCoin, RULES.maxUsdPerCoin / priceUsd) : RULES.maxPerCoin;
  const rate = all > 0 ? Math.min(cap, pool / all) : 0;
  return claims.map((claim) => ({ ...claim, amount: Math.floor(claim.coins * rate) })).filter((claim) => claim.amount > 0);
}

/** What a person must look at before a payment. It never blocks by itself, because a wrong guess would hurt a real player. */
export function warnings({ throws, networks, pulls, hours, days, sameNetwork }) {
  return [
    throws >= 100 && pulls <= 3 && 'same pull every time',
    throws >= 100 && hours >= 22 && 'plays in all hours of the day',
    networks > Math.max(6, days / 2) && 'many networks',
    sameNetwork >= 3 && 'shares a network with other claims',
  ].filter(Boolean);
}
