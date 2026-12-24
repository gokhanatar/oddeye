import en from '../locales/en.js';
import { languagesOf } from './countries.js';

// English first, then the other names by alphabet and script, so that a reader finds a language quickly.
export const LANGS = Object.freeze({
  en: 'English', az: 'Azərbaycanca', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu', ca: 'Català', cs: 'Čeština', da: 'Dansk', de: 'Deutsch', et: 'Eesti', es: 'Español',
  fil: 'Filipino', fr: 'Français', hr: 'Hrvatski', is: 'Íslenska', it: 'Italiano', lv: 'Latviešu', lt: 'Lietuvių', hu: 'Magyar', nl: 'Nederlands', nb: 'Norsk', pl: 'Polski',
  pt: 'Português', ro: 'Română', sk: 'Slovenčina', sl: 'Slovenščina', sr: 'Srpski', fi: 'Suomi', sv: 'Svenska', vi: 'Tiếng Việt', tr: 'Türkçe',
  el: 'Ελληνικά', bg: 'Български', ru: 'Русский', uk: 'Українська', he: 'עברית', ar: 'العربية', fa: 'فارسی', ur: 'اردو', hi: 'हिन्दी', bn: 'বাংলা', th: 'ไทย',
  ko: '한국어', ja: '日本語', zh: '简体中文', tw: '繁體中文',
});
const TAGS = Object.freeze({ pt: 'pt-BR', sr: 'sr-Latn', zh: 'zh-Hans', tw: 'zh-Hant' });
const RIGHT_TO_LEFT = Object.freeze(['ar', 'he', 'fa', 'ur']);
const OTHER_NAMES = Object.freeze({ no: 'nb', nn: 'nb', iw: 'he', in: 'id', tl: 'fil', bs: 'hr', sh: 'sr', mo: 'ro' });
// Hindi and Bengali would write 1,00,00,000. The texts say 1,000,000,000, so the page keeps one way.
const GROUPS_OF_THREE = Object.freeze(['hi', 'bn']);
const STORE = 'oddeye-lang';
const known = (code) => Object.hasOwn(LANGS, code ?? '');

export const tagOf = (code) => TAGS[code] ?? code;
export const numberTagOf = (code) => (GROUPS_OF_THREE.includes(code) ? 'en' : tagOf(code));
export const dirOf = (code) => (RIGHT_TO_LEFT.includes(code) ? 'rtl' : 'ltr');
export const paperOf = (code) => (code === 'en' ? 'whitepaper.html' : `whitepaper.${code}.html`);

function fromTag(tag) {
  const [name, ...rest] = tag.toLowerCase().split('-');
  if (name === 'zh') return rest.some((part) => ['hant', 'tw', 'hk', 'mo'].includes(part)) ? 'tw' : 'zh';
  return OTHER_NAMES[name] ?? name;
}

// The link wins, then the reader's last choice, then the country, then the browser languages.
// In a country with more than one language, the browser decides between them.
export function pickLang(asked, saved, wanted = [], zone = '') {
  const browser = wanted.map(fromTag);
  const country = languagesOf(zone);
  return [asked, saved, browser.find((code) => country.includes(code)), country[0], ...browser].find(known) ?? 'en';
}

export function format(texts, code, key, values = {}) {
  const text = key.split('.').reduce((node, part) => node?.[part], texts);
  if (typeof text !== 'string') throw new Error(`Missing text: ${key}`);
  return text.replace(/\{(\w+)\}/g, (_, name) => {
    const value = values[name];
    if (value === undefined) throw new Error(`Missing value ${name} in ${key}`);
    return typeof value === 'number' || typeof value === 'bigint' ? value.toLocaleString(numberTagOf(code), { numberingSystem: 'latn' }) : value;
  });
}

// A browser can block storage. The page then still works, it only forgets the choice.
export function saveLang(code) {
  try { localStorage.setItem(STORE, code); } catch { /* the link still carries the choice */ }
}
function timeZone() {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; }
}
function savedLang() {
  try { return localStorage.getItem(STORE); } catch { return null; }
}

async function load() {
  if (typeof document === 'undefined') return { lang: 'en', texts: en };
  const asked = new URLSearchParams(location.search).get('lang');
  if (known(asked)) saveLang(asked);
  const lang = pickLang(asked, savedLang(), navigator.languages, timeZone());
  if (lang === 'en') return { lang, texts: en };
  try {
    return { lang, texts: (await import(`../locales/${lang}.js`)).default };
  } catch (error) {
    console.error(error);
    return { lang: 'en', texts: en };
  }
}

export const { lang, texts } = await load();

// In right-to-left text, a value such as 0x12…ab or $1,000 needs its own direction. A full address stays clean, so that people can copy it.
const isolate = (value) => (typeof value === 'string' && /\W/.test(value) ? `\u2068${value}\u2069` : value);
const prepare = (values = {}) => (dirOf(lang) === 'rtl' ? Object.fromEntries(Object.entries(values).map(([name, value]) => [name, isolate(value)])) : values);
export const t = (key, values) => format(texts, lang, key, prepare(values));
