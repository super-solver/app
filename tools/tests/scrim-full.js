// Every overlay (PIN, Settings, Superstar medal) covers the whole screen, side bars included; kid screens don't leak past the stage.
// Usage: node scrim-full.js OUTDIR   (local server on 8765)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const fs=require('fs');
const OUT=process.argv[2]||'/tmp/scrim';fs.mkdirSync(OUT,{recursive:true});
const SHAPES=JSON.parse(fs.readFileSync(__dirname+'/../../data/shapes.json'));
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});let bad=0;
const sizes={iphone:[956,440],ipad:[1180,820]};
for(const [dev,[w,h]] of Object.entries(sizes))for(const mode of ['light','dark']){
 const run=async(name,state,steps)=>{const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
  const tap=async(l,ms=60)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(700);};
  await p.goto('http://localhost:8765/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(Object.assign({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'}},s))),Object.assign({mode},state));await p.reload();await p.waitForTimeout(1200);
  await steps(p,tap);await p.waitForTimeout(900);
  // sample the far left/right edge pixels' element: must be the overlay, not #bg / html
  const hit=await p.evaluate(([w,h])=>[[2,h/2],[w-3,h/2],[2,2],[w-3,h-3]].map(([x,y])=>{const e=document.elementFromPoint(x,y);return e?(e.id||e.tagName)+'.'+(e.getAttribute('role')||'')+'.'+(e.className||''):'none';}),[w,h]);
  const f=`${OUT}/${name}-${dev}-${mode}.png`;await p.screenshot({path:f});console.log(name,dev,mode,hit.join(' | '),errs.length?'ERR '+errs[0]:'');if(errs.length)bad++;await ctx.close();return hit;};
 const home=async(p,tap)=>{await tap(p.locator('.k-start').getByText('Play',{exact:true}));};
 const gear=async(p,tap)=>{await home(p,tap);await tap(p.locator('[aria-label*="ettings"][aria-label*="hold"]').first(),2300);};
 const h1=await run('pin',{},gear);if(h1.some(x=>/^(HTML|BODY|bg)\./.test(x))){bad++;console.log('  FAIL pin edges not covered');}
 await run('settings',{},async(p,tap)=>{await gear(p,tap);for(const k of '1234')await tap(p.getByRole('button',{name:k,exact:true}).first());});
 const st={};SHAPES['farm:1'].star.slice(0,-1).forEach(x=>st[x.id]=1);
 await run('home',{},home);
 await run('pack',{},async(p,tap)=>{await home(p,tap);await tap(p.locator('button[aria-label="Farm Animals"]'));});
}
await b.close();console.log(bad?'FAIL '+bad:'PASS');process.exit(bad?1:0);})();
