// The round level mark (Ross 12-22, 0.4.1): one drawing for the Home pack circles, the progress table and the level picker on the puzzle cards.
// A circle in the level's color with a white check (Easy, Medium, Hard) or a white star (Superstar). The picker always shows the star (mark="star")
// and adds a small check badge once the level is solved (done). Supernova is a night-violet circle with a glowing star (canvas P1).
import { html } from './dc.js';
export const LVC = { easy: '#3D9B5A', med: '#3B7DD8', hard: '#8B5CF6', star: '#F2B01E', nova: '#7C4DFF' };
const CHECK = 'M5 12.5l4.5 4.5L19 7.5';
const STAR = 'M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3-4.8-4.3 6.4-.7z';
const NOVA = () => html`<defs><radialGradient id="ldn" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFFFFF"></stop><stop offset=".38" stop-color="#FFC9F1"></stop><stop offset=".75" stop-color="#B07CFF"></stop><stop offset="1" stop-color="#7C4DFF" stop-opacity="0"></stop></radialGradient></defs><path d="M16 0.5 L18.2 13.8 L31.5 16 L18.2 18.2 L16 31.5 L13.8 18.2 L0.5 16 L13.8 13.8 Z" style="fill: #A98CFF"></path><path d="M16 5 L17.4 14.6 L27 16 L17.4 17.4 L16 27 L14.6 17.4 L5 16 L14.6 14.6 Z" transform="rotate(45 16 16)" style="fill: #5FE1FF"></path><ellipse cx="16" cy="16" rx="13" ry="4.2" transform="rotate(-24 16 16)" style="fill: none; stroke: #5FE1FF; stroke-width: 1.6px" opacity=".9"></ellipse><circle cx="16" cy="16" r="7.5" style="fill: url(#ldn)"></circle>`;
const icon = (d, z) => html`<svg class="ld" width=${z} height=${z} viewBox="0 0 24 24" aria-hidden="true" style="display: block"><path d=${d} style=${d === STAR ? 'fill: #FFFFFF' : 'fill: none; stroke: #FFFFFF; stroke-width: 4.5px; stroke-linecap: round; stroke-linejoin: round'}></path></svg>`;
// l: level key, or '' for an empty ring
export function LevelDot({ l, size, mark, done, op }) {
  const z = size, b = z > 26 ? 18 : 15, star = mark === 'star' || l === 'star';
  const bg = !l ? 'transparent' : l === 'nova' ? 'radial-gradient(circle, #4A2FB5 35%, #24165E)' : LVC[l];
  const sh = !l ? 'inset 0 0 0 2px color-mix(in srgb, var(--ink) 45%, transparent)' : l === 'nova' ? '0 0 0 ' + (z > 26 ? 2 : 1.5) + 'px #5FE1FF, 0 0 ' + Math.round(z / 3) + 'px rgba(150,110,255,.9)' : '0 0 0 2px var(--card)';
  return html`<span aria-hidden="true" style="position: relative; flex: none; display: inline-flex; align-items: center; justify-content: center; vertical-align: middle; width: ${z}px; height: ${z}px; border-radius: 50%; box-sizing: border-box; background: ${bg}; box-shadow: ${sh}; opacity: ${op == null ? 1 : op}">${!l ? null : l === 'nova' ? html`<svg class="ld" width=${z * 0.94} height=${z * 0.94} viewBox="0 0 32 32" aria-hidden="true" style="display: block">${NOVA()}</svg>` : icon(star ? STAR : CHECK, Math.round(z * (star ? 0.667 : 0.556)))}${done ? html`<span style="position: absolute; right: ${z > 26 ? -8 : -7}px; top: ${z > 26 ? -5 : -8}px; width: ${b}px; height: ${b}px; box-sizing: border-box; border: 1.5px solid var(--card); border-radius: 50%; background: ${LVC.easy}; display: flex; align-items: center; justify-content: center">${icon(CHECK, b / 2)}</span>` : null}</span>`;
}
