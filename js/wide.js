// The wide layout (0.5.50): iPhones, most Android phones and PC windows are much wider than an iPad. There the kid screens are drawn 440 units tall and as
// wide as the screen, so the puzzle and the buttons get bigger. The arrangement is the iPad's on every screen (Ross 12-28: buttons on top, so little kids
// aren't confused). Everything else (scenery, windows, Settings, PIN, the medal) stays on the 1133 x 744 stage. Sizes and places: css/wide.css.
export const TALL = 440;
export const UP = 744 / TALL;           // one unit of a wide screen in units of the stage
const RATIO = 1.7;                      // wide from here on; iPads are 1.33 to 1.53, a 16:10 laptop 1.6, phones and 16:9 windows 1.77 and up
export const W = { on: false };
const clamp = (a, x, b) => Math.max(a, Math.min(b, x));

// vw, vh: the free screen in real pixels; side: the part a camera or rounded corner takes at the left and right. True when anything changed.
export function measure(vw, vh, side) {
  const old = JSON.stringify(W), k = vh / TALL, on = vw / vh >= RATIO, r = (x) => Math.round(x * 10) / 10;
  if (!on) { for (const n in W) delete W[n]; W.on = false; } else {
    const btn = r(clamp(46, 44 / k, 64));               // round buttons: never under 44 real pixels
    const sub = Math.ceil(Math.max(13, 13 / k) * 10) / 10;// the line under the title: never under 13 real pixels (Graykit 0.1.11)
    const area = TALL - 8 - 14 - btn - 8;               // what the header leaves
    const ins = r(Math.max(14, (side + (side ? 3 : 0)) / k)), w = r(vw / k);
    const bs = Math.min((area - 10) / 570, (w - 2 * ins - 12 - 190 - 10) / 760);// the 760 x 570 board, with at least 190 left for the tray
    const cw = r(clamp(140, (area - 74 - 66 - Math.max(44, btn - 2) - btn) / .75 + 18, 188));// pack card: the picture gives way to the buttons on short phones
    // does a pack's header fit on one line: back button, "12 of 24 sliders solved on Easy" (14.2 x its text size), three tabs (321), three buttons, gaps?
    // tight 1 leaves out "sliders" (the tab says it), tight 2 also draws the tabs closer. Small phones only.
    const need = 2 * ins + 4 * btn + 50 + 321, tight = w >= need + 14.2 * sub ? 0 : w >= need + 11 * sub ? 1 : 2;
    Object.assign(W, { on: true, w, ins, btn, sub, area, bs: Math.round(bs * 1000) / 1000, cw, tight });
  }
  if (JSON.stringify(W) === old) return false;
  const root = document.documentElement; root.classList.toggle('wide', W.on); root.classList.toggle('tight', W.tight > 0); root.classList.toggle('tighter', W.tight === 2);
  ['w', 'ins', 'btn', 'sub', 'area', 'bs', 'cw'].forEach((n) => { if (W.on) root.style.setProperty('--w-' + n, n === 'bs' ? W.bs : W[n] + 'px'); else root.style.removeProperty('--w-' + n); });
  if (W.on) root.style.setProperty('--w-x', ((1133 - W.w * UP) / 2).toFixed(1) + 'px'); else root.style.removeProperty('--w-x');
  return true;
}
