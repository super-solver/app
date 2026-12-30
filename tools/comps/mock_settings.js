const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
// Settings sections mock (Ross 12-15). Usage: node mock_settings.js OUTDIR (app served on :8766)
const OUT=process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,ms=60,w=700)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(w);};
await p.goto('http://localhost:8766/?nosw');await p.evaluate(m=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,mode:m,pickup:'Left Drag'})),mode);await p.reload();await p.waitForTimeout(1500);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('[aria-label*="ettings"][aria-label*="hold"]').first(),1300);for(const k of '1234')await tap(p.getByRole('button',{name:k,exact:true}).first());await p.waitForTimeout(800);
for(const [lab,f] of [['Jigsaw','jigsaw'],['Sliders','sliders'],['Sound','sound']]){await tap(p.getByRole('button',{name:lab,exact:true}).first(),60,600);await p.screenshot({path:OUT+'/set-'+f+'-'+mode+'.png'});}
console.log(mode,errs);await ctx.close();}
await b.close();})();
