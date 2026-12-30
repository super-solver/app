// Shots of the Crayon dark skin (Home, My Puzzles ribbon, My Puzzles puzzle) for before/after colour mocks (Ross 12-15).
// Usage: node tools/comps/mock_crayon_dark.js OUTDIR PREFIX  (needs :8765 and /tmp/mp/a.jpg)
const {chromium}=require('playwright');const [OUT,PRE]=process.argv.slice(2);require('fs').mkdirSync(OUT,{recursive:true});
const pin=async(p)=>{for(const d of '1234'){const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(100);}await p.waitForTimeout(600);};
const holdGear=async(p)=>{const g=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(1300);await p.mouse.up();await p.waitForTimeout(500);};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/?nosw');await p.evaluate(()=>{localStorage.clear();indexedDB.deleteDatabase('supersolver');localStorage.setItem('supersolver.app',JSON.stringify({lv:2,mode:'dark'}));});await p.reload();await p.waitForTimeout(1000);
 await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);
 await holdGear(p);await pin(p);await p.locator('.ss-set nav').getByText('My Puzzles',{exact:true}).first().click();await p.waitForTimeout(400);await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(500);
 await p.locator('input[type=file][accept="image/*"]').first().setInputFiles('/tmp/mp/a.jpg');await p.waitForTimeout(1200);await p.locator('#mp-name').fill('Grandma’s Farm');await p.getByRole('button',{name:'Make Puzzle'}).click();await p.waitForTimeout(1500);
 await p.getByText('Back to Puzzles').click();await p.waitForTimeout(900);await p.screenshot({path:`${OUT}/${PRE}-home.png`});
 await p.getByRole('button',{name:/^My Puzzles/}).click();await p.waitForTimeout(1000);await p.screenshot({path:`${OUT}/${PRE}-ribbon.png`});
 await p.getByRole('button',{name:/Play Easy/}).first().click();await p.waitForTimeout(1200);await p.screenshot({path:`${OUT}/${PRE}-puzzle.png`});
 console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
