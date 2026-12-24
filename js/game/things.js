// Coins and everything else that the cat can meet.
import { lineY } from './acts.js';
import { KINDS } from './kinds.js';
import { INK, TAU, pen } from './pen.js';
import { AIR } from './things-air.js';
import { STREET } from './things-street.js';
import { tint } from './colour.js';
const AWNING_TOP = -KINDS.awning.top;
const BUS_TOP = -KINDS.bus.top;
const JET_TOP = -KINDS.hydrant.high;
const FRAMES = 16;
/** How far a soft thing is pressed after a landing: 1, then a few small waves, then 0. */
const press = (item, tick) => { const age = (tick - item.hit) / 60; return item.hit && age < 0.9 ? Math.exp(-age * 5) * Math.cos(age * 22) : 0; };

function coinFrame(size, frame) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const turn = Math.cos((frame / FRAMES) * TAU);
  const wide = Math.max(0.12, Math.abs(turn));
  g.translate(size / 2, size / 2);
  g.scale(size / 56, size / 56);
  g.save();
  g.translate(-3.2 * Math.sign(turn || 1) * (1 - wide), 0);
  g.scale(wide, 1);
  g.fillStyle = '#a8690a'; g.beginPath(); g.arc(0, 1.5, 24, 0, TAU); g.fill();
  g.restore();
  g.scale(wide, 1);
  const rim = g.createLinearGradient(-20, -22, 20, 22);
  rim.addColorStop(0, '#fff0b0'); rim.addColorStop(0.5, '#f5b52c'); rim.addColorStop(1, '#c97c0a');
  g.fillStyle = rim; g.beginPath(); g.arc(0, 0, 24, 0, TAU); g.fill();
  g.fillStyle = '#e59a12'; g.beginPath(); g.arc(0, 0, 19, 0, TAU); g.fill();
  const face = g.createRadialGradient(-5, -7, 2, 0, 0, 19);
  face.addColorStop(0, '#ffe28a'); face.addColorStop(1, '#f7b733');
  g.fillStyle = face; g.beginPath(); g.arc(0, 1, 18, 0, TAU); g.fill();
  // The slit of a cat's eye.
  g.fillStyle = INK; g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(9, 0, 0, 14); g.quadraticCurveTo(-9, 0, 0, -14); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(7, -8, 3.4, 0, TAU); g.fill();
  return c;
}

export function createCoins(scale) {
  const size = Math.ceil(56 * scale);
  const frames = Array.from({ length: FRAMES }, (_, i) => coinFrame(size, i));
  return (g, x, y, time) => {
    const frame = frames[Math.floor(((time * 0.8 + x * 0.0011) % 1) * FRAMES + FRAMES) % FRAMES];
    g.drawImage(frame, x - 28, y - 28, 56, 56);
  };
}

function gull(g, item, time, busy) {
  const flap = Math.sin(time * (busy ? 15 : 7) + item.id);
  g.save();
  g.translate(item.x, item.y + (busy ? 0 : flap * 5));
  g.scale(busy ? 1.45 : -1.35, 1.35);
  const wing = (far) => {
    g.fillStyle = far ? '#b9c7d2' : '#8ea2b1';
    g.beginPath(); g.moveTo(-14, -4); g.quadraticCurveTo(-8, -34 * flap - 8, -34, -58 * flap - 4); g.quadraticCurveTo(12, -46 * flap, 20, -2); g.fill();
    g.fillStyle = INK; g.beginPath(); g.moveTo(-34, -58 * flap - 4); g.lineTo(-22, -51 * flap - 3); g.lineTo(-23, -42 * flap - 5); g.fill();
  };
  wing(true);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-48, 2); g.quadraticCurveTo(-10, -18, 26, -12); g.quadraticCurveTo(44, -10, 42, 2); g.quadraticCurveTo(10, 22, -48, 2); g.fill();
  g.fillStyle = '#f0a31c'; g.beginPath(); g.moveTo(40, -8); g.lineTo(58, 0); g.lineTo(40, 3); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(33, -5, 3, 0, TAU); g.fill();
  g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.moveTo(28, -12); g.lineTo(38, -8); g.stroke();
  g.translate(4, 2); wing(false);
  g.restore();
}

// The pearl mullet lives in Lake Van and nowhere else.
export function fish(g, x, y, time, size = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(Math.sin(time * 3) * 0.25 - 0.25);
  g.scale(size, size);
  const wag = Math.sin(time * 14) * 8;
  g.fillStyle = '#7fa7bd'; g.beginPath(); g.moveTo(-24, 0); g.lineTo(-46, -15 + wag); g.lineTo(-40, wag); g.lineTo(-46, 15 + wag); g.fill();
  const skin = g.createLinearGradient(0, -14, 0, 14);
  skin.addColorStop(0, '#6d9ab3'); skin.addColorStop(0.45, '#e6f3f8'); skin.addColorStop(1, '#ffffff');
  g.fillStyle = skin; g.beginPath(); g.moveTo(34, 1); g.bezierCurveTo(16, -20, -14, -16, -28, 0); g.bezierCurveTo(-14, 16, 16, 18, 34, 1); g.fill();
  g.fillStyle = '#7fa7bd'; g.beginPath(); g.moveTo(-6, -13); g.lineTo(6, -24); g.lineTo(12, -13); g.fill();
  g.strokeStyle = 'rgb(80 130 155 / 0.5)'; g.lineWidth = 1.6;
  for (const [sx, sy] of [[-12, -3], [-3, -4], [6, -4], [-8, 4], [1, 4]]) { g.beginPath(); g.arc(sx, sy, 4.4, -1.1, 1.1); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.arc(22, -3, 3.4, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(23.2, -4.2, 1.2, 0, TAU); g.fill();
  g.restore();
}

const FRUIT = [['#d8453e', '#f0a31c', '#6fae4e'], ['#f3c43c', '#7a3f98', '#e8743b'], ['#6fae4e', '#d8453e', '#f3c43c']];
const STRIPES = ['#d8453e', '#2f9e6e', '#e08e0b'];

/** The greengrocer. With blue stripes it is the fishmonger, who opens a closed eye. */
function awning(g, item, tick, time, light) {
  const down = press(item, tick) * 30;
  const { x } = item;
  const y = AWNING_TOP;
  const colour = item.kind === 'fishstall' ? '#1b86c4' : STRIPES[item.look];
  g.fillStyle = tint(light, [120, 84, 60]); g.fillRect(x - 104, y + 26, 208, -y - 26);
  g.fillStyle = tint(light, [70, 46, 40]); g.fillRect(x - 96, y + 34, 192, 60);
  g.fillStyle = light.stars > 0.25 ? '#ffdf9a' : tint(light, [255, 236, 190]); g.beginPath(); g.arc(x, y + 54, 9, 0, TAU); g.fill();
  for (let row = 0; row < 2; row++) for (let c = 0; c < 3; c++) {
    const bx = x - 92 + c * 63;
    const by = -72 + row * 36;
    if (item.kind === 'fishstall') { g.fillStyle = '#e8f4fa'; g.fillRect(bx, by - 8, 58, 14); for (const d of [14, 36]) { g.save(); g.translate(bx + d, by - 9); g.scale(0.5, 0.5); g.translate(-item.x, 0); fish(g, item.x, 0, 0); g.restore(); } } else { g.fillStyle = FRUIT[item.look][(c + row) % 3]; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(bx + 8 + i * 10.5, by - 4 - (i % 2) * 7, 8, 0, TAU); g.fill(); } }
    g.fillStyle = tint(light, [186, 128, 78]); g.fillRect(bx, by, 58, 30);
    g.fillStyle = tint(light, [150, 98, 58]); g.fillRect(bx, by + 13, 58, 3);
  }
  g.strokeStyle = tint(light, [90, 100, 112]); g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - 112, 0); g.lineTo(x - 112, y + 6); g.moveTo(x + 112, 0); g.lineTo(x + 112, y + 6); g.stroke();
  const top = (t) => y + 4 + down * 4 * t * (1 - t);
  for (let i = 0; i < 8; i++) {
    const a = i / 8;
    const b = (i + 1) / 8;
    g.fillStyle = i % 2 ? '#ffffff' : colour;
    g.beginPath(); g.moveTo(x - 104 + a * 208, top(a)); g.lineTo(x - 104 + b * 208, top(b)); g.lineTo(x - 124 + b * 248, top(b) + 40); g.arc(x - 124 + (a + b) * 124, (top(a) + top(b)) / 2 + 40, 15.5, 0, Math.PI); g.fill();
    g.fillStyle = 'rgb(20 48 74 / 0.12)'; g.fillRect(x - 124 + a * 248, top(a) + 32, 31, 8);
  }
}

function pole(g, x, y, light) {
  g.fillStyle = tint(light, [112, 78, 54]); g.fillRect(x - 7, y - 26, 14, 26 - y);
  g.fillStyle = tint(light, [84, 58, 42]); g.fillRect(x - 34, y - 12, 68, 9);
  g.fillStyle = '#eaf2f6'; for (const d of [-28, 0, 28]) { g.beginPath(); g.ellipse(x + d, y - 17, 5, 8, 0, 0, TAU); g.fill(); }
}
function wire(g, item, tick, time, light) {
  pole(g, item.x, item.y, light); pole(g, item.x + item.span, item.y, light);
  const shiver = item.left ? press({ hit: item.left }, tick) * 16 : 0;
  g.lineCap = 'round';
  for (const [dy, width, colour] of [[-16, 2.5, 'rgb(20 48 74 / 0.45)'], [0, 6, INK], [-1.5, 2, 'rgb(255 255 255 / 0.5)']]) {
    g.strokeStyle = colour; g.lineWidth = width;
    g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14; g.lineTo(item.x + item.span * t, lineY(item, item.x + item.span * t) + dy + shiver * Math.sin(t * Math.PI)); } g.stroke();
  }
}

function bus(g, item, tick, time, light, riding) {
  const dip = press(item, tick) * 9 + Math.sin(time * 24) * 1.3;
  const { x } = item;
  g.save(); g.translate(x, dip);
  g.fillStyle = tint(light, [250, 251, 252]); g.beginPath(); g.moveTo(-158, -26); g.lineTo(-158, BUS_TOP + 26); g.quadraticCurveTo(-156, BUS_TOP + 6, -132, BUS_TOP + 6); g.lineTo(88, BUS_TOP + 6); g.quadraticCurveTo(118, BUS_TOP + 8, 132, -96); g.quadraticCurveTo(160, -88, 160, -62); g.lineTo(160, -26); g.fill();
  g.fillStyle = '#1b86c4'; g.beginPath(); g.moveTo(-158, -84); g.lineTo(136, -84); g.quadraticCurveTo(160, -80, 160, -62); g.lineTo(160, -52); g.lineTo(-158, -52); g.fill();
  g.fillStyle = light.stars > 0.25 ? '#ffe19a' : '#bfe4f3';
  for (let i = 0; i < 4; i++) { g.beginPath(); g.rect(-142 + i * 55, BUS_TOP + 24, 46, 44); g.fill(); }
  g.beginPath(); g.moveTo(80, BUS_TOP + 24); g.lineTo(92, BUS_TOP + 24); g.quadraticCurveTo(108, BUS_TOP + 32, 118, -98); g.lineTo(80, -98); g.fill();
  g.fillStyle = INK; for (const [px, c] of [[-119, '#f1c9a5'], [-9, '#c98f66'], [96, '#e8b48c']]) { g.fillStyle = c; g.beginPath(); g.arc(px, -112, 11, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(px, -116, 11, Math.PI, TAU); g.fill(); }
  g.strokeStyle = tint(light, [150, 162, 172]); g.lineWidth = 5; g.beginPath(); g.moveTo(-140, BUS_TOP); g.lineTo(76, BUS_TOP); for (const d of [-130, -62, 6, 68]) { g.moveTo(d, BUS_TOP); g.lineTo(d, BUS_TOP + 8); } g.stroke();
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(154, -42, 7, 10, 0, 0, TAU); g.fill();
  if (light.stars > 0.25) { const beam = g.createLinearGradient(158, 0, 380, 0); beam.addColorStop(0, `rgb(255 233 168 / ${light.stars * 0.5})`); beam.addColorStop(1, 'rgb(255 233 168 / 0)'); g.fillStyle = beam; g.beginPath(); g.moveTo(158, -48); g.lineTo(380, -84); g.lineTo(380, 6); g.lineTo(158, -34); g.fill(); }
  g.fillStyle = INK; g.fillRect(-160, -30, 322, 9);
  g.restore();
  for (const d of [-98, 98]) {
    g.save(); g.translate(x + d, -20); g.rotate(x / 26);
    g.fillStyle = '#26323e'; g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.fill();
    g.fillStyle = '#c9d4dc'; g.beginPath(); g.arc(0, 0, 13, 0, TAU); g.fill();
    g.strokeStyle = '#26323e'; g.lineWidth = 4; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.moveTo(0, -10); g.lineTo(0, 10); g.stroke(); g.restore();
  }
  if (riding) { g.strokeStyle = 'rgb(255 255 255 / 0.7)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (const [d, y] of [[0, -120], [30, -80], [10, -40]]) { const w = (time * 400 + d * 9) % 90; g.moveTo(x - 180 - w, y); g.lineTo(x - 240 - w, y); } g.stroke(); }
}

function jet(g, item, time, light) {
  const { x } = item;
  const top = JET_TOP + Math.sin(time * 9 + item.id) * 14;
  const water = g.createLinearGradient(0, top, 0, -50);
  water.addColorStop(0, 'rgb(255 255 255 / 0.95)'); water.addColorStop(1, 'rgb(120 205 238 / 0.9)');
  g.fillStyle = water; g.beginPath(); g.moveTo(x - 11, -56); g.quadraticCurveTo(x - 13, top + 90, x - 40, top + 26); g.quadraticCurveTo(x - 24, top - 12, x, top - 12); g.quadraticCurveTo(x + 24, top - 12, x + 40, top + 26); g.quadraticCurveTo(x + 13, top + 90, x + 11, -56); g.fill();
  g.fillStyle = 'rgb(232 249 255 / 0.95)';
  for (let i = 0; i < 12; i++) { const t = (time * 1.2 + i / 12) % 1; const side = i % 2 ? 1 : -1; g.beginPath(); g.arc(x + side * (16 + t * (34 + (i % 4) * 10)), top + 10 + t * t * 210 - t * 40, 6 * (1 - t) + 2, 0, TAU); g.fill(); }
  g.fillStyle = 'rgb(150 215 240 / 0.55)'; g.beginPath(); g.ellipse(x, 5, 74, 9, 0, 0, TAU); g.fill();
  g.fillStyle = tint(light, [216, 69, 62]); g.fillRect(x - 17, -50, 34, 50); g.fillRect(x - 31, -36, 62, 15); g.fillRect(x - 23, -7, 46, 9);
  g.beginPath(); g.arc(x, -50, 19, Math.PI, TAU); g.fill();
  g.fillStyle = tint(light, [255, 214, 92]); g.fillRect(x - 34, -38, 7, 19); g.fillRect(x + 27, -38, 7, 19); g.beginPath(); g.arc(x, -28, 7, 0, TAU); g.fill();
}

const BALLOONS = [[-34, -6, '#d8453e'], [34, -2, '#1b86c4'], [0, -36, '#f0a31c'], [-14, 20, '#2f9e6e'], [20, 24, '#e98aa6']];
function balloons(g, item, time) {
  const sway = Math.sin(time * 2 + item.id) * 6;
  g.strokeStyle = 'rgb(20 48 74 / 0.55)'; g.lineWidth = 2;
  g.beginPath(); for (const [dx, dy] of BALLOONS) { g.moveTo(item.x + dx + sway, item.y + dy + 26); g.quadraticCurveTo(item.x + dx / 3, item.y + 80, item.x, item.y + 116); } g.stroke();
  for (const [dx, dy, colour] of BALLOONS) {
    g.fillStyle = colour; g.beginPath(); g.ellipse(item.x + dx + sway, item.y + dy, 24, 29, dx * 0.006, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(item.x + dx + sway - 5, item.y + dy + 34); g.lineTo(item.x + dx + sway, item.y + dy + 27); g.lineTo(item.x + dx + sway + 5, item.y + dy + 34); g.fill();
    g.fillStyle = 'rgb(255 255 255 / 0.55)'; g.beginPath(); g.ellipse(item.x + dx + sway - 9, item.y + dy - 11, 5, 9, 0.5, 0, TAU); g.fill();
  }
}

function hook(g, item, time, coin) {
  const { x } = item;
  const y = item.y + Math.sin(time * 1.7 + item.id) * 6;
  g.strokeStyle = 'rgb(20 48 74 / 0.5)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x + 20, y - 1100); g.lineTo(x, y - 42); g.stroke();
  coin(g, x - 2, y - 2, 0);
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [width, colour] of [[12, '#ffffff'], [7, '#c6362f']]) { g.strokeStyle = colour; g.lineWidth = width; g.beginPath(); g.moveTo(x, y - 38); g.lineTo(x, y + 16); g.bezierCurveTo(x, y + 46, x - 38, y + 46, x - 38, y + 12); g.lineTo(x - 27, y + 22); g.stroke(); }
}

/** Kangal, the big dog of the region. It guards the pavement. */
function dog(g, item, tick, time) {
  const angry = item.hit && tick - item.hit < 60;
  const y = angry ? -Math.abs(Math.sin((tick - item.hit) / 9)) * 16 : 0;
  g.save(); g.translate(item.x, y);
  g.strokeStyle = '#cfa06a'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(52, -54); g.quadraticCurveTo(82, -64, 76, -88 + Math.sin(time * 9) * 5); g.quadraticCurveTo(68, -100, 60, -88); g.stroke();
  g.fillStyle = '#c4945e'; for (const d of [-26, 44]) g.fillRect(d - 7, -34, 15, 34);
  g.fillStyle = '#e2b982'; g.beginPath(); g.ellipse(12, -50, 52, 25, -0.05, 0, TAU); g.fill();
  for (const d of [-38, 30]) g.fillRect(d - 7, -36, 15, 36);
  g.fillStyle = '#e2b982'; g.beginPath(); g.ellipse(-40, -78, 29, 26, 0, 0, TAU); g.fill();
  g.fillStyle = '#3b2a22'; g.beginPath(); g.ellipse(-58, -70, 19, 15, 0.1, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(-22, -86, 10, 19, -0.45, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-48, -86, 6, 7, 0, 0, TAU); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(-50, -86, 3.6, 0, TAU); g.fill();
  g.strokeStyle = '#3b2a22'; g.lineWidth = 4; g.beginPath(); g.moveTo(-57, -98); g.lineTo(-42, -94); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-70, -64); g.lineTo(-66, -55); g.lineTo(-62, -63); g.moveTo(-58, -62); g.lineTo(-54, -53); g.lineTo(-50, -62); g.fill();
  g.strokeStyle = '#d8453e'; g.lineWidth = 8; g.beginPath(); g.moveTo(-24, -60); g.quadraticCurveTo(-14, -66, -14, -80); g.stroke();
  if (angry) { g.strokeStyle = '#d8453e'; g.lineWidth = 6; g.beginPath(); for (const a of [-0.5, 0, 0.5]) { g.moveTo(-86, -76 + a * 40); g.lineTo(-108, -76 + a * 74); } g.stroke(); }
  g.restore();
}

export function flag(g, x, text) {
  g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, -250); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.moveTo(x, -252); g.lineTo(x + 132, -242); g.lineTo(x + 110, -216); g.lineTo(x + 132, -188); g.lineTo(x, -180); g.fill();
  g.fillStyle = '#fff'; g.font = '700 34px Figtree, Manrope, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x + 56, -215);
}

// These need the light or the place of the thing itself, so they are drawn in the space of the street.
const PLACED = {
  awning: (g, item, o) => awning(g, item, o.run.tick, o.time, o.light),
  fishstall: (g, item, o) => awning(g, item, o.run.tick, o.time, o.light),
  line: (g, item, o) => wire(g, item, o.run.tick, o.time, o.light),
  bus: (g, item, o) => bus(g, item, o.run.tick, o.time, o.light, o.busy),
  hydrant: (g, item, o) => jet(g, item, o.time, o.light),
  balloons: (g, item, o) => { if (!item.left) balloons(g, item, o.time); },
  gull: (g, item, o) => gull(g, item, o.time, o.busy || item.left > 0),
  hook: (g, item, o) => hook(g, item, o.time, o.coin),
  dog: (g, item, o) => dog(g, item, o.run.tick, o.time),
};
const FADE = 50;
/** Big things look big next to the cat. */
const SIZE = { goat: 1.35, donkey: 1.2, stork: 1.2, drone: 1.2, plane: 1.5, hotair: 1.8, ufo: 1.5, storm: 1.15, bees: 1.2, crow: 1.25, hoop: 1.15 };
const DANGER = ['storm', 'bees', 'hook', 'crow'];
/** At night a pale light behind a danger keeps it visible. */
function glow(g, item, stars) {
  const halo = g.createRadialGradient(item.x, item.y, 10, item.x, item.y, 130);
  halo.addColorStop(0, `rgb(255 236 190 / ${stars * 0.55})`); halo.addColorStop(1, 'rgb(255 236 190 / 0)');
  g.fillStyle = halo; g.fillRect(item.x - 130, item.y - 130, 260, 260);
}

/** Draws one thing. `shown` has the time, the coin picture, the light and the flight. */
export function drawItem(g, item, shown) {
  const { run, time, light } = shown;
  const busy = run.ride?.item === item;
  if (item.kind === 'umbrella' && item.used) return;
  if (light.stars > 0.2 && DANGER.includes(item.kind)) glow(g, item, light.stars);
  if (PLACED[item.kind]) { PLACED[item.kind](g, item, { ...shown, busy }); return; }
  const p = pen(g, light);
  const draw = STREET[item.kind] ?? AIR[item.kind];
  const at = {
    g, item, time, lineY, busy, front: shown.front, x: item.x, look: item.look, text: 'ODDEYE', ride: busy, press: press(item, run.tick), age: item.hit ? run.tick - item.hit : -1,
    faded: item.left ? Math.max(0, 1 - (run.tick - item.left) / FADE) : 1, catAt: busy ? { x: run.x - item.x + (shown.grip?.x ?? 0), y: run.y - item.y + (shown.grip?.y ?? 0) } : null,
  };
  if (item.kind === 'whirl' && at.faded === 0) return;
  const size = SIZE[item.kind] ?? 1;
  g.save(); g.translate(item.x, item.y); if (size !== 1) g.scale(size, size); draw(p, at); g.restore();
  if (item.kind === 'manhole' && item.used) { g.save(); g.translate(item.x + KINDS.manhole.distance, 0); draw(p, { ...at, exit: true }); g.restore(); }
}
