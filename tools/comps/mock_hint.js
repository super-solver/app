// Slider Hint pictures for canvas P19, taken from the built app (Ross 12-23). Usage: node tools/comps/mock_hint.js OUTDIR   (app on :8766)
const {chromium}=require('playwright');const OUT=process.argv[2];require('fs').mkdirSync(OUT,{recursive:true});
const L4={easy:true,med:true,hard:true,star:true};const all={};for(let i=0;i<24;i++)['farm','sea'].forEach(k=>all[k+':'+i]=L4);
const BASE={lv:2,p24:1,um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false,slideNudge:false,game:'sliders',prog:all,sprog:all,allS:true,allJ:true};
// boards from the first mock, so the pictures compare: seeded random moves from the solved picture
const mix=(C,R,sd)=>{let s=sd;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};const L=C*R,a=[...Array(L).keys()];let g=L-1,last=-1;for(let i=0;i<120;i++){const r=Math.floor(g/C),c=g%C,nb=[];if(r>0)nb.push(g-C);if(r<R-1)nb.push(g+C);if(c>0)nb.push(g-1);if(c<C-1)nb.push(g+1);const ch=nb.filter(x=>x!==last),t=ch[Math.floor(rnd()*ch.length)];a[g]=a[t];a[t]=L-1;last=g;g=t;}return a;};
const GRID={med:[4,3],hard:[4,4],nova:[5,5]};
(async()=>{const b=await chromium.launch();let bad=0;
const start=async(mode,o={})=>{const ctx=await b.newContext({viewport:o.vp||{width:1133,height:744},deviceScaleFactor:o.vp?3:2});const p=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{bad=1;console.log('ERR',e.message);});
 const lvl=o.lvl||'hard',id=(o.pack==='Sea Creatures'?'sea':'farm')+':0',cells=mix(...GRID[lvl],1);await p.goto('http://localhost:8766/?nosw');
 await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),Object.assign({mode},BASE,{slideNudge:!!o.nudge,ssel:{[id]:lvl},sboard:{[id+'|'+lvl]:{start:cells,cells,moves:14}}}));await p.reload();await p.waitForTimeout(900);await p.getByText('Tap to Play').click();await p.waitForTimeout(600);
 if(o.home)return p;await p.locator(`button[aria-label="${o.pack||'Farm Animals'}"]`).click();await p.waitForTimeout(900);await p.getByRole('button',{name:/^(Play|Resume|Continue|Keep)/}).first().click();await p.waitForTimeout(900);return p;};
const shot=(p,n)=>p.screenshot({path:`${OUT}/${n}.png`});const hint=p=>p.locator('button[aria-label^="Hint"], button[aria-label^="More hints"]').click();
const done=p=>p.waitForFunction(()=>!/Watch!/.test(document.body.innerText));
const hold=async(p,n,ms)=>{const q=await p.getByRole('button',{name:n}).boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await p.mouse.down();await p.waitForTimeout(ms);};
await Promise.all(['light','dark'].map(async m=>{
 let p=await start(m);await shot(p,'1-ready-'+m);await hint(p);
 // hold the third move half way: every tile's slide is paused, then let go
 await p.waitForFunction(()=>/17 moves/.test(document.body.innerText));await p.waitForTimeout(400);await p.evaluate(()=>new Promise(r=>{const go=()=>{const a=document.getAnimations().filter(x=>x.transitionProperty==='left'||x.transitionProperty==='top');if(!a.length)return requestAnimationFrame(go);a.forEach(x=>{x.pause();x.currentTime=160;});window.__a=a;r();};go();}));await shot(p,'2-play-b-'+m);await p.evaluate(()=>window.__a.forEach(x=>x.finish()));
 await p.waitForFunction(()=>[...document.querySelectorAll('[data-h]')].some(e=>/34px/.test(e.style.boxShadow)));await p.waitForTimeout(200);await shot(p,'3-landed-'+m);await done(p);
 await hint(p);await p.waitForTimeout(600);await done(p);await p.waitForTimeout(300);await shot(p,'4-none-'+m);
 await hint(p);await p.waitForTimeout(500);await hold(p,'Press and hold to unlock',1200);await shot(p,'5-gate-'+m);await p.waitForTimeout(1200);await p.mouse.up();await p.waitForTimeout(400);await p.getByRole('button',{name:'1',exact:true}).click();await p.waitForTimeout(200);await shot(p,'5b-pin-'+m);await p.context().close();
 p=await start(m,{home:true,nudge:true});await hold(p,/^Grown-up settings/,2400);await p.mouse.up();await p.waitForTimeout(400);for(const d of '1234'){await p.getByRole('button',{name:d,exact:true}).click();await p.waitForTimeout(100);}await p.waitForTimeout(800);
 await p.locator('[aria-label="Settings sections"]').getByText('Sliders',{exact:true}).click();await p.waitForTimeout(500);await shot(p,'9-settings-'+m);await p.context().close();
 for(const [n,o] of [['6-medium-',{lvl:'med',pack:'Sea Creatures'}],['7-5x5-',{lvl:'nova'}],['8-iphone-',{vp:{width:844,height:390}}]]){p=await start(m,o);await shot(p,n+m);await p.context().close();}
}));await b.close();process.exit(bad);})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1);});
