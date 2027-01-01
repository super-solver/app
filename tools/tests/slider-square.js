// My Puzzles slider square (0.3.7, Ross 12-16): Jigsaw / Slider Square switch on the Add a Puzzle sheet, drag the square,
// it is saved (st.mine[].sq) and the square sliders use it. Usage: node tools/tests/slider-square.js [OUTDIR]  (needs :8765, /tmp/mp/photo.jpg)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const fs=require('fs');
const OUT=(process.argv[2]||'/mnt/project-files/super-solver/screens/v037')+'/';fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,ms=60,w=700)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(w);};
const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')));
await p.goto('http://localhost:8765/?nosw');await p.evaluate(m=>{localStorage.clear();indexedDB.deleteDatabase('supersolver');localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,sl6:1,mode:m}));},mode);await p.reload();await p.waitForTimeout(1500);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('[aria-label*="ettings"][aria-label*="hold"]').first(),2300);for(const k of '1234')await tap(p.getByRole('button',{name:k,exact:true}).first());await p.waitForTimeout(800);
await tap(p.locator('.ss-set').getByRole('button',{name:'My Puzzles',exact:true}).first());await tap(p.getByText('+ Add a Puzzle'));
await p.locator('input[type=file][accept="image/*"]').first().setInputFiles('/tmp/mp/photo.jpg');await p.waitForTimeout(1200);await p.locator('#mp-name').fill('Backyard');
await p.screenshot({path:OUT+'1-jigsaw-view-'+mode+'.png'});
await tap(p.getByRole('button',{name:'Slider Square'}));
const fr=await p.locator('[role=dialog] div[style*="width: 600px; height: 450px"]').boundingBox();
const imgBefore=await p.evaluate(()=>document.querySelector('[role=dialog] img').style.left);
await touch('touchStart',fr.x+300,fr.y+225);for(let k=1;k<=5;k++){await touch('touchMove',fr.x+300-k*10,fr.y+225);await p.waitForTimeout(20);}await touch('touchEnd');await p.waitForTimeout(300);
const imgAfter=await p.evaluate(()=>document.querySelector('[role=dialog] img').style.left);
await p.screenshot({path:OUT+'2-slider-square-'+mode+'.png'});
console.log(mode,'picture did not move in Slider Square view',imgBefore===imgAfter);
await tap(p.getByRole('button',{name:'Make & Add Another'}),60,100);await p.getByText('Choose a picture from Photos or Files').waitFor();await p.waitForTimeout(700);await tap(p.getByRole('button',{name:'Done'}),60,400);
const m=(await st()).mine[0];console.log(mode,'saved sq',m.sq,m.sq<0.5);
// open the slider (Easy 3x3, square) from My Puzzles
await tap(p.getByText('Back to Puzzles'));await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));});
await tap(p.getByRole('button',{name:/^My Puzzles/}).first(),60,900);await tap(p.getByRole('radio',{name:'Sliders'}).first(),60,800);
await p.screenshot({path:OUT+'3-ribbon-'+mode+'.png'});
await tap(p.getByRole('button',{name:'Play Easy'}).first(),60,1200);
const bp=await p.evaluate(()=>document.querySelector('button[aria-label="Tile 1"]').style.backgroundPosition);
console.log(mode,'tile 1 background',bp,'(centre would be -96.3px)');
await p.waitForTimeout(3500);await p.screenshot({path:OUT+'4-slider-'+mode+'.png'});
console.log(mode,'errs',errs);await ctx.close();}
await b.close();})();
