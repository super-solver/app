// Screen transitions (0.5.0, Ross 12-27, canvas P21): short and springy, all well under a second.
// How it works: just before a screen changes, a still copy ("ghost") of the old screen is put in the empty .fxl layer that lies over the
// app (Moves.layer). The new screen is drawn at once and can be used at once; the copy and the new parts then animate, and the copy is
// removed. Nothing here changes the app's state, and the copies never take taps. Parts are found by their data-m names in Main.js.
// Home <-> pack changes the scenery too, so those two use the browser's View Transitions, clipped to a circle that opens from the card.
// With Reduce Motion on nothing here runs: the screens just change.
const POP = 'cubic-bezier(.3,1.35,.5,1)';
const TURN = 'cubic-bezier(.25,1.12,.4,1)';
const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
export const calm = () => !!(mq && mq.matches);

const PLAY = { puzzle: 1, slider: 1 };
const TABS = ['jigsaw', 'sliders', 'match'];
// Which transition fits a change from one state to the next, or null for the plain fade.
export function moveKind(a, b) {
  if (a.setOpen || a.mp || a.plain !== b.plain) return null;
  const p = a.screen, q = b.screen;
  if (p === q) {
    if ((p === 'pack' || p === 'home') && a.game !== b.game && a.pack === b.pack) return 'tabs';
    if (p === 'match' && a.mt && b.mt && a.mt.gid !== b.mt.gid) return 'deal';
    return null;
  }
  if (p === 'start' && q === 'home') return 'start';
  if (p === 'home' && q === 'pack') return 'open';
  if (p === 'pack' && q === 'home') return 'close';
  if (p === 'pack' && PLAY[q]) return 'zoom';
  if (PLAY[p] && q === 'finish') return 'solved';
  if (p === 'finish' && PLAY[q]) return 'next';
  if ((PLAY[p] || p === 'finish' || p === 'match') && q === 'pack') return 'back';
  if (p === 'pack' && q === 'match') return 'deal';
  return null;
}

const all = (el, m) => (el ? [...el.querySelectorAll('[data-m="' + m + '"]')] : []);
const one = (el, m) => (el ? el.querySelector('[data-m="' + m + '"]') : null);

export class Moves {
  constructor(root) { this.root = root; this.jobs = new Set(); }
  get layer() { return this.root.querySelector(':scope > .fxl'); }
  kid() { return this.root.querySelector(':scope > .kid'); }
  // Where a part is on the 1133 x 744 stage, whatever the screen's scale.
  at(el) {
    const r = el.getBoundingClientRect(), o = this.root.getBoundingClientRect(), k = o.width / 1133 || 1;
    return { x: (r.left - o.left) / k, y: (r.top - o.top) / k, w: r.width / k, h: r.height / k };
  }
  // Stage units between the edge of the stage and the edge of the screen (wide phones).
  side() { const o = this.root.getBoundingClientRect(); return Math.max(0, o.left) / (o.width / 1133 || 1); }
  copy(el) {
    const c = el.cloneNode(true);
    const A = [el, ...el.querySelectorAll('.noscroll')], B = [c, ...c.querySelectorAll('.noscroll')];
    c._scroll = A.map((x, i) => [B[i], x.scrollLeft, x.scrollTop]);
    [c, ...c.querySelectorAll('[aria-label]')].forEach((x) => x.removeAttribute('aria-label'));
    return c;
  }
  put(el) { this.layer.appendChild(el); (el._scroll || []).forEach(([x, l, t]) => { x.scrollLeft = l; x.scrollTop = t; }); return el; }
  // ---- one transition ----
  // before(): call while the old screen is still drawn. Returns play(), to call once the new one is, or null.
  before(kind, a, b) {
    this.stop(); const k = this.kid();
    if (!kind || !k || !this.layer || calm()) return null;
    const o = { a, b };
    if (kind === 'open' || kind === 'close') return () => this.run(() => this['t_' + kind](o));
    o.old = this.copy(k); o.old.classList.add('fxg'); o.old.classList.remove('pk-fade');
    if (kind === 'start') { o.bobs = [...k.querySelectorAll('.bob')].map((x) => [this.at(x), this.copy(x)]); const t = one(k, 'logo'); o.title = [this.at(t), this.copy(t)]; }
    if (kind === 'zoom') { const c = this.card(k, b.pid), p = c && one(c, 'pic'); if (p) o.from = this.at(p); }
    if (PLAY[a.screen]) { const p = one(k, 'board'); if (p) { o.pic = this.flyer(p); o.from = this.at(p); } }
    if (a.screen === 'finish') { const p = one(k, 'pic'); if (p) { o.pic = this.flyer(p); o.from = this.at(p); } }
    if (kind === 'tabs') { const s = one(k, 'pill'); if (s) o.pill = this.at(s.parentNode.querySelector('[aria-checked="true"]')); }
    return () => this.run(() => this['t_' + kind](o));
  }
  run(f) {
    const job = { anims: [], els: [] }; this.job = job; this.jobs.add(job);
    const k = this.kid(); if (k) k.style.animation = 'none';// this screen's entrance is ours, not the plain fade
    try { f(); } catch (e) { this.end(job); return; }
    Promise.all(job.anims.map((x) => x.finished)).then(() => this.end(job), () => this.end(job));
    job.t = setTimeout(() => this.end(job), 2500);
  }
  end(job) { clearTimeout(job.t); this.jobs.delete(job); job.anims.forEach((x) => { try { x.cancel(); } catch (e) {} }); job.els.forEach((x) => x.remove()); if (job.undo) job.undo(); }
  stop() { [...this.jobs].forEach((j) => this.end(j)); }
  add(el) { this.job.els.push(el); return this.put(el); }
  // fill: a ghost keeps its last frame until it is removed; a live part goes back to its own style by itself.
  a(el, frames, ms, delay = 0, easing = 'linear', hold = false) {
    if (!el) return; const ghost = hold || !!el.closest('.fxl');
    this.job.anims.push(el.animate(frames, { duration: ms, delay, easing, fill: ghost ? 'both' : 'backwards' }));
  }
  in(els, ms, delay = 0) { [].concat(els).forEach((e) => this.a(e, [{ opacity: 0 }, { opacity: 1 }], ms, delay, 'ease-out')); }
  out(els, ms, delay = 0) { [].concat(els).forEach((e) => this.a(e, [{ opacity: 1 }, { opacity: 0 }], ms, delay, 'ease-out')); }
  hop(els, delay, gap, from = 'translateY(46px) scale(.9)', ms = 360) {
    [].concat(els).filter(Boolean).forEach((e, i) => this.a(e, [{ opacity: 0, transform: from }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'none' }], ms, delay + i * gap, POP));
  }
  // ---- parts ----
  card(k, pid) { return all(k, 'card').find((c) => c.dataset.id === pid); }
  // cards on screen, left to right (a strip of 24 has at most 4 in view)
  seen(els) { const s = this.side(); return els.filter((e) => { const r = this.at(e); return r.x + r.w > -s && r.x < 1133 + s; }); }
  hdr(k) { return k && k.querySelector(':scope > .hdr'); }
  body(k) { return [...k.children].filter((x) => !x.classList.contains('hdr')); }
  // The picture by itself, at the size it has on the board. src: board (data-bs / data-bp say how the art is cropped) or a picture.
  flyer(src) {
    const art = one(src, 'art') || src, s = getComputedStyle(art), d = document.createElement('div');
    d.className = (src.dataset.art || [...art.classList].filter((c) => /^art/.test(c)).join(' ')) + ' fxpic';
    d._w = src.offsetWidth; d._h = src.offsetHeight;
    d.style.cssText = `width:${d._w}px;height:${d._h}px;background-color:${src.dataset.tint || s.backgroundColor};background-size:${src.dataset.bs || s.backgroundSize};background-position:${src.dataset.bp || s.backgroundPosition};border-radius:22px`;
    const lines = one(src, 'lines'); if (lines) { const c = lines.cloneNode(true); d.appendChild(c); d._lines = c; }
    return d;
  }
  // flyer placed over the box r (same height; a square cut of a wide card stays centered)
  box(d, r, k = 1) { const s = r.h / d._h * k; return `translate(${r.x + r.w / 2 - d._w * s / 2}px,${r.y + r.h / 2 - d._h * s / 2}px) scale(${s})`; }
  // ---- the transitions ----
  t_start(o) {
    const k = this.kid(), g = this.add(o.old); this.out(this.body(g), 180); this.out(this.hdr(g), 180);
    all(g, 'logo').concat([...g.querySelectorAll('.bob')]).forEach((x) => { x.style.visibility = 'hidden'; });
    const cards = all(k, 'card'); this.in(this.hdr(k), 200, 60); this.hop(cards, 120, 45, 'translateY(60px) scale(.92)'); this.hop(one(k, 'mine'), 280, 0, 'translateY(40px)', 320);
    const land = cards.map((c) => { const f = one(c, 'face'); return [f.style.backgroundImage, this.at(f)]; });
    // Card positions are read before the hop starts, so the faces aim at where the cards end up. Start shows farm, dogs, pets, sea.
    o.bobs.forEach(([r, el], i) => {
      const img = (/art\/face-\w+/.exec(el.innerHTML) || [''])[0], t = (land.find((x) => img && x[0].includes(img)) || land[i]); if (!t) return;
      const to = `translate(${t[1].x + t[1].w / 2 - r.x - r.w / 2}px,${t[1].y + t[1].h / 2 - r.y - r.h / 2}px) scale(1.12) rotate(${i % 2 ? -5 : 8}deg)`;
      el.classList.add('fxg'); el.style.cssText += `;position:absolute;margin:0;left:${r.x + r.w / 2 - 75}px;top:${r.y + r.h / 2 - 75}px`; this.add(el);
      const own = 'rotate(' + [-8, 5, -4, 7][i] + 'deg)';
      this.a(el, [{ opacity: 1, transform: own }, { opacity: 1, transform: to, offset: 0.8 }, { opacity: 0, transform: to }], 470, i * 45, POP);
    });
    const logo = one(k, 'logo'), [r, el] = o.title;
    if (logo && r.w) {
      const t = this.at(logo), s = t.h / r.h; el.classList.add('fxg');
      el.style.cssText += `;position:absolute;margin:0;white-space:nowrap;transition:none;transform-origin:0 0;left:${r.x}px;top:${r.y}px`; this.add(el);
      const to = `translate(${t.x - r.x}px,${t.y - r.y}px) scale(${s})`;
      this.a(el, [{ opacity: 1, transform: 'none' }, { opacity: 1, transform: to, offset: 0.85 }, { opacity: 0, transform: to }], 440, 40);
      this.a(logo, [{ opacity: 0 }, { opacity: 1 }], 90, 400);
    }
  }
  t_open() { const k = this.kid(); this.enterPack(k, 160); }
  t_close() { const k = this.kid(); this.hop(all(k, 'card'), 90, 35, 'translateY(20px) scale(.96)', 300); }
  enterPack(k, delay) {
    const parts = this.panes(k); this.in([this.hdr(k), ...parts.frame], 200, 220 * delay / 160); this.hop(parts.cards, delay, 60);
  }
  // Below the header of a pack: the cards that move, and what stays put around them.
  panes(k) {
    const strip = one(k, 'strip');
    if (strip) return { strip, cards: this.seen([...strip.children]), frame: [one(k, 'foot')].filter(Boolean) };
    const b = this.body(k); return { strip: null, frame: [], cards: b.length === 1 && b[0].children.length > 1 ? [...b[0].children] : b };
  }
  t_zoom(o) {
    const k = this.kid(), g = this.add(o.old), board = one(k, 'board'); this.out(g, 160);
    const c = this.card(g, o.b.pid), p = c && one(c, 'pic'); if (p) p.style.visibility = 'hidden';
    this.in(this.hdr(k), 200, 160); this.in(one(k, 'frame'), 200, 200);
    if (board && o.from) {
      const d = this.add(this.flyer(board)), r = this.at(board), E = 'cubic-bezier(.3,.1,.3,1)';
      this.a(d, [{ opacity: 1, transform: this.box(d, o.from), easing: E }, { opacity: 1, transform: this.box(d, r, 1.0105), offset: 0.6 }, { opacity: 1, transform: this.box(d, r), offset: 0.72 }, { opacity: 0, transform: this.box(d, r) }], 560, 30);
    }
    this.a(one(k, 'tray'), [{ opacity: 0, transform: 'translateX(120px)' }, { opacity: 1, transform: 'none' }], 320, 200, POP);
    this.pieces(k, 340);
  }
  pieces(k, delay) { this.hop(all(k, 'piece').slice(0, 5), delay, 60, 'scale(.4)', 300); }
  t_solved(o) {
    const k = this.kid(), g = this.add(o.old), pic = one(k, 'pic'), E = 'cubic-bezier(.4,0,.2,1)';
    const tr = one(g, 'tray'); this.a(tr, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(200px)' }], 220, 120);
    this.out([one(g, 'frame'), this.hdr(g)].filter(Boolean), 220, 220); all(g, 'board').forEach((x) => { x.style.visibility = 'hidden'; });
    this.in(this.hdr(k), 200, 240); this.in(one(k, 'panel'), 140, 100);
    if (o.pic && pic) {
      const d = this.add(o.pic), r = this.at(pic); if (d._lines) this.out(d._lines, 200);
      this.a(d, [{ transform: this.box(d, o.from), easing: E }, { transform: this.box(d, o.from, 1.03), offset: 0.28, easing: E }, { transform: this.box(d, r), offset: 0.8 }, { transform: this.box(d, r) }], 700);
      this.a(pic, [{ opacity: 0, transform: 'none' }, { opacity: 0, transform: 'none', offset: 0.99 }, { opacity: 1, transform: 'none' }], 560);
    }
    const side = [...one(k, 'side').children]; const stars = one(k, 'stars');
    if (stars) this.hop([...stars.children], 460, 90, 'scale(.3) rotate(-25deg)', 340);
    const h = side.find((x) => x.tagName === 'H2'); this.hop(h, 700, 0, 'scale(.7)', 300);
    this.hop(side.slice(side.indexOf(h) + 1).filter((x) => x.dataset.m !== 'best'), 820, 60, 'translateY(24px)', 280);
  }
  t_next(o) {
    const k = this.kid(), g = this.add(o.old), W = 1160 + this.side(); this.out(this.hdr(g), 160);
    this.body(g).forEach((x) => this.a(x, [{ transform: 'none' }, { transform: `translateX(${-W}px)` }], 380, 0, 'cubic-bezier(.5,0,.3,1)'));
    this.in(this.hdr(k), 200, 160); const t = [{ transform: `translateX(${W}px)` }, { transform: 'none' }];
    this.a(one(k, 'frame'), t, 420, 20, TURN); this.a(one(k, 'tray'), t, 440, 70, TURN); this.pieces(k, 380);
  }
  t_back(o) {
    const k = this.kid(), g = this.add(o.old), P = this.panes(k), c = this.card(k, o.a.pid), pic = c && one(c, 'pic'), here = pic && this.seen([pic]).length;
    this.out(this.hdr(g), 120); this.out(all(g, 'piece'), 120); const tr = one(g, 'tray');
    if (tr) this.a(tr, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(120px)' }], 180);
    this.out(this.body(g), 170);
    if (o.pic && here) {
      const d = this.add(o.pic), r = this.at(pic); if (d._lines) d._lines.remove();
      this.a(d, [{ opacity: 0, transform: this.box(d, o.from) }, { opacity: 1, transform: this.box(d, o.from, 0.8), offset: 0.2 }, { opacity: 1, transform: this.box(d, r), offset: 0.85 }, { opacity: 0, transform: this.box(d, r) }], 340);
    }
    this.in([this.hdr(k), P.strip, ...P.frame].filter(Boolean), 180, 100); if (!P.strip) this.hop(P.cards, 120, 40);
  }
  t_deal(o) {
    const k = this.kid(), again = o.a.screen === 'match'; if (!again) { this.out(this.add(o.old), 150); this.in([this.hdr(k), one(k, 'side')], 220, 80); }
    const cards = [...one(k, 'grid').children], box = one(k, 'grid').getBoundingClientRect(), n = cards.length, s = box.width / one(k, 'grid').offsetWidth || 1;
    const gap = Math.min(32, 384 / n);// 12 cards or 36, the deal takes the same time
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect(); const x = (box.left + box.width / 2 - r.left - r.width / 2) / s, y = (box.bottom + 160 * s - r.top) / s;
      this.a(c, [{ opacity: 0, transform: `translate(${x}px,${y}px) rotate(${i % 2 ? -14 : 12}deg) scale(.8)` }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: 'none' }], 340, 80 + i * gap, POP);
    });
  }
  t_tabs(o) {
    const k = this.kid(), pill = one(k, 'pill'), on = pill && pill.parentNode.querySelector('[aria-checked="true"]');
    if (on && o.pill) {
      const t = this.at(on), p = this.at(pill.parentNode), f = (r) => ({ transform: `translate(${r.x - p.x}px,${r.y - p.y}px)`, width: r.w + 'px', height: r.h + 'px', opacity: 1 });
      this.a(pill, [f(o.pill), f(t)], 320, 0, POP, true);
      const seg = pill.parentNode; seg.classList.add('segrun'); this.job.undo = () => seg.classList.remove('segrun');// the sliding pill stands in for the button's own
    }
    if (o.a.screen === 'home') { this.hop(all(k, 'dots'), 60, 40, 'scale(.8)', 280); return; }
    const dir = TABS.indexOf(o.b.game) > TABS.indexOf(o.a.game) ? 1 : -1, g = this.add(o.old); this.hdr(g).style.visibility = 'hidden';
    const A = this.panes(g), B = this.panes(k); if (A.strip && B.strip) { A.strip.style.background = 'none'; A.strip.style.borderColor = 'transparent'; A.frame.forEach((x) => { x.style.visibility = 'hidden'; }); }
    else { if (A.strip) this.out([A.strip, ...A.frame], 180); if (B.strip) this.in([B.strip, ...B.frame], 200); }
    A.cards.forEach((c, i) => this.a(c, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-90 * dir}px)` }], 180, (dir > 0 ? i : A.cards.length - 1 - i) * 18, 'ease-in'));
    const list = dir > 0 ? B.cards : B.cards.slice().reverse(); this.hop(list, 110, 40, `translateX(${130 * dir}px)`, 340);
  }
  // ---- windows (About, the progress table, Quick Solve): a copy shrinks away after the real one is gone ----
  closing() {
    const w = this.root.querySelector(':scope > .fxwin'); if (!w || !this.layer || calm()) return null; const c = this.copy(w); c.classList.add('fxg');
    return () => { const keep = this.job, job = { anims: [], els: [] }; this.job = job; this.jobs.add(job); this.add(c); this.out(c, 160); this.a(c.firstElementChild, [{ transform: 'none' }, { transform: 'scale(.9)' }], 160, 0, 'ease-in'); this.job = keep; Promise.all(job.anims.map((x) => x.finished)).then(() => this.end(job), () => this.end(job)); };
  }
}

// While a View Transition runs the browser gives taps to the page itself, not to the buttons. A quick tap ends the transition and goes to what is under the finger.
export function tapThrough(t) {
  const de = document.documentElement;
  const tap = (e) => { if (e.target !== de) return; off(); t.skipTransition(); t.finished.catch(() => {}).then(() => { const b = document.elementFromPoint(e.clientX, e.clientY); if (b && b !== de && b.click) b.click(); }); };
  const off = () => document.removeEventListener('click', tap, true);
  document.addEventListener('click', tap, true); t.finished.catch(() => {}).then(off);
}

// Home <-> pack: the new scenery opens in a circle out of the card that was tapped, and closes back into it.
// from = the card (Home). change() draws the new screen and answers when it is there. Returns false when the browser can't.
export function circle(kind, cardOf, change) {
  if (!document.startViewTransition || calm()) return false;
  const mid = (el) => { const r = el && el.getBoundingClientRect(); return r && r.width ? [r.left + r.width / 2, r.top + r.height / 2] : [innerWidth / 2, innerHeight / 2]; };
  const de = document.documentElement, cls = 'vt-' + kind; let c = kind === 'open' ? mid(cardOf()) : null;
  de.classList.add(cls);
  let t; try { t = document.startViewTransition(change); } catch (e) { de.classList.remove(cls); return false; }
  tapThrough(t);
  const R = (x, y) => Math.ceil(Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))) + 4;
  t.ready.then(() => {
    if (kind === 'open') {
      const [x, y] = c; de.animate({ clipPath: [`circle(${Math.round(innerWidth * 0.05)}px at ${x}px ${y}px)`, `circle(${R(x, y)}px at ${x}px ${y}px)`] }, { duration: 480, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' });
      de.animate({ transform: ['none', 'scale(1.06)'], transformOrigin: [`${x}px ${y}px`, `${x}px ${y}px`] }, { duration: 480, easing: 'ease-in', fill: 'both', pseudoElement: '::view-transition-old(root)' });
    } else if (kind === 'close') {
      const [x, y] = mid(cardOf()); de.animate({ clipPath: [`circle(${R(x, y)}px at ${x}px ${y}px)`, `circle(0px at ${x}px ${y}px)`] }, { duration: 400, easing: 'cubic-bezier(.5,0,.4,1)', fill: 'both', pseudoElement: '::view-transition-old(root)' });
    } else {// page: Next Puzzle in another pack
      de.animate({ transform: ['none', 'translateX(-100%)'] }, { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both', pseudoElement: '::view-transition-old(root)' });
      de.animate({ transform: ['translateX(100%)', 'none'] }, { duration: 420, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'both', pseudoElement: '::view-transition-new(root)' });
    }
  }).catch(() => {});
  t.finished.catch(() => {}).then(() => de.classList.remove(cls));
  return true;
}
