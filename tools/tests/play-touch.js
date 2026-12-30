const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
const SH='/mnt/project-files/super-solver/screens/';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true,isMobile:false});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const cdp=await ctx.newCDPSession(p);
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const drag=async(sx,sy,tx,ty,hold=300)=>{await touch('touchStart',sx,sy);await p.waitForTimeout(hold);for(let k=1;k<=15;k++){await touch('touchMove',sx+(tx-sx)*k/15,sy+(ty-sy)*k/15);await p.waitForTimeout(20);}await touch('touchEnd');await p.waitForTimeout(600);};
const tap=async(loc)=>{const bb=await loc.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(500);};
await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(800);
await tap(p.getByRole('button',{name:/Play Easy/}).first());await p.waitForTimeout(1200);
const pieces=p.locator('button[aria-label="Puzzle piece"]');console.log('pieces',await pieces.count(),await p.locator('h1').allInnerTexts());
await p.screenshot({path:SH+'app-play-start.png'});
const board=await p.locator('div[style*="width: 760px; height: 570px"]').first().boundingBox();
const place=async(i)=>{const pc=pieces.nth(i);await pc.scrollIntoViewIfNeeded();const bb=await pc.boundingBox();
 const bp=await pc.locator('span').first().evaluate(e=>[e.style.backgroundPosition,e.style.width,e.style.height]);
 const [px,py]=bp[0].split(' ').map(v=>-parseFloat(v));const w=parseFloat(bp[1]),h=parseFloat(bp[2]);const sc=board.width/760;
 await drag(bb.x+bb.width/2,bb.y+bb.height/2,board.x+(px+w/2)*sc+4,board.y+(py+h/2)*sc-3);};
const left=async()=>(await p.locator('text=/left/').first().innerText().catch(()=>'?'));
console.log('before',await left());
await place(0);console.log('after 1 touch drag',await left());
await place(0);await place(0);console.log('after 3',await left());
// scroll-vs-drag: quick swipe in tray should scroll, not pick up
const t0=await pieces.nth(0).boundingBox();await drag(t0.x+t0.width/2,t0.y+t0.height/2,t0.x+t0.width/2,t0.y-200,20);console.log('after quick swipe',await left());
await p.screenshot({path:SH+'app-play-3placed.png'});
// relaunch: reload page and come back
await p.reload();await p.waitForTimeout(1200);await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(800);
console.log('chips after relaunch',await p.evaluate(()=>document.body.innerText.match(/In progress|Solved/g)));
await tap(p.getByRole('button',{name:/Play Easy/}).first());await p.waitForTimeout(1200);console.log('resume',await left());
// finish by placing all
let n=await pieces.count();for(let i=0;i<n;i++){await place(0);} await p.waitForTimeout(2500);
console.log('end text',(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,200));
await p.screenshot({path:SH+'app-play-solved.png'});
console.log('saved',await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));return [s.prog,Object.keys(s.placed||{})]}));
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
