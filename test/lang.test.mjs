import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ANSWERS } from '../site/js/quiz.js';
import { LANGS, dirOf, format, paperOf, pickLang, tagOf } from '../site/js/i18n.js';

const codes = Object.keys(LANGS);
const texts = Object.fromEntries(await Promise.all(codes.map(async (code) => [code, (await import(`../site/locales/${code}.js`)).default])));
const papers = Object.fromEntries(await Promise.all(codes.map(async (code) => [code, await readFile(new URL(`../site/${paperOf(code)}`, import.meta.url), 'utf8')])));

const flat = (node, path = '') => (typeof node === 'string' ? [[path, node]] : Object.entries(node).flatMap(([key, value]) => flat(value, `${path}.${key}`)));
const holes = (text) => [...text.matchAll(/\{\w+\}/g)].map(String).sort();
const shape = (code) => flat(texts[code]).map(([path, text]) => `${path} ${holes(text)}`);
const tags = (html) => [...html.matchAll(/<\/?(\w+)/g)].map(([tag]) => tag);

test('every language has every text, with the same values inside', () => {
  for (const code of codes) {
    assert.deepEqual(shape(code).sort(), shape('en').sort(), code);
    assert.ok(flat(texts[code]).every(([, text]) => text.trim()), code);
  }
});

test('every translated text is really translated, not left in English', () => {
  const same = new Set(['.brand', '.nav.paper', '.result.where', '.footer.x', '.game.name', '.game.metres']);
  // Words that these languages really share with English.
  const shared = { de: ['.plan.title', '.game.level', '.game.outfitsTitle'], fr: ['.faq.title'], it: ['.token.rows.supply.0', '.plan.title', '.trust.no'], nl: ['.hero.submit', '.plan.title', '.plan.state.later', '.game.level', '.game.outfitsTitle'], es: ['.token.rows.control.0', '.trust.no'], pt: ['.plan.title'], sv: ['.quiz.risk'], tr: ['.quiz.risk'], az: ['.quiz.risk'], et: ['.quiz.risk'],
    ca: ['.token.rows.control.0', '.trust.no'], ro: ['.token.rows.control.0'], id: ['.game.nav', '.game.level'],
    // Filipino readers use the English words for crypto and for these things.
    fil: ['.hero.chain', '.game.level', '.game.caught', '.game.outfits.scarf', '.game.outfits.goggles', '.game.outfits.phones', '.token.rows.supply.0', '.token.rows.liquidity.0', '.token.rows.network.0', '.plan.title', '.footer.code'] };
  const english = new Map(flat(texts.en));
  for (const code of codes.slice(1)) {
    const left = flat(texts[code]).filter(([path, text]) => english.get(path) === text && !same.has(path) && !shared[code]?.includes(path) && !/^\.(chains|pay\.coins|game\.cities)\./.test(path) && !/dexscreener|geckoterminal/.test(path));
    assert.deepEqual(left, [], code);
  }
});

test('each quiz message has an answer and an explanation', () => {
  for (const code of codes) assert.deepEqual(texts[code].quiz.items.map((item) => item.length), ANSWERS.map(() => 2), code);
});

test('the link wins, then the saved choice, then the browser, then English', () => {
  assert.equal(pickLang('ko', 'ru', ['tr-TR']), 'ko');
  assert.equal(pickLang('xx', 'ru', ['tr-TR']), 'ru');
  assert.equal(pickLang(null, null, ['sw-KE', 'pt-PT', 'en']), 'pt');
  assert.equal(pickLang(null, 'toString', ['sw']), 'en');
});

test('the country decides, and the browser chooses between its languages', () => {
  assert.equal(pickLang(null, null, ['en-US'], 'Europe/Berlin'), 'de');
  assert.equal(pickLang(null, null, ['en-US'], 'Asia/Tokyo'), 'ja');
  assert.equal(pickLang(null, null, ['en-US'], 'America/Buenos_Aires'), 'es');
  assert.equal(pickLang(null, null, ['it-CH', 'de'], 'Europe/Zurich'), 'it');
  assert.equal(pickLang(null, null, ['en-US'], 'Europe/Zurich'), 'de');
  assert.equal(pickLang(null, null, ['en-GB'], 'Asia/Dubai'), 'en');
  assert.equal(pickLang(null, null, ['ko-KR'], 'America/New_York'), 'ko');
  assert.equal(pickLang(null, 'fr', ['en'], 'Europe/Berlin'), 'fr');
  assert.equal(pickLang(null, null, ['zh-HK'], ''), 'tw');
  assert.equal(pickLang(null, null, ['zh-CN'], ''), 'zh');
  assert.equal(pickLang(null, null, ['no', 'en'], ''), 'nb');
  assert.equal(pickLang(null, null, ['tl-PH'], ''), 'fil');
  assert.equal(pickLang(null, null, ['en-US'], 'Europe/Warsaw'), 'pl');
  assert.equal(pickLang(null, null, ['ca-ES', 'es'], 'Europe/Madrid'), 'ca');
  assert.equal(pickLang(null, null, ['en-IN'], 'Asia/Kolkata'), 'en');
  assert.equal(pickLang(null, null, ['hi-IN'], 'Asia/Calcutta'), 'hi');
});

test('numbers follow the language', () => {
  assert.match(format(texts.tr, 'tr', 'result.supplyOnly', { supply: 1000000n }), /1\.000\.000/);
  assert.match(format(texts.ar, 'ar', 'result.supplyOnly', { supply: 1000000n }), /1.000.000/);
  assert.match(format(texts.hi, 'hi', 'result.supplyOnly', { supply: 1000000000n }), /1,000,000,000/);
  assert.match(format(texts.ko, 'ko', 'result.supplyOnly', { supply: 1000000n }), /1,000,000/);
});

test('each country names only languages that the site has, and each time zone has one country', async () => {
  const source = await readFile(new URL('../site/js/countries.js', import.meta.url), 'utf8');
  const rows = [...source.matchAll(/^ {2}'([a-z ]+)': '([^']+)'/gm)];
  assert.ok(rows.length > 40);
  for (const [, list] of rows) for (const code of list.split(' ')) assert.ok(codes.includes(code), code);
  const zones = rows.flatMap(([, , list]) => list.split(' '));
  assert.equal(new Set(zones).size, zones.length);
});

test('the start page links every language', async () => {
  const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
  for (const code of codes) assert.ok(html.includes(`hreflang="${tagOf(code)}" href="https://gokhanatar.github.io/oddeye/?lang=${code}"`), code);
});

test('every whitepaper has the same parts, its own language and a place for the address', () => {
  for (const code of codes) {
    assert.deepEqual(tags(papers[code]), tags(papers.en), code);
    assert.ok(papers[code].includes(`<html lang="${tagOf(code)}"${dirOf(code) === 'rtl' ? ' dir="rtl"' : ''}>`), code);
    assert.equal(papers[code].match(/<!--status-->.*?<!--\/status-->/gs)?.length, 1, code);
    assert.ok(papers[code].includes(`index.html?lang=${code}#buy`), code);
  }
});
