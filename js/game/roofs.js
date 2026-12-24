// What stands on top of a house. Each city has its own roofs. x is the left side, y the top of the wall.
import { hash, mix, tint } from './colour.js';
const TAU = Math.PI * 2;
const shape = (g, points) => { g.beginPath(); for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]); g.closePath(); g.fill(); };
const dark = (c) => mix(c, [40, 40, 70], 0.28);

export const ROOFS = {
  gable(g, x, w, y, light, { tile, n }) {
    const h = 44 + hash(n + 31) * 26;
    g.fillStyle = tint(light, dark(tile)); g.fillRect(x + w * (0.2 + hash(n) * 0.5), y - h - 8, 22, h);
    g.fillStyle = tint(light, tile); shape(g, [x - 14, y + 2, x + 26, y - h, x + w - 26, y - h, x + w + 14, y + 2]);
    g.fillStyle = tint(light, dark(tile)); for (let i = 1; i < 4; i++) g.fillRect(x - 10 + i * 9, y - (h * i) / 4, w + 20 - i * 18, 3);
  },
  dome(g, x, w, y, light, { tile, wall, n }) {
    if (hash(n + 3) < 0.45) {
      const cx = x + w * 0.5; const r = Math.min(56, w * 0.26);
      g.fillStyle = tint(light, wall); g.fillRect(cx - r, y - 18, r * 2, 20);
      g.fillStyle = tint(light, mix(wall, [255, 255, 255], 0.3)); g.beginPath(); g.ellipse(cx, y - 16, r, r * 1.05, 0, Math.PI, TAU); g.fill();
      g.fillStyle = tint(light, [212, 160, 60]); g.fillRect(cx - 2, y - 16 - r * 1.05 - 20, 4, 22); return;
    }
    g.fillStyle = tint(light, wall); for (let i = x - 4; i < x + w; i += 26) shape(g, [i, y, i, y - 14, i + 8, y - 22, i + 16, y - 14, i + 16, y]);
    g.fillStyle = tint(light, tile); g.fillRect(x + w * 0.3, y - 44, 44, 44); g.fillStyle = tint(light, dark(tile)); g.fillRect(x + w * 0.3 - 5, y - 50, 54, 8);
  },
  mansard(g, x, w, y, light, { tile, n }) {
    g.fillStyle = tint(light, [198, 120, 84]); for (const d of [0.16, 0.8]) for (const k of [0, 12, 24]) g.fillRect(x + w * d + k, y - 96, 8, 20);
    g.fillStyle = tint(light, [226, 212, 190]); for (const d of [0.16, 0.8]) g.fillRect(x + w * d - 5, y - 80, 42, 26);
    g.fillStyle = tint(light, tile); shape(g, [x - 6, y, x + 14, y - 62, x + w - 14, y - 62, x + w + 6, y]);
    g.fillStyle = tint(light, mix(tile, [255, 255, 255], 0.25)); g.fillRect(x + 10, y - 66, w - 20, 6);
    const many = Math.max(2, Math.floor(w / 70));
    for (let i = 0; i < many; i++) { const cx = x + (w * (i + 0.5)) / many; g.fillStyle = tint(light, [240, 232, 214]); g.fillRect(cx - 15, y - 48, 30, 38); g.beginPath(); g.ellipse(cx, y - 48, 15, 12, 0, Math.PI, TAU); g.fill(); g.fillStyle = light.stars > 0.25 && hash(n + i) > 0.4 ? '#ffd978' : tint(light, [104, 158, 186]); g.fillRect(cx - 9, y - 44, 18, 32); }
  },
  stack(g, x, w, y, light, { tile, wall }) {
    g.fillStyle = tint(light, tile); shape(g, [x - 8, y + 2, x + 18, y - 40, x + w - 18, y - 40, x + w + 8, y + 2]);
    for (const d of [0.12, 0.74]) { const cx = x + w * d; g.fillStyle = tint(light, dark(wall)); g.fillRect(cx, y - 74, 46, 66); g.fillStyle = tint(light, [236, 226, 210]); g.fillRect(cx - 4, y - 78, 54, 7); g.fillStyle = tint(light, [206, 118, 78]); for (const k of [4, 18, 32]) g.fillRect(cx + k, y - 96, 10, 19); }
  },
  tank(g, x, w, y, light, { n }) {
    g.fillStyle = tint(light, [120, 104, 96]); g.fillRect(x - 12, y - 12, w + 24, 14); for (let i = x - 6; i < x + w; i += 20) g.fillRect(i, y, 8, 9);
    if (hash(n + 17) < 0.4) return;
    const cx = x + w * (0.3 + hash(n + 2) * 0.4);
    g.strokeStyle = tint(light, [70, 60, 58]); g.lineWidth = 5; g.beginPath(); for (const d of [-22, 0, 22]) { g.moveTo(cx + d, y - 10); g.lineTo(cx + d * 0.9, y - 52); } g.moveTo(cx - 22, y - 14); g.lineTo(cx + 20, y - 50); g.stroke();
    g.fillStyle = tint(light, [150, 100, 70]); g.fillRect(cx - 28, y - 106, 56, 56); g.fillStyle = tint(light, [112, 72, 54]); g.fillRect(cx + 10, y - 106, 18, 56); g.fillRect(cx - 28, y - 92, 56, 3); g.fillRect(cx - 28, y - 68, 56, 3);
    g.fillStyle = tint(light, [90, 78, 76]); shape(g, [cx - 33, y - 105, cx + 33, y - 105, cx, y - 134]);
  },
  kawara(g, x, w, y, light, { tile, n }) {
    if (hash(n + 13) < 0.5) { g.fillStyle = tint(light, [120, 130, 144]); g.fillRect(x - 6, y - 10, w + 12, 12); for (const d of [0.2, 0.5]) { g.fillStyle = tint(light, [214, 220, 226]); g.fillRect(x + w * d, y - 38, 40, 28); g.fillStyle = tint(light, [120, 130, 144]); g.beginPath(); g.arc(x + w * d + 20, y - 24, 9, 0, TAU); g.fill(); } return; }
    g.fillStyle = tint(light, tile);
    g.beginPath(); g.moveTo(x - 30, y - 6); g.quadraticCurveTo(x + 14, y - 14, x + 34, y - 58); g.lineTo(x + w - 34, y - 58); g.quadraticCurveTo(x + w - 14, y - 14, x + w + 30, y - 6); g.lineTo(x + w + 24, y + 5); g.lineTo(x - 24, y + 5); g.fill();
    g.fillStyle = tint(light, dark(tile)); g.fillRect(x + 26, y - 66, w - 52, 11); for (let i = x + 30; i < x + w - 20; i += 17) g.fillRect(i, y - 52, 3, 46);
  },
};

/** What hangs on the wall: stairs in New York, signs in Tokyo, shutters in Rio. */
export const FRONTS = {
  tank(g, x, y, w, h, light, n) {
    if (hash(n + 61) < 0.45) return;
    g.strokeStyle = tint(light, [52, 50, 58]); g.lineWidth = 4;
    g.beginPath(); for (let r = 0; r * 84 + 100 < h; r++) { const fy = y + 88 + r * 84; g.moveTo(x + 26, fy); g.lineTo(x + 118, fy); g.moveTo(x + 26, fy - 22); g.lineTo(x + 118, fy - 22); for (let i = 26; i <= 118; i += 23) { g.moveTo(x + i, fy); g.lineTo(x + i, fy - 22); } if (r % 2) { g.moveTo(x + 32, fy); g.lineTo(x + 112, fy - 84); } else { g.moveTo(x + 112, fy); g.lineTo(x + 32, fy - 84); } } g.stroke();
  },
  kawara(g, x, y, w, h, light, n) {
    if (hash(n + 61) < 0.35) return;
    const colour = [[232, 72, 92], [40, 150, 200], [246, 178, 40], [70, 170, 120]][Math.floor(hash(n + 4) * 4)];
    const night = light.stars;
    const sx = x + w - 2; const top = y + 34; const tall = Math.min(150, h - 70);
    if (night > 0.2) { g.fillStyle = `rgb(${colour.join(' ')} / ${night * 0.22})`; g.fillRect(sx - 14, top - 14, 58, tall + 28); }
    g.fillStyle = night > 0.2 ? `rgb(${colour.join(' ')})` : tint(light, colour); g.fillRect(sx, top, 30, tall);
    // Simple signs without letters: a fish, a bowl, a cat.
    g.fillStyle = '#ffffff';
    for (let i = 0; i * 40 + 34 < tall; i++) { const cy = top + 22 + i * 40; g.beginPath(); if (i % 3 === 0) { g.ellipse(sx + 13, cy, 8, 5, 0, 0, TAU); g.moveTo(sx + 19, cy); g.lineTo(sx + 26, cy - 5); g.lineTo(sx + 26, cy + 5); } else if (i % 3 === 1) { g.ellipse(sx + 15, cy - 2, 10, 9, 0, 0, Math.PI); g.rect(sx + 10, cy + 6, 10, 3); } else { g.arc(sx + 15, cy + 1, 8, 0, TAU); g.moveTo(sx + 7, cy); g.lineTo(sx + 8, cy - 11); g.lineTo(sx + 14, cy - 6); g.moveTo(sx + 23, cy); g.lineTo(sx + 22, cy - 11); g.lineTo(sx + 16, cy - 6); } g.fill(); }
  },
};
