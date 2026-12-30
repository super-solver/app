// Mock only (Ross 12-15): Sliders screens drawn over the live jigsaw screens. Nothing here ships.
// Puzzle screen (3x3 light, 5x5 dark with numbers), start sequence frames, solved screen, pack ribbon in Sliders mode.
// Usage: node tools/comps/mock_sliders.js OUTDIR   (needs :8765)
const {chromium}=require('playwright');const OUT=process.argv[2];require('fs').mkdirSync(OUT,{recursive:true});
// page-side helpers, injected once per page
const HELP=()=>{
 window.up=(x,y,w)=>{let e=document.elementFromPoint(x,y);while(e&&Math.abs(e.getBoundingClientRect().width-w)>12)e=e.parentElement;return e;};
 window.rng=(s)=>()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};
 window.scramble=(N,moves,seed)=>{const r=rng(seed);const a=[...Array(N*N).keys()];let g=N*N-1,last=-1;for(let k=0;k<moves;k++){const gr=Math.floor(g/N),gc=g%N;const nb=[];if(gr>0)nb.push(g-N);if(gr<N-1)nb.push(g+N);if(gc>0)nb.push(g-1);if(gc<N-1)nb.push(g+1);const c=nb.filter(x=>x!==last);const t=c[Math.floor(r()*c.length)];a[g]=a[t];a[t]=N*N-1;last=g;g=t;}return a;};
 // cells[i] = home index of the tile now in cell i (N*N-1 = gap)
 window.board=(S,N,cells,o={})=>{const t=S/N,gp=N<=3?6:N<=5?4:3,rad=N<=3?14:N<=5?9:6;let h=`<div class="sl-board" style="position:relative;width:${S}px;height:${S}px;border-radius:${rad+6}px;background:color-mix(in srgb,var(--ink) 10%,transparent);box-shadow:inset 0 3px 8px rgba(0,0,0,.18);${o.board||''}">`;
  cells.forEach((home,i)=>{const r=Math.floor(i/N),c=i%N;const gap=home===N*N-1;if(gap&&!o.full){if(o.pop)h+=tile(home,r,c,'transform:translateY(-26px) scale(1.18);opacity:.35;filter:drop-shadow(0 12px 14px rgba(0,0,0,.35));');return;}h+=tile(home,r,c,'');});
  function tile(home,r,c,ex){const hr=Math.floor(home/N),hc=home%N;const num=o.nums?`<span style="position:absolute;left:${N<=3?10:6}px;top:${N<=3?8:5}px;min-width:${N<=3?30:22}px;height:${N<=3?30:22}px;border-radius:99px;background:rgba(255,255,255,.88);color:#2A2350;font:800 ${N<=3?17:13}px Nunito,system-ui;display:flex;align-items:center;justify-content:center">${home+1}</span>`:'';
   return `<div style="position:absolute;left:${c*t+gp/2}px;top:${r*t+gp/2}px;width:${t-gp}px;height:${t-gp}px;border-radius:${rad}px;overflow:hidden;background-image:url(${o.img});background-size:${S*4/3}px ${S}px;background-position:${-(S/6+hc*t+gp/2)}px ${-(hr*t+gp/2)}px;box-shadow:0 3px 0 rgba(0,0,0,.18),0 6px 12px rgba(0,0,0,.12);${ex}">${num}</div>`;}
  return h+'</div>';};
 window.btn=(label,sub,bg,fg,icon,h=72)=>`<button style="width:100%;height:${h}px;border-radius:${h/2}px;background:${bg};color:${fg};border:0;display:flex;align-items:center;justify-content:center;gap:10px;font:700 24px var(--font,Nunito),system-ui;box-shadow:0 6px 0 color-mix(in srgb,${bg} 70%,#000)">${icon}<span style="display:flex;flex-direction:column;line-height:1.05">${label}${sub?`<span style="font-size:13px;font-weight:600;opacity:.8">${sub}</span>`:''}</span></button>`;
 window.UNDO='<svg width="28" height="28" viewBox="0 0 24 24"><path d="M9 14L4 9l5-5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10a6 6 0 010 12h-3" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>';
 window.AGAIN='<svg width="24" height="24" viewBox="0 0 24 24"><path d="M20 12a8 8 0 11-2.3-5.7M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 window.setSub=(txt)=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/pieces · \d+ placed/.test(n.textContent)){n.parentElement.textContent=txt;return;}}};
 window.mkPuzzle=(N,cells,o)=>{const card=up(60,400,800);card.id='slcard';let tray=[...document.querySelectorAll('div,span')].filter(e=>/^\d+ left$/.test(e.textContent.trim())).pop();while(tray&&!(tray.getBoundingClientRect().height>560&&tray.getBoundingClientRect().width<320))tray=tray.parentElement;const cs=getComputedStyle(card);
  card.innerHTML=`<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center">${board(o.S||560,N,cells,o)}</div>`;
  tray.innerHTML=`<div style="height:100%;box-sizing:border-box;padding:18px 18px 22px;display:flex;flex-direction:column;align-items:center;gap:14px;font-family:var(--font,Nunito),system-ui;color:var(--ink)">
   <div style="font-size:15px;font-weight:700;opacity:.75">${o.moves} moves</div>
   <div style="width:190px;height:190px;border-radius:18px;background-image:url(${o.img});background-size:253px 190px;background-position:-32px 0;box-shadow:0 0 0 5px var(--card),0 8px 18px rgba(0,0,0,.18)"></div>
   <div style="font-size:14px;font-weight:700;opacity:.7;margin-top:-4px">Make this picture</div>
   <div style="flex:1"></div>
   ${btn('Undo','',o.undoBg||'#F0588A','#fff',UNDO,88)}
   ${btn('Start Over','same mix-up','var(--card)','var(--ink)',AGAIN,64)}</div>`;};
};
const go=async(b,dark,fn)=>{const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();
 await p.goto('http://localhost:8765/?nosw&dev');await p.evaluate((d)=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify({lv:2,mode:d?'dark':'light'}));},dark);await p.reload();await p.waitForTimeout(900);
 await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);await p.getByRole('button',{name:/Farm Animals/}).first().click();await p.waitForTimeout(900);
 await p.evaluate(HELP);await fn(p);await ctx.close();};
const hideDev=async(p)=>p.evaluate(()=>{document.querySelectorAll('div,span').forEach(e=>{if(e.textContent.trim().startsWith('DEV')&&e.getBoundingClientRect().width<400&&e.getBoundingClientRect().y<60)e.style.display='none';});});
(async()=>{const b=await chromium.launch();
 // 1 ribbon in Sliders mode (square thumbnails with a 3x3 grid)
 await go(b,false,async(p)=>{await p.evaluate(()=>{const rs=[...document.querySelectorAll('[role=radio]')];const a=rs[0].getAttribute('style');rs[1].setAttribute('style',a);rs[0].style.setProperty('background','transparent','important');rs[0].style.setProperty('box-shadow','none','important');rs[0].style.setProperty('color','var(--ink)','important');rs[0].querySelectorAll('*').forEach(x=>{x.style.setProperty('color','var(--ink)','important');x.style.setProperty('fill','currentColor');});rs[0].setAttribute('aria-checked','false');rs[1].setAttribute('aria-checked','true');
   document.querySelectorAll('[role=img][aria-label$="puzzle"]').forEach(e=>{const r=e.getBoundingClientRect();const sq=document.createElement('div');sq.style.cssText=`position:absolute;inset:0;margin:auto;width:${r.height}px;height:${r.height}px;border-radius:18px;background-image:inherit;background-size:${r.height*4/3}px ${r.height}px;background-position:center;box-shadow:0 0 0 3px rgba(255,255,255,.9)`;
    sq.innerHTML='<svg width="100%" height="100%" viewBox="0 0 3 3" preserveAspectRatio="none" style="position:absolute;inset:0"><path d="M1 0V3M2 0V3M0 1H3M0 2H3" stroke="rgba(255,255,255,.85)" stroke-width=".03"/><rect x="2" y="2" width="1" height="1" fill="rgba(255,255,255,.55)"/></svg>';
    const bg=getComputedStyle(e).backgroundImage;e.style.background='color-mix(in srgb,var(--ink) 8%,transparent)';sq.style.backgroundImage=bg;if(getComputedStyle(e).position==='static')e.style.position='relative';e.appendChild(sq);});
   const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){n.textContent=n.textContent.replace(/(\d+) of 6 solved on Easy/,'0 of 6 sliders solved on Easy');}});
  await hideDev(p);await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/sl-ribbon.png`});});
 // 2 puzzle 3x3 light + start frames
 await go(b,false,async(p)=>{await p.getByRole('button',{name:/^Play /}).first().click();await p.waitForTimeout(1200);await hideDev(p);
  const img='art/cow.jpg';const N=3,sc=await p.evaluate(()=>scramble(3,40,7));
  await p.evaluate(([N,sc,img])=>{setSub('Easy · 3 × 3 slider');mkPuzzle(N,sc,{img,moves:4});},[N,sc,img]);await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/sl-puzzle-easy.png`});
  const card=await p.evaluate(()=>{const r=document.getElementById('slcard').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};});
  const solved=[...Array(9).keys()];
  const frames=[[solved,{full:true}],[solved,{pop:true}],[await p.evaluate(()=>scramble(3,3,7)),{board:'transform:perspective(1100px) rotateX(62deg) rotateY(9deg) rotateZ(-3deg) scale(.9);filter:blur(.8px);box-shadow:0 40px 50px rgba(0,0,0,.25)'}],[await p.evaluate(()=>scramble(3,20,7)),{board:'transform:perspective(1100px) rotateX(-38deg) rotateY(-7deg) rotateZ(2deg) scale(.94);filter:blur(.6px);box-shadow:0 -30px 40px rgba(0,0,0,.18)'}],[sc,{}]];
  for(let i=0;i<frames.length;i++){await p.evaluate(([cells,o,img])=>{const c=document.getElementById('slcard');c.innerHTML=`<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center">${board(560,3,cells,Object.assign({img},o))}</div>`;},[frames[i][0],frames[i][1],img]);await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/sl-start-${i+1}.png`,clip:card});}
 });
 // 3 puzzle 5x5 dark with number helper
 await go(b,true,async(p)=>{await p.getByRole('button',{name:/^Play /}).first().click();await p.waitForTimeout(1200);await hideDev(p);
  const sc=await p.evaluate(()=>scramble(5,160,11));await p.evaluate((sc)=>{setSub('Medium · 5 × 5 slider');mkPuzzle(5,sc,{img:'art/cow.jpg',moves:23,nums:true});},sc);await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/sl-puzzle-med-dark.png`});});
 // 4 solved
 await go(b,false,async(p)=>{await p.getByRole('button',{name:/^Play /}).first().click();await p.waitForTimeout(1200);await p.getByText('Solve puzzle').click();await p.waitForTimeout(3000);await hideDev(p);
  await p.evaluate(()=>{const a=document.querySelector('.art.art-farm-0.pk-rise')||[...document.querySelectorAll('.art')].find(e=>e.getBoundingClientRect().width>500);a.style.width='450px';a.style.marginLeft='75px';a.style.marginRight='75px';a.style.backgroundSize='600px 450px';a.style.backgroundPosition='center';
   const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){n.textContent=n.textContent.replace('Easy solved','Easy slider solved · 31 moves').replace('Medium and Hard are open','Medium and Hard sliders are open');}});
  await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/sl-solved.png`});});
 await b.close();})().catch(e=>{console.error(String(e).slice(0,900));process.exit(1)});
