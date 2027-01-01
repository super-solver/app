// 0.4.4: My Puzzles card on Home: at most 4 random pictures; with more than 4 puzzles one fades to another every 6 s, every puzzle before a repeat.
// Usage: node tools/tests/mine-thumbs.js [SHOTDIR] (app on :8766). The page clock is driven by the test. Prints ok / FAIL lines; exit 1 on any FAIL.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');const OUT=process.argv[2];if(OUT)fs.mkdirSync(OUT,{recursive:true});
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':' -> '+JSON.stringify(x)));};
const ART=path.join(__dirname,'../../art');const PICS=fs.readdirSync(ART).filter(f=>/\.jpg$/.test(f)&&!/^face-/.test(f)).slice(0,12);
(async()=>{const b=await chromium.launch();
const open=async(n,o={})=>{const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:OUT?2:1,reducedMotion:o.still?'reduce':'no-preference'});const p=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok('no page error',false,e.message));await p.clock.install();
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(async({n,pics,mode})=>{const blobs=await Promise.all(pics.slice(0,n).map(f=>fetch('art/'+f).then(r=>r.blob())));
  await new Promise((res,rej)=>{const r=indexedDB.open('supersolver',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>{const t=r.result.transaction('audio','readwrite');blobs.forEach((x,i)=>t.objectStore('audio').put(x,'pic:t'+i));t.oncomplete=()=>{r.result.close();res();};t.onerror=rej;};});
  localStorage.setItem('supersolver.app',JSON.stringify({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false,mode,mine:blobs.map((_,i)=>({id:'t'+i,name:'Puzzle '+i,cut:'farm:'+i}))}));},{n,pics:PICS,mode:o.mode||'light'});
 await p.reload();await p.clock.runFor(1200);await p.waitForTimeout(300);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.clock.runFor(800);await p.waitForTimeout(200);return p;};
const show=p=>p.evaluate(()=>[...document.querySelectorAll('.mthumb')].map(s=>(s.lastElementChild.className.match(/art-mine-(\w+)/)||[])[1]));
const tick=async(p,ms=6000)=>{await p.clock.runFor(ms);return show(p);};
const diff=(a,c)=>a.filter((x,i)=>x!==c[i]).length;
const card=async(p,n)=>{if(OUT)await p.locator('button[aria-label^="My Puzzles"]').screenshot({path:OUT+'/'+n+'.png'});};
const jobs=[...['light','dark'].flatMap(mode=>[0,1,4,5,12].map(n=>async()=>{ // counts
 const t=mode+', '+n+' puzzles: ',p=await open(n,{mode});let s=await show(p);ok(t+'shows '+Math.min(4,n),s.length===Math.min(4,n)&&new Set(s).size===s.length,s);
 ok(t+'pictures loaded',await p.evaluate(()=>[...document.querySelectorAll('.mthumb-pic')].every(e=>/blob:/.test(getComputedStyle(e).backgroundImage))));await card(p,n+'-'+mode);
 if(n<=4){const e=await tick(p,60000);ok(t+'nothing changes',diff(s,e)===0,[s,e]);}
 else{const first=s,seen=new Set(s);let one=true,dup=true,again=false;for(let i=0;i<n-4;i++){const e=await tick(p);one=one&&diff(s,e)===1;dup=dup&&new Set(e).size===4;const x=e.find((v,j)=>v!==s[j]);if(seen.has(x))again=true;seen.add(x);s=e;}
  ok(t+'one picture changes every 6 s',one);ok(t+'never the same picture twice at once',dup);ok(t+'every puzzle had a turn before a repeat',seen.size===n&&!again,[...seen]);
  let twice=false,prev=-1;for(let i=0;i<20;i++){const e=await tick(p);const at=e.findIndex((v,j)=>v!==s[j]);if(diff(s,e)!==1||at===prev||new Set(e).size!==4)twice=true;prev=at;s=e;}ok(t+'keeps going, never the same spot twice in a row',!twice);}
 await p.context().close();})),
async()=>{ // the fade
 const p=await open(12);await tick(p);const f=await p.evaluate(()=>{const a=document.getAnimations().find(x=>x.animationName==='mthumb-in');if(!a)return null;a.pause();a.currentTime=800;const s=a.effect.target.parentElement;return {op:+getComputedStyle(a.effect.target).opacity,layers:s.children.length,ms:a.effect.getTiming().duration};});
 ok('slow fade over the old picture',f&&f.layers===2&&f.op>.3&&f.op<.7&&f.ms===1600,f);await card(p,'fade-half');await p.context().close();},
async()=>{ // random on opening Home, paused elsewhere
 const p=await open(12);const orders=new Set();for(let i=0;i<5;i++){orders.add((await show(p)).join());await p.locator('button[aria-label="Farm Animals"]').click();await p.clock.runFor(800);await tick(p,30000);await p.locator('button[aria-label="Back"]').click();await p.clock.runFor(800);await p.waitForTimeout(100);}ok('new random pictures each time Home opens',orders.size>=4,[...orders]);
 await p.waitForTimeout(700); // the look change covers the page for a moment
 const g=await p.locator('button[aria-label^="Grown-Up Settings"]').boundingBox();await p.mouse.move(g.x+20,g.y+20);await p.mouse.down();await p.clock.runFor(2300);await p.mouse.up();const s=await show(p);ok('paused under the PIN',diff(s,await tick(p,30000))===0);
 for(const d of '1234'){await p.getByRole('button',{name:d,exact:true}).click();await p.clock.runFor(100);}await p.clock.runFor(800);ok('paused under Settings',diff(s,await tick(p,30000))===0);
 await p.getByText('Back to Puzzles').click();await p.clock.runFor(800);await tick(p,6000);ok('goes on after Settings',diff(s,await show(p))>0);await p.evaluate(()=>Object.defineProperty(document,'hidden',{value:true,configurable:true}));const h=await show(p);ok('paused in the background',diff(h,await tick(p,30000))===0);
 await p.context().close();},
async()=>{ // a puzzle deleted in Settings leaves the card
 const p=await open(5);const g=await p.locator('button[aria-label^="Grown-Up Settings"]').boundingBox();await p.mouse.move(g.x+20,g.y+20);await p.mouse.down();await p.clock.runFor(2300);await p.mouse.up();for(const d of '1234'){await p.getByRole('button',{name:d,exact:true}).click();await p.clock.runFor(100);}await p.clock.runFor(800);
 const gone=await show(p);await p.locator('[aria-label="Settings sections"]').getByText('My Puzzles',{exact:true}).click();await p.clock.runFor(400);const i=+gone[0].slice(1);await p.getByRole('button',{name:/^Delete/}).nth(i).click();await p.clock.runFor(200);await p.getByRole('button',{name:/^Yes/}).first().click();await p.clock.runFor(500);await p.waitForTimeout(300);
 const s=await show(p);ok('a deleted puzzle leaves the card, the fifth takes its place',s.length===4&&!s.includes(gone[0])&&new Set(s).size===4,[gone,s]);await p.context().close();},
async()=>{const p=await open(12,{still:true});const s=await show(p);ok('Reduce Motion: 4 pictures stay put',s.length===4&&diff(s,await tick(p,60000))===0);await p.locator('button[aria-label^="My Puzzles"]').click();await p.clock.runFor(900);ok('the card still opens My Puzzles',await p.locator('[aria-label="Puzzle kind"]').count()===1);await p.context().close();}];
let k=0;await Promise.all([0,1,2,3].map(async()=>{while(k<jobs.length)await jobs[k++]();}));
await b.close();console.log(bad?bad+' failed':'all ok');process.exit(bad?1:0);})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1);});
