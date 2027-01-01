// Ross 12-15: Add a Puzzle ghost card asks "Grown-Ups Only" (hold the lock) before the PIN; X / tap outside closes.
// After a solve the picker moves one level up (jigsaw and sliders). Usage: node tools/tests/gate-nextlevel.js [OUTDIR]
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=(process.argv[2]||'/mnt/project-files/super-solver/screens/ross-1215')+'/';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,w=700)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(w);};
const hold=async(l,ms)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(600);};
const seed=async(o)=>{await p.evaluate(o=>localStorage.setItem('supersolver.app',JSON.stringify(Object.assign({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},mode:'light'},o))),o);await p.reload();await p.waitForTimeout(1200);await tap(p.locator('.k-start').getByText('Play',{exact:true}));};
await p.goto('http://localhost:8765/?nosw');
await seed({});await tap(p.getByRole('button',{name:/^My Puzzles/}).first());await tap(p.getByRole('button',{name:/Add a Puzzle/}));await p.screenshot({path:OUT+'gate-1-open.png'});
console.log('gate shown',await p.getByText('Grown-Ups Only').count());
await tap(p.getByRole('button',{name:'Hold to unlock'}),400);console.log('quick tap keeps gate',await p.getByText('Grown-Ups Only').count(),'pin',await p.getByText('Enter Your PIN').count());
await p.mouse.click(60,700);await p.waitForTimeout(500);console.log('tap outside closes',await p.getByText('Grown-Ups Only').count());
await tap(p.getByRole('button',{name:/Add a Puzzle/}));await tap(p.getByRole('button',{name:'Close'}));console.log('X closes',await p.getByText('Grown-Ups Only').count());
await tap(p.getByRole('button',{name:/Add a Puzzle/}));const lk=p.getByRole('button',{name:'Hold to unlock'});const bb=await lk.boundingBox();await touch('touchStart',bb.x+66,bb.y+66);await p.waitForTimeout(550);await p.screenshot({path:OUT+'gate-2-holding.png'});await p.waitForTimeout(700);await touch('touchEnd');await p.waitForTimeout(600);
await p.screenshot({path:OUT+'gate-3-pin.png'});console.log('pin after hold',await p.getByText('Enter Your PIN').count());
// next level after a solve: jigsaw Easy -> Medium (dev solve), slider Easy -> Medium
await p.goto('http://localhost:8765/?nosw&dev');await seed({});await tap(p.locator('button[aria-label="Farm Animals"]'));await tap(p.getByRole('button',{name:'Play Easy'}).first());
await p.getByRole('button',{name:/solve/i}).first().click().catch(()=>{});await p.waitForTimeout(1500);
await tap(p.getByRole('button',{name:'Back',exact:true}));await p.screenshot({path:OUT+'next-1-jigsaw-ribbon.png'});
const s=JSON.parse(await p.evaluate(()=>localStorage.getItem('supersolver.app')));console.log('jigsaw sel after easy',s.sel['farm:0'],'play label',await p.getByRole('button',{name:'Play Medium'}).count());
console.log('errs',errs);await ctx.close();await b.close();})();
