// Colours follow the light of the day.
const NIGHT = [26, 40, 78];
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const css = (c, alpha = 1) => `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${alpha})`;
/** One colour by day, darker by night. `haze` moves it to the colour of the low sky, for far things. */
export const tint = (light, colour, haze = 0) => css(mix(mix(colour, NIGHT, light.stars * 0.62), light.skyLow, haze));
