import { h, render } from './vendor/preact.module.js';
import Main, { setShapes } from './Main.js';
import { measure } from './wide.js';
import { EXTRAS, loadExtras } from './extras.js';
import { store } from './dc.js';
import { typing, keepSize, watchKeyboard } from './keyboard.js';

// The screens are designed at 1133x744, the iPad mini's landscape size. Scale to fit anything else; much wider screens get the wide layout (js/wide.js).
const stage = document.getElementById('stage');
// iPadOS always shows the status bar (clock, battery) over home screen web apps. Keep the screen below it.
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;top:0;left:0;height:env(safe-area-inset-top,0px);width:0;visibility:hidden';
document.body.appendChild(probe);
// The part of a wide screen the camera takes, on whichever side it is
const side = document.createElement('div');
side.style.cssText = 'position:fixed;top:0;left:0;height:0;width:max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px));visibility:hidden';
document.body.appendChild(side);
function fit() {
  if (keepSize()) return;   // the on-screen keyboard is open, or closed without giving the height back
  const top = probe.getBoundingClientRect().height || 0;
  // iPhone home-screen apps can report innerHeight taller than the screen in landscape, which cut off the bottom.
  // Take the smallest honest height: window, visual viewport, and the screen's short side when landscape.
  const vv = window.visualViewport;
  let vh = window.innerHeight;
  if (vv && vv.height && !typing()) vh = Math.min(vh, vv.height);
  if (window.innerWidth > window.innerHeight && screen.width && screen.height) vh = Math.min(vh, Math.min(screen.width, screen.height));
  const H = vh - top;
  const s = Math.min(window.innerWidth / 1133, H / 744);
  stage.style.top = (top + H / 2) + 'px';
  stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  if (measure(window.innerWidth, H, side.getBoundingClientRect().width || 0)) window.dispatchEvent(new Event('ss-wide'));
}
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => { fit(); setTimeout(fit, 300); setTimeout(fit, 800); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
watchKeyboard(fit);
fit();

// Piece outlines for every puzzle and the extra packs on this device, then the screens.
Promise.all([fetch('data/shapes.json').then((r) => r.json()), EXTRAS.length ? loadExtras(store.get('app', {}).ex || {}) : null]).then(([s]) => {
  setShapes(s);
  render(h(Main, {}), stage);
});

// Ask Safari to keep our storage even when the iPad runs low on space.
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// Offline + updates. A new version waits until a grown-up taps "update ready" in settings (same as Peck & Say).
if ('serviceWorker' in navigator && !/[?&]nosw\b/.test(location.search)) {
  navigator.serviceWorker.register('sw.js').then((reg) => {
    const ready = (w) => {
      window.SS_UPDATE = () => { w.postMessage('skipWaiting'); };
      window.dispatchEvent(new Event('ss-update'));
    };
    if (reg.waiting && navigator.serviceWorker.controller) ready(reg.waiting);
    window.SS_CHECK = () => reg.update().then(() => new Promise((res) => {
      const w = reg.installing; if (!w) { res(); return; }
      w.addEventListener('statechange', () => { if (w.state !== 'installing') res(); });
    }));
    reg.update().catch(() => {});
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ready(w); });
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloading) { reloading = true; location.reload(); } });
}

// No pinch-zoom or double-tap zoom.
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
