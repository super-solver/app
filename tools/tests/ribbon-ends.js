// Ribbon arrows stop at the first and last puzzle and dim at each end; swipe too.
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tap=async(l)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(800);};
await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));
const info=()=>p.evaluate(()=>{const r=document.querySelector('.noscroll[style*="scroll-snap-type: x"]');const bk=document.querySelector('[aria-label="Scroll back"]'),nx=document.querySelector('[aria-label="Scroll for more puzzles"]');return `scroll ${Math.round(r.scrollLeft)}/${r.scrollWidth-r.clientWidth} back ${bk.disabled?'off':'on'} next ${nx.disabled?'off':'on'}`;});
console.log('start',await info());
for(let i=0;i<4;i++){await tap(p.getByLabel('Scroll for more puzzles'));console.log('next',await info());}
await p.screenshot({path:'/mnt/project-files/super-solver/screens/fix-ribbon-end.png'});
for(let i=0;i<3;i++){await tap(p.getByLabel('Scroll back'));console.log('back',await info());}
await touch('touchStart',900,400);for(let k=1;k<=20;k++){await touch('touchMove',900-k*40,400);await p.waitForTimeout(16);}await touch('touchEnd');await p.waitForTimeout(1200);console.log('swipe',await info());
console.log('errs',errs);await b.close();})();
