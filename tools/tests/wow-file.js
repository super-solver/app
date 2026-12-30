const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',args:['--autoplay-policy=no-user-gesture-required']});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true,acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tap=async(l,ms=60)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(500);};
const openSet=async()=>{await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('[aria-label="Grown-Up Settings, hold"]').first(),2300);for(const k of '1234')await tap(p.getByRole('button',{name:k,exact:true}).first());await p.waitForTimeout(500);await tap(p.locator('[aria-label="Settings sections"]').getByText('Sound',{exact:true}));};// Wow lives in the Sound section since 0.3.6
await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1000);await openSet();
const inp=p.locator('#ss-wow');console.log('accept attr',await inp.getAttribute('accept'));
await inp.setInputFiles('/tmp/s4/notes.txt');await p.waitForTimeout(1200);console.log('txt toast',await p.evaluate(()=>document.body.innerText.includes('could not be played')));
await inp.setInputFiles('/tmp/s4/wow.wav');await p.waitForTimeout(1200);console.log('wav status',await p.evaluate(()=>document.body.innerText.match(/Plays on Hard[^\n]*/)?.[0]));
await p.screenshot({path:'/mnt/project-files/super-solver/screens/fix-wow-file.png'});
await p.reload();await p.waitForTimeout(1200);console.log('after relaunch: stored',await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('supersolver',1);q.onsuccess=()=>{const g=q.result.transaction('audio').objectStore('audio').get('wow');g.onsuccess=()=>r(!!g.result&&g.result.size);};})));
await openSet();console.log('name kept',await p.evaluate(()=>document.body.innerText.match(/Plays on Hard[^\n]*/)?.[0]));
await tap(p.getByText('Backup',{exact:true}).first());const dl=p.waitForEvent('download',{timeout:5000});await tap(p.getByRole('button',{name:'Save Backup'}));const d=await dl;const path='/tmp/s4/bk.json';await d.saveAs(path);
const j=JSON.parse(require('fs').readFileSync(path));console.log('backup audio keys',Object.keys(j.audio||{}),'len',(j.audio.wow||'').length);
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,500));process.exit(1)});
