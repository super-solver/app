// Slider Hint proposal (mock only, Ross 12-22): the Hint button, its look while it plays, the used-up state, the hold gate and the Settings row,
// drawn into the real app. The moves come from hint_solver.js. Usage: node tools/comps/mock_hint.js OUTDIR   (app on :8766)
const {chromium}=require('playwright');const {hint}=require('./hint_solver.js');const OUT=process.argv[2];require('fs').mkdirSync(OUT,{recursive:true});
const GRID={med:[4,3],hard:[4,4],star:[5,4],nova:[5,5]};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const mix=(C,R,n)=>{const L=C*R,a=[...Array(L).keys()];let g=L-1,last=-1;for(let i=0;i<n;i++){const r=Math.floor(g/C),c=g%C,nb=[];if(r>0)nb.push(g-C);if(r<R-1)nb.push(g+C);if(c>0)nb.push(g-1);if(c<C-1)nb.push(g+1);const ch=nb.filter(x=>x!==last),t=ch[Math.floor(rnd()*ch.length)];a[g]=a[t];a[t]=L-1;last=g;g=t;}return a;};
const all={easy:true,med:true,hard:true,star:true};const prog={};for(let i=0;i<24;i++)['farm','dogs','pets','sea'].forEach(p=>prog[p+':'+i]=all);
const BASE={lv:2,p24:1,um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false,slideNudge:false,game:'sliders',sprog:prog,prog,allS:true,allJ:true};
const PACK={farm:'Farm Animals',sea:'Sea Creatures'};
const BULB='<path d="M12 3a6.2 6.2 0 0 0-3.7 11.2c.7.6 1.1 1.3 1.2 2.1h5c.1-.8.5-1.5 1.2-2.1A6.2 6.2 0 0 0 12 3z" style="fill:FILL;stroke:currentColor;stroke-width:2.2px;stroke-linejoin:round"></path><path d="M9.8 19.2h4.4M10.6 21.6h2.8" style="fill:none;stroke:currentColor;stroke-width:2.2px;stroke-linecap:round"></path>';
const LOCK='<rect x="5" y="10.5" width="14" height="10" rx="2.5" style="fill:currentColor"></rect><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" style="fill:none;stroke:currentColor;stroke-width:2.4px;stroke-linecap:round"></path>';
// mode: 'ready' (left = 2, 1 or null for no limit), 'play', 'none'
const button=(mode,left,dark)=>{const face=mode==='none'?['var(--card)','var(--ink)','rgba(0,0,0,0.14)']:['#F2B632','#3A2A05','#B07D0A'];
 const dots=left==null?'':`<span style="display:flex;gap:7px">${[0,1].map(i=>`<span style="width:15px;height:15px;box-sizing:border-box;border-radius:8px;${i<left?'background:#3A2A05':'border:2.5px solid rgba(58,42,5,.55)'}"></span>`).join('')}</span>`;
 const svg=(p,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
 const body=mode==='none'?svg(LOCK,22)+'<span style="display:flex;flex-direction:column;line-height:1.05;text-align:left">More Hints<span style="font-size:12px;font-weight:600;color:var(--muted)">ask a grown-up</span></span>'
  :svg(BULB.replace('FILL',mode==='play'?'#FFF6C2':'none'),28)+`<span>${mode==='play'?'Watch!':'Hint'}</span>`+dots;
 return `<button data-hint aria-label="Hint" style="width:100%;height:64px;flex:none;border-radius:32px;background:${face[0]};color:${face[1]};box-shadow:0 5px 0 ${face[2]};display:flex;align-items:center;justify-content:center;gap:10px;font-size:${mode==='none'?21:23}px;font-weight:700">${body}</button>`;};
(async()=>{const b=await chromium.launch();const errs=[];
const open=async(o)=>{const [C,R]=GRID[o.lvl||'hard'];const id=(o.pack||'farm')+':'+(o.pic||0);seed=o.seed||7;const start=mix(C,R,120);const cells=o.cells||start;
 const ctx=await b.newContext({viewport:o.vp||{width:1133,height:744},deviceScaleFactor:o.vp?3:2,userAgent:o.ua});const p=await ctx.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),Object.assign({mode:o.mode},BASE,{slideNudge:!!o.nudge,ssel:{[id]:o.lvl||'hard'},sboard:{[id+'|'+(o.lvl||'hard')]:{start,cells,moves:o.moves||14}}}));
 await p.reload();await p.waitForTimeout(1000);await p.getByText('Tap to Play').click();await p.waitForTimeout(600);
 await p.locator(`button[aria-label="${PACK[o.pack||'farm']}"]`).click();await p.waitForTimeout(900);await p.getByRole('button',{name:/^(Play|Resume|Continue|Keep)/}).first().click();await p.waitForTimeout(900);return {p,C,R,cells};};
const put=(p,html,playing)=>p.evaluate(([html,playing])=>{const u=document.querySelector('button[aria-label="Undo"]');document.querySelector('[data-hint]')?.remove();u.insertAdjacentHTML('beforebegin',html);
 if(playing){const d=document.querySelector('[aria-label="Dark theme"]').getAttribute('aria-checked')==='true';u.style.background=d?'#5A3A55':'#F6C3D4';u.style.boxShadow='0 6px 0 '+(d?'#3E2840':'#E3A2B9');u.style.color=d?'rgba(255,255,255,.55)':'#FFF';const n=u.nextElementSibling;n.style.color='var(--muted)';}},[html,playing]);
const shot=async(p,n)=>{const m=await p.evaluate(()=>{let n=0;document.querySelectorAll('*').forEach(e=>{if((e.scrollLeft||e.scrollTop)&&!e.closest('.ss-set')){n++;e.scrollLeft=e.scrollTop=0;}});return n;});if(m)console.log('scroll reset',n,m);return p.screenshot({path:`${OUT}/${n}.png`});};
const fit=async(p,n)=>console.log(n,JSON.stringify(await p.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),t=document.querySelector('[data-hint]').parentElement,l=[...t.querySelectorAll('span')].find(x=>x.textContent==='Make this picture').getBoundingClientRect(),h=q('[data-hint]');return {gapAbove:+(h.top-l.bottom).toFixed(1),overflow:t.scrollHeight-t.clientHeight,hintH:+h.height.toFixed(1),hintW:+h.width.toFixed(1)};})));
// one slide drawn part way, the moving tile ringed in gold; a landed tile gets the same ring with a glow
const moving=(p,C,R,cells,cell,k)=>p.evaluate(([h,dx,dy,k])=>{const e=document.querySelector('[data-h="'+h+'"]');const s=e.offsetWidth+5;e.style.transition='none';e.style.transform=`translate(${dx*s*k}px,${dy*s*k}px)`;e.style.zIndex=4;e.style.boxShadow='0 0 0 5px #FFD866, 0 0 0 7px #B07D0A, 0 10px 18px rgba(0,0,0,.28)';},
 (()=>{const g=cells.indexOf(C*R-1);return [cells[cell],(g%C)-(cell%C),Math.floor(g/C)-Math.floor(cell/C),k];})());
// a mix whose first hint lands a tile, so the last frame shows the reward
let sd=1;for(;sd<500;sd++){seed=sd;const a=mix(4,4,120);const h=hint(a,4,4);if(h.landed.length===1&&h.slides.length===7&&a[0]!==0)break;}console.log('seed',sd);
await Promise.all(['light','dark'].map(async mode=>{
 let {p,C,R,cells}=await open({mode,seed:sd});const h=hint(cells,C,R);console.log('hint slides',h.slides.length,'lands',h.landed);
 await put(p,button('ready',2));await shot(p,'1-ready-'+mode);await fit(p,'hard');
 // play: three moments of the same hint
 const {slide}=require('./hint_solver.js');let a=cells;const L=C*R;
 for(let i=0;i<h.slides.length;i++){if(i===2||i===0){await put(p,button('play',1),true);const tag=i===0?'2-play-a-':'2-play-b-';await moving(p,C,R,a,h.slides[i],.5);await shot(p,tag+mode);await p.evaluate(t=>{const e=document.querySelector('[data-h="'+t+'"]');e.style.transition='';e.style.transform='none';e.style.zIndex=1;e.style.boxShadow='0 3px 0 rgba(0,0,0,.18), 0 6px 12px rgba(0,0,0,.12)';},a[h.slides[i]]);}
  await p.evaluate(t=>document.querySelector('[data-h="'+t+'"]').click(),a[h.slides[i]]);await p.waitForTimeout(250);a=slide(a,h.slides[i],L);}
 await p.evaluate(t=>{const e=document.querySelector('[data-h="'+t+'"]');e.style.zIndex=4;e.style.boxShadow='0 0 0 5px #FFD866, 0 0 0 7px #B07D0A, 0 0 34px 10px rgba(255,216,102,.85)';const u=document.querySelector('button[aria-label="Undo"]');u.style.background='#F0588A';u.style.boxShadow='0 6px 0 #B83A66';u.style.color='#FFF';u.nextElementSibling.style.color='var(--ink)';},h.landed[0]);
 await put(p,button('ready',1));await shot(p,'3-landed-'+mode);
 await p.evaluate(t=>{document.querySelector('[data-h="'+t+'"]').style.boxShadow='0 3px 0 rgba(0,0,0,.18), 0 6px 12px rgba(0,0,0,.12)';},h.landed[0]);
 await put(p,button('none'));await shot(p,'4-none-'+mode);
 // gate: the real sheet, opened from My Puzzles, with the hint wording; shot over the slider by copying its markup
 const g=await open({mode});await g.p.locator('button[aria-label="Back"]').click();await g.p.waitForTimeout(500);await g.p.locator('button[aria-label="Back"]').click();await g.p.waitForTimeout(700);
 await g.p.getByRole('button',{name:/^My Puzzles/}).first().click();await g.p.waitForTimeout(800);await g.p.getByRole('button',{name:/Add a Puzzle/}).first().click();await g.p.waitForTimeout(700);
 const html=await g.p.evaluate(()=>document.querySelector('[aria-label="Grown-ups only"]').parentElement.outerHTML);await g.p.context().close();
 await p.evaluate(html=>{const s=document.querySelector('button[aria-label="Undo"]').closest('.pk-fade');s.parentElement.insertAdjacentHTML('beforeend',html);const d=document.querySelector('[aria-label="Grown-ups only"]');d.querySelector('p').textContent='Press and hold the lock for 2 seconds to give 2 more hints for this puzzle.';d.parentElement.style.animation=d.style.animation='none';d.querySelectorAll('circle')[1].style.strokeDashoffset='145';},html);
 await p.waitForTimeout(400);await shot(p,'5-gate-'+mode);await p.context().close();
 // Settings row
 ({p}=await open({mode,nudge:true}));await p.evaluate(()=>{const e=document.querySelector('button[aria-label^="Grown-up settings"]');e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true}));});await p.waitForTimeout(2600);for(const d of '1234'){await p.getByRole('button',{name:d,exact:true}).click();await p.waitForTimeout(120);}await p.waitForTimeout(900);
 await p.getByRole('button',{name:'Sliders',exact:true}).click();await p.waitForTimeout(500);
 // the new row copies the Slider Nudge row and sits right under it
 await p.evaluate(()=>{const sw=[...document.querySelectorAll('.ss-set [role=switch]')].find(x=>/Slider Nudge/.test((x.closest('div')||x).textContent+x.getAttribute('aria-label')));let row=sw;while(row.parentElement&&!/Slide a Whole Row/.test(row.parentElement.textContent))row=row.parentElement;
  const n=row.cloneNode(true);const w=document.createTreeWalker(n,4);let t;while(t=w.nextNode()){if(t.data.trim()==='Slider Nudge')t.data='Limit Hints';else if(/wiggles/.test(t.data))t.data='Hint plays the next few moves. On: 2 per puzzle, and a grown-up can add 2 more. Off: no limit';}row.after(n);
  const on=n.matches('[role=switch]')?n:n.querySelector('[role=switch]');on.setAttribute('aria-label','Limit Hints');if(on.getAttribute('aria-checked')!=='true'){on.setAttribute('aria-checked','true');const k=[...on.querySelectorAll('*'),on].find(e=>/flex-start/.test(e.style.justifyContent));if(k){k.style.justifyContent='flex-end';k.style.background='#3D6B4C';}}});
 await shot(p,'9-settings-'+mode);await p.context().close();
 // other fits
 for(const [n,o] of [['6-medium-',{lvl:'med',pack:'sea'}],['7-5x5-',{lvl:'nova',pic:0}],['8-iphone-',{vp:{width:844,height:390}}]]){const r=await open(Object.assign({mode,seed:sd},o));await put(r.p,button('ready',2));await shot(r.p,n+mode);await fit(r.p,n+mode);await r.p.context().close();}
}));
console.log('errs',errs);await b.close();})().catch(e=>{console.error(e);process.exit(1)});
