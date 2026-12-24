// Things in the air. Zero is the middle of the thing.
import { INK, TAU } from './pen.js';
const { sin, cos } = Math;
const RAINBOW = ['#d8453e', '#f0a31c', '#f3d84c', '#5cb86a', '#3aa0dc', '#7a5bb0'];

export const AIR = {
  rainbow(p, { g, item, lineY }) {
    g.lineCap = 'butt';
    RAINBOW.forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = 0.85; g.lineWidth = 11; g.beginPath(); for (let k = 0; k <= 22; k++) { const x = item.span * (k / 22); g.lineTo(x, lineY(item, item.x + x) - item.y + 5 + i * 10.5); } g.stroke(); });
    g.globalAlpha = 1;
    for (const x of [0, item.span]) for (const [dx, dy, r] of [[-34, 48, 26], [0, 38, 34], [36, 50, 24]]) p.oval(x + dx, dy, r, r * 0.72, '#ffffff');
  },
  stork(p, { time, busy }) {
    const flap = sin(time * (busy ? 9 : 4));
    p.line([-44, 8, -92, 14 + flap * 3], 4, '#e8604c'); p.line([-44, 11, -90, 20 + flap * 3], 4, '#c94a38');
    p.oval(0, 0, 50, 19, '#ffffff', -0.05); p.poly([-34, -10, -62, 2, -34, 10], INK);
    p.bend([40, -6, 62, -12, 70, -30], 11, '#ffffff'); p.oval(72, -34, 13, 11, '#ffffff'); p.poly([82, -38, 124, -28, 82, -29], '#e8604c'); p.eye(75, -37, 2.8);
    p.poly([-26, -6, 26, -8, -2, -8 - 76 * flap, -44, -4 - 66 * flap], '#f4f7f9'); p.poly([-26, -6, -44, -4 - 66 * flap, -66, -40 * flap, -30, 4], INK);
  },
  kite(p, { time, busy }) {
    const sway = sin(time * 3) * 5;
    p.bend([0, 50, -30 + sway, 96, -8, 140], 3, '#ffffffaa'); if (busy) p.line([0, 50, -40, 96], 3, '#ffffff');
    p.poly([0, -62, 46, -8, 0, 56, -46, -8], '#d8453e'); p.poly([0, -62, 46, -8, 0, -8], '#f0a31c'); p.poly([0, 56, -46, -8, 0, -8], '#1b86c4'); p.line([0, -62, 0, 56], 3, '#ffffff'); p.line([-46, -8, 46, -8], 3, '#ffffff');
    for (let i = 0; i < 4; i++) { const y = 74 + i * 20; const x = -10 + sin(time * 4 + i) * 9; p.poly([x - 11, y - 6, x, y, x - 11, y + 6], RAINBOW[i]); p.poly([x + 11, y - 6, x, y, x + 11, y + 6], RAINBOW[i]); }
  },
  drone(p, { time }) {
    p.line([-54, -10, 54, -10], 8, '#4a5a69'); p.box(-28, -20, 56, 26, '#e8eef2', 10); p.oval(0, 6, 9, 9, INK); p.oval(2, 4, 3, 3, '#58c0f2'); p.oval(-18, -8, 3, 3, Math.floor(time * 3) % 2 ? '#ff5b4c' : '#7c2b24');
    p.line([-22, 8, -30, 26], 4, '#4a5a69'); p.line([22, 8, 30, 26], 4, '#4a5a69'); for (const x of [-54, 54]) { p.box(x - 4, -24, 8, 14, '#4a5a69', 2); p.oval(x, -25, 40 * Math.abs(cos(time * 50 + x)) + 6, 4, '#ffffffcc'); }
  },
  plane(p, { g, time, text }) {
    const wave = (i) => sin(time * 7 - i) * 6;
    p.line([-92, 0, -150, wave(0)], 3, INK); const top = []; const low = []; for (let i = 0; i <= 8; i++) { top.push(-150 - i * 22, -24 + wave(i * 0.5)); low.unshift(-150 - i * 22, 24 + wave(i * 0.5)); } p.poly([...top, ...low], '#ffffff');
    g.fillStyle = INK; g.font = '400 25px "Dela Gothic One", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, -238, 1 + wave(2));
    p.poly([-92, -34, -72, -34, -54, -4, -92, 2], '#d8453e'); p.poly([-92, -4, -40, -20, 44, -20, 76, -8, 78, 8, 40, 20, -30, 18], '#f3c43c'); p.poly([-20, -20, -8, -40, 20, -40, 32, -20], '#bfe4f3'); p.box(-28, 4, 62, 10, '#d8453e', 5); p.box(-22, -52, 56, 8, '#d8453e', 4); p.line([-10, -46, -10, 6], 3, INK); p.line([24, -46, 24, 6], 3, INK);
    p.oval(80, 0, 6, 8, INK); p.oval(86, 0, 4, 44 * Math.abs(sin(time * 60)) + 6, '#ffffffbb'); p.oval(20, 28, 9, 9, INK);
  },
  hotair(p, { time, front }) {
    const basket = () => { p.box(-19, 92, 38, 28, '#a86b36', 5); p.box(-22, 90, 44, 7, '#7c4a22', 3); };
    if (front) { basket(); return; }
    const y = sin(time * 1.4) * 2 - 60;
    p.line([-30, y + 50, -17, 92], 2.5, INK); p.line([30, y + 50, 17, 92], 2.5, INK); p.poly([-52, y + 26, 52, y + 26, 20, y + 72, -20, y + 72], '#1b86c4'); p.oval(0, y, 66, 66, '#1b86c4'); p.oval(0, y, 44, 66, '#ffffff'); p.oval(0, y, 22, 66, '#f0a31c'); p.poly([-40, y + 40, 40, y + 40, 20, y + 72, -20, y + 72], '#0b5a8a');
    p.oval(0, y + 80, 5, 9 + sin(time * 20) * 3, '#ffb12e'); basket();
  },
  rocket(p, { time, busy }) {
    p.at(0, 0, busy ? 0.72 : 0.5, () => { const f = 20 + sin(time * 46) * 8; p.poly([-11, 42, 11, 42, 0, 48 + f * (busy ? 2.4 : 0.5)], '#ffb12e'); p.poly([-6, 42, 6, 42, 0, 44 + f * (busy ? 1.3 : 0.3)], '#fff3b0'); p.line([14, 20, 14, 92], 4, '#a86b36'); p.box(-17, -36, 34, 78, '#d8453e', 6); p.box(-17, -14, 34, 12, '#ffffff'); p.box(-17, 14, 34, 12, '#ffffff'); p.poly([-24, -34, 24, -34, 0, -76], '#1b86c4'); });
  },
  umbrella(p, { time, busy }) {
    const y = busy ? 0 : sin(time * 2) * 6;
    p.line([0, y - 40, 0, y + 46], 5, '#8a5a34'); p.bend([0, y + 46, 2, y + 62, 16, y + 54], 5, '#8a5a34'); p.half(0, y - 10, 74, 52, '#d8453e'); p.half(0, y - 10, 46, 52, '#ffffff'); p.half(0, y - 10, 20, 52, '#d8453e');
    for (const x of [-60, -33, 0, 33, 60]) p.half(x, y - 9, x ? 14 : 20, 8, '#5fb3dd00'); p.line([0, y - 62, 0, y - 70], 5, '#8a5a34');
  },
  cloud(p, { press }) {
    const y = press * 14; for (const [dx, dy, r] of [[-70, 8, 34], [-28, -6 + y, 44], [26, -8 + y, 46], [72, 8, 34]]) p.oval(dx, dy, r, r * 0.8, '#ffffff'); p.box(-98, 6, 196, 32, '#ffffff', 16); p.box(-70, 30, 140, 8, '#d5e8f2', 4);
    p.eye(-16, 6, 5); p.eye(20, 6, 5); p.oval(-30, 16, 8, 5, '#ffc6cc'); p.oval(34, 16, 8, 5, '#ffc6cc'); p.bend([-5, 14, 2, 22, 9, 14], 3.5, INK);
  },
  // The blue glass bead that people of the region hang against bad luck.
  hoop(p, { time, press }) {
    const wide = 1 + press * 0.2; p.line([0, -200, 0, -70], 2.5, '#ffffff88'); p.at(0, 0, sin(time * 2) * 0.12, () => { p.ring(0, 0, 46 * wide, 62 * wide, 19, '#1559b5'); p.ring(0, 0, 40 * wide, 56 * wide, 6, '#ffffff'); p.ring(0, 0, 36 * wide, 51 * wide, 5, '#58c0f2'); p.ring(-3, -2, 50 * wide, 66 * wide, 2.5, '#ffffff66'); });
  },
  // The aunt on the balcony beats her carpet. The cat comes at the wrong moment.
  aunt(p, { item, age, time }) {
    const hit = age >= 0 && age < 24 ? age / 24 : null; const a = hit === null ? -0.9 + sin(time * 5) * 0.25 : -1.2 + hit * 2.3; const g0 = -item.y;
    p.box(28, -96, 172, g0 + 96, '#ecd3b0'); p.box(20, -104, 188, 14, '#f8ecd8'); for (let y = 82; y < g0 - 60; y += 92) { p.box(64, y, 38, 50, '#6a9eba'); p.box(126, y, 38, 50, '#6a9eba'); } p.box(66, -72, 60, 92, '#7a5236'); p.box(72, -66, 48, 86, '#3f2a20');
    p.line([-2, -28, 20, -8], 12, '#8a4f9e'); p.oval(22, 4, 25, 34, '#8a4f9e'); p.oval(20, -42, 18, 19, '#f1c9a5'); p.half(20, -44, 22, 24, '#2f9e6e', Math.PI * 0.95, TAU * 1.02); p.poly([4, -34, 36, -34, 22, -16], '#2f9e6e'); for (const [x, y] of [[10, -58], [24, -62], [34, -52]]) p.oval(x, y, 3, 3, '#ffd65c'); p.eye(11, -42, 2.6); p.line([4, -50, 15, -47], 3, INK); p.oval(10, -32, 4, 3, '#b3453e');
    p.at(-4, -28, a, () => { p.line([0, 0, 0, -64], 6, '#a86b36'); p.ring(0, -82, 19, 21, 5, '#c98a4c'); p.ring(0, -82, 8, 21, 4, '#c98a4c'); });
    p.box(-50, 22, 164, 12, '#7d5a40', 3); for (let x = -44; x < 110; x += 16) p.line([x, 24, x, 62], 4, '#4a5a69'); p.box(-54, 60, 172, 11, '#7d5a40', 3); p.box(-40, 18, 58, 46, '#a83232'); p.ring(-11, 41, 14, 12, 4, '#ffd65c'); for (let x = -36; x < 18; x += 9) p.line([x, 64, x, 71], 2.5, '#ffe8c0');
  },
  crane(p, { item, catAt }) {
    const end = catAt ?? { x: 0, y: 0 }; const up = -250;
    p.line([130, up, 130, -item.y], 20, '#e0a21a'); for (let y = up; y < -item.y - 40; y += 40) p.line([121, y, 139, y + 40], 4, '#9c6d0a'); p.line([-70, up, 230, up], 15, '#f0b429'); for (let x = -60; x < 220; x += 28) p.line([x, up + 6, x + 14, up - 7], 3, '#9c6d0a'); p.box(196, up - 8, 42, 40, '#7d8c98', 4); p.box(104, up + 6, 40, 42, '#d8453e', 5); p.box(108, up + 12, 22, 20, '#bfe4f3', 3);
    p.line([0, up, end.x, end.y - 46], 3.5, INK); p.box(end.x - 10, end.y - 50, 20, 14, '#f0b429', 4); p.bend([end.x, end.y - 36, end.x + 22, end.y - 14, end.x - 2, end.y - 10], 7, '#4a5a69');
  },
  ufo(p, { time, busy, faded }) {
    const y = busy ? 0 : sin(time * 2) * 8; if (faded > 0.5) p.poly([-30, y + 12, 30, y + 12, 74, y + 190, -74, y + 190], 'rgb(150 255 214 / 0.38)');
    p.half(0, y - 6, 40, 38, '#c9f2ff'); p.oval(0, y - 18, 13, 15, '#6fcf6a'); p.eye(-5, y - 20, 4); p.eye(6, y - 20, 4); p.oval(0, y + 4, 86, 21, '#8d9bd0'); p.oval(0, y - 1, 86, 16, '#b7c2ea'); for (let i = 0; i < 5; i++) p.oval(-60 + i * 30, y + 6, 6, 5, (Math.floor(time * 6) + i) % 2 ? '#ffd65c' : '#ff7ba3');
  },
  storm(p, { time, press }) {
    for (const [dx, dy, r] of [[-60, 6, 36], [-20, -14, 46], [28, -12, 46], [66, 8, 34]]) p.oval(dx, dy, r, r * 0.8, '#56667c'); p.box(-92, 4, 184, 32, '#45546a', 16);
    p.line([-30, -8, -12, 0], 5, '#ffffff'); p.line([30, -8, 12, 0], 5, '#ffffff'); p.oval(-18, 8, 5, 5, '#ffffff'); p.oval(18, 8, 5, 5, '#ffffff'); p.bend([-10, 24, 0, 16, 10, 24], 4, '#ffffff');
    if (press > 0.1 || (time * 1.3 + 0.2) % 1 < 0.35) p.poly([4, 34, -22, 78, -4, 78, -16, 122, 26, 66, 6, 66, 22, 34], '#ffd83b'); for (let i = 0; i < 6; i++) { const a = (time * 2 + i * 0.37) % 1; p.line([-74 + i * 29, 42 + a * 90, -78 + i * 29, 54 + a * 90], 3, `rgb(170 215 240 / ${1 - a})`); }
  },
  bees(p, { time }) {
    p.line([0, -240, 0, -44], 3, '#6f4426'); [[20, -34], [31, -18], [36, 0], [31, 18], [20, 32]].forEach(([w, y], i) => p.oval(0, y, w, 13, i % 2 ? '#d99a26' : '#efb540')); p.oval(0, 8, 10, 10, '#3f2a10');
    for (let i = 0; i < 6; i++) { const a = time * (2.6 + i * 0.3) + i * 1.1; const x = cos(a) * (52 + i * 4); const y = sin(a * 1.4) * 42; p.oval(x - 2, y - 8, 7, 5, '#ffffffbb', -0.5); p.oval(x, y, 9, 6, '#ffcf33'); p.line([x - 2, y - 5, x - 2, y + 5], 3, INK); p.line([x + 3, y - 5, x + 3, y + 5], 2.6, INK); }
  },
  crow(p, { time, age }) {
    const flap = sin(time * 10); const x = age >= 0 ? age * 3 : 0; const y = age >= 0 ? -age * 3 : 0;
    p.poly([x + 26, y - 4, x + 62, y - 14, x + 58, y + 8], '#1c2533'); p.oval(x, y, 36, 18, '#28364a'); p.oval(x - 34, y - 10, 17, 15, '#28364a'); p.poly([x - 48, y - 16, x - 76, y - 6, x - 48, y - 3], '#f0a31c'); p.oval(x - 38, y - 13, 5, 5, '#ffffff'); p.oval(x - 39, y - 13, 2.4, 2.4, INK); p.line([x - 46, y - 22, x - 33, y - 18], 3, '#0d141d');
    p.poly([x - 18, y - 8, x + 20, y - 8, x + 24, y - 8 - 62 * flap, x - 2, y - 8 - 50 * flap], '#1c2533');
  },
};
