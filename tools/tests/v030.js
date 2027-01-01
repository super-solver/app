// 0.3.0 (Ross 12-15): sliders in every pack, pack reset asks Jigsaw / Sliders / Both, Slide a Whole Row off (also switched off once for
// saves from earlier builds), pack order Farm, Dogs, Pets, Sea. Usage: node tools/tests/v030.js [OUTDIR]  (needs the app on :8765)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=(process.argv[2]||'/mnt/project-files/super-solver/screens/v030')+'/';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,w=600,ms=60)=>{const bb=await l.boundingBox({timeout:4000});await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(w);};
const pin=async(c)=>{for(const k of c)await tap(p.getByRole('button',{name:k,exact:true}).first(),150);await p.waitForTimeout(400);};
const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')));
const seed=async(o)=>{await p.goto('http://localhost:8765/?nosw');await p.evaluate(o=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify(o));},Object.assign({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl6:1,mode},o));await p.reload();await p.waitForTimeout(1200);await tap(p.locator('.k-start').getByText('Play',{exact:true}),900);};
// old save with Slide a Whole Row on -> switched off once
await seed({slideLine:true,allUnlocked:true,game:'sliders'});console.log(mode,'line slide off after update',(await st()).slideLine===false);
for(const pk of ['Dogs','Domestic Pets','Sea Creatures']){await tap(p.getByText(pk).first(),900);console.log(mode,pk,'slider cards',await p.locator('[role=img][aria-label$=" slider"]').count(),'soon',await p.getByText('Sliders are on the way!').count());
 if(pk==='Dogs'){await p.screenshot({path:OUT+'1-dogs-sliders-'+mode+'.png'});await tap(p.getByRole('button',{name:'Play Easy'}).first(),3800);await p.screenshot({path:OUT+'2-dogs-board-'+mode+'.png'});await tap(p.getByRole('button',{name:'Back',exact:true}),900);}
 await tap(p.getByRole('button',{name:'Back',exact:true}),900);}
// Pack reset moved to per-mode lines in 0.3.10 (Ross 12-16): see tools/tests/unlocks-mode.js.
console.log(mode,'errs',errs);await ctx.close();}
await b.close();})();
