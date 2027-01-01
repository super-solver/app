// Extra packs: kept out of the app's own files, downloaded one at a time and stored on the device so they work offline.
// Each pack has a cache of its own ('ss-pack-<key>'), which app updates leave alone; the service worker finds its files there.
// pack.json is stored last, so a cache that holds it is a whole pack, and a download that broke off goes on where it stopped.
import { PACKS, FACEPT, ART } from './packs.js';
import { EXTRAS } from './extras-list.js';
import { SKINS } from './skins.js';
export { EXTRAS };

const dir = (k) => new URL('packs/' + k + '/', document.baseURI).href;
const store = async (k) => { try { return await caches.open('ss-pack-' + k); } catch (e) { return null; } };// no Cache Storage (a private page): the pack is read over the network each time
const loaded = {};
export const extra = (k) => EXTRAS.find((x) => x.k === k);
export const isLoaded = (k) => !!loaded[k];
export const faceOf = (k) => (extra(k) ? 'packs/' + k + '/face.jpg' : 'art/face-' + k + '.jpg');

// Puts a downloaded pack beside the core packs. They stay first; extra packs follow in the order of the list.
function add(k, p) {
  if (loaded[k]) return;
  loaded[k] = true;
  PACKS.push({ k, name: extra(k).name, at: 0, items: p.items, tints: p.tints, match: p.match, x: 1 });
  const rank = (q) => EXTRAS.findIndex((x) => x.k === q.k);
  PACKS.sort((a, b) => rank(a) - rank(b));
  FACEPT[k] = p.face || [];
  if (p.skin) SKINS[k] = p.skin;// its own look, light and dark (as in js/skins.js); without one it wears Crayon
  p.items.forEach((_, i) => { ART[k + ':' + i] = 'art art-' + k + '-' + i; });
  const st = document.createElement('style'); st.id = 'xp-' + k;
  const [l, le, d, de] = p.card;
  st.textContent = '.sk{--' + k + ':' + l + ';--' + k + 'e:' + le + '}html[data-theme=dark] .sk{--' + k + ':' + d + ';--' + k + 'e:' + de + '}' +
    p.items.map((_, i) => '.art-' + k + '-' + i + '{background-image:url(' + dir(k) + i + '.jpg)}').join('');
  document.head.appendChild(st);
}

// At launch, before the first screen: the packs this device has. One whose files are gone (iPadOS can clear them) is not added; Home offers it again.
export async function loadExtras(has) {
  for (const x of EXTRAS) {
    if (!has[x.k] || has[x.k] !== 'got') continue;
    try {
      const c = await store(x.k), r = c ? await c.match(dir(x.k) + 'pack.json') : await fetch(dir(x.k) + 'pack.json');
      if (r && r.ok) add(x.k, await r.json());
    } catch (e) {}
  }
}

// Is the pack really reachable now? (navigator.onLine alone also says yes on Wi-Fi without internet.)
export async function reachable(k) {
  if (navigator.onLine === false) return false;
  const a = new AbortController(), t = setTimeout(() => a.abort(), 8000);
  try { return (await fetch(dir(k) + 'pack.json', { cache: 'no-store', signal: a.signal })).ok; } catch (e) { return false; } finally { clearTimeout(t); }
}

// Downloads a pack. step(done, total) after each file. Rejects with 'cancel', 'full' (no room) or 'off' (anything the network did).
export async function download(k, signal, step) {
  const c = await store(k);
  const get = async (f) => {
    const url = dir(k) + f, hit = c && await c.match(url);
    if (hit) return hit;
    const a = new AbortController(), stop = () => a.abort(), t = setTimeout(stop, 30000);
    signal.addEventListener('abort', stop);
    try {
      const r = await fetch(url, { cache: 'reload', signal: a.signal });
      if (!r.ok) throw new Error('off');
      const b = await r.blob(), keep = () => new Response(b, { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } });
      if (c && f !== 'pack.json') { try { await c.put(url, keep()); } catch (e) { throw new Error('full'); } }
      return keep();
    } finally { clearTimeout(t); signal.removeEventListener('abort', stop); }
  };
  try {
    const head = await get('pack.json'), text = await head.text(), p = JSON.parse(text);
    const files = ['face.jpg'].concat(p.items.map((_, i) => i + '.jpg')), total = files.length;
    let next = 0, done = 0;
    step(0, total);
    const work = async () => { while (next < total) { const f = files[next++]; await get(f); if (signal.aborted) throw new Error('cancel'); step(++done, total); } };
    await Promise.all([work(), work(), work()]);
    if (c) { try { await c.put(dir(k) + 'pack.json', new Response(text, { headers: { 'Content-Type': 'application/json' } })); } catch (e) { throw new Error('full'); } }
    add(k, p);
  } catch (e) { throw new Error(signal.aborted ? 'cancel' : e.message === 'full' ? 'full' : 'off'); }
}

// Remove Download: the files go, the progress stays.
export async function remove(k) {
  const i = PACKS.findIndex((x) => x.k === k);
  if (i >= 0) PACKS.splice(i, 1);
  delete loaded[k]; delete SKINS[k];
  const st = document.getElementById('xp-' + k); if (st) st.remove();
  try { await caches.delete('ss-pack-' + k); } catch (e) {}
}
