const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tapXY=async(x,y,ms=60,w=500)=>{await touch('touchStart',x,y);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(w);};
const tap=async(l)=>{const bb=await l.boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2);};
const swipe=async(sx,sy,tx,ty)=>{await touch('touchStart',sx,sy);await p.waitForTimeout(16);for(let k=1;k<=20;k++){await touch('touchMove',sx+(tx-sx)*k/20,sy+(ty-sy)*k/20);await p.waitForTimeout(16);}await touch('touchEnd');await p.waitForTimeout(700);};
const pieces=p.locator('button[aria-label="Puzzle piece"]');const tray=p.locator('.noscroll').first();
const left=async()=>p.locator('text=/left/').first().innerText();
const target=async(i)=>{const board=await p.locator('div[style*="width: 760px; height: 570px"]').first().boundingBox();const bp=await pieces.nth(i).locator('span').first().evaluate(e=>[e.style.backgroundPosition,e.style.width,e.style.height]);const [px,py]=bp[0].split(' ').map(v=>-parseFloat(v));const w=parseFloat(bp[1]),h=parseFloat(bp[2]);const sc=board.width/760;return [board.x+(px+w/2)*sc+3,board.y+(py+h/2)*sc-2];};
for(const mode of ['Standard','Left Drag']){
await p.goto('http://localhost:8765/?nosw');await p.evaluate(m=>localStorage.setItem('supersolver.app',JSON.stringify({pickup:m})),mode);await p.reload();await p.waitForTimeout(1000);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await tap(p.getByRole('button',{name:/Play Easy/}).first());await p.waitForTimeout(900);
let bb=await pieces.nth(1).boundingBox();await swipe(bb.x+bb.width/2,bb.y+bb.height/2,bb.x+bb.width/2,bb.y-160);
console.log(mode,'up-swipe: scrollTop',await tray.evaluate(e=>e.scrollTop),'left',await left());
if(mode==='Left Drag'){for(let i=0;i<3;i++){bb=await pieces.nth(0).boundingBox();const [tx,ty]=await target(0);await swipe(bb.x+bb.width/2,bb.y+bb.height/2,tx,ty);}
 console.log('after 3 swipes',await left(),'scrollTop',await tray.evaluate(e=>e.scrollTop),'first piece y',Math.round((await pieces.nth(0).boundingBox()).y));
 await p.screenshot({path:'/mnt/project-files/super-solver/screens/fix-after-leftdrag-3placed.png'});}}
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)});
