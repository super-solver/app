// 0.3.10 (Ross 12-16): packs open per mode, Home mode tab + 5 x 5 circles, Settings > Packs per mode, Offer Play Again (off),
// Next goes to the lowest level still needed, Solved chip in level colours. App on :8766. Usage: node tools/tests/unlocks-mode.js [SHOTS_DIR]
const {chromium}=require('playwright');const OUT=process.argv[2]||'';if(OUT)require('fs').mkdirSync(OUT,{recursive:true});
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++;};
const base={lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,sl6:1,hd2:1,mu2:1,sl3:1,musicDef:false,sfx:false};
(async()=>{const b=await chromium.launch();
for(const dark of [false,true]){const t=dark?'dark':'light';
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:OUT?2:1,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const shot=async(n)=>{if(OUT)await p.screenshot({path:`${OUT}/${n}-${t}.png`});};
const load=async(st,q='')=>{await p.goto('http://localhost:8766/?nosw'+q);await p.evaluate(([s])=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify(s));},[Object.assign({mode:dark?'dark':'light'},base,st)]);await p.reload();await p.waitForTimeout(1100);
  const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(800);}};
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')));
const lockedNames=()=>p.evaluate(()=>[...document.querySelectorAll('button[aria-label$=", locked"]')].map(b=>b.getAttribute('aria-label').replace(', locked','')));
const tab=(n)=>p.locator('[aria-label="Puzzle kind on Home"] [role=radio]',{hasText:n}).click();
// 1. per-mode opening: 7 jigsaw Easy, 2 slider Easy
const prog={'farm:0':{easy:1,med:1,hard:1},'farm:1':{easy:1,med:1,hard:1},'farm:2':{easy:1,med:1},'farm:3':{easy:1},'farm:4':{easy:1},'dogs:0':{easy:1},'dogs:1':{easy:1}};
const sprog={'farm:0':{easy:1,med:1},'farm:1':{easy:1}};
await load({um1:1,prog,sprog,game:'jigsaw',placed:{'dogs:1|med':{0:1,1:1}}});
ok(JSON.stringify(await lockedNames())==='["Sea Creatures"]','jigsaw Home: only Sea Creatures locked');await shot('home-jigsaw');
await tab('Sliders');await p.waitForTimeout(400);
ok(JSON.stringify(await lockedNames())==='["Dogs","Domestic Pets","Sea Creatures"]','sliders Home: Dogs, Pets, Sea locked');await shot('home-sliders');
ok(await p.getByText('Solve 1 more to open').count()===1,'sliders Home: Dogs needs 1 more');
// pack screen: Farm open in sliders; Dogs (via jigsaw) then switch to Sliders shows the lock card
await tab('Jigsaw');await p.waitForTimeout(300);await p.locator('button[aria-label="Dogs"]').click();await p.waitForTimeout(700);
await p.locator('[aria-label="Puzzle kind"] [role=radio]',{hasText:'Sliders'}).click();await p.waitForTimeout(500);
ok(await p.getByText('Sliders for Dogs are locked').count()===1,'Dogs pack in Sliders: lock card');await shot('pack-locked');
await p.locator('[aria-label="Puzzle kind"] [role=radio]',{hasText:'Jigsaw'}).click();await p.waitForTimeout(300);
// 2. Settings > Packs
const g=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(2400);await p.mouse.up();await p.waitForTimeout(500);
for(const d of '1234'){const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(90);}await p.waitForTimeout(600);
await p.locator('.ss-set nav').getByText('Packs',{exact:true}).first().click();await p.waitForTimeout(400);
const main=p.locator('.ss-set main');
ok(!/Superstar|Supernova/.test(await main.innerText()),'Packs never names the secret levels');
ok(await main.getByRole('switch',{name:/Offer Play Again/}).getAttribute('aria-checked')==='false','Offer Play Again is off by default');
await shot('unlocks');
await main.locator('[data-pk=dogs] [aria-expanded]').click();await p.waitForTimeout(200);
await main.getByRole('button',{name:'Reset Jigsaw Progress…'}).click();await p.waitForTimeout(250);await shot('unlocks-ask');
await main.getByRole('button',{name:'Yes, Reset'}).click();await p.waitForTimeout(300);
let s=await saved();ok(!s.prog['dogs:0']&&!s.prog['dogs:1']&&!s.placed['dogs:1|med']&&s.bank===2,'Dogs jigsaw reset, its Easy solves banked');
ok(await main.getByText('Done ✓').count()===1,'Done ✓ after reset');await shot('unlocks-done');
await main.getByRole('button',{name:'Unlock Sliders'}).first().click();await p.waitForTimeout(250);
s=await saved();ok(s.extraS&&s.extraS.dogs===1,'Unlock Sliders on Dogs');
ok(await main.getByText('Locks the packs you opened by hand',{exact:false}).count()===1,'Relock Packs row after a hand unlock');
await main.getByRole('button',{name:'Unlock All Jigsaw Packs'}).click();await p.waitForTimeout(250);s=await saved();ok(s.allJ===true&&!s.allS,'Unlock All Jigsaw Packs');
await main.evaluate(e=>e.scrollTop=e.scrollHeight);await p.waitForTimeout(200);await shot('unlocks-bottom');
await main.getByRole('button',{name:'Relock Packs'}).click();await p.waitForTimeout(250);s=await saved();ok(!s.allJ&&!s.allS&&!Object.keys(s.extraJ).length&&!Object.keys(s.extraS).length,'Relock Packs clears hand unlocks');
// 3. migration: a pack open today (slider solves only) stays open in jigsaw too
await load({prog:{},sprog:{'farm:0':{easy:1},'farm:1':{easy:1},'farm:2':{easy:1}}});s=await saved();
ok(s.um1===1&&s.extraJ&&s.extraJ.dogs===1&&!(s.extraS||{}).dogs,'migration keeps Dogs open for jigsaws');
// (0.4.0: saves below carry p24, so ids are the 24-picture ids.)
// 4. Next after an Easy solve skips puzzles already solved; Play Again hidden; chip colour
await load({um1:1,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},prog:{'farm:0':{easy:1},'farm:1':{easy:1},'farm:3':{easy:1},'farm:4':{easy:1},'farm:2':{med:1}},game:'jigsaw'},'&dev');
await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(700);await p.getByRole('button',{name:/^Play Easy/}).nth(2).click();await p.waitForTimeout(1200);
await p.locator('button',{hasText:'Solve puzzle'}).first().click();await p.waitForTimeout(2600);
let nxt=await p.locator('button',{hasText:'Next Puzzle'}).first().innerText();ok(/Chicken · Easy/.test(nxt),'Next after the third Easy: Chicken · Easy ('+nxt.replace(/\n/g,' ')+')');
ok(await p.locator('button',{hasText:'Play Again'}).count()===0,'Play Again hidden by default');
const chipBg=await p.evaluate(()=>{const x=[...document.querySelectorAll('span')].find(e=>e.textContent==='Solved');return x&&getComputedStyle(x).backgroundColor;});ok(chipBg==='rgb(59, 125, 216)','finish chip Medium blue ('+chipBg+')');
await p.evaluate(()=>{const d=[...document.querySelectorAll('div')].find(e=>e.textContent.startsWith('DEV')&&e.style.zIndex==='40');if(d)d.style.display='none';});await shot('finish');
// 5. after Superstar: next puzzle at the lowest level it still needs
const all={};for(let i=0;i<24;i++)all['farm:'+i]={easy:1,med:1,hard:1};all['farm:1']={easy:1};
await load({um1:1,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},prog:all,game:'jigsaw',sel:{'farm:0':'star'}},'&dev');
await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(700);await p.getByRole('button',{name:/^Play Superstar/}).first().click();await p.waitForTimeout(1200);
await p.locator('button',{hasText:'Solve puzzle'}).first().click();await p.waitForTimeout(2600);
const md=p.locator('[aria-label="Superstar solved"]');if(await md.count()){await p.mouse.click(30,700);await p.waitForTimeout(600);}
nxt=await p.locator('button',{hasText:'Next Puzzle'}).first().innerText().catch(()=>'');ok(/Pig · Medium/.test(nxt),'Next after Cow Superstar: Pig · Medium ('+nxt.replace(/\n/g,' ')+')');
// 6. Offer Play Again on shows it again
await load({um1:1,prog:{},game:'jigsaw',playAgain:true},'&dev');
await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(700);await p.getByRole('button',{name:/^Play Easy/}).first().click();await p.waitForTimeout(1200);
await p.locator('button',{hasText:'Solve puzzle'}).first().click();await p.waitForTimeout(2600);ok(await p.locator('button',{hasText:'Play Again'}).count()===1,'Play Again shows when the setting is on');
// 7. pack ribbon chip colours
await load({um1:1,prog:{'farm:0':{easy:1,med:1,hard:1},'farm:1':{easy:1,med:1},'farm:2':{easy:1}},game:'jigsaw'});
await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(900);
const chips=await p.evaluate(()=>[...document.querySelectorAll('span')].filter(e=>e.textContent==='Solved').map(e=>getComputedStyle(e).backgroundColor));
ok(JSON.stringify(chips)==='["rgb(139, 92, 246)","rgb(59, 125, 216)","rgb(61, 155, 90)"]','ribbon chips Hard/Medium/Easy colours '+JSON.stringify(chips));await shot('ribbon');
ok(errs.length===0,'no page errors '+JSON.stringify(errs));await ctx.close();}
await b.close();console.log(bad?'FAIL '+bad:'PASS');process.exit(bad?1:0);})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1);});
