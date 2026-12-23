// Slider Hint (Ross 12-16, 12-23): works out the moves that finish one block of the picture, 2 x 2 or 3 x 2 (either way up), on any slider board.
// It looks for the block that takes the fewest moves, a little in favor of the corners, and takes a finished block apart only if it is whole again at the end.
// cells[i] = home index of the tile now in cell i; C*R-1 is the empty square.
const NB = {};
const near = (C, R) => { const k = C + 'x' + R, L = C * R; return NB[k] || (NB[k] = [...Array(L).keys()].map((g) => [g >= C ? g - C : -1, g < L - C ? g + C : -1, g % C ? g - 1 : -1, g % C < C - 1 ? g + 1 : -1].filter((x) => x >= 0))); };
const dist = (a, b, C) => Math.abs(a % C - b % C) + Math.abs(Math.floor(a / C) - Math.floor(b / C));
export function slide(cells, n, L) { const a = cells.slice(), g = a.indexOf(L - 1); a[g] = a[n]; a[n] = L - 1; return a; }

// Weighted A*: brings the tiles in list to the cells in to (and the empty square to gap, if given). The other tiles don't matter.
// A higher weight finds an answer sooner, with more moves. Returns the cells the tiles leave, in order, or null after cap steps.
function route(cells, C, R, list, to, gap, weight, cap) {
  const L = C * R, nb = near(C, R), k = list.length, D = to.map((h) => Array.from({ length: L }, (_, p) => dist(p, h, C)));
  const s0 = new Uint8Array(k + 1); s0[0] = cells.indexOf(L - 1); let h0 = 0; list.forEach((t, i) => { s0[i + 1] = cells.indexOf(t); h0 += D[i][s0[i + 1]]; });
  const key = (s) => String.fromCharCode.apply(null, s), S = [s0], G = [0], H = [h0], from = [-1], by = [-1], shut = [], seen = new Map([[key(s0), 0]]), open = [];
  const put = (id) => { const f = Math.round((G[id] + weight * H[id]) * 2); (open[f] || (open[f] = [])).push(id); if (f < lo) lo = f; };
  let lo = 0, steps = 0; put(0);
  for (;;) {
    while (lo < open.length && (!open[lo] || !open[lo].length)) lo++;
    if (lo >= open.length) return null;
    const i = open[lo].pop(); if (shut[i]) continue; shut[i] = true;
    const s = S[i], g = s[0];
    if (!H[i] && (gap === null || g === gap)) { const out = []; for (let j = i; from[j] >= 0; j = from[j]) out.push(by[j]); return out.reverse(); }
    if (++steps > cap) return null;
    for (const n of nb[g]) {
      const t = s.slice(); t[0] = n; let h = H[i];
      for (let j = 1; j <= k; j++) if (s[j] === n) { t[j] = g; h += D[j - 1][g] - D[j - 1][n]; break; }
      const q = key(t), e = seen.get(q);
      if (e !== undefined) { if (G[i] + 1 < G[e] && !shut[e]) { G[e] = G[i] + 1; from[e] = i; by[e] = n; put(e); } continue; }
      const id = S.length; S.push(t); G.push(G[i] + 1); H.push(h); from.push(i); by.push(n); seen.set(q, id); put(id);
    }
  }
}
// Long answers have detours: look for a shorter way across each stretch of the path.
function shorten(cells, C, R, list, slides, until) {
  const L = C * R, SPAN = 26; let path = slides;
  for (let round = 0; round < 3; round++) {
    const before = path.length;
    for (let i = 0; i < path.length - 8 && Date.now() < until; i += 9) {
      const n = Math.min(SPAN, path.length - i); let a = cells; for (let j = 0; j < i; j++) a = slide(a, path[j], L);
      let z = a; for (let j = i; j < i + n; j++) z = slide(z, path[j], L);
      const last = i + n === path.length, r = route(a, C, R, list, list.map((t) => z.indexOf(t)), last ? null : z.indexOf(L - 1), 1.3, 2500);
      if (r && r.length < n) path = path.slice(0, i).concat(r, path.slice(i + n));
    }
    if (path.length === before) break;
  }
  return path;
}
// Every place a w x h block fits, without the corner that ends up empty.
function blocks(C, R, w, h) {
  const out = [];
  for (const [bw, bh] of w === h ? [[w, h]] : [[w, h], [h, w]]) for (let r = 0; r + bh <= R; r++) for (let c = 0; c + bw <= C; c++) {
    const tiles = []; for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) tiles.push((r + y) * C + c + x);
    if (!tiles.includes(C * R - 1)) out.push({ tiles, corner: (r === 0 || r + bh === R) && (c === 0 || c + bw === C) });
  }
  return out;
}
// One hint from this board. size = [across, down] of the block. slides = the cells the tiles leave, in order; landed = the tiles of the finished block.
export function hint(cells, C, R, size) {
  const all = blocks(C, R, size[0], size[1]), keep = new Set(all.filter((b) => b.tiles.every((h) => cells[h] === h)).flatMap((b) => b.tiles));
  const fresh = (b) => b.tiles.filter((h) => !keep.has(h)).length, most = Math.max(...all.map(fresh));
  if (!most) return { slides: [], landed: [] };
  // at least half of the block must be new; overlaps and blocks away from the corners cost a little extra
  const min = Math.min(most, size[0] * size[1] / 2);
  const list = all.filter((b) => fresh(b) >= min).map((b) => { const extra = (b.corner ? 0 : 4) + 3 * (b.tiles.length - fresh(b)); return { b, extra, goal: [...new Set([...keep, ...b.tiles])], guess: extra + b.tiles.reduce((n, h) => n + dist(cells.indexOf(h), h, C), 0) }; }).sort((x, y) => x.guess - y.guess).slice(0, 5);
  for (const [weight, cap] of [[3, 8000], [5, 20000], [10, 20000], [30, 1e9]]) {
    let best = null;
    for (const x of list) { const s = route(cells, C, R, x.goal, x.goal, null, weight, cap); if (s && (!best || s.length + x.extra < best.s.length + best.x.extra)) best = { x, s }; if (best && cap === 1e9) break; }
    if (!best) continue;
    let s = best.s; const finer = weight === 3 && route(cells, C, R, best.x.goal, best.x.goal, null, 1.5, 8000); if (finer && finer.length < s.length) s = finer; else if (s.length > 24) s = shorten(cells, C, R, best.x.goal, s, Date.now() + 250);
    return { slides: s, landed: best.x.b.tiles };
  }
  return { slides: [], landed: [] };
}
