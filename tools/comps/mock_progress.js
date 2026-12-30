// Pack card progress grid mock (Ross 12-16): face higher, 5x5 grid of small circles under the title,
// last circle blank (future bonus), fill colour = highest level solved (gacha colours).
// Mock only: the grid is injected into the live Home, the app is not changed. Usage: node mock_progress.js OUTDIR (app on :8766)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=process.argv[2];
const C={easy:'#3D9B5A',med:'#3B7DD8',hard:'#8B5CF6',star:'#F2B01E',nova:'#E5484D'};
// example progress for a full 24-puzzle pack (highest level per puzzle, '' = not solved)
const FUT={farm:'star hard hard med easy easy star star med easy easy easy med   easy     easy    ',dogs:'easy easy med easy hard easy easy med easy',pets:'easy med easy easy',sea:'easy easy'};
const seq=s=>{const a=s.split(' ');while(a.length<24)a.push('');return a.slice(0,24);};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const prog={'farm:0':{easy:1,med:1,hard:1,star:1},'farm:1':{easy:1,med:1,hard:1},'farm:2':{easy:1,med:1},'farm:3':{easy:1},'farm:4':{easy:1},'dogs:0':{easy:1},'dogs:1':{easy:1,med:1},'pets:0':{easy:1},'sea:0':{easy:1}};
const sprog={'farm:0':{easy:1,med:1,hard:1},'farm:1':{easy:1,med:1},'farm:2':{easy:1},'dogs:0':{easy:1}};
await p.goto('http://localhost:8766/?nosw');await p.evaluate(([m,prog,sprog])=>{localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,mode:m,prog,sprog,bank:9,screen:'home'}));},[mode,prog,sprog]);await p.reload();await p.waitForTimeout(1500);
const t=p.locator('.k-start').getByText('Play',{exact:true});if(await t.count()){await t.first().click();await p.waitForTimeout(900);}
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
      if(i===24)css+='visibility:hidden';
      else if(l)css+='background:'+C[l]+';box-shadow:0 0 0 2px var(--card)';
      else css+='border:2px solid '+ring+';'+(live?'':'opacity:.3');
      s.style.cssText=css;if(l&&i<24)s.innerHTML=(l==='star'||l==='nova')?star:check;g.appendChild(s);}
    card.appendChild(g);});
},[C,FUT,game==='sliders'?sprog:prog,future,seq.toString(),mode==='dark',tog,game]);
await p.waitForTimeout(200);await p.screenshot({path:OUT+'/prog-'+({today:1,sliders:2,full:3})[tag]+'-'+tag+'-'+mode+'.png'});

if(tag==='today'){await p.evaluate(([C,dark])=>{
  const names=['Cow','Pig','Sheep','Chicken','Horse','Duck'],files=['cow','pig','sheep','chicken','horse','duck'];
  const lv=[['easy','med','hard','star'],['easy','med','hard'],['easy','med'],['easy'],['easy'],[]];
  const cols=[['easy','Easy'],['med','Medium'],['hard','Hard'],['star','Superstar']];
  const ring=dark?'rgba(238,241,246,.4)':'rgba(45,42,39,.35)';
  const check='<svg width="13" height="13" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const star='<svg width="15" height="15" viewBox="0 0 24 24"><path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3-4.8-4.3 6.4-.7z" fill="#fff"/></svg>';
  const dot=(l,sz=24)=>`<span style="width:${sz}px;height:${sz}px;border-radius:${sz/2}px;background:${C[l]};display:inline-flex;align-items:center;justify-content:center;flex:none">${l==='star'||l==='nova'?star:check}</span>`;
  const empty=(sz=24,dash)=>`<span style="width:${sz}px;height:${sz}px;box-sizing:border-box;border-radius:${sz/2}px;border:2px ${dash?'dashed':'solid'} ${ring};display:inline-block;flex:none"></span>`;
  const key=[['easy','Easy'],['med','Medium'],['hard','Hard'],['star','Superstar']].map(([l,n])=>`<span style="display:inline-flex;align-items:center;gap:6px">${dot(l,20)}${n}</span>`).join('');
  const th=cols.map(([,n])=>`<th style="font-weight:600;font-size:14px;color:var(--muted);padding:0 0 6px;width:84px">${n}</th>`).join('');
  const rows=names.map((n,i)=>`<tr style="border-top:1px solid var(--line)"><td style="padding:6px 0;text-align:left"><span style="display:flex;align-items:center;gap:12px"><span style="width:52px;height:39px;border-radius:8px;background:url(art/${files[i]}.jpg) center/cover;flex:none"></span><span style="font-size:18px;font-weight:600">${n}</span></span></td>`+
    cols.map(([l])=>`<td style="text-align:center">${lv[i].includes(l)?dot(l):(l==='star'&&!lv[i].includes('hard')?'':empty())}</td>`).join('')+'</tr>').join('');
  const sc=document.createElement('div');sc.className='gk-scrim gk-scrim--stage mockm';sc.setAttribute('data-theme',dark?'dark':'light');
  sc.innerHTML=`<div class="gk-about" role="dialog" style="width:640px;gap:14px;padding:30px 36px 26px"><button class="gk-close" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"></path></svg></button>
   <div style="display:flex;align-items:center;gap:14px"><span style="width:56px;height:56px;border-radius:28px;background:url(art/face-farm.jpg) center/cover;box-shadow:0 0 0 3px #fff"></span><div style="text-align:left"><div style="font-size:28px;font-weight:700;line-height:1.1">Farm Animals</div><div style="font-size:16px;color:var(--muted)">Jigsaw · 5 of 6 solved</div></div></div>
   <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px 16px;font-size:14px;font-weight:600">${key}</div>
   <table style="width:100%;border-collapse:collapse"><thead><tr><th></th>${th}</tr></thead><tbody>${rows}</tbody></table></div>`;
  document.querySelector('#app,body').appendChild(sc);
},[C,mode==='dark']);await p.waitForTimeout(300);await p.screenshot({path:OUT+'/prog-4-modal-'+mode+'.png'});await p.evaluate(()=>document.querySelectorAll('.mockm').forEach(e=>e.remove()));}

if(tag==='full'){for(const lay of ['one','two']){await p.evaluate(([C,dark,FUT,lay])=>{
  const names=['Cow','Pig','Sheep','Chicken','Horse','Duck','Goat','Donkey','Rooster','Turkey','Llama','Goose','Highland Cow','Water Buffalo','Guinea Fowl','Yak','Peacock','Camel','Reindeer','Pony','Ostrich','Barn Owl','Field Mouse','Frog'];
  const files=['cow','pig','sheep','chicken','horse','duck'];
  const top=FUT.farm.split(' ');while(top.length<24)top.push('');
  const order=['easy','med','hard','star','nova'];
  const lv=top.map(t=>{if(!t)return [];const n=order.indexOf(t);return order.slice(0,Math.min(n,3)+1);});
  const cols=[['easy','Easy'],['med','Medium'],['hard','Hard'],['star','Superstar']];
  const ring=dark?'rgba(238,241,246,.4)':'rgba(45,42,39,.35)';
  const two=lay==='two',sz=two?20:24,cw=two?62:84,rh=two?'4px':'6px',tw=two?40:52,thh=two?30:39,fs=two?15:18;
  const check=`<svg width="${sz*.55}" height="${sz*.55}" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const star=`<svg width="${sz*.62}" height="${sz*.62}" viewBox="0 0 24 24"><path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3-4.8-4.3 6.4-.7z" fill="#fff"/></svg>`;
  const dot=(l,z=sz)=>`<span style="width:${z}px;height:${z}px;border-radius:${z/2}px;background:${C[l]};display:inline-flex;align-items:center;justify-content:center;vertical-align:middle">${l==='star'?star:check}</span>`;
  const empty=()=>`<span style="width:${sz}px;height:${sz}px;box-sizing:border-box;border-radius:${sz/2}px;border:2px solid ${ring};display:inline-block;vertical-align:middle"></span>`;
  const key=cols.map(([l,n])=>`<span style="display:inline-flex;align-items:center;gap:6px">${dot(l,20)}${n}</span>`).join('');
  const thead=`<thead><tr><th style="position:sticky;top:0;background:var(--sheet)"></th>${cols.map(([,n])=>`<th style="position:sticky;top:0;background:var(--sheet);font-weight:600;font-size:${two?12:14}px;color:var(--muted);padding:0 0 6px;width:${cw}px;z-index:1">${n}</th>`).join('')}</tr></thead>`;
  const row=i=>`<tr style="border-top:1px solid var(--line)"><td style="padding:${rh} 0;text-align:left"><span style="display:flex;align-items:center;gap:10px"><span style="width:${tw}px;height:${thh}px;border-radius:6px;flex:none;background:${i<6?`url(art/${files[i]}.jpg) center/cover`:(dark?'rgba(255,255,255,.12)':'rgba(45,42,39,.10)')}"></span><span style="font-size:${fs}px;font-weight:600;white-space:nowrap">${names[i]}</span></span></td>`+
    cols.map(([l])=>`<td style="text-align:center">${lv[i].includes(l)?dot(l):(l==='star'&&!lv[i].includes('hard')?'':empty())}</td>`).join('')+'</tr>';
  const table=(a,b)=>`<table style="width:100%;border-collapse:collapse">${thead}<tbody>${Array.from({length:b-a},(_,k)=>row(a+k)).join('')}</tbody></table>`;
  const solved=lv.filter(x=>x.length).length;
  const body=two?`<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;width:100%">${table(0,12)}${table(12,24)}</div>`
    :`<div class="mscroll" style="width:100%;max-height:410px;overflow:auto">${table(0,24)}</div>`;
  const sc=document.createElement('div');sc.className='gk-scrim gk-scrim--stage mockm';sc.setAttribute('data-theme',dark?'dark':'light');
  sc.innerHTML=`<div class="gk-about" role="dialog" style="width:${two?1040:640}px;max-width:none;gap:${two?10:14}px;padding:${two?'22px 30px 20px':'30px 36px 26px'}"><button class="gk-close" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"></path></svg></button>
   <div style="display:flex;align-items:center;gap:14px"><span style="width:${two?44:56}px;height:${two?44:56}px;border-radius:28px;background:url(art/face-farm.jpg) center/cover;box-shadow:0 0 0 3px #fff"></span><div style="text-align:left"><div style="font-size:${two?24:28}px;font-weight:700;line-height:1.1">Farm Animals</div><div style="font-size:15px;color:var(--muted)">Jigsaw · ${solved} of 24 solved</div></div></div>
   <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px 16px;font-size:14px;font-weight:600">${key}</div>${body}</div>`;
  document.querySelector('#app,body').appendChild(sc);
  const m=sc.querySelector('.mscroll');if(m)m.scrollTop=230;
},[C,mode==='dark',FUT,lay]);await p.waitForTimeout(300);await p.screenshot({path:OUT+'/prog-5-table24-'+lay+'-'+mode+'.png'});await p.evaluate(()=>document.querySelectorAll('.mockm').forEach(e=>e.remove()));}}
const card=p.locator('button[aria-label="Farm Animals"]');await card.screenshot({path:OUT+'/prog-card-'+tag+'-'+mode+'.png'});}
console.log(mode,errs);await ctx.close();}
await b.close();})();
