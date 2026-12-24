// Pictures of the cities: small cards for the album and a postcard to share.
import { t } from '../i18n.js';
import { css } from './colour.js';
import { FAR, NEAR } from './landmarks.js';
import { pen } from './pen.js';
import { PLACES, visited } from './places.js';

const DAY = { skyTop: [95, 179, 221], skyLow: [227, 245, 248], hill: [127, 163, 189], near: [92, 138, 134], snow: [255, 255, 255], top: [70, 180, 214], deep: [15, 90, 140], stars: 0 };
const make = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);

/** One city by day: its landmark, the water and what is on it. */
function cardOf(place, width = 300, height = 190) {
  const canvas = make('canvas', '', { width, height });
  const g = canvas.getContext('2d');
  const light = { ...DAY, ...(place.skyLow ? { skyLow: place.skyLow, skyTop: place.skyTop } : {}) };
  const line = height * 0.76;
  const sky = g.createLinearGradient(0, 0, 0, line);
  sky.addColorStop(0, css(light.skyTop)); sky.addColorStop(1, css(light.skyLow));
  g.fillStyle = sky; g.fillRect(0, 0, width, height);
  g.fillStyle = '#fff6d6'; g.beginPath(); g.arc(width * 0.82, height * 0.22, 15, 0, 7); g.fill();
  const put = (draw, x, y, size, haze) => { g.save(); g.translate(x, y); g.scale(size, size); draw(pen(g, light, haze), { g, light, time: 1 }); g.restore(); };
  put(FAR[place.id][0], width * 0.46, line, height / 480, 0.08);
  g.fillStyle = css(place.top ?? light.top); g.fillRect(0, line, width, height - line);
  put(NEAR[place.near], width * 0.72, line + 14, height / 420, 0);
  return canvas;
}

const cards = new Map();
const card = (place) => { if (!cards.has(place.id)) cards.set(place.id, cardOf(place)); return cards.get(place.id); };
function copy(source, seen) {
  const canvas = make('canvas', '', { width: source.width, height: source.height });
  const g = canvas.getContext('2d');
  if (!seen) g.filter = 'grayscale(1) opacity(0.35)';
  g.drawImage(source, 0, 0);
  return canvas;
}

/** All cities. A city that the cat has not reached yet is grey and shows its level. */
export function renderCities(list, level, levelsPerCity) {
  const seen = visited(level);
  list.replaceChildren(...PLACES.map((place, i) => {
    const item = make('li', '', { className: i < seen ? 'is-seen' : '' });
    item.append(copy(card(place), i < seen), make('b', t(`game.cities.${place.id}`)));
    if (i >= seen) item.append(make('span', t('game.level', { n: i * levelsPerCity + 1 })));
    return item;
  }));
}

/** The last picture of the flight with the city and the metres, 1080 x 1350. */
export async function postcard(lake, place, metres) {
  const [w, h, band] = [1080, 1350, 250];
  const canvas = make('canvas', '', { width: w, height: h });
  const g = canvas.getContext('2d');
  const size = Math.max(w / lake.width, (h - band) / lake.height);
  const cutW = w / size; const cutH = (h - band) / size;
  g.drawImage(lake, (lake.width - cutW) * (lake.width > lake.height ? 0.25 : 0), Math.max(0, Math.min(lake.height - cutH, lake.height * 0.52 - cutH * 0.72)), cutW, cutH, 0, 0, w, h - band);
  g.fillStyle = '#ffffff'; g.fillRect(0, h - band, w, band);
  const { fontFamily } = getComputedStyle(document.querySelector('.now b'));
  const rtl = document.documentElement.dir === 'rtl';
  g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'start'; g.textBaseline = 'middle'; g.fillStyle = '#14304a';
  const start = rtl ? w - 64 : 64;
  g.font = `400 104px ${fontFamily}`; g.fillText(t('game.metres', { n: metres }), start, h - band + 90, w - 400);
  g.font = `400 46px ${fontFamily}`; g.fillText(t(`game.cities.${place.id}`), start, h - band + 184, w - 400);
  const box = cardOf(place, 330, 190);
  g.drawImage(box, rtl ? 40 : w - 370, h - band + 30);
  const blob = await new Promise((done) => { canvas.toBlob(done, 'image/jpeg', 0.9); });
  if (!blob) throw new Error('The picture could not be made');
  return new File([blob], 'van-voyage.jpg', { type: 'image/jpeg' });
}
