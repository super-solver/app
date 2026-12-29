// Rounded puzzle corners (0.5.51, slider tiles 0.5.52): on every cut exactly the four corner pieces are rounded, by the same amount as the board, and the frame's curve runs beside it.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => {
  let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  const src = fs.readFileSync(path.join(__dirname, '../../js/Main.js'), 'utf8'), a = src.indexOf('const CORNER='), f = src.slice(a, src.indexOf('function shp(', a));
  const [round, C] = new Function(f + ';return [roundCorner,CORNER];')(), S = JSON.parse(fs.readFileSync(path.join(__dirname, '../../data/shapes.json')));
  let cuts = 0; const odd = [];
  for (const id in S) for (const d in S[id]) { if (!Array.isArray(S[id][d])) continue; cuts++; const ch = S[id][d].map((p) => round(p)).filter((x, i) => x !== S[id][d][i].dl); if (ch.length !== 4 || ch.some((x) => (x.match(/Q/g) || []).length !== 1 || /NaN/.test(x))) odd.push(id + ' ' + d); }
  ok('four rounded corner pieces on all ' + cuts + ' cuts', cuts > 0 && !odd.length, odd.slice(0, 5));
  const b = await chromium.launch(), err = [];
  for (const [n, vw, vh] of [['iPad', 1133, 744], ['iPhone', 956, 440], ['iPhone SE', 667, 375]]) {
    const p = await (await b.newContext({ viewport: { width: vw, height: vh }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', (e) => err.push(e.message));
    await p.goto('http://localhost:8765/'); await p.waitForSelector('text=Tap to Play');
    await p.evaluate(() => { const q = [document.getElementById('stage')].map((s) => Object.values(s).find((v) => v && v.__k)); while (q.length) { const n = q.shift(); if (n && n.__c && n.__c.renderVals) { window.APP = n.__c; break; } if (n && n.__k) q.push(...n.__k); } });
    await p.evaluate(() => APP.enter('farm:0', 'star', 'farm')); await p.waitForTimeout(700);
    const m = await p.evaluate(() => { const F = document.querySelector('[data-m=frame]'), B = document.querySelector('[data-m=board]'), T = document.querySelector('[data-m=tray]'), f = F.getBoundingClientRect(), r = B.getBoundingClientRect(), k = f.width / F.offsetWidth, R = (e) => parseFloat(getComputedStyle(e).borderTopLeftRadius); return { gap: (r.left - f.left) / k, top: (r.top - f.top) / k, frame: R(F), tray: R(T), board: R(B) * r.width / B.offsetWidth / k }; });
    ok(n + ': frame and puzzle curves run side by side', Math.abs(m.frame - m.board - m.gap) < 1.1 && Math.abs(m.tray - m.frame) < .1, m);
    // the sliders sit in the same frame
    const s = await p.evaluate(async () => { APP.senter('farm:0', 'easy', 'farm'); await new Promise((r) => setTimeout(r, 900)); const F = document.querySelector('.k-slider [data-m=frame]'); return F && [getComputedStyle(F).borderTopLeftRadius, getComputedStyle(document.querySelector('.k-slider [data-m=tray]')).borderTopLeftRadius].map(parseFloat); });
    ok(n + ': slider frame matches the jigsaw', s && Math.abs(s[0] - m.frame) < .1 && Math.abs(s[1] - m.frame) < .1, s);
    // slider tiles (0.5.52): the board's corner curve is the puzzle's, and only a tile corner lying in a corner of the board follows it, wherever the tiles are
    const look = () => p.evaluate(() => { const st = APP.S().sl, C = st.C, R = st.R, tiles = [...document.querySelectorAll('.k-slider [data-h]')], bd = tiles[0].parentElement, br = parseFloat(getComputedStyle(bd).borderTopLeftRadius), wrong = []; let big = 0;
      const rs = (e) => { const c = getComputedStyle(e); return [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].map(parseFloat); };
      for (const e of tiles) { const i = st.cells.indexOf(+e.dataset.h), r = Math.floor(i / C), c = i % C, at = [!r && !c, !r && c === C - 1, r === R - 1 && c === C - 1, r === R - 1 && !c], gap = parseFloat(e.style.left) - c * 560 / R;
        rs(e).forEach((v, k) => { if (at[k]) big++; if (at[k] ? Math.abs(br - v - gap) > 1.1 : !(v >= 9 && v <= 14)) wrong.push([i, k, v]); }); }
      return { size: C + 'x' + R, br, big, wrong }; });
    for (const d of ['easy', 'med', 'hard', 'star', 'nova']) {
      await p.evaluate((d) => { APP.setState({ slideDrag: true, slideLine: true, slideNudge: false }); APP.senter('farm:1', d, 'farm'); }, d);
      await p.waitForFunction(() => { const s = APP.S().sl; return s && s.phase === 'play'; }, null, { timeout: 15000 }); await p.waitForTimeout(600);
      const all = [await look()];
      for (let k = 0; k < 6; k++) { // walk the empty square into the corners
        await p.evaluate((k) => { const s = APP.S().sl, C = s.C, R = s.R, g = s.cells.indexOf(C * R - 1), r = Math.floor(g / C), c = g % C, to = k % 2 ? (r ? c : (R - 1) * C + c) : (c ? r * C : r * C + C - 1); APP._slDragged = false; APP.stap(s.cells[to]); }, k);
        await p.waitForTimeout(300); all.push(await look()); }
      ok(n + ' ' + all[0].size + ': four rounded tile corners after every move', all.every((x) => x.br === C && x.big === 4 && !x.wrong.length), all.filter((x) => x.wrong.length || x.big !== 4 || x.br !== C)[0]);
    }
    if (n === 'iPad') { // drag the tile beside the empty square: let go early, then slide it
      for (const [w, f] of [['short drag springs back', .2], ['long drag slides', .8]]) {
        const t = await p.evaluate(() => { const s = APP.S().sl, C = s.C, g = s.cells.indexOf(C * s.R - 1), c = g % C, i = c ? g - 1 : g + 1, q = (h) => document.querySelector('.k-slider [data-h="' + h + '"]').getBoundingClientRect(), a = q(s.cells[i]), b = q(s.cells[g]); return { x: a.left + a.width / 2, y: a.top + a.height / 2, dx: b.left - a.left, m: s.moves }; });
        await p.mouse.move(t.x, t.y); await p.mouse.down(); await p.mouse.move(t.x + t.dx * f, t.y, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(600);
        const l = await look(), m = await p.evaluate(() => APP.S().sl.moves); ok(w + ', corners right', l.big === 4 && !l.wrong.length && m === t.m + (f > .5 ? 1 : 0), [l, t.m, m]);
      }
    }
    await p.context().close();
  }
  ok('no page errors', !err.length, err); await b.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0);
})();
