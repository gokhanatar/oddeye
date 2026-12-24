import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { change } from '../cli/prize.mjs';
import { RULES, cleanAddress, poolOf, share, weekOf } from '../rewards/rules.mjs';
import { review } from '../rewards/review.mjs';
import { handle, networkOf, tidy } from '../rewards/worker.mjs';
import { readCode, writeCode } from '../site/js/game/code.js';
import { clean } from '../site/js/game/store.js';
import { prizeOf } from '../site/js/game/luck.js';

const DAY = 86400000;
const T0 = Date.UTC(2027, 0, 4, 9);
const SITE = 'https://site.example';
const WALLET = `0x${'ab'.repeat(20)}`;

/** The part of the D1 interface that the server uses, on a real SQLite. */
function d1(db) {
  const wrap = (sql, args = []) => ({
    bind: (...values) => wrap(sql, values), first: async () => db.prepare(sql).get(...args) ?? null,
    run: async () => { db.prepare(sql).run(...args); return { success: true }; }, now: () => db.prepare(sql).run(...args),
  });
  return { prepare: (sql) => wrap(sql), batch: async (list) => { db.exec('BEGIN'); try { list.forEach((s) => s.now()); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } } };
}
function world({ human = { success: true, hostname: 'site.example', action: 'play' } } = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../rewards/schema.sql', import.meta.url), 'utf8'));
  const env = { DB: d1(db), SITE, TURNSTILE_SECRET: 'test-secret-0123456789', NETWORK_SALT: 'test-salt-0123456789', BRAKE: { limit: async () => ({ success: true }) } };
  globalThis.fetch = async () => Response.json(human);
  const send = async (name, body, now = T0, { ip = '10.0.0.1', origin = SITE, method = 'POST' } = {}) => {
    const answer = await handle(new Request(`https://api.example/${name}`, { method, headers: { Origin: origin, 'CF-Connecting-IP': ip }, body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined }), env, now);
    return { status: answer.status, ...(answer.status === 204 ? {} : await answer.json()) };
  };
  return { db, env, send, join: async (now, more) => (await send('start', { human: 'ok' }, now, more)).key };
}
const pull = { back: 150, down: 90 };
/** Plays all throws of one day, each after the last flight has ended. */
async function playDay({ send, db }, key, start, more) {
  let now = start; const all = [];
  for (let i = 0; i < RULES.dailyThrows; i++) { all.push(await send('throw', { key, ...pull, back: 100 + i }, now, more)); now = Math.max(now, db.prepare('SELECT MAX(next_at) AS n FROM players').get().n) + 1500; }
  return all;
}

test('the server draws the coins and ignores what the browser says about them', async () => {
  const w = world(); const key = await w.join();
  const r = await w.send('throw', { key, ...pull, coins: 99999, seed: 1, level: 50 });
  assert.equal(r.status, 200);
  assert.equal(r.coins, prizeOf(r.seed));
  assert.equal(r.level_after <= 2, true);
});

test('a recovery code gives the same player and coins on another phone', async () => {
  const w = world(); const key = await w.join();
  await playDay(w, key, T0);
  const here = await w.send('me', { key }, T0 + 9 * 3600000);
  const code = readCode(writeCode(clean(null), key));
  const there = await w.send('me', { key: code.key }, T0 + 9 * 3600000, { ip: '192.0.2.7' });
  assert.equal(there.status, 200);
  assert.ok(there.coins > 0);
  assert.deepEqual(there, here);
});

test('a second throw during the flight, or at the same moment, gives nothing', async () => {
  const w = world(); const key = await w.join();
  const both = await Promise.all([1, 2, 3, 4, 5].map(() => w.send('throw', { key, ...pull })));
  assert.equal(both.filter((r) => r.status === 200).length, 1);
  assert.equal((await w.send('throw', { key, ...pull }, T0 + 500)).error, 'flying');
  assert.equal(w.db.prepare('SELECT COUNT(*) AS n FROM throws').get().n, 1);
});

test('a player gets a prize for a fixed number of throws per day', async () => {
  const w = world(); const key = await w.join();
  const day = await playDay(w, key, T0);
  assert.ok(day.every((r) => r.status === 200) && day.at(-1).left === 0);
  assert.equal((await w.send('throw', { key, ...pull }, T0 + 6 * 3600000)).error, 'day');
  assert.equal((await w.send('throw', { key, ...pull }, T0 + DAY)).error, 'human');
  await w.send('start', { key, human: 'ok' }, T0 + DAY);
  assert.equal((await w.send('throw', { key, ...pull }, T0 + DAY)).status, 200);
});

test('many players on one network share one limit', async () => {
  const w = world();
  const keys = [await w.join(), await w.join(), await w.join()];
  assert.equal((await w.send('start', { human: 'ok' })).error, 'network');
  for (const key of keys) await playDay(w, key, T0);
  w.db.exec('UPDATE players SET used = 0, next_at = 0');
  assert.equal((await w.send('throw', { key: keys[0], ...pull }, T0 + 8 * 3600000)).error, 'network');
  const net = (ip) => networkOf(new Request('https://x.example', { headers: { 'CF-Connecting-IP': ip } }), w.env);
  assert.equal(await net('2001:db8:1:2::5'), await net('2001:db8:1:2:9:9:9:9'));
  assert.notEqual(await net('2001:db8:1:2::5'), await net('2001:db8:1:3::5'));
});

test('the budget of the week is never passed', async () => {
  const w = world(); const key = await w.join();
  w.db.prepare('INSERT INTO weeks VALUES (?, ?)').run(weekOf(T0), RULES.weekCoins - 2);
  await playDay(w, key, T0);
  assert.ok(w.db.prepare('SELECT spent FROM weeks').get().spent <= RULES.weekCoins);
  assert.ok(w.db.prepare('SELECT coins FROM players').get().coins <= 2);
});

test('nobody plays without the human check, and a check for another site does not count', async () => {
  for (const human of [{ success: false }, { success: true, hostname: 'bad.example', action: 'play' }, { success: true, hostname: 'site.example', action: 'other' }]) {
    assert.equal((await world({ human }).send('start', { human: 'x' })).error, 'human');
  }
  assert.equal((await world().send('start', {})).error, 'human');
});

test('coins leave only above the limits, one time, and to one player per address', async () => {
  const w = world(); const key = await w.join(); const other = await w.join();
  const late = T0 + 20 * DAY;
  for (const k of [key, other]) await w.send('start', { key: k, human: 'ok' }, late);
  assert.equal((await w.send('claim', { key, address: WALLET }, late)).error, 'early');
  w.db.exec(`UPDATE players SET coins = ${RULES.minCoins + 7}, level = ${RULES.minLevel}`);
  assert.equal((await w.send('claim', { key, address: '0x123' }, late)).error, 'address');
  const both = await Promise.all([w.send('claim', { key, address: WALLET }, late), w.send('claim', { key, address: WALLET }, late)]);
  assert.equal(both.filter((r) => r.status === 200).length, 1);
  assert.equal(both.find((r) => r.status !== 200).error, 'early');
  assert.equal(w.db.prepare('SELECT SUM(coins) AS n FROM claims').get().n, RULES.minCoins + 7);
  assert.equal((await w.send('claim', { key: other, address: WALLET.toUpperCase().replace('0X', '0x') }, late)).error, 'address');
});

test('a new player cannot claim, even with enough coins', async () => {
  const w = world(); const key = await w.join();
  w.db.exec('UPDATE players SET coins = 5000, level = 90');
  assert.equal((await w.send('claim', { key, address: WALLET })).error, 'early');
});

test('bad requests stop at the door', async () => {
  const w = world(); const key = await w.join();
  assert.equal((await w.send('me', { key }, T0, { origin: 'https://evil.example' })).status, 403);
  assert.equal((await w.send('me', '{"key":')).error, 'json');
  assert.equal((await w.send('me', { key, x: 'a'.repeat(5000) })).status, 413);
  assert.equal((await w.send('toString', {})).status, 404);
  assert.equal((await w.send('me', { key: "' OR 1=1 --" })).error, 'start');
  assert.equal((await w.send('throw', { key, back: 'NaN', down: null })).error, 'pull');
  assert.equal((await w.send('me', {}, T0, { method: 'OPTIONS' })).status, 204);
  assert.equal(cleanAddress(`0x${'0'.repeat(40)}`), null);
});

test('a broken database gives no coins and no details', async () => {
  const w = world(); const key = await w.join();
  const quiet = console.error; console.error = () => {};
  w.db.exec('DROP TABLE weeks');
  const r = await w.send('throw', { key, ...pull });
  console.error = quiet;
  assert.deepEqual(r, { status: 503, error: 'server' });
  assert.equal(w.db.prepare('SELECT coins FROM players').get().coins, 0);
});

test('the review marks a robot and finds changed throws', async () => {
  const w = world(); const key = await w.join();
  const { id } = w.db.prepare('SELECT id FROM players').get();
  const row = w.db.prepare('INSERT INTO throws VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  for (let i = 0; i < 120; i++) row.run(id, i + 1, T0 + i * 3600000, 'n', i, 1, 150, 90, prizeOf(i));
  const { sum } = w.db.prepare('SELECT SUM(coins) AS sum FROM throws').get();
  w.db.prepare("INSERT INTO claims VALUES ('r', ?, ?, ?, ?, 'waiting')").run(id, WALLET, sum, T0 + 20 * DAY);
  assert.deepEqual(review(w.db, T0 + 20 * DAY)[0].warnings, ['same pull every time', 'plays in all hours of the day']);
  w.db.exec('UPDATE throws SET coins = 10 WHERE turn = 120');
  assert.ok(review(w.db, T0 + 20 * DAY)[0].warnings.includes('the saved throws do not match the rules'));
  assert.ok(key);
});

test('a claim without enough saved throws gets a warning', () => {
  const w = world(); const [now, id] = [T0 + 40 * DAY, 'p'];
  w.db.prepare('INSERT INTO players (id, created, human_day) VALUES (?, ?, 0)').run(id, T0);
  const claim = w.db.prepare("INSERT INTO claims VALUES (?, ?, ?, ?, ?, 'waiting')");
  claim.run('empty', id, WALLET, 400, now);
  const of = (ref) => review(w.db, now).find((c) => c.ref === ref).warnings;
  assert.ok(of('empty').includes('the saved throws explain only 0 of 400 coins'));
  const row = w.db.prepare('INSERT INTO throws VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  let sum = 0;
  for (let i = 0; i < 60; i++) { row.run(id, i + 1, now + 1 + i, 'n', i, 1, 100 + i, 90, prizeOf(i)); sum += prizeOf(i); }
  claim.run('exact', id, WALLET, sum, now + 1000);
  claim.run('again', id, WALLET, sum, now + 2000);
  assert.ok(!of('exact').some((text) => text.includes('explain only')));
  assert.ok(of('again').includes(`the saved throws explain only 0 of ${sum} coins`));
});

test('the payment is never more than the pool or the highest rate', () => {
  const claims = [{ coins: 300 }, { coins: 700 }, { coins: 1 }];
  assert.ok(share(claims, 500).reduce((sum, c) => sum + c.amount, 0) <= 500);
  assert.deepEqual(share(claims, 1e9).map((c) => c.amount), [3000, 7000, 10]);
  assert.deepEqual(share([], 500), []);
});

test('the week costs a part of the income, and a high price lowers the rate', () => {
  assert.equal(poolOf(0, 0.001), 0);
  assert.equal(poolOf(100, 0.001), 20000);
  assert.equal(poolOf(1e9, 0.000004), RULES.weekCoins * RULES.maxPerCoin);
  for (const [income, price] of [[NaN, 1], [5, 0], [-1, 1], [5, NaN]]) assert.throws(() => poolOf(income, price));
  assert.deepEqual(share([{ coins: 300 }], 1e9, 0.01).map((c) => c.amount), [150]);
  for (const price of [4e-6, 1e-4, 1e-2, 1]) assert.ok(share([{ coins: RULES.weekCoins }], 1e12, price)[0].amount * price <= RULES.weekCoins * RULES.maxUsdPerCoin + 1e-6);
});

test('a server without a secret, a brake or a network address stays closed', async () => {
  const quiet = console.error; console.error = () => {};
  for (const missing of ['TURNSTILE_SECRET', 'NETWORK_SALT', 'BRAKE']) {
    const w = world(); delete w.env[missing];
    assert.deepEqual(await w.send('start', { human: 'ok' }), { status: 503, error: 'server' });
  }
  console.error = quiet;
  const w = world(); const bare = new Request('https://api.example/start', { method: 'POST', headers: { Origin: SITE }, body: '{"human":"ok"}' });
  assert.equal((await handle(bare, w.env, T0)).status, 403);
  w.env.BRAKE = { limit: async () => ({ success: false }) };
  assert.equal((await w.send('start', { human: 'ok' })).status, 429);
  assert.equal(w.db.prepare('SELECT COUNT(*) AS n FROM players').get().n, 0);
});

test('the page is closed for other servers until the prize opens, and closes again', () => {
  const files = { token: readFileSync(new URL('../site/js/token.js', import.meta.url), 'utf8'), page: readFileSync(new URL('../site/game.html', import.meta.url), 'utf8') };
  const open = change(files, 'https://prize.example.dev', '1x00000000000000000000AA');
  assert.match(open.page, /connect-src https:\/\/prize\.example\.dev; frame-src https:\/\/challenges\.cloudflare\.com;/);
  assert.deepEqual(change(open, null), change(files, null));
  assert.throws(() => change(files, 'http://prize.example.dev', '1x00000000000000000000AA'));
  assert.throws(() => change(files, "https://prize.example.dev", "x'; alert(1)//"));
});

test('old network data and old throws are removed', async () => {
  const w = world(); const key = await w.join();
  await w.send('throw', { key, ...pull });
  await tidy(w.env, T0 + 61 * DAY);
  assert.equal(w.db.prepare('SELECT (SELECT COUNT(*) FROM networks) + (SELECT COUNT(*) FROM throws) AS n').get().n, 0);
});
