// The rules of the game, without drawing. One throw is one seed, one level and one pull of the clothesline.
// The same three always give the same flight and the same coins, so a server can fly it itself.
// For that reason: no Math.random, no sin, no clock. The state changes in place, because this runs 60 times per second.
import { DT, FEET, HITS, RIDES, TICKS, lineY } from './acts.js';
import { KINDS, NAMES } from './kinds.js';
import { dice, placeCoins, prizeOf } from './luck.js';

export { TICKS, lineY };
export const METRE = 30;
export const EYES = 2;
export const PULL = 200;
export const START_Y = -470;
export const FEVER_CHAIN = 5;
export const FEVER_TICKS = 270;
export const MAX_TICKS = TICKS * 70;

const SPAWN_AHEAD = 4200;
const KEEP_BEHIND = 1500;
const TIDY = 10;

export const metres = (run) => Math.max(0, Math.floor(run.x / METRE));
export const goalOf = (level) => 100 + Math.min(level - 1, 30) * 8 + Math.max(0, level - 31) * 2;
export const strength = (level) => 1120 + Math.min(30, level - 1) * 16;

/** The things of this throw: about two thirds of all, so each street is different. Traps come more often in high levels. */
function poolOf(roll, place, level) {
  const danger = 0.7 + Math.min(30, level) * 0.045;
  const list = NAMES.filter((name) => KINDS[name].place === place && (KINDS[name].odds > 9 || roll() < 0.66))
    .map((name) => ({ name, odds: KINDS[name].odds * (KINDS[name].bad ? danger : 1) }));
  return { list, total: list.reduce((sum, { odds }) => sum + odds, 0) };
}
function pick(run, pool) {
  let at = run.roll() * pool.total;
  return (pool.list.find(({ odds }) => (at -= odds) < 0) ?? pool.list[0]).name;
}

function put(run, name, x) {
  const kind = KINDS[name];
  const wide = Array.isArray(kind.room);
  const span = wide ? kind.room[0] + run.roll() * (kind.room[1] - kind.room[0]) : 0;
  const room = wide ? span + 60 : kind.room;
  run.items.push({
    id: run.nextId++, kind: name, x: wide ? x : x + room / 2, y: kind.place === 'air' ? -(kind.low + run.roll() * (kind.high - kind.low)) : 0,
    span, look: Math.floor(run.roll() * 3), gone: false, used: false, hit: 0, left: 0,
  });
  return room;
}

function spawn(run) {
  const end = run.x + SPAWN_AHEAD;
  while (run.nextStreet < end) run.nextStreet += put(run, pick(run, run.street), run.nextStreet) + 130 + run.roll() * 300;
  while (run.nextAir < end) run.nextAir += put(run, pick(run, run.air), run.nextAir) + 260 + run.roll() * 560;
}

export function createRun(seed, level = 1) {
  const roll = dice(seed);
  return {
    seed, level, roll, street: poolOf(roll, 'street', level), air: poolOf(roll, 'air', level), wind: (roll() - 0.5) * 70,
    tick: 0, x: 0, y: START_Y, vx: 0, vy: 0, flying: false, floor: false, ride: null, glide: 0,
    eyes: EYES, safe: 0, chain: 0, fever: 0, coins: 0, treasure: [], met: [],
    over: false, out: null, passed: false, quiet: 0, cause: null, items: [], nextId: 1, nextStreet: 560, nextAir: 700,
  };
}

/** A pull is two whole numbers: how far the finger went back and down. This keeps the throw equal on every device. */
export function cleanPull(back, down) {
  const x = Math.max(12, Math.round(back) || 0);
  const y = Math.max(-60, Math.round(down) || 0);
  const length = Math.sqrt(x * x + y * y);
  const fit = length > PULL ? PULL / length : 1;
  return { back: Math.floor(x * fit), down: Math.trunc(y * fit) };
}

function start(run, pull) {
  const { back, down } = cleanPull(pull.back, pull.down);
  const power = strength(run.level) / PULL;
  run.vx = back * power;
  run.vy = -down * power;
  run.flying = true;
  spawn(run);
}

/** Flies the throw once without coins to learn the way, then puts the coins on it. */
export function launch(run, pull) {
  const scout = createRun(run.seed, run.level);
  const path = [[scout.x, scout.y]];
  const gifts = [];
  start(scout, pull);
  while (!scout.over) {
    if (step(scout).some(({ type }) => type === 'meet')) gifts.push(scout.tick);
    path.push([scout.x, scout.y]);
  }
  run.treasure = placeCoins(run.seed, path, gifts);
  run.quiet = gifts.at(-1) ?? 0;
  start(run, pull);
}

function finish(run, cause, events) {
  run.over = true;
  run.cause = cause;
  events.push({ type: 'end', cause });
}

/** Five helpers in one flight open both eyes. Then nothing can stop the cat for a while. */
function helped(run, events) {
  if (run.fever > 0) return;
  run.chain += 1;
  events.push({ type: 'chain', count: run.chain });
  if (run.chain < FEVER_CHAIN) return;
  run.chain = 0;
  run.fever = FEVER_TICKS;
  run.eyes = EYES;
  events.push({ type: 'fever' });
}

function trapped(run, item, kind, events) {
  if (run.safe > 0) return;
  run.eyes -= 1;
  run.chain = 0;
  run.safe = 70;
  run.vx *= 0.62;
  run.vy = kind.vy;
  events.push({ type: 'hit', kind: item.kind, x: item.x, y: run.y });
  if (run.eyes === 0) run.out = item.kind; // The cat falls to the street first, then the flight ends.
}

function meet(run, item, kind, events) {
  item.used = true;
  item.hit = run.tick;
  if (!run.met.includes(item.kind)) run.met.push(item.kind);
  if (kind.bad && run.fever > 0) { events.push({ type: 'smash', kind: item.kind, x: item.x, y: run.y }); return; }
  if (kind.act === 'trap') { trapped(run, item, kind, events); return; }
  const healed = Boolean(kind.heal) && run.eyes < EYES;
  if (healed) run.eyes += 1;
  if (RIDES[kind.act]) {
    run.glide = 0;
    run.ride = { item, kind, time: 0, dx: item.x - run.x, dy: item.y - run.y, speed: kind.start ?? 0, a: 0, b: 1, angle: 0, force: 1 };
    if (kind.act === 'fling' || kind.act === 'swing') {
      run.ride.angle = (kind.from ?? 25) + run.roll() * ((kind.to ?? 60) - (kind.from ?? 25));
      run.ride.force = 0.75 + run.roll() * 0.35;
    }
    run.floor = false;
  } else HITS[kind.act](run, item, kind);
  events.push({ type: 'meet', kind: item.kind, act: kind.act, healed, x: item.x, y: Math.min(run.y, item.y) });
  if (!kind.bad) helped(run, events);
}

function ground(run, events) {
  run.y = -FEET;
  if (run.vy > 210 && !run.out) {
    events.push({ type: 'ground', power: run.vy });
    run.vy *= -0.46;
    run.vx *= 0.76;
    return;
  }
  run.vy = 0;
  run.floor = true;
  run.vx -= run.vx * (run.out ? 4 : 1.9) * DT + 60 * DT;
  if (run.vx < 45) finish(run, run.out ?? 'rest', events);
}

function move(run, events) {
  if (run.ride) {
    const { ride } = run;
    ride.time += 1;
    if (!RIDES[ride.kind.act](run, ride)) return;
    ride.item.left = run.tick;
    run.ride = null;
    events.push({ type: 'rideEnd', kind: ride.item.kind, act: ride.kind.act, x: run.x, y: run.y });
    return;
  }
  run.floor = false;
  if (run.glide > 0) run.glide -= 1;
  const heavy = run.glide > 0 && run.vy > -60 ? 130 : run.fever > 0 ? 600 : 880;
  run.vy += heavy * DT;
  if (run.glide > 0) run.vy = Math.min(run.vy, 130);
  run.vx += (run.wind - run.vx * 0.03) * DT;
  run.x += run.vx * DT;
  run.y += run.vy * DT;
  if (run.y >= -FEET) { run.glide = 0; ground(run, events); }
}

const TOUCH = {
  top: (run, item, kind) => run.vy > 0 && Math.abs(run.x - item.x) < kind.half + 14 && run.y > item.y - kind.top - FEET && run.y < item.y - kind.top + 34,
  body: (run, item, kind) => Math.abs(run.x - item.x) < kind.half && run.y > -kind.high - FEET - 4,
  near: (run, item, kind) => (run.x - item.x) ** 2 + Math.max(Math.abs(run.y - item.y - (kind.reach ?? 0) / 2) - (kind.reach ?? 0) / 2, 0) ** 2 < kind.size ** 2,
  wire: (run, item) => run.vy > 0 && run.x > item.x && run.x < item.x + item.span - 60 && Math.abs(run.y + FEET - lineY(item, run.x)) < 9 + run.vy * DT,
};

/** Vehicles roll before the cat lands on them, and birds fly away after a ride. */
function live(run, item, kind) {
  if (kind.act === 'drive' && item !== run.ride?.item && item.x < run.x + 2200) item.x += (item.left ? 420 : kind.start) * DT;
  if (kind.act === 'carry' && item.left) { item.x += 260 * DT; item.y -= 210 * DT; }
}

function collect(run, events) {
  for (const coin of run.treasure) {
    if (coin.tick !== run.tick) continue;
    run.coins += 1;
    events.push({ type: 'coin', x: run.x, y: run.y - 30, count: run.coins });
  }
  run.treasure = run.treasure.filter((coin) => coin.tick !== run.tick && coin.x > run.x - KEEP_BEHIND);
}

/** Moves the flight by one tick and returns what happened. */
export function step(run) {
  const events = [];
  if (run.over || !run.flying) return events;
  run.tick += 1;
  if (run.safe > 0) run.safe -= 1;
  if (run.fever > 0 && --run.fever === 0) events.push({ type: 'feverEnd' });
  move(run, events);
  for (const item of run.items) {
    const kind = KINDS[item.kind];
    live(run, item, kind);
    if (run.ride || item.used || run.out || run.over || item.x > run.x + 300 || item.x + item.span < run.x - 300) continue;
    if (TOUCH[kind.zone](run, item, kind)) meet(run, item, kind, events);
  }
  if (run.treasure.length > 0) collect(run, events);
  if (!run.passed && metres(run) >= goalOf(run.level)) { run.passed = true; events.push({ type: 'goal' }); }
  if (run.tick % TIDY === 0) {
    run.items = run.items.filter((item) => item === run.ride?.item || (item.x + item.span > run.x - KEEP_BEHIND && item.y > -4000));
    spawn(run);
  }
  if (!run.over && run.tick >= MAX_TICKS) finish(run, run.out ?? 'rest', events);
  return events;
}

export const resultOf = (run) => ({ coins: run.coins, metres: metres(run), met: [...run.met], cause: run.cause, passed: metres(run) >= goalOf(run.level), ticks: run.tick });

/** Flies a throw again from its three numbers. */
export function replay({ seed, level, pull }) {
  const run = createRun(seed, level);
  launch(run, pull);
  while (!run.over) step(run);
  return resultOf(run);
}

/** The same answer as `replay` in half the time: the coins do not change the flight, so the server flies it once. */
export function judge({ seed, level, pull }) {
  const run = createRun(seed, level);
  start(run, pull);
  while (!run.over) step(run);
  return { ...resultOf(run), coins: prizeOf(seed) };
}
