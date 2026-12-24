// The town: houses, the street, and the roof where every throw starts.
import { START_Y } from './sim.js';
import { hash, mix, tint } from './colour.js';
import { FRONTS, ROOFS } from './roofs.js';
const TAU = Math.PI * 2;

function windowAt(g, x, y, w, h, light, lit) {
  g.fillStyle = tint(light, [255, 255, 255]); g.fillRect(x - 4, y - 4, w + 8, h + 8);
  g.fillStyle = lit && light.stars > 0.25 ? '#ffd978' : tint(light, [104, 158, 186]);
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgb(255 255 255 / 0.28)'; g.beginPath(); g.moveTo(x, y + h * 0.6); g.lineTo(x + w * 0.6, y); g.lineTo(x + w, y); g.lineTo(x, y + h); g.fill();
  g.fillStyle = tint(light, [255, 255, 255]); g.fillRect(x + w / 2 - 1.5, y, 3, h); g.fillRect(x - 7, y + h + 3, w + 14, 5);
}

const TOPS = [
  // A water tank with solar panels, a dish, a chimney, washing on a line.
  (g, x, w, y, light) => { g.fillStyle = tint(light, [225, 232, 236]); g.beginPath(); g.ellipse(x + 46, y - 34, 26, 11, 0, 0, TAU); g.fill(); g.fillStyle = tint(light, [44, 78, 120]); g.beginPath(); g.moveTo(x + 22, y - 24); g.lineTo(x + 72, y - 24); g.lineTo(x + 88, y - 4); g.lineTo(x + 36, y - 4); g.fill(); },
  (g, x, w, y, light) => { g.strokeStyle = tint(light, [90, 100, 112]); g.lineWidth = 4; g.beginPath(); g.moveTo(x + w - 50, y); g.lineTo(x + w - 50, y - 24); g.stroke(); g.fillStyle = tint(light, [238, 241, 243]); g.beginPath(); g.ellipse(x + w - 54, y - 34, 21, 25, -0.5, 0, TAU); g.fill(); g.fillStyle = tint(light, [196, 206, 214]); g.beginPath(); g.ellipse(x + w - 50, y - 33, 15, 20, -0.5, 0, TAU); g.fill(); },
  (g, x, w, y, light) => { g.fillStyle = tint(light, [170, 98, 74]); g.fillRect(x + 30, y - 42, 26, 42); g.fillStyle = tint(light, [120, 66, 52]); g.fillRect(x + 25, y - 48, 36, 9); },
  (g, x, w, y, light) => { g.strokeStyle = tint(light, [120, 110, 100]); g.lineWidth = 3; g.beginPath(); g.moveTo(x + 24, y); g.lineTo(x + 24, y - 44); g.quadraticCurveTo(x + w / 2, y - 32, x + w - 24, y - 44); g.lineTo(x + w - 24, y); g.stroke(); [[0.3, [216, 69, 62]], [0.5, [250, 250, 250]], [0.68, [88, 160, 210]]].forEach(([t, c]) => { g.fillStyle = tint(light, c); g.fillRect(x + w * t, y - 37, 22, 27); }); },
];

export function house(g, x, n, light, place, { width, height, haze = 0, base = 0 }) {
  const wall = place.walls[Math.floor(hash(n + 21) * place.walls.length)];
  const y = base - height;
  if (place.roof === 'flat') TOPS[Math.floor(hash(n + 5) * TOPS.length)](g, x, width, y, light);
  g.fillStyle = tint(light, wall, haze); g.fillRect(x, y, width, height);
  g.fillStyle = tint(light, mix(wall, [70, 60, 90], 0.24), haze); g.fillRect(x + width - 24, y, 24, height);
  g.fillStyle = tint(light, mix(wall, [255, 255, 255], 0.45), haze); g.fillRect(x - 8, y - 6, width + 16, 14);
  ROOFS[place.roof]?.(g, x, width, y, light, { tile: place.tile, wall, n });
  const columns = Math.max(2, Math.floor((width - 40) / 66));
  const gap = (width - 30) / columns;
  for (let r = 0; r * 84 + 100 < height; r++) for (let c = 0; c < columns; c++) {
    const wx = x + 16 + gap * c + gap / 2 - 19;
    windowAt(g, wx, y + 34 + r * 84, 34, 44, light, hash(n * 7 + r * 3 + c) > 0.45);
    if (hash(n * 11 + r + c * 5) > 0.72) { g.fillStyle = tint(light, [92, 150, 96], haze); for (const d of [0, 11, 22, 33]) { g.beginPath(); g.arc(wx + d, y + 83 + r * 84, 8, 0, TAU); g.fill(); } g.fillStyle = tint(light, [230, 92, 98]); for (const d of [4, 20, 31]) { g.beginPath(); g.arc(wx + d, y + 79 + r * 84, 4, 0, TAU); g.fill(); } }
  }
  FRONTS[place.roof]?.(g, x, y, width, height, light, n);
}

export function street(g, view, light, time) {
  const bottom = view.y + view.h + 4;
  g.fillStyle = tint(light, [214, 205, 190]); g.fillRect(view.x, 0, view.w, 40);
  g.fillStyle = tint(light, [184, 174, 160]);
  for (let x = Math.floor(view.x / 90) * 90; x < view.x + view.w; x += 90) g.fillRect(x, 0, 3, 40);
  g.fillStyle = tint(light, [150, 142, 134]); g.fillRect(view.x, 36, view.w, 12);
  const road = g.createLinearGradient(0, 48, 0, 300);
  road.addColorStop(0, tint(light, [104, 116, 130])); road.addColorStop(1, tint(light, [72, 84, 102]));
  g.fillStyle = road; g.fillRect(view.x, 48, view.w, Math.max(0, bottom - 48));
  g.fillStyle = tint(light, [246, 240, 222]);
  for (let x = Math.floor(view.x / 240) * 240; x < view.x + view.w; x += 240) { g.beginPath(); g.moveTo(x + 14, 120); g.lineTo(x + 134, 120); g.lineTo(x + 120, 134); g.lineTo(x, 134); g.fill(); }
}

/** Lamps and blossoming trees along the pavement. */
const palm = (g, x, light) => {
  g.strokeStyle = tint(light, [150, 108, 72]); g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x + 4, -110, x + 22, -206); g.stroke();
  g.lineWidth = 11;
  for (const [dx, dy, c] of [[-92, 34, 0.3], [96, 30, 0.3], [-78, -20, 0], [86, -26, 0], [-34, -62, 0.15], [44, -64, 0.15]]) { g.strokeStyle = tint(light, mix([70, 146, 84], [26, 70, 60], c)); g.beginPath(); g.moveTo(x + 22, -206); g.quadraticCurveTo(x + 22 + dx * 0.5, -240 + dy * 0.3, x + 22 + dx, -206 + dy); g.stroke(); }
  g.fillStyle = tint(light, [150, 96, 52]); for (const d of [14, 26, 32]) { g.beginPath(); g.arc(x + d, -198, 7, 0, TAU); g.fill(); }
};
export function pavement(g, view, light, place) {
  for (let n = Math.floor((view.x - 200) / 430); n * 430 < view.x + view.w + 200; n++) {
    const x = n * 430 + hash(n) * 120;
    if (n < 1) continue;
    if (hash(n + 3) < 0.5) {
      if (place.tree === 'palm') { palm(g, x, light); continue; }
      g.strokeStyle = tint(light, [110, 70, 46]); g.lineWidth = 13; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x - 6, -60, x + 2, -108); g.moveTo(x - 2, -70); g.lineTo(x + 26, -112); g.stroke();
      const pink = hash(n + 8) < 0.6 ? place.tree : [120, 172, 108];
      for (const [dx, dy, r, k] of [[-34, -124, 32, 0], [30, -132, 36, 0], [0, -160, 40, 0], [-12, -168, 22, 0.5], [32, -146, 17, 0.5], [-38, -132, 14, 0.5]]) { g.fillStyle = tint(light, mix(pink, [255, 255, 255], k)); g.beginPath(); g.arc(x + dx, dy, r, 0, TAU); g.fill(); }
      continue;
    }
    g.strokeStyle = tint(light, [52, 74, 92]); g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, 2); g.lineTo(x, -196); g.quadraticCurveTo(x, -220, x + 28, -220); g.stroke();
    if (light.stars > 0.2) { const glow = g.createRadialGradient(x + 34, -206, 4, x + 34, -206, 110); glow.addColorStop(0, `rgb(255 226 140 / ${light.stars * 0.7})`); glow.addColorStop(1, 'rgb(255 226 140 / 0)'); g.fillStyle = glow; g.fillRect(x - 80, -320, 230, 230); }
    g.fillStyle = light.stars > 0.2 ? '#ffe9a8' : tint(light, [250, 244, 226]); g.beginPath(); g.ellipse(x + 34, -211, 17, 9, 0, 0, TAU); g.fill();
  }
}

// The roof. The clothesline between two poles is the catapult.
const ROOF = START_Y + 84;
const post = (g, x, light) => { g.lineCap = 'round'; g.strokeStyle = '#5b3418'; g.lineWidth = 15; g.beginPath(); g.moveTo(x, ROOF + 2); g.lineTo(x, START_Y - 52); g.stroke(); g.strokeStyle = tint(light, [178, 116, 68]); g.lineWidth = 8; g.beginPath(); g.moveTo(x, ROOF); g.lineTo(x, START_Y - 52); g.stroke(); };
const ROPE = [120, 110, 100];
/** The clothesline runs from its far pole through the cloth behind the cat to the two poles at the edge. */
function sling(g, pouch, light) {
  const cloth = { x: pouch.x - 40, y: pouch.y + 6 };
  for (const [width, colour] of [[7, tint(light, [70, 58, 50])], [4, tint(light, [214, 200, 180])]]) {
    g.strokeStyle = colour; g.lineWidth = width; g.lineCap = 'round';
    for (const [x, y, dy] of [[POLES[0], START_Y - 44, -24], [POLES[1], START_Y - 36, 26]]) { g.beginPath(); g.moveTo(x, y); if (pouch.held) g.lineTo(cloth.x + 14, cloth.y + dy); else g.quadraticCurveTo((x + cloth.x) / 2, y + 26, cloth.x, cloth.y + dy); g.stroke(); }
  }
  g.fillStyle = tint(light, [216, 69, 62]);
  g.beginPath(); g.moveTo(cloth.x + 22, cloth.y - 36); g.quadraticCurveTo(cloth.x - 40, cloth.y, cloth.x + 22, cloth.y + 40); g.lineTo(cloth.x + 40, cloth.y + 34); g.quadraticCurveTo(cloth.x + 2, cloth.y, cloth.x + 40, cloth.y - 32); g.fill();
}
const POLES = [52, 82];
const LAUNDRY = [[-292, 137, 'shirt', [88, 160, 210]], [-228, 130, 'towel', [142, 205, 190]], [-168, 126, 'shirt', [240, 163, 28]]];
export function roofBack(g, pouch, light, time, place) {
  const wall = place.walls[0];
  const left = -820;
  g.fillStyle = tint(light, wall); g.fillRect(left, ROOF, 912, -ROOF);
  g.fillStyle = tint(light, mix(wall, [70, 60, 90], 0.24)); g.fillRect(66, ROOF, 26, -ROOF);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) windowAt(g, left + 40 + c * 98, ROOF + 48 + r * 92, 42, 54, light, hash(r * 9 + c) > 0.5);
  g.fillStyle = tint(light, place.tile); g.fillRect(left, ROOF - 2, 926, 20);
  g.fillStyle = tint(light, mix(place.tile, [255, 235, 200], 0.22)); for (let x = left; x < 100; x += 32) { g.beginPath(); g.arc(x + 16, ROOF + 16, 14, 0, Math.PI); g.fill(); }
  g.save(); g.translate(0, ROOF); TOPS[0](g, -420, 200, 0, light); TOPS[1](g, -420, 200, 0, light); g.restore();
  // The washing dries behind the cat.
  g.strokeStyle = tint(light, ROPE); g.lineWidth = 3; g.beginPath(); g.moveTo(-330, ROOF); g.lineTo(-330, ROOF - 150); g.quadraticCurveTo(-160, ROOF - 118, POLES[0], START_Y - 48); g.stroke();
  LAUNDRY.forEach(([x, up, kind, c], i) => {
    g.save(); g.translate(x, ROOF - up + 4); g.rotate(Math.sin(time * 2 + i) * 0.07); g.fillStyle = tint(light, c);
    g.beginPath();
    if (kind === 'shirt') { g.moveTo(-20, 0); g.quadraticCurveTo(0, 12, 20, 0); g.lineTo(36, 18); g.lineTo(24, 30); g.lineTo(20, 26); g.lineTo(20, 66); g.lineTo(-20, 66); g.lineTo(-20, 26); g.lineTo(-24, 30); g.lineTo(-36, 18); } else g.rect(-22, 0, 44, 58);
    g.fill();
    if (kind === 'towel') { g.fillStyle = tint(light, [216, 69, 62]); g.fillRect(-22, 42, 44, 5); g.fillRect(-22, 50, 44, 3); }
    g.fillStyle = tint(light, [150, 98, 58]); for (const d of [-16, 13]) g.fillRect(d, -5, 4, 11);
    g.restore();
  });
  post(g, POLES[0], light);
  if (pouch.held) post(g, POLES[1], light);
  sling(g, pouch, light);
}
/** After the throw the near pole stands in front of the cat, which flies between the two. */
export function roofFront(g, pouch, light) {
  if (!pouch.held) post(g, POLES[1], light);
}
