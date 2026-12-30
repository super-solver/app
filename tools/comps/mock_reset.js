// Mock (Ross 12-15): Settings > Unlocks "Reset Pack…" with inline confirm (Peck & Say Start Fresh pattern), and My Puzzles up/down reorder.
// Uses the local app on :8765. Three stand-in My Puzzles are made through the add sheet from /tmp/mp/a.jpg b.jpg c.jpg.
// Usage: node tools/comps/mock_reset.js OUTDIR
const {chromium}=require('playwright');const OUT=process.argv[2];require('fs').mkdirSync(OUT,{recursive:true});
const pin=async(p)=>{for(const d of '1234'){const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(100);}await p.waitForTimeout(600);};
const holdGear=async(p)=>{const g=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(1300);await p.mouse.up();await p.waitForTimeout(500);};
const sec=async(p,n)=>{await p.locator('.ss-set nav').getByText(n,{exact:true}).first().click();await p.waitForTimeout(400);};
(async()=>{const b=await chromium.launch();const errs=[];
for(const dark of [false,true]){const t=dark?'dark':'light';
 const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8765/?nosw');await p.evaluate(()=>{localStorage.clear();indexedDB.deleteDatabase('supersolver');});
 const prog={};for(let i=0;i<6;i++)prog['farm:'+i]={easy:true,med:i<4,hard:i<3,star:i<1};prog['pets:0']={easy:true};prog['pets:1']={easy:true,med:true};
 await p.evaluate(([d,pr])=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,mode:d?'dark':'light',prog:pr,placed:{'farm:4|hard':{}}})),[dark,prog]);await p.reload();await p.waitForTimeout(1000);
 await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);
 await holdGear(p);await pin(p);
 if(!dark){await sec(p,'My Puzzles');for(const [f,n] of [['a','Grandma’s Farm'],['b','Zoo Day'],['c','Beach Trip']]){await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(500);
  await p.locator('input[type=file][accept="image/*"]').first().setInputFiles('/tmp/mp/'+f+'.jpg');await p.waitForTimeout(1200);await p.locator('#mp-name').fill(n);await p.getByRole('button',{name:'Make Puzzle'}).click();await p.waitForTimeout(1500);}}
 await sec(p,'Unlocks');await p.screenshot({path:`${OUT}/unlocks-1-${t}.png`});
 await p.getByRole('button',{name:'Reset Pack…'}).first().click();await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/unlocks-2-ask-${t}.png`});
 await p.getByRole('button',{name:'Yes, Reset Pack'}).click();await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/unlocks-3-done-${t}.png`});
 console.log(t,'after reset',await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));return JSON.stringify({prog:Object.keys(s.prog),bank:s.bank,placed:Object.keys(s.placed)});}));
 if(!dark){await sec(p,'My Puzzles');await p.screenshot({path:`${OUT}/mine-1-${t}.png`});
  await p.getByRole('button',{name:'Move up'}).nth(2).click();await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/mine-2-moved-${t}.png`});
  await p.getByText('Back to Puzzles').click();await p.waitForTimeout(600);await p.getByRole('button',{name:/^My Puzzles/}).click();await p.waitForTimeout(1000);await p.screenshot({path:`${OUT}/mine-3-ribbon-${t}.png`});
  await p.getByRole('button',{name:'Back'}).first().click();await p.waitForTimeout(600);await p.screenshot({path:`${OUT}/home-${t}.png`});}
 await ctx.close();}
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1)});
