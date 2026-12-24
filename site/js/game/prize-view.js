// The prize part of the album window. It stays hidden while the prize is closed.
import { lang, numberTagOf, t } from '../i18n.js';
import { claimPrize, prizeOn, prizeState, startPrize } from './prize.js';

const $ = (id) => document.getElementById(id);
const REASONS = { human: 'human', network: 'network', week: 'week', address: 'wrong', early: 'early', busy: 'busy' };
const FIRST = { daily: 20, coins: 300, level: 10, days: 14, rate: 10 }; // shown before the server has answered
const number = (n) => n.toLocaleString(numberTagOf(lang), { numberingSystem: 'latn' });

export function renderPrize(reason = '') {
  $('prize').hidden = !prizeOn;
  if (!prizeOn) return;
  document.querySelector('[data-t="game.note"]').hidden = true; // "no value today" is true only while the prize is closed
  const state = prizeState();
  const need = state?.need ?? FIRST;
  $('prize-body').textContent = `${t('game.prize.body', { n: need.daily })} ${t('game.prize.need', { coins: need.coins, level: need.level, days: need.days, rate: need.rate })}`;
  $('prize-state').replaceChildren(...(state ? [t('game.prize.coins', { n: number(state.coins), need: number(need.coins) }), t('game.prize.left', { n: state.left })] : []).map((text) => Object.assign(document.createElement('li'), { textContent: text })));
  $('join').hidden = state?.checked === true;
  $('claim').hidden = !(state?.checked && state.coins >= need.coins && state.level >= need.level && state.days >= need.days);
  if (reason) $('prize-note').textContent = t(`game.prize.${REASONS[reason] ?? 'server'}`);
}

export function listenPrize(changed) {
  const run = async (button, work) => {
    button.disabled = true;
    $('prize-note').textContent = '';
    try { await work(); renderPrize(); changed(); } catch (error) { renderPrize(error.message); } finally { button.disabled = false; }
  };
  $('join').addEventListener('click', () => run($('join'), () => startPrize($('human'))));
  $('claim').addEventListener('submit', (event) => {
    event.preventDefault();
    run(event.submitter ?? $('claim').lastElementChild, async () => {
      const { ref } = await claimPrize($('address').value);
      $('prize-note').textContent = t('game.prize.claimed', { ref: ref.slice(0, 8) });
    });
  });
}
