// Everything that the cat can meet. Only numbers and words here: how often it comes, where it is and what it does.
// odds: how often. room: width in the street or in the air. zone: how the cat touches it.
//   top   lands on it from above (half = half width, top = height)
//   body  touches a column that stands on the ground (half, high)
//   near  touches a circle in the air (size)
//   wire  lands on a curve between two ends
// act: what happens then. The acts are in acts.js.
const street = (odds, room, zone, act) => ({ place: 'street', odds, room, ...zone, ...act });
const air = (odds, low, high, zone, act) => ({ place: 'air', odds, low, high, room: 170, ...zone, ...act });
const top = (half, height) => ({ zone: 'top', half, top: height });
const body = (half, high) => ({ zone: 'body', half, high });
const near = (size) => ({ zone: 'near', size });
const bounce = (up, keep = 0.92) => ({ act: 'bounce', up, keep });
const push = (vx, vy, keep = 0.92) => ({ act: 'push', vx, vy, keep });
const slow = (keep) => ({ act: 'slow', keep, bad: true });
const trap = (vy) => ({ act: 'trap', vy, bad: true });
const carry = (speed, climb, length, more) => ({ act: 'carry', speed, climb, length, dx: 0, dy: -100, end: -60, ...more });
const drive = (start, max, length, seat, end = -520) => ({ act: 'drive', start, max, length, seat, end });
const fling = (hold, from, to, power, more) => ({ act: 'fling', hold, from, to, power, ...more });

export const KINDS = {
  // Soft things in the street.
  awning: street(14, 250, top(118, 168), bounce(600, 0.9)),
  fishstall: street(5, 250, top(118, 168), { ...bounce(600, 0.9), heal: true }),
  trampoline: street(5, 220, top(92, 62), bounce(960)),
  mattress: street(4, 210, top(88, 96), bounce(740, 0.84)),
  simit: street(5, 170, top(66, 132), bounce(500, 0.96)),
  tea: street(5, 160, top(62, 74), bounce(430, 0.97)),
  drum: street(4, 150, top(58, 92), bounce(800)),
  melons: street(4, 210, top(88, 96), bounce(560)),
  hay: street(4, 190, top(80, 84), bounce(360, 0.72)),
  carpets: street(4, 190, top(78, 104), bounce(660)),
  // Things that drive.
  bus: street(5, 600, top(158, 176), drive(230, 1150, 95, 176, -560)),
  scooter: street(4, 420, top(56, 84), drive(330, 1300, 75, 58)),
  skateboard: street(4, 300, top(48, 26), drive(0, 820, 100, 26, -430)),
  cart: street(4, 330, top(50, 92), drive(0, 900, 85, 92, -480)),
  tractor: street(3, 420, top(84, 118), drive(120, 620, 125, 118, -760)),
  // Things that throw, push or blow.
  hydrant: street(6, 110, body(44, 330), push(0, -880)),
  catapult: street(4, 260, body(56, 74), fling(26, 24, 66, 1280, { dx: -66, dy: -92 })),
  cannon: street(3, 230, body(62, 84), fling(40, 26, 58, 1580, { dx: 0, dy: -60, hide: true })),
  donkey: street(4, 180, body(50, 96), push(430, -620)),
  goat: street(4, 150, body(44, 82), push(120, -820)),
  fan: street(4, 170, body(70, 420), push(60, -760)),
  puddle: street(4, 200, body(70, 12), push(190, -120, 1)),
  banana: street(5, 90, body(36, 12), push(330, -230, 1)),
  manhole: street(4, 170, body(48, 16), { act: 'warp', hold: 38, distance: 1150 }),
  cactus: street(4, 100, body(34, 104), push(-60, -560, 0.84)),
  whirl: street(3, 200, body(60, 260), carry(330, -430, 80, { dy: 96, end: -520, boost: 260 })),
  pigeons: street(5, 220, body(84, 40), push(60, -430)),
  icecream: street(4, 260, body(70, 190), { act: 'swing', radius: 96, height: 232, turns: 2, power: 900 }),
  // Things in the street that stop the cat.
  dog: street(6, 140, body(58, 84), trap(-470)),
  bin: street(4, 110, body(40, 92), slow(0.5)),
  cement: street(4, 230, body(84, 8), slow(0.45)),
  // Things in the air.
  line: { ...air(14, 270, 430, { zone: 'wire', sag: 46 }, { act: 'wire', speed: 480, gain: 120, end: -400 }), room: [520, 900] },
  rainbow: { ...air(2, 300, 380, { zone: 'wire', sag: -190 }, { act: 'wire', speed: 640, gain: 210, end: -120 }), room: [760, 1000] },
  gull: air(9, 260, 620, near(88), carry(760, -90, 105, { end: -60, dy: -116 })),
  stork: air(3, 420, 760, near(96), carry(900, -60, 170, { end: -120, dy: -119 })),
  balloons: air(6, 260, 620, { zone: 'near', size: 84, reach: 100 }, carry(430, -170, 125, { dy: -212, end: -170 })),
  kite: air(5, 280, 660, near(84), carry(560, -230, 90, { dy: -192, dx: 40, end: -240 })),
  drone: air(4, 260, 560, near(80), carry(980, -20, 100, { dy: -117 })),
  plane: air(1.6, 520, 820, near(120), carry(1450, -30, 120, { dy: 114, end: -200 })),
  hotair: air(2.5, 340, 640, { zone: 'near', size: 96, reach: 120 }, carry(300, -200, 170, { dy: -158, end: -120, boost: 220 })),
  rocket: air(3, 240, 480, near(76), carry(820, -620, 60, { dy: 60, end: -640 })),
  umbrella: air(4, 380, 760, near(84), { act: 'glide', length: 210 }),
  cloud: { ...air(5, 420, 720, top(112, 34), bounce(620, 0.96)), room: 260 },
  hoop: air(6, 240, 620, near(90), push(360, -200, 1)),
  aunt: air(5, 300, 380, near(96), push(400, -520)),
  crane: air(2.5, 460, 560, near(90), { act: 'swing', radius: 130, height: 0, turns: 1.6, power: 1180 }),
  ufo: air(0.8, 420, 640, near(130), { ...carry(620, -330, 130, { dy: -170, end: -300, boost: 420 }), heal: true }),
  hook: air(5, 140, 460, near(60), trap(-160)),
  storm: { ...air(4, 420, 700, near(96), trap(-120)), room: 250 },
  bees: air(3.5, 200, 480, near(70), trap(-420)),
  crow: air(4, 260, 600, near(74), slow(0.62)),
};
export const NAMES = Object.keys(KINDS);
