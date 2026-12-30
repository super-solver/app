// Progress table, option A (Ross 12-16): one scrolling column, sticky level header, room for a Supernova column,
// with and without thumbnails, at iPad and iPhone sizes. Mock only. Usage: node mock_progress_table.js OUTDIR (app on :8766)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=process.argv[2];
const C={easy:'#3D9B5A',med:'#3B7DD8',hard:'#8B5CF6',star:'#F2B01E',nova:'#E5484D'};
const names=['Cow','Pig','Sheep','Chicken','Horse','Duck','Goat','Donkey','Rooster','Turkey','Llama','Goose','Highland Cow','Water Buffalo','Guinea Fowl','Yak','Peacock','Camel','Reindeer','Pony','Ostrich','Barn Owl','Field Mouse','Frog'];
// highest level per puzzle; nova = Supernova solved, novaOpen = unlocked (Superstar in jigsaw and slider) but not solved
const top=['nova','novaOpen','hard','med','easy','easy','star','star','med','easy','easy','easy','med','','','easy','','','','','easy','','',''];
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const [dev,vp] of [['ipad',{width:1133,height:744}],['iphone',{width:844,height:390}]]) for(const mode of ['light','dark']){
const ctx=await b.newContext({viewport:vp,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/?nosw');await p.evaluate(m=>{localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,mode:m,bank:9,screen:'home'}));},mode);await p.reload();await p.waitForTimeout(1500);
const t=p.locator('.k-start').getByText('Play',{exact:true});if(await t.count()){await t.first().click();await p.waitForTimeout(900);}
for(const thumbs of [true,false]){
await p.evaluate(([C,names,top,dark,thumbs])=>{
  document.querySelectorAll('.mockm').forEach(e=>e.remove());
  const order=['easy','med','hard','star','nova'];
  const lv=top.map(t=>{if(!t)return {s:[],nova:false};if(t==='novaOpen')return {s:order.slice(0,4),nova:true};const n=order.indexOf(t);return {s:order.slice(0,n+1),nova:t==='nova'};});
  const cols=[['easy','Easy'],['med','Medium'],['hard','Hard'],['star','Superstar'],['nova','Supernova']];
  const ring=dark?'rgba(238,241,246,.4)':'rgba(45,42,39,.35)',sz=24;
  const check='<svg width="13" height="13" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const star='<svg width="15" height="15" viewBox="0 0 24 24"><path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3-4.8-4.3 6.4-.7z" fill="#fff"/></svg>';
  const dot=(l,z=sz)=>`<span style="width:${z}px;height:${z}px;border-radius:${z/2}px;background:${C[l]};display:inline-flex;align-items:center;justify-content:center;vertical-align:middle">${l==='star'||l==='nova'?star:check}</span>`;
  const empty=()=>`<span style="width:${sz}px;height:${sz}px;box-sizing:border-box;border-radius:${sz/2}px;border:2px solid ${ring};display:inline-block;vertical-align:middle"></span>`;
  const cell=(i,l)=>{const L=lv[i];if(l==='nova')return L.nova&&top[i]==='nova'?dot('nova'):(L.nova?empty():'');if(L.s.includes(l))return dot(l);if(l==='star'&&!L.s.includes('hard'))return '';return empty();};
  const key=cols.map(([l,n])=>`<span style="display:inline-flex;align-items:center;gap:6px">${dot(l,20)}${n}</span>`).join('');
  const sticky='position:sticky;top:0;background:var(--sheet);z-index:1;';
  const thead=`<thead><tr><th style="${sticky}"></th>${cols.map(([,n])=>`<th style="${sticky}font-weight:600;font-size:13px;color:var(--muted);padding:0 0 6px;width:76px">${n}</th>`).join('')}</tr></thead>`;
  const row=i=>`<tr style="border-top:1px solid var(--line)"><td style="padding:${thumbs?'6px':'10px'} 0;text-align:left"><span style="display:flex;align-items:center;gap:12px">${thumbs?face(i):''}<span style="font-size:18px;font-weight:600;white-space:nowrap">${names[i]}</span></span></td>`+cols.map(([l])=>`<td style="text-align:center">${cell(i,l)}</td>`).join('')+'</tr>';
  // face close-ups: centre x,y and face size as fractions of the picture width (hand-picked for the mock)
  const F=[[.475,.38,.30],[.64,.38,.30],[.52,.43,.28],[.46,.33,.28],[.50,.32,.30],[.50,.40,.32]],D=40;
  const face=i=>{if(i>=6)return `<span style="width:${D}px;height:${D}px;border-radius:8px;flex:none;background:${dark?'rgba(255,255,255,.12)':'rgba(45,42,39,.10)'}"></span>`;
    const [cx,cy,f]=F[i],W=D/f,H=W*.75;return `<span style="width:${D}px;height:${D}px;border-radius:8px;flex:none;background:url(art/${['cow','pig','sheep','chicken','horse','duck'][i]}.jpg) ${-(cx*W-D/2)}px ${-(cy*H-D/2)}px/${W}px ${H}px no-repeat"></span>`;};
  const solved=lv.filter(x=>x.s.length).length;
  const sc=document.createElement('div');sc.className='gk-scrim gk-scrim--stage mockm';sc.setAttribute('data-theme',dark?'dark':'light');
  sc.innerHTML=`<div class="gk-about" role="dialog" style="width:700px;max-width:calc(100% - 32px);max-height:calc(100% - 40px);gap:12px;padding:26px 32px 18px"><button class="gk-close" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"></path></svg></button>
   <div style="display:flex;align-items:center;gap:14px"><span style="width:52px;height:52px;border-radius:26px;background:url(art/face-farm.jpg) center/cover;box-shadow:0 0 0 3px #fff"></span><div style="text-align:left"><div style="font-size:26px;font-weight:700;line-height:1.1">Farm Animals</div><div style="font-size:15px;color:var(--muted)">Jigsaw · ${solved} of 24 solved</div></div></div>
   <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px 16px;font-size:14px;font-weight:600">${key}</div>
   <div class="mscroll" style="width:100%;min-height:0;flex:1;overflow:auto">${'<table style="width:100%;border-collapse:collapse">'+thead+'<tbody>'+names.map((_,i)=>row(i)).join('')+'</tbody></table>'}</div></div>`;
  document.body.appendChild(sc);
},[C,names,top,mode==='dark',thumbs]);
await p.waitForTimeout(300);await p.screenshot({path:`${OUT}/table-${dev}-${thumbs?'faces':'names'}-${mode}.png`});}
console.log(dev,mode,errs);await ctx.close();}
await b.close();})();
