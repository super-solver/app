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
const seed=async(o)=>{await p.goto('http://localhost:8765/?nosw');await p.evaluate(o=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify(o));},Object.assign({lv:2,sl6:1,mode},o));await p.reload();await p.waitForTimeout(1200);await tap(p.getByText('Tap to Play'),900);};
// old save with Slide a Whole Row on -> switched off once
await seed({slideLine:true,allUnlocked:true,game:'sliders'});console.log(mode,'line slide off after update',(await st()).slideLine===false);
for(const pk of ['Dogs','Domestic Pets','Sea Creatures']){await tap(p.getByText(pk).first(),900);console.log(mode,pk,'slider cards',await p.locator('[role=img][aria-label$=" slider"]').count(),'soon',await p.getByText('Sliders are on the way!').count());
 if(pk==='Dogs'){await p.screenshot({path:OUT+'1-dogs-sliders-'+mode+'.png'});await tap(p.getByRole('button',{name:'Play Easy'}).first(),3800);await p.screenshot({path:OUT+'2-dogs-board-'+mode+'.png'});await tap(p.getByRole('button',{name:'Back',exact:true}),900);}
 await tap(p.getByRole('button',{name:'Back',exact:true}),900);}
// pack reset choice
const prog={'farm:0':{easy:true,med:true},'farm:1':{easy:true},'farm:2':{easy:true},'dogs:0':{easy:true}};const sprog={'farm:0':{easy:true},'farm:3':{easy:true,med:true}};
await seed({prog,sprog,sboard:{'farm:1|easy':{start:[0,1,2,3,4,5,6,8,7],cells:[0,1,2,3,4,5,6,8,7],moves:3}},ssel:{'farm:3':'hard'}});
await tap(p.locator('[aria-label="Grown-up settings, press and hold"]').first(),2300,1400);await pin('1234');await tap(p.getByText('Unlocks',{exact:true}).first(),700);await p.screenshot({path:OUT+'3-unlocks-'+mode+'.png'});
await tap(p.getByRole('button',{name:'Reset Pack…'}).first(),600);await p.screenshot({path:OUT+'4-reset-choice-'+mode+'.png'});
console.log(mode,'choices',await p.getByRole('main').getByRole('button',{name:'Jigsaw',exact:true}).count(),await p.getByRole('main').getByRole('button',{name:'Sliders',exact:true}).count(),await p.getByRole('main').getByRole('button',{name:'Both',exact:true}).count());
await tap(p.getByRole('main').getByRole('button',{name:'Sliders',exact:true}),700);let s=await st();
console.log(mode,'sliders reset: sprog farm gone',!Object.keys(s.sprog).some(k=>k.startsWith('farm:')),'sboard gone',Object.keys(s.sboard).length===0,'ssel gone',!s.ssel['farm:3'],'sbank',s.sbank,'jigsaw kept',!!s.prog['farm:0'].med);
await p.screenshot({path:OUT+'5-after-sliders-'+mode+'.png'});
await tap(p.getByRole('button',{name:'Reset Pack…'}).first(),600);console.log(mode,'jigsaw only now',await p.getByRole('main').getByRole('button',{name:'Jigsaw',exact:true}).count(),await p.getByRole('main').getByRole('button',{name:'Sliders',exact:true}).count(),await p.getByRole('main').getByRole('button',{name:'Both',exact:true}).count());
await tap(p.getByRole('main').getByRole('button',{name:'Jigsaw',exact:true}),700);s=await st();console.log(mode,'jigsaw reset: farm gone',!Object.keys(s.prog).some(k=>k.startsWith('farm:')),'bank',s.bank,'dogs kept',!!s.prog['dogs:0']);
// Both
await seed({prog,sprog});await tap(p.locator('[aria-label="Grown-up settings, press and hold"]').first(),2300,1400);await pin('1234');await tap(p.getByText('Unlocks',{exact:true}).first(),700);
await tap(p.getByRole('button',{name:'Reset Pack…'}).first(),600);await tap(p.getByRole('main').getByRole('button',{name:'Both',exact:true}),700);s=await st();
console.log(mode,'both reset',!Object.keys(s.prog).some(k=>k.startsWith('farm:')),!Object.keys(s.sprog).some(k=>k.startsWith('farm:')),'banks',s.bank,s.sbank);
console.log(mode,'errs',errs);await ctx.close();}
await b.close();})();
