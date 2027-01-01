// Sliders (0.2.50; grids 0.3.5: Hard 4x4, Superstar 5x4): My Puzzles slider ribbon + board, Hard solve -> Superstar unlocked, Superstar medal, Settings > Play slider rows, every pack has sliders (0.3.0): the 3rd Easy slider solve opens Dogs.
// Usage: node tools/tests/sliders-more.js [OUTDIR]   (needs :8765 and /tmp/mp/photo.jpg)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const fs=require('fs');const OUT=(process.argv[2]||'/mnt/project-files/super-solver/screens/sliders-build')+'/';
const PHOTO=fs.readFileSync('/tmp/mp/photo.jpg').toString('base64');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,w=700)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(w);};
const seed=async(o)=>{await p.evaluate(o=>localStorage.setItem('supersolver.app',JSON.stringify(Object.assign({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,mode:'light',game:'sliders'},o))),o);await p.reload();await p.waitForTimeout(1200);await tap(p.locator('.k-start').getByText('Play',{exact:true}));};
await p.goto('http://localhost:8765/?nosw');
await p.evaluate(async(b64)=>{const bin=atob(b64);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const blob=new Blob([u],{type:'image/jpeg'});
  await new Promise((res,rej)=>{const r=indexedDB.open('supersolver',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>{const t=r.result.transaction('audio','readwrite');t.objectStore('audio').put(blob,'pic:mt');t.oncomplete=res;t.onerror=rej;};});},PHOTO);
// My Puzzles
await seed({mine:[{id:'mt',name:'Backyard',cut:'farm:0'}]});await tap(p.getByRole('button',{name:/^My Puzzles/}).first());await p.screenshot({path:OUT+'20-mine-ribbon.png'});
await tap(p.getByRole('button',{name:'Play Easy'}).first(),3800);await p.screenshot({path:OUT+'21-mine-board.png'});
// Hard one move from solved -> Superstar unlocked
const near=(c,r=c)=>{const n=c*r,a=[...Array(n).keys()];a[n-1]=n-2;a[n-2]=n-1;return a;};
await seed({sprog:{'farm:1':{easy:true,med:true}},ssel:{'farm:1':'hard'},sboard:{'farm:1|hard':{start:near(4),cells:near(4),moves:40}}});await tap(p.locator('button[aria-label="Farm Animals"]'));
await tap(p.getByRole('button',{name:'Play Hard'}).first(),900);await tap(p.getByRole('button',{name:'Tile 15'}),2400);await p.waitForTimeout(1500);await p.screenshot({path:OUT+'22-superstar-unlocked.png'});
console.log('superstar unlocked',await p.getByText('Superstar unlocked!').count(),await p.getByText('A 5 × 4 slider!',{exact:false}).count());
await tap(p.getByRole('button',{name:'Try Superstar'}),3900);await p.screenshot({path:OUT+'23-superstar-5x4.png'});console.log('5x4 tiles',await p.locator('button[aria-label^="Tile "]').count());
// Superstar one move from solved -> medal
await seed({sprog:{'farm:1':{easy:true,med:true,hard:true}},ssel:{'farm:1':'star'},sboard:{'farm:1|star':{start:near(5,4),cells:near(5,4),moves:80}}});await tap(p.locator('button[aria-label="Farm Animals"]'));
await tap(p.getByRole('button',{name:'Play Superstar'}).first(),900);await tap(p.getByRole('button',{name:'Tile 19'}),2400);await p.waitForTimeout(2000);await p.screenshot({path:OUT+'24-superstar-medal.png'});
// a 3rd Easy slider solve opens Dogs (0.3.0 order), which has sliders
await seed({sprog:{'farm:0':{easy:true},'farm:1':{easy:true}},sboard:{'farm:2|easy':{start:near(3),cells:near(3),moves:9}}});await tap(p.locator('button[aria-label="Farm Animals"]'));
await p.evaluate(()=>document.querySelector('.noscroll').scrollLeft=400);await p.waitForTimeout(400);
await tap(p.getByRole('button',{name:'Play Easy'}).nth(2),900);await tap(p.getByRole('button',{name:'Tile 8'}),3200);await p.screenshot({path:OUT+'25-new-pack.png'});
console.log('new pack text',await p.getByText('New pack unlocked:').count());
await tap(p.getByRole('button',{name:'Back',exact:true}),900);await tap(p.getByRole('button',{name:'Back',exact:true}),900);await p.screenshot({path:OUT+'26-home.png'});
await tap(p.locator('button[aria-label="Dogs"]'),900);await p.screenshot({path:OUT+'27-dogs-sliders.png'});console.log('dogs slider cards',await p.locator('[role=img][aria-label$=" slider"]').count(),'soon',await p.getByText('Sliders are on the way!').count());
console.log('errs',errs);await ctx.close();await b.close();})();
