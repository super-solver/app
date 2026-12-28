// Screen transitions (0.5.0; moves redone in 0.5.1): short and springy, all well under a second.
// The style (Ross 12-27): things hop, pop and get dealt. No Material Design motion: nothing grows out of a card or shrinks back into one, no
// picture flies from screen to screen, no page or tab slides sideways, no sliding pill, no ripples, no cubic-bezier(.4,0,.2,1).
// How it works: just before a screen changes, a still copy ("ghost") of the old screen is put in the empty .fxl layer that lies over the
// app (Moves.layer). The new screen is drawn at once and can be used at once; the copy fades off it while the new parts hop in, and the copy
// is removed. Nothing here changes the app's state, and the copies never take taps. Parts are found by their data-m names in Main.js.
// When the scenery changes too (another pack's look), the browser's own crossfade shows the old screen instead of a copy (Main.crossfade).
// With Reduce Motion on nothing here runs: the screens just change.
const POP = 'cubic-bezier(.3,1.35,.5,1)';
const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
export const calm = () => !!(mq && mq.matches);

const PLAY = { puzzle: 1, slider: 1 };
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
  copy(el) {
    const c = el.cloneNode(true);
    const A = [el, ...el.querySelectorAll('.noscroll')], B = [c, ...c.querySelectorAll('.noscroll')];
    c._scroll = A.map((x, i) => [B[i], x.scrollLeft, x.scrollTop]);
    // The copy must look exactly like the screen it covers (0.5.1). Its animations are off, so whatever is moving or has moved keeps the place and
    // fade it has now; and the round top buttons are colored by their labels, which the copy loses below, so they keep their colors by hand.
    const from = [el, ...el.querySelectorAll('*')], to = [c, ...c.querySelectorAll('*')], at = new Map(from.map((x, i) => [x, to[i]]));
    const moving = el.getAnimations ? new Set(el.getAnimations({ subtree: true }).filter((x) => x.effect && !x.effect.pseudoElement).map((x) => x.effect.target)) : [];
    [...moving].map((x) => { const s = getComputedStyle(x); return [at.get(x), s.transform, s.opacity]; }).forEach(([x, t, o]) => { if (x) { x.style.transform = t; x.style.opacity = o; } });
    from.forEach((x, i) => { if (x.matches('.hdr > button')) { const s = getComputedStyle(x); to[i].style.setProperty('background', s.backgroundColor, 'important'); to[i].style.setProperty('box-shadow', s.boxShadow, 'important'); } });
    [c, ...c.querySelectorAll('[aria-label]')].forEach((x) => x.removeAttribute('aria-label'));
    return c;
  }
  put(el) { this.layer.appendChild(el); (el._scroll || []).forEach(([x, l, t]) => { x.scrollLeft = l; x.scrollTop = t; }); return el; }
  // ---- one transition ----
  // before(): call while the old screen is still drawn. Returns play(), to call once the new one is, or null.
  // fades: the browser crossfades the whole screen, so no copy is needed.
  before(kind, a, b, fades) {
    this.stop(); const k = this.kid();
    if (!kind || !k || !this.layer || calm()) return null;
    const o = { a, b };
    if (!fades) { o.old = this.copy(k); o.old.classList.add('fxg'); o.old.classList.remove('pk-fade'); }
    return () => this.run(() => this['t_' + kind](o));
  }
  run(f) {
    const job = { anims: [], els: [] }; this.job = job; this.jobs.add(job);
    const k = this.kid(); if (k) k.style.animation = 'none';// this screen's entrance is ours, not the plain fade
    try { f(); } catch (e) { this.end(job); return; }
    Promise.all(job.anims.map((x) => x.finished)).then(() => this.end(job), () => this.end(job));
    job.t = setTimeout(() => this.end(job), 2500);
  }
  end(job) { clearTimeout(job.t); this.jobs.delete(job); job.anims.forEach((x) => { try { x.cancel(); } catch (e) {} }); job.els.forEach((x) => x.remove()); }
  stop() { [...this.jobs].forEach((j) => this.end(j)); }
  add(el) { this.job.els.push(el); return this.put(el); }
  // fill: a ghost keeps its last frame until it is removed; a live part goes back to its own style by itself.
  a(el, frames, ms, delay = 0, easing = 'linear') {
    if (!el) return; const ghost = !!el.closest('.fxl');
    this.job.anims.push(el.animate(frames, { duration: ms, delay, easing, fill: ghost ? 'both' : 'backwards' }));
  }
  in(els, ms, delay = 0) { [].concat(els).forEach((e) => this.a(e, [{ opacity: 0 }, { opacity: 1 }], ms, delay, 'ease-out')); }
  out(els, ms, delay = 0) { [].concat(els).forEach((e) => this.a(e, [{ opacity: 1 }, { opacity: 0 }], ms, delay, 'ease-out')); }
  hop(els, delay, gap, from = 'translateY(46px) scale(.9)', ms = 360) {
    [].concat(els).filter(Boolean).forEach((e, i) => this.a(e, [{ opacity: 0, transform: from }, { opacity: 1, offset: 0.45 }, { opacity: 1, transform: 'none' }], ms, delay + i * gap, POP));
  }
  // ---- parts ----
  // cards on screen, left to right (a strip of 24 has at most 4 in view)
  seen(els) { return els.filter((e) => { const r = e.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth; }); }
  hdr(k) { return k && k.querySelector(':scope > .hdr'); }
  body(k) { return [...k.children].filter((x) => !x.classList.contains('hdr')); }
  // Below the header of a pack: the cards that move, and what stays put around them.
  panes(k) {
    const strip = one(k, 'strip');
    if (strip) return { cards: this.seen([...strip.children]), frame: [strip, one(k, 'foot')].filter(Boolean) };
    const b = this.body(k); return { frame: [], cards: b.length === 1 && b[0].children.length > 1 ? [...b[0].children] : b };
  }
  // The old screen fades off the new one, which is there from the first moment: the screen is never empty in between.
  leave(o, ms = 160) { if (o.old) this.out(this.add(o.old), ms); }
  pieces(k, delay) { this.hop(all(k, 'piece').slice(0, 5), delay, 50, 'scale(.4)', 300); }
  // ---- the transitions ----
  t_start(o) { this.t_close(o, 45, 'translateY(60px) scale(.9)'); this.hop(one(this.kid(), 'logo'), 60, 0, 'scale(.6)', 380); }
  // to Home
  t_close(o, gap = 25, from = 'translateY(16px) scale(.96)') {
    const k = this.kid(); this.leave(o); this.in(this.hdr(k), 120);
    this.hop([...all(k, 'card'), one(k, 'mine')], 0, gap, from, gap > 30 ? 360 : 260);
  }
  // Home to a pack: its cards hop in one by one
  t_open(o) { const k = this.kid(), P = this.panes(k); this.leave(o); this.in([this.hdr(k), ...P.frame], 140); this.hop(P.cards, 40, 50); }
  // to a puzzle: the board hops up, then the tray, then the pieces pop
  t_zoom(o) {
    const k = this.kid(); this.leave(o); this.in(this.hdr(k), 120);
    this.hop([one(k, 'frame'), one(k, 'tray')], 0, 70, 'translateY(60px) scale(.94)', 380); this.pieces(k, 260);
  }
  t_next(o) { this.t_zoom(o); }
  t_solved(o) {
    const k = this.kid(); this.leave(o, 180); this.in(this.hdr(k), 120); this.in(one(k, 'panel'), 120);
    this.hop(one(k, 'pic'), 60, 0, 'scale(.82) rotate(-3deg)', 420);
    const side = [...one(k, 'side').children], stars = one(k, 'stars');
    if (stars) this.hop([...stars.children], 320, 90, 'scale(.3) rotate(-25deg)', 340);
    const h = side.find((x) => x.tagName === 'H2'); this.hop(h, 560, 0, 'scale(.7)', 300);
    this.hop(side.slice(side.indexOf(h) + 1).filter((x) => x.dataset.m !== 'best'), 680, 60, 'translateY(24px)', 280);
  }
  // Back to the pack: quick and simple
  t_back(o) { const k = this.kid(), P = this.panes(k); this.leave(o); this.in([this.hdr(k), ...P.frame], 120); this.hop(P.cards, 0, 25, 'translateY(16px) scale(.96)', 260); }
  t_deal(o) {
    const k = this.kid(), again = o.a.screen === 'match'; if (!again) { this.leave(o); this.in([this.hdr(k), one(k, 'side')], 160); }
    const cards = [...one(k, 'grid').children], box = one(k, 'grid').getBoundingClientRect(), n = cards.length, s = box.width / one(k, 'grid').offsetWidth || 1;
    const gap = Math.min(32, 384 / n);// 12 cards or 36, the deal takes the same time
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect(); const x = (box.left + box.width / 2 - r.left - r.width / 2) / s, y = (box.bottom + 160 * s - r.top) / s;
      this.a(c, [{ opacity: 0, transform: `translate(${x}px,${y}px) rotate(${i % 2 ? -14 : 12}deg) scale(.8)` }, { opacity: 1, offset: 0.2 }, { opacity: 1, transform: 'none' }], 340, 30 + i * gap, POP);
    });
  }
  // Jigsaw / Sliders / Match: the header stays, the cards pop in place
  t_tabs(o) {
    const k = this.kid(); if (o.a.screen === 'home') { this.hop(all(k, 'dots'), 0, 40, 'scale(.8)', 280); return; }
    const P = this.panes(k); this.leave(o, 120); this.hdr(o.old).style.visibility = 'hidden'; this.in(P.frame, 100); this.hop(P.cards, 0, 35, 'scale(.86)', 300);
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
