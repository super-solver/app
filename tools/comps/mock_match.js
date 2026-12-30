// Matching game mock (Ross 12-16): a third "Match" mode on the pack screen; size picker (Small 4x3 now, Medium 5x4 and Big 6x6
// dimmed until the new pictures); board of face cards with a grey Curious Bird on the backs. Mock only: injected into the live
// pack screen, the app is not changed. Usage: node mock_match.js OUTDIR (app on :8766)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const [pk,mode] of [['farm','light'],['farm','dark'],['dogs','light']]){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/?nosw');await p.evaluate(([m,pk])=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,hd2:1,mu2:1,mode:m,bank:9,screen:'pack',pack:pk})),[mode,pk]);await p.reload();await p.waitForTimeout(1500);
const t=p.locator('.k-start').getByText('Play',{exact:true});if(await t.count()){await t.first().click();await p.waitForTimeout(900);await p.locator('button[aria-label="'+(pk==='farm'?'Farm Animals':'Dogs')+'"]').click();await p.waitForTimeout(900);}
const shot=async n=>{await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/match-${n}-${pk}-${mode}.png`});};
const setup=async(stage)=>p.evaluate(async([stage,dark,pk])=>{
  const {BIRD}=await import('/js/brand.js');
  const root=document.querySelector('.pk-fade.kid');const hdr=root.querySelector('.hdr');
  [...root.children].forEach(c=>{if(c!==hdr)c.style.display='none';});root.querySelectorAll('.mockx').forEach(e=>e.remove());
  // three-way mode switch
  const rg=hdr.querySelector('[role=radiogroup][aria-label="Puzzle kind"]');
  if(rg&&!rg.querySelector('.mockm')){const sl=[...rg.children].find(x=>/Sliders/.test(x.textContent));const m=sl.cloneNode(true);m.classList.add('mockm');
    m.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="8.5" height="16" rx="2" style="fill: currentColor"></rect><rect x="13" y="4" width="8.5" height="16" rx="2" style="fill: none; stroke: currentColor; stroke-width: 2.2px"></rect></svg>Match';rg.appendChild(m);}
  [...rg.children].forEach(x=>{const on=/Match/.test(x.textContent);x.style.setProperty('background',on?'var(--ink)':'transparent','important');x.style.setProperty('color',on?(dark?'#1F2A42':'#FFFFFF'):'var(--ink)','important');x.style.setProperty('box-shadow','none','important');});
  const sub=hdr.querySelector('h1+span');if(sub)sub.textContent=stage==='pick'?'Find the pairs!':(stage==='peek'?'Look closely…':'3 of 6 pairs found');
  const files={farm:['cow','pig','sheep','chicken','horse','duck'],dogs:['puppy','beagle','poodle','dalmatian','corgi','golden-retriever']}[pk];
  const F={farm:[[.475,.38,.30],[.64,.38,.30],[.52,.43,.28],[.46,.33,.28],[.50,.32,.30],[.50,.40,.32]],dogs:[[.5,.36,.34],[.5,.36,.34],[.5,.36,.34],[.5,.36,.34],[.5,.36,.34],[.5,.36,.34]]}[pk];
  const face=(i,D)=>{const [cx,cy,f]=F[i],W=D/f,H=W*.75;return `background:url(art/${files[i]}.jpg) ${-(cx*W-D/2)}px ${-(cy*H-D/2)}px/${W}px ${H}px no-repeat`;};
  const bird=BIRD[dark?'dark':'light'];
  const wrap=document.createElement('div');wrap.className='mockx';wrap.style.cssText='flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:28px';
  if(stage==='pick'){
    const sizes=[['Small','4 × 3 · 6 pairs',4,3,true],['Medium','5 × 4 · 10 pairs',5,4,false],['Big','6 × 6 · 18 pairs',6,6,false]];
    wrap.innerHTML=sizes.map(([n,d,c,r,on])=>{const cell=Math.floor(150/Math.max(c,r));let g='';for(let k=0;k<c*r;k++)g+=`<span style="width:${cell-6}px;height:${cell-6}px;border-radius:5px;${on&&k%5===1?face(k%6,cell-6):'background:var(--soft);box-shadow:inset 0 0 0 2px var(--line)'}"></span>`;
      return `<button style="width:290px;height:400px;border-radius:32px;background:var(--card);box-shadow:var(--sh);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:var(--ink);opacity:${on?1:.45}">
        <div style="display:grid;grid-template-columns:repeat(${c},${cell}px);gap:0;justify-items:center;align-items:center;filter:${on?'none':'grayscale(1)'}">${g}</div>
        <span style="font-size:32px;font-weight:700">${n}</span><span style="font-size:17px;font-weight:600;color:var(--muted)">${d}</span>
        ${on?'<span style="height:52px;padding:0 28px;border-radius:26px;background:var(--ink);color:'+(dark?'#1F2A42':'#fff')+';display:flex;align-items:center;font-size:20px;font-weight:700">Play</span>':'<span style="height:34px;padding:0 14px;border-radius:17px;background:var(--chip);color:var(--chipInk);display:flex;align-items:center;font-size:15px;font-weight:700">More pictures coming soon</span>'}</button>`;}).join('');
  } else {
    // 4 x 3 board: order of pairs, which are matched, which one is turned up now
    const order=[0,3,5,1,2,4,3,0,1,5,4,2],matched=new Set([0,7,3,8,4,11]),up=stage==='peek'?null:new Set([1]);const C=138;
    let cards='';order.forEach((s,k)=>{const show=stage==='peek'||matched.has(k)||(up&&up.has(k));
      cards+=show?`<div style="width:${C}px;height:${C}px;border-radius:22px;${face(s,C)};box-shadow:0 0 0 5px #fff,0 6px 14px rgba(0,0,0,.18)${matched.has(k)&&stage!=='peek'?',0 0 0 9px #3D9B5A':''};position:relative">${matched.has(k)&&stage!=='peek'?'<span style="position:absolute;right:-8px;top:-8px;width:34px;height:34px;border-radius:17px;background:#3D9B5A;box-shadow:0 0 0 3px #fff;display:flex;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>':''}</div>`
        :`<div style="width:${C}px;height:${C}px;border-radius:22px;background:var(--card);box-shadow:inset 0 0 0 4px var(--line),0 6px 14px rgba(0,0,0,.14);display:flex;align-items:center;justify-content:center"><span style="width:96px;height:96px;filter:grayscale(1);opacity:.55">${bird}</span></div>`;});
    const board=`<div style="display:grid;grid-template-columns:repeat(4,${C}px);gap:20px">${cards}</div>`;
    const btn=(l,bg,fg)=>`<span style="height:56px;padding:0 24px;border-radius:28px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:700">${l}</span>`;
    const tray=`<div style="width:220px;align-self:stretch;margin:40px 0;border-radius:28px;background:var(--card);box-shadow:var(--sh);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;color:var(--ink)">
      <span style="font-size:15px;font-weight:600;color:var(--muted)">Pairs found</span><span style="font-size:56px;font-weight:700;line-height:1">${stage==='peek'?0:3}<span style="font-size:26px;color:var(--muted)"> / 6</span></span>
      <span style="font-size:15px;font-weight:600;color:var(--muted)">Turns</span><span style="font-size:32px;font-weight:700;line-height:1">${stage==='peek'?0:5}</span>
      ${btn('Start Over','var(--soft)','var(--ink)')}</div>`;
    wrap.innerHTML=board+tray;
  }
  root.appendChild(wrap);
},[stage,mode==='dark',pk]);
if(pk==='farm'){await setup('pick');await shot('1-pick');await setup('peek');await shot('2-peek');}
await setup('play');await shot('3-play');
console.log(pk,mode,errs);await ctx.close();}
await b.close();})();
