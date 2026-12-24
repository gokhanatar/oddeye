// The part of the album window where a player copies the recovery code or uses one.
import { lang, numberTagOf, t } from '../i18n.js';
import { readCode, writeCode } from './code.js';
import { prizeKey, usePrizeKey } from './prize.js';

const $ = (id) => document.getElementById(id);
let warned = null; // the code that the player must confirm, because it replaces another prize player

function say(name, bad = false, values = {}) {
  $('code-note').textContent = name ? t(`game.code.${name}`, values) : '';
  $('code-note').classList.toggle('is-bad', bad);
  if (bad) $('code-in').setAttribute('aria-invalid', 'true'); else $('code-in').removeAttribute('aria-invalid');
  if (name) $('code-note').scrollIntoView({ block: 'nearest' });
}

export function renderCode(state) {
  $('code').textContent = writeCode(state, prizeKey());
  $('code-in').value = '';
  $('code-tip').textContent = '';
  warned = null;
  say('');
}

async function copy() {
  $('code-tip').textContent = '';
  try {
    await navigator.clipboard.writeText($('code').textContent);
    $('code-tip').textContent = t('game.code.copied');
  } catch { getSelection().selectAllChildren($('code')); } // the player can copy the marked text
}

/** `use` puts the game from the code into the saved game and returns the new state. */
export function listenCode(use) {
  $('copy-code').addEventListener('click', copy);
  $('code-in').addEventListener('input', () => { warned = null; say(''); });
  $('restore').addEventListener('submit', (event) => {
    event.preventDefault();
    const text = $('code-in').value;
    const code = readCode(text);
    if (!code) { say('wrong', true); $('code-in').focus(); return; }
    const mine = prizeKey();
    if (code.key && mine && code.key !== mine && warned !== text) { warned = text; say('swap', true); return; }
    if (code.key) usePrizeKey(code.key);
    const state = use(code);
    renderCode(state);
    say('done', false, { n: state.coins.toLocaleString(numberTagOf(lang), { numberingSystem: 'latn' }) });
  });
}
