// The "Check us" section: what we say, how to test it, and who holds the keys of known coins.
import { t, texts } from './i18n.js';
import { TOKEN_ADDRESS } from './token.js';

// Read from the contracts on 2026-12-23: print, stop, block, change.
// ODDEYE: Clanker v5 coin. USDC: Base. USDT and LINK: Ethereum.
export const KEYS = {
  ODDEYE: [false, false, false, false],
  LINK: [false, false, false, false],
  USDC: [true, true, true, true],
  USDT: [true, true, true, true],
};
const make = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);

function keyTable() {
  const names = Object.keys(KEYS);
  const head = make('tr');
  head.append(make('td'), ...names.map((name) => make('th', name, { scope: 'col' })));
  if (!TOKEN_ADDRESS) head.children[1].append(make('small', t('trust.soon')));
  const rows = texts.trust.questions.map((question, i) => {
    const row = make('tr');
    row.append(make('th', question, { scope: 'row' }), ...names.map((name) => make('td', t(KEYS[name][i] ? 'trust.yes' : 'trust.no'), { className: KEYS[name][i] ? 'is-yes' : 'is-no' })));
    return row;
  });
  const top = make('thead'); const body = make('tbody');
  top.append(head); body.append(...rows);
  return [top, body];
}

export function renderTrust($) {
  $('trust-proofs').replaceChildren(...texts.trust.proofs.map(([claim, test]) => {
    const item = make('li');
    item.append(make('strong', claim), make('p', test));
    return item;
  }));
  $('trust-can').replaceChildren(...texts.trust.can.map((text) => make('li', text)));
  $('trust-cannot').replaceChildren(...texts.trust.cannot.map((text) => make('li', text)));
  $('trust-table').replaceChildren(...keyTable());
}
