import { h, render } from './vendor/preact.module.js';
import Main, { setShapes } from './Main.js';

// The screens are designed at 1133x744, the iPad mini's landscape size. Scale to fit anything else.
const stage = document.getElementById('stage');
// iPadOS always shows the status bar (clock, battery) over home screen web apps. Keep the screen below it.
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;top:0;left:0;height:env(safe-area-inset-top,0px);width:0;visibility:hidden';
document.body.appendChild(probe);
function fit() {
  const top = probe.getBoundingClientRect().height || 0;
  const H = window.innerHeight - top;
  const s = Math.min(window.innerWidth / 1133, H / 744);
  stage.style.top = (top + H / 2) + 'px';
  stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
}
window.addEventListener('resize', fit);
fit();

// The turn-sideways prompt names the device in hand. iPadOS reports itself as a Mac, so a touch screen tells them apart.
(function () {
  const ua = navigator.userAgent;
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const name = ipad ? 'iPad' : /iPhone|iPod/.test(ua) ? 'iPhone' : 'Device'; // Ross 13-Dec: non-Apple devices get the generic word
  const t = document.getElementById('rot-title'); if (t) t.textContent = 'Turn Your ' + name + ' Sideways';
  if (ipad) { // a wider, shorter tablet; no phone camera bar
    const b = document.getElementById('rot-body'), c = document.getElementById('rot-cam');
    if (b) { b.setAttribute('x', '22'); b.setAttribute('y', '14'); b.setAttribute('width', '52'); b.setAttribute('height', '68'); b.setAttribute('rx', '7'); }
    if (c) c.style.display = 'none';
  }
})();

// Piece outlines for every puzzle, then the screens.
fetch('data/shapes.json').then((r) => r.json()).then((s) => {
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
