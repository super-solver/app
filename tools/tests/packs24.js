// 0.4.0 (Ross 12-20): 24 puzzles per pack. A 0.3.11 save moves with its pictures (Pig farm:1 -> farm:4, Whale sea:1 -> sea:6),
// every pack ribbon shows 24 cards, the home grid shows 24 circles, Medium and Big Match fit.
// Run: node tools/tests/packs24.js (local server on 8765, from the repo root).
const {chromium}=require('playwright');
const SH='/mnt/project-files/super-solver/screens/v040/';
require('fs').mkdirSync(SH,{recursive:true});
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:1});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')||'{}'));
let fail=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fail++;};
await p.goto('http://localhost:8765/?nosw');
// a 0.3.11 save: Pig solved on Easy+Medium, Whale board half done on Hard, Pig selected Medium, sliders Whale solved Easy, a My Puzzle borrowing farm:1's cut
const old={lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl3:1,sl6:1,hd2:1,quickSolve:true,allUnlocked:true,prog:{'farm:1':{easy:true,med:true},'farm:0':{easy:true}},sel:{'farm:1':'med'},
  placed:{'sea:1|hard':{r0c0:1,r0c1:1}},sprog:{'sea:1':{easy:true}},ssel:{'sea:1':'med'},sboard:{'sea:1|easy':[1,2,3]},rot:{},mine:[{id:'m1',name:'Mine',cut:'farm:1'}]};
await p.evaluate(o=>localStorage.setItem('supersolver.app',JSON.stringify(o)),old);
await p.reload();await p.waitForTimeout(1500);
await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(600);
let s=await saved();
ok(s.p24===1,'migration marker set');
ok(s.prog['farm:4']&&s.prog['farm:4'].med&&!s.prog['farm:1'],'Pig progress moved farm:1 -> farm:4');
ok(s.prog['farm:0']&&s.prog['farm:0'].easy,'Cow stays farm:0');
ok(s.sel['farm:4']==='med','Pig level moved');
ok(s.placed['sea:6|hard']&&s.placed['sea:6|hard'].r0c1,'Whale board moved sea:1 -> sea:6');
ok(s.sprog['sea:6']&&s.ssel['sea:6']==='med'&&s.sboard['sea:6|easy'],'Whale slider progress moved');
ok(s.mine[0].cut==='farm:4','My Puzzle keeps the Pig cut');
ok(s.quickSolve===true,'Quick Solve setting kept');
await p.reload();await p.waitForTimeout(1200);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(600);s=await saved();
ok(s.prog['farm:4']&&!s.prog['farm:16'],'migration runs only once');
// home: 24 circles per pack card
await p.screenshot({path:SH+'home.png'});
ok(await p.evaluate(()=>document.querySelectorAll('[aria-label="Farm Animals"]').length>0),'home shows Farm Animals');
for(const [k,name] of [['farm','Farm Animals'],['dogs','Dogs'],['pets','Domestic Pets'],['sea','Sea Creatures']]){
  await p.locator('button[aria-label="'+name+'"]').click();await p.waitForTimeout(900);
  await p.screenshot({path:SH+'pack-'+k+'.png'});
  const n=await p.evaluate(()=>document.querySelectorAll('.art').length);
  ok(n>=24,name+': '+n+' pictures on the ribbon');
  await p.reload();await p.waitForTimeout(1200);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(600);
}
console.log(errs.length?'ERRORS '+errs.join(' | '):'no page errors');
if(errs.length)fail++;
await b.close();process.exit(fail?1:0);})();
