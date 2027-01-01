// Music loops (0.3.8, Ross 12-16): Cozy and Magic play as gapless looping buffers, on by default; track and volume change live;
// old Track 1/2/3 settings move to Cozy/Magic once (marker mu2). Usage: node tools/tests/music.js (app on :8765)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1133,height:744}});p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__src=[];const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&this.buffer.duration>30)window.__src.push({dur:this.buffer.duration,ls:this.loopStart,le:this.loopEnd,loop:this.loop,off:a[1]||0});return st.apply(this,a);};});
await p.goto('http://localhost:8765/?nosw');await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,sl6:1,hd2:1,track:'Track 2',musicDef:false})));await p.reload();await p.waitForTimeout(1200);
await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(2500);
const s1=await p.evaluate(()=>window.__src);console.log('on by default after migration, Track 2 -> Magic:',JSON.stringify(s1));
await p.getByRole('button',{name:'Music'}).first().click();await p.waitForTimeout(500);await p.getByRole('button',{name:'Music'}).first().click();await p.waitForTimeout(1500);
console.log('toggle restarts:',(await p.evaluate(()=>window.__src.length)));
const saved=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));return s.track+' musicDef='+s.musicDef+' mu2='+s.mu2;});console.log('saved',saved);
console.log('errs',errs);await b.close();})();
