// No brown in dark mode (Ross 12-22, 12-23). Opens every dark screen, pop-up and state in the running app and measures it twice:
//  1. every color the page uses (fills, gradients, borders, shadows, text, drawings), so a brown hidden in a shadow counts too;
//  2. the pixels on screen with puzzle pictures blanked out, so a see-through layer that turns brown over another color counts too.
//     Also left out of the pixels: the Crayon scenery and the logo with its bird. They are orange and gold drawings that are dimmed, not surfaces.
// Usage: node tools/tests/dark-colors.js [SHOTDIR] [port]   (app on :8766). Prints ok / FAIL lines; exit 1 on any FAIL. LIST=1 also prints every warm color.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const OUT=process.argv[2]&&process.argv[2]!=='-'?process.argv[2]:null,PORT=process.argv[3]||8766;if(OUT)fs.mkdirSync(OUT,{recursive:true});
const ART=path.join(__dirname,'../../art/golden-retriever.jpg');
// Warm on purpose. Each entry is one color on one kind of screen; anything else brown fails.
const ALLOW=[{c:'122,90,42',on:/^medal/,why:'gold glow in the middle of the Superstar celebration, the same in light and dark'},
 {c:'80,50,0',on:/^medal/,why:'shadow under the gold medal'}];
const L4={easy:true,med:true,hard:true,star:true},L3={easy:true,med:true,hard:true};
const prog={'farm:0':L4,'farm:1':{easy:true,med:true},'farm:2':L3,'farm:3':{easy:true},'farm:4':{easy:true},'farm:5':{easy:true}};
const sprog={'farm:0':L3,'farm:1':{easy:true},'farm:2':{easy:true}};
const BASE={mode:'dark',lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,um1:1,musicDef:false,sfx:false,prog,sprog};
const PACKS=[['farm','Farm Animals'],['dogs','Dogs'],['pets','Domestic Pets'],['sea','Sea Creatures']];
// Brown = a warm hue, darkish, not a clean gold. [r,g,b] 0-255.
const BROWN=`(r,g,b)=>{const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(d<8||r!==M||b!==m)return 0;const h=60*(g-b)/d,l=(M+m)/510,s=d/(255*(1-Math.abs(2*l-1)));return h>=8&&h<=55&&l<=.42&&s>=.1&&s<.7?1:0;}`;
const READ=`(()=>{const brown=${BROWN};const out={};const add=(txt,where,el)=>{for(const m of String(txt).matchAll(/rgba?\\(([^)]+)\\)/g)){const v=m[1].split(/[ ,\\/]+/).map(Number);const a=v.length>3?v[3]:1;if(!a)continue;const k=v.slice(0,3).join(',');
   const M=Math.max(v[0],v[1],v[2]),warm=v[0]===M&&v[0]-v[2]>=8&&(M+Math.min(v[0],v[1],v[2]))/510<=.45;const o=out[k+'@'+a]=out[k+'@'+a]||{c:k,a,brown:brown(v[0],v[1],v[2]),warm,on:[]};
   const n=where+' of '+(el.getAttribute('aria-label')||el.id||(typeof el.className==='string'&&el.className)||el.tagName.toLowerCase());if(o.on.length<4&&!o.on.includes(n))o.on.push(n);}};
 const one=(el,ps)=>{const s=getComputedStyle(el,ps);if(ps&&(s.content==='none'||s.content==='normal'))return;
  add(s.backgroundColor,'fill',el);add(s.backgroundImage,'gradient',el);add(s.boxShadow,'shadow',el);add(s.filter,'shadow',el);
  for(const e of ['Top','Right','Bottom','Left'])if(parseFloat(s['border'+e+'Width']))add(s['border'+e+'Color'],'border',el);
  if(s.outlineStyle!=='none')add(s.outlineColor,'outline',el);
  if([...el.childNodes].some(n=>n.nodeType===3&&n.data.trim())){add(s.color,'text',el);add(s.textShadow,'text shadow',el);}
  if(el instanceof SVGElement&&!/^(svg|g|defs)$/.test(el.tagName)){add(s.fill,'drawing',el);if(s.stroke!=='none')add(s.stroke,'line',el);if(el.tagName==='stop')add(s.stopColor,'drawing',el);}};
 let n=0;for(const el of document.querySelectorAll('body, body *')){if(/^(SCRIPT|STYLE|TEMPLATE)$/.test(el.tagName))continue;if(el.checkVisibility&&!el.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!el.closest('defs'))continue;n++;one(el);one(el,'::before');one(el,'::after');}
 return {n,colors:Object.values(out)};})()`;
// Pixels: 6 x 6 blocks that are brown all over (thin edges between gold and navy don't count).
const PIX=`async(b64)=>{const brown=${BROWN};const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;
 const N=6,hit={};let n=0;for(let y=0;y+N<=c.height;y+=N)for(let X=0;X+N<=c.width;X+=N){let all=1;for(let j=0;j<N&&all;j++)for(let i=0;i<N;i++){const k=((y+j)*c.width+X+i)*4;if(!brown(d[k],d[k+1],d[k+2])){all=0;break;}}if(all){n++;const k=(y*c.width+X)*4,q=[d[k],d[k+1],d[k+2]].join(',');(hit[q]=hit[q]||{n:0,at:[X,y]}).n++;}}
 return {pct:+(100*n*N*N/(c.width*c.height)).toFixed(2),top:Object.entries(hit).sort((a,b)=>b[1].n-a[1].n).slice(0,3).map(([q,o])=>q+' at '+o.at.join(','))};}`;
let bad=0;const seen=[],warm={},allowed=new Set();
const holdDots=async p=>{const q=await p.locator('.pdots').first().boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await p.mouse.down();await p.waitForTimeout(2150);await p.mouse.up();await p.waitForTimeout(600);};
(async()=>{const b=await chromium.launch();const lab=await (await b.newContext()).newPage();
const open=async(save,o={})=>{const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:1,...o.ctx});const p=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>{bad++;console.log('FAIL page error '+e.message);});
 await p.goto('http://localhost:'+PORT+'/?nosw&dev');await p.evaluate(s=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify(s));},Object.assign({},BASE,save));await p.reload();
 await p.addStyleTag({content:'div[style*="ui-monospace"]{display:none !important}'});await p.waitForTimeout(900);if(!o.start){await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);}return p;};
const measure=async(p,name)=>{const r=await p.evaluate(READ);if(OUT)await p.screenshot({path:path.join(OUT,name.replace(/\W+/g,'-')+'.png')});
 const st=await p.addStyleTag({content:'.art,[class*="art-"],[style*="url("],.ptable tbody i{background:#8892A4 !important}.deco:has(path[stroke-width="20"]),[aria-label^="Super Solver"],.gk-about__lockup,img,canvas{visibility:hidden}'});const px=await lab.evaluate(`(${PIX})('${(await p.screenshot()).toString('base64')}')`);await st.evaluate(e=>e.remove());
 const ok=c=>{const a=ALLOW.find(a=>a.c===c.c&&a.on.test(name));if(a)allowed.add(name+': '+c.c+' ('+a.why+')');return a;};const br=r.colors.filter(c=>c.brown&&!ok(c));const pixBad=px.pct>=.05&&!/^medal/.test(name);
 r.colors.filter(c=>c.warm).forEach(c=>{const w=warm[c.c]=warm[c.c]||{brown:c.brown,on:new Set(),screens:new Set()};c.on.forEach(x=>w.on.add(x));w.screens.add(name);});
 seen.push(name);if(br.length||pixBad)bad++;
 console.log((br.length||pixBad?'FAIL ':'ok   ')+name+' · '+r.n+' elements, '+r.colors.length+' colors, brown pixels '+px.pct+'%'+(br.length?'\n       '+br.map(c=>'rgba('+c.c+','+c.a+') '+c.on.join('; ')).join('\n       '):'')+(pixBad?'\n       on screen: '+px.top.join(' | '):''));};
const click=async(p,l,w=700)=>{await l.first().click();await p.waitForTimeout(w);};
const btn=(p,n)=>p.getByRole('button',{name:n});
const hold=async(p,l,ms)=>{const q=await l.first().boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(500);};
const dev=async(p,t,n=1)=>{for(let i=0;i<n;i++){await p.evaluate(t=>[...document.querySelectorAll('button')].find(x=>x.textContent===t).click(),t);await p.waitForTimeout(160);}};
const pin=async(p,s='1234')=>{for(const d of s){await click(p,p.getByRole('button',{name:d,exact:true}),90);}await p.waitForTimeout(700);};
const gear=p=>hold(p,btn(p,/^Grown-Up Settings/),2400);
const packJob=([k,name])=>async()=>{
 let p=await open({allJ:true,allS:true,matchOn:{[k]:1},prog:{...prog,[k+':0']:L3,[k+':1']:{easy:true,med:true}},sel:{[k+':0']:'hard',[k+':1']:'easy'}});await click(p,p.locator(`button[aria-label="${name}"]`),1000);await measure(p,k+' pack, jigsaw');
 await click(p,p.getByRole('radio',{name:'Sliders'}));await measure(p,k+' pack, sliders');await click(p,p.getByRole('radio',{name:'Match'}));await measure(p,k+' pack, match');
 await click(p,btn(p,/^Small/),4600);const cards=p.locator('[role=grid] > button');await cards.nth(0).click();await p.waitForTimeout(500);await measure(p,k+' match, playing');
 await click(p,p.locator('button[aria-label="Back"]'));await click(p,p.getByRole('radio',{name:'Jigsaw'}));await click(p,btn(p,/^Play Easy/),1300);await dev(p,'+1 piece',4);await measure(p,k+' jigsaw, playing');
 const pc=await p.locator('[aria-label="Puzzle piece"]').first().boundingBox();await p.mouse.move(pc.x+pc.width/2,pc.y+pc.height/2);await p.mouse.down();await p.waitForTimeout(500);await p.mouse.move(420,380,{steps:6});await p.waitForTimeout(150);await measure(p,k+' jigsaw, piece in hand');await p.mouse.up();await p.waitForTimeout(400);
 await dev(p,'Solve puzzle');await p.waitForTimeout(3000);await measure(p,k+' jigsaw, solved');await p.context().close();
 p=await open({allS:true,game:'sliders',sprog:{...sprog,[k+':0']:L3},ssel:{[k+':0']:'med'},slNums:true,sboard:{[k+':0|med']:{start:[0,1,2,3,4,5,6,11,8,9,10,7],cells:[0,1,2,3,4,5,6,11,8,9,10,7],moves:5}}});
 await click(p,p.locator(`button[aria-label="${name}"]`),1000);await click(p,btn(p,/^(Play|Resume|Continue|Keep)/),900);await measure(p,k+' slider, Undo off');
 await click(p,p.locator('[aria-label="Tile 7"]'),300);await measure(p,k+' slider, Undo on');await click(p,btn(p,/^Peek/),900);await measure(p,k+' slider, peek');await p.context().close();
 { const cells=[10,3,1,2,6,4,11,8,0,5,9,7];p=await open({allS:true,game:'sliders',slideNudge:false,sprog:{...sprog,[k+':0']:L3},ssel:{[k+':0']:'med'},sboard:{[k+':0|med']:{start:cells,cells,moves:5}}});await click(p,p.locator(`button[aria-label="${name}"]`),1000);await click(p,btn(p,/^(Play|Resume|Continue|Keep)/),900);
 await click(p,btn(p,/^Hint/),1000);await measure(p,k+' slider, hint playing');await btn(p,/^More hints/).waitFor({timeout:25000});await p.waitForTimeout(400);await measure(p,k+' slider, More Hints');await click(p,btn(p,/^More hints/),500);await measure(p,k+' slider, Grown-Ups Only');await click(p,btn(p,'Close'),400);await p.context().close(); }
 // every slider ends on the same solved screen: put the last tile in
 p=await open({allS:true,game:'sliders',ssel:{[k+':0']:'easy'},sboard:{[k+':0|easy']:{start:[0,1,2,3,4,5,6,8,7],cells:[0,1,2,3,4,5,6,8,7],moves:5}}});await click(p,p.locator(`button[aria-label="${name}"]`),1000);await click(p,btn(p,/^(Play|Resume|Continue|Keep)/),900);
 await click(p,p.locator('[aria-label="Tile 8"]'),800);await measure(p,k+' slider, shine');await p.waitForTimeout(3200);await measure(p,k+' slider, solved');await p.context().close();};
const jobs=[...PACKS.map(packJob),
async()=>{let p=await open({},{start:true});await measure(p,'start');await click(p,p.locator('.k-start').getByText('Play',{exact:true}),900);await measure(p,'home, jigsaw, locked packs');await click(p,p.getByRole('radio',{name:'Sliders'}));await measure(p,'home, sliders');
 await holdDots(p);await measure(p,'progress table');await click(p,p.locator('.gk-close'));
 await click(p,p.locator('[aria-label="Super Solver. Hold for About."]'),400);await measure(p,'home, bird says hi');await hold(p,p.locator('[aria-label="Super Solver. Hold for About."]'),2400);await measure(p,'About');await p.context().close();
 p=await open({hold:'1 Second'});await click(p,p.locator('button[aria-label="Farm Animals"]'),900);await click(p,btn(p,/^Play/),1300);await hold(p,p.locator('.hdr h1'),5300);for(const d of '1234')await click(p,p.getByRole('button',{name:d,exact:true}),120);await p.waitForTimeout(600);await measure(p,'Quick Solve choice');await click(p,btn(p,/^Solve Whole Pack/));await measure(p,'Solve All of Farm Animals?');await p.context().close();
 p=await open({allJ:true,allS:true,plain:true});await measure(p,'plain home');await click(p,p.locator('button[aria-label="Farm Animals"]'),900);await measure(p,'plain pack');await click(p,btn(p,/^Play Medium/).or(btn(p,/^Play Easy/)),1300);await measure(p,'plain jigsaw');await p.context().close();},
async()=>{let p=await open({});await click(p,btn(p,/^My Puzzles/),900);await measure(p,'My Puzzles, empty');await click(p,btn(p,/Add a Puzzle/));await measure(p,'Grown-Ups Only');
 const q=await btn(p,'Hold to unlock').boundingBox();await p.mouse.move(q.x+60,q.y+60);await p.mouse.down();await p.waitForTimeout(1100);await measure(p,'Grown-Ups Only, holding');await p.waitForTimeout(1300);await p.mouse.up();await p.waitForTimeout(400);
 await click(p,p.getByRole('button',{name:'1',exact:true}),150);await measure(p,'PIN');await pin(p,'999');await p.waitForTimeout(100);await measure(p,'PIN, wrong');await pin(p);await p.waitForTimeout(400);await measure(p,'Add a Puzzle, empty');
 await p.locator('input[type=file][accept="image/*"]').first().setInputFiles(ART);await p.waitForTimeout(1300);await p.locator('#mp-name').fill('Our Dog');await measure(p,'Add a Puzzle, picture');
 await click(p,btn(p,/^Slider Square/).or(p.getByRole('radio',{name:/Slider Square/})),400);await measure(p,'Add a Puzzle, slider square');await click(p,p.locator('button[aria-disabled]').last(),900);await measure(p,'My Puzzles, one puzzle and toast');await p.context().close();},
async()=>{let p=await open({});await gear(p);await pin(p);for(const s of ['Jigsaw','Sliders','Sound','Appearance','Packs','My Puzzles','Grown-Up Lock','Backup']){await click(p,p.locator('[aria-label="Settings sections"]').getByText(s,{exact:true}),400);await measure(p,'Settings, '+s);
  if(s==='Packs'){await click(p,p.locator('[data-pk=farm] [aria-expanded]'),300);await click(p,btn(p,/^Reset Jigsaw Progress/),400);await measure(p,'Settings, reset question');await click(p,btn(p,/^Unlock All Packs/),300);await measure(p,'Settings, toast');}
  if(s==='Grown-Up Lock'){await click(p,btn(p,/^Change PIN/),500);await measure(p,'PIN, choose a new one');await p.keyboard.press('Escape');await click(p,p.locator('[role=dialog] button[aria-label="Close"], [role=dialog] button[aria-label="Cancel"]').or(btn(p,/^(Close|Cancel)$/)),400);}}
 await p.evaluate(async()=>{const m=await import('/js/busy.js');m.showBusy('Saving a backup','Please wait',.4,()=>{});});await p.waitForTimeout(500);await measure(p,'Please wait');await p.context().close();},
async()=>{let p=await open({sel:{'farm:2':'star'}});await click(p,p.locator('button[aria-label="Farm Animals"]'),900);await click(p,btn(p,/^Play Superstar/),1300);await dev(p,'+1 piece',3);await measure(p,'Superstar jigsaw');
 await hold(p,p.locator('button[aria-label="Back"]'),3400);await measure(p,'Start This Puzzle Over?');await click(p,btn(p,'Cancel'),400);await dev(p,'Solve puzzle');await p.waitForTimeout(2600);await measure(p,'medal, Superstar celebration');await click(p,btn(p,'Hooray!'),900);await measure(p,'Superstar, solved');await p.context().close();
 p=await open({prog:{'farm:0':{easy:true,med:true}},sel:{'farm:0':'hard'}});await click(p,p.locator('button[aria-label="Farm Animals"]'),900);await click(p,btn(p,/^Play Hard/),1300);await dev(p,'Solve puzzle');await p.waitForTimeout(3000);await measure(p,'solved, Superstar unlocked');await p.context().close();
 p=await open({prog:{'farm:0':{easy:true},'farm:1':{easy:true}},sel:{'farm:0':'med','farm:1':'med'}});await click(p,p.locator('button[aria-label="Farm Animals"]'),900);await click(p,btn(p,/^Play Easy/),1300);await dev(p,'Solve puzzle');await p.waitForTimeout(3000);await measure(p,'solved, new pack');await click(p,p.locator('button[aria-label="Back"]'));await click(p,p.locator('button[aria-label="Back"]')).catch(()=>{});await measure(p,'home, new pack');await p.context().close();},
async()=>{const all={};for(let i=0;i<24;i++)all['farm:'+i]=L4;let p=await open({prog:all,sprog:all,sel:{'farm:0':'nova'},ssel:{'farm:0':'nova'}});await measure(p,'home, full pack');await click(p,p.locator('button[aria-label="Farm Animals"]'),900);await measure(p,'Supernova pack');
 await click(p,btn(p,/^Play Supernova/),1300);await measure(p,'Supernova jigsaw');await dev(p,'Solve puzzle');await p.waitForTimeout(2600);await measure(p,'medal, Supernova celebration');await p.context().close();
 p=await open({});await click(p,p.locator('button[aria-label="Farm Animals"]'),900);await click(p,p.getByRole('radio',{name:'Match'}));const cards=p.locator('[role=grid] > button');await click(p,btn(p,/^Small/),600);const lab=await cards.evaluateAll(e=>e.map(x=>x.getAttribute('aria-label')));await p.waitForTimeout(4200);
 const pos={};lab.forEach((l,i)=>(pos[l]=pos[l]||[]).push(i));for(const [a,c] of Object.values(pos)){await cards.nth(a).click();await p.waitForTimeout(150);await cards.nth(c).click();await p.waitForTimeout(550);}await p.waitForTimeout(1400);await measure(p,'match, all pairs found');await p.context().close();
 p=await open({},{start:true,ctx:{viewport:{width:744,height:1133},hasTouch:true,isMobile:true}});await measure(p,'rotate prompt');await p.context().close();
 p=await open({},{ctx:{viewport:{width:844,height:390}}});await holdDots(p);await measure(p,'iPhone, progress table and side bars');await p.context().close();}];
const only=process.env.ONLY?process.env.ONLY.split(',').map(Number):null;const q=jobs.map((j,i)=>[j,i]).filter(([,i])=>!only||only.includes(i));
await Promise.all([0,1,2,3].map(async()=>{while(q.length){const [j,i]=q.shift();try{await j();}catch(e){bad++;console.log('FAIL job '+i+' stopped: '+String(e.message).split('\n').slice(0,4).join(' '));}}}));
await b.close();console.log('\n'+seen.length+' dark screens and states measured');if(allowed.size)console.log('Warm on purpose:\n  '+[...allowed].join('\n  '));
if(process.env.LIST)for(const [c,w] of Object.entries(warm))console.log((w.brown?'BROWN ':'warm  ')+c+' · '+w.screens.size+' screens ('+[...w.screens].slice(0,3).join('; ')+') · '+[...w.on].slice(0,5).join('; '));
console.log(bad?bad+' FAIL':'all ok');process.exit(bad?1:0);})();
