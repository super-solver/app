// Sliders (0.2.50): ribbon in Sliders mode, start sequence, numbers, peek, resume, solve (solidify + finish), unlock text, dark mode.
// Usage: node tools/tests/sliders.js [OUTDIR]   (needs the app on :8765)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=(process.argv[2]||'/mnt/project-files/super-solver/screens/sliders-build')+'/';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,w=700)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(w);};
const shot=async(n)=>p.screenshot({path:OUT+n+'-'+mode+'.png'});
const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')));
await p.goto('http://localhost:8765/?nosw');await p.evaluate(m=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,mode:m,game:'sliders',playAgain:true})),mode);await p.reload();await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await shot('01-ribbon');
console.log(mode,'slider cards',await p.locator('[role=img][aria-label$=" slider"]').count());
await tap(p.getByRole('button',{name:'Play Easy'}).first(),300);await shot('02-show');await p.waitForTimeout(1500);await shot('03-popped');await p.waitForTimeout(700);await shot('04-spin');await p.waitForTimeout(900);await shot('05-play');
await p.waitForTimeout(450);await shot('06-nudge');
await tap(p.getByRole('button',{name:'Number helper'}),400);await shot('07-numbers');
await tap(p.getByRole('button',{name:'Peek at the picture'}),900);await shot('08-peek');await p.waitForTimeout(2500);
const s1=await st();console.log(mode,'saved start',!!(s1.sboard&&s1.sboard['farm:0|easy']&&s1.sboard['farm:0|easy'].start));
// one move from solved: tile 8 (home 7) sits in the last cell, the gap in cell 7
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));s.sboard={'farm:0|easy':{start:[0,1,2,3,4,5,6,8,7],cells:[0,1,2,3,4,5,6,8,7],moves:5}};s.slNums=false;localStorage.setItem('supersolver.app',JSON.stringify(s));});
await p.reload();await p.waitForTimeout(1200);await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await tap(p.getByRole('button',{name:'Play Easy'}).first(),900);await shot('09-resumed');
await tap(p.getByRole('button',{name:'Tile 8'}),250);await shot('10-merge');await p.waitForTimeout(500);await shot('11-shine');await p.waitForTimeout(1500);await shot('12-finish');await p.waitForTimeout(2600);await shot('13-finish-settled');
const s2=await st();console.log(mode,'sprog',JSON.stringify(s2.sprog),'board cleared',!(s2.sboard||{})['farm:0|easy'],'text',(await p.locator('text=Medium and Hard sliders are open').count()),'sub',await p.locator('text=Easy slider solved · 6 moves').count());
await tap(p.getByRole('button',{name:/Play Again/}),300);await p.waitForTimeout(3600);await shot('14-medium-4x3');
console.log(mode,'tiles 4x3',await p.locator('button[aria-label^="Tile "]').count(),'errs',errs);await ctx.close();}
await b.close();})();
