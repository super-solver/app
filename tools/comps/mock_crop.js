// My Puzzles slider crop mock (Ross 12-16): the Add a Puzzle sheet with a Jigsaw / Slider Square switch over the crop frame.
// Mock only: the overlay is injected into the live sheet, the app is not changed. Usage: node mock_crop.js OUTDIR (app on :8766, /tmp/mp/photo.jpg)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,ms=60,w=700)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(w);};
await p.goto('http://localhost:8766/?nosw');await p.evaluate(m=>{localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,mode:m}));},mode);await p.reload();await p.waitForTimeout(1500);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('[aria-label*="ettings"][aria-label*="hold"]').first(),1300);for(const k of '1234')await tap(p.getByRole('button',{name:k,exact:true}).first());await p.waitForTimeout(800);
await tap(p.locator('.ss-set').getByRole('button',{name:'My Puzzles',exact:true}).first());await tap(p.getByText('+ Add a Puzzle'));
await p.locator('input[type=file][accept="image/*"]').first().setInputFiles('/tmp/mp/photo.jpg');await p.waitForTimeout(1200);await p.locator('#mp-name').fill('Backyard');
await p.screenshot({path:OUT+'/crop-0-now-'+mode+'.png'});
const inject=async(slider,x)=>p.evaluate(([slider,x,dark])=>{document.querySelectorAll('.mockx').forEach(e=>e.remove());
  const fr=document.querySelector('[role=dialog] div[style*="width: 600px; height: 450px"]');fr.style.position='relative';
  const ink=dark?'#EEF1F6':'#2D2A27',inv=dark?'#1F2A42':'#FFFFFF',track=dark?'#222D45':'#E3DED6';
  const seg=document.createElement('div');seg.className='mockx';seg.style.cssText='position:absolute;left:50%;top:-62px;transform:translateX(-50%);display:flex;gap:4px;padding:4px;border-radius:24px;background:'+track+';z-index:5;font:600 16px Jost,system-ui';
  [['Jigsaw',!slider],['Slider Square',slider]].forEach(([l,on])=>{const s=document.createElement('span');s.textContent=l;s.style.cssText='height:40px;padding:0 20px;border-radius:20px;display:flex;align-items:center;background:'+(on?ink:'transparent')+';color:'+(on?inv:ink);seg.appendChild(s);});
  fr.parentElement.style.position='relative';fr.parentElement.style.marginTop='70px';fr.parentElement.appendChild(seg);
  const sq=document.createElement('div');sq.className='mockx';
  sq.style.cssText='position:absolute;top:0;left:'+x+'px;width:450px;height:450px;box-sizing:border-box;pointer-events:none;z-index:4;'+(slider?'border:4px solid #FFFFFF;box-shadow:0 0 0 999px rgba(20,20,30,.55);':'border:3px dashed rgba(255,255,255,.9);');
  if(slider){const g=document.createElement('div');g.style.cssText='position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.55)),linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.55)),linear-gradient(90deg,rgba(255,255,255,.55),rgba(255,255,255,.55)),linear-gradient(90deg,rgba(255,255,255,.55),rgba(255,255,255,.55));background-size:100% 2px,100% 2px,2px 100%,2px 100%;background-position:0 33.3%,0 66.6%,33.3% 0,66.6% 0;background-repeat:no-repeat';sq.appendChild(g);
    const h=document.createElement('div');h.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:16px;align-items:center;padding:10px 18px;border-radius:24px;background:rgba(0,0,0,.45);color:#fff;font:600 17px Jost,system-ui;white-space:nowrap';h.textContent='◀  Drag to pick the square  ▶';sq.appendChild(h);}
  else{const t=document.createElement('div');t.style.cssText='position:absolute;left:8px;bottom:8px;padding:4px 10px;border-radius:12px;background:rgba(0,0,0,.5);color:#fff;font:600 13px Jost,system-ui';t.textContent='Slider square';sq.appendChild(t);}
  fr.appendChild(sq);
  const hint=[...document.querySelectorAll('[role=dialog] *')].find(e=>e.children.length===0&&/whole box becomes the puzzle|square becomes/.test(e.textContent));
  if(hint)hint.textContent=slider?'Drag the square left or right to pick the square sliders.':'Drag to move, pinch to zoom. The box is the jigsaw; the dashed square is the square sliders.';},[slider,x,mode==='dark']);
await inject(false,75);await p.screenshot({path:OUT+'/crop-1-jigsaw-'+mode+'.png'});
await inject(true,20);await p.screenshot({path:OUT+'/crop-2-slider-'+mode+'.png'});
console.log(mode,errs);await ctx.close();}
await b.close();})();
