// Mock only (Ross 12-14): the puzzle card's level picker once Supernova is available, plus Farm dark skin shifted to dark blue.
// Takes the live app (served on :8765), restyles a copy of a real puzzle card in the page, and screenshots it. Nothing here ships.
// Usage: node tools/comps/mock_nova.js OUTDIR
const {chromium}=require('playwright');const OUT=process.argv[2];

// Supernova icon: a violet star-burst with a hot white-pink core and a cyan ring (reads as "beyond a star").
const NOVA=(s)=>`<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><defs><radialGradient id="nvc${s}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".38" stop-color="#FFC9F1"/><stop offset=".75" stop-color="#B07CFF"/><stop offset="1" stop-color="#7C4DFF" stop-opacity="0"/></radialGradient></defs>
<path d="M16 0.5 L18.2 13.8 L31.5 16 L18.2 18.2 L16 31.5 L13.8 18.2 L0.5 16 L13.8 13.8 Z" fill="#8F6BFF"/>
<path d="M16 5 L17.4 14.6 L27 16 L17.4 17.4 L16 27 L14.6 17.4 L5 16 L14.6 14.6 Z" transform="rotate(45 16 16)" fill="#5FE1FF"/>
<ellipse cx="16" cy="16" rx="13" ry="4.2" transform="rotate(-24 16 16)" fill="none" stroke="#5FE1FF" stroke-width="1.6" opacity=".9"/>
<circle cx="16" cy="16" r="7.5" fill="url(#nvc${s})"/></svg>`;
const GLINT=(c,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 20 20"><path d="M10 0 C11 7 13 9 20 10 C13 11 11 13 10 20 C9 13 7 11 0 10 C7 9 9 7 10 0Z" fill="${c}"/></svg>`;

(async()=>{const b=await chromium.launch();
for(const dark of [false,true]){
 const p=await b.newPage({viewport:{width:1133,height:744},deviceScaleFactor:2});
 await p.goto('http://localhost:8765/?nosw');
 await p.evaluate((d)=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,mode:d?'dark':'light',prog:{'farm:0':{easy:true,med:true,hard:true,star:true}},sel:{'farm:0':'star'}})),dark);
 await p.reload();await p.waitForTimeout(1200);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);
 await p.getByText('Farm Animals').first().click();await p.waitForTimeout(1300);
 await p.evaluate(({NOVA,GLINT,dark})=>{const nova=eval(NOVA),glint=eval(GLINT);
  const src=document.querySelectorAll('[role=radiogroup]')[1].parentElement;
  const rib=src.parentElement;const host=document.createElement('div');
  host.style.cssText='position:absolute;left:0;right:0;top:112px;bottom:70px;display:flex;gap:26px;justify-content:center;align-items:center;z-index:5';
  rib.style.visibility='hidden';rib.parentElement.appendChild(host);
  const mk=(title,state)=>{const c=src.cloneNode(true);c.style.width='248px';c.style.padding='11px 11px 14px';c.style.gap='11px';c.style.position='relative';
   const g=c.querySelector('[role=radiogroup]');const bs=[...g.querySelectorAll('button')];
   const pb=[...c.querySelectorAll('button')].find(x=>/Play/.test(x.textContent));pb.style.fontSize='19px';pb.style.height='52px';
   c.querySelector('[role=img]')?.style;const h=c.querySelector('h2,h3,div[style*="font-size: 26px"]');
   if(state!=='live'){
    // compact letters: E M H, then the star coin, then Supernova
    [['Easy','E'],['Med','M'],['Hard','H']].forEach(([a,l],i)=>{const sp=bs[i].querySelector('span');if(sp&&sp.firstChild)sp.firstChild.textContent=l;bs[i].style.fontSize='18px';bs[i].style.fontWeight='700';});
    const sb=bs[3];const nb=sb.cloneNode(true);nb.setAttribute('aria-label','Supernova');nb.innerHTML=nova(30);
    const sel=state!=='available';const imp=(e,k,v)=>e.style.setProperty(k,v,'important');
    if(sel){sb.setAttribute('aria-checked','false');imp(sb,'background','transparent');nb.setAttribute('aria-checked','true');imp(nb,'background','linear-gradient(135deg,#3B2397,#7C4DFF)');imp(nb,'box-shadow','0 0 0 2px #5FE1FF inset, 0 0 14px rgba(140,100,255,.65)');}
    else{nb.setAttribute('aria-checked','false');imp(nb,'background','transparent');imp(nb,'box-shadow','inset 0 0 0 2px rgba(143,107,255,.55)');}
    g.appendChild(nb);
    if(sel){pb.lastChild.textContent=' Play Supernova';pb.style.background='linear-gradient(135deg,#5B3FD9,#B04BFF)';pb.style.boxShadow='0 6px 0 #2E1C7A';pb.style.color='#fff';}
    else{pb.lastChild.textContent=' Play Superstar';}
    if(state==='done'){
     // Supernova medal over the old gold medal + sparkles and fireflies orbiting the card
     const art=c.querySelector('[role=img]');const med=document.createElement('div');
     med.style.cssText='position:absolute;left:62px;top:14px;width:42px;height:42px;border-radius:21px;background:radial-gradient(circle,#3B2397 55%,#24165E);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 3px #5FE1FF,0 0 18px rgba(160,110,255,.9);z-index:3';med.innerHTML=nova(34);art.appendChild(med);
     const orb=document.createElement('div');orb.style.cssText='position:absolute;inset:-22px;pointer-events:none;z-index:4;border-radius:46px';
     const cols=['#FFFFFF','#FFD84D','#FF9BE0','#5FE1FF','#C9B0FF'];const N=16;
     for(let i=0;i<N;i++){const t=i/N+0.01*Math.sin(i*7);let x,y;const q=t*4;
      if(q<1){x=q*100;y=0;}else if(q<2){x=100;y=(q-1)*100;}else if(q<3){x=100-(q-2)*100;y=100;}else{x=0;y=100-(q-3)*100;}
      const jx=Math.sin(i*3.1)*6,jy=Math.cos(i*2.3)*6;if(y===0&&x>22&&x<78)continue;
      const e=document.createElement('div');const fire=i%4===1;const s=fire?8+(i%3)*2:7+(i*5%8);
      e.style.cssText=`position:absolute;left:calc(${x}% + ${jx-s/2}px);top:calc(${y}% + ${jy-s/2}px);width:${s}px;height:${s}px;`+(fire?'border-radius:50%;background:radial-gradient(circle,#FFFDE0 0,#E8FF7A 35%,rgba(200,255,90,0) 70%);opacity:.7':`transform:rotate(${(i*37)%90}deg);opacity:${.55+(i%3)*.15}`);
      if(!fire)e.innerHTML=glint(cols[i%cols.length],s);orb.appendChild(e);}
     c.appendChild(orb);c.style.boxShadow=(dark?'0 0 0 2px rgba(160,120,255,.55),':'0 0 0 2px rgba(124,77,255,.35),')+' 0 0 36px rgba(140,90,255,.45), var(--csh)';
    }
   }
   const w=document.createElement('div');w.style.cssText='display:flex;flex-direction:column;align-items:center;gap:10px';
   const cap=document.createElement('div');cap.textContent=title;cap.style.cssText='font:700 14px Jost,system-ui;color:var(--ink);background:var(--card);padding:4px 12px;border-radius:12px;opacity:.95';
   w.appendChild(cap);w.appendChild(c);host.appendChild(w);};
  mk('Today (live)','live');mk('Supernova available','available');mk('Supernova picked','picked');mk('Supernova solved','done');
 },{NOVA:NOVA.toString(),GLINT:GLINT.toString(),dark});
 await p.waitForTimeout(400);
 await p.screenshot({path:OUT+'/nova-card-'+(dark?'dark':'light')+'.png'});await p.close();}

// Farm dark: brown surfaces -> dark blue (same night sky the farm scenery already uses)
const BLUE={'--page':'#1A2442','--card':'#22305A','--hBack':'#22305A','--hMusic':'#22305A','--hDark':'#22305A','--hHelp':'#22305A','--hGear':'#22305A','--boardBg':'#22305A',
 '--ink':'#EEF1FA','--muted':'#B4BEDA','--faint':'#6E7AA0','--track':'#141C36','--toggle':'#2C3B6A','--line':'#36467A','--soft':'#1C2648',
 '--ribbon':'rgba(22,30,58,0.72)','--tray':'rgba(18,26,50,0.94)','--csh':'0 6px 0 #0D1328, 0 16px 30px rgba(0,0,0,0.35)','--pill':'#C98B3E'};
for(const [tag,scr] of [['pack',null],['puzzle','Play Superstar']]){
 for(const blue of [false,true]){
  const p=await b.newPage({viewport:{width:1133,height:744},deviceScaleFactor:2});
  await p.goto('http://localhost:8765/?nosw');
  await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,mode:'dark',prog:{'farm:0':{easy:true,med:true,hard:true,star:true},'farm:1':{easy:true}},sel:{'farm:0':'easy'}})));
  await p.reload();await p.waitForTimeout(1200);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);
  await p.getByText('Farm Animals').first().click();await p.waitForTimeout(1200);
  if(scr){await p.getByRole('button',{name:/^Play /}).first().click();await p.waitForTimeout(1300);}
  if(blue)await p.evaluate((B)=>{const st=document.createElement('style');st.textContent='.sk.sk-farm{'+Object.entries(B).map(([k,v])=>k+':'+v+' !important').join(';')+'}';document.head.appendChild(st);},BLUE);
  await p.waitForTimeout(400);await p.screenshot({path:OUT+'/farm-dark-'+tag+'-'+(blue?'blue':'now')+'.png'});
  if(blue&&tag==='pack'){ // rare falling-star easter egg: two frames of one fall (about 0.8 s, top right to lower left, across the night sky)
   for(const [f,x,y,len,op] of [[1,900,30,40,1],[2,790,82,150,.9]]){
    await p.evaluate(([x,y,len,op])=>{document.getElementById('fstar')?.remove();const d=document.createElement('div');d.id='fstar';
     d.style.cssText='position:fixed;left:0;top:0;width:1133px;height:744px;pointer-events:none;z-index:50';
     const a=-28*Math.PI/180,tx=x+Math.cos(a)*len,ty=y+Math.sin(a)*len;
     d.innerHTML=`<svg width="1133" height="744"><defs><linearGradient id="ft" gradientUnits="userSpaceOnUse" x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"><stop offset="0" stop-color="#FFF6C8" stop-opacity="${op}"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></linearGradient><radialGradient id="fh"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".4" stop-color="#FFF3B0"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient></defs><line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="url(#ft)" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="9" fill="url(#fh)"/><path transform="translate(${x} ${y})" d="M0 -9 C1 -2 2 -1 9 0 C2 1 1 2 0 9 C-1 2 -2 1 -9 0 C-2 -1 -1 -2 0 -9Z" fill="#FFFFFF"/></svg>`;document.body.appendChild(d);},[x,y,len,op]);
    await p.screenshot({path:OUT+'/farm-dark-fallingstar-'+f+'.png',clip:{x:560,y:0,width:420,height:150}});}}
  await p.close();}}
await b.close();})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
