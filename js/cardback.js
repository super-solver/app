// Match card backs wear the look of the screen (Ross 12-27): the pack's own color in light and dark, neutral in Plain.
// The color is the skin's `mb`, or its tab color (`pill`) when it has none. Stripes and the Curious Bird are shades of it.
import { BIRD } from './brand.js';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const q = rgb(b); return '#' + rgb(a).map((x, i) => Math.round(x + (q[i] - x) * t).toString(16).padStart(2, '0')).join(''); };
const light = (h) => { const [r, g, b] = rgb(h); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };

const DONE = {};
export function cardBack(tv, dark) {
  if (!tv.skin) return { vars: dark ? '--mbA: #2B3754; --mbB: #3A4A6E' : '--mbA: #E6EAF1; --mbB: #C7D0DF', bird: BIRD[dark ? 'dark' : 'light'], cls: 'mbird mgray' };
  const c = tv.mb || tv.pill;
  // Light parts of the bird mix the color with white, dark parts with black.
  return DONE[c] || (DONE[c] = { vars: '--mbA: ' + c + '; --mbB: ' + mix(c, '#FFFFFF', 0.28), cls: 'mbird',
    bird: BIRD.dark.replace(/#[0-9A-Fa-f]{6}/g, (h) => { const l = light(h); return l < 0.3 ? mix(c, '#000000', 0.6) : mix(c, '#FFFFFF', Math.max(0.08, (l - 0.45) * 1.15)); }) });
}
