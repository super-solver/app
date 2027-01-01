// Solved screen with two notices (Rounded/Friendly lettering, dark) at iPad and iPhone sizes; Hard fade steps.
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const fs=require('fs');
const SH='/mnt/project-files/super-solver/screens/';const SHAPES=JSON.parse(fs.readFileSync('/home/user/app/data/shapes.json'));
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const go=async(vw,vh,state,fn)=>{const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
 const tap=async(l)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(600);};
 const drag=async(sx,sy,tx,ty)=>{await touch('touchStart',sx,sy);await p.waitForTimeout(300);for(let k=1;k<=12;k++){await touch('touchMove',sx+(tx-sx)*k/12,sy+(ty-sy)*k/12);await p.waitForTimeout(20);}await touch('touchEnd');await p.waitForTimeout(500);};
 await p.goto('http://localhost:8765/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(Object.assign({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'}},s))),state);await p.reload();await p.waitForTimeout(1200);
 await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));
 const place=async()=>{const pc=p.locator('button[aria-label="Puzzle piece"]').first();const board=await p.locator('div[style*="width: 760px; height: 570px"]').first().boundingBox();const bb=await pc.boundingBox();
  const bp=await pc.locator('span').first().evaluate(e=>[e.style.backgroundPosition,e.style.width,e.style.height]);const [px,py]=bp[0].split(' ').map(v=>-parseFloat(v));const sc=board.width/760;
  await drag(bb.x+bb.width/2,bb.y+bb.height/2,board.x+(px+parseFloat(bp[1])/2)*sc,board.y+(py+parseFloat(bp[2])/2)*sc);};
 await fn(p,tap,place);console.log('errs',errs);await ctx.close();};
const easyIds=SHAPES['farm:1'].easy.map(x=>x.id);const pl={};easyIds.slice(0,-1).forEach(i=>pl[i]=1);
const st={prog:{'farm:0':{easy:true},'farm:2':{easy:true}},sel:{},placed:{'farm:1|easy':pl},font:'friendly',mode:'dark',pickup:'Standard'};
for(const [dev,vw,vh] of [['ipad',1133,744],['iphone',852,393]])
 await go(vw,vh,st,async(p,tap,place)=>{await tap(p.locator('[role=img][aria-label="Pig puzzle"]'));await p.waitForTimeout(800);await place();await p.waitForTimeout(3000);await p.screenshot({path:`${SH}solved-layout-${dev}.png`});});
if(process.argv[2]==='layout'){await b.close();return;}
// Hard fade steps
await go(1133,744,{prog:{'farm:0':{easy:true,med:true}},sel:{'farm:0':'hard'},pickup:'Standard'},async(p,tap,place)=>{await tap(p.locator('[role=img][aria-label="Cow puzzle"]'));await p.waitForTimeout(900);
 const op=()=>p.evaluate(()=>{const g=[...document.querySelectorAll('div[aria-hidden="true"]')].find(e=>e.style.transition.includes('opacity')&&e.style.inset==='0px');const o=document.querySelector('svg[width="760"]');return 'guide '+(g&&g.style.opacity)+' outline '+(o&&o.style.opacity);});
 for(let n=0;n<=10;n++){console.log(n,'placed',await op());if(n===3)await p.screenshot({path:SH+'fade-hard-3.png'});if(n<10)await place();}});
await b.close();})();
