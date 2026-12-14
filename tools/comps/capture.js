// Capture live-app screens as static Design canvas artboards (DOM snapshot -> .dc.html). Usage: node capture.js OUTDIR
const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.argv[2]||'/tmp/comps/project';const APP='/home/user/app';
const SHAPES=JSON.parse(fs.readFileSync(APP+'/data/shapes.json'));
const SER=()=>{const V=new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
 const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\{\{/g,'{ {');
 const ea=t=>t.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
 const imgs=new Set();
 const walk=n=>{if(n.nodeType===3)return esc(n.nodeValue);if(n.nodeType!==1)return '';
  const tag=n.tagName.toLowerCase();if(tag==='script'||tag==='input'&&n.type==='file')return '';
  let a='';for(const at of n.attributes){let v=at.value;if(at.name==='class'){v.split(/\s+/).forEach(c=>{if(/^art-/.test(c))imgs.add(c);});}
   if(at.name==='style'&&/url\(/.test(v)){v=v.replace(/url\((["']?art\/[^)]+)\)/g,(m,u)=>{u=u.replace(/["']/g,'');imgs.add('url:'+u);return 'var(--img-'+u.replace(/\W+/g,'-')+')';});}
   a+=' '+at.name+'="'+ea(v)+'"';}
  if(V.has(tag))return '<'+tag+a+'>';
  return '<'+tag+a+'>'+[...n.childNodes].map(walk).join('')+'</'+tag+'>';};
 const root=document.querySelector('#stage').firstElementChild;const html=walk(root);return {html,imgs:[...imgs],theme:document.documentElement.dataset.theme||'light'};};
(async()=>{const b=await chromium.launch();
const shots={};
const run=async(name,state,steps)=>{const ctx=await b.newContext({viewport:{width:1133,height:744},hasTouch:true});const p=await ctx.newPage();
 const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
 const tap=async(l,ms=60)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(700);};
 const drag=async(sx,sy,tx,ty)=>{await touch('touchStart',sx,sy);await p.waitForTimeout(300);for(let k=1;k<=12;k++){await touch('touchMove',sx+(tx-sx)*k/12,sy+(ty-sy)*k/12);await p.waitForTimeout(20);}await touch('touchEnd');await p.waitForTimeout(500);};
 const place=async()=>{const pc=p.locator('button[aria-label="Puzzle piece"]').first();const board=await p.locator('div[style*="width: 760px; height: 570px"]').first().boundingBox();const bb=await pc.boundingBox();
  const bp=await pc.locator('span').first().evaluate(e=>[e.style.backgroundPosition,e.style.width,e.style.height]);const [px,py]=bp[0].split(' ').map(v=>-parseFloat(v));const sc=board.width/760;
  await drag(bb.x+bb.width/2,bb.y+bb.height/2,board.x+(px+parseFloat(bp[1])/2)*sc,board.y+(py+parseFloat(bp[2])/2)*sc);};
 await p.goto('http://localhost:8765/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(Object.assign({lv:2},s))),state);await p.reload();await p.waitForTimeout(1500);
 await steps(p,tap,place);await p.waitForTimeout(1200);
 await p.evaluate(()=>{document.querySelectorAll('.cfall,.pk-fade,.pk-rise,.pop,.cellin,.min,.mtitle,.msub,.mflash,.mrays').forEach(e=>{e.style.animation='none';});});await p.waitForTimeout(100);
 const r=await p.evaluate(SER);r.png=OUT+'/../shots/'+name+'.png';fs.mkdirSync(OUT+'/../shots',{recursive:true});await p.screenshot({path:r.png});shots[name]=r;console.log(name,r.imgs.join(','));await ctx.close();};
const prog={'farm:0':{easy:true,med:true,hard:true},'farm:2':{easy:true}};
const pl={};SHAPES['farm:1'].easy.slice(0,5).forEach(x=>pl[x.id]=1);
const base={prog,placed:{'farm:1|easy':pl},pickup:'Left Drag'};
const dark=Object.assign({},base,{mode:'dark'});
const toPack=async(p,tap)=>{await tap(p.getByText('Tap to Play'));await tap(p.getByText('Farm Animals').first());};
const toPuzzle=async(p,tap)=>{await toPack(p,tap);await tap(p.locator('[role=img][aria-label="Pig puzzle"]'));await p.waitForTimeout(900);};
await run('Start',base,async()=>{});
await run('Main',base,async(p,tap)=>{await tap(p.getByText('Tap to Play'));});
await run('MainDark',dark,async(p,tap)=>{await tap(p.getByText('Tap to Play'));});
await run('Pack',base,toPack);
const toP=n=>async(p,tap)=>{await tap(p.getByText('Tap to Play'));await tap(p.getByText(n).first());};
const allOpen=Object.assign({},base,{allUnlocked:true});
await run('PackPets',allOpen,toP('Domestic Pets'));
await run('PackSea',allOpen,toP('Sea Creatures'));
await run('PackDogs',allOpen,toP('Dogs'));
await run('Sliders',Object.assign({},base,{game:'sliders'}),toPack);
await run('Puzzle',base,toPuzzle);
await run('PuzzleDark',dark,toPuzzle);
const almost={};SHAPES['farm:1'].easy.slice(0,-1).forEach(x=>almost[x.id]=1);
await run('Finish',{prog:{'farm:0':{easy:true},'farm:2':{easy:true}},placed:{'farm:1|easy':almost},pickup:'Standard'},async(p,tap,place)=>{await toPuzzle(p,tap);await place();await p.waitForTimeout(3200);});
const st={};SHAPES['farm:1'].star.slice(0,-1).forEach(x=>st[x.id]=1);
await run('Superstar',{prog:{'farm:1':{easy:true,med:true,hard:true}},sel:{'farm:1':'star'},placed:{'farm:1|star':st},pickup:'Standard'},async(p,tap,place)=>{await toPack(p,tap);await tap(p.getByRole('button',{name:/Play/}).nth(1));await p.waitForTimeout(1000);
 const pc=p.locator('button[aria-label="Puzzle piece"]').first();const rot=async()=>pc.evaluate(e=>{for(let n=e;n;n=n.firstElementChild){const t=n.style.transform;if(t&&t.includes('rotate'))return parseFloat(t.split('rotate(')[1]);}return 0;});
 await tap(pc);for(let i=0;i<4&&((await rot())%360+360)%360!==0;i++)await tap(p.locator('[aria-label="Turn clockwise"]'));await place();await p.waitForTimeout(3500);});
await run('MyPuzzles',base,async(p,tap)=>{await tap(p.getByText('Tap to Play'));await tap(p.locator('[aria-label*="ettings"][aria-label*="hold"]').first(),1300);for(const k of '1234')await tap(p.getByRole('button',{name:k,exact:true}).first());await p.waitForTimeout(500);
 await tap(p.locator('.ss-set').getByText('My Puzzles',{exact:true}).first());await tap(p.getByText('+ Add a Puzzle'));await p.locator('input[type=file][accept="image/*"]').first().setInputFiles(APP+'/art/golden-retriever.jpg');await p.waitForTimeout(1200);
 await p.locator('#mp-name').fill('Our dog');await p.locator('input[aria-label=Zoom]').fill('1.3');await p.waitForTimeout(300);
 // the picture is a blob: URL in the app; inline it so the board keeps it
 await p.evaluate(()=>{const im=document.querySelector('[role=dialog] img');const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);im.src=c.toDataURL('image/jpeg',0.8);});});
await run('About',base,async(p,tap)=>{await tap(p.locator('h1').first(),2300);await p.waitForTimeout(400);
 // the app icon is a file in icons/; inline it so the board keeps it
 await p.evaluate(async()=>{const el=[...document.querySelectorAll('[role=dialog] div')].find(e=>/icon-192/.test(e.style.backgroundImage));const b=await (await fetch('icons/icon-192.png')).blob();const u=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b);});el.style.backgroundImage='url('+u+')';});});
await run('Pin',base,async(p,tap)=>{await tap(p.getByText('Tap to Play'));await tap(p.locator('[aria-label*="ettings"][aria-label*="hold"]').first(),1300);for(const k of '12')await tap(p.getByRole('button',{name:k,exact:true}).first());});
await run('Settings',base,async(p,tap)=>{await tap(p.getByText('Tap to Play'));await tap(p.locator('[aria-label*="ettings"][aria-label*="hold"]').first(),1300);for(const k of '1234')await tap(p.getByRole('button',{name:k,exact:true}).first());await p.waitForTimeout(600);});
fs.writeFileSync(OUT+'/../snap.json',JSON.stringify(shots));await b.close();})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1)});
