// The card after a throw: how far, what is new, and how far away the next outfit is.
import { lang, numberTagOf, t } from '../i18n.js';
import { headOf, pictureOf } from './album.js';
import { OUTFITS } from './outfits.js';
import { arrives, placeOf } from './places.js';
import { goalOf } from './sim.js';
import { isOpen } from './store.js';

const make = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
const outfitName = (id) => t(`game.outfits.${id}`);

function outfitRow(opened, saved) {
  if (opened.length) return [headOf(opened.at(-1)), make('p', t('game.opened', { name: opened.map(outfitName).join(', ') }))];
  const next = OUTFITS.find((outfit) => !isOpen(saved, outfit));
  if (!next) return [];
  const text = make('p', outfitName(next.id));
  const bar = make('i', '', { className: 'way' });
  bar.style.setProperty('--way', String(Math.min(1, saved.found.length / next.need)));
  text.append(make('span', `${t('game.locked', { n: next.need })} \u2066(${saved.found.length}/${next.need})\u2069`), bar);
  return [headOf(next.id), text];
}

/** The coins of this throw, all coins, and whether the browser keeps them. */
function renderPurse($, { won, saved, kept }) {
  $('end-purse').classList.toggle('is-won', won > 0);
  $('end-won').textContent = won > 0 ? `\u2066+${won}\u2069` : t('game.none');
  $('end-total').textContent = t('game.total', { n: saved.coins.toLocaleString(numberTagOf(lang), { numberingSystem: 'latn' }) });
  $('end-kept').textContent = t(kept ? 'game.kept' : 'game.lost');
}

/** `news` is what store.record() found out about this throw. `saved` is the state after it. */
export function renderEnd($, { result, news, saved, level, kept }) {
  const next = placeOf(level + 1).id;
  const chips = [
    result.passed && arrives(level + 1) && [t('game.newCity', { name: t(`game.cities.${next}`) }), 'is-prize'],
    [news.newBest ? t('game.newBest') : t('game.best', { n: saved.best }), ''],
  ].filter(Boolean);
  $('end-metres').textContent = t('game.metres', { n: result.metres });
  $('end-line').textContent = result.passed ? t('game.passed', { n: level + 1 }) : t('game.short', { n: goalOf(level) - result.metres });
  renderPurse($, { won: result.coins, saved, kept });
  $('end-news').replaceChildren(...chips.map(([text, className]) => make('li', text, { className })));
  $('end-album').hidden = news.fresh.length === 0;
  $('end-fresh').textContent = t('game.fresh', { n: news.fresh.length });
  $('end-finds').replaceChildren(...news.fresh.slice(0, 6).map((name) => { const item = make('li'); item.append(pictureOf(name, 96)); return item; }));
  const row = outfitRow(news.opened, saved);
  $('end-outfit').hidden = row.length === 0;
  $('end-outfit').classList.toggle('is-new', news.opened.length > 0);
  $('end-outfit').replaceChildren(...row);
  $('end-trap').hidden = result.cause === 'rest';
  if (result.cause !== 'rest') $('end-why').textContent = t(`game.${result.cause}`);
  $('end-tip').hidden = result.cause !== 'hook';
  $('again').textContent = t(result.passed ? 'game.next' : 'game.again');
  $('share-tip').textContent = '';
}
