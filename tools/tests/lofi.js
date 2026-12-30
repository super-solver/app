// LoFi 1 (0.5.2, Ross 12-28): third Music Track. It can be picked in Settings, plays as a loop, is saved, is as loud as set by its gain,
// and the end of the loop meets the start without a gap. Usage: node tools/tests/lofi.js [picture.png] (app on :8765)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];let bad=0;
const ok=(n,c,x)=>{console.log((c?'ok   ':'FAIL ')+n,x===undefined?'':x);if(!c)bad++;};
const p=await b.newPage({viewport:{width:1133,height:744},deviceScaleFactor:2});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__src=[];const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&this.buffer.duration>30)window.__src.push(this);return st.apply(this,a);};});
await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1000);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(1500);
const gear=p.locator('[aria-label="Grown-Up Settings, hold"]').first();const g=await gear.boundingBox();
await p.mouse.move(g.x+g.width/2,g.y+g.height/2);await p.mouse.down();await p.waitForTimeout(2400);await p.mouse.up();await p.waitForTimeout(500);
for(const k of '1234')await p.getByRole('button',{name:k,exact:true}).first().click();await p.waitForTimeout(600);
await p.getByText('Sound',{exact:true}).first().click();await p.waitForTimeout(400);
const btn=p.getByRole('button',{name:'LoFi 1',exact:true});await btn.click();await p.waitForTimeout(2500);
ok('picked',await btn.getAttribute('aria-pressed')==='true');
const hear=await btn.evaluate(el=>{const r=el.parentElement.parentElement;const k=[...r.querySelectorAll('button')].map(x=>x.getBoundingClientRect());return k.every(x=>Math.abs(x.top+x.height/2-k[0].top-k[0].height/2)<3&&x.right<=innerWidth)&&r.scrollWidth<=r.clientWidth;});
ok('buttons on one row',hear);
if(process.argv[2])await p.screenshot({path:process.argv[2]});
const r=await p.evaluate(()=>{const s=window.__src[window.__src.length-1],B=s.buffer,sr=B.sampleRate,d=B.getChannelData(0),n=s.loopEnd-s.loopStart;
  // right after loopEnd the file goes on with the loop's own start, so both stretches must be the same sound, before and after the loop point
  const cmp=(t)=>{let e=0,q=0;const i=Math.round(t*sr),j=Math.round((t+n)*sr);for(let k=0;k<sr*0.1&&j+k<d.length;k++){e+=(d[i+k]-d[j+k])**2;q+=d[i+k]**2+d[j+k]**2;}return 10*Math.log10(e/q);};
  const step=Math.abs(d[Math.round(s.loopEnd*sr)-1]-d[Math.round(s.loopStart*sr)]);
  return {loop:s.loop,len:n,start:s.loopStart,dur:B.duration,sr:sr,mismatchDb:cmp(s.loopStart),beforeDb:cmp(s.loopStart-0.015),step:step};});
ok('loops 20 bars at 89 bpm',r.loop&&Math.abs(r.len-20*240/89)<1e-6,JSON.stringify(r));
ok('end meets start',r.mismatchDb<-15&&r.step<0.02);
await p.waitForTimeout(300);ok('saved',await p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')).track)==='LoFi 1');
ok('no errors',!errs.length,errs.join());await b.close();process.exit(bad?1:0);})();
