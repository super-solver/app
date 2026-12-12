// Backup: one JSON file with every saved setting and all progress (Peck & Say's pattern).
// My Puzzles pictures will join it when My Puzzles is built.
import { store } from './dc.js';

const NS = 'supersolver.';
const keys = () => Object.keys(localStorage).filter((k) => k.indexOf(NS) === 0).map((k) => k.slice(NS.length));

export async function saveBackup() {
  const data = { app: 'super-solver', version: 1, saved: new Date().toISOString(), settings: {} };
  keys().forEach((k) => { if (k !== 'lastBackup') data.settings[k] = store.get(k); });
  const name = 'super-solver-backup-' + data.saved.slice(0, 10) + '.json';
  const file = new File([JSON.stringify(data)], name, { type: 'application/json' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); }
    catch (e) { if (e && e.name === 'AbortError') return false; throw e; }
  } else {
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  store.set('lastBackup', Date.now());
  return true;
}

export async function restoreBackup(file) {
  const data = JSON.parse(await file.text());
  if (!data || data.app !== 'super-solver') throw new Error('this is not a Super Solver backup');
  keys().forEach((k) => { if (k !== 'lastBackup') store.remove(k); });
  Object.keys(data.settings || {}).forEach((k) => store.set(k, data.settings[k]));
}
