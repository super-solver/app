// Small runtime shared by every screen: rendering and saved state.
// Same shape as Peck & Say's dc.js, without the speech parts.
import { h, Component } from './vendor/preact.module.js';
import htm from './vendor/htm.module.js';

export const html = htm.bind(h);

// ---------- saved settings (localStorage) ----------
const NS = 'supersolver.';
export const store = {
  get(key, def) {
    try { const v = localStorage.getItem(NS + key); return v == null ? def : JSON.parse(v); } catch (e) { return def; }
  },
  set(key, val) {
    try { localStorage.setItem(NS + key, JSON.stringify(val)); } catch (e) {}
  },
  remove(key) { try { localStorage.removeItem(NS + key); } catch (e) {} }
};

// ---------- base class for the screens ----------
// Screens were designed as "renderVals() returns values, template draws them".
// persistKey + persist: state keys saved on this iPad and restored on launch.
export class DCLogic extends Component {
  constructor(props) {
    super(props);
    const C = this.constructor;
    const saved = C.persistKey ? store.get(C.persistKey, {}) : {};
    this.state = Object.assign({}, saved);
  }
  setState(patch, cb) {
    const C = this.constructor;
    super.setState(patch, () => {
      if (C.persistKey && C.persist) {
        const keep = {}; C.persist.forEach((k) => { if (this.state[k] !== undefined) keep[k] = this.state[k]; });
        store.set(C.persistKey, keep);
      }
      if (cb) cb();
    });
  }
  render() { return this.constructor.tpl(this.renderVals(), this); }
}
