// New Best Record! (0.5.0, Ross 12-27, canvas P22 A): the lowest number of moves (Sliders) or turns (Match), kept for every puzzle at every level.
// Saved as st.best = {sl: {'farm:3|easy': 12}, mt: {'farm|small': 9}}. Match has no single puzzle, so its record belongs to the pack and the board size.
// The first solve only saves. A tie is not a new best. Quick Solve never gets here.
import { html } from './dc.js';

export function record(best, kind, key, n) {
  const was = ((best || {})[kind] || {})[key];
  const isNew = was != null && n < was;
  const next = was == null || isNew ? Object.assign({}, best, { [kind]: Object.assign({}, (best || {})[kind], { [key]: n }) }) : best;
  return { best: next, res: { n, was: was == null ? null : was, isNew } };
}
// The same records without the ones whose key matches (a deleted puzzle, a reset pack).
export function dropBest(best, kind, match) {
  const src = (best || {})[kind]; if (!src) return best;
  const keep = {}; Object.keys(src).forEach((k) => { if (!match(k)) keep[k] = src[k]; });
  return Object.assign({}, best, { [kind]: keep });
}
export const count = (n, unit) => n + ' ' + unit + (n === 1 ? '' : 's');

const STAR = html`<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l3 6.1 6.7 1-4.9 4.7 1.2 6.7-6-3.2-6 3.2 1.2-6.7L2.3 9.3l6.7-1z" style="fill: #FFF6D0; stroke: #A8720E; stroke-width: 1.4px; stroke-linejoin: round"></path></svg>`;
const SPARK = html`<svg width="100%" height="100%" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" style="fill: #F2B632"></path></svg>`;
const SPARKS = [['-20px', '-10px', 18], ['calc(100% - 2px)', '-14px', 22], ['-12px', '30px', 13], ['calc(100% + 4px)', '26px', 15]];

// r = the result of record(); unit = 'move' or 'turn'
export function BestLine({ r, unit, small }) {
  if (!r) return null;
  const line = (t) => html`<span class="bestnote" style="font-size: ${small ? 18 : 19}px; font-weight: 600; color: var(--muted); text-align: center">${t}</span>`;
  if (!r.isNew) return html`<div class="bestline" data-m="best">${line(r.was == null ? count(r.n, unit) : count(r.n, unit) + ' · Best ' + r.was)}</div>`;
  return html`<div class="bestline isnew" data-m="best"><span class="bestchip" style="font-size: ${small ? 17 : 18}px"><span class="bestface">${STAR}New Best Record!<i class="bestshine"></i></span>${SPARKS.map(([x, y, z], i) => html`<i class="bestspark" aria-hidden="true" style="left: ${x}; top: ${y}; width: ${z}px; height: ${z}px; animation-delay: ${1.25 + i * 0.11}s">${SPARK}</i>`)}</span>${line(count(r.n, unit) + ', was ' + r.was)}</div>`;
}
