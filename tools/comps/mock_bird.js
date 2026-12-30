// Mock (Ross 12-15): Home bird balloon below the bird instead of above (above is cut by the top of the stage). Usage: node tools/comps/mock_bird.js OUTDIR (needs :8765)
const {chromium}=require('playwright');const OUT=process.argv[2];
const DOWN='<svg viewBox="0 0 44 44" width="100%" height="100%" aria-hidden="true"><g transform="translate(2 2)"><rect x="0" y="8" width="40" height="32" rx="14" fill="#FFFFFF"/><path d="M8 12 L3 0 L20 10 Z" fill="#FFFFFF"/><g transform="translate(22 24.5) rotate(-10) scale(0.3) translate(-59.5 -40.5)"><path d="M20 20 H42 C44 20 44 16 42 13 C38 7 42 1 50 1 C58 1 62 7 58 13 C56 16 56 20 58 20 H80 V42 C80 44 84 44 87 42 C93 38 99 42 99 50 C99 58 93 62 87 58 C84 56 80 56 80 58 V80 H58 C56 80 56 76 58 73 C62 67 58 61 50 61 C42 61 38 67 42 73 C44 76 44 80 42 80 H20 V58 C20 56 24 56 27 58 C33 62 39 58 39 50 C39 42 33 38 27 42 C24 44 20 44 20 42 Z" fill="#B395F0" stroke="#7E57CF" stroke-width="5" stroke-linejoin="round"/></g></g></svg>';
(async()=>{const b=await chromium.launch();
for(const dark of [false,true]){const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();
 await p.goto('http://localhost:8765/?nosw');await p.evaluate((d)=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify({lv:2,mode:d?'dark':'light'}));},dark);await p.reload();await p.waitForTimeout(900);
 await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);
 const bird=p.getByRole('button',{name:/Super Solver bird/}).first();const bb=await bird.boundingBox();
 await p.mouse.move(bb.x+30,bb.y+30);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(500);
 await p.evaluate((svg)=>{const btn=[...document.querySelectorAll('button')].find(x=>/Super Solver bird/.test(x.getAttribute('aria-label')||''));btn.style.zIndex='5';
  const s=btn.children[1];s.innerHTML=svg;s.style.left='40px';s.style.top='46px';s.style.width='40px';s.style.height='40px';s.style.transformOrigin='0 0';},DOWN);
 await p.waitForTimeout(300);
 await p.screenshot({path:`${OUT}/bird-below-${dark?'dark':'light'}.png`,clip:{x:0,y:0,width:560,height:140}});
 await p.screenshot({path:`${OUT}/bird-below-full-${dark?'dark':'light'}.png`});await ctx.close();}
await b.close();})();
