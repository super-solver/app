// Match card backs match the background of the screen (Ross 12-27): one color per look, `mb` in js/skins.js (Plain: in TV, js/Main.js), a stronger
// tone of that look's own background, light and dark. The stripes and the Curious Bird are shades of it.
import { BIRD } from './brand.js';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const q = rgb(b); return '#' + rgb(a).map((x, i) => Math.round(x + (q[i] - x) * t).toString(16).padStart(2, '0')).join(''); };
const light = (h) => { const [r, g, b] = rgb(h); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };

const DONE = {};
export function cardBack(c) {
  // Light parts of the bird mix the color with white, dark parts with black.
  return DONE[c] || (DONE[c] = { vars: '--mbA: ' + c + '; --mbB: ' + mix(c, '#FFFFFF', 0.28),
    bird: BIRD.dark.replace(/#[0-9A-Fa-f]{6}/g, (h) => { const l = light(h); return l < 0.3 ? mix(c, '#000000', 0.6) : mix(c, '#FFFFFF', Math.max(0.08, (l - 0.45) * 1.15)); }) });
}
