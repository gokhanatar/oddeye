import './frame.js'; // must stay first
import { CHAINS } from './config.js';
import { isAddress } from './decode.js';
import { LANGS, dirOf, lang, paperOf, saveLang, t, tagOf, texts } from './i18n.js';
import { scan } from './scan.js';
import { COINS, findWays, kyberLink, payLink } from './pay.js';
import { renderQuiz } from './quiz.js';
import { renderTrust } from './trust.js';
import { verdict } from './verdict.js';
import { readQuery, shareUrl } from './share.js';
import { EXAMPLE, TOKEN_ADDRESS, X_ACCOUNT, buyLinks, trackLinks } from './token.js';

const $ = (id) => document.getElementById(id);
const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
const face = document.querySelector('.face');
let busy = false;

function question([title, answer]) {
  const item = document.createElement('details');
  item.append(make('summary', title), make('p', answer));
  return item;
}

function renderLanguage() {
  document.documentElement.lang = tagOf(lang);
  document.documentElement.dir = dirOf(lang);
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]').content = t('meta.description');
  $('nav-paper').href = paperOf(lang);
  $('lang').setAttribute('aria-label', t('nav.language'));
  $('lang').replaceChildren(...Object.entries(LANGS).map(([value, name]) => Object.assign(make('option', name), { value, lang: tagOf(value) })));
  $('lang').value = lang;
  $('lang').addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('lang', $('lang').value);
    url.hash = '';
    saveLang($('lang').value);
    location.assign(url);
  });
}

function renderTexts() {
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
  $('chain').replaceChildren(...Object.keys(CHAINS).map((key) => Object.assign(make('option', t(`chains.${key}`)), { value: key })));
  $('token-status').textContent = TOKEN_ADDRESS ? t('token.live', { address: TOKEN_ADDRESS }) : t('token.status');
  $('token-rows').replaceChildren(...Object.values(texts.token.rows).map(([term, text]) => {
    const row = document.createElement('div');
    row.append(make('dt', term), make('dd', text));
    return row;
  }));
  for (const side of ['good', 'risk']) $(`eyes-${side}`).replaceChildren(...texts.eyes[side].map((text) => make('li', text)));
  $('token-why').replaceChildren(...texts.token.why.map((text) => make('p', text)));
  $('buy-steps').replaceChildren(...texts.buy.steps.map(([title, text]) => {
    const step = document.createElement('li');
    step.append(make('h3', title), make('p', text));
    return step;
  }));
  renderQuiz($);
  renderTrust($);
  $('quantum-points').replaceChildren(...texts.quantum.points.map(([title, text]) => {
    const point = document.createElement('section');
    point.append(make('h3', title), make('p', text));
    return point;
  }));
  $('plan-steps').replaceChildren(...texts.plan.steps.map(planStep));
  $('plan-risks').replaceChildren(...texts.plan.risks.map((text) => make('li', text)));
  $('faq-items').replaceChildren(...(TOKEN_ADDRESS ? [texts.faq.live, ...texts.faq.items.slice(1)] : texts.faq.items).map(question));
  $('pay-help').replaceChildren(...texts.pay.help.map(question));
  $('price-body').replaceChildren(...texts.growth.body.map((text) => make('p', text)));
}

// The launch finishes the first two steps. An open eye marks finished and current work, a closed eye marks later work.
function planStep(text, index) {
  const current = TOKEN_ADDRESS ? 2 : 0;
  const state = ['now', 'next'][index - current] ?? (index < current ? 'done' : 'later');
  const step = make('li', '');
  step.className = `is-${state}`;
  const eye = document.querySelector('#plan-eye').content.cloneNode(true);
  step.append(eye, make('strong', t(`plan.state.${state}`)), make('p', text));
  return step;
}

function renderBuy(address) {
  $('buy-status').textContent = address ? t('buy.live', { address }) : t('buy.notYet');
  $('buy-follow').hidden = Boolean(address);
  if (address) $('nav-buy').textContent = t('nav.buyNow');
  $('nav-buy').classList.toggle('is-live', Boolean(address));
  $('buy-now').hidden = !address;
  $('buy-help').hidden = !address;
  $('token-tools').hidden = !address;
  $('pay-with').replaceChildren(...Object.entries(texts.pay.coins).map(([value, name]) => Object.assign(make('option', name), { value })));
  $('pay-with').addEventListener('change', () => showWays(address));
  showWays(address);
  $('track').hidden = !address;
  $('track').append(...trackLinks(address).map(([key, href]) => link(t(`buy.${key}`), href)));
}

const link = (text, href) => Object.assign(make('a', text), { href, target: '_blank', rel: 'noopener noreferrer' });
const direct = (address) => [...buyLinks(address), ['kyberswap', kyberLink(address)]].map(([key, href]) => link(t(`buy.${key}`), href));
let search = new AbortController();

// Shows the ways to pay with the chosen coin. The links work before the check ends, so a slow service stops no one.
async function showWays(address) {
  search.abort();
  if (!address) return;
  const key = $('pay-with').value;
  const onBase = ['ethBase', 'usdcBase'].includes(key);
  const show = (status, ways) => {
    $('pay-status').textContent = t(`pay.${status}`);
    $('buy-links').replaceChildren(...(onBase ? direct(address) : []), ...ways.map(({ service }) => link(t(`pay.${service}`), payLink(service, COINS[key], address))));
  };
  if (key === 'none') {
    $('pay-status').textContent = t('pay.none');
    $('buy-links').replaceChildren(link(t('pay.moonpay'), 'https://www.moonpay.com/buy'));
    return;
  }
  if (onBase) { show('direct', [{ service: 'jumper' }]); return; }
  const { signal } = search = new AbortController();
  show('checking', [{ service: 'jumper' }, { service: 'relay' }]);
  const ways = await findWays(key, address, signal);
  if (signal.aborted) return;
  show({ true: 'works', null: 'unknown', false: 'noOffer' }[ways[0].offer], ways);
}

const tipTimers = {};
async function copy(text, tip, group) {
  clearTimeout(tipTimers[tip]);
  $(tip).textContent = '';
  let message = `${group}.copied`;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    message = `${group}.copyFailed`;
  }
  $(tip).textContent = t(message);
  tipTimers[tip] = setTimeout(() => { $(tip).textContent = ''; }, 4000);
}

function showError(code) {
  const known = code in texts.errors ? code : 'unexpected';
  const wrongField = known === 'badAddress';
  $('error').textContent = t(`errors.${known}`);
  $('error').hidden = false;
  $('address').setAttribute('aria-invalid', String(wrongField));
  if (wrongField) {
    $('address').setAttribute('aria-describedby', 'error');
    $('address').focus();
  } else {
    $('status').textContent = t(`errors.${known}`);
  }
}

function clearError() {
  $('error').hidden = true;
  $('address').setAttribute('aria-invalid', 'false');
  $('address').removeAttribute('aria-describedby');
}

function setBusy(next) {
  busy = next;
  face.classList.toggle('is-busy', next);
  $('submit').setAttribute('aria-disabled', String(next));
  $('submit').textContent = t(next ? 'hero.busy' : 'hero.submit');
  if (next) $('status').textContent = t('hero.busy');
}

// A full address is hard to read in a sentence, so the note shows a short link to it.
function note(text, explorer) {
  const [address] = text.match(/0x[0-9a-fA-F]{40}/) ?? [];
  if (!address) return make('li', text);
  const [before, after] = text.split(address);
  const short = link(`${address.slice(0, 6)}…${address.slice(-4)}`, `${new URL(explorer).origin}/address/${address}`);
  short.dir = 'ltr';
  const item = make('li', before);
  item.append(short, after);
  return item;
}

const fill = (id, notes, empty, explorer) => $(id).replaceChildren(
  ...(notes.length ? notes.map((n) => note(t(`notes.${n.id}`, n.values), explorer)) : [make('li', empty)]),
);

// More findings on a side open that pupil wider, up to 2.6 times.
const openEye = (side, count) => document.querySelector(`.eye-${side}`).style.setProperty('--open', String(Math.min(0.6 + count * 0.25, 2.6)));

function showResult(r) {
  $('result-name').textContent = r.name ? `${r.name}${r.symbol ? ` (${r.symbol})` : ''}` : t('result.unnamed');
  const { id, ways } = verdict(r);
  const list = new Intl.ListFormat(tagOf(lang), { type: 'disjunction' }).format(ways.map((way) => t(`result.ways.${way}`)));
  $('result-verdict').textContent = t(`result.verdict.${id}`, { ways: list });
  $('result-verdict').dataset.verdict = id;
  $('result-where').textContent = t('result.where', { chain: t(`chains.${r.chain}`), address: r.address });
  $('result-supply').textContent = r.burned === null ? t('result.supplyOnly', { supply: r.supply }) : t('result.supply', { supply: r.supply, burned: r.burned });
  $('result-link').href = r.explorer;
  fill('good', r.good, t('result.noGood'), r.explorer);
  fill('risks', r.risks, t('result.noRisks'), r.explorer);
  fill('unknown', r.unknown, '', r.explorer);
  document.querySelector('.side-unknown').hidden = !r.unknown.length;
  openEye('good', r.good.length);
  openEye('risk', r.risks.length);
  $('result').hidden = false;
  $('status').textContent = t('result.done', { good: r.good.length, risks: r.risks.length, unknown: r.unknown.length });
  $('result-name').focus({ preventScroll: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // A result that is tall, or above the screen, has to open at its first line: the answer is there.
  const box = $('result').getBoundingClientRect();
  const block = box.top < 0 || box.height > innerHeight ? 'start' : 'nearest';
  $('result').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block });
}

async function run() {
  if (busy) return;
  clearError();
  const address = $('address').value.trim();
  if (!isAddress(address)) return showError('badAddress');
  const chain = $('chain').value;
  $('result').hidden = true;
  setBusy(true);
  try {
    const result = await scan(chain, address);
    history.replaceState(null, '', shareUrl(location.href, chain, address));
    showResult(result);
  } catch (error) {
    if (!error.code) console.error(error);
    showError(error.code);
  } finally {
    setBusy(false);
  }
}

function check(chain, address) {
  $('chain').value = chain;
  $('address').value = address;
  run();
}

function followPointer() {
  if (!matchMedia('(hover: hover)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const drawings = document.querySelectorAll('.cat, .big-eye, .peek');
  addEventListener('pointermove', (event) => {
    const boxes = [...drawings].map((el) => el.getBoundingClientRect());
    drawings.forEach((el, i) => {
      const box = boxes[i];
      const x = Math.max(-1, Math.min(1, (event.clientX - box.left - box.width / 2) / (innerWidth / 2)));
      const y = Math.max(-1, Math.min(1, (event.clientY - box.top - box.height * 0.6) / (innerHeight / 2)));
      el.style.setProperty('--look-x', `${x * 22}px`);
      el.style.setProperty('--look-y', `${y * 12}px`);
    });
  }, { passive: true });
}

renderLanguage();
renderTexts();
renderBuy(TOKEN_ADDRESS);
if (X_ACCOUNT) $('links').append(link(t('footer.x'), `https://x.com/${X_ACCOUNT}`));
followPointer();
$('copy').addEventListener('click', () => copy(location.href, 'copy-tip', 'result'));
$('token-copy').addEventListener('click', () => copy(TOKEN_ADDRESS, 'token-tip', 'token'));
$('token-check').addEventListener('click', () => check('base', TOKEN_ADDRESS));
$('form').addEventListener('submit', (event) => { event.preventDefault(); run(); });
$('address').addEventListener('input', clearError);
$('example').addEventListener('click', () => check(EXAMPLE.chain, EXAMPLE.address));

// A shared link carries the network and the address, so the check starts by itself.
const shared = readQuery(location.search);
if (shared) check(shared.chain, shared.address);
