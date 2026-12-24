import test from 'node:test';
import assert from 'node:assert/strict';
import { KINDS, NAMES } from '../site/js/game/kinds.js';
import { AVERAGE, chances, prizeOf } from '../site/js/game/luck.js';
import { EYES, MAX_TICKS, PULL, cleanPull, createRun, goalOf, launch, replay, step, judge } from '../site/js/game/sim.js';
import { PER, PLACES, arrives, placeOf, toNext, visited } from '../site/js/game/places.js';
import { choose, clean, join, keeps, load, record, save } from '../site/js/game/store.js';
import { readCode, writeCode } from '../site/js/game/code.js';
import { firstMark, nextMark, shareOf } from '../site/js/game/marks.js';

const pull = { back: 170, down: 80 };
const many = (level, p) => Array.from({ length: 200 }, (_, i) => replay({ seed: i * 7919 + level, level, pull: p }));

test('the same three numbers give the same flight', () => {
  for (const seed of [1, 77, -5, 2 ** 31 - 1]) assert.deepEqual(replay({ seed, level: 3, pull }), replay({ seed, level: 3, pull }));
});

test('a throw gives exactly the coins that were drawn, for every pull and level', () => {
  for (const [level, p] of [[1, pull], [40, pull], [1, { back: 12, down: 0 }], [9, { back: 60, down: 190 }]]) {
    for (let i = 0; i < 200; i++) {
      const seed = i * 104729 + level;
      const r = replay({ seed, level, pull: p });
      assert.equal(r.coins, prizeOf(seed), `seed ${seed} level ${level}`);
      assert.ok(r.ticks <= MAX_TICKS && Number.isSafeInteger(r.metres) && r.metres >= 0);
    }
  }
});

test('the coins follow the published chances', () => {
  const n = 200000;
  const seen = new Map();
  for (let seed = 0; seed < n; seed++) seen.set(prizeOf(seed), (seen.get(prizeOf(seed)) ?? 0) + 1);
  let sum = 0;
  for (const { coins, share } of chances()) {
    assert.ok(Math.abs((seen.get(coins) ?? 0) / n - share) < 0.004, `${coins} coins`);
    sum += coins * share;
  }
  assert.ok(Math.abs(sum - AVERAGE) < 1e-9 && AVERAGE < 1);
});

test('there are about fifty things and the cat can meet all of them', () => {
  assert.ok(NAMES.length >= 50);
  const met = new Set();
  for (let seed = 0; seed < 3000 && met.size < NAMES.length; seed++) replay({ seed, level: 5, pull }).met.forEach((name) => met.add(name));
  assert.deepEqual(NAMES.filter((name) => !met.has(name)), []);
  assert.ok(NAMES.every((name) => KINDS[name].odds > 0));
});

test('each throw has only a part of the things', () => {
  const pools = Array.from({ length: 50 }, (_, seed) => { const run = createRun(seed); return [...run.street.list, ...run.air.list].map((k) => k.name).join(); });
  assert.equal(new Set(pools).size, 50);
  assert.ok(pools.every((p) => p.split(',').length < NAMES.length));
});

test('a weak throw reaches no goal, a good throw often does, and goals grow', () => {
  assert.ok(many(1, { back: 40, down: 20 }).filter((r) => r.passed).length < 100);
  assert.ok(many(1, pull).filter((r) => r.passed).length > 120);
  assert.ok(goalOf(2) > goalOf(1) && goalOf(50) > goalOf(31));
});

test('a pull outside the limits is cut to the limit', () => {
  for (const p of [{ back: 1e9, down: 1e9 }, { back: NaN, down: undefined }, { back: -50, down: -900 }]) {
    const { back, down } = cleanPull(p.back, p.down);
    assert.ok(Math.hypot(back, down) <= PULL && back > 0 && Number.isInteger(back) && Number.isInteger(down));
  }
});

test('nothing moves before the throw', () => {
  const run = createRun(4);
  assert.deepEqual(step(run), []);
  assert.equal(run.x, 0);
  launch(run, pull);
  step(run);
  assert.ok(run.x > 0 && run.eyes === EYES);
});

test('a found thing counts one time, and outfits open with found things', () => {
  const result = { coins: 2, metres: 120, met: NAMES.slice(0, 8), cause: 'rest', passed: true };
  const one = record(clean(null), result);
  assert.deepEqual([one.fresh.length, one.opened, one.state.level, one.state.coins, one.newBest], [8, ['scarf'], 2, 2, true]);
  const two = record(one.state, result);
  assert.deepEqual([two.fresh, two.opened, two.state.found.length], [[], [], 8]);
  assert.equal(choose(one.state, 'scarf').outfit, 'scarf');
  assert.equal(choose(one.state, 'crown').outfit, 'none');
});

test('coins stay when the browser keeps them, and also when it keeps nothing', () => {
  const box = new Map();
  const old = globalThis.localStorage;
  const use = (store) => Object.defineProperty(globalThis, 'localStorage', { value: store, configurable: true, writable: true });
  try {
    use({ getItem: (key) => box.get(key) ?? null, setItem: (key, value) => box.set(key, value) });
    const throwOne = (page) => save(record(load(page), { coins: 3, metres: 90, met: [], cause: 'rest', passed: false }).state);
    const start = clean(null);
    throwOne(start); // tab one
    const second = throwOne(start); // tab two still knows the old number
    assert.deepEqual([load().coins, keeps(second)], [6, true]);
    use({ getItem: () => null, setItem: () => { throw new Error('full'); } });
    assert.deepEqual([load(second).coins, keeps(second)], [6, false]);
  } finally { use(old); }
});

const game = clean({ best: 734, coins: 129, level: 9, found: NAMES.filter((_, i) => i % 3 === 0), outfit: 'goggles' });
const secret = 'a0'.repeat(31) + '0f';

test('a recovery code brings back the game and the prize player', () => {
  for (const key of [null, secret]) assert.deepEqual(readCode(writeCode(game, key)), { state: game, key });
  const all = clean({ best: 1e9, coins: 1e9, level: 1e9, found: NAMES, outfit: 'crown' });
  assert.deepEqual(readCode(writeCode(all)).state, all);
  assert.deepEqual(readCode(writeCode(clean(null))).state, clean(null));
  const code = writeCode(game, secret);
  assert.deepEqual(readCode(`  ${code.toLowerCase().replaceAll('-', ' ').replaceAll('0', 'o').replaceAll('1', 'l')}\n`), { state: game, key: secret });
});

test('a code with a mistake is refused, and other text too', () => {
  const code = writeCode(game, secret).replaceAll('-', '');
  for (let i = 0; i < code.length - 1; i++) assert.equal(readCode(code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1)), null, `letter ${i}`);
  for (const bad of ['', 'x', 'UUUU', code.slice(0, -3), code + 'ABCD', 'A'.repeat(9999), null, 5, 'legal winner thank year wave sausage worth useful legal winner thank yellow']) assert.equal(readCode(bad), null);
});

test('a code never takes anything away and never counts two times', () => {
  const mine = clean({ best: 900, coins: 40, level: 3, found: [NAMES[1]], outfit: 'none' });
  const once = join(mine, game);
  assert.deepEqual([once.best, once.coins, once.level, once.outfit], [900, 129, 9, 'goggles']);
  assert.ok([NAMES[1], ...game.found].every((name) => once.found.includes(name)));
  assert.deepEqual(join(once, game), once);
});

test('codes that players already keep still work', () => {
  assert.deepEqual(readCode('0418-20EY-0M4G-EJCJ-4H4S-4901-AK8A-T')?.state, game);
});

test('changed browser data cannot break the game', () => {
  for (const bad of [null, 5, 'x', [], { coins: -4, best: 1.5, level: 0, found: 'dog', outfit: 'crown' }, { found: ['nothing', '__proto__'], outfit: '<b>' }]) {
    assert.deepEqual(clean(bad), clean(null));
  }
});

test('the server and the browser see the same flight', () => {
  for (let seed = -150; seed < 150; seed++) {
    const shot = { seed: seed * 7919, level: 1 + (Math.abs(seed) % 40), pull: { back: 60 + (Math.abs(seed) % 120), down: 40 } };
    assert.deepEqual(judge(shot), replay(shot));
  }
});

test('the journey changes the city every few levels and never runs out of cities', () => {
  assert.equal(placeOf(1).id, 'van');
  assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length);
  const levels = Array.from({ length: PLACES.length * PER * 2 }, (_, i) => i + 1);
  for (const level of levels) {
    assert.equal(arrives(level), level > 1 && placeOf(level).id !== placeOf(level - 1).id);
    assert.notEqual(placeOf(level).id, placeOf(level + toNext(level)).id);
  }
  assert.equal(new Set(levels.filter((l) => l <= PLACES.length * PER).map((l) => placeOf(l).id)).size, PLACES.length);
  assert.equal(visited(1), 1);
  assert.equal(visited(500), PLACES.length);
});

test('every city has a name in the text', async () => {
  const { default: en } = await import('../site/locales/en.js');
  assert.deepEqual(Object.keys(en.game.cities).sort(), PLACES.map((p) => p.id).sort());
});

test('after the goal there is always a next flag', () => {
  assert.deepEqual(firstMark(116), { from: 0, n: 116, best: false });
  assert.deepEqual(nextMark(116, 0), { from: 116, n: 250, best: false });
  assert.deepEqual(nextMark(116, 180), { from: 116, n: 180, best: true });
  assert.deepEqual(nextMark(250, 180), { from: 250, n: 500, best: false });
  assert.deepEqual(nextMark(116, 900), { from: 116, n: 250, best: false });
  assert.equal(shareOf(nextMark(250, 0), 375), 0.5);
});
