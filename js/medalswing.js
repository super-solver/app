// How the Superstar medal (Ross 12-28) drops in on ribbons that run off the top of the screen, swings to rest and keeps a very small sway.
// Worked out from gravity, the ribbon's tug, a pendulum and the medal rocking on its ribbon; tune the numbers here.
// Every frame is set from here, not by CSS animations: in 0.5.50 the drop and the sway were two CSS animations on one element, and on Ross's iPhone the medal hung still.
import { calm } from './moves.js';

const L = 540, T0 = 1.7, w = 2 * Math.PI / T0, g = w * w * L;    // units = the medal drawing's own; the pivot is 540 above the medal's center
const DROP = 720, TH0 = 11 * Math.PI / 180, PH0 = -7 * Math.PI / 180;
const KR = 35 ** 2, CR = 2 * .7 * 35;                            // the ribbon pulling tight: stiff, well damped, pulls only (never pushes)
const C = .36, REST = Math.PI / 180;                             // air damping, and the small sway that never quite stops
const D = 112, W2 = g * D / (1.5 * D * D), KC = 30, CC = 2.2;    // the medal rocking on its ring
const WAIT = 350, HZ = 60, END = 16, SUB = 40, DEG = 180 / Math.PI;

let made = null;
// [height, swing, rock] at 60 a second. The last swing repeats, so the sway goes on without a seam.
export function frames() {
  if (made) return made;
  const dt = 1 / (HZ * SUB), F = [], y0 = g / KR; let y = -DROP, vy = 0, th = TH0, vt = 0, al = TH0 + PH0, va = 0, land = false;
  for (let i = 0; i < END * HZ * SUB; i++) {
    if (i % SUB === 0) F.push([y - y0, th * DEG, (al - th) * DEG]);
    const pull = y > 0 ? Math.max(0, KR * y + CR * vy) : 0;
    vy += (g * (land ? Math.cos(th) : 1) - pull) * dt; y += vy * dt;
    if (!land && y >= 0) land = true;
    let at = 0, aa = 0;
    if (land) {                                                  // damping eases off as the swing gets down to the resting sway
      const E = Math.hypot(th, vt / w), cd = 2 * C * (1 - Math.min(1, REST / Math.max(E, 1e-6)) ** 2);
      at = -(g / L) * Math.sin(th) - cd * vt;
      aa = -W2 * Math.sin(al) - (L - D) / (1.5 * D) * at * Math.cos(al - th) - KC * (al - th) - CC * (va - vt);
    }
    vt += at * dt; th += vt * dt; va += aa * dt; al += va * dt;
  }
  return (made = F);
}
export function pose(ms) {
  const F = frames(), turn = T0 * HZ, last = F.length - 2; let n = Math.max(0, (ms - WAIT) / 1000 * HZ);
  if (n > last) n = last - turn + ((n - last) % turn);
  const i = Math.floor(n), f = n - i, a = F[i], b = F[i + 1];
  return a.map((v, k) => v + (b[k] - v) * f);
}
// The rays: they fade and grow in once, then turn at one steady speed for as long as the screen is open. [turn, size, opacity]
// (The old animation played its fade-in again every 20 seconds, which showed as a hitch.)
export function rays(ms) {
  const t = Math.max(0, ms - 720) / 1000, k = 1 - (1 - Math.min(1, t / 2)) ** 3;
  return [(t * 20) % 360, .6 + .4 * k, k];
}
export function put(el, ms) {
  const [y, swing, rock] = pose(ms), disc = el.querySelector('.mrock');
  el.style.transform = 'rotate(' + swing.toFixed(3) + 'deg) translateY(' + y.toFixed(2) + 'px)';
  if (disc) disc.style.transform = 'rotate(' + rock.toFixed(3) + 'deg)';
  const R = el.closest('[role=dialog]')?.querySelector('.mrays');
  if (R) { const [turn, size, op] = rays(ms); R.style.transform = 'rotate(' + turn.toFixed(2) + 'deg) scale(' + size.toFixed(3) + ')'; R.style.opacity = op.toFixed(3); }
}
let raf = 0;
// The ref of .min: starts when the medal is drawn and stops when it goes. With Reduce Motion the medal hangs still.
export function swing(el) {
  cancelAnimationFrame(raf); if (!el || calm()) return;
  let t0 = 0; put(el, 0);
  const step = (t) => { if (!el.isConnected) return; if (!t0) t0 = t; put(el, t - t0); raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
}
