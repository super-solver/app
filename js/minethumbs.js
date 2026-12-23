// The small pictures on the My Puzzles card on Home (Ross 12-23): at most 4, picked at random each time Home opens.
// With more than 4 puzzles, every few seconds one of them slowly fades to a puzzle that is not showing. Every puzzle gets a turn before one comes back.
// Pauses under Settings and other windows (paused) and while the app is in the background. Reduce Motion: the 4 pictures stay put.
import { Component } from './vendor/preact.module.js';
import { html } from './dc.js';
export const THUMBS = { max: 4, every: 6000 };   // the fade itself is .mthumb-in in css/app.css

const shuffle = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

// ids: puzzle ids. Each slot holds the picture showing (id), the one it faded from (prev) and a turn number (n, 0 = no fade).
export class MineThumbs extends Component {
  constructor(props) {
    super(props);
    const all = shuffle(props.ids);
    this.queue = all.slice(THUMBS.max); this.last = -1; this.turn = 0;
    this.state = { slots: all.slice(0, THUMBS.max).map((id) => ({ id, prev: null, n: 0 })) };
  }
  componentDidMount() { this.timer = setInterval(() => this.next(), THUMBS.every); }
  componentWillUnmount() { clearInterval(this.timer); }
  // puzzles added or deleted while Home is open
  componentDidUpdate(old) {
    const ids = this.props.ids;
    if (old.ids.join() === ids.join()) return;
    const slots = this.state.slots.filter((s) => ids.includes(s.id)).map((s) => ({ id: s.id, prev: null, n: s.n }));
    const rest = shuffle(ids.filter((id) => !slots.some((s) => s.id === id)));
    while (slots.length < THUMBS.max && rest.length) slots.push({ id: rest.shift(), prev: null, n: 0 });
    this.queue = rest; this.last = -1; this.setState({ slots });
  }
  next() {
    const { ids, paused } = this.props, { slots } = this.state;
    if (paused || document.hidden || ids.length <= THUMBS.max || still()) return;
    if (!this.queue.length) this.queue = shuffle(ids.filter((id) => !slots.some((s) => s.id === id)));
    const free = slots.map((_, i) => i).filter((i) => i !== this.last);   // not the one that just changed
    const at = free[Math.floor(Math.random() * free.length)], id = this.queue.shift();
    this.last = at; this.turn++;
    this.setState({ slots: slots.map((s, i) => (i === at ? { id, prev: s.id, n: this.turn } : s)) });
  }
  render(_, { slots }) {
    const pic = (id, cls, key) => html`<span key=${key} class=${'mthumb-pic art-mine-' + id + cls}></span>`;
    return slots.map((s, i) => html`<span key=${i} class="mthumb" aria-hidden="true">${s.prev ? pic(s.prev, '', 'p' + s.n) : null}${pic(s.id, s.prev ? ' mthumb-in' : '', 'c' + s.n)}</span>`);
  }
}
