// Winning with Reduce Motion on (0.5.0, Ross 12-27, canvas P25 C): nothing travels. The border glows a few times and still confetti fades in, in three waves.
// The glows are .calmglow in css/app.css; the falling confetti, flash and shine are hidden there.
import { html } from './dc.js';

const COLORS = ['#F2B632', '#E86A5C', '#5B8FD6', '#C978C2', '#FF8FB1', '#4FC3E8'];
const GOLD = ['#FFD866', '#FFF6C2', '#F2B632', '#FFFFFF'];
// Free places, never on the picture, the words or the buttons. Solved: inside the white panel (1085 x 622). Medal: the whole 1133 x 744 screen.
const FREE = {
  solved: { w: 1085, h: 622, n: 54, colors: COLORS, ok: (x, y) => (y < 54 || y > 562) || (x > 1034 && x < 1066) || (x < 14) },
  medal: { w: 1133, h: 744, n: 60, colors: GOLD, ok: (x, y) => x < 320 || x > 802 }
};
const made = {};
function bits(kind) {
  if (made[kind]) return made[kind];
  const F = FREE[kind], out = []; let h = 5;
  const rnd = () => { h = (h * 16807) % 2147483647; return h / 2147483647; };
  for (let tries = 0; out.length < F.n && tries < 4000; tries++) {
    const x = 6 + rnd() * (F.w - 24), y = 6 + rnd() * (F.h - 30);
    if (!F.ok(x, y) || out.some((b) => Math.abs(b.x - x) < 30 && Math.abs(b.y - y) < 28)) continue;
    out.push({ x, y, r: Math.round(rnd() * 179), c: F.colors[out.length % F.colors.length], d: 0.5 + (out.length % 3) * 0.38 });
  }
  return (made[kind] = out);
}
export function StillConfetti({ kind }) {
  return html`<div class="calmconf" aria-hidden="true">${bits(kind).map((b) => html`<i style="left: ${(b.x / FREE[kind].w * 100).toFixed(2)}%; top: ${(b.y / FREE[kind].h * 100).toFixed(2)}%; background: ${b.c}; transform: rotate(${b.r}deg); --d: ${b.d}s"></i>`)}</div>`;
}
