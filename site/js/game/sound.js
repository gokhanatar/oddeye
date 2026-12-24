// Every sound is made here, so the page loads no sound files.
const NOTES = [0, 2, 4, 7, 9];
let audio = null;
let out = null;

/** Browsers allow sound only after a touch. Call this from one. */
export function wake() {
  const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Audio) return;
  if (!audio) {
    audio = new Audio();
    out = audio.createGain();
    out.gain.value = 0.22;
    out.connect(audio.destination);
  }
  if (audio.state === 'suspended') audio.resume().catch(() => { /* the game works without sound */ });
}
export const rest = () => { audio?.suspend().catch(() => {}); };

function tone(from, to, length, { type = 'sine', loud = 0.5, wait = 0 } = {}) {
  const at = audio.currentTime + wait;
  const wave = audio.createOscillator();
  const gain = audio.createGain();
  wave.type = type;
  wave.frequency.setValueAtTime(from, at);
  wave.frequency.exponentialRampToValueAtTime(to, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(loud, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  wave.connect(gain).connect(out);
  wave.start(at);
  wave.stop(at + length + 0.02);
}
function noise(length, pitch, loud) {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass'; filter.frequency.value = pitch; filter.Q.value = 0.7;
  gain.gain.value = loud;
  source.connect(filter).connect(gain).connect(out);
  source.start();
}
const note = (n) => 523 * 2 ** ((Math.floor(n / 5) * 12 + NOTES[n % 5]) / 12);

const chord = (notes, gap, length = 0.24) => notes.forEach((n, i) => tone(note(n), note(n), length, { type: 'triangle', wait: i * gap }));
const squawk = (from, to) => [0, 0.2].forEach((wait) => tone(from, to, 0.16, { type: 'sawtooth', loud: 0.12, wait }));
const horn = (pitch) => [0, 0.17].forEach((wait) => tone(pitch, pitch, 0.13, { type: 'square', loud: 0.14, wait }));
// A sound for the act, and a sound of its own for some things.
const ACTS = {
  bounce: () => { tone(170, 560, 0.22, { type: 'triangle', loud: 0.8 }); noise(0.12, 500, 0.6); },
  push: () => { tone(200, 700, 0.2, { type: 'triangle', loud: 0.7 }); noise(0.12, 900, 0.6); },
  slow: () => { tone(260, 90, 0.3, { type: 'triangle', loud: 0.6 }); noise(0.2, 240, 1); },
  carry: () => tone(300, 760, 0.5, { type: 'triangle' }),
  drive: () => horn(392),
  fling: () => { for (let i = 0; i < 4; i++) tone(180 + i * 40, 190 + i * 40, 0.05, { type: 'square', loud: 0.16, wait: i * 0.09 }); },
  swing: () => tone(320, 640, 0.6, { type: 'triangle', loud: 0.4 }),
  wire: () => { tone(420, 1500, 0.7, { type: 'sawtooth', loud: 0.1 }); noise(0.7, 3200, 0.35); },
  warp: () => tone(700, 110, 0.5, { loud: 0.6 }),
  glide: () => { noise(0.25, 700, 0.8); tone(500, 700, 0.3, { type: 'triangle', loud: 0.4 }); },
};
const OWN = {
  gull: () => squawk(1300, 900), crow: () => squawk(620, 420), stork: () => { for (let i = 0; i < 6; i++) tone(1500, 1300, 0.03, { type: 'square', loud: 0.16, wait: i * 0.06 }); },
  hydrant: () => { noise(0.7, 1800, 1); tone(260, 900, 0.4, { loud: 0.3 }); }, puddle: () => noise(0.3, 1500, 1), fan: () => noise(0.8, 900, 0.8), whirl: () => noise(1.1, 420, 1.2),
  drum: () => { tone(120, 60, 0.3, { loud: 1 }); noise(0.1, 200, 1); }, goat: () => { for (let i = 0; i < 5; i++) tone(470 - i * 12, 430 - i * 12, 0.07, { type: 'sawtooth', loud: 0.14, wait: i * 0.075 }); },
  donkey: () => { tone(620, 660, 0.2, { type: 'sawtooth', loud: 0.14 }); tone(300, 260, 0.3, { type: 'sawtooth', loud: 0.16, wait: 0.22 }); }, scooter: () => horn(660), tractor: () => horn(220),
  rocket: () => { noise(0.9, 2200, 0.9); tone(300, 1700, 0.9, { loud: 0.2 }); }, ufo: () => [0, 0.15, 0.3, 0.45].forEach((wait) => tone(500, 1100, 0.14, { loud: 0.35, wait })), rainbow: () => chord([0, 1, 2, 3, 4, 5, 6], 0.08, 0.3), hoop: () => chord([4, 7], 0.05, 0.4),
};
const bang = () => { noise(0.5, 160, 2); tone(130, 40, 0.4, { loud: 0.9 }); };
const pops = () => [0, 0.06, 0.12].forEach((wait) => tone(900, 200, 0.05, { type: 'square', loud: 0.3, wait }));
const LEAVE = { balloons: pops, cannon: bang, rocket: () => { bang(); chord([5, 7, 9], 0.05, 0.3); }, catapult: () => tone(140, 620, 0.28, { type: 'triangle', loud: 0.7 }), manhole: () => tone(110, 800, 0.3, { loud: 0.6 }) };
const TRAPS = { dog: () => [0, 0.2].forEach((wait) => tone(260, 110, 0.14, { type: 'sawtooth', loud: 0.45, wait })), bees: () => tone(210, 190, 0.6, { type: 'sawtooth', loud: 0.25 }), storm: bang, hook: () => tone(300, 80, 0.4, { type: 'sawtooth', loud: 0.35 }) };
const SOUNDS = {
  coin: () => { chord([5, 9], 0.07, 0.3); tone(note(9) * 2, note(9) * 2, 0.2, { loud: 0.14, wait: 0.07 }); },
  launch: () => { tone(140, 620, 0.28, { type: 'triangle', loud: 0.7 }); noise(0.3, 900, 0.5); },
  ground: () => { noise(0.14, 260, 1.1); tone(150, 80, 0.12, { loud: 0.5 }); },
  meet: (e) => (OWN[e.kind] ?? ACTS[e.act])?.(),
  rideEnd: (e) => LEAVE[e.kind]?.(),
  chain: (e) => tone(note(e.count), note(e.count), 0.14, { loud: 0.3, wait: 0.08 }),
  fever: () => chord([0, 1, 2, 3, 4, 5], 0.055, 0.3),
  smash: () => { noise(0.25, 500, 1); tone(500, 900, 0.16, { type: 'square', loud: 0.14 }); },
  hit: (e) => { TRAPS[e.kind]?.(); noise(0.2, 300, 1); },
  goal: () => chord([2, 4, 7], 0.07, 0.3),
  passed: () => chord([0, 2, 4, 5], 0.11, 0.35),
};
export function play(name, event = {}) {
  if (audio?.state === 'running') SOUNDS[name]?.(event);
}
