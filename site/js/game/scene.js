import { METRE, START_Y, lineY } from './sim.js';
import { createCoins, drawItem, flag } from './things.js';
import { css, hash } from './colour.js';
import { FAR, NEAR } from './landmarks.js';
import { INK, pen } from './pen.js';
import { PLACES } from './places.js';
import { house, pavement, roofBack, roofFront, street } from './town.js';
import { HOLD, drawCat } from './cat.js';

const CAT = 0.84;
const FEET = 38;
const HANGS = ['gull', 'stork', 'balloons', 'kite', 'drone', 'crane'];
const SITS = ['plane', 'hotair', 'catapult'];

// A street in the town of Van. Behind it: the lake, Mount Süphan with snow and Akdamar island with its church.
// The light goes from morning to night and back while the cat flies.
const LIGHTS = [
  { skyTop: '#5fb3dd', skyLow: '#e3f5f8', far: '#8fd3e3', top: '#46b4d6', deep: '#0f5a8c', hill: '#7fa3bd', near: '#5c8a86', snow: '#ffffff', sun: '#fff6d6', stars: 0 },
  { skyTop: '#4f74b8', skyLow: '#ffc68a', far: '#f2b48e', top: '#4d93bd', deep: '#1b3f77', hill: '#87799f', near: '#5a5f7d', snow: '#ffdcc4', sun: '#ffdf8e', stars: 0 },
  { skyTop: '#0c1a3e', skyLow: '#42639c', far: '#345a90', top: '#22588c', deep: '#071531', hill: '#2c4470', near: '#1d3155', snow: '#b9cdea', sun: '#f2f6ff', stars: 1 },
  { skyTop: '#7aa6d8', skyLow: '#ffdccf', far: '#f1cfc8', top: '#57a9c9', deep: '#1a5684', hill: '#93a3c2', near: '#67838f', snow: '#fff1ea', sun: '#ffe9c2', stars: 0 },
];
const LEG = 260 * METRE;
const TAU = Math.PI * 2;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const PARSED = LIGHTS.map((light) => Object.fromEntries(Object.entries(light).map(([k, v]) => [k, typeof v === 'string' ? rgb(v) : v])));
const blend = (a, b, t) => (typeof a === 'number' ? a + (b - a) * t : a.map((v, i) => v + (b[i] - v) * t));

/** The light of the day after x units of flight. A city can start in the evening and can have its own colours by day. */
function lightAt(x, place) {
  const at = Math.max(0, x) / LEG + place.start;
  const i = Math.floor(at) % LIGHTS.length;
  const t = Math.max(0, Math.min(1, ((at % 1) - 0.55) / 0.45));
  const a = PARSED[i];
  const b = PARSED[(i + 1) % LIGHTS.length];
  const light = Object.fromEntries(Object.keys(a).map((k) => [k, blend(a[k], b[k], t * t * (3 - 2 * t))]));
  for (const k of ['far', 'top', 'deep', 'hill', 'skyTop', 'skyLow']) if (place[k]) light[k] = blend(place[k], light[k], k === 'hill' ? 0.3 : 0.25 + light.stars * 0.6);
  return light;
}

export function createScene(canvas) {
  const g = canvas.getContext('2d', { alpha: false });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const view = { base: 0, zoom: 1, lead: 0.5, w: 0, h: 0, scale: 1, x: 0, y: 0, shake: 0 };
  let coin;
  let bits = [];
  let trail = [];
  let time = 0;
  let place = PLACES[0];

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    const tall = box.height > box.width;
    view.base = tall ? Math.min(1180, 620 * (box.height / box.width)) : 780;
    fit();
    coin = createCoins(view.scale);
  }
  function fit() {
    view.h = view.base * view.zoom;
    view.scale = canvas.height / view.h;
    view.w = canvas.width / view.scale;
  }

  const add = (bit) => { if (bits.length < 260) bits.push({ age: 0, ...bit }); };
  function burst(x, y, count, make) { for (let i = 0; i < (calm ? count / 3 : count); i++) add({ x, y, ...make(Math.random(), Math.random()) }); }

  const star = (x, y, count, speed, colours, size = 7) => burst(x, y, count, (a, b) => ({ kind: 'spark', vx: Math.cos(a * TAU) * speed, vy: Math.sin(a * TAU) * speed, life: 0.4 + b * 0.4, size: size + b * size, colour: colours[Math.floor(b * colours.length)] }));
  const dust = (x, count, power) => burst(x, -8, count, (a, b) => ({ kind: 'dust', vx: (a - 0.4) * 340 * power, vy: -(30 + b * 130) * power, life: 0.4 + b * 0.4, size: 9 + b * 15 }));
  const FRUIT = ['#d8453e', '#f0a31c', '#6fae4e', '#f3c43c'];
  const REACT = {
    coin: (e) => star(e.x, e.y, 16, 240, ['#ffe28a', '#ffffff', '#f0a31c'], 8),
    ground: (e, run) => dust(run.x, 9, Math.min(1.3, e.power / 600)),
    meet: (e, run) => {
      if (e.healed) star(run.x, run.y, 20, 300, ['#7fd0f5', '#ffffff'], 9);
      if (['awning', 'melons', 'cart'].includes(e.kind)) burst(e.x, -90, 12, (a, b) => ({ kind: 'fruit', vx: (a - 0.4) * 520, vy: -340 - b * 330, life: 1.5, size: 8 + a * 4, colour: FRUIT[Math.floor(b * 4)] }));
      else if (['hydrant', 'puddle', 'fishstall'].includes(e.kind)) burst(e.x, run.y + 20, 24, (a, b) => ({ kind: 'drop', vx: (a - 0.5) * 520, vy: -(160 + b * 480), life: 1.1, size: 4 + b * 7 }));
      else if (['hay', 'carpets', 'mattress', 'cement', 'bin'].includes(e.kind)) burst(e.x, run.y + 34, 14, (a, b) => ({ kind: 'dust', vx: (a - 0.5) * 380, vy: -(40 + b * 190), life: 0.6 + b * 0.4, size: 9 + b * 14 }));
      else star(run.x, run.y + 24, 12, 240, ['#ffffff', '#ffe28a', '#7fd0f5']);
      if (e.act === 'push' && !calm) view.shake = 0.45;
    },
    rideEnd: (e, run) => {
      if (e.kind === 'balloons') star(run.x + 10, run.y - 150, 22, 330, ['#d8453e', '#1b86c4', '#f0a31c', '#2f9e6e'], 8);
      else if (e.kind === 'rocket') star(run.x, run.y, 40, 620, ['#ff5b6e', '#ffd65c', '#58c0f2', '#ffffff'], 10);
      else if (e.act === 'fling' || e.act === 'warp') { dust(run.x, 14, 1.2); view.shake = calm ? 0 : 0.6; }
      else if (e.act === 'drive') dust(run.x, 10, 1);
    },
    smash: (e) => star(e.x, e.y, 20, 430, ['#5cc3f5', '#ffc23d'], 8),
    hit: (e) => { view.shake = calm ? 0 : 1; star(e.x, e.y, 16, 330, ['#ffffff', '#d8453e'], 8); },
    goal: (e, run) => star(run.x, run.y - 20, 30, 460, ['#d8453e', '#ffffff', '#ffc23d', '#58c0f2'], 9),
    fever: (e, run) => star(run.x, run.y, 34, 520, ['#58c0f2', '#ffc23d', '#ffffff'], 10),
  };
  const react = (event, run) => REACT[event.type]?.(event, run);

  function sky(light, horizon) {
    const air = g.createLinearGradient(0, view.y, 0, horizon);
    air.addColorStop(0, css(light.skyTop)); air.addColorStop(1, css(light.skyLow));
    g.fillStyle = air; g.fillRect(view.x, view.y, view.w, horizon - view.y + 2);
    if (light.stars > 0.02) {
      for (let i = 0; i < 70; i++) {
        g.fillStyle = `rgb(255 255 255 / ${light.stars * (0.35 + 0.5 * Math.abs(Math.sin(time * 0.8 + i)))})`;
        g.beginPath(); g.arc(view.x + hash(i) * view.w, view.y + hash(i + 99) * (horizon - view.y) * 0.8, 1 + hash(i + 7) * 2, 0, TAU); g.fill();
      }
    }
    const sx = view.x + view.w * 0.76;
    const sy = horizon - Math.min(360, view.base * 0.31) * view.zoom;
    const halo = g.createRadialGradient(sx, sy, 30, sx, sy, 260);
    halo.addColorStop(0, css(light.sun, 0.6)); halo.addColorStop(1, css(light.sun, 0));
    g.fillStyle = halo; g.fillRect(sx - 260, sy - 260, 520, 520);
    // At night the sun becomes a moon: a second circle moves in and cuts a part away.
    const cut = Math.max(0, light.stars * 2 - 1);
    g.save();
    if (cut > 0) { g.beginPath(); g.rect(sx - 60, sy - 60, 120, 120); g.arc(sx + 18 + 80 * (1 - cut), sy - 10, 39, 0, TAU); g.clip('evenodd'); }
    g.fillStyle = css(light.sun); g.beginPath(); g.arc(sx, sy, 44, 0, TAU); g.fill();
    g.restore();
  }

  /** Calls draw(x, n) for each copy of a far thing that is on the screen. */
  function repeat(speed, gap, reach, draw) {
    const shift = view.x * (1 - speed);
    for (let n = Math.floor((view.x - shift - reach) / gap); n * gap + shift < view.x + view.w + reach; n++) draw(n * gap + shift, n);
  }

  function clouds(light, horizon) {
    repeat(0.08, 420, 260, (x, n) => {
      const y = horizon - 220 - hash(n) * 300;
      const size = 0.7 + hash(n + 5) * 0.7;
      g.fillStyle = css(blend(light.snow, light.skyLow, 0.25), 0.8);
      g.beginPath();
      for (const [cx, cy, r] of [[-70, 6, 30], [-30, -12, 42], [22, -20, 50], [72, 2, 34]]) { g.moveTo(x + (cx + r) * size, y + cy * size); g.arc(x + cx * size, y + cy * size, r * size, 0, TAU); }
      g.rect(x - 76 * size, y, 152 * size, 36 * size);
      g.fill();
    });
  }

  function ridge(speed, base, height, step, colour, seed) {
    const shift = view.x * (1 - speed);
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(view.x - 5, base);
    const from = Math.floor((view.x - shift) / step) - 1;
    for (let n = from; n * step + shift < view.x + view.w + step * 2; n++) {
      const top = base - height * (0.35 + 0.65 * hash(n + seed));
      const next = base - height * (0.35 + 0.65 * hash(n + 1 + seed));
      const x = n * step + shift;
      if (n === from) g.lineTo(x, top);
      g.quadraticCurveTo(x, top, x + step / 2, (top + next) / 2);
    }
    g.lineTo(view.x + view.w + 5, base);
    g.fill();
  }

  function lake(light, horizon) {
    const back = g.createLinearGradient(0, horizon, 0, 0);
    back.addColorStop(0, css(light.far)); back.addColorStop(1, css(light.top));
    g.fillStyle = back; g.fillRect(view.x, horizon, view.w, 10 - horizon);
    g.fillStyle = css(light.sun, 0.55);
    const sx = view.x + view.w * 0.76;
    for (let i = 0; i < 11; i++) { const wide = (18 + i * 10) * (0.7 + 0.3 * Math.sin(time * 2 + i * 1.7)); g.beginPath(); g.ellipse(sx + Math.sin(i * 2.4) * 10, horizon + 6 + i * 13, wide, 2.2, 0, 0, TAU); g.fill(); }
    g.fillStyle = css(light.snow, 0.35);
    repeat(0.14, 160, 40, (x, n) => { g.beginPath(); g.ellipse(x + hash(n) * 90, horizon + 14 + hash(n + 4) * 110, 16 + hash(n + 2) * 18, 1.8, 0, 0, TAU); g.fill(); });
  }

  /** Two rows of houses. Gaps between them show the lake. */
  function town(light) {
    repeat(0.34, 250, 260, (x, n) => { if (hash(n + 70) > 0.36) house(g, x, n + 300, light, place, { width: 150 + hash(n) * 70, height: 150 + hash(n + 2) * 130, haze: 0.42, base: -14 }); });
    g.fillStyle = css(blend(place.bush, light.deep, 0.25 + light.stars * 0.4));
    repeat(0.5, 120, 80, (x, n) => { g.beginPath(); g.arc(x + hash(n) * 60, 4, 34 + hash(n + 1) * 26, Math.PI, TAU); g.fill(); });
    repeat(0.62, 430, 360, (x, n) => { if (hash(n + 40) > 0.3) house(g, x, n, light, place, { width: 200 + hash(n + 9) * 120, height: 190 + hash(n + 6) * 190, haze: 0.1 }); });
  }

  /** What stands on the far shore, under the landmarks. */
  function shore(light, horizon) {
    if (place.low === 'hills') return ridge(0.05, horizon + 2, 76, 210, css(blend(light.hill, light.near, 0.55)), 11);
    if (place.low === 'dunes') { ridge(0.04, horizon + 2, 60, 330, css(blend(light.hill, light.skyLow, 0.3)), 5); return ridge(0.06, horizon + 2, 34, 240, css(light.hill), 11); }
    const tall = place.low === 'towers';
    const p = pen(g, light, 0.5);
    return repeat(0.05, 46, 50, (x, n) => {
      const h = tall ? 40 + hash(n + 3) ** 2 * 130 : 26 + hash(n + 3) * 30;
      p.box(x, horizon - h, 47, h + 3, ['#8fa3b8', '#a5afc0', '#7f97b0'][Math.abs(n) % 3]);
      if (!tall) p.poly([x - 2, horizon - h, x + 49, horizon - h, x + 38, horizon - h - 13, x + 9, horizon - h - 13], '#7d8fa6');
      if (light.stars > 0.25) for (let i = 0; i < 5; i++) if (hash(n * 9 + i) > 0.5) p.box(x + 7 + (i % 3) * 12, horizon - h + 9 + i * 11, 5, 6, '#ffd978');
    });
  }

  function landmarks(light, horizon) {
    const list = FAR[place.id];
    const at = { g, light, time };
    repeat(0.03, place.gap ?? 640, 700, (x, n) => { g.save(); g.translate(x + view.w * (place.id === 'van' ? 0 : 0.76), horizon + 1); list[((n % list.length) + list.length) % list.length](pen(g, light, 0.24), at); g.restore(); });
  }
  function water(light, horizon) {
    lake(light, horizon);
    repeat(0.12, 1150, 320, (x) => { g.save(); g.translate(x + view.w * 0.62, horizon + 18); NEAR[place.near](pen(g, light, 0.1), { g, light, time }); g.restore(); });
  }

  /** Rain, snow, leaves or petals. Each one is a function of the time, so nothing must be kept. */
  function weather() {
    if (!place.air || calm) return;
    const [count, fall, side] = { rain: [70, 1500, -160], snow: [70, 90, 26], petals: [26, 70, -60], leaves: [18, 90, -80] }[place.air];
    const wide = view.w + 200;
    g.strokeStyle = 'rgb(235 245 250 / 0.5)'; g.lineWidth = 2.4; g.lineCap = 'round';
    if (place.air === 'rain') g.beginPath();
    for (let i = 0; i < count; i++) {
      const deep = 0.6 + hash(i + 40) * 0.6;
      const x = view.x - 100 + ((((hash(i) * wide + time * side * deep - view.x * deep) % wide) + wide) % wide);
      const y = view.y + ((((hash(i + 9) * view.h + time * fall * deep - view.y * deep) % view.h) + view.h) % view.h);
      if (place.air === 'rain') { g.moveTo(x, y); g.lineTo(x - side * 0.022, y - 34 * deep); continue; }
      g.fillStyle = place.air === 'snow' ? 'rgb(255 255 255 / 0.9)' : place.air === 'petals' ? '#fbc6d8' : ['#e0913a', '#c9622f', '#e6bb4a'][i % 3];
      g.beginPath();
      if (place.air === 'snow') g.arc(x + Math.sin(time + i) * 12, y, 2 + deep * 2.4, 0, TAU); else g.ellipse(x + Math.sin(time * 1.4 + i) * 22, y, 7 * deep, 4 * deep, time * (1 + deep) + i, 0, TAU);
      g.fill();
    }
    if (place.air === 'rain') g.stroke();
  }

  function ribbons(run) {
    trail.push([run.x, run.y]);
    if (trail.length > 26) trail.shift();
    if ((run.fever === 0 && !run.ride) || trail.length < 3) return;
    g.lineCap = 'round';
    for (const [offset, colour] of [[-13, '88 192 242'], [13, '255 194 61']]) {
      for (let i = 1; i < trail.length; i++) {
        const t = i / trail.length;
        g.strokeStyle = `rgb(${colour} / ${t * (run.fever ? 0.85 : 0.35)})`; g.lineWidth = 3 + t * 20;
        g.beginPath(); g.moveTo(trail[i - 1][0] - 30, trail[i - 1][1] + offset); g.lineTo(trail[i][0] - 30, trail[i][1] + offset); g.stroke();
      }
    }
  }

  const BITS = {
    spark(bit, left) { const r = bit.size * left; g.fillStyle = bit.colour; g.beginPath(); g.moveTo(bit.x, bit.y - r * 1.5); g.quadraticCurveTo(bit.x, bit.y, bit.x + r * 1.5, bit.y); g.quadraticCurveTo(bit.x, bit.y, bit.x, bit.y + r * 1.5); g.quadraticCurveTo(bit.x, bit.y, bit.x - r * 1.5, bit.y); g.quadraticCurveTo(bit.x, bit.y, bit.x, bit.y - r * 1.5); g.fill(); },
    drop(bit, left) { g.fillStyle = `rgb(240 251 255 / ${Math.min(1, left * 1.6)})`; g.beginPath(); g.arc(bit.x, bit.y, bit.size * (0.4 + left * 0.6), 0, TAU); g.fill(); },
    fruit(bit) { g.fillStyle = bit.colour; g.beginPath(); g.arc(bit.x, bit.y, bit.size, 0, TAU); g.fill(); g.fillStyle = 'rgb(255 255 255 / 0.5)'; g.beginPath(); g.arc(bit.x - 3, bit.y - 3, bit.size * 0.28, 0, TAU); g.fill(); },
    leaf(bit) { g.fillStyle = bit.colour; g.beginPath(); g.ellipse(bit.x, bit.y + Math.sin(bit.age * 5) * 8, bit.size, bit.size * 0.45, bit.age * 4, 0, TAU); g.fill(); },
    dust(bit, left) { g.fillStyle = `rgb(255 250 240 / ${left * 0.7})`; g.beginPath(); g.arc(bit.x, bit.y, bit.size * (1.3 - left * 0.6), 0, TAU); g.fill(); },
  };
  function particles(dt) {
    bits = bits.filter((bit) => (bit.age += dt) < bit.life);
    for (const bit of bits) {
      if (bit.kind === 'drop' || bit.kind === 'fruit') bit.vy += 1100 * dt;
      if (bit.kind === 'fruit' && bit.y > -bit.size && bit.vy > 0) bit.vy *= -0.5;
      bit.x += bit.vx * dt; bit.y += bit.vy * dt; bit.vx *= 1 - 1.6 * dt;
      BITS[bit.kind](bit, 1 - bit.age / bit.life);
    }
  }

  function follow(run, dt, sudden, close, cover) {
    const speed = Math.max(0, run.vx - 700) / 2600;
    const high = Math.max(0, -run.y - 620) / 1500;
    const zoom = run.flying && !run.over ? 1.06 + Math.min(0.35, speed) + Math.min(0.35, high) - (close ? 0.16 : 0) : 1;
    view.zoom += (zoom - view.zoom) * (sudden ? 1 : Math.min(1, dt * (close ? 7 : 1.8)));
    view.lead += ((cover ? 0.36 : run.over ? 0.2 : run.flying ? 0.28 : view.base > 900 ? 0.6 : 0.3) - view.lead) * (sudden ? 1 : Math.min(1, dt * 3));
    fit();
    view.x = run.x - view.w * view.lead;
    // The street stays at the bottom until the cat flies too high for it.
    const goal = cover ? -view.h * (0.95 - cover) : Math.min(-view.h * 0.86, run.y - view.h * 0.3);
    view.y = sudden ? goal : view.y + (goal - view.y) * Math.min(1, dt * 7);
    view.shake = Math.max(0, view.shake - dt * 2.6);
  }

  function guide(pull) {
    // Only the first metres of the path. The rest of the lake stays a surprise.
    // The dots start beside the head of the cat, and their dark edge keeps them clear on a cloud.
    const first = 0.03 + 70 / Math.max(400, Math.hypot(pull.vx, pull.vy));
    g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 3.5;
    for (let i = 0; i < 7; i++) {
      const t = first + i * 0.045;
      g.globalAlpha = 1 - i * 0.1;
      g.beginPath(); g.arc(pull.vx * t, pull.y0 + pull.vy * t + 440 * t * t, 10 - i * 0.8, 0, TAU); g.fill(); g.stroke();
    }
    g.globalAlpha = 1;
  }

  function bodyOf(run, pull) {
    if (pull) return 'fly';
    if (!run.ride) return run.over && run.floor ? 'sit' : 'fly';
    const { item, kind } = run.ride;
    if (HANGS.includes(item.kind)) return 'hang';
    return kind.act === 'drive' || kind.act === 'wire' || SITS.includes(item.kind) ? 'sit' : 'fly';
  }

  function angleOf(run, pull) {
    if (pull) return -Math.atan2(-pull.vy, pull.vx) * 0.8;
    if (run.floor) return 0;
    if (!run.ride) return Math.atan2(run.vy, Math.max(420, run.vx)) * 0.9;
    const { item, kind, a, b, time: age } = run.ride;
    if (kind.act === 'drive' || SITS.includes(item.kind)) return 0;
    if (kind.act === 'wire') return Math.atan2(lineY(item, run.x + 20) - lineY(item, run.x - 20), 40);
    if (item.kind === 'crane') return Math.atan2(-a, b) * Math.min(1, age / 16);
    if (kind.act === 'swing') return age * 0.12;
    if (kind.act === 'fling') return -0.7;
    return bodyOf(run) === 'hang' ? 0.16 + Math.sin(time * 3) * 0.07 : -0.28;
  }

  /** Where the front paws hold, seen from the middle of the cat. */
  function gripOf(run) {
    if (run.ride?.item.kind !== 'crane') return null;
    const angle = angleOf(run);
    const y = HOLD * CAT;
    return { x: -Math.sin(angle) * y, y: Math.cos(angle) * y + FEET * (1 - CAT) + 16 };
  }

  function cat(run, pose, pull, shown) {
    const hidden = run.ride && (run.ride.kind.act === 'warp' || (run.ride.kind.hide && run.ride.time > 8));
    // After a hit the cat stays on the screen for a moment, then it blinks.
    if (hidden || (run.safe > 0 && run.safe < 52 && !run.over && !run.out && Math.floor(run.safe / 7) % 2)) return;
    const at = pull ?? run;
    g.save(); g.translate(at.x, at.y + FEET * (1 - CAT)); g.scale(CAT, CAT);
    if (run.glide > 0) { g.save(); g.translate(6, -112); drawItem(g, { kind: 'umbrella', x: 0, y: 0, span: 0 }, { ...shown, run: { tick: 0 } }); g.restore(); }
    drawCat(g, { ...pose, time, hurt: run.safe > 46 || Boolean(run.out && !run.over), body: bodyOf(run, pull), wet: run.floor && !run.over, angle: angleOf(run, pull) });
    g.restore();
  }

  /** `pull` is set while the cat still sits in the clothesline: { x, y, y0, vx, vy, strong }. */
  function draw(run, pose, dt, { sudden = false, pull = null, flags = [], city = PLACES[0], close = false, cover = 0 } = {}) {
    time += dt;
    place = city;
    if (sudden) { trail = []; bits = []; }
    follow(run, dt, sudden, close, cover);
    const light = lightAt(run.x, place);
    const horizon = -262;
    const shake = view.shake * view.shake * 16;
    g.setTransform(view.scale, 0, 0, view.scale, (-view.x + Math.sin(time * 71) * shake) * view.scale, (-view.y + Math.cos(time * 83) * shake) * view.scale);
    sky(light, horizon); clouds(light, horizon);
    if (place.low !== 'hills') shore(light, horizon);
    landmarks(light, horizon);
    if (place.low === 'hills') shore(light, horizon);
    water(light, horizon); town(light);
    street(g, view, light); pavement(g, view, light, place);
    const atRoof = view.x < 160;
    const pouch = pull ? { x: pull.x, y: pull.y, held: true } : { x: 36 + Math.sin(time * 30) * 7 * Math.max(0, 1 - run.tick / 40), y: START_Y - 32, held: false };
    if (atRoof) roofBack(g, pouch, light, time, place);
    for (const [x, text] of flags) if (x > view.x - 200 && x < view.x + view.w + 60) flag(g, x, text);
    const riding = run.ride?.item;
    const shown = { time, coin, light, run, grip: gripOf(run) };
    // The exit of a manhole, an aunt's house and a banner are wide, so things are drawn a little before they are on the screen.
    for (const item of run.items) if (item !== riding && item.x + item.span > view.x - (item.kind === 'manhole' ? 1300 : 340) && item.x < view.x + view.w + 260) drawItem(g, item, shown);
    for (const c of run.treasure) if (!c.hidden && c.x > view.x - 40 && c.x < view.x + view.w + 40) coin(g, c.x, c.y + Math.sin(time * 3 + c.x * 0.01) * 5, time);
    if (pull?.strong) guide(pull);
    if (run.flying) ribbons(run);
    if (run.flying && !calm && Math.random() < Math.abs(run.wind) / 220) add({ kind: 'leaf', x: view.x + Math.random() * view.w * 1.2, y: view.y + Math.random() * view.h * 0.7, vx: run.wind * 14, vy: 60, life: 2.4, size: 7, colour: Math.random() < 0.5 ? '#f4bccb' : '#8fc07a' });
    // Between two ticks the carrier moves together with the cat. The basket of the hot air balloon is in front of it.
    const carrier = (front = false) => { if (!riding) return; g.save(); g.translate(run.ahead ?? 0, 0); drawItem(g, riding, { ...shown, front }); g.restore(); };
    carrier();
    if (run.ride?.kind.act === 'wire' && Math.random() < 0.5) add({ kind: 'spark', x: run.x - 10, y: run.y + 38, vx: -160 - Math.random() * 200, vy: -40 - Math.random() * 160, life: 0.35, size: 7, colour: '#ffe28a' });
    cat(run, pose, pull, shown);
    if (riding?.kind === 'hotair') carrier(true);
    if (atRoof) roofFront(g, pouch, light);
    particles(dt);
    weather();
    return light;
  }

  resize();
  /** One screen pixel, in units of the game. */
  const unit = () => (view.h / canvas.getBoundingClientRect().height) || 1;
  return { draw, react, resize, unit };
}
