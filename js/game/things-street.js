// Things that stand or roll in the street. Zero is the pavement under the middle of the thing.
import { INK, TAU } from './pen.js';
const { sin, cos, abs, floor } = Math;

export const STREET = {
  trampoline(p, { press }) {
    const dip = press * 34;
    for (const x of [-80, -30, 30, 80]) p.line([x, -56, x * 1.06, 0], 7, '#6a7986');
    p.oval(0, -58, 98, 15, '#1b86c4');
    p.half(0, -60, 84, 8 + abs(dip) * 0.4, INK, 0, Math.PI); p.half(0, -60, 84, 9, INK);
    if (dip > 2) p.half(0, -58, 60, dip, '#22405c', 0, Math.PI);
    p.ring(0, -60, 91, 12, 5, '#7fd0f5');
  },
  mattress(p, { press }) {
    const y = press * 14;
    p.box(-90, -30, 180, 28, '#e98aa6', 12); p.box(-86, -62, 176, 30, '#f7f3ea', 12); p.box(-92, -94 + y, 184, 32 - y * 0.6, '#1b86c4', 13);
    for (let x = -72; x < 84; x += 24) { p.box(x, -92 + y, 6, 28 - y * 0.6, '#ffffff'); p.oval(x + 12, -17, 2.5, 2.5, '#b9536f'); }
    p.box(-84, -52, 172, 4, '#d9cfbb'); p.poly([62, -62, 88, -58, 82, -34, 56, -38], '#f3c43c');
  },
  simit(p, { time }) {
    p.wheel(-42, 20, 0); p.wheel(42, 20, 0);
    p.box(-62, -62, 124, 36, '#d8453e', 6); p.box(-62, -48, 124, 6, '#ffd65c');
    p.box(-56, -122, 112, 60, '#cfeaf5'); for (const [x, y] of [[-36, -76], [-6, -76], [24, -76], [-22, -96], [10, -96]]) { p.ring(x + 6, y, 13, 11, 8, '#b8682a'); p.ring(x + 6, y - 1, 13, 11, 3, '#dd9a4c'); }
    p.line([-58, -122, -58, -62], 5, '#d8453e'); p.line([58, -122, 58, -62], 5, '#d8453e');
    p.box(-68, -134, 136, 14, '#d8453e', 5); p.line([62, -58, 88, -66], 6, '#6a4a30');
    p.oval(-20 + sin(time * 2) * 3, -104, 9, 5, '#ffffff66');
  },
  tea(p, { time }) {
    p.poly([-92, -34, -62, -34, -66, 0, -88, 0], '#c98a4c'); p.poly([62, -34, 92, -34, 88, 0, 66, 0], '#c98a4c'); p.box(-94, -40, 34, 8, '#d8453e', 3); p.box(60, -40, 34, 8, '#d8453e', 3);
    p.line([-30, 0, 24, -56], 6, '#8a5a34'); p.line([30, 0, -24, -56], 6, '#8a5a34'); p.box(-58, -64, 116, 9, '#b0733e', 4);
    for (const x of [-32, 4, 38]) { p.oval(x, -66, 15, 4, '#ffffff'); p.poly([x - 7, -92, x + 7, -92, x + 5, -80, x + 7, -68, x - 7, -68, x - 5, -80], '#b8341f'); p.box(x - 7, -94, 14, 5, '#f4dcd0'); p.bend([x, -98, x + 7 * sin(time * 3 + x), -108, x, -118], 2.5, '#ffffff99'); }
  },
  drum(p, { press }) {
    const y = press * 12;
    p.poly([-58, -84, 58, -84, 52, -6, -52, -6], '#c6362f'); p.half(0, -6, 52, 9, '#8f2520', 0, Math.PI);
    for (let i = 0; i < 6; i++) p.line([-54 + i * 18, -78, -44 + i * 18, -8, -36 + i * 18, -78], 3, '#ffe8c0');
    p.oval(0, -84, 60, 14, '#8a5a34'); p.oval(0, -86 + y * 0.4, 54, 11, '#fbf0d9'); p.oval(0, -86 + y * 0.4, 22, 4, '#eed9b2');
    p.line([70, 0, 84, -74], 7, '#8a5a34'); p.oval(85, -78, 9, 9, '#c98a4c');
  },
  melons(p, { press }) {
    p.wheel(-54, 24, 0, '#d9a765'); p.wheel(54, 24, 0, '#d9a765');
    const y = press * 10;
    for (const [x, h] of [[-58, 56], [-20, 56], [18, 56], [56, 56], [-38, 80], [0, 80], [38, 80]]) {
      p.oval(x, -h + y, 23, 20, '#2f7d46'); for (const d of [-12, 0, 12]) p.bend([x + d, -h - 16 + y, x + d * 1.5, -h + y, x + d, -h + 16 + y], 3.5, '#8fcf7a');
    }
    p.poly([-90, -46, 90, -46, 80, -22, -80, -22], '#b0733e'); p.box(-90, -48, 180, 7, '#8a5a34'); p.line([88, -40, 118, -52], 7, '#8a5a34');
  },
  hay(p, { press }) {
    const y = press * 18;
    p.box(-84, -44, 82, 44, '#dfae44', 8); p.box(2, -44, 82, 44, '#e8bd58', 8); p.box(-46, -84 + y, 92, 42 - y, '#f0cb6c', 9);
    for (const [x, h] of [[-62, 0], [-24, 0], [24, 0], [62, 0]]) p.line([x, h, x, -44], 4, '#a87722'); p.line([-18, -44, -18, -84 + y], 4, '#a87722'); p.line([20, -44, 20, -84 + y], 4, '#a87722');
    for (let i = 0; i < 9; i++) p.line([-76 + i * 18, -44, -84 + i * 18, -54 - (i % 3) * 4], 2.5, '#f7dd94');
  },
  carpets(p, { press }) {
    const y = press * 12;
    for (const [x, h, c, d] of [[-50, 24, '#a83232', '#f3c43c'], [0, 24, '#1f5f8b', '#f4e6c8'], [50, 24, '#7a3f98', '#f3c43c'], [-25, 64, '#1f7a63', '#f4e6c8'], [25, 64, '#c6562f', '#f4e6c8']]) {
      const up = h > 30 ? y : 0;
      p.oval(x, -h + up, 26, 23 - up * 0.3, c); p.ring(x, -h + up, 17, 15, 3, d); p.ring(x, -h + up, 9, 8, 3, d); p.oval(x, -h + up, 3, 3, d);
    }
    p.box(-20, -104 + y, 78, 18, '#d8453e', 5); for (let x = -12; x < 54; x += 14) p.poly([x, -95 + y, x + 6, -101 + y, x + 12, -95 + y, x + 6, -89 + y], '#ffe8c0');
  },
  scooter(p, { x, busy, time }) {
    const y = busy ? sin(time * 40) * 1.2 : 0;
    p.wheel(-44, 19, x / 19); p.wheel(48, 19, x / 19);
    p.poly([-62, -40 + y, -20, -44 + y, -4, -24 + y, 26, -24 + y, 42, -92 + y, 52, -92 + y, 58, -34 + y, 36, -14 + y, -40, -16 + y], '#2f9e6e');
    p.box(-46, -56 + y, 48, 12, INK, 6); p.box(-86, -96 + y, 46, 48, '#d8453e', 6); p.oval(-63, -72 + y, 11, 11, '#ffffff'); p.oval(-63, -72 + y, 3.4, 9, INK);
    p.line([46, -90 + y, 34, -104 + y], 5, INK); p.oval(56, -72 + y, 7, 8, '#ffe9a8');
  },
  skateboard(p, { x }) {
    p.wheel(-30, 8, x / 8, '#ffd65c'); p.wheel(30, 8, x / 8, '#ffd65c');
    p.line([-54, -26, -42, -19, 42, -19, 54, -26], 8, '#e08e0b'); p.line([-40, -23, 40, -23], 3, '#d8453e');
  },
  cart(p, { x }) {
    p.wheel(-32, 9, x / 9); p.wheel(34, 9, x / 9);
    p.line([-34, -18, 40, -18], 5, '#7d8c98'); p.line([-40, -34, -34, -18], 5, '#7d8c98');
    p.oval(-20, -80, 15, 15, '#6fae4e'); p.box(4, -96, 22, 40, '#f3c43c', 4); p.oval(36, -76, 12, 12, '#d8453e');
    p.poly([-54, -78, 58, -70, 44, -34, -40, -34], '#cfdde499');
    for (let i = 0; i <= 6; i++) p.line([-52 + i * 18, -78 + i * 1.3, -40 + i * 14, -34], 2.5, '#7d8c98'); p.line([-54, -78, 58, -70], 5, '#7d8c98'); p.line([-47, -56, 51, -52], 2.5, '#7d8c98');
    p.line([-54, -78, -74, -94], 6, '#d8453e');
  },
  tractor(p, { x, busy, time }) {
    const y = sin(time * (busy ? 40 : 22)) * 1.3;
    p.box(-10, -76 + y, 94, 42, '#d8453e', 8); p.box(66, -70 + y, 16, 28, INK, 3); p.box(-6, -64 + y, 66, 5, '#ffffff');
    p.line([36, -76 + y, 36, -112 + y], 7, '#26323e'); for (let i = 0; i < 3; i++) { const a = (time * 0.9 + i / 3) % 1; p.oval(36 - a * 34, -118 - a * 44, 6 + a * 13, 6 + a * 11, `rgb(255 255 255 / ${0.6 * (1 - a)})`); }
    p.line([-66, -54, -66, -112, 0, -112, 8, -76], 6, '#26323e'); p.box(-80, -120 + y, 92, 10, '#d8453e', 4); p.box(-54, -78, 30, 12, INK, 4);
    p.wheel(-46, 42, x / 42, '#f3c43c'); p.wheel(62, 23, x / 23, '#f3c43c');
  },
  catapult(p, { age, look }) {
    // The arm lies down and shoots up when the cat goes.
    const swing = age < 0 ? 0 : age < 26 ? 0.06 * (age / 26) : Math.max(0, 1.25 * Math.exp(-(age - 26) / 50));
    p.wheel(-44, 20, 0, '#d9a765'); p.wheel(48, 20, 0, '#d9a765'); p.box(-74, -42, 148, 15, '#8a5a34', 4);
    p.line([-6, -34, 14, -88, 34, -34], 10, '#6f4426');
    p.at(14, -82, age >= 26 ? swing : -swing, () => { p.line([-78, 26, 52, -16], 10, '#c98a4c'); p.half(-80, 22, 26, 20, '#6f4426', 0, Math.PI); p.box(40, -14, 26, 34, '#7d8c98', 5); });
    p.oval(14, -82, 7, 7, '#ffd65c');
  },
  cannon(p, { age, time }) {
    p.at(0, -44, -0.72 + (age > 0 && age < 40 ? sin(age) * 0.02 : 0), () => { p.box(-34, -25, 108, 50, '#2d4257', 20); p.box(62, -31, 16, 62, '#1d2e3f', 5); p.box(-4, -26, 9, 52, '#f0a31c'); p.oval(-38, 0, 10, 10, '#1d2e3f'); });
    p.wheel(-6, 30, 0, '#d8453e'); p.poly([-20, -16, 60, -14, 66, 0, -26, 0], '#8a5a34');
    if (age > 0 && age < 40) p.oval(-44, -50 + sin(time * 40), 6, 6, '#ffd65c');
    if (age >= 40 && age < 64) for (let i = 0; i < 5; i++) p.oval(62 + i * 9 + (age - 40) * 1.4, -98 - i * 8, 14 + (age - 40) * 0.7, 13 + (age - 40) * 0.7, `rgb(255 255 255 / ${1 - (age - 40) / 24})`);
  },
  donkey(p, { age, time }) {
    const kick = age >= 0 && age < 26 ? sin((age / 26) * Math.PI) : 0;
    p.at(18, -20, kick * 0.26, () => {
      p.bend([-44, -62, -62, -50, -58, -30 + sin(time * 3) * 5], 5, '#6b6470'); p.line([26, -36, 26, 20], 12, '#7f7886'); p.line([40, -36, 40, 20], 12, '#948d9b');
      p.line([-30, -36, -34 - kick * 34, 20 - kick * 44], 12, '#948d9b'); p.line([-18, -36, -20 - kick * 38, 20 - kick * 32], 12, '#7f7886');
      p.oval(4, -48, 46, 25, '#948d9b'); p.poly([24, -56, 44, -96, 62, -88, 46, -40], '#948d9b'); p.oval(62, -88, 25, 14, '#948d9b', 0.5); p.oval(76, -79, 12, 11, '#efe6e0'); p.oval(82, -80, 2, 3, INK);
      p.oval(42, -112, 6, 20, '#948d9b', -0.25); p.oval(54, -112, 6, 20, '#a9a2b0', 0.12); p.oval(54, -110, 3, 13, '#efc0b6', 0.12); p.eye(60, -92); p.bend([34, -98, 26, -76, 26, -62], 7, '#4b4552');
      p.box(-16, -76, 34, 26, '#d8453e', 6); p.box(-16, -66, 34, 5, '#ffd65c');
    });
  },
  goat(p, { age, time }) {
    const butt = age >= 0 && age < 20 ? sin((age / 20) * Math.PI) : 0;
    for (const x of [-26, -14, 16, 28]) p.box(x - 4, -30, 8, 30, x % 4 ? '#d8d2c6' : '#f3efe6');
    p.oval(0, -44, 38, 22, '#f8f4ec'); for (const [x, y] of [[-24, -52], [-6, -60], [14, -56], [-14, -36], [10, -34]]) p.oval(x, y, 11, 9, '#ffffff'); p.line([-36, -52, -46, -62], 7, '#f3efe6');
    p.at(26, -52, -butt * 0.7, () => { p.oval(16, -18, 20, 14, '#f3efe6', 0.4); p.bend([8, -28, 0, -56, -18, -50], 7, '#a58a5e'); p.bend([16, -30, 12, -60, -6, -58], 7, '#c4a878'); p.oval(4, -18, 10, 5, '#e3dccd', -0.4); p.eye(20, -22); p.poly([26, -8, 34, -6, 26, 8 + sin(time * 5) * 2], '#d8d2c6'); p.oval(33, -14, 3, 2, '#c98d84'); });
  },
  fan(p, { time }) {
    p.poly([-58, 0, -48, -26, 48, -26, 58, 0], '#5d6f7f'); p.oval(0, -28, 60, 13, '#33475a'); p.oval(0, -30, 50, 9, '#8ba0b0');
    for (let i = 0; i < 4; i++) { const a = time * 14 + (i * TAU) / 4; p.poly([0, -30, cos(a) * 48, -30 + sin(a) * 8, cos(a + 0.5) * 48, -30 + sin(a + 0.5) * 8], '#e8f1f6'); } p.oval(0, -31, 8, 4, '#d8453e');
    for (let i = 0; i < 9; i++) { const a = (time * 1.1 + i / 9) % 1; const x = -44 + ((i * 37) % 90); p.line([x, -50 - a * 330, x + sin(a * 9 + i) * 4, -84 - a * 330], 4, `rgb(255 255 255 / ${0.65 * (1 - a)})`); }
    p.line([-54, -40, -66, -120, -52, -160 + sin(time * 12) * 6], 3, '#d8453e'); p.line([54, -40, 66, -120, 54, -164 + sin(time * 13) * 6], 3, '#1b86c4');
  },
  puddle(p, { time }) { p.oval(0, 6, 78, 11, '#5fb6da'); p.oval(-8, 5, 58, 6, '#a5dbee'); const a = (time * 0.7) % 1; p.ring(16, 6, 6 + a * 34, 1 + a * 5, 2, `rgb(255 255 255 / ${1 - a})`); },
  banana(p) { p.bend([0, -12, -24, -10, -34, 0], 9, '#f3c43c'); p.bend([0, -12, 24, -12, 34, 0], 9, '#ffd84f'); p.bend([0, -14, 4, -8, 4, 0], 9, '#f7cc3e'); p.line([0, -14, -4, -28], 7, '#f3c43c'); p.line([-4, -28, -5, -31], 6, '#7a5a1e'); },
  manhole(p, { age, exit }) {
    const open = age >= 0 || exit;
    p.oval(0, 6, 54, 11, '#4a5866'); p.oval(0, 5, 44, 8, open ? '#0e1c2a' : '#73838f');
    if (!open) { for (let i = -2; i < 3; i++) p.line([i * 15 - 6, 1, i * 15 + 6, 9], 3, '#4a5866'); p.oval(-13, -10, 5, 6, '#fff7'); p.oval(13, -10, 5, 6, '#fff7'); } else p.at(66, -4, 0.35, () => p.oval(0, 0, 40, 8, '#73838f'));
  },
  cactus(p, { press }) {
    p.at(0, -34, press * 0.18, () => { p.box(-15, -72, 30, 76, '#3f9a5c', 15); p.bend([-14, -22, -38, -22, -38, -44], 15, '#3f9a5c'); p.bend([14, -34, 36, -34, 36, -58], 15, '#3f9a5c'); for (const [x, y] of [[-6, -60], [6, -46], [-5, -30], [6, -14], [-38, -36], [36, -48]]) p.line([x - 3, y - 3, x + 3, y + 3, x, y, x + 3, y - 3], 1.8, '#d9f2c8'); p.oval(0, -74, 11, 8, '#e98aa6'); p.oval(0, -76, 4, 4, '#ffd65c'); });
    p.poly([-27, -38, 27, -38, 20, 0, -20, 0], '#c4693f'); p.box(-31, -44, 62, 11, '#d97f52', 3);
  },
  whirl(p, { time, faded }) {
    for (let i = 0; i < 9; i++) { const w = 14 + i * 9; const x = sin(time * 9 + i * 0.7) * (3 + i); p.ring(x, -14 - i * 29, w, 5 + i * 0.9, 7, `rgb(${238 - i * 4} ${230 - i * 2} 216 / ${faded * (0.9 - i * 0.05)})`); }
    for (let i = 0; i < 6; i++) { const a = time * 8 + i; p.oval(cos(a) * (24 + i * 11), -30 - i * 38, 5, 4, ['#6fae4e', '#f0a31c', '#d8453e'][i % 3]); }
  },
  pigeons(p, { time, age }) {
    for (let i = 0; i < 5; i++) {
      const away = age >= 0 ? age / 60 : 0;
      const x = -68 + i * 34 + away * (i - 2) * 120; const y = -away * (300 + i * 60); const peck = away ? 0 : Math.max(0, sin(time * 4 + i * 2)) * 8;
      p.oval(x, y - 16, 15, 10, i % 2 ? '#8b99a8' : '#a7b3bf', 0.15); p.oval(x + 12, y - 26 + peck, 7, 7, '#5f7285'); p.oval(x + 9, y - 19 + peck * 0.5, 6, 5, '#5fae97'); p.poly([x + 18, y - 27 + peck, x + 25, y - 24 + peck, x + 18, y - 23 + peck], '#f0a31c'); p.oval(x + 14, y - 28 + peck, 1.6, 1.6, INK);
      if (away) p.poly([x - 8, y - 18, x + 6, y - 18, x - 6, y - 18 - 26 * cos(time * 30 + i)], '#c6d0d9'); else { p.line([x - 2, -7, x - 2, 0], 2, '#d8705c'); p.line([x + 4, -7, x + 4, 0], 2, '#d8705c'); }
    }
  },
  icecream(p, { time, ride, catAt }) {
    p.wheel(38, 17, 0); p.box(4, -78, 92, 60, '#fff4e4', 8); p.box(4, -56, 92, 9, '#e98aa6'); for (const [x, c] of [[22, '#f7a8bd'], [48, '#fff1c9'], [74, '#9fd8b4']]) { p.half(x, -78, 14, 14, c); }
    p.line([90, -78, 90, -170], 5, '#8a5a34'); p.half(66, -164, 58, 26, '#e98aa6'); p.half(66, -164, 20, 26, '#ffffff');
    const swing = catAt ?? { x: 30 + sin(time * 2.4) * 26, y: -196 };
    p.line([-36, 0, -36, -44], 13, '#26323e'); p.line([-20, 0, -20, -44], 13, '#26323e'); p.box(-48, -100, 42, 60, '#a83232', 12); p.box(-34, -98, 14, 56, '#ffffff'); p.oval(-27, -120, 17, 18, '#e8b48c'); p.box(-39, -152, 25, 19, '#c6362f', 3); p.line([-20, -152, -10, -142], 2.5, INK);
    p.line([-34, -113, -20, -113], 5, INK); p.eye(-32, -123, 2.6); p.eye(-20, -123, 2.6); p.line([-10, -88, 6, -112], 11, '#a83232'); p.line([6, -112, swing.x, swing.y], 5, '#7d8c98');
    if (!ride) { p.poly([swing.x - 9, swing.y - 4, swing.x + 9, swing.y - 4, swing.x, swing.y + 20], '#dd9a4c'); p.oval(swing.x, swing.y - 10, 12, 11, '#fff1c9'); }
  },
  bin(p, { press }) {
    p.poly([-34, -70, 34, -70, 27, 0, -27, 0], '#4d8a63'); for (const x of [-16, 0, 16]) p.line([x, -60, x * 0.85, -8], 4, '#3a6c4c');
    p.at(-34, -74, -press * 0.5 - 0.05, () => { p.box(0, -8, 72, 11, '#64a57b', 5); p.box(28, -15, 16, 8, '#3a6c4c', 3); }); p.bend([20, -76, 34, -90, 44, -80], 5, '#f3c43c'); p.poly([-24, -78, -10, -96, 0, -78], '#f4f0e6');
  },
  cement(p) {
    p.oval(0, 7, 92, 13, '#8f979d'); p.oval(-4, 4, 80, 9, '#b9c0c4'); p.bend([-50, 4, -20, -2, 10, 5], 3, '#9aa2a8'); for (const x of [-20, 14, 44]) { p.oval(x, 5, 7, 3, '#8f979d'); }
    for (const x of [-92, 92]) { p.poly([x - 15, 2, x + 15, 2, x + 4, -46, x - 4, -46], '#e8743b'); p.poly([x - 10, -16, x + 10, -16, x + 7, -28, x - 7, -28], '#ffffff'); }
  },
};
