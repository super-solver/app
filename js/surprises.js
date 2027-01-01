// Background surprises (0.5.0, Ross 12-27, canvas P24): now and then something small happens in the scenery, around the edges only, never behind the content.
// Rules: one at a time, no sound, never while a piece is dragged or a window is open, off with Reduce Motion and with the Plain look, taps pass through.
// None in the first minute, then at most one every 5 minutes. The shooting star is apart: at night only, at most once per session.
// They are drawn in the .szl layer, right above the scenery and below everything else. Numbers are in the app's 1133 x 744 units; the scenery goes on past
// that on every side, so whatever comes in from outside starts at the real edge of the screen (edges()).
import { DRAW } from './surpriseart.js';
import { BIRD } from './brand.js';
import { calm } from './moves.js';
import { W, UP } from './wide.js';
import { looks } from './theme.js';

const MIN = 60000;
export const TIMING = { first: MIN, firstMore: MIN, gap: 5 * MIN, gapMore: 2 * MIN, star: 2 * MIN, starMore: 8 * MIN, retry: 5000, away: 30 * MIN };
// What each skin has, by day and by night. A pack with none of its own gets the Curious Bird, and so does My Puzzles.
const OWN = {
  farm: { light: ['birds', 'balloon', 'tractor'], dark: ['barn'] },
  dogs: { light: ['dog'], dark: ['dog'] },
  pets: { light: ['tail', 'fly'], dark: ['tail'] },
  sea: { light: ['bubbles', 'fish'], dark: ['jelly'] },
  home: { light: ['doodle'], dark: ['doodle'] }
};
const STAR = { farm: 1, dogs: 1, pets: 1 };// packs with a night sky
const PACK_ONLY = { tractor: 1, barn: 1 };// they stand on the grass below the cards, which other screens cover
// The part of the header row a surprise needs free on each kind of screen: [from x, to x].
const GAP = {
  pack: { balloon: [796, 902] }, home: { doodle: [366, 444], bird: [770, 880] },
  play: { balloon: [325, 770], tail: [410, 540], fly: [345, 690], dog: [335, 725], jelly: [355, 725], bird: [465, 575] }
};
export function choices(skin, dark, where) {
  const own = ((OWN[where === 'home' ? 'home' : skin] || {})[dark ? 'dark' : 'light'] || (where !== 'home' && looks(skin, dark).own) || []).filter((k) => where === 'pack' || !PACK_ONLY[k]);
  return own.concat('bird');
}
const L = 'linear', H = 'ease-in-out';

export class Surprises {
  // app: root(), where() = {screen, skin, dark, plain} or null when nothing may play now
  constructor(app) { this.app = app; this.an = []; this.on = null; this.reset(); this.timer = setInterval(() => this.tick(), TIMING.retry); this.vis = () => { if (document.hidden) { this.left = Date.now(); this.stop(); } else if (this.left && Date.now() - this.left > TIMING.away) this.reset(); }; document.addEventListener('visibilitychange', this.vis); }
  // a session: the app was opened, or came back after half an hour
  reset() { const t = Date.now(); this.next = t + TIMING.first + Math.random() * TIMING.firstMore; this.starAt = t + TIMING.star + Math.random() * TIMING.starMore; this.last = null; this.hinted = false; }
  end() { clearInterval(this.timer); document.removeEventListener('visibilitychange', this.vis); this.stop(); }
  tick() {
    if (this.on || document.hidden || calm()) return; const t = Date.now(), star = this.starAt && t >= this.starAt; if (!star && t < this.next) return;
    const w = this.app.where(); if (!w || w.plain) return;
    if (star && w.dark && STAR[w.skin]) { if (this.play('star', w)) this.starAt = 0; return; }
    if (t < this.next) return;
    let list = choices(w.skin, w.dark, this.kind(w)).filter((k) => this.fits(k, w)); if (list.length > 1) list = list.filter((k) => k !== this.last);
    if (list.length > 1 && Math.random() < 0.8) list = list.filter((k) => k !== 'bird');// the bird is the rare one where a pack has its own
    const k = list[Math.floor(Math.random() * list.length)]; if (k && this.play(k, w)) { this.last = k; this.next = t + TIMING.gap + Math.random() * TIMING.gapMore; }
  }
  kind(w) { return w.screen === 'home' || w.screen === 'pack' ? w.screen : 'play'; }
  // Is the header row free where this one shows? A long puzzle name can fill it.
  fits(k, w) {
    const cast = k === 'cast' && looks(w.skin, w.dark).cast, g = cast ? cast[W.on ? 'gapWide' : 'gap'] : (GAP[this.kind(w)] || {})[k], root = this.app.root(), hdr = root && root.querySelector(':scope > .kid > .hdr'); if (!g) return true; if (!hdr) return false;
    const o = root.getBoundingClientRect(), s = o.width / 1133 || 1;
    const used = [...hdr.querySelectorAll('h1,span,button,[role=radiogroup]')].filter((e) => !e.closest('[aria-hidden=true]')).map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => [(r.left - o.left) / s, (r.right - o.left) / s]).sort((a, b) => a[0] - b[0]);
    const free = (x) => !used.some((r) => r[0] < g[1] + x && r[1] > g[0] + x); this.dx = 0; if (free(0)) return true; if (!W.on || cast) return false;
    // The wide layout has the same header with more room in it, at other places: move to the middle of the widest gap.
    let best = null; for (let i = 1, end = used[0] ? used[0][1] : 0; i < used.length; i++) { if (used[i][0] - end > (best ? best[1] - best[0] : 0)) best = [end, used[i][0]]; end = Math.max(end, used[i][1]); }
    if (!best || best[1] - best[0] < g[1] - g[0] + 8) return false; this.dx = Math.round((best[0] + best[1] - g[0] - g[1]) / 2); return free(this.dx);
  }
  edges() { const r = this.app.root().getBoundingClientRect(), k = r.width / 1133 || 1; return { l: Math.max(0, r.left / k), r: Math.max(0, (innerWidth - r.right) / k), t: Math.max(0, r.top / k), b: Math.max(0, (innerHeight - r.bottom) / k) }; }
  stop(fade) {
    const box = this.box, an = this.an; this.on = null; this.box = null; this.an = []; if (!box) return;
    const gone = () => { an.forEach((x) => { try { x.cancel(); } catch (e) {} }); box.remove(); };
    if (fade) box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).finished.then(gone, gone); else gone();
  }
  // ---- drawing helpers ----
  put(k, x, y) {
    const [w, h, art, org] = DRAW[k], e = document.createElement('div'); e.className = 'sz sz-' + k; e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;opacity:0${org ? ';transform-origin:' + org : ''}`; e.innerHTML = art; this.box.appendChild(e); return e;
  }
  part(n) { return this.box.querySelector('[data-l="' + n + '"]'); }
  a(el, frames, ms, delay = 0, easing = L, more) { if (el) this.an.push(el.animate(frames, Object.assign({ duration: ms, delay, easing, fill: 'both' }, more))); }
  go(el, pts, ms, ex = '', easing = H, delay = 0) { this.a(el, pts.map(([o, x, y, t]) => ({ opacity: 1, offset: o, easing, transform: `translate(${x}px,${y}px) ${t || ''}${ex}` })), ms, delay); }
  // back and forth for as long as `total`
  sway(n, a, b, ms, total, delay = 0) { this.a(this.part(n), [{ transform: a }, { transform: b }], ms, delay, H, { iterations: Math.ceil(total / ms), direction: 'alternate' }); }
  play(k, w) {
    const root = this.app.root(), layer = root && root.querySelector(':scope > .szl'); if (!layer || calm() || !this.fits(k, w)) return false;
    this.stop(); this.box = document.createElement('div'); if ((GAP[this.kind(w)] || {})[k] && this.dx) this.box.style.transform = `translateX(${this.dx}px)`; layer.appendChild(this.box); this.on = k; const box = this.box;
    try { this['p_' + k](this.edges(), this.kind(w), w.dark, w.skin); } catch (e) { this.stop(); return false; }
    Promise.all(this.an.map((x) => x.finished)).then(() => { if (this.box === box) this.stop(); }, () => {}); return true;
  }
  // ---- the surprises (E = room between the 1133 x 744 stage and the edge of the screen) ----
  p_star(E) { this.a(this.put('star', 0, 0), [{ opacity: 0, transform: 'translate(960px,1px) rotate(-1deg) scaleX(.3)' }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.65 }, { opacity: 0, transform: 'translate(380px,9px) rotate(-1deg)' }], 520, 0, 'cubic-bezier(.3,.1,.6,1)'); }
  p_birds(E) {
    const ms = 7600 * (1280 + E.l + E.r) / 1280; this.go(this.put('birds', 0, 0), [[0, -135 - E.l, 0], [1, 1145 + E.r, 0]], ms, '', L);
    // Each wing beats from the shoulder: tall above the back, thin as it passes the body, then open below it; down is faster than up. Four beats, then a glide.
    const up = [1, -6], mid = [0.12, 6], dn = [-0.72, 16], gl = [0.5, -22], F = [], U = [];
    for (let c = 0; c < 4; c++) { const t = c * 0.155; F.push([t, up, 'ease-in'], [t + 0.028, mid, 'ease-out'], [t + 0.066, dn, 'ease-in'], [t + 0.112, mid, 'ease-out']); U.push([t, 1], [t + 0.075, -0.6]); }
    F.push([0.62, up, H], [0.7, gl, H], [0.92, gl, H], [1, up, L]); U.push([0.62, 0.4], [0.8, 1.2], [1, 1]);
    for (let i = 0; i < 3; i++) {
      const T = 2300 + i * 130, dl = i * -710, o = { iterations: Math.ceil(ms / T) + 2 };
      ['bn', 'bf'].forEach((n, q) => this.a(this.part(n + i), F.map(([at, [y, sk], e]) => ({ offset: at, easing: e, transform: `skewX(${sk + (q ? 7 : 0)}deg) scaleY(${y * (q ? 0.86 : 1)})` })), T, dl, L, o));
      this.a(this.part('bw' + i), U.map(([at, y]) => ({ offset: at, easing: H, transform: `translateY(${y}px)` })), T, dl, L, o);
    }
    this.trim(ms);
  }
  p_balloon(E, kind) {
    const pack = kind === 'pack', X = pack ? [796, 802, 815, 828, 838, 840] : [330, 372, 486, 612, 690, 704], ms = pack ? 9000 : 12000, off = -104 - E.t;
    this.go(this.put('balloon', 0, 0), [[0, X[0], off, 'rotate(2.5deg)'], [0.2, X[1], 5, 'rotate(-1.5deg)'], [0.42, X[2], 1, 'rotate(1.5deg)'], [0.62, X[3], 6, 'rotate(-1.5deg)'], [0.78, X[4], 2, 'rotate(1deg)'], [1, X[5], off, 'rotate(-2deg)']], ms, '', 'cubic-bezier(.45,.05,.55,.95)');
    this.sway('bkt', 'rotate(-3deg)', 'rotate(3deg)', ms * 0.1, ms);
    this.a(this.part('flame'), [{ opacity: 0, transform: 'scaleY(.4)' }, { opacity: 1, transform: 'scaleY(1.15)', offset: 0.15 }, { opacity: 0.8, transform: 'scaleY(.8)', offset: 0.4 }, { opacity: 1, transform: 'scaleY(1.2)', offset: 0.7 }, { opacity: 0, transform: 'scaleY(.4)' }], 900, ms * 0.7);
  }
  p_tractor(E) {
    const on = W.on ? 60 : 0, x = 1150 + E.r;// the Swipe pill is wider in the wide layout
    this.go(this.put('tractor', 0, 664), [[0, x, 0], [0.36, 712 + on, 0], [0.42, 712 + on, 1], [0.46, 712 + on, -1], [0.5, 712 + on, 1], [0.54, 712 + on, -1], [0.6, 712 + on, 0], [1, x, 0]], 7000);
    ['tw1', 'tw2'].forEach((n, i) => { const t = Math.round((i ? 1980 : 1260) * (x - 712 - on) / 438); this.a(this.part(n), [{ transform: 'rotate(0deg)', easing: H }, { transform: `rotate(-${t}deg)`, offset: 0.36 }, { transform: `rotate(-${t}deg)`, offset: 0.6, easing: H }, { transform: 'rotate(0deg)' }], 7000); });
    [0, 1, 2].forEach((i) => this.a(this.part('puff' + i), [{ opacity: 0.9, transform: 'scale(.4)' }, { opacity: 0, transform: 'translate(20px,-9px) scale(1.2)' }], 1200, i * 400, 'ease-out', { iterations: 5 }));
  }
  // the small barn is part of the farm's night scenery on the pack screen (Main.js, .szbarn); only its window lights up
  p_barn() { const b = this.app.root().querySelector(':scope > .szbarn [data-l="blit"]'); if (!b) throw 0; this.a(b, [{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 0.85, offset: 0.5 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], 2800); }
  p_tail(E, kind) {
    const top = kind !== 'pack', X = top ? 475 : 150, Y = top ? -170 - E.t : 744 + E.b, R = (a) => `rotate(${(top ? 180 : 0) + a}deg) `, el = this.put('tail', 0, 0);
    const y = top ? [-100, -4, -2, -2, -2, -4, -100] : [-70, -168, -166, -166, -166, -168, -70], a = [0, -6, 14, -13, 12, -4, 0];
    this.go(el, [0, 0.17, 0.34, 0.5, 0.66, 0.82, 1].map((o, i) => [o, X, Y + y[i], R(a[i])]), 3400, `scale(${top ? 0.54 : 0.5})`);
  }
  p_fly(E, kind) {
    const el = this.put('fly', 0, 0), t = -60 - E.t;
    this.go(el, kind !== 'pack' ? [[0, 350, t, 'rotate(150deg)'], [0.16, 400, 34, 'rotate(100deg)'], [0.32, 480, 8, 'rotate(70deg)'], [0.46, 550, 36, 'rotate(15deg)'], [0.7, 556, 34, 'rotate(5deg)'], [0.86, 640, 12, 'rotate(60deg)'], [1, 690, t, 'rotate(30deg)']]
      : [[0, 716, 752 + E.b, 'rotate(40deg)'], [0.14, 780, 676, 'rotate(60deg)'], [0.26, 870, 692, 'rotate(100deg)'], [0.4, 1052, 664, 'rotate(-12deg)'], [0.72, 1052, 664, 'rotate(-12deg)'], [0.86, 1096, 684, 'rotate(60deg)'], [1, 1150 + E.r, 664, 'rotate(70deg)']], 6400);
    ['wl', 'wr'].forEach((n) => this.sway(n, 'scaleX(1)', 'scaleX(.25)', 150, 6400));
  }
  p_dog(E, kind) {
    const dn = 'cubic-bezier(.6,0,.8,.4)', up = 'cubic-bezier(.2,.6,.4,1)', ball = this.put('ball', 0, 0);
    const b = (p, ms) => this.a(ball, p.map(([o, x, y, r], i) => ({ opacity: 1, offset: o, easing: y < p[Math.min(i + 1, p.length - 1)][2] ? dn : up, transform: `translate(${x}px,${y}px) rotate(${r}deg)` })), ms);
    if (kind !== 'pack') { const t = -40 - E.t; b([[0, 340, t, 0], [0.14, 390, 66, 60], [0.28, 440, 10, 130], [0.42, 490, 66, 200], [0.55, 540, 22, 260], [0.68, 590, 66, 320], [0.84, 640, 30, 380], [1, 690, t, 440]], 3000); return; }
    const l = E.l, u = W.on ? 70 : 0;// left of the Swipe pill
    b([[0, -40 - l, 680, 0], [0.06, 20, 706, 60], [0.13, 90, 662, 130], [0.2, 160, 706, 220], [0.26, 215 - u / 2, 678, 290], [0.32, 270 - u, 706, 350], [0.4, 306 - u, 706, 420], [0.6, 306 - u, 706, 420], [0.63, 308 - u, 688, 420], [1, -162 - l, 688, 420]], 4400);
    const g = this.put('dog', 0, 648), f = (o, x, sx) => ({ opacity: 1, offset: o, transform: `translateX(${x}px) scale(${sx},.78)` });
    this.a(g, [f(0, -170 - l, 0.78), f(0.22, -170 - l, 0.78), f(0.58, 306 - u, 0.78), f(0.592, 306 - u, 0.1), f(0.604, 306 - u, -0.78), f(1, -164 - l, -0.78)], 4400);
    this.sway('dogb', 'translateY(0) rotate(2deg)', 'translateY(-9px) rotate(-3deg)', 190, 4400); [['lg1', 1], ['lg3', -1], ['lg2', -1], ['lg4', 1]].forEach(([n, s]) => this.sway(n, `rotate(${46 * s}deg)`, `rotate(${-46 * s}deg)`, 190, 4400));
    this.sway('dt', 'rotate(-14deg)', 'rotate(20deg)', 150, 4400); this.sway('de', 'rotate(30deg)', 'rotate(62deg)', 190, 4400);
  }
  p_bubbles(E, kind) {
    const R = [14, 10, 16, 9, 13, 16, 10, 14, 9, 15], side = kind !== 'pack';
    R.forEach((r, i) => {
      const e = document.createElement('div'); e.className = 'sz sz-bub'; e.style.cssText = `left:0;top:0;width:${r}px;height:${r}px;opacity:0`; this.box.appendChild(e); const y0 = 746 + E.b;
      if (side) { const out = W.on ? [E.l - Math.max(0, W.ins * UP / 2 - 12), E.r - Math.max(0, W.ins * UP / 2 - 12)] : [0, 0], x = i % 2 ? 1112 + out[1] + (i * 3) % (21 - r) : 2 - out[0] + (i * 3) % (20 - r);// up the free edge of the screen
        this.go(e, [[0, x, y0], [0.25, x + 1, 555], [0.5, x - 1, 370], [0.75, x + 1, 185], [1, x, -20 - E.t]], 4600 + i % 3 * 500, '', L, i * 260); return; }
      const x = [24, 150, 250, 330, 412, 716, 800, 890, 1010, 1100][i], y = 664 + i * 7 % 18, at = (yy, o, s = '') => ({ opacity: o, transform: `translate(${x}px,${yy}px)${s}` });
      this.a(e, [at(y0, 1), Object.assign(at(y + 40, 1), { offset: 0.45 }), Object.assign(at(y, 1), { offset: 0.9 }), at(y, 0, ' scale(1.5)')], 1900 + i % 3 * 300, (i * 7 % 10) * 260);
    });
  }
  p_fish(E) { const ms = 7500 * (1410 + E.l + E.r) / 1410; this.go(this.put('fish', 0, 723), [[0, 1150 + E.r, 0], [1, -260 - E.l, 0]], ms, '', L); for (let i = 0; i < 6; i++) this.sway('fi' + i, 'translateY(-1px) rotate(-3deg)', 'translateY(1px) rotate(3deg)', 420 + i * 50, ms); }
  p_jelly(E, kind) {
    const t = -120 - E.t, b = 760 + E.b; this.go(this.put('jelly', 0, 0), kind !== 'pack' ? [[0, 360, t], [0.2, 390, 6], [0.4, 480, 24], [0.6, 560, 6], [0.8, 640, 22], [1, 670, t]] : [[0, 1010, b], [0.2, 980, 664], [0.4, 900, 674], [0.6, 820, 662], [0.8, 730, 672], [1, 700, b]], 9000, 'scale(.62)');
    this.sway('jb', 'scale(1.06,.92)', 'scale(.94,1.04)', 800, 9000);
  }
  // draws itself, stays a moment, then rubs itself out
  p_doodle() { const e = this.put('dood', 372, 20); this.a(e, [{ opacity: 0.9 }, { opacity: 0.9 }], 3800); this.a(this.part('dood'), [{ strokeDashoffset: 100 }, { strokeDashoffset: 0, offset: 0.36 }, { strokeDashoffset: 0, offset: 0.74 }, { strokeDashoffset: -100 }], 3800); }
  p_bird(E, kind, dark) {
    const top = kind !== 'pack', X = kind === 'pack' ? 1000 : kind === 'home' ? 773 : 468, off = top ? -101 - E.t : 744 + E.b, on = top ? -13 - E.t : 652 + E.b, R = (a) => `rotate(${(top ? 180 : 0) + a}deg) `;
    const e = document.createElement('div'); e.className = 'sz sz-bird'; e.style.cssText = 'left:0;top:0;width:104px;height:104px;opacity:0'; e.innerHTML = BIRD[dark ? 'dark' : 'light'].replace(/ssbl/g, 'szbl'); this.box.appendChild(e);
    this.go(e, [[0, X, off, R(0)], [0.2, X, on, R(-8)], [0.4, X, on, R(-8)], [0.52, X, on, R(8)], [0.78, X, on, R(8)], [1, X, off, R(0)]], 2600, 'scale(.78)', 'cubic-bezier(.3,1,.5,1)');
  }
  // smoke from something in the scenery, as the Curious Bird (Ross 12-31). Mostly it is only a hint: "was that the bird, or am I seeing things?"
  // After three hints the whole bird shows up and waves. The count is kept between visits; the first one of a visit is always a hint.
  p_puff(...a) {
    const K = 'supersolver.puffs'; let n = 0; try { n = +localStorage.getItem(K) || 0; } catch (e) {}
    const whole = n >= 3 && this.hinted; this.hinted = true; try { localStorage.setItem(K, whole ? 0 : n + 1); } catch (e) {}
    this[whole ? 'puffBird' : 'puffWisp'](...a);
  }
  // the hint: plain puffs rise one by one, line up for about a second, then the wind takes them. No wave, no real face.
  puffWisp(E, kind, dark, skin) {
    const s = looks(skin, dark), [x, y] = W.on ? s.puffWide : s.puff, ms = 6200, b = this.put('wisp', x - 30, y - 59), old = this.app.root().querySelector(':scope > .deco .smk');
    this.a(b, [{ opacity: 1 }, { opacity: 1 }], ms); ['c', 's'].forEach((n, i) => b.style.setProperty('--' + n, s.smoke[i]));
    if (old) this.a(old, [{ opacity: 1 }, { opacity: 0, offset: 0.26 }, { opacity: 0, offset: 0.76 }, { opacity: 1 }], ms);
    b.querySelectorAll('circle[data-l^=w]').forEach((c) => {
      const i = +c.dataset.l.slice(2), cx = +c.getAttribute('cx'), cy = +c.getAttribute('cy'), r1 = ((i * 37) % 13) / 12 - 0.5, r2 = ((i * 53) % 17) / 16 - 0.5, t0 = 0.02 + (cy < 40 ? 0.12 : ((i * 5) % 9) * 0.014);
      const f = (o, dx, dy, k, op, e) => ({ offset: o, opacity: op, easing: e || H, transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${k})` });
      this.a(c, [f(0, 47 - cx, 97 - cy, 0.15, 0), f(t0, 47 - cx, 97 - cy, 0.15, 0, 'ease-out'), f(t0 + 0.05, 47 - cx + r1 * 6, 88 - cy, 0.5, 0.95, 'ease-out'), f(0.27, r1 * 22, r2 * 26 - 3, 0.85, 0.95), f(0.42, 0, 0, 1, 0.95), f(0.58, 0.6, -1, 1, 0.95, 'ease-in'), f(0.74, 7 + r1 * 20, -14 + r2 * 22, 1.15, 0.6, 'ease-out'), f(0.92, 16 + r1 * 34, -42 - E.t * 0.8 + r2 * 26, 1.5, 0), f(1, 16 + r1 * 34, -42 - E.t * 0.8 + r2 * 26, 1.5, 0)], ms);
    });
    this.a(this.part('we'), [{ opacity: 0 }, { opacity: 0, offset: 0.38 }, { opacity: 0.7, offset: 0.44 }, { opacity: 0.7, offset: 0.56 }, { opacity: 0, offset: 0.61 }, { opacity: 0 }], ms);
  }
  // the whole bird: a puff swells, grows its tuft, face and wing, waves, then drifts up and thins out
  puffBird(E, kind, dark, skin) {
    const s = looks(skin, dark), [x, y] = W.on ? s.puffWide : s.puff, g = document.createElement('div'), up = y + E.t;
    g.className = 'sz'; g.style.cssText = `left:${x - 75}px;top:${y - 60}px;width:150px;height:120px;opacity:0;background:radial-gradient(closest-side,rgba(255,190,90,.8),rgba(255,138,76,0))`; this.box.appendChild(g);
    this.a(g, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: 0.22 }, { opacity: 0.35, transform: 'scale(.9)', offset: 0.6 }, { opacity: 0, transform: 'scale(.8)' }], 3000, 0, H);
    const old = this.app.root().querySelector(':scope > .deco .smk'); if (old) this.a(old, [{ opacity: 1 }, { opacity: 0, offset: 0.1 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }], 7000);
    const b = this.put('puff', x - 30, y - 59); ['c', 's', 'f'].forEach((n, i) => b.style.setProperty('--' + n, s.smoke[i])); const at = (o, m, op, e) => ({ offset: o, opacity: op, transform: m, easing: e || H });
    this.a(b, [at(0, 'translateY(8px) scale(.12)', 0, 'cubic-bezier(.2,.8,.4,1)'), at(0.05, 'translateY(4px) scale(.35)', 1, 'cubic-bezier(.2,.7,.4,1)'), at(0.2, 'translateY(0) scale(1)', 1), at(0.4, 'translate(1px,-1.5px) scale(1.02,.99)', 1), at(0.7, 'translate(-1px,0) scale(1)', 1, 'ease-in'), at(1, `translate(3px,${-up * 0.8}px) scale(1.3,1.15)`, 0)], 5600, 300);
    // parts puff out of the round cloud one after the other; at the end the face goes first
    const pop = (n, dl) => this.a(this.part(n), [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'scale(1)' }], 520, dl, 'ease-out');
    pop('pt', 1150); this.a(this.part('pt2'), [{ transform: 'scale(1)' }, { transform: 'scale(1.1,1)' }, { transform: 'scale(.4) translateY(8px)' }], 4600, 300, H); this.a(this.part('pf'), [{ opacity: 0 }, { opacity: 1, offset: 0.14 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], 3500, 1500);
    this.a(this.part('pw'), [[0, 'scale(0)'], [0.12, 'scale(1.1)'], [0.17, 'scale(1)'], [0.3, 'rotate(0deg)'], [0.38, 'rotate(-20deg)'], [0.46, 'rotate(8deg)'], [0.54, 'rotate(-20deg)'], [0.62, 'rotate(8deg)'], [0.7, 'rotate(0deg)'], [1, 'rotate(0deg)']].map(([o, m]) => ({ offset: o, transform: m, easing: H })), 4300, 1300);
  }
  // a pack's own little scene, drawn and timed in its pack.json (docs/EXTRA-PACKS.md): art = a 1133 x 744 drawing, moves = {part: [[ms, transform, opacity, easing], ...]}.
  // What the scenery marks with data-cast is hidden meanwhile: the scene brings its own copy.
  p_cast(E, kind, dark, skin) {
    const c = looks(skin, dark).cast, e = document.createElement('div'); e.className = 'sz sz-cast'; e.style.cssText = 'left:0;top:0;width:1133px;height:744px'; e.innerHTML = W.on && c.artWide || c.art; this.box.appendChild(e);
    this.app.root().querySelectorAll(':scope > .deco [data-cast]').forEach((x) => this.a(x, [{ opacity: 0 }, { opacity: 0 }], c.ms));
    for (const n in c.moves) this.a(this.part(n), c.moves[n].map(([t, m, o, z]) => Object.assign({ offset: t / c.ms, easing: z || H }, m == null ? {} : { transform: m }, o == null ? {} : { opacity: o })), c.ms);
  }
  // small looping parts stop with the big one
  trim(ms) { this.an.slice(1).forEach((x) => { x.finished.catch(() => {}); }); const main = this.an[0]; const box = this.box; main.finished.then(() => { if (this.box === box) this.stop(); }, () => {}); }
}
