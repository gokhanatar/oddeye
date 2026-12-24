// The prize server. The browser sends only a pull. The server draws the street and the coins, flies the throw itself and writes the result.
// So a changed browser changes only its own picture. There is no wallet key here: a person checks the claims and pays them.
import { cleanPull, judge } from '../site/js/game/sim.js';
import { RULES, ageOf, cleanAddress, dayOf, weekOf } from './rules.mjs';

const VERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_BODY = 4096;

class Refused extends Error {
  constructor(status, reason) { super(reason); this.status = status; }
}
const hex = (bytes) => Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
const sha = async (text) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
const random = (size) => hex(crypto.getRandomValues(new Uint8Array(size)));

/** The network address is stored only as a salted hash. IPv6 homes own a whole /64, so only that part counts. */
export async function networkOf(request, env) {
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) throw new Refused(403, 'network'); // Cloudflare always sends it. Without it nobody can be counted.
  const [head, tail = ''] = ip.split('::');
  const left = head.split(':');
  const right = tail ? tail.split(':') : [];
  const part = ip.includes(':') ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right].slice(0, 4).map((p) => p.padStart(4, '0')).join(':') : ip;
  return (await sha(`${env.NETWORK_SALT}|${part}`)).slice(0, 32);
}

async function isHuman(env, token, request) {
  if (typeof token !== 'string' || token.length < 1 || token.length > 2048) return false;
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', token);
  form.append('remoteip', request.headers.get('CF-Connecting-IP') ?? '');
  const answer = await fetch(VERIFY, { method: 'POST', body: form });
  if (!answer.ok) return false;
  const { success, hostname, action } = await answer.json();
  return success === true && hostname === new URL(env.SITE).hostname && action === 'play';
}

async function playerOf(env, key) {
  if (typeof key !== 'string' || !/^[0-9a-f]{64}$/.test(key)) throw new Refused(401, 'start');
  const player = await env.DB.prepare('SELECT * FROM players WHERE id = ?').bind(await sha(key)).first();
  if (!player) throw new Refused(401, 'start');
  return player;
}
const show = (player, now) => ({
  coins: player.coins, level: player.level, left: player.day === dayOf(now) ? Math.max(0, RULES.dailyThrows - player.used) : RULES.dailyThrows,
  checked: player.human_day === dayOf(now), days: ageOf(player.created, now),
  need: { coins: RULES.minCoins, level: RULES.minLevel, days: RULES.minDays, daily: RULES.dailyThrows, rate: RULES.maxPerCoin },
});

/** Counts one more throw or player for a network. Returns false when the network has reached the limit. */
async function count(env, network, day, what, limit) {
  const row = await env.DB.prepare(`INSERT INTO networks (network, day, ${what}) VALUES (?1, ?2, 1)
    ON CONFLICT (network, day) DO UPDATE SET ${what} = ${what} + 1 WHERE ${what} < ?3 RETURNING ${what}`).bind(network, day, limit).first();
  return row !== null && row !== undefined;
}

/** A server without its secrets, or without its brake, must stay closed. */
const isReady = (env) => [env.NETWORK_SALT, env.TURNSTILE_SECRET].every((secret) => typeof secret === 'string' && secret.length >= 16) && typeof env.BRAKE?.limit === 'function' && Boolean(env.DB);

const ROUTES = {
  /** Checks one time per day that a person is there. Makes a new player when the browser has no key. */
  async start({ key, human }, env, request, now) {
    const player = key ? await playerOf(env, key) : null;
    if (!await isHuman(env, human, request)) throw new Refused(403, 'human');
    const day = dayOf(now);
    if (player) {
      await env.DB.prepare('UPDATE players SET human_day = ? WHERE id = ?').bind(day, player.id).run();
      return show({ ...player, human_day: day }, now);
    }
    if (!await count(env, await networkOf(request, env), day, 'players', RULES.dailyPlayersPerNetwork)) throw new Refused(429, 'network');
    const fresh = random(32);
    await env.DB.prepare('INSERT INTO players (id, created, human_day) VALUES (?, ?, ?)').bind(await sha(fresh), now, day).run();
    return { key: fresh, ...show({ coins: 0, level: 1, day: 0, used: 0, created: now, human_day: day }, now) };
  },

  async me({ key }, env, request, now) { return show(await playerOf(env, key), now); },

  async throw({ key, back, down }, env, request, now) {
    if (!Number.isFinite(back) || !Number.isFinite(down)) throw new Refused(400, 'pull');
    const player = await playerOf(env, key);
    const day = dayOf(now);
    const used = player.day === day ? player.used : 0;
    if (player.human_day !== day) throw new Refused(403, 'human');
    if (used >= RULES.dailyThrows) throw new Refused(429, 'day');
    if (now < player.next_at) throw new Refused(429, 'flying');
    const network = await networkOf(request, env);
    if (!await count(env, network, day, 'throws', RULES.dailyThrowsPerNetwork)) throw new Refused(429, 'network');

    const pull = cleanPull(back, down);
    const seed = crypto.getRandomValues(new Int32Array(1))[0];
    const { coins, passed, ticks } = judge({ seed, level: player.level, pull });
    // The coins leave the budget of the week first. If a later step fails, the budget is smaller, never larger.
    const week = await env.DB.prepare(`INSERT INTO weeks (week, spent) VALUES (?1, ?2)
      ON CONFLICT (week) DO UPDATE SET spent = spent + ?2 WHERE spent + ?2 <= ?3 RETURNING spent`).bind(weekOf(now), coins, RULES.weekCoins).first();
    if (!week) throw new Refused(429, 'week');
    // `turns` changes with each throw. Two requests at the same time cannot both win.
    const next = await env.DB.prepare(`UPDATE players SET coins = coins + ?1, level = level + ?2, turns = turns + 1, day = ?3, used = ?4, next_at = ?5
      WHERE id = ?6 AND turns = ?7 RETURNING *`).bind(coins, passed ? 1 : 0, day, used + 1, now + Math.floor(ticks * 1000 / 60), player.id, player.turns).first();
    if (!next) throw new Refused(409, 'flying');
    await env.DB.prepare('INSERT INTO throws (player, turn, at, network, seed, level, back, down, coins) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(player.id, next.turns, now, network, seed, player.level, pull.back, pull.down, coins).run();
    return { seed, level: player.level, pull, ...show(next, now), level_after: next.level };
  },

  /** Moves all coins of the player into a claim. A person looks at it before it is paid. */
  async claim({ key, address: text }, env, request, now) {
    const address = cleanAddress(text);
    if (!address) throw new Refused(400, 'address');
    const player = await playerOf(env, key);
    if (player.human_day !== dayOf(now)) throw new Refused(403, 'human');
    if (player.coins < RULES.minCoins || player.level < RULES.minLevel || ageOf(player.created, now) < RULES.minDays) throw new Refused(403, 'early');
    await env.DB.prepare('INSERT OR IGNORE INTO addresses (address, player) VALUES (?, ?)').bind(address, player.id).run();
    const owner = await env.DB.prepare('SELECT player FROM addresses WHERE address = ?').bind(address).first();
    if (owner?.player !== player.id) throw new Refused(409, 'address');
    const ref = random(16);
    // D1 runs a batch as one transaction: both lines happen or none.
    await env.DB.batch([
      env.DB.prepare('INSERT INTO claims (ref, player, address, coins, at) SELECT ?1, id, ?2, coins, ?3 FROM players WHERE id = ?4 AND coins >= ?5').bind(ref, address, now, player.id, RULES.minCoins),
      env.DB.prepare('UPDATE players SET coins = 0 WHERE id = ?1 AND EXISTS (SELECT 1 FROM claims WHERE ref = ?2)').bind(player.id, ref),
    ]);
    const claim = await env.DB.prepare('SELECT coins FROM claims WHERE ref = ?').bind(ref).first();
    if (!claim) throw new Refused(409, 'early');
    return { ref, coins: claim.coins };
  },
};

async function bodyOf(request) {
  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) throw new Refused(413, 'size');
  const text = await request.text();
  if (text.length > MAX_BODY) throw new Refused(413, 'size');
  try {
    const body = JSON.parse(text);
    if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  } catch { /* the next line answers */ }
  throw new Refused(400, 'json');
}

export async function handle(request, env, now = Date.now()) {
  const site = new URL(env.SITE).origin;
  const headers = {
    'Access-Control-Allow-Origin': site, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin',
    'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Strict-Transport-Security': 'max-age=31536000', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  };
  const answer = (status, body) => new Response(body === null ? null : JSON.stringify(body), { status, headers });
  if (request.headers.get('Origin') !== site) return answer(403, { error: 'origin' });
  if (request.method === 'OPTIONS') return answer(204, null);
  const name = new URL(request.url).pathname.slice(1);
  if (request.method !== 'POST' || !Object.hasOwn(ROUTES, name)) return answer(404, { error: 'path' });
  if (!isReady(env)) { console.error('prize server: a secret or a binding is missing'); return answer(503, { error: 'server' }); }
  try {
    // The brake stops a flood before it can use the database.
    if (!(await env.BRAKE.limit({ key: await networkOf(request, env) })).success) throw new Refused(429, 'busy');
    return answer(200, await ROUTES[name](await bodyOf(request), env, request, now));
  } catch (error) {
    if (error instanceof Refused) return answer(error.status, { error: error.message });
    console.error('prize server', name, error);
    return answer(503, { error: 'server' }); // when the database is full or down, nobody gets coins
  }
}

/** One time per day: forget what is no longer needed. */
export async function tidy(env, now = Date.now()) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM networks WHERE day < ?').bind(dayOf(now) - 2),
    env.DB.prepare('DELETE FROM throws WHERE at < ?').bind(now - 60 * 86400000),
  ]);
}

export default { fetch: (request, env) => handle(request, env), scheduled: (event, env) => tidy(env) };
