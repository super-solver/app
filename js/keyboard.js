// The on-screen keyboard (Ross 12-23): the screens keep their size while it is open, and the field being typed in moves above it together with its buttons.
// iPadOS and iOS shrink the visual viewport for the keyboard, and fit() in app.js would shrink the whole stage with it.
// Markup: data-kb-sheet = the window that moves; data-kb-field = the field's block; data-kb-foot = its buttons, placed right under the field while typing
// (.kb rules in css/app.css).
const TEXT = 'input:not([type]),input[type=text],input[type=search],textarea';
const root = document.documentElement, vv = window.visualViewport;
let field = null, full = 0, width = 0, timer = 0, guess = 0;

export const typing = () => !!field;
// fit() skips the visual viewport while typing, unless the device was turned
export const sameWidth = () => window.innerWidth === width;

const place = () => {
  if (!field) return;
  const sheet = field.closest('[data-kb-sheet]'); if (!sheet) return;
  const top = vv ? vv.offsetTop : 0, open = vv && full - vv.height > 80;
  // before the keyboard is up, move for the tallest one, so the system has no reason to scroll the page
  const bottom = open ? top + vv.height : guess ? full * .42 : 0;
  if (!bottom) { root.classList.remove('kb'); return; }
  const block = field.closest('[data-kb-field]'), foot = sheet.querySelector('[data-kb-foot]');
  root.style.setProperty('--kb-foot', (block.offsetTop + block.offsetHeight + 16) + 'px'); root.style.setProperty('--kb-w', block.offsetWidth + 'px'); root.classList.add('kb');
  const scale = sheet.getBoundingClientRect().height / sheet.offsetHeight || 1, now = parseFloat((getComputedStyle(sheet).translate || '').split(' ')[1]) || 0;
  const down = (foot || block).getBoundingClientRect().bottom - now * scale, up = block.getBoundingClientRect().top - now * scale;
  // the buttons end 12 px above the keyboard; if that is too tight, the field wins
  const move = Math.max(Math.min(0, bottom - 12 - down), Math.min(0, top + 6 - up));
  root.style.setProperty('--kb-y', (move / scale).toFixed(1) + 'px');
};

export function watchKeyboard(fit) {
  const done = () => { field = null; guess = 0; clearTimeout(timer); root.classList.remove('kb'); window.scrollTo(0, 0); fit(); };
  document.addEventListener('focusin', (e) => {
    if (!e.target.matches || !e.target.matches(TEXT)) return;
    clearTimeout(timer);
    if (!field) { full = vv ? vv.height : window.innerHeight; width = window.innerWidth; }
    field = e.target; guess = navigator.maxTouchPoints > 0 ? 1 : 0; place();
    timer = setTimeout(() => { guess = 0; place(); }, 900);   // no keyboard came up (one is attached): back to normal
  });
  document.addEventListener('focusout', (e) => {
    if (e.target !== field) return;
    clearTimeout(timer);
    // wait for a tap on Save to land and for the keyboard to slide away, so nothing jumps
    const t0 = Date.now(), wait = () => { if (vv && full - vv.height > 80 && Date.now() - t0 < 1200 && sameWidth()) timer = setTimeout(wait, 60); else done(); };
    timer = setTimeout(wait, 250);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === field && field.tagName === 'INPUT') field.blur(); });
  const move = () => { if (field) { if (!sameWidth()) { width = window.innerWidth; full = window.innerHeight; fit(); } place(); } };
  if (vv) { vv.addEventListener('resize', move); vv.addEventListener('scroll', move); }
  window.addEventListener('orientationchange', () => setTimeout(move, 350));
}
