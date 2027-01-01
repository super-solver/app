// 0.2.4 audio: Wow clip plays through the Web Audio context on Hard and Superstar solves; ambient audio session; wake on touch.
// Needs /tmp/s4/wow.wav (any short clip). Server: python3 -m http.server 8765 in the repo root.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1133,height:744},hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__starts=[];window.__dec=0;const S=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.__starts.push(this.buffer?this.buffer.duration:0);return S.apply(this,a);};
  const D=BaseAudioContext.prototype.decodeAudioData;BaseAudioContext.prototype.decodeAudioData=function(...a){window.__dec++;return D.apply(this,a);};
  navigator.audioSession={type:'auto'};});
await p.goto('http://localhost:8765/?nosw&dev');
const wav=fs.readFileSync('/tmp/s4/wow.wav').toString('base64');
await p.evaluate(async(w)=>{localStorage.setItem('supersolver.app',JSON.stringify({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},prog:{'farm:1':{easy:true,med:true}},sel:{'farm:1':'hard'},placed:{}}));
  const bin=Uint8Array.from(atob(w),c=>c.charCodeAt(0));await new Promise(r=>{const q=indexedDB.open('supersolver',1);q.onupgradeneeded=()=>q.result.createObjectStore('audio');q.onsuccess=()=>{const t=q.result.transaction('audio','readwrite');t.objectStore('audio').put(new Blob([bin],{type:'audio/wav'}),'wow');t.oncomplete=r;};});},wav);
await p.reload();await p.waitForTimeout(1200);
await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);
console.log('audioSession type',await p.evaluate(()=>navigator.audioSession.type),'decoded',await p.evaluate(()=>window.__dec));
await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(700);
await p.getByRole('button',{name:/^Play /}).nth(1).click();await p.waitForTimeout(1000);
console.log('level',await p.locator('h1 + span').first().innerText());
await p.evaluate(()=>{window.__starts=[];});await p.getByText('Solve puzzle').click();await p.waitForTimeout(1500);
const st=await p.evaluate(()=>window.__starts);console.log('buffer starts after Hard solve',JSON.stringify(st),'wow played',st.some(d=>d>0.9));
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,400));process.exit(1)});
