// Pack card progress grid mock (Ross 12-16): face higher, 5x5 grid of small circles under the title,
// last circle blank (future bonus), fill colour = highest level solved (gacha colours).
// Mock only: the grid is injected into the live Home, the app is not changed. Usage: node mock_progress.js OUTDIR (app on :8766)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=process.argv[2];
const C={easy:'#3D9B5A',med:'#3B7DD8',hard:'#8B5CF6',star:'#F2B01E',nova:'#E5484D'};
// example progress for a full 24-puzzle pack (highest level per puzzle, '' = not solved)
const FUT={farm:'star hard hard med easy easy nova star med easy easy easy med   easy     easy    ',dogs:'easy easy med easy hard easy easy med easy',pets:'easy med easy easy',sea:'easy easy'};
const seq=s=>{const a=s.split(' ');while(a.length<24)a.push('');return a.slice(0,24);};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const prog={'farm:0':{easy:1,med:1,hard:1,star:1},'farm:1':{easy:1,med:1,hard:1},'farm:2':{easy:1,med:1},'farm:3':{easy:1},'farm:4':{easy:1},'dogs:0':{easy:1},'dogs:1':{easy:1,med:1},'pets:0':{easy:1},'sea:0':{easy:1}};
const sprog={'farm:0':{easy:1,med:1,hard:1},'farm:1':{easy:1,med:1},'farm:2':{easy:1},'dogs:0':{easy:1}};
await p.goto('http://localhost:8766/?nosw');await p.evaluate(([m,prog,sprog])=>{localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,mode:m,prog,sprog,bank:9,screen:'home'}));},[mode,prog,sprog]);await p.reload();await p.waitForTimeout(1500);
const t=p.getByText('Tap to Play');if(await t.count()){await t.first().click();await p.waitForTimeout(900);}
await p.screenshot({path:OUT+'/prog-0-now-'+mode+'.png'});
await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(900);
const tog=await p.locator('[role=radiogroup][aria-label="Puzzle kind"]').evaluate(e=>e.outerHTML);
await p.getByRole('button',{name:'Back',exact:true}).first().click();await p.waitForTimeout(900);
for(const [tag,future,game] of [['today',false,'jigsaw'],['sliders',false,'sliders'],['full',true,'jigsaw']]){
await p.evaluate(([C,FUT,prog,future,seqSrc,dark,tog,game])=>{const seq=eval(seqSrc);
  document.querySelectorAll('.mockt').forEach(e=>e.remove());
  const hdr=document.querySelector('.hdr');const sp=[...hdr.children].find(e=>e.style.flex==='1 1 0%'||e.style.flex==='1');
  const w=document.createElement('div');w.className='mockt';w.style.cssText='flex:1;display:flex;justify-content:center';w.innerHTML=tog;
  w.querySelectorAll('[role=radio]').forEach(b=>{const on=(b.textContent.trim()==='Sliders')===(game==='sliders');b.setAttribute('aria-checked',on);b.style.background=on?'var(--ink)':'transparent';b.style.color=on?(dark?'#1F2A42':'#FFFFFF'):'var(--ink)';});
  if(sp){sp.style.display='none';sp.after(w);}
  const keys=['farm','dogs','pets','sea'];
  const cards=[...document.querySelectorAll('button')].filter(b=>/^(Farm Animals|Dogs|Domestic Pets|Sea Creatures)$/.test(b.getAttribute('aria-label')||''));
  cards.forEach((card,ci)=>{const k=keys[ci];
    card.style.justifyContent='flex-start';card.style.paddingTop='34px';card.style.gap='12px';
    const old=card.querySelector('div[aria-hidden="true"][style*="gap: 6px"]');if(old)old.remove();
    card.querySelectorAll('.mockg').forEach(e=>e.remove());
    let lv=[];for(let i=0;i<24;i++){const pr=prog[k+':'+i]||{};lv.push(pr.nova?'nova':pr.star?'star':pr.hard?'hard':pr.med?'med':pr.easy?'easy':'');}
    if(future)lv=seq(FUT[k]);
    const g=document.createElement('div');g.className='mockg';g.setAttribute('aria-hidden','true');
    g.style.cssText='display:grid;grid-template-columns:repeat(5,18px);gap:5px;margin-top:2px';
    const ring=dark?'rgba(238,241,246,.45)':'rgba(45,42,39,.45)';
    const check='<svg width="10" height="10" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const star='<svg width="12" height="12" viewBox="0 0 24 24"><path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3-4.8-4.3 6.4-.7z" fill="#fff"/></svg>';
    for(let i=0;i<25;i++){const s=document.createElement('span');const l=lv[i]||'';const live=future||i<6;
      let css='width:18px;height:18px;box-sizing:border-box;border-radius:9px;display:flex;align-items:center;justify-content:center;';
      if(i===24)css+='border:2px dashed '+ring+';opacity:.7';
      else if(l)css+='background:'+C[l]+';box-shadow:0 0 0 2px var(--card)';
      else css+='border:2px solid '+ring+';'+(live?'':'opacity:.3');
      s.style.cssText=css;if(l&&i<24)s.innerHTML=(l==='star'||l==='nova')?star:check;g.appendChild(s);}
    card.appendChild(g);});
},[C,FUT,game==='sliders'?sprog:prog,future,seq.toString(),mode==='dark',tog,game]);
await p.waitForTimeout(200);await p.screenshot({path:OUT+'/prog-'+({today:1,sliders:2,full:3})[tag]+'-'+tag+'-'+mode+'.png'});
const card=p.locator('button[aria-label="Farm Animals"]');await card.screenshot({path:OUT+'/prog-card-'+tag+'-'+mode+'.png'});}
console.log(mode,errs);await ctx.close();}
await b.close();})();
