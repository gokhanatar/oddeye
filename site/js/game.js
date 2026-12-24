import './frame.js'; // must stay first
import { dirOf, lang, numberTagOf, t, tagOf } from './i18n.js';
import { FEVER_CHAIN, METRE, PULL, START_Y, TICKS, cleanPull, createRun, goalOf, launch, metres, replay, step, strength } from './game/sim.js';
import { createScene } from './game/scene.js';
import { OUTFITS } from './game/outfits.js';
import { headOf, renderAlbum } from './game/album.js';
import { renderEnd } from './game/end-card.js';
import { firstMark, nextMark, shareOf } from './game/marks.js';
import { PER, placeOf } from './game/places.js';
import { postcard, renderCities } from './game/trip.js';
import { NAMES } from './game/kinds.js';
import { chances } from './game/luck.js';
import { choose, isOpen, join, keeps, load, record, save, watch } from './game/store.js';
import { play, rest, wake } from './game/sound.js';
import { canWin, loadPrize, prizeOn, prizeState, prizeThrow } from './game/prize.js';
import { listenPrize, renderPrize } from './game/prize-view.js';
import { listenCode, renderCode } from './game/code-view.js';

const $ = (id) => document.getElementById(id);
const make = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
const SNAP = 0.09;
const WEAK = 45;

let saved = load();
let run = createRun(0, saved.level);
let mode = 'aim'; // aim, wait, snap, fly, end
let pull = { back: 96, down: 34 };
let grip = null;
let clock = 0;
let left = 0;
let last = 0;
let happy = 0;
let sudden = true;
let slow = 0; // seconds of slow motion that are left
let dark = null;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let result = null;
let news = null; // what this throw adds to the saved game
let mark = firstMark(goalOf(run.level)); // the next flag in the street
let passedMark = null;
let cover = 0; // the part of the screen that the end card hides from below
let drawn = null; // what the prize server drew for this throw
const levelNow = () => (canWin() ? prizeState().level : saved.level);
const scene = createScene($('lake'));

function renderTexts() {
  document.documentElement.lang = tagOf(lang);
  document.documentElement.dir = dirOf(lang);
  document.title = t('game.metaTitle');
  document.querySelector('meta[name="description"]').content = t('game.metaDescription');
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  $('lake').setAttribute('aria-label', t('game.label'));
  $('back').setAttribute('aria-label', t('game.back'));
  $('sound').setAttribute('aria-label', t('game.sound'));
  $('close').setAttribute('aria-label', t('game.close'));
}

function renderNumbers() {
  const { back, down } = cleanPull(pull.back, pull.down);
  $('metres').textContent = run.flying ? t('game.metres', { n: metres(run) }) : grip ? `\u2066${Math.round(Math.atan2(down, back) * 180 / Math.PI)}°\u2069` : t('game.level', { n: levelNow() });
  $('goal').textContent = grip ? t('game.power', { n: Math.round(Math.hypot(back, down) / PULL * 100) }) : t(mark.best ? 'game.best' : 'game.goal', { n: mark.n });
  $('coins').textContent = (saved.coins + (mode === 'fly' ? run.coins : 0)).toLocaleString(numberTagOf(lang), { numberingSystem: 'latn' });
  $('sound').setAttribute('aria-pressed', String(saved.sound));
  $('way').style.setProperty('--way', String(grip ? Math.hypot(back, down) / PULL : run.flying ? shareOf(mark, metres(run)) : 0));
  $('way').classList.toggle('is-power', grip !== null);
  $('city').textContent = t(`game.cities.${placeOf(run.level).id}`);
}

function renderCloset() {
  $('found').textContent = t('game.found', { n: saved.found.length, all: NAMES.length });
  renderAlbum($('album'), saved.found);
  renderCities($('cities'), levelNow(), PER);
  const percent = new Intl.NumberFormat(numberTagOf(lang), { style: 'percent', maximumFractionDigits: 1, numberingSystem: 'latn' });
  $('chances').replaceChildren(...chances().map(({ coins, share }) => {
    const row = make('li');
    row.append(make('b', String(coins)), make('span', percent.format(share)));
    return row;
  }));
  $('outfits').replaceChildren(...OUTFITS.map(({ id, need }) => {
    const owned = isOpen(saved, { need });
    const button = make('button', '', { type: 'button' });
    button.append(headOf(id), make('b', t(`game.outfits.${id}`)), make('span', saved.outfit === id ? t('game.wearing') : owned ? t('game.wear') : t('game.locked', { n: need })));
    button.setAttribute('aria-pressed', String(saved.outfit === id));
    button.setAttribute('aria-disabled', String(!owned));
    button.addEventListener('click', () => {
      saved = save(choose(load(saved), id));
      renderCloset();
      $('outfits').children[OUTFITS.findIndex((o) => o.id === id)].firstChild.focus();
    });
    const item = make('li');
    item.append(button);
    return item;
  }));
}

function cheer(text) {
  const el = $('cheer');
  el.textContent = text;
  el.classList.remove('is-on');
  void el.offsetWidth;
  el.classList.add('is-on');
}

function reset() {
  run = createRun(0, levelNow());
  mark = firstMark(goalOf(run.level));
  passedMark = null;
  cover = 0;
  drawn = null;
  mode = 'aim';
  pull = { back: 96, down: 34 };
  sudden = true;
  slow = 0;
  result = null;
  news = null;
  $('end').hidden = true;
  document.body.classList.remove('is-busy');
  renderNumbers();
}

function letGo() {
  grip = null;
  const { back, down } = cleanPull(pull.back, pull.down);
  if (Math.hypot(back, down) < WEAK) { pull = { back: 96, down: 34 }; document.body.classList.remove('is-busy'); renderNumbers(); return; }
  if (canWin()) askServer(); else snap();
}

function snap() {
  mode = 'snap';
  clock = 0;
  play('launch');
}

/** The cat waits in the line until the server has drawn this throw. Without an answer the throw is only for fun. */
async function askServer() {
  mode = 'wait';
  try { drawn = await prizeThrow(cleanPull(pull.back, pull.down)); } catch (error) { cheer(t('game.prize.free')); renderPrize(error.message); }
  snap();
}

function takeOff() {
  // The street and the coins are drawn after the finger leaves the screen, so nobody can know them before the throw.
  const turn = { seed: drawn ? drawn.seed : crypto.getRandomValues(new Uint32Array(1))[0] | 0, level: drawn ? drawn.level : levelNow(), pull: drawn ? drawn.pull : { ...pull } };
  run = createRun(turn.seed, turn.level);
  launch(run, turn.pull);
  // The throw is saved now, not at the landing. So its coins stay when the player leaves during the flight.
  news = record(load(saved), replay(turn));
  save(news.state);
  mark = firstMark(goalOf(run.level));
  mode = 'fly';
  left = 0;
}

function land() {
  mode = 'end';
  result = news.result;
  saved = load(news.state);
  renderEnd($, { result, news, saved, level: run.level, kept: keeps(saved) });
  $('end').hidden = false;
  measure();
  $('live').textContent = `${$('end-metres').textContent}. ${$('end-line').textContent} ${$('end-won').textContent}. ${$('end-total').textContent}`;
  if (result.passed) play('passed');
  $('again').focus({ preventScroll: true });
  renderNumbers();
}

/** On a phone the card lies over the street, so the camera must lift the cat above it. */
function measure() {
  const box = $('end').getBoundingClientRect();
  cover = mode === 'end' && box.left < innerWidth * 0.3 ? box.height / innerHeight : 0;
}

function passMark() {
  passedMark = mark;
  mark = nextMark(metres(run), saved.best);
}

const BUZZ = { hit: 60, fever: 40, meet: 18, coin: 12 };
function react(event) {
  scene.react(event, run);
  play(event.type, event);
  if (saved.sound && BUZZ[event.type]) navigator.vibrate?.(BUZZ[event.type]);
  if (['coin', 'meet'].includes(event.type)) happy = 0.7;
  if (event.type === 'coin') cheer('\u2066+1\u2069');
  if (event.type === 'chain' && event.count > 1) cheer(`\u2066${event.count}/${FEVER_CHAIN}\u2069`);
  if (['hit', 'fever', 'goal', 'smash'].includes(event.type) && !calm) slow = 0.32;
  if (event.type === 'fever') cheer(t('game.fever'));
  if (event.type === 'goal') { cheer(t('game.metres', { n: mark.n })); passMark(); }
}

function pullView() {
  const { back, down } = cleanPull(pull.back, pull.down);
  const ease = mode === 'snap' ? 1 - (clock / SNAP) ** 2 : 1;
  const force = strength(run.level) / PULL;
  return { x: -back * ease, y: START_Y + down * ease, y0: START_Y, vx: back * force, vy: -down * force, strong: grip !== null && Math.hypot(back, down) >= WEAK };
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  happy = Math.max(0, happy - dt);
  if (mode === 'snap' && (clock += dt) >= SNAP) takeOff();
  if (mode === 'fly') {
    // When nothing more will happen, the last metres go by faster.
    slow = Math.max(0, slow - dt);
    left += dt * TICKS * (slow > 0 ? 0.3 : 1) * (!run.ride && run.tick > run.quiet + 60 ? 1.7 : 1);
    while (left >= 1 && !run.over) { left -= 1; step(run).forEach(react); }
    if (run.passed && metres(run) >= mark.n) { cheer(mark.best ? t('game.newBest') : t('game.metres', { n: mark.n })); passMark(); }
    if (run.over) land(); else renderNumbers();
  }
  const sitting = mode === 'aim' || mode === 'wait' || mode === 'snap';
  // Between two ticks the cat is drawn where it will be, so that fast screens stay smooth.
  const part = mode === 'fly' && !run.over ? left / TICKS : 0;
  const act = run.ride?.kind.act;
  const ahead = part * (!act || act === 'carry' || act === 'wire' ? run.vx : act === 'drive' ? run.ride.speed : 0);
  const shown = part ? { ...run, ahead: act === 'wire' ? 0 : ahead, x: run.x + ahead, y: run.y + (act ? 0 : run.vy * part) } : run;
  const pose = { outfit: saved.outfit, blue: run.eyes > 1, amber: run.eyes > 0, wide: run.fever > 0 || grip !== null, happy: happy > 0 || run.fever > 0 || result?.passed, blink: now % 4200 < 130 };
  const light = scene.draw(shown, pose, slow > 0 ? dt * 0.4 : dt, { sudden, pull: sitting ? pullView() : null, flags: [passedMark, mark].filter(Boolean).map(({ n }) => [n * METRE, t('game.metres', { n })]), cover, city: placeOf(run.level), close: slow > 0 });
  if (dark !== light.stars > 0.3) { dark = light.stars > 0.3; document.body.classList.toggle('is-dark', dark); }
  sudden = false;
}

function listen() {
  const lake = $('lake');
  lake.addEventListener('pointerdown', (event) => {
    if (saved.sound) wake();
    if (mode !== 'aim' || grip) return;
    grip = { id: event.pointerId, x: event.clientX, y: event.clientY };
    lake.setPointerCapture(event.pointerId);
    pull = { back: 12, down: 0 };
    renderNumbers();
    document.body.classList.add('is-busy');
  });
  lake.addEventListener('pointermove', (event) => {
    if (grip?.id !== event.pointerId) return;
    const size = scene.unit() * 1.15;
    pull = cleanPull((grip.x - event.clientX) * size, (event.clientY - grip.y) * size);
    renderNumbers();
  });
  lake.addEventListener('pointerup', (event) => { if (grip?.id === event.pointerId) letGo(); });
  lake.addEventListener('pointercancel', () => { if (grip) { pull = { back: 12, down: 0 }; letGo(); } });
  lake.addEventListener('contextmenu', (event) => event.preventDefault());
  lake.addEventListener('keydown', (event) => {
    const change = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowDown: [0, 8], ArrowUp: [0, -8] }[event.key];
    if (mode !== 'aim' || (!change && event.key !== ' ' && event.key !== 'Enter')) return;
    event.preventDefault();
    if (saved.sound) wake();
    document.body.classList.add('is-busy');
    if (change) { grip = grip ?? { id: null }; pull = cleanPull(pull.back + change[0], pull.down + change[1]); renderNumbers(); } else letGo();
  });
  $('again').addEventListener('click', () => { reset(); lake.focus({ preventScroll: true }); });
  $('sound').addEventListener('click', () => { const sound = !saved.sound; save({ ...load(saved), sound }); saved = { ...saved, sound }; if (saved.sound) wake(); else rest(); renderNumbers(); });
  const open = () => { saved = mode === 'fly' ? saved : load(saved); renderCloset(); renderPrize(); renderCode(load(saved)); $('closet').showModal(); };
  $('open').addEventListener('click', open);
  $('end-code').addEventListener('click', () => { open(); $('code-title').scrollIntoView(); $('copy-code').focus({ preventScroll: true }); });
  listenCode(useCode);
  $('close').addEventListener('click', () => $('closet').close());
  $('closet').addEventListener('click', (event) => { if (event.target === $('closet')) $('closet').close(); });
  $('share').addEventListener('click', share);
  addEventListener('resize', () => { scene.resize(); measure(); sudden = mode !== 'fly'; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) rest(); else if (saved.sound) wake(); });
}

/** Brings back the game from a recovery code. */
function useCode({ state, key }) {
  saved = save(join(load(saved), state));
  const show = () => { renderCloset(); renderPrize(); if (mode === 'aim' && !grip) reset(); else renderNumbers(); };
  if (key && prizeOn) loadPrize().then(show, (error) => renderPrize(error.message));
  show();
  return saved;
}

async function share() {
  const text = t('game.shareText', { m: result.metres, n: result.coins });
  const url = `${location.origin}${location.pathname}`;
  try {
    const picture = navigator.canShare ? await postcard($('lake'), placeOf(run.level), result.metres).catch(() => null) : null;
    if (picture && navigator.canShare({ files: [picture] })) return await navigator.share({ files: [picture], text: `${text} ${url}` });
    if (navigator.share) return await navigator.share({ text, url });
    await navigator.clipboard.writeText(`${text} ${url}`);
    $('share-tip').textContent = t('result.copied');
  } catch (error) {
    if (error.name !== 'AbortError') $('share-tip').textContent = t('game.shareFailed');
  }
}

renderTexts();
renderNumbers();
listen();
watch(() => { if (mode === 'aim' && !grip) { saved = load(saved); reset(); } });
if (prizeOn) {
  const refresh = () => { if (mode === 'aim' && !grip) reset(); };
  listenPrize(refresh);
  loadPrize().then(refresh, (error) => renderPrize(error.message));
}
requestAnimationFrame(frame);
