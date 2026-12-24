// Small pictures of all things. A thing that the cat has not met yet is only a shadow.
import { KINDS, NAMES } from './kinds.js';
import { createCoins, drawItem } from './things.js';
import { drawHead } from './cat.js';

const BIG = 420;
const SMALL = 132;
const DAY = { stars: 0, skyLow: [227, 245, 248] };
const pictures = new Map();

/** Finds the painted part of the canvas, so that a banana and a crane both fill their picture. */
function edges(g) {
  const { data } = g.getImageData(0, 0, BIG, BIG);
  let [x0, y0, x1, y1] = [BIG, BIG, 0, 0];
  for (let i = 3, n = 0; i < data.length; i += 4, n++) {
    if (data[i] < 40) continue;
    const x = n % BIG; const y = (n - x) / BIG;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return { x0, y0, w: Math.max(1, x1 - x0 + 1), h: Math.max(1, y1 - y0 + 1) };
}

function paint(name, coin) {
  const big = Object.assign(document.createElement('canvas'), { width: BIG, height: BIG });
  const g = big.getContext('2d', { willReadFrequently: true });
  const kind = KINDS[name];
  const span = Array.isArray(kind.room) ? 340 : 0;
  const high = kind.place === 'air' ? -190 : 0;
  g.translate(BIG / 2 - span / 2, kind.place === 'air' ? BIG / 2 - high : BIG - 30);
  if (kind.zone === 'wire' && kind.sag < 0) g.scale(0.8, 0.8);
  drawItem(g, { id: 0, kind: name, x: 0, y: high, span, look: 0, hit: 0, left: 0 }, { time: 1.3, coin, light: DAY, run: { tick: 0, ride: null } });
  return { big, ...edges(g) };
}

let coins = null;
/** A small picture of one thing. */
export function pictureOf(name, size = SMALL) {
  coins ??= createCoins(1);
  if (!pictures.has(name)) pictures.set(name, paint(name, coins));
  const { big, x0, y0, w, h } = pictures.get(name);
  const small = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const fit = Math.min(1.3, (size - 14) / Math.max(w, h));
  small.getContext('2d').drawImage(big, x0, y0, w, h, (size - w * fit) / 2, (size - h * fit) / 2, w * fit, h * fit);
  return small;
}

/** The head of the cat with an outfit. */
export function headOf(outfit) {
  const picture = Object.assign(document.createElement('canvas'), { width: 200, height: 200 });
  const g = picture.getContext('2d');
  g.translate(100, 122); g.scale(1.25, 1.25);
  if (outfit === 'scarf') { g.fillStyle = '#e8544c'; g.beginPath(); g.ellipse(0, 40, 36, 13, 0, 0, 7); g.fill(); }
  drawHead(g, { outfit });
  return picture;
}

/** Puts one picture for each thing into the list. */
export function renderAlbum(list, found) {
  list.replaceChildren(...NAMES.map((name) => {
    const item = document.createElement('li');
    const small = pictureOf(name);
    if (found.includes(name)) item.className = 'is-found';
    else { const g = small.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#9dbccd'; g.fillRect(0, 0, SMALL, SMALL); }
    item.append(small);
    return item;
  }));
}
