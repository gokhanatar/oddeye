// The Van cat, drawn with paths. Origin: the middle of the body. The cat looks to the right.
const P = (d) => new Path2D(d);
const INK = '#14304a';
const AUBURN = '#c47a45';

const HEAD = P('M-46 6C-50 -14 -45 -27 -40 -36C-45 -51 -45 -64 -39 -76C-25 -70 -14 -61 -8 -50C-3 -51 3 -51 8 -50C14 -61 25 -70 39 -76C45 -64 45 -51 40 -36C45 -27 50 -14 46 6C42 28 21 37 0 37C-21 37 -42 28 -46 6Z');
const HEAD_SHADE = P('M-46 6C-42 28 -21 37 0 37C21 37 42 28 46 6C38 22 20 28 0 28C-20 28 -38 22 -46 6Z');
const EARS = P('M-37 -41C-41 -52 -40 -60 -36 -67C-27 -62 -20 -56 -15 -49C-24 -48 -31 -46 -37 -41ZM37 -41C41 -52 40 -60 36 -67C27 -62 20 -56 15 -49C24 -48 31 -46 37 -41Z');
const PATCH = P('M-26 -46C-20 -49 -12 -50 -4 -50C-3 -38 -9 -28 -15 -26C-22 -29 -26 -37 -26 -46ZM26 -46C20 -49 12 -50 4 -50C3 -38 9 -28 15 -26C22 -29 26 -37 26 -46Z');
const EYE = P('M-17 2C-13 -14 6 -17 17 5C9 17 -10 17 -17 2Z');
const EYE_RIGHT = P('M17 2C13 -14 -6 -17 -17 5C-9 17 10 17 17 2Z');
const SHUT = P('M-15 1C-7 9 7 9 15 3');
const SHUT_RIGHT = P('M15 1C7 9 -7 9 -15 3');
const SQUEEZED = P('M-12 -8L10 3L-12 13');
const SQUEEZED_RIGHT = P('M12 -8L-10 3L12 13');
const LASHES = P('M-9 6L-12 12M0 8V14M9 6L12 11');
const NOSE = P('M-5 14C-2 12 2 12 5 14C5 18 2 20 0 21C-2 20 -5 18 -5 14Z');
const MOUTH = P('M0 21V24M0 24C-3 29 -9 29 -11 25M0 24C3 29 9 29 11 25');
const SMILE = P('M-9 23C-8 34 8 34 9 23C4 26 -4 26 -9 23Z');
const WHISKERS = P('M-32 14C-44 12 -54 12 -64 15M-31 20C-43 21 -51 24 -59 28M32 14C44 12 54 12 64 15M31 20C43 21 51 24 59 28');
const BODY = P('M34 -22C10 -34 -34 -32 -58 -16C-74 -5 -74 14 -58 22C-34 34 8 34 34 22C48 12 48 -12 34 -22Z');
const SIT = P('M-34 38C-44 8 -26 -20 4 -26C28 -22 38 6 35 38Z');
const SIT_SHADE = P('M-34 38C-37 28 -36 20 -34 12C-26 28 -4 32 35 30L35 38Z');
const HANG = P('M-23 -8C-30 18 -31 44 -20 58C-10 68 12 68 21 57C31 42 29 16 23 -8Z');
const HANG_SHADE = P('M-28 34C-28 48 -24 55 -20 58C-10 68 12 68 21 57C26 50 28 42 28 32C18 50 -14 54 -28 34Z');
const BELLY = P('M36 16C20 26 -34 28 -62 14C-60 18 -60 20 -56 23C-34 34 8 34 34 22Z');

function paw(g, x, y, angle, far) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.fillStyle = far ? '#d5e4ee' : '#ffffff';
  g.beginPath();
  g.roundRect ? g.roundRect(-9, -6, 18, 42, 9) : g.rect(-9, -6, 18, 42);
  g.fill();
  g.strokeStyle = '#b9cfdd';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-3, 29); g.lineTo(-3, 34); g.moveTo(3, 29); g.lineTo(3, 34);
  g.stroke();
  g.restore();
}

function tail(g, time, lift) {
  const points = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    points.push([-58 - t * 74, -4 - t * t * 26 * lift + Math.sin(time * 7 - t * 4.2) * 15 * t, 11 + Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.86) * 9]);
  }
  points.forEach(([x, y, r], i) => {
    g.fillStyle = i % 4 === 3 ? '#a9612f' : AUBURN;
    g.beginPath();
    g.arc(x, y, i === 12 ? 9 : r, 0, 7);
    g.fill();
  });
}

function eye(g, side, colour, dark, { open, lost, wide, look }) {
  g.save();
  g.translate(side * 21, -4);
  if (lost) {
    g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.stroke(side < 0 ? SQUEEZED : SQUEEZED_RIGHT);
    g.beginPath(); g.moveTo(side * 14, -23); g.lineTo(side * -11, -17); g.stroke();
    g.restore();
    return;
  }
  if (!open) {
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.stroke(side < 0 ? SHUT : SHUT_RIGHT);
    g.lineWidth = 2.6;
    g.stroke(LASHES);
    g.restore();
    return;
  }
  const shape = side < 0 ? EYE : EYE_RIGHT;
  g.fillStyle = '#f4fafc';
  g.fill(shape);
  g.save();
  g.clip(shape);
  const shine = g.createRadialGradient(look.x, look.y + 4, 2, look.x, look.y, 15);
  shine.addColorStop(0, colour);
  shine.addColorStop(1, dark);
  g.fillStyle = shine;
  g.beginPath(); g.arc(look.x, look.y, 14, 0, 7); g.fill();
  g.fillStyle = INK;
  g.beginPath(); g.ellipse(look.x, look.y, wide ? 8 : 3.4, 11.5, 0, 0, 7); g.fill();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(look.x + 5, look.y - 6, 3.4, 0, 7); g.arc(look.x - 5, look.y + 5, 1.6, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 3;
  g.lineJoin = 'round';
  g.stroke(shape);
  g.restore();
}

// Outfits. The names and prices are in outfits.js.
const WEAR = {
  goggles(g) {
    g.strokeStyle = '#d8453e'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(-43, -24); g.quadraticCurveTo(0, -50, 43, -24); g.stroke();
    for (const x of [-17, 17]) {
      g.fillStyle = '#ffd9d5'; g.strokeStyle = '#d8453e'; g.lineWidth = 5;
      g.beginPath(); g.ellipse(x, -37, 15, 10, x * 0.012, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgb(255 255 255 / 0.85)';
      g.beginPath(); g.ellipse(x - 5, -40, 4, 2.4, -0.4, 0, 7); g.fill();
    }
  },
  hat(g) {
    g.fillStyle = '#d9a441'; g.beginPath(); g.ellipse(0, -46, 52, 11, 0, 0, 7); g.fill();
    g.fillStyle = '#efc25f'; g.beginPath(); g.moveTo(-29, -48); g.bezierCurveTo(-28, -88, 28, -88, 29, -48); g.quadraticCurveTo(0, -39, -29, -48); g.fill();
    g.fillStyle = '#1b86c4'; g.beginPath(); g.moveTo(-29.5, -56); g.quadraticCurveTo(0, -47, 29.5, -56); g.lineTo(29, -47); g.quadraticCurveTo(0, -38, -29, -47); g.fill();
  },
  phones(g) {
    g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(-45, -6); g.bezierCurveTo(-50, -72, 50, -72, 45, -6); g.stroke();
    for (const x of [-46, 46]) {
      g.fillStyle = '#f0a31c'; g.beginPath(); g.ellipse(x, 0, 10, 16, 0, 0, 7); g.fill();
      g.fillStyle = INK; g.beginPath(); g.ellipse(x * 1.06, 0, 5, 11, 0, 0, 7); g.fill();
    }
  },
  crown(g) {
    g.fillStyle = '#f7c948'; g.strokeStyle = '#a8690a'; g.lineWidth = 2.5; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-26, -48); g.lineTo(-31, -80); g.lineTo(-14, -66); g.lineTo(0, -90); g.lineTo(14, -66); g.lineTo(31, -80); g.lineTo(26, -48); g.quadraticCurveTo(0, -41, -26, -48); g.fill(); g.stroke();
    [[-31, -80, '#1b86c4'], [0, -90, '#d8453e'], [31, -80, '#1b86c4']].forEach(([x, y, c]) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); });
  },
};
function scarf(g, time) {
  g.fillStyle = '#c6362f';
  g.beginPath(); g.moveTo(14, -6);
  g.bezierCurveTo(-8, -14 + Math.sin(time * 9) * 6, -26, 2 + Math.sin(time * 9 + 1) * 8, -46, -12 + Math.sin(time * 9 + 2) * 10);
  g.lineTo(-42, 4 + Math.sin(time * 9 + 2) * 10);
  g.bezierCurveTo(-24, 16 + Math.sin(time * 9 + 1) * 8, -6, 4, 14, 12); g.fill();
  g.fillStyle = '#e8544c';
  g.beginPath(); g.ellipse(24, 8, 13, 28, 0.25, 0, 7); g.fill();
}

export function drawHead(g, { blue = true, amber = true, wide = false, happy = false, hurt = false, blink = false, look = { x: 2, y: 1 }, outfit = 'none' }) {
  g.lineCap = 'round';
  g.fillStyle = '#ffffff'; g.fill(HEAD);
  g.fillStyle = '#d9e8f1'; g.fill(HEAD_SHADE);
  g.fillStyle = '#f4c9c4'; g.fill(EARS);
  g.fillStyle = AUBURN; g.fill(PATCH);
  eye(g, -1, '#58c0f2', '#1b78b4', { open: !blink, lost: !blue, wide, look });
  eye(g, 1, '#ffcf5c', '#e08e0b', { open: !blink, lost: !amber, wide, look });
  g.fillStyle = '#efa9a3'; g.fill(NOSE);
  g.strokeStyle = INK; g.lineWidth = 2.4;
  if (hurt) { g.fillStyle = '#8d2f35'; g.beginPath(); g.ellipse(0, 28, 6, 8, 0, 0, 7); g.fill(); g.stroke(); } else if (happy) { g.fillStyle = '#8d2f35'; g.fill(SMILE); g.stroke(SMILE); } else g.stroke(MOUTH);
  g.strokeStyle = 'rgb(20 48 74 / 0.4)'; g.lineWidth = 1.6; g.stroke(WHISKERS);
  WEAR[outfit]?.(g);
}

/** On vehicles, on wires and at the end of a flight. The paws stand at 38. */
function sit(g, pose) {
  g.save(); g.translate(30, 32); tail(g, pose.time * 0.6, 1.7); g.restore();
  paw(g, 27, 2, -0.06, true);
  g.fillStyle = '#ffffff'; g.fill(SIT);
  g.fillStyle = '#d9e8f1'; g.fill(SIT_SHADE);
  g.fillStyle = AUBURN; g.beginPath(); g.ellipse(-25, 4, 9, 15, 0.45, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-15, 24, 19, 14, 0, 0, 7); g.fill();
  g.strokeStyle = '#b9cfdd'; g.lineWidth = 1.8; g.beginPath(); g.arc(-15, 25, 17, -2.2, 0.3); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect ? g.roundRect(-20, 28, 26, 11, 5) : g.rect(-20, 28, 26, 11); g.fill();
  paw(g, 13, 2, 0.04, false);
  if (pose.outfit === 'scarf') { g.save(); g.translate(-16, -18); scarf(g, pose.time); g.restore(); }
  g.translate(12, -38);
}

/** Under birds, balloons and hooks. The two front paws hold at (0, HOLD). */
export const HOLD = -122;
function hang(g, pose) {
  const swing = Math.sin(pose.time * 4) * 0.12;
  g.save(); g.translate(-6, 48); g.rotate(-0.95 + swing); g.translate(58, 4); tail(g, pose.time, 0.7); g.restore();
  paw(g, -11, 50, 0.22 + swing, true);
  paw(g, 12, 50, -0.12 + swing, false);
  g.strokeStyle = '#ffffff'; g.lineWidth = 17; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-17, 0); g.lineTo(-11, HOLD + 8); g.moveTo(17, 0); g.lineTo(11, HOLD + 8); g.stroke();
  g.strokeStyle = '#b9cfdd'; g.lineWidth = 1.6;
  g.beginPath(); for (const x of [-14, -8, 8, 14]) { g.moveTo(x, HOLD); g.lineTo(x, HOLD + 6); } g.moveTo(0, HOLD + 12); g.lineTo(0, HOLD + 40); g.stroke();
  g.fillStyle = '#ffffff'; g.fill(HANG);
  g.fillStyle = '#d9e8f1'; g.fill(HANG_SHADE);
  g.fillStyle = AUBURN; g.beginPath(); g.ellipse(-21, 26, 7, 14, 0.1, 0, 7); g.fill();
  if (pose.outfit === 'scarf') { g.save(); g.translate(-24, 4); scarf(g, pose.time); g.restore(); }
  g.translate(0, -18);
}

function fly(g, pose) {
  const { time, angle, wet, outfit } = pose;
  const kick = Math.sin(time * (wet ? 13 : 5));
  tail(g, time, wet ? 0.6 : 1.3);
  paw(g, -44, 12, wet ? 1.1 + kick * 0.5 : 0.95, true);
  paw(g, 22, 12, wet ? 0.5 - kick * 0.7 : -0.9, true);
  g.fillStyle = '#ffffff'; g.fill(BODY);
  g.fillStyle = '#d9e8f1'; g.fill(BELLY);
  g.fillStyle = AUBURN;
  g.beginPath(); g.ellipse(-46, -13, 16, 9, -0.35, 0, 7); g.fill();
  paw(g, -36, 14, wet ? 1.1 - kick * 0.5 : 1.15, false);
  paw(g, 30, 14, wet ? 0.5 + kick * 0.7 : -1.15, false);
  if (outfit === 'scarf') scarf(g, time);
  g.translate(44, -20);
  g.rotate(-angle * 0.55);
}

const BODIES = { fly, sit, hang };
export function drawCat(g, pose) {
  g.save();
  g.rotate(pose.angle);
  BODIES[pose.body ?? 'fly'](g, pose);
  drawHead(g, pose);
  g.restore();
}
