// Nested corner rule (Graykit 0.1.10): every setting card on the Settings sheet is 18.7px (28px sheet), the sheet and the side buttons are unchanged.
// Usage: node tools/tests/nested-cards.js [OUTDIR for pictures]  (app on :8765, or PORT=...)
const { chromium } = require('playwright'); const OUT = process.argv[2], PORT = process.env.PORT || 8765; if (OUT) require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  let bad = 0; const ok = (n, c, x) => { console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))); if (!c) bad++; };
  const b = await chromium.launch(), err = [];
  for (const mode of ['light', 'dark']) {
    const p = await (await b.newContext({ viewport: { width: 1133, height: 744 }, deviceScaleFactor: OUT ? 2 : 1, serviceWorkers: 'block' })).newPage(); p.on('pageerror', (e) => err.push(e.message));
    await p.goto('http://localhost:' + PORT + '/?nosw'); await p.evaluate((m) => localStorage.setItem('supersolver.app', JSON.stringify({ lv: 2, mode: m, musicDef: false, sfx: false })), mode); await p.reload();
    await p.getByText('Tap to Play').click(); await p.waitForTimeout(900);
    const g = await p.locator('button[aria-label="Grown-Up Settings, press and hold"]').first().boundingBox(); await p.mouse.move(g.x + g.width / 2, g.y + g.height / 2); await p.mouse.down(); await p.waitForTimeout(2400); await p.mouse.up(); await p.waitForTimeout(500);
    for (const d of '1234') await p.getByRole('button', { name: d, exact: true }).first().click(); await p.waitForTimeout(900);
    for (const s of ['Jigsaw', 'Sliders', 'Sound', 'Appearance', 'Unlocks', 'My Puzzles', 'Grown-Up Lock', 'Backup']) {
      const nav = p.locator('[aria-label="Settings sections"]'); await nav.getByText(s, { exact: true }).click(); await p.waitForTimeout(450);
      const m = await p.evaluate(() => { const M = document.querySelector('.ss-set main'), R = (e) => parseFloat(getComputedStyle(e).borderTopLeftRadius), cards = [...M.querySelectorAll('.gk-nested')].map(R); return { sheet: R(M), nav: R(document.querySelector('[aria-label="Settings sections"] [aria-current]')), cards, old: [...M.querySelectorAll('*')].filter((e) => R(e) === 20 && e.offsetHeight > 41).length }; });
      ok(mode + ' ' + s + ': ' + m.cards.length + ' cards at 18.7', m.sheet === 28 && m.nav === 20 && !m.old && m.cards.every((x) => Math.abs(x - 18.667) < .05), m);
      if (OUT) await p.screenshot({ path: OUT + '/settings-' + s.replace(/\W+/g, '') + '-' + mode + '.png' });
    }
    await p.context().close();
  }
  ok('no page errors', !err.length, err); await b.close(); console.log(bad ? bad + ' FAILED' : 'all ok'); process.exit(bad ? 1 : 0);
})();
