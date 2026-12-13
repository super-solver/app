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

// ---------- sound files chosen by a grown-up (IndexedDB, survives relaunch; same idea as Peck & Say) ----------
const DB = 'supersolver', OS = 'audio';
function db() {
  return new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(OS); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}
function tx(mode, fn) {
  return db().then((d) => new Promise((res, rej) => { const t = d.transaction(OS, mode); const out = fn(t.objectStore(OS)); t.oncomplete = () => res(out && out.result); t.onerror = () => rej(t.error); }));
}
export const audio = {
  put(id, blob) { return tx('readwrite', (s) => s.put(blob, id)); },
  get(id) { return tx('readonly', (s) => s.get(id)); },
  del(id) { return tx('readwrite', (s) => s.delete(id)); },
  clear() { return tx('readwrite', (s) => s.clear()); },
  async all() { const d = await db(); return new Promise((res, rej) => { const out = {}; const t = d.transaction(OS, 'readonly'); const c = t.objectStore(OS).openCursor(); c.onsuccess = () => { const k = c.result; if (k) { out[k.key] = k.value; k.continue(); } }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); }); }
};
