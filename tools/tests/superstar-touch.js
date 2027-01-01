const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
// 0.1.15: turning moved from Superstar to the Supernova level (8x6); it opens once every puzzle in the pack is solved on Superstar (0.4.1).
const SH='/mnt/project-files/super-solver/screens/';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const cdp=await ctx.newCDPSession(p);
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const drag=async(sx,sy,tx,ty,hold=300)=>{await touch('touchStart',sx,sy);await p.waitForTimeout(hold);for(let k=1;k<=15;k++){await touch('touchMove',sx+(tx-sx)*k/15,sy+(ty-sy)*k/15);await p.waitForTimeout(20);}await touch('touchEnd');await p.waitForTimeout(600);};
const tapXY=async(x,y,ms=60)=>{await touch('touchStart',x,y);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(500);};
const tap=async(loc,ms)=>{const bb=await loc.boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2,ms);};
await p.goto('http://localhost:8765/?nosw');
await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},prog:Object.fromEntries(Array.from({length:24},(_,i)=>['farm:'+i,{easy:true,med:true,hard:true,star:true}])),sel:{'farm:1':'nova'}})));
await p.reload();await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(800);
const play=p.getByRole('button',{name:/Play/}).nth(1);console.log('btn',await play.innerText());await tap(play);await p.waitForTimeout(1200);
const pieces=p.locator('button[aria-label="Puzzle piece"]');console.log('pieces',await pieces.count(),await p.locator('h1').allInnerTexts());
const firstIds=await pieces.evaluateAll(es=>es.slice(0,4).map(e=>e.querySelector('span').style.backgroundPosition));
const board=await p.locator('div[style*="width: 760px; height: 570px"]').first().boundingBox();
const left=async()=>(await p.locator('text=/left/').first().innerText().catch(()=>'?'));
const rotOf=async(pc)=>pc.evaluate(e=>{for(let n=e;n;n=n.firstElementChild){const t=n.style.transform;if(t&&t.includes('rotate'))return t;}return '';});
const pc=pieces.nth(0);let bb=await pc.boundingBox();console.log('rot0',await rotOf(pc));
const bp=await pc.locator('span').first().evaluate(e=>[e.style.backgroundPosition,e.style.width,e.style.height]);
const [px,py]=bp[0].split(' ').map(v=>-parseFloat(v));const w=parseFloat(bp[1]),h=parseFloat(bp[2]);const sc=board.width/760;
const tx=board.x+(px+w/2)*sc+3,ty=board.y+(py+h/2)*sc-2;
// tilted drop
await drag(bb.x+bb.width/2,bb.y+bb.height/2,tx,ty);console.log('tilted drop',await left());
// tap to select, rotate until upright
bb=await pc.boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2);
const cw=p.locator('[aria-label*="lockwise"]');console.log('rotate btns',await cw.count());
await p.screenshot({path:SH+'app-play-superstar-selected.png'});
const deg=async()=>{const m=(await rotOf(pc)).match(/-?\d+/);return m?((+m[0])%360+360)%360:0;};for(let i=0;i<4&&(await deg())!==0;i++){await tap(p.locator('[aria-label*="lockwise"]').last());}
console.log('rot now',await rotOf(pc));
bb=await pc.boundingBox();await drag(bb.x+bb.width/2,bb.y+bb.height/2,tx,ty);console.log('upright drop',await left());
// back hold reset
const back=p.getByRole('button',{name:'Back'}).first();
await tap(back,80);await p.waitForTimeout(600);console.log('tap back ->',(await p.locator('h1').allInnerTexts()));
await tap(p.getByRole('button',{name:/Play/}).nth(1));await p.waitForTimeout(1000);console.log('resumed',await left());
const bk=await back.boundingBox();await tapXY(bk.x+bk.width/2,bk.y+bk.height/2,3300);await p.waitForTimeout(800);
console.log('after hold 3.3s',await p.locator('h1').allInnerTexts(),await left());
// new session order
await p.reload();await p.waitForTimeout(1200);await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(800);
await tap(p.getByRole('button',{name:/Play/}).nth(1));await p.waitForTimeout(1200);
const ids2=await pieces.evaluateAll(es=>es.slice(0,4).map(e=>e.querySelector('span').style.backgroundPosition));
console.log('order changed across sessions',JSON.stringify(firstIds)!==JSON.stringify(ids2));
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
