// Nested corner rule (Graykit 0.1.10): every setting card on the Settings sheet is 18.7px (28px sheet), the sheet and the side buttons are unchanged.
// Also the five pictures inside cards (Ross 12-29): Start tiles, pack pictures, solved picture, Add a Puzzle picture, Match card backs, on iPad and iPhone.
// Usage: node tools/tests/nested-cards.js [OUTDIR for pictures]  (app on :8765, or PORT=...)
const { chromium } = require('playwright'); const OUT = process.argv[2], PORT = process.env.PORT || 8765; if (OUT) require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  const b = await chromium.launch(), err = [];
  for (const mode of ['light', 'dark']) {
    const p = await (await b.newContext({ viewport: { width: 1133, height: 744 }, deviceScaleFactor: OUT ? 2 : 1, serviceWorkers: 'block' })).newPage(); p.on('pageerror', (e) => err.push(e.message));
    await p.goto('http://localhost:' + PORT + '/?nosw'); await p.evaluate((m) => localStorage.setItem('supersolver.app', JSON.stringify({ lv: 2, mode: m, musicDef: false, sfx: false })), mode); await p.reload();
    await p.locator('.k-start').getByText('Play',{exact:true}).click(); await p.waitForTimeout(900);
    const g = await p.locator('button[aria-label="Grown-Up Settings, hold"]').first().boundingBox(); await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await p.mouse.down(); await p.waitForTimeout(2400); await p.mouse.up(); await p.waitForTimeout(500);
    for (const d of '1234') await p.getByRole('button', { name: d, exact: true }).first().click(); await p.waitForTimeout(900);
    for (const s of ['Jigsaw', 'Sliders', 'Sound', 'Appearance', 'Unlocks', 'My Puzzles', 'Grown-Up Lock', 'Backup']) {
      const nav = p.locator('[aria-label="Settings sections"]'); await nav.getByText(s, { exact: true }).click(); await p.waitForTimeout(450);
      const m = await p.evaluate(() => { const M = document.querySelector('.ss-set main'), R = (e) => parseFloat(getComputedStyle(e).borderTopLeftRadius), cards = [...M.querySelectorAll('.gk-nested')].map(R); return { sheet: R(M), nav: R(document.querySelector('[aria-label="Settings sections"] [aria-current]')), cards, old: [...M.querySelectorAll('*')].filter((e) => R(e) === 20 && e.offsetHeight > 41).length }; });
      ok(mode + ' ' + s + ': ' + m.cards.length + ' cards at 18.7', m.sheet === 28 && m.nav === 20 && !m.old && m.cards.every((x) => Math.abs(x - 18.667) < .05), m);
      if (OUT) await p.screenshot({ path: OUT + '/settings-' + s.replace(/\W+/g, '') + '-' + mode + '.png' });
    }
    await p.context().close();
  }
  const find = () => { const q = [document.getElementById('stage')].map((s) => Object.values(s).find((v) => v && v.__k)); while (q.length) { const n = q.shift(); if (n && n.__c && n.__c.renderVals) { window.APP = n.__c; break; } if (n && n.__k) q.push(...n.__k); } };
  for (const [dev, width, height, want] of [['iPad', 1133, 744, { pack: 18.7, solved: 21.3 }], ['iPhone', 956, 440, { pack: 15, solved: 16 }]]) {
    const p = await (await b.newContext({ viewport: { width, height }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', (e) => err.push(e.message));
    await p.goto('http://localhost:' + PORT + '/?nosw&dev'); await p.evaluate(() => localStorage.setItem('supersolver.app', JSON.stringify({ lv: 2, p24: 1, sl3: 1, musicDef: false, sfx: false, mode: 'light' }))); await p.reload(); await p.waitForSelector('text="Play"'); await p.waitForTimeout(500);
    const R = (sel, pseudo) => p.evaluate(([s, q]) => [...document.querySelectorAll(s)].map((e) => +parseFloat(getComputedStyle(e, q || null).borderTopLeftRadius).toFixed(1)), [sel, pseudo]);
    const all = (n, a, v, min = 1) => ok(dev + ' ' + n + ': ' + v, a.length >= min && a.every((x) => Math.abs(x - v) < .06), a.slice(0, 5));
    all('Start tiles', await R('.bob > span'), 18.7, 4);
    await p.locator('.k-start').getByText('Play',{exact:true}).click(); await p.waitForTimeout(900); await p.locator('button[aria-label="Farm Animals"]').click(); await p.waitForTimeout(1000); await p.evaluate(find);
    all('pack pictures', await R('[data-m=card] [data-m=pic]'), want.pack, 24);
    await p.evaluate(() => APP.setState({ game: 'sliders' })); await p.waitForTimeout(500); all('slider pack pictures', await R('[data-m=card] > [role=img], [data-m=card] [data-m=pic]'), want.pack, 48);
    await p.evaluate(() => APP.mstart('small')); await p.waitForTimeout(900); all('Match card backs', await R('.mback', '::before'), 16, 6);
    await p.evaluate(() => { APP.setState({ game: 'jigsaw' }); APP.enter('farm:0', 'easy', 'farm'); }); await p.waitForTimeout(1200);
    await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent === 'Solve puzzle').click()); await p.waitForSelector('.k-finish [data-m=pic]', { timeout: 15000 }); all('solved picture', await R('.k-finish [data-m=pic]'), want.solved);
    await p.evaluate(() => APP.openEditor()); await p.waitForTimeout(500); all('Add a Puzzle picture', await R('.mpsheet .gk-nested'), 21.3);
    await p.context().close();
  }
  ok('no page errors', !err.length, err); await b.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0);
})();
