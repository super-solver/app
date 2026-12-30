// Mock only (Ross 12-14): My Puzzles ghost "+" card at the end of the ribbon -> PIN pad -> Add a Puzzle sheet.
// Uses the live app on :8765 with one real My Puzzles puzzle (made through the add sheet from /tmp/mp/photo.jpg),
// then adds a dashed ghost card beside it in the page. Nothing here ships.
// Usage: node tools/comps/mock_ghost.js OUTDIR
const {chromium}=require('playwright');const OUT=process.argv[2];require('fs').mkdirSync(OUT,{recursive:true});
const pin=async(p)=>{for(const d of '1234'){const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(100);}await p.waitForTimeout(600);};
const holdGear=async(p)=>{const g=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(1300);await p.mouse.up();await p.waitForTimeout(500);};
// ghost card: same size as the real card, dashed edge, big + coin, "Add a Puzzle", small lock line "Grown-Ups"
const GHOST=(empty)=>{
 const src=document.querySelectorAll('[role=radiogroup]')[1]?.parentElement||document.querySelector('[role=radiogroup]').parentElement;
 const r=src.getBoundingClientRect();const g=document.createElement('button');g.id='ghost';
 g.style.cssText=`width:${r.width}px;height:${r.height}px;flex:none;border-radius:28px;border:3px dashed var(--muted);background:color-mix(in srgb,var(--card) 45%,transparent);opacity:.9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:var(--ink);font:700 26px var(--font,Jost),system-ui;cursor:pointer;box-sizing:border-box`;
 g.innerHTML=`<div style="width:96px;height:96px;border-radius:48px;background:var(--card);box-shadow:var(--csh);display:flex;align-items:center;justify-content:center"><svg width="44" height="44" viewBox="0 0 44 44"><path d="M22 6v32M6 22h32" stroke="currentColor" stroke-width="6" stroke-linecap="round"/></svg></div><div>Add a Puzzle</div><div style="display:flex;align-items:center;gap:6px;font-size:16px;font-weight:600;color:var(--muted)"><svg width="14" height="16" viewBox="0 0 14 16"><rect x="1" y="7" width="12" height="9" rx="2" fill="currentColor"/><path d="M4 7V5a3 3 0 016 0v2" stroke="currentColor" stroke-width="2" fill="none"/></svg>Grown-Ups</div>`;
 if(empty){src.dataset.hid='1';src.style.display='none';}
 src.parentElement.appendChild(g);g.scrollIntoView({inline:'center'});
};
(async()=>{const b=await chromium.launch();
for(const dark of [false,true]){
 const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();
 await p.goto('http://localhost:8765/?nosw&dev');await p.evaluate(()=>{localStorage.clear();indexedDB.deleteDatabase('supersolver');});
 await p.evaluate((d)=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,mode:d?'dark':'light'})),dark);await p.reload();await p.waitForTimeout(1000);
 await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);
 // make one real puzzle through Settings (today's only path)
 await holdGear(p);await pin(p);await p.locator('.ss-set').getByText('My Puzzles',{exact:true}).first().click();await p.waitForTimeout(400);await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(500);
 await p.locator('input[type=file][accept="image/*"]').first().setInputFiles('/tmp/mp/photo.jpg');await p.waitForTimeout(1200);await p.locator('#mp-name').fill('Our Garden');
 await p.getByRole('button',{name:'Make & Add Another'}).click();await p.getByText('Choose a picture from Photos or Files').waitFor();await p.waitForTimeout(700);await p.getByRole('button',{name:'Done'}).click();await p.waitForTimeout(300);await p.getByText('Back to Puzzles').click();await p.waitForTimeout(600);
 await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1200);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(600);
 await p.getByRole('button',{name:/^My Puzzles/}).click();await p.waitForTimeout(1000);
 const t=dark?'dark':'light';
 await p.evaluate(GHOST,false);await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/ghost-1-ribbon-${t}.png`});
 await p.evaluate(()=>{document.getElementById('ghost').remove();});await p.evaluate(GHOST,true);await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/ghost-0-empty-${t}.png`});
 await p.evaluate(()=>{document.getElementById('ghost').remove();const h=document.querySelector('[data-hid]');h.style.display='';delete h.dataset.hid;});await p.evaluate(GHOST,false);
 // step 2: PIN pad (today opened by holding the gear; the ghost card would open the same pad)
 await holdGear(p);await p.screenshot({path:`${OUT}/ghost-2-pin-${t}.png`});
 // step 3: Add a Puzzle sheet (today reached from Settings > My Puzzles; the ghost card would open it straight away)
 await pin(p);await p.locator('.ss-set').getByText('My Puzzles',{exact:true}).first().click();await p.waitForTimeout(400);await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(600);
 await p.screenshot({path:`${OUT}/ghost-3-add-${t}.png`});
 await ctx.close();}
await b.close();})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1)});
