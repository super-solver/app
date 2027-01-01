// Drag Tiles (Ross 12-15, 0.3.3): off by default; when on, dragging a tile next to the empty square past a third of a square slides it,
// a short drag springs back, and taps still work. Usage: node tools/tests/slider-drag.js [OUTDIR]  (needs the app on :8765)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=(process.argv[2]||'/mnt/project-files/super-solver/screens/v033')+'/';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,w=600)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(w);};
const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')));
await p.goto('http://localhost:8765/?nosw');await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl3:1,sl5:1,slideDrag:false,slideLine:false})));await p.reload();await p.waitForTimeout(800);await tap(p.locator('.k-start').getByText('Play',{exact:true}));{const o=await st()||{};console.log(mode,'0.3.6 turns Drag Tiles and Slide a Whole Row on once',o.slideDrag===true&&o.slideLine===true&&o.sl6===1);}
await p.evaluate(m=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl3:1,mode:m,game:'sliders',slideDrag:true,slideNudge:false})),mode);await p.reload();await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await tap(p.getByRole('button',{name:'Play Easy'}).first(),4200);
// find a tile next to the gap
const info=await p.evaluate(()=>{const t=[...document.querySelectorAll('button[aria-label^="Tile "]')];const g=t.find(x=>x.getAttribute('aria-label')==='Tile 9');const gb=g.getBoundingClientRect();
 for(const x of t){if(x===g)continue;const r=x.getBoundingClientRect();const dx=Math.round((gb.left-r.left)/r.width*0.98),dy=Math.round((gb.top-r.top)/r.height*0.98);if(Math.abs(dx)+Math.abs(dy)===1)return {n:x.getAttribute('aria-label'),x:r.left+r.width/2,y:r.top+r.height/2,dx:gb.left-r.left,dy:gb.top-r.top};}});
const drag=async(f)=>{await touch('touchStart',info.x,info.y);for(let k=1;k<=10;k++){await touch('touchMove',info.x+info.dx*f*k/10,info.y+info.dy*f*k/10);await p.waitForTimeout(16);}await p.screenshot({path:OUT+'drag-mid-'+mode+'.png'});await touch('touchEnd');await p.waitForTimeout(700);};
await drag(0.2);let s=await st();console.log(mode,'short drag springs back, moves',(s.sboard&&s.sboard['farm:0|easy'])?s.sboard['farm:0|easy'].moves:0);
await drag(0.8);s=await st();console.log(mode,'long drag slides, moves',s.sboard['farm:0|easy'].moves);await p.screenshot({path:OUT+'drag-after-'+mode+'.png'});
const sameSpot=await p.evaluate(n=>{const e=[...document.querySelectorAll('button')].find(x=>x.getAttribute('aria-label')===n);return e.style.transform;},info.n);console.log(mode,'tile transform after',sameSpot);
// tap still works: tap the tile back into the gap
await tap(p.getByRole('button',{name:info.n,exact:true}),700);s=await st();console.log(mode,'tap still works, moves',s.sboard['farm:0|easy'].moves);
console.log(mode,'errs',errs);await ctx.close();}
await b.close();})();
