// The far pictures of each city. Zero is the horizon under the middle of the thing. `p` is a pen, `g` the canvas.
import { css, mix } from './colour.js';
import { TAU } from './pen.js';
const { sin, cos } = Math;

const minaret = (p, x, h, stone, lead) => { p.box(x - 5, -h, 10, h, stone); p.box(x - 9, -h * 0.72, 18, 7, stone); p.box(x - 8, -h * 0.9, 16, 6, stone); p.poly([x - 7, -h, x + 7, -h, x, -h - 44], lead); };

/** A big dome with half domes and thin towers. */
const domes = (stone, shade, lead) => (p) => {
  for (const [x, h] of [[-196, 214], [196, 214], [-128, 246], [128, 246]]) minaret(p, x, h, stone, lead);
  p.box(-164, -58, 328, 60, stone); p.box(60, -58, 104, 60, shade);
  p.half(-92, -56, 62, 48, lead); p.half(92, -56, 62, 48, lead);
  p.box(-76, -116, 152, 62, stone); p.box(28, -116, 48, 62, shade);
  p.half(0, -114, 78, 74, lead); p.line([0, -186, 0, -212], 4, '#e3b54a'); p.oval(0, -214, 4, 4, '#e3b54a');
  for (let x = -60; x <= 60; x += 20) p.half(x, -92, 5, 9, '#51677c');
  for (let x = -146; x <= 146; x += 26) { p.box(x - 5, -34, 10, 22, '#51677c'); p.half(x, -33, 5, 6, '#51677c'); }
};

const galata = (p) => {
  p.box(-34, -168, 68, 168, '#cdb193'); p.box(8, -168, 26, 168, '#b19478');
  p.box(-42, -180, 84, 14, '#dcc6ab'); p.box(-32, -208, 64, 30, '#cdb193'); p.box(8, -208, 24, 30, '#b19478');
  for (let x = -22; x <= 24; x += 15) { p.box(x - 4, -200, 8, 18, '#51677c'); p.half(x, -199, 4, 5, '#51677c'); }
  p.poly([-40, -206, 40, -206, 0, -296], '#5d7488'); p.poly([10, -206, 40, -206, 0, -296], '#4c6176'); p.line([0, -294, 0, -316], 3, '#e3b54a');
  for (const [x, y] of [[-14, -128], [-14, -76], [14, -102], [14, -48]]) { p.box(x - 5, y, 10, 18, '#51677c'); p.half(x, y + 1, 5, 6, '#51677c'); }
  for (const [x, w, h, c] of [[-120, 70, 62, '#e4b892'], [-58, 40, 84, '#d98f74'], [40, 56, 72, '#efd9b4'], [92, 62, 52, '#cf9a86']]) { p.box(x, -h, w, h, c); p.poly([x - 5, -h, x + w + 5, -h, x + w / 2, -h - 24], '#b8644a'); for (let i = 10; i < w - 8; i += 18) p.box(x + i, -h + 14, 8, 14, '#51677c'); }
};

const pyramid = (p) => (x, w, h) => { p.poly([x - w, 2, x, -h, x + w, 2], '#e6bf7c'); p.poly([x, -h, x + w, 2, x + w * 0.34, 2], '#c1935a'); for (let i = 1; i < 7; i++) { const y = -h + (h * i) / 7; const half = (w * i) / 7; p.line([x - half + 4, y, x + half * 0.32, y], 2, '#d3a765'); } };
const pyramids = (p) => {
  const one = pyramid(p);
  one(150, 150, 150); one(-40, 226, 252); one(-236, 118, 112);
  p.poly([-40, -252, -71, -217, -56, -208, -44, -220, -30, -206, -10, -219], '#f6e6c4');
};

/** The big stone cat of Giza, in front of two small pyramids. */
const sphinx = (p, { g }) => {
  const one = pyramid(p);
  one(-210, 130, 138); one(190, 170, 186);
  g.beginPath(); p.fill('#d9ab69'); g.moveTo(-132, 2); g.lineTo(-132, -20); g.quadraticCurveTo(-130, -30, -112, -30); g.lineTo(-52, -34); g.lineTo(-44, -92); g.lineTo(20, -96); g.quadraticCurveTo(70, -88, 120, -84); g.quadraticCurveTo(176, -76, 178, 2); g.closePath(); g.fill();
  g.beginPath(); p.fill('#b98a50'); g.moveTo(178, 2); g.quadraticCurveTo(176, -76, 120, -84); g.quadraticCurveTo(92, -46, 116, -22); g.lineTo(40, -18); g.lineTo(40, 2); g.closePath(); g.fill();
  p.line([-128, -14, -48, -16], 3, '#b98a50');
  p.poly([-70, -88, -58, -168, -40, -186, 6, -186, 24, -168, 42, -84, 8, -84, 2, -112, -40, -112, -44, -88], '#e6bf7c');
  for (const y of [-160, -142, -124, -106]) { p.line([-64, y, -48, y - 2], 4, '#7f9fb4'); p.line([14, y - 2, 32, y], 4, '#7f9fb4'); }
  p.box(-46, -172, 56, 66, '#d9ab69', 14); p.box(-50, -178, 64, 12, '#7f9fb4', 4);
  p.oval(-30, -144, 5, 4, '#5a4230'); p.oval(-6, -144, 5, 4, '#5a4230'); p.line([-18, -140, -20, -128], 4, '#b98a50'); p.line([-28, -119, -8, -119], 3.5, '#a87845');
};

/** An iron tower with four legs. `bands` paints the stripes of the one in Tokyo. */
const ironTower = (main, light, bands) => (p, { g }) => {
  g.save();
  g.beginPath(); g.moveTo(-96, 2); g.bezierCurveTo(-46, -70, -20, -170, -7, -306); g.lineTo(7, -306); g.bezierCurveTo(20, -170, 46, -70, 96, 2); g.lineTo(56, 2); g.quadraticCurveTo(0, -92, -56, 2); g.closePath(); g.clip();
  p.box(-100, -310, 200, 314, main);
  if (bands) for (const y of [-262, -186, -104]) p.box(-100, y, 200, 34, bands);
  for (let i = 0; i < 9; i++) { const y = -i * 34; p.line([-90, y, 90, y - 62], 2.5, light); p.line([90, y, -90, y - 62], 2.5, light); }
  g.restore();
  p.box(-58, -84, 116, 9, main); p.box(-60, -88, 120, 4, light); p.box(-31, -160, 62, 8, main); p.box(-33, -164, 66, 4, light); p.box(-12, -306, 24, 8, main);
  p.line([0, -304, 0, -346], 4, main);
};

const arch = (p) => {
  p.box(-86, -128, 172, 130, '#dfcfb4'); p.box(40, -128, 46, 130, '#c2b091'); p.box(-94, -138, 188, 12, '#ecdfc8'); p.box(-88, -158, 176, 22, '#dfcfb4');
  p.box(-30, -66, 60, 68, '#8d8a92'); p.half(0, -65, 30, 30, '#8d8a92'); p.box(-20, -60, 50, 62, '#a9b7c6'); p.half(5, -60, 25, 26, '#a9b7c6');
  for (const x of [-62, 62]) { p.box(x - 13, -58, 26, 44, '#cbb998'); p.box(x - 13, -104, 26, 24, '#cbb998'); }
};

const clockTower = (p) => {
  p.box(-300, -74, 282, 76, '#d0b27a'); p.box(-300, -80, 282, 8, '#b99a62');
  for (let x = -292; x < -24; x += 22) { p.box(x, -62, 9, 40, '#6c7484'); p.poly([x - 5, -78, x + 5, -78, x, -100], '#b99a62'); }
  p.box(-316, -150, 52, 152, '#c6a870'); for (const x of [-312, -270]) p.poly([x - 6, -148, x + 6, -148, x, -184], '#b99a62');
  p.box(-25, -232, 50, 234, '#d8bc84'); p.box(6, -232, 19, 234, '#bd9e66');
  for (const x of [-14, 0, 14]) p.line([x, -178, x, -14], 3, '#a98a55');
  p.box(-30, -238, 60, 54, '#e3cb98'); p.oval(0, -211, 21, 21, '#5a4a36'); p.oval(0, -211, 17, 17, '#fbf6e6'); p.line([0, -211, 0, -224], 3, '#26323e'); p.line([0, -211, 9, -206], 3, '#26323e');
  p.box(-24, -258, 48, 20, '#bd9e66'); p.poly([-28, -256, 28, -256, 8, -300, -8, -300], '#5c6f78'); p.poly([-8, -300, 8, -300, 0, -338], '#5c6f78'); p.line([0, -334, 0, -350], 3, '#e3b54a');
};

const bigWheel = (p, { time }) => {
  p.line([-52, 0, 0, -134], 8, '#dfe7ec'); p.line([52, 0, 0, -134], 8, '#dfe7ec');
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + time * 0.05; const [x, y] = [cos(a) * 118, -134 + sin(a) * 118]; p.line([0, -134, x, y], 1.6, '#e8eef2'); p.oval(x * 1.06, -134 + (y + 134) * 1.06, 8, 6, '#5fa9d4'); }
  p.ring(0, -134, 118, 118, 6, '#f3f7f9'); p.oval(0, -134, 9, 9, '#c9d4dc');
};

const windows = (p, light, x, y, w, h, seed) => { for (let r = 0; r * 17 + 12 < h; r++) for (let c = 0; c * 12 + 10 < w; c++) { const on = sin(seed + r * 12.9 + c * 78.2) > (light.stars > 0.25 ? -0.1 : 2); p.box(x + 5 + c * 12, y + 8 + r * 17, 6, 9, on ? '#ffd978' : '#6f8ca6'); } };
const skyscrapers = (chrysler) => (p, { light }) => {
  for (const [x, w, h, c] of [[-190, 62, 150, '#a9b4c4'], [-122, 54, 204, '#c2a893'], [70, 58, 186, '#b7a59c'], [134, 66, 138, '#9fb0c2']]) { p.box(x, -h, w, h + 2, c); windows(p, light, x, -h, w, h, x); }
  if (chrysler) {
    p.box(-44, -190, 88, 192, '#c9ccd2'); p.box(-32, -234, 64, 46, '#d4d8de'); windows(p, light, -44, -190, 88, 190, 3);
    for (const [r, y] of [[32, -232], [25, -250], [18, -268], [11, -284]]) { p.half(0, y, r, r * 1.05, '#aebccb'); p.half(0, y, r * 0.72, r * 0.7, '#e9eef3'); }
    p.poly([-6, -292, 6, -292, 0, -356], '#aebccb'); return;
  }
  p.box(-54, -132, 108, 134, '#c8bba9'); p.box(-42, -222, 84, 92, '#d3c7b6'); p.box(-30, -262, 60, 42, '#c8bba9'); p.box(-16, -284, 32, 24, '#d3c7b6'); p.box(-6, -312, 12, 30, '#aebccb'); p.line([0, -310, 0, -360], 3.5, '#8b98a8');
  windows(p, light, -54, -132, 108, 130, 1); windows(p, light, -42, -222, 84, 88, 2);
};

const hump = (g, p, points, c) => { g.beginPath(); p.fill(c); const [x, y, ...rest] = points; g.moveTo(x, y); for (let i = 0; i + 5 < rest.length; i += 6) g.bezierCurveTo(...rest.slice(i, i + 6)); g.closePath(); g.fill(); };
const sugarloaf = (p, { g, time }) => {
  hump(g, p, [-330, 2, -300, -80, -262, -128, -214, -126, -160, -124, -130, -60, -96, 2], '#5f8f76');
  hump(g, p, [-90, 2, -66, -150, -40, -258, 14, -258, 74, -258, 96, -120, 152, 2], '#8a8178'); hump(g, p, [30, -256, 76, -246, 96, -120, 152, 2, 90, 2, 60, 2, 66, -150, 30, -256], '#6f675f');
  hump(g, p, [-130, 2, -80, -46, -20, -52, 40, -40, 100, -30, 150, -30, 214, 2], '#4f8a63');
  p.line([-208, -124, 4, -256], 1.8, '#3c4a58'); const t = 0.5 + 0.42 * sin(time * 0.12); const [x, y] = [-208 + 212 * t, -124 - 132 * t]; p.box(x - 11, y + 4, 22, 13, '#d8453e', 4); p.box(x - 8, y + 6, 16, 5, '#cfeaf5');
};
const statueHill = (p, { g }) => {
  hump(g, p, [-300, 2, -190, -60, -110, -120, -46, -214, -20, -248, 20, -248, 44, -212, 100, -120, 190, -50, 300, 2], '#4f8a63'); hump(g, p, [20, -246, 100, -120, 190, -50, 300, 2, 200, 2, 120, 2, 80, -110, 20, -246], '#3f7354');
  p.box(-11, -262, 22, 20, '#c9cfc9'); p.poly([-9, -260, 9, -260, 6, -316, -6, -316], '#eef1ec'); p.poly([-46, -308, 46, -308, 44, -299, 8, -294, -8, -294, -44, -299], '#eef1ec'); p.oval(0, -322, 6, 8, '#eef1ec');
};

const fuji = (p, { g }) => {
  hump(g, p, [-440, 2, -250, -40, -130, -190, -52, -268, -30, -276, 26, -276, 50, -266, 130, -190, 250, -40, 440, 2], '#6f8fb4');
  p.poly([-52, -268, -36, -275, -10, -270, 14, -275, 50, -266, 82, -236, 108, -206, 78, -216, 58, -182, 30, -220, 4, -178, -26, -220, -56, -186, -72, -216, -106, -204, -80, -238], '#ffffff');
};
const pagoda = (p) => {
  for (let i = 0; i < 5; i++) { const y = -i * 44; const w = 66 - i * 8; p.box(-w * 0.62, y - 36, w * 1.24, 38, '#f3ead8'); p.box(-w * 0.62, y - 22, w * 1.24, 5, '#c8452f'); for (const x of [-0.5, 0, 0.5]) p.box(x * w - 3, y - 34, 6, 36, '#c8452f'); p.poly([-w - 14, y - 36, -w * 0.5, y - 54, w * 0.5, y - 54, w + 14, y - 36, w, y - 32, -w, y - 32], '#46566b'); }
  p.line([0, -228, 0, -282], 5, '#c79a3a'); for (const y of [-240, -250, -260]) p.oval(0, y, 9, 3, '#c79a3a');
};

/** Mount Süphan with its snow. */
const suphan = (p, { g, light }) => {
  const [x, horizon] = [0, 0];
  const peak = horizon - 300;
  g.fillStyle = css(light.hill);
  g.beginPath(); g.moveTo(x - 620, horizon); g.bezierCurveTo(x - 330, horizon - 60, x - 190, peak + 60, x - 70, peak); g.quadraticCurveTo(x - 10, peak + 16, x + 56, peak - 6); g.bezierCurveTo(x + 200, peak + 80, x + 360, horizon - 50, x + 660, horizon); g.fill();
  g.fillStyle = css(light.snow);
  g.beginPath(); g.moveTo(x - 70, peak); g.quadraticCurveTo(x - 10, peak + 16, x + 56, peak - 6); g.bezierCurveTo(x + 110, peak + 24, x + 160, peak + 62, x + 214, peak + 112);
  for (const [dx, dy] of [[168, 92], [150, 148], [104, 96], [70, 168], [28, 100], [-10, 156], [-52, 92], [-92, 140], [-122, 84], [-178, 104]]) g.lineTo(x + dx, peak + dy);
  g.bezierCurveTo(x - 140, peak + 62, x - 110, peak + 24, x - 70, peak); g.fill();
  g.fillStyle = css(mix(light.snow, light.hill, 0.45), 0.7);
  g.beginPath(); g.moveTo(x + 56, peak - 6); g.bezierCurveTo(x + 110, peak + 24, x + 160, peak + 62, x + 214, peak + 112);
  for (const [dx, dy] of [[168, 92], [150, 148], [104, 96], [84, 60]]) g.lineTo(x + dx, peak + dy);
  g.fill();
};

/** Seen across the water, a little nearer. */
export const NEAR = {
  /** Akdamar island with its church. */
  island(p, { g, light }) {
    const [x, y] = [0, 2];
    const stone = mix([214, 150, 104], light.hill, 0.3);
    const shade = mix(stone, light.deep, 0.3);
    g.fillStyle = css(mix([150, 140, 110], light.near, 0.5));
    g.beginPath(); g.moveTo(x - 250, y); g.bezierCurveTo(x - 200, y - 46, x - 130, y - 60, x - 60, y - 58); g.bezierCurveTo(x + 40, y - 60, x + 90, y - 120, x + 150, y - 112); g.bezierCurveTo(x + 210, y - 100, x + 230, y - 30, x + 280, y); g.fill();
    for (const [dx, dy, r] of [[-150, -58, 17], [-122, -68, 21], [-176, -42, 13], [36, -74, 18], [62, -88, 15]]) { g.fillStyle = css(mix([246, 196, 208], light.hill, 0.25)); g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.arc(x + dx + r * 0.8, y + dy + 5, r * 0.7, 0, TAU); g.fill(); }
    const cx = x - 40;
    const cy = y - 56;
    g.fillStyle = css(stone); g.fillRect(cx - 40, cy - 42, 80, 44); g.fillRect(cx - 17, cy - 88, 34, 50);
    g.fillStyle = css(shade); g.fillRect(cx + 14, cy - 42, 26, 44); g.fillRect(cx + 5, cy - 88, 12, 40);
    g.fillStyle = css(mix(shade, light.deep, 0.25));
    g.beginPath(); g.moveTo(cx - 46, cy - 40); g.lineTo(cx - 26, cy - 60); g.lineTo(cx + 26, cy - 60); g.lineTo(cx + 46, cy - 40); g.fill();
    g.beginPath(); g.moveTo(cx - 22, cy - 86); g.lineTo(cx, cy - 128); g.lineTo(cx + 22, cy - 86); g.fill();
    g.fillStyle = css(light.deep, 0.55);
    for (const dx of [-28, -4, 20]) { g.beginPath(); g.arc(cx + dx + 2, cy - 22, 4, Math.PI, TAU); g.rect(cx + dx - 2, cy - 22, 8, 12); g.fill(); }
    g.fillRect(cx - 8, cy - 76, 4, 13); g.fillRect(cx + 4, cy - 76, 4, 13);
  },
  maiden(p) { p.oval(0, 6, 96, 12, '#8f8a80'); p.box(-54, -30, 96, 34, '#efe2cc'); p.poly([-60, -30, 48, -30, 38, -46, -50, -46], '#b8644a'); p.box(-22, -96, 42, 68, '#f5ebd9'); p.box(4, -96, 16, 68, '#dac9ac'); p.box(-28, -104, 54, 9, '#dac9ac'); p.box(-15, -124, 28, 21, '#f5ebd9'); p.half(-1, -124, 17, 15, '#5d7488'); p.line([-1, -138, -1, -164], 3, '#5d7488'); p.poly([-1, -162, 20, -156, -1, -150], '#d8453e'); for (const x of [-42, -26, 26]) p.box(x - 4, -20, 8, 13, '#51677c'); p.box(-6, -80, 9, 15, '#51677c'); },
  felucca(p, { time }) { p.at(0, 8 + sin(time) * 2, sin(time * 0.8) * 0.03, () => { p.poly([-62, -14, 66, -18, 48, 6, -46, 6], '#8a5a34'); p.box(-62, -18, 128, 5, '#f4e6c8'); p.line([-6, -14, -6, -104], 5, '#6a4a30'); p.poly([-48, -34, 34, -190, 44, -34], '#fbf3e2'); p.poly([14, -34, 34, -190, 44, -34], '#e4d4b4'); }); },
  bridge(p) { p.box(-250, -34, 500, 16, '#e2d3b6'); p.box(-250, -38, 500, 6, '#c9b896'); for (let x = -200; x <= 200; x += 100) { p.box(x - 50, -20, 100, 30, '#cdbb99'); p.half(x, 12, 38, 28, '#5c86a0'); } for (const x of [-250, -100, 100, 250]) { p.line([x, -36, x, -66], 4, '#3f5a50'); p.oval(x, -70, 6, 7, '#ffe9a8'); } },
  towerBridge(p) {
    p.box(-300, -26, 600, 12, '#6fa9cc'); p.box(-74, -106, 148, 9, '#6fa9cc'); p.box(-74, -92, 148, 5, '#dfe9ee');
    p.bend([-290, -26, -170, -30, -92, -112], 6, '#6fa9cc'); p.bend([290, -26, 170, -30, 92, -112], 6, '#6fa9cc');
    for (const s of [-1, 1]) { p.box(s * 84 - 24, -18, 48, 28, '#a89a84'); p.box(s * 84 - 20, -128, 40, 112, '#d5c4a4'); p.box(s * 84 + 4, -128, 16, 112, '#b8a685'); p.box(s * 84 - 7, -54, 14, 28, '#5d6b7a'); p.box(s * 84 - 6, -116, 12, 16, '#5d6b7a'); p.poly([s * 84 - 22, -126, s * 84 + 22, -126, s * 84, -172], '#5d7488'); for (const d of [-20, 20]) p.poly([s * 84 + d - 5, -124, s * 84 + d + 5, -124, s * 84 + d, -150], '#5d7488'); }
  },
  liberty(p) { p.oval(0, 6, 120, 13, '#6f8f6c'); p.poly([-46, 2, 46, 2, 34, -34, -34, -34], '#c4b192'); p.box(-20, -72, 40, 40, '#d8c8aa'); p.box(4, -72, 16, 40, '#b9a888'); p.poly([-18, -70, 18, -70, 11, -148, -10, -148], '#7dbba6'); p.poly([4, -70, 18, -70, 11, -148, 3, -148], '#5f9c8a'); p.line([9, -142, 24, -184], 7, '#7dbba6'); p.poly([19, -184, 31, -184, 29, -192, 21, -192], '#c79a3a'); p.oval(25, -198, 5, 8, '#ffc23d'); p.oval(0, -156, 8, 10, '#7dbba6'); for (let i = -2; i <= 2; i++) p.line([i * 3, -163, i * 8, -175], 2.5, '#7dbba6'); p.box(-19, -128, 9, 17, '#5f9c8a'); },
  sails(p, { time }) { for (const [x, s, c] of [[-120, 0.8, '#d8453e'], [20, 1.1, '#ffffff'], [150, 0.7, '#f3c43c']]) p.at(x, 8, sin(time + x) * 0.05, () => { p.poly([-30 * s, -8, 32 * s, -8, 22 * s, 4, -22 * s, 4], '#26425c'); p.poly([-2, -12, -2, -100 * s, -30 * s, -14], c); p.poly([3, -12, 3, -84 * s, 30 * s, -14], '#f2ede2'); }); },
  torii(p) { p.oval(0, 8, 90, 7, '#ffffff66'); for (const x of [-46, 46]) { p.box(x - 7, -112, 14, 122, '#d8452f'); p.box(x - 10, -4, 20, 12, '#26323e'); } p.box(-66, -92, 132, 10, '#d8452f'); p.poly([-88, -128, 88, -128, 80, -112, -80, -112], '#d8452f'); p.poly([-92, -136, 92, -136, 86, -126, -86, -126], '#2c3a48'); p.box(-6, -114, 12, 24, '#f3c43c'); },
};

export const FAR = {
  van: [suphan],
  istanbul: [domes('#d9cbb8', '#bcab98', '#7f93a6'), galata],
  cairo: [pyramids, sphinx],
  paris: [ironTower('#8a7766', '#b7a48f'), arch],
  london: [clockTower, bigWheel],
  newyork: [skyscrapers(false), skyscrapers(true)],
  rio: [sugarloaf, statueHill],
  tokyo: [fuji, ironTower('#e2563a', '#f7d3c6', '#f6f1ea'), pagoda],
};
