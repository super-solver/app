// 0.1.15 levels: old saves move to the new levels, piece counts, no turning in Superstar, Hard/Superstar fades, About on title hold.
// Run: node tools/tests/levels.js (local server on 8765, from the repo root).
const {chromium}=require('playwright');
const SH='/mnt/project-files/super-solver/screens/levels/';
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const cdp=await ctx.newCDPSession(p);
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tapXY=async(x,y,ms=60)=>{await touch('touchStart',x,y);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(500);};
const tap=async(loc,ms)=>{const bb=await loc.boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2,ms);};
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')||'{}'));
const ids=n=>{const o={};let k=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(k<n){o['r'+r+'c'+c]=1;k++;}return o;};
await p.goto('http://localhost:8765/?nosw');
// 1. a save from 0.1.14
await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({
  prog:{'farm:0':{easy:true,med:true},'farm:1':{easy:true,med:true,hard:true,star:true},'farm:2':{easy:true,hard:true},'farm:3':{easy:true}},
  placed:{'farm:0|med':{r0c0:1,r1c1:1},'farm:2|hard':{r0c0:1},'farm:1|star':{r0c0:1},'farm:3|easy':{r0c0:1}},
  rot:{'farm:1|star':{r0c1:90}},sel:{'farm:0':'med','farm:1':'star','farm:2':'hard','farm:3':'easy'}})));
await p.reload();await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await p.waitForTimeout(400);
const m=await saved();console.log('migrated',JSON.stringify({lv:m.lv,prog:m.prog,placed:m.placed,rot:m.rot,sel:m.sel}));
// 2. ribbon: farm:0 card levels
await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(900);
await p.screenshot({path:SH+'ribbon-levels.png'});
const card=p.locator('[role=radiogroup]').nth(1);
console.log('card 1 levels',await p.locator('[role=radio]').evaluateAll(es=>es.slice(2,14).map(e=>e.getAttribute('aria-label'))));
// 3. piece counts per level (farm:1 has every level open)
const count=async(pid,d)=>{await p.evaluate(([pid,d])=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));s.sel[pid]=d;s.placed={};localStorage.setItem('supersolver.app',JSON.stringify(s));},[pid,d]);
  await p.reload();await p.waitForTimeout(1000);await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(700);
  await tap(p.getByRole('button',{name:/^Play /}).nth(1));await p.waitForTimeout(1100);
  return [await p.locator('button[aria-label="Puzzle piece"]').count(),await p.locator('h1 + span').first().innerText()];};
for(const d of ['easy','med','hard','star']){const r=await count('farm:1',d);console.log(d,r);await p.screenshot({path:SH+'play-'+d+'.png'});
  if(d==='star'){const t=await p.locator('button[aria-label="Puzzle piece"]').evaluateAll(es=>es.filter(e=>{for(let n=e;n;n=n.firstElementChild){const t=n.style.transform;if(t&&/rotate\((?!0deg)/.test(t))return true;}return false;}).length);
    console.log('star tilted pieces',t);const bb=await p.locator('button[aria-label="Puzzle piece"]').first().boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2);console.log('turn buttons',await p.locator('[aria-label*="lockwise"]').count());}}
// 4. fades: placed counts on Hard 24 and Superstar 35
const fade=async(d,n)=>{await p.evaluate(([d,n,o])=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));s.sel['farm:1']=d;s.placed={['farm:1|'+d]:o};localStorage.setItem('supersolver.app',JSON.stringify(s));},[d,n,ids(n)]);
  await p.reload();await p.waitForTimeout(1000);await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(700);
  await tap(p.getByRole('button',{name:/^Play /}).nth(1));await p.waitForTimeout(1100);
  const g=await p.getByRole('button',{name:'Guide picture'}).evaluate(e=>e.disabled).catch(()=>'?'),o=await p.getByRole('button',{name:'Piece outlines'}).evaluate(e=>e.disabled).catch(()=>'?');
  const op=await p.evaluate(()=>[...document.querySelectorAll('[class^=art]')].map(e=>getComputedStyle(e).opacity).filter(x=>x!=='1').slice(0,2));
  return {placed:n,guideLocked:g,outlinesLocked:o,guideOpacity:op.join(' '),sub:await p.locator('h1 + span').first().innerText()};};
for(const [d,n] of [['hard',4],['hard',8],['hard',11],['hard',14],['star',3],['star',7],['star',11],['star',16]])console.log(d,JSON.stringify(await fade(d,n)));
await fade('hard',11);await p.screenshot({path:SH+'hard-11-outlines-gone.png'});
await fade('star',11);await p.screenshot({path:SH+'star-11-outlines-gone.png'});
// 5. About: hold the title
await p.reload();await p.waitForTimeout(1000);
const h=p.locator('h1').first();await tap(h,200);console.log('short tap about',await p.locator('[aria-label="About Super Solver"]').count());
await tap(h,2300);await p.waitForTimeout(400);console.log('hold about',await p.locator('[aria-label="About Super Solver"]').count());
await p.screenshot({path:SH+'about-start-light.png'});
await tapXY(60,60);console.log('tap outside closes',await p.locator('[aria-label="About Super Solver"]').count());
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await p.waitForTimeout(900);await tap(p.locator('h1').first(),2300);await p.waitForTimeout(400);console.log('home hold about',await p.locator('[aria-label="About Super Solver"]').count());
await p.screenshot({path:SH+'about-home-light.png'});
await tap(p.getByRole('button',{name:'Close'}));console.log('X closes',await p.locator('[aria-label="About Super Solver"]').count());
await tap(p.getByRole('switch').first());await p.waitForTimeout(800);await tap(p.locator('h1').first(),2300);await p.waitForTimeout(400);
await p.screenshot({path:SH+'about-home-dark.png'});
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1)});
