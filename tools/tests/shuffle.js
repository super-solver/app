// Shuffle Tracks and the LoFi 1 default (0.5.2, Ross 12-28). The audio clock is moved ahead to reach the end of a track's turn.
// Usage: node tools/tests/shuffle.js [picture.png] (app on :8765)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];let bad=0;
const ok=(n,c,x)=>{console.log((c?'ok   ':'FAIL ')+n,x===undefined?'':JSON.stringify(x));if(!c)bad++;};
const open=async(saved)=>{const c=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript((sv)=>{if(sv&&!sessionStorage.sv){sessionStorage.sv=1;localStorage.setItem('supersolver.app',JSON.stringify(sv));}
    window.__src=[];window.__skip=0;const P=BaseAudioContext.prototype,g=Object.getOwnPropertyDescriptor(P,'currentTime').get;
    const S=AudioBufferSourceNode.prototype,st=S.start,sp=S.stop;
    S.start=function(...a){if(this.buffer&&this.buffer.duration>30){const d=this.buffer.duration;window.__src.push({n:d<60?'LoFi 1':d<125?'Magic':'Cozy',at:a[0]||0,now:g.call(this.context),stop:null,s:this});}return st.apply(this,a);};
    S.stop=function(...a){const r=window.__src.find(x=>x.s===this);if(r)r.stop=a[0];return sp.apply(this,a);};
    window.__clock=g;},saved);
  await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(700);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(1500);return p;};
const src=p=>p.evaluate(()=>window.__src.map(x=>({n:x.n,at:x.at,now:x.now,stop:x.stop})));
const last=async p=>{const l=await src(p);return l[l.length-1];};
const state=p=>p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));return {track:s.track,shuffle:s.shuffle,mu3:s.mu3};});
const settings=async p=>{const g=await p.locator('[aria-label="Grown-Up Settings, hold"]').first().boundingBox();
  await p.mouse.move(g.x+g.width/2,g.y+g.height/2);await p.mouse.down();await p.waitForTimeout(2400);await p.mouse.up();await p.waitForTimeout(400);
  for(const k of '1234')await p.getByRole('button',{name:k,exact:true}).first().click();await p.waitForTimeout(500);await p.getByText('Sound',{exact:true}).first().click();await p.waitForTimeout(300);};
const old={lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:true};
await Promise.all([
 (async()=>{const p=await open(null);ok('new install plays LoFi 1',(await last(p)).n==='LoFi 1');await p.close();})(),
 (async()=>{const p=await open({...old,track:'Cozy'});ok('saved Cozy moves to LoFi 1',(await last(p)).n==='LoFi 1');await p.close();})(),
 (async()=>{const p=await open({...old,track:'Magic'});ok('saved Magic stays',(await last(p)).n==='Magic');await p.close();})(),
 (async()=>{const p=await open({...old,mu3:1,track:'Cozy'});ok('Cozy picked later stays',(await last(p)).n==='Cozy');await p.close();})(),
 (async()=>{const p=await open(null);await settings(p);const sw=p.getByRole('switch',{name:/Shuffle Tracks/});
  ok('off by default',await sw.getAttribute('aria-checked')==='false');await sw.click();await p.waitForTimeout(400);
  ok('turning it on keeps the track playing',(await src(p)).length===1);
  const seg=n=>p.getByRole('button',{name:n,exact:true}).getAttribute('aria-pressed');
  ok('no single track marked',[await seg('LoFi 1'),await seg('Cozy'),await seg('Magic')].every(x=>x==='false'));
  if(process.argv[2])await p.screenshot({path:process.argv[2]});
  const fits=await p.evaluate(()=>{const h=[...document.querySelectorAll('h2')].find(x=>x.textContent==='Sound').parentElement;return h.scrollHeight<=h.clientHeight+1;});ok('Sound page fits without scrolling',fits);
  await p.getByRole('button',{name:'Hear It'}).click();await p.waitForTimeout(1500);const a=await last(p);ok('Hear It goes to another track',a.n!=='LoFi 1',a.n);
  await p.getByRole('button',{name:'LoFi 1',exact:true}).click();await p.waitForTimeout(1500);
  ok('picking a track plays it and turns shuffle off',(await last(p)).n==='LoFi 1'&&await sw.getAttribute('aria-checked')==='false',await state(p));await p.close();})(),
 (async()=>{const p=await open({...old,mu3:1,track:'LoFi 1',shuffle:true});const names=[(await last(p)).n];let early=0,join=1;
  // reads of the clock from the app's own timer check see it 150 s, then 300 s ahead; scheduling keeps the real clock
  for(let i=0;i<5;i++){const n=(await src(p)).length;
   await p.evaluate(()=>{const P=BaseAudioContext.prototype;window.__o=150;Object.defineProperty(P,'currentTime',{configurable:true,get(){const e=new Error().stack.split('\n');return window.__clock.call(this)+(e[2].includes('shuffleTick')?window.__o:0);}});});
   await p.waitForTimeout(700);if((await src(p)).length!==n)early++;
   await p.evaluate(()=>{window.__o=300;});await p.waitForFunction(k=>window.__src.length>k,n,{timeout:8000});await p.evaluate(()=>{window.__o=0;});await p.waitForTimeout(300);
   const l=await src(p),x=l[l.length-1],w=l[l.length-2];names.push(x.n);if(!(x.at>=w.stop-0.1&&x.at-w.stop<3))join=0;await p.waitForTimeout(2300);}
  ok('six turns, never the same twice in a row',names.every((n,i)=>!i||n!==names[i-1]),names);ok('no change before 3 minutes',!early);ok('next track starts as the last one ends',!!join);
  await p.getByRole('button',{name:'Music'}).first().click();await p.waitForTimeout(1500);const k=(await src(p)).length;await p.waitForTimeout(1200);ok('music off stays off',(await src(p)).length===k);await p.close();})(),
]);
ok('no errors',!errs.length,errs);await b.close();process.exit(bad?1:0);})();
