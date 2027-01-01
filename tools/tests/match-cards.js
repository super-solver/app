// Match cards 0.3.11 (Ross 12-16): new back (canvas P17 D) and no blank frame during a flip. Samples the flip every frame:
// the face turned toward the viewer must be visible. App on :8766. Screens to argv[2] if given.
const {chromium}=require('playwright');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();let bad=0;
for(const mode of ['light','dark']){
 const p=await b.newPage({viewport:{width:1133,height:744},deviceScaleFactor:OUT?2:1});
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(m=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,sl6:1,hd2:1,mu2:1,um1:1,musicDef:false,mode:m,matchOn:{farm:1},screen:'pack',pack:'farm',game:'match'}));},mode);
 await p.reload();await p.waitForTimeout(1000);const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(700);await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(700);}
 await p.getByRole('button',{name:/^Small/}).first().click();await p.waitForTimeout(600);
 const labels=await p.locator('[aria-label="Match cards"] button').evaluateAll(bs=>bs.map(b=>b.getAttribute('aria-label')));await p.waitForTimeout(4400);
 const watch=()=>p.evaluate(()=>new Promise(res=>{const btn=document.querySelectorAll('[aria-label="Match cards"] button')[0];const fl=btn.querySelector('.mflip');const [f,bk]=fl.children;const out=[];const t0=performance.now();
   const step=()=>{const m=new DOMMatrix(getComputedStyle(fl).transform);const front=m.m11>=0;const vis=getComputedStyle(front?f:bk).visibility;out.push([Math.round(performance.now()-t0),m.m11.toFixed(2),front?'front':'back',vis]);if(performance.now()-t0<600)requestAnimationFrame(step);else res(out);};requestAnimationFrame(step);}));
 const w1=watch();await p.locator('[aria-label="Match cards"] button').nth(0).click();const up=await w1;
 const blank=up.filter(x=>x[3]!=='visible');if(blank.length)bad++;console.log(mode,'flip up frames',up.length,'blank',blank.length,blank.slice(0,4));
 if(OUT){await p.locator('[aria-label="Match cards"] button').nth(5).click();await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/match-${mode}.png`});await p.waitForTimeout(1500);}
 else{const w2=watch();await p.locator('[aria-label="Match cards"] button').nth(5).click();await w2;const w3=watch();const dn=await w3;const bl=dn.filter(x=>x[3]!=='visible');if(bl.length)bad++;console.log(mode,'flip down frames',dn.length,'blank',bl.length);}
 // play to the end: confetti must be the jigsaw burst (cfall/csway/ctumble), 80 pieces from the board centre
 await p.waitForTimeout(1500);const pos={};labels.forEach((l,k)=>(pos[l]=pos[l]||[]).push(k));const cards=p.locator('[aria-label="Match cards"] button');
 for(const k of Object.keys(pos)){const [a,c]=pos[k];if((await cards.nth(a).getAttribute('aria-label'))===k&&(await cards.nth(c).getAttribute('aria-label'))===k)continue;await cards.nth(a).click();await p.waitForTimeout(150);await cards.nth(c).click();await p.waitForTimeout(500);}
 await p.waitForTimeout(1250);const nc=await p.locator('.cfall .csway .ctumble').count();if(nc!==80)bad++;console.log(mode,'finish confetti pieces',nc);
 if(OUT)await p.screenshot({path:`${OUT}/match-finish-${mode}.png`});
 const bird=await p.evaluate(()=>{const e=document.querySelector('.mbird');const r=e.getBoundingClientRect();return [Math.round(r.width),getComputedStyle(e).clipPath];});console.log(mode,'bird',bird);
 await p.close();}
await b.close();console.log(bad?'FAILED':'ALL PASS');process.exit(bad?1:0);})();
