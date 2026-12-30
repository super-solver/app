// Playful themes page: screenshots of the live app for every skin (Crayon + 4 packs), light and dark: Home (Crayon), Pack, Puzzle, Solved; plus PIN and Settings.
// Ross 12-14: replace the 12-13 theme drafts with live captures. Needs the app on :8765 and /tmp/mp/photo.jpg (for the Crayon / My Puzzles boards).
// Usage: node tools/comps/theme_shots.js OUTDIR
const {chromium}=require('playwright');const OUT=process.argv[2];require('fs').mkdirSync(OUT,{recursive:true});
const PACKS=[['farm','Farm Animals'],['pets','Domestic Pets'],['sea','Sea Creatures'],['dogs','Dogs']];
const hideDev=async p=>p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^(Solve puzzle|\+3 Easy solves|\+1 piece|Reset all)$/.test(x.textContent));if(b)b.parentElement.style.display='none';});
const pin=async(p)=>{for(const d of '1234'){const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(100);}await p.waitForTimeout(600);};
const holdGear=async(p)=>{const g=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(1300);await p.mouse.up();await p.waitForTimeout(500);};
const shot=async(p,n)=>{await hideDev(p);await p.waitForTimeout(250);await p.screenshot({path:`${OUT}/${n}.png`,type:'png'});await p.evaluate(()=>document.querySelectorAll('button').forEach(x=>{if(/^(Solve puzzle|\+3 Easy solves|\+1 piece|Reset all)$/.test(x.textContent))x.parentElement.style.display='';}));console.log(n);};
(async()=>{const b=await chromium.launch();
for(const dark of [false,true]){const D=dark?'d':'';
 const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();
 const prog={};PACKS.forEach(([k])=>{prog[k+':0']={easy:true,med:true,hard:true};prog[k+':2']={easy:true};});
 await p.goto('http://localhost:8765/?nosw&dev');await p.evaluate(()=>{localStorage.clear();indexedDB.deleteDatabase('supersolver');});
 await p.evaluate(([d,prog])=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,mode:d?'dark':'light',allUnlocked:true,prog})),[dark,prog]);await p.reload();await p.waitForTimeout(1200);
 await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);
 // Crayon: Home, then My Puzzles (Crayon skin) with one puzzle
 await shot(p,`Th-play${D}-Home`);
 await holdGear(p);if(!dark)await shot(p,'Th-neutral-Pin');await pin(p);if(!dark)await shot(p,'Th-neutral-Settings');
 await p.locator('.ss-set').getByText('My Puzzles',{exact:true}).first().click();await p.waitForTimeout(400);await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(500);
 await p.locator('input[type=file][accept="image/*"]').first().setInputFiles('/tmp/mp/photo.jpg');await p.waitForTimeout(1200);await p.locator('#mp-name').fill('Our Garden');
 await p.getByRole('button',{name:'Make & Add Another'}).click();await p.getByText('Choose a picture from Photos or Files').waitFor();await p.waitForTimeout(700);await p.getByRole('button',{name:'Done'}).click();await p.waitForTimeout(300);await p.getByText('Back to Puzzles').click();await p.waitForTimeout(700);
 const playSolve=async(n)=>{await p.getByRole('button',{name:/^Play /}).first().click();await p.waitForTimeout(1200);
  for(let i=0;i<5;i++){await p.getByText('+1 piece').click();await p.waitForTimeout(150);}await p.waitForTimeout(600);await shot(p,n+'-Puzzle');
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Solve puzzle');b.parentElement.style.display='';});
  await p.getByText('Solve puzzle').click();await p.waitForTimeout(3200);await shot(p,n+'-Solved');
  await p.getByRole('button',{name:'Back'}).first().click();await p.waitForTimeout(600);await p.getByRole('button',{name:'Back'}).first().click();await p.waitForTimeout(700);};
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='+3 Easy solves');if(b)b.parentElement.style.display='';});
 await p.getByRole('button',{name:/^My Puzzles/}).click();await p.waitForTimeout(1000);await shot(p,`Th-play${D}-Pack`);
 await playSolve(`Th-play${D}`);
 for(const [k,name] of PACKS){
  await p.getByText(name).first().click();await p.waitForTimeout(1200);await shot(p,`Th-${k}${D}-Pack`);
  // play the second puzzle (Easy, not solved yet) so the Solved screen is a first Easy solve
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='+3 Easy solves');if(b)b.parentElement.style.display='';});
  const pb=p.getByRole('button',{name:/^Play /});await pb.nth(1).click();await p.waitForTimeout(1200);
  for(let i=0;i<5;i++){await p.getByText('+1 piece').click();await p.waitForTimeout(150);}await p.waitForTimeout(600);await shot(p,`Th-${k}${D}-Puzzle`);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent==='Solve puzzle');b.parentElement.style.display='';});
  await p.getByText('Solve puzzle').click();await p.waitForTimeout(3200);await shot(p,`Th-${k}${D}-Solved`);
  // reset that solve so the next run looks the same, then go Home
  await p.goto('http://localhost:8765/?nosw&dev');await p.evaluate(([d,prog])=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));s.prog=prog;s.placed={};localStorage.setItem('supersolver.app',JSON.stringify(s));},[dark,prog]);
  await p.reload();await p.waitForTimeout(1200);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);}
 await ctx.close();}
await b.close();})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1)});
