// Mock (Ross 12-16): pack unlocks split by mode. Home gets the Jigsaw / Sliders tab (as P13) and each mode opens its own packs;
// Settings > Unlocks gets per-pack Jigsaw / Sliders lines (Unlock / Reset … Progress with the inline Start Fresh confirm) and three
// "Unlock All" buttons. Mock only: the live app is screenshotted and the new parts are injected; the app is not changed.
// Usage: node tools/comps/mock_unlocks.js OUTDIR   (app served on :8766)
const {chromium}=require('playwright');const OUT=process.argv[2];require('fs').mkdirSync(OUT,{recursive:true});
const C={easy:'#3D9B5A',med:'#3B7DD8',hard:'#8B5CF6',star:'#F2B01E'};// P13 level colours
const pin=async(p)=>{for(const d of '1234'){const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(100);}await p.waitForTimeout(600);};
const holdGear=async(p)=>{const g=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(2400);await p.mouse.up();await p.waitForTimeout(500);};
// Jigsaw: Farm 5 Easy (3 Medium, 2 Hard), Dogs 2 Easy -> 7 jigsaw Easy solves: Dogs and Domestic Pets open, Sea Creatures at 9.
const prog={'farm:0':{easy:1,med:1,hard:1},'farm:1':{easy:1,med:1,hard:1},'farm:2':{easy:1,med:1},'farm:3':{easy:1},'farm:4':{easy:1},'dogs:0':{easy:1},'dogs:1':{easy:1}};
// Sliders: Farm 2 Easy (1 Medium) -> 2 slider Easy solves: only Farm is open, Dogs needs 1 more.
const sprog={'farm:0':{easy:1,med:1},'farm:1':{easy:1}};
(async()=>{const b=await chromium.launch();const errs=[];
for(const dark of [false,true]){const t=dark?'dark':'light';
 const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8766/?nosw');
 const seed=async(pr)=>{await p.evaluate(([d,pr,sp])=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,hd2:1,mu2:1,mode:d?'dark':'light',prog:pr,sprog:sp,game:'jigsaw',musicDef:false}));},[dark,pr,sprog]);await p.reload();await p.waitForTimeout(1200);
  const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(900);}};
 // Home: the live Home still opens a pack when EITHER count is reached, so each shot is seeded with that mode's progress only.
 await seed(prog);
 await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(900);
 const tog=await p.locator('[role=radiogroup][aria-label="Puzzle kind"]').evaluate(e=>{const c=e.cloneNode(true);[...c.querySelectorAll('[role=radio]')].forEach(r=>{if(r.textContent.trim()==='Match')r.remove();});return c.outerHTML;});
 for(const [game,pr] of [['jigsaw',prog],['sliders',sprog]]){
  await seed(pr);
  await p.evaluate(([C,pr,dark,tog,game])=>{
   const hdr=document.querySelector('.hdr');const sp=[...hdr.children].find(e=>e.style.flex==='1 1 0%'||e.style.flex==='1');
   const w=document.createElement('div');w.style.cssText='flex:1;display:flex;justify-content:center';w.innerHTML=tog;
   w.querySelectorAll('[role=radio]').forEach(b=>{const on=(b.textContent.trim()==='Sliders')===(game==='sliders');b.setAttribute('aria-checked',on);b.style.background=on?'var(--ink)':'transparent';b.style.color=on?(dark?'#1F2A42':'#FFFFFF'):'var(--ink)';});
   if(sp){sp.style.display='none';sp.after(w);}
   // P13 grid (5 x 5 circles in level colours) on open cards
   const keys=['farm','dogs','pets','sea'];
   const cards=[...document.querySelectorAll('button')].filter(b=>/^(Farm Animals|Dogs|Domestic Pets|Sea Creatures)(, locked)?$/.test(b.getAttribute('aria-label')||''));
   cards.forEach((card,ci)=>{const k=keys[ci];if(/locked/.test(card.getAttribute('aria-label')))return;
    card.style.justifyContent='flex-start';card.style.paddingTop='34px';card.style.gap='12px';
    const old=card.querySelector('div[aria-hidden="true"][style*="gap: 6px"]');if(old)old.remove();
    const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(5,18px);gap:5px;margin-top:2px';
    const ring=dark?'rgba(238,241,246,.45)':'rgba(45,42,39,.45)';
    const check='<svg width="10" height="10" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    for(let i=0;i<25;i++){const s=document.createElement('span');const q=pr[k+':'+i]||{};const l=q.hard?'hard':q.med?'med':q.easy?'easy':'';
     let css='width:18px;height:18px;box-sizing:border-box;border-radius:9px;display:flex;align-items:center;justify-content:center;';
     if(i===24)css+='visibility:hidden';else if(l)css+='background:'+C[l]+';box-shadow:0 0 0 2px var(--card)';else css+='border:2px solid '+ring+';'+(i<6?'':'opacity:.3');
     s.style.cssText=css;if(l)s.innerHTML=check;g.appendChild(s);}
    card.appendChild(g);});
  },[C,pr,dark,tog,game]);
  await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/home-${game}-${t}.png`});}
 // Settings > Unlocks with both counts
 await p.evaluate(([d,pr,sp])=>{localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,hd2:1,mu2:1,mode:d?'dark':'light',prog:pr,sprog:sp,placed:{'dogs:1|med':{0:1,1:1}},musicDef:false}));},[dark,prog,sprog]);
 await p.reload();await p.waitForTimeout(1200);{const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(900);}}
 await holdGear(p);await pin(p);
 await p.locator('.ss-set nav').getByText('Unlocks',{exact:true}).first().click();await p.waitForTimeout(400);
 if(!dark)await p.screenshot({path:`${OUT}/unlocks-0-before-${t}.png`});
 const states=dark?[['1-overview',{}]]:[['1-overview',{}],['2-ask',{ask:'dogs|jig'}],['3-done',{done:'dogs|jig'}],['4-bottom',{scroll:true,extra:true}],['5-switch-on',{sw:true}]];
 for(const [tag,o] of states){
  await p.evaluate((o)=>{
   const main=document.querySelector('.ss-set main');
   const G='#3D6B4C';
   // reuse the live page's own red-soft / green-ink values from the existing Reset Pack button and Open tick
   const rb=[...main.querySelectorAll('button')].find(x=>/Reset Pack/.test(x.textContent));
   const ok=[...main.querySelectorAll('span')].find(x=>/^Open ✓$/.test(x.textContent));
   const redSoft=rb?rb.style.background:'#F6DCD8',redInk=rb?rb.style.color:'#A3362D',okInk=ok?ok.style.color:'#2F7A45';
   const btn=(t,kind)=>{const s='flex:none;height:44px;padding:0 18px;border-radius:22px;font-size:15px;font-weight:700;';
     if(kind==='red')return `<button style="${s}background:${redSoft};color:${redInk}">${t}</button>`;
     if(kind==='go')return `<button style="${s}background:#C2453B;color:#FFFFFF">${t}</button>`;
     if(kind==='cancel')return `<button style="${s}padding:0 16px;background:var(--soft);font-weight:600">${t}</button>`;
     return `<button style="${s}background:var(--soft)">${t}</button>`;};
   const okT=`<span style="flex:none;font-size:15px;font-weight:700;color:${okInk}">Open ✓</span>`,doneT=`<span style="flex:none;font-size:15px;font-weight:700;color:${okInk}">Done ✓</span>`;
   const J=7,S=2;
   const packs=[
    ['farm','Farm Animals',0,{jig:'5 of 6 Easy · 2 Hard',sl:'2 of 6 Easy'}],
    ['dogs','Dogs',3,{jig:'2 of 6 Easy · 1 in progress',sl:''}],
    ['pets','Domestic Pets',6,{jig:'',sl:''}],
    ['sea','Sea Creatures',9,{jig:'',sl:''}]];
   const line=(k,name,at,mode,sum)=>{const lab=mode==='jig'?'Jigsaw':'Sliders',dot=mode==='jig'?'#3D6B4C':'#E0457F',n=mode==='jig'?J:S;
     const open=at<=n||(o.extra&&mode==='sl');const key=k+'|'+mode;
     let note,act;
     if(o.ask===key){note='Clears '+name+' '+(mode==='jig'?'jigsaw':'slider')+' checkmarks and puzzles in progress. Packs that are open stay open.';act=`<span style="flex:none;display:flex;gap:8px">${btn('Cancel','cancel')}${btn('Yes, Reset','go')}</span>`;}
     else if(o.done===key){note='Open · no progress yet';act=doneT;}
     else if(!open){note='Opens at '+at+' Easy '+(mode==='jig'?'jigsaws':'sliders')+' · '+n+' so far';act=btn('Unlock '+lab);}
     else if(sum){note=(at===0?'Open from the start':(o.extra&&mode==='sl'&&at>n?'Unlocked by a grown-up':'Open'))+' · '+sum;act=btn('Reset '+lab+' Progress…','red');}
     else{note=(at===0?'Open from the start':(o.extra&&mode==='sl'&&at>n?'Unlocked by a grown-up':'Open'))+' · no progress yet';act=okT;}
     return `<div style="display:flex;align-items:center;gap:12px;min-height:44px"><span style="width:96px;flex:none;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600"><span style="width:10px;height:10px;border-radius:5px;background:${dot}"></span>${lab}</span><span style="flex:1;min-width:0;font-size:13px;line-height:1.4;color:var(--muted)">${note}</span>${act}</div>`;};
   const rows=packs.map(([k,name,at,sum])=>`<div style="display:flex;flex-direction:column;gap:6px;padding-top:10px;margin-top:4px;border-top:1px solid var(--line)"><span style="font-size:16px;font-weight:600">${name}</span>${line(k,name,at,'jig',sum.jig)}${line(k,name,at,'sl',sum.sl)}</div>`).join('');
   const big=(t,primary)=>`<button style="height:56px;padding:0 24px;border-radius:var(--radius-xl);font-size:17px;font-weight:${primary?700:600};background:${primary?G:'var(--soft)'};color:${primary?'#FFFFFF':'var(--ink)'}">${t}</button>`;
   const sw=(on)=>`<div role="switch" aria-checked="${on}" style="min-height:64px;flex:none;border-radius:var(--radius-md);background:var(--card);display:flex;align-items:center;gap:16px;padding:10px 18px;text-align:left"><span style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:17px;font-weight:600">Offer Play Again</span><span style="font-size:14px;color:var(--muted2)">On: a solved screen also offers the same puzzle one level up. Off: only Next Puzzle, which goes to the next puzzle not yet solved on Easy. Harder levels stay on the puzzle cards.</span></span><span style="width:56px;height:32px;flex:none;border-radius:var(--radius-sm);background:${on?'#3D6B4C':'var(--line)'};display:flex;align-items:center;padding:3px;box-sizing:border-box;justify-content:${on?'flex-end':'flex-start'}"><span style="width:26px;height:26px;border-radius:13px;background:#FFFFFF;box-shadow:0 1px 3px var(--s20)"></span></span></div>`;
   const relock=`<div style="padding:16px 18px;border-radius:var(--radius-md);background:var(--card);display:flex;align-items:center;gap:12px;flex:none"><span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px"><span style="font-size:16px;font-weight:600">Relock Packs</span><span style="font-size:13px;line-height:1.4;color:var(--muted)">Locks again every pack opened with an Unlock button. Packs earned by solving stay open. No progress is lost.</span></span>${btn('Relock Packs')}</div>`;
   main.innerHTML=`<h2 style="margin:0;font-size:26px;font-weight:700">Unlocks</h2>
    <p style="margin:0;font-size:15px;line-height:1.45;color:var(--muted)">Medium and Hard open when Easy is solved. Jigsaws and sliders open packs on their own: each next pack opens after 3 more Easy solves of that kind.</p>
    ${sw(!!o.sw)}
    <div style="padding:16px 18px;border-radius:var(--radius-md);background:var(--card);display:flex;flex-direction:column;gap:6px;flex:none"><span style="font-size:17px;font-weight:600">Jigsaw · ${J} Easy solves · Sliders · ${S} Easy solves</span>${rows}</div>
    <div style="display:flex;flex-wrap:wrap;gap:12px;flex:none">${big('Unlock All Packs',true)}${big('Unlock All Jigsaw Packs')}${big('Unlock All Slider Packs')}</div>${o.extra?relock:''}`;
   main.scrollTop=o.scroll?main.scrollHeight:0;
  },o);
  await p.waitForTimeout(250);await p.screenshot({path:`${OUT}/unlocks-${tag}-${t}.png`});}
 // Pack ribbon: Solved chip takes the colour of the highest level solved (P13 colours). Superstar keeps its gold medal.
 {const rp={'farm:0':{easy:1,med:1,hard:1,star:1},'farm:1':{easy:1,med:1,hard:1},'farm:2':{easy:1,med:1},'farm:3':{easy:1},'farm:4':{easy:1,med:1}};
  await p.goto('http://localhost:8766/?nosw');
  await p.evaluate(([d,pr])=>{localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,hd2:1,mu2:1,mode:d?'dark':'light',prog:pr,game:'jigsaw',musicDef:false,sel:{'farm:0':'star','farm:1':'star','farm:2':'hard','farm:3':'med','farm:4':'hard'}}));},[dark,rp]);
  await p.reload();await p.waitForTimeout(1200);{const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(900);}}
  await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(1000);
  await p.screenshot({path:`${OUT}/chip-before-${t}.png`});
  await p.evaluate(([C,rp])=>{const names=['Cow','Pig','Sheep','Chicken','Horse','Duck'];
   [...document.querySelectorAll('span')].filter(x=>x.textContent==='Solved'&&x.style.position==='absolute').forEach(ch=>{
    let card=ch;for(let k=0;k<8&&card;k++){card=card.parentElement;const nm=names.findIndex(n=>card&&[...card.querySelectorAll('*')].some(e=>e.children.length===0&&e.textContent.trim()===n));if(nm>=0){const q=rp['farm:'+nm]||{};const l=q.hard?'hard':q.med?'med':'easy';ch.style.background=C[l];break;}}});},[C,rp]);
  await p.waitForTimeout(150);await p.screenshot({path:`${OUT}/chip-after-${t}.png`});
  if(!dark){await p.evaluate(()=>{const r=document.querySelector('.noscroll');r.style.scrollBehavior='auto';r.scrollLeft=r.scrollWidth;});await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/chip-after-end-${t}.png`});}}
 // Finish screen: today (Next Puzzle + Play Again) and with Offer Play Again off (Next Puzzle only)
 for(const kind of ['jigsaw']){ // sliders use the same finish buttons (no dev solve on the slider screen)
  await p.goto('http://localhost:8766/?nosw&dev');
  await p.evaluate(([d,pr,sp,kind])=>{localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,hd2:1,mu2:1,mode:d?'dark':'light',prog:pr,sprog:sp,game:kind==='slider'?'sliders':'jigsaw',musicDef:false,sfx:false}));},[dark,prog,sprog,kind]);
  await p.reload();await p.waitForTimeout(1200);{const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(900);}}
  await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(900);
  await p.getByRole('button',{name:/^Play Easy/}).nth(2).click();await p.waitForTimeout(kind==='slider'?4500:1500);
  await p.locator('button',{hasText:'Solve puzzle'}).first().click();await p.waitForTimeout(3500);
  await p.evaluate(()=>document.querySelectorAll('div[style*="z-index: 40"][style*="DEV"],div').forEach(e=>{if(e.textContent.startsWith('DEV')&&e.style.zIndex==='40')e.style.display='none';}));
  await p.screenshot({path:`${OUT}/finish-${kind}-before-${t}.png`});
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.startsWith('Play Again'));if(b)b.remove();
   // Next Puzzle skips puzzles already solved on Easy: after Sheep it goes to Duck (Horse and Chicken are solved), at Easy
   [...document.querySelectorAll('span,div')].filter(x=>x.children.length<=1&&x.textContent.trim()==='Solved').forEach(x=>{if(x.getBoundingClientRect().height<60&&getComputedStyle(x).backgroundColor!=='rgba(0, 0, 0, 0)')x.style.background='#3B7DD8';});
   const n=[...document.querySelectorAll('button')].find(x=>x.textContent.startsWith('Next Puzzle'));if(n){const sp=n.querySelector('span');if(sp)sp.textContent='Duck · Easy';
    // Ross 12-16: small square face close-up of the next puzzle (same crop as Match: FACEPT farm[5] = .50,.40,.32)
    const D=60,cx=.50,cy=.40,fw=.32,W=D/fw,H=W*.75;
    const col=document.createElement('span');col.style.cssText='display:flex;flex-direction:column;align-items:flex-start;line-height:1.1';while(n.firstChild)col.appendChild(n.firstChild);
    const th=document.createElement('span');th.style.cssText=`width:${D}px;height:${D}px;flex:none;border-radius:50%;box-shadow:0 0 0 3px #FFFFFF;background:url(art/duck.jpg) ${(-(cx*W-D/2)).toFixed(1)}px ${(-(cy*H-D/2)).toFixed(1)}px/${W.toFixed(1)}px ${H.toFixed(1)}px no-repeat`;
    n.style.flexDirection='row';n.style.justifyContent='center';n.style.gap='18px';n.appendChild(th);n.appendChild(col);}});
  await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/finish-${kind}-one-${t}.png`});}
 await ctx.close();}
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1)});
