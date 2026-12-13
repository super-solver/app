// Backup: one JSON file with every saved setting and all progress (Peck & Say's pattern).
// Chosen sound files (the Wow sound) ride along as data URLs. My Puzzles pictures will join when My Puzzles is built.
import { store, audio } from './dc.js';

const toDataURL = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });

const NS = 'supersolver.';
const keys = () => Object.keys(localStorage).filter((k) => k.indexOf(NS) === 0).map((k) => k.slice(NS.length));

export async function saveBackup() {
  const data = { app: 'super-solver', version: 1, saved: new Date().toISOString(), settings: {}, audio: {} };
  keys().forEach((k) => { if (k !== 'lastBackup') data.settings[k] = store.get(k); });
  try { const all = await audio.all(); for (const id of Object.keys(all)) data.audio[id] = await toDataURL(all[id]); } catch (e) {}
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
  await audio.clear();
  for (const id of Object.keys(data.audio || {})) await audio.put(id, await (await fetch(data.audio[id])).blob());
}
