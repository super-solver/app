// Solve the last Superstar piece and screenshot the medal at iPad and iPhone sizes. Usage: node medal-look.js TAG
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const fs=require('fs');
const SH='/mnt/project-files/super-solver/screens/';const TAG=process.argv[2]||'after';
const ids=JSON.parse(fs.readFileSync(__dirname+'/../../data/shapes.json'))['farm:1'].star.map(p=>p.id);
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const [dev,vw,vh] of [['ipad',1133,744],['iphone',852,393]]){
const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:2,hasTouch:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tapXY=async(x,y,ms=60)=>{await touch('touchStart',x,y);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(450);};
const tap=async(l)=>{const bb=await l.boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2);};
const drag=async(sx,sy,tx,ty)=>{await touch('touchStart',sx,sy);await p.waitForTimeout(300);for(let k=1;k<=15;k++){await touch('touchMove',sx+(tx-sx)*k/15,sy+(ty-sy)*k/15);await p.waitForTimeout(20);}await touch('touchEnd');await p.waitForTimeout(600);};
await p.goto('http://localhost:8765/?nosw');
const pl={};ids.slice(0,-1).forEach(i=>pl[i]=1);
await p.evaluate(pl=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},prog:{'farm:1':{easy:true,med:true,hard:true}},sel:{'farm:1':'star'},placed:{'farm:1|star':pl},pickup:'Standard'})),pl);
await p.reload();await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(700);
await tap(p.getByRole('button',{name:/Play/}).nth(1));await p.waitForTimeout(1200);
const pc=p.locator('button[aria-label="Puzzle piece"]').first();
const rot=async()=>pc.evaluate(e=>{for(let n=e;n;n=n.firstElementChild){const t=n.style.transform;if(t&&t.includes('rotate'))return parseFloat(t.split('rotate(')[1]);}return 0;});
let bb=await pc.boundingBox();await tapXY(bb.x+bb.width/2,bb.y+bb.height/2);
for(let i=0;i<4&&((await rot())%360+360)%360!==0;i++)await tap(p.locator('[aria-label="Turn clockwise"]'));
const board=await p.locator('div[style*="width: 760px; height: 570px"]').first().boundingBox();
const bp=await pc.locator('span').first().evaluate(e=>[e.style.backgroundPosition,e.style.width,e.style.height]);
const [px,py]=bp[0].split(' ').map(v=>-parseFloat(v));const w=parseFloat(bp[1]),h=parseFloat(bp[2]);const sc=board.width/760;
bb=await pc.boundingBox();await drag(bb.x+bb.width/2,bb.y+bb.height/2,board.x+(px+w/2)*sc,board.y+(py+h/2)*sc);
await p.waitForTimeout(900);await p.screenshot({path:`${SH}medal-${TAG}-${dev}-early.png`});
await p.waitForTimeout(2600);await p.screenshot({path:`${SH}medal-${TAG}-${dev}.png`});
console.log(dev,'medal',await p.getByText('SUPERSTAR!').count(),'errs',errs);await ctx.close();}
await b.close();})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
