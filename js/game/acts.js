// What the things do with the cat. The state changes in place, because this runs 60 times per second.
import { KINDS } from './kinds.js';

export const TICKS = 60;
export const DT = 1 / TICKS;
export const FEET = 38;

/** Height of a wire or a rainbow at x. */
export function lineY(item, x) {
  const t = (x - item.x) / item.span;
  return item.y + 4 * KINDS[item.kind].sag * t * (1 - t);
}

// Sine and cosine can differ between machines, so the swing turns with exact steps instead.
const TURN = { cos: 0.9921147013, sin: 0.1253332336 };
/** cos and sin of 0 to 90 degrees from a table of tens, straight lines between them. Enough for a throw. */
const COS = [1, 0.9848, 0.9397, 0.866, 0.766, 0.6428, 0.5, 0.342, 0.1736, 0];
const between = (table, at) => { const i = Math.min(8, Math.floor(at)); return table[i] + (table[i + 1] - table[i]) * (at - i); };
const aim = (degrees, power) => ({ vx: between(COS, degrees / 10) * power, vy: -between(COS, 9 - degrees / 10) * power });

const free = (run, vx, vy) => { run.vx = vx; run.vy = vy; return true; };

/** Each ride moves the cat by one tick and returns true at its end. */
export const RIDES = {
  wire(run, { item, kind }) {
    run.vx = Math.min(1500, Math.max(kind.speed, run.vx) + kind.gain * DT);
    run.x += run.vx * DT;
    run.y = lineY(item, run.x) - FEET;
    return run.x >= item.x + item.span && free(run, run.vx * 0.88, kind.end);
  },
  carry(run, { item, kind, time, dx, dy }) {
    // The carrier needs a moment to come to the paws of the cat.
    const rest = Math.max(0, 1 - time / 12) ** 2;
    run.vx += (kind.speed - run.vx) * 2 * DT;
    run.x += run.vx * DT;
    if (run.y > -1500) run.y += kind.climb * DT;
    run.y = Math.min(run.y, -FEET - 30);
    item.x = run.x + kind.dx + (dx - kind.dx) * rest;
    item.y = run.y + kind.dy + (dy - kind.dy) * rest;
    return time >= kind.length && free(run, run.vx + (kind.boost ?? 0), kind.end);
  },
  drive(run, ride) {
    const { item, kind } = ride;
    ride.speed = Math.min(kind.max, ride.speed + (kind.max - kind.start) * 0.75 * DT);
    item.x += ride.speed * DT;
    run.x += (item.x - 14 - run.x) * 6 * DT + ride.speed * DT;
    run.y = -kind.seat - FEET;
    return ride.time >= kind.length && free(run, ride.speed, kind.end);
  },
  fling(run, ride) {
    const { item, kind } = ride;
    run.x += (item.x + kind.dx - run.x) * 0.3;
    run.y += (kind.dy - run.y) * 0.3;
    if (ride.time < kind.hold) return false;
    const { vx, vy } = aim(ride.angle, kind.power * ride.force);
    return free(run, vx, vy);
  },
  swing(run, ride) {
    const { item, kind } = ride;
    [ride.a, ride.b] = [ride.a * TURN.cos - ride.b * TURN.sin, ride.a * TURN.sin + ride.b * TURN.cos];
    const reach = Math.min(1, ride.time / 16);
    run.x += (item.x + ride.a * kind.radius - run.x) * (0.25 + 0.75 * reach);
    run.y += (item.y - kind.height + ride.b * kind.radius - run.y) * (0.25 + 0.75 * reach);
    // It lets go while the cat moves forward and up.
    if (ride.time < kind.turns * 50 || !(ride.a < -0.5 && ride.b < -0.3)) return false;
    const { vx, vy } = aim(ride.angle, kind.power * ride.force);
    return free(run, vx, vy);
  },
  warp(run, ride) {
    const { item, kind } = ride;
    if (ride.time === 1) ride.from = run.x;
    run.x = ride.from + (item.x + kind.distance - ride.from) * Math.min(1, ride.time / kind.hold);
    run.y = 20;
    return ride.time >= kind.hold && free(run, 420, -900);
  },
};

/** Acts that change the flight at once. */
export const HITS = {
  bounce(run, item, kind) {
    run.y = item.y - kind.top - FEET;
    run.vy = -Math.max(kind.up, run.vy * 0.9);
    run.vx = Math.max(260, run.vx * kind.keep);
  },
  push(run, item, kind) {
    run.vx = Math.max(150, Math.max(240, run.vx * kind.keep) + kind.vx);
    run.vy = Math.min(kind.vy, run.vy > 0 ? -run.vy * 0.5 : run.vy);
  },
  slow(run, item, kind) {
    run.vx *= kind.keep;
    run.vy *= 0.5;
  },
  glide(run, item, kind) {
    run.glide = kind.length;
    run.vy = Math.min(run.vy, -150);
  },
};
