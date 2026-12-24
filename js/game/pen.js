// A few short words for flat shapes. Colours follow the light of the day.
import { tint } from './colour.js';
export const INK = '#14304a';
export const TAU = Math.PI * 2;
const seen = new Map();
const rgb = (hex) => { if (!seen.has(hex)) seen.set(hex, [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))); return seen.get(hex); };

/** `haze` is for far things: they take the colour of the low sky. */
export function pen(g, light, haze = 0) {
  const ink = (c) => (c[0] === '#' && c.length === 7 && (haze > 0 || light.stars > 0) ? tint(light, rgb(c), haze) : c);
  const p = {
    fill(c) { g.fillStyle = ink(c); },
    box(x, y, w, h, c, r = 0) { g.fillStyle = ink(c); if (r && g.roundRect) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); } else g.fillRect(x, y, w, h); },
    oval(x, y, rx, ry, c, turn = 0) { g.fillStyle = ink(c); g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); g.fill(); },
    half(x, y, rx, ry, c, from = Math.PI, to = TAU) { g.fillStyle = ink(c); g.beginPath(); g.ellipse(x, y, rx, ry, 0, from, to); g.closePath(); g.fill(); },
    poly(points, c) { g.fillStyle = ink(c); g.beginPath(); for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]); g.closePath(); g.fill(); },
    line(points, width, c) { g.strokeStyle = ink(c); g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1]); g.stroke(); },
    /** A curve through one control point: x0, y0, cx, cy, x1, y1. */
    bend([a, b, c, d, e, f], width, colour) { g.strokeStyle = ink(colour); g.lineWidth = width; g.lineCap = 'round'; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); },
    ring(x, y, rx, ry, width, c) { g.strokeStyle = ink(c); g.lineWidth = width; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.stroke(); },
    wheel(x, r, turn, c = '#c9d4dc') { p.oval(x, -r, r, r, '#26323e'); p.oval(x, -r, r * 0.5, r * 0.5, c); const a = Math.cos(turn) * r * 0.45; const b = Math.sin(turn) * r * 0.45; p.line([x - a, -r - b, x + a, -r + b], r * 0.16, '#26323e'); },
    eye(x, y, r = 3.6) { p.oval(x, y, r, r, INK); p.oval(x + r * 0.35, y - r * 0.35, r * 0.35, r * 0.35, '#ffffff'); },
    at(x, y, turn, draw) { g.save(); g.translate(x, y); g.rotate(turn); draw(); g.restore(); },
  };
  return p;
}
