// Device wording (0.2.7, Ross 12-14): grown-up text names the detected device ("this iPad", "this iPhone", "this device"), like the rotate prompt.
// Needs a local server on 8765. Opens Settings (Lock, Backup, My Puzzles) and the Add a Puzzle sheet on each device and prints the lines.
const {chromium,devices}=require('playwright');
const UA={iPad:'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
 iPhone:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
 other:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [k,ua] of Object.entries(UA)){const ctx=await b.newContext({viewport:{width:1133,height:744},userAgent:ua,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/?nosw');await p.evaluate(()=>{localStorage.clear();});await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(400);
 const g=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(2300);await p.mouse.up();await p.waitForTimeout(400);
 for(const d of '1234'){const kb=await p.getByRole('button',{name:d,exact:true}).boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(100);}await p.waitForTimeout(500);
 const grab=async()=>p.evaluate(()=>[...document.body.innerText.matchAll(/[^\n.]*(this (iPad|iPhone|device)|Guided Access in [^›]*|asks:)[^\n.]*/g)].map(m=>m[0].trim()));
 let out=await grab();
 for(const sec of ['Grown-Up Lock','Backup','My Puzzles']){await p.locator('.ss-set nav').getByText(sec,{exact:true}).click();await p.waitForTimeout(300);out=out.concat(await grab());}
 await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(400);out=out.concat(await grab());
 console.log('--',k);[...new Set(out)].forEach(x=>console.log('  ',x));await ctx.close();}
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
