const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:1,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tapXY=async(x,y,ms=50,wait=120)=>{await touch('touchStart',x,y);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(wait);};
const tap=async(loc)=>{const bb=await loc.boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2,60,500);};
const left=async()=>(await p.locator('text=/left/').first().innerText());
const open=async(prog,btn,pick)=>{await p.goto('http://localhost:8765/?nosw');await p.evaluate(pr=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},prog:pr[0],pickup:pr[1],sel:{'farm:0':'nova'}})),[prog,pick]);await p.reload();await p.waitForTimeout(1000);
 await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(600);await tap(p.getByRole('button',{name:btn}).first());await p.waitForTimeout(1000);};
const pieces=p.locator('button[aria-label="Puzzle piece"]');
const target=async(i)=>{const board=await p.locator('div[style*="width: 760px; height: 570px"]').first().boundingBox();const bp=await pieces.nth(i).locator('span').first().evaluate(e=>[e.style.backgroundPosition,e.style.width,e.style.height]);
 const [px,py]=bp[0].split(' ').map(v=>-parseFloat(v));const w=parseFloat(bp[1]),h=parseFloat(bp[2]);const sc=board.width/760;return [board.x+(px+w/2)*sc+3,board.y+(py+h/2)*sc-2];};
const swipe=async(sx,sy,tx,ty)=>{await touch('touchStart',sx,sy);await p.waitForTimeout(16);for(let k=1;k<=20;k++){await touch('touchMove',sx+(tx-sx)*k/20,sy+(ty-sy)*k/20);await p.waitForTimeout(16);}await touch('touchEnd');await p.waitForTimeout(600);};
for(const mode of ['Standard','Left Drag']){await open({},/Play Easy/,mode);let b0=await pieces.nth(0).boundingBox();let t0=await target(0);await swipe(b0.x+b0.width/2,b0.y+b0.height/2,t0[0],t0[1]);console.log(mode,'quick left swipe ->',await left());}
for(const mode of ['Standard','Double-Tap']){await open({},/Play Easy/,mode);let b0=await pieces.nth(0).boundingBox();let t0=await target(0);await tapXY(b0.x+b0.width/2,b0.y+b0.height/2);await tapXY(b0.x+b0.width/2,b0.y+b0.height/2,50,500);await tapXY(t0[0],t0[1],50,700);console.log(mode,'double tap + board tap ->',await left());}
await open({},/Play Easy/,'Left Drag');console.log('start',await left());
// 1. immediate left swipe, no hold
let bb=await pieces.nth(0).boundingBox();let [tx,ty]=await target(0);await swipe(bb.x+bb.width/2,bb.y+bb.height/2,tx,ty);console.log('after quick left swipe',await left());
// 2. quick vertical swipe = scroll, no pickup
const tray=p.locator('.noscroll').first();const st0=await tray.evaluate(e=>e.scrollTop);bb=await pieces.nth(1).boundingBox();await swipe(bb.x+bb.width/2,bb.y+bb.height/2,bb.x+bb.width/2,bb.y-150);
console.log('after vertical swipe',await left(),'drag?',await p.locator('[style*="z-index: 60"]').count());
// 3. double tap then board tap (wrong spot then right spot)
await tray.evaluate(e=>e.scrollTop=0);await p.waitForTimeout(300);bb=await pieces.nth(0).boundingBox();[tx,ty]=await target(0);await p.evaluate(()=>{});
console.log('selected scale',await pieces.nth(0).evaluate(e=>{for(let n=e;n;n=n.parentElement){if(n.style&&n.style.transform&&n.style.transform.includes('scale'))return n.style.transform;}return e.parentElement.getAttribute('style').slice(0,200);}));
await p.screenshot({path:'/mnt/project-files/super-solver/screens/fix-after-doubletap-selected.png'});
const board=await p.locator('div[style*="width: 760px; height: 570px"]').first().boundingBox();
const far=[tx<board.x+380?board.x+700:board.x+40, ty<board.y+285?board.y+540:board.y+30];await tapXY(far[0],far[1],50,500);console.log('wrong board tap',await left());
await tapXY(tx,ty,50,700);console.log('right board tap',await left());
// single tap on a piece in Easy does nothing visible
await tray.evaluate(e=>e.scrollTop=0);await p.waitForTimeout(300);bb=await pieces.nth(0).boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2,50,600);await tapXY(board.x+380,board.y+285,50,500);console.log('single tap + board tap (should not place)',await left());
// 4. Supernova (only level with turning; open since every Farm puzzle here is solved on Superstar): single tap selects + turn buttons; double tap keeps selected
await open(Object.fromEntries(Array.from({length:24},(_,i)=>['farm:'+i,{easy:true,med:true,hard:true,star:true}])),/Play Supernova/,'Standard');
bb=await pieces.nth(0).boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2,50,600);console.log('star single tap -> turn btns',await p.locator('[aria-label="Turn clockwise"]').count());
bb=await pieces.nth(0).boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2);await tapXY(bb.x+bb.width/2,bb.y+bb.height/2,50,600);console.log('star double tap -> still selected',await p.locator('[aria-label="Turn clockwise"]').count());
const deg=async()=>{const t=await pieces.nth(0).evaluate(e=>{for(let n=e;n;n=n.firstElementChild){const t=n.style.transform;if(t&&t.includes('rotate'))return t;}return '';});const m=t.match(/-?\d+/);return m?((+m[0])%360+360)%360:0;};
[tx,ty]=await target(0);await tapXY(tx,ty,50,500);console.log('star tilted board tap',await left(),'deg',await deg());
for(let i=0;i<4&&(await deg())!==0;i++)await tap(p.locator('[aria-label="Turn clockwise"]'));
await tapXY(tx,ty,50,700);console.log('star upright board tap',await left());
// star: left swipe of a tilted piece picks up (then bounces back)
bb=await pieces.nth(0).boundingBox();[tx,ty]=await target(0);await swipe(bb.x+bb.width/2,bb.y+bb.height/2,tx,ty);console.log('star tilted swipe',await left());
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
