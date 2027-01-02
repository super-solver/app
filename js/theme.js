// Colors come in layers (docs/THEMES.md).
//  1. Graykit base, light and dark (TV in Main.js). Grown-up screens always use it.
//  2. Accent: Super Solver's own touches on the base (pack tiles, tray, confetti...), also in TV.
//     "Plain" in Settings > Appearance shows layers 1 + 2 only.
//  3. Skin (default): Crayon on Home and Start, each pack's own skin on its ribbon, puzzle and solved
//     screens, light and dark (js/skins.js, from the approved canvas boards). A pack without a skin
//     (My Puzzles, later packs) wears Crayon.
// A Skin only changes colors and the drawn scenery behind the screen: never sizes, spacing, type or motion.
import { SKINS } from './skins.js';
import { EXTRAS } from './extras-list.js';
import { W } from './wide.js';

// Plain (layer 2) values for the keys a Skin adds, so templates can always read them.
const PLAIN = { go: '#3D6B4C', goEdge: '#2C5038', goSh: 'none', badge: '#3D6B4C', pill: '', deco: '', rainbow: null, skin: '' };

// A Classic pack wears the look of the pack it comes from.
export function skinId(pack) { const x = EXTRAS.find((e) => e.k === pack), k = x && x.of && !SKINS[pack] ? x.of : pack; return k && SKINS[k] ? k : 'crayon'; }

export function themeFor(TV, dark, pack, plain) {
  const k = dark ? 'dark' : 'light';
  if (plain) return Object.assign({}, TV[k], PLAIN);
  const id = skinId(pack), s = SKINS[id][k];
  return Object.assign({}, TV[k], s, { goSh: '0 6px 0 ' + s.goEdge, skin: id, deco: W.on && s.decoWide ? wide(id + k + 'W', s.decoWide) : wide(id + k, s.deco) });
}
// The scenery reaches past the 1133 x 744 screen into the side bars (iPhone, other iPads) and under the
// status bar: the drawing is mirrored on every side, so grass, sand and sky carry on without a seam.
const WIDE = {};
function wide(key, svg) {
  if (WIDE[key]) return WIDE[key];
  let inner = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'));
  // what there is only one of in the sky (sun, moon) is not mirrored
  let once = ''; for (let i; (i = inner.indexOf('<g class="once">')) >= 0;) {
    const tag = /<g[\s>]|<\/g>/g; tag.lastIndex = i; let depth = 0, m; // to its own closing tag: it may hold groups
    while ((m = tag.exec(inner)) && (depth += m[0] === '</g>' ? -1 : 1));
    if (!m) break; once += inner.slice(i, tag.lastIndex); inner = inner.slice(0, i) + inner.slice(tag.lastIndex);
  }
  // Crayon doodles (stars, smileys, squiggles) are not mirrored: mirrored copies doubled up at the screen edges
  // (Ross 12-14). They are scattered afresh over the whole area, no two close, each turned at random.
  const cols = [];
  const take = (re) => { inner = inner.replace(re, (m) => { const c = /stroke="(#[0-9A-Fa-f]{6})"/.exec(m); if (c) cols.push(c[1]); return ''; }); };
  take(/<polygon points="[^"]*" fill="none" stroke="#[0-9A-Fa-f]{6}" stroke-width="3\.5" stroke-linejoin="round"\/>/g);
  take(/<path d="M[-\d.]+ [-\d.]+c8 -14 16 14 24 0s16 14 24 0" fill="none" stroke="#[0-9A-Fa-f]{6}" stroke-width="4" stroke-linecap="round"\/>/g);
  take(/<g transform="translate\([-\d.]+ [-\d.]+\)" fill="none" stroke="#[0-9A-Fa-f]{6}" stroke-width="3\.5" stroke-linecap="round"><circle r="13"\/>.*?<\/g>/g);
  const scatter = cols.length ? doodles(key, [...new Set(cols)], /^<g opacity="0\.75"><g opacity="0\.7">/.test(inner) ? 0.525 : 0.7) : '';
  const T = ['scale(-1,1)', 'translate(2266,0) scale(-1,1)', 'scale(1,-1)', 'translate(0,1488) scale(1,-1)',
    'scale(-1,-1)', 'translate(2266,0) scale(-1,-1)', 'translate(0,1488) scale(-1,-1)', 'translate(2266,1488) scale(-1,-1)'];
  // The Crayon rainbow is drawn whole, both ends included: mirrored sideways it became a second rainbow beside it on wide screens (Ross 12-30).
  if (key.startsWith('crayon')) for (let i = T.length - 1; i >= 0; i--) if (T[i].includes('scale(-1')) T.splice(i, 1);
  return (WIDE[key] = '<svg viewBox="-1133 -744 3399 2232" width="3399" height="2232" aria-hidden="true"><g id="skd">' + inner + '</g>' +
    T.map((t) => '<use href="#skd" transform="' + t + '"/>').join('') + once + scatter + '</svg>');
}
// One doodle per cell of a 170 px grid over the whole mirrored area, placed at random inside the middle of its cell
// (so neighbours stay at least ~70 px apart) and turned at random. Seeded by the skin, so the layout never jumps.
function doodles(key, cols, op) {
  let h = 2166136261; for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rnd = () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const STAR = 'M0 -13 L3.8 -4.2 L13 -3.6 L6 2.6 L8.2 12 L0 7 L-8.2 12 L-6 2.6 L-13 -3.6 L-3.8 -4.2 Z';
  const C = 170; let out = '';
  for (let y = -744; y < 1488; y += C) for (let x = -1133; x < 2266; x += C) {
    if (rnd() < 0.12) continue; // a few empty cells, so it doesn't read as a grid
    const px = x + 35 + rnd() * (C - 70), py = y + 35 + rnd() * (C - 70);
    const c = cols[Math.floor(rnd() * cols.length)], k = rnd() * 3 | 0;
    const r = Math.round(k === 2 ? rnd() * 70 - 35 : rnd() * 360); // smileys stay upright-ish, or they frown
    if (px > -30 && px < 1163 && py > -60 && py < 112) continue; // keep the title and top buttons clear
    const tr = 'translate(' + px.toFixed(0) + ' ' + py.toFixed(0) + ') rotate(' + r + ')';
    out += k === 0 ? '<path transform="' + tr + ' scale(' + (0.8 + rnd() * 0.5).toFixed(2) + ')" d="' + STAR + '" fill="none" stroke="' + c + '" stroke-width="3.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'
      : k === 1 ? '<path transform="' + tr + '" d="M-24 0c8 -14 16 14 24 0s16 14 24 0" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/>'
      : '<g transform="' + tr + '" fill="none" stroke="' + c + '" stroke-width="3.5" stroke-linecap="round"><circle r="13"/><circle cx="-4.5" cy="-3" r="1.2" fill="' + c + '"/><circle cx="4.5" cy="-3" r="1.2" fill="' + c + '"/><path d="M-6 3 Q0 9 6 3"/></g>';
  }
  return '<g opacity="' + op + '">' + out + '</g>';
}
// What a look brings for the background surprises: {own: names, puff: [x, y] on the normal screen, puffWide: the same on the wide one, smoke: [color, shade]}
export function looks(skin, dark) { return ((SKINS[skin] || {})[dark ? 'dark' : 'light'] || {}).sz || {}; }
// A theme color (#RRGGBB) made see-through: a = 0 to 1. Plain rgba() instead of color-mix(), which Safari before 16.2 (iPadOS 15) drops.
export const fade = (hex, a) => { const n = parseInt(String(hex).slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
export function baseTheme(TV, dark) { return dark ? TV.dark : TV.light; }
