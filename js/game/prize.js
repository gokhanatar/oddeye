// The way to the prize server. It is off while PRIZE in token.js is null: then the game asks nobody for anything.
import { PRIZE } from '../token.js';

const KEY = 'oddeye-prize';
const WAIT = 6000;
export const prizeOn = PRIZE !== null;
let key = null;
try { key = localStorage.getItem(KEY); } catch { /* play without a prize */ }
let state = null; // what the server says: coins, level, left, days, need
export const prizeState = () => state;
export const prizeKey = () => (/^[0-9a-f]{64}$/.test(key ?? '') ? key : null);
/** Takes the player from a recovery code. The server counts the coins, so they are all there again. */
export function usePrizeKey(next) {
  if (next === key) return;
  key = next;
  state = null;
  try { localStorage.setItem(KEY, key); } catch { /* works until the page closes */ }
}
export const canWin = () => state !== null && state.checked && state.left > 0;

async function ask(path, body) {
  let answer;
  let data;
  try {
    answer = await fetch(`${PRIZE.api}/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: key ?? undefined, ...body }), credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(WAIT) });
    data = await answer.json();
  } catch { throw new Error('server'); }
  if (!answer.ok) throw new Error(typeof data?.error === 'string' ? data.error : 'server');
  return data;
}
const keep = (data) => { state = { coins: data.coins, level: data.level_after ?? data.level, left: data.left, checked: data.checked, days: data.days, need: data.need }; return data; };

let script = null;
/** Cloudflare Turnstile tells the server that a person is here. It loads only after the player presses the button. */
function humanToken(box) {
  script = script ?? new Promise((resolve, reject) => {
    const el = document.createElement('script');
    const url = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    // The page blocks script addresses from text. This rule lets exactly this one address through.
    const rule = globalThis.trustedTypes?.createPolicy('turnstile', { createScriptURL: (text) => { if (text !== url) throw new Error('address'); return text; } });
    el.src = rule ? rule.createScriptURL(url) : url;
    el.onload = resolve; el.onerror = () => { script = null; reject(new Error('human')); };
    document.head.append(el);
  });
  return script.then(() => new Promise((resolve, reject) => {
    box.replaceChildren();
    globalThis.turnstile.render(box, { sitekey: PRIZE.sitekey, action: 'play', callback: resolve, 'error-callback': () => { reject(new Error('human')); return true; } });
  })).finally(() => setTimeout(() => box.replaceChildren(), 900));
}

export async function startPrize(box) {
  const human = await humanToken(box);
  let data;
  try { data = await ask('start', { human }); } catch (error) {
    if (error.message === 'start') { key = null; try { localStorage.removeItem(KEY); } catch { /* nothing to forget */ } }
    throw error;
  }
  if (data.key) { key = data.key; try { localStorage.setItem(KEY, key); } catch { /* works until the page closes */ } }
  return keep(data);
}
/** Asks what the server knows about this browser. A new browser has nothing to ask. */
export async function loadPrize() {
  if (prizeOn && key) keep(await ask('me', {}));
}
export const prizeThrow = async ({ back, down }) => keep(await ask('throw', { back, down }));
export async function claimPrize(address) {
  const done = await ask('claim', { address });
  state = { ...state, coins: 0 };
  return done;
}
