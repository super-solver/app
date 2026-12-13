// Colors come in layers (docs/THEMES.md).
//  1. Graykit base, light and dark (TV in Main.js). Grown-up screens always use it.
//  2. Accent: Super Solver's own touches on the base (pack tiles, tray, confetti...), also in TV.
//     "Plain" in Settings > Appearance shows layers 1 + 2 only.
//  3. Skin (default): Crayon on Home and Start, each pack's own skin on its ribbon, puzzle and solved
//     screens, light and dark (js/skins.js, from the approved canvas boards). A pack without a skin
//     (My Puzzles, later packs) wears Crayon.
// A Skin only changes colors and the drawn scenery behind the screen: never sizes, spacing, type or motion.
import { SKINS } from './skins.js';

// Plain (layer 2) values for the keys a Skin adds, so templates can always read them.
const PLAIN = { go: '#3D6B4C', goEdge: '#2C5038', goSh: 'none', badge: '#3D6B4C', pill: '', deco: '', rainbow: null, skin: '' };

export function skinId(pack) { return pack && SKINS[pack] ? pack : 'crayon'; }

export function themeFor(TV, dark, pack, plain) {
  const k = dark ? 'dark' : 'light';
  if (plain) return Object.assign({}, TV[k], PLAIN);
  const id = skinId(pack), s = SKINS[id][k];
  return Object.assign({}, TV[k], s, { goSh: '0 6px 0 ' + s.goEdge, skin: id, deco: wide(id + k, s.deco) });
}
// The scenery reaches past the 1133 x 744 screen into the side bars (iPhone, other iPads) and under the
// status bar: the drawing is mirrored on every side, so grass, sand and sky carry on without a seam.
const WIDE = {};
function wide(key, svg) {
  if (WIDE[key]) return WIDE[key];
  const inner = svg.slice(svg.indexOf('>') + 1, svg.lastIndexOf('</svg>'));
  const T = ['scale(-1,1)', 'translate(2266,0) scale(-1,1)', 'scale(1,-1)', 'translate(0,1488) scale(1,-1)',
    'scale(-1,-1)', 'translate(2266,0) scale(-1,-1)', 'translate(0,1488) scale(-1,-1)', 'translate(2266,1488) scale(-1,-1)'];
  return (WIDE[key] = '<svg viewBox="-1133 -744 3399 2232" width="3399" height="2232" aria-hidden="true"><g id="skd">' + inner + '</g>' +
    T.map((t) => '<use href="#skd" transform="' + t + '"/>').join('') + '</svg>');
}
export function baseTheme(TV, dark) { return dark ? TV.dark : TV.light; }
