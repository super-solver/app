// 0.4.1: star level labels, progress table, Supernova unlock, Match after 4 puzzles, stage not fixed (iPad status bar).
// Usage: node tools/tests/v041.js [SHOTDIR] (app on :8766). Prints ok / FAIL lines; exit 1 on any FAIL.
const {chromium}=require('playwright');const OUT=process.argv[2];if(OUT)require('fs').mkdirSync(OUT,{recursive:true});
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':' -> '+JSON.stringify(x)));};
const BASE={lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false,mode:'light'};
const L4={easy:true,med:true,hard:true,star:true};const full=(k,lv,not)=>{const o={};for(let i=0;i<24;i++)if(i!==not)o[k+':'+i]=Object.assign({},lv);return o;};
const holdDots=async p=>{const q=await p.locator('.pdots').first().boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await p.mouse.down();await p.waitForTimeout(2150);await p.mouse.up();await p.waitForTimeout(600);};
(async()=>{const b=await chromium.launch();
const open=async(save,vp,dev)=>{const ctx=await b.newContext({viewport:vp||{width:1133,height:744},deviceScaleFactor:OUT?2:1});const p=await ctx.newPage();p.on('pageerror',e=>ok('no page error',false,e.message));
 await p.goto('http://localhost:8766/?nosw'+(dev?'&dev':''));await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),Object.assign({},BASE,save));await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);return p;};
const farm=async p=>{await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(800);};
const picks=(p,i=0)=>p.evaluate(i=>[...document.querySelectorAll('[role=radiogroup][aria-label=Difficulty]')[i].querySelectorAll('button')].map(x=>x.getAttribute('aria-label')+(x.textContent.trim()?'|'+x.textContent.trim():'')),i);
const tabs=p=>p.evaluate(()=>[...document.querySelectorAll('[aria-label="Puzzle kind"] button')].map(x=>x.textContent.trim()));
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')));
const shot=async(p,n)=>{if(OUT){await p.waitForTimeout(350);await p.screenshot({path:OUT+'/'+n+'.png'});}};
const solve=async(p,play)=>{await p.getByRole('button',{name:play}).first().click();await p.waitForTimeout(900);await p.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent==='Solve puzzle').click());await p.waitForTimeout(900);};
const jobs=[
async()=>{ // labels
 const prog={'farm:0':{easy:true},'farm:1':{easy:true,med:true,hard:true}};let p=await open({prog,sel:{'farm:0':'med','farm:1':'star'}});
 ok('stage is absolute',await p.evaluate(()=>getComputedStyle(document.getElementById('stage')).position)==='absolute');await farm(p);
 ok('words before Superstar',JSON.stringify(await picks(p,0))===JSON.stringify(['Easy|Easy','Medium|Medium','Hard|Hard']),await picks(p,0));
 ok('4 stars, no words',JSON.stringify(await picks(p,1))===JSON.stringify(['Easy','Medium','Hard','Superstar']),await picks(p,1));
 ok('locked levels on a new puzzle',(await picks(p,2)).join().includes('Medium (locked)'),await picks(p,2));
 for(const f of ['geo','round','friendly']){await p.evaluate(f=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));s.font=f;localStorage.setItem('supersolver.app',JSON.stringify(s));},f);await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(400);await farm(p);
  const o=await p.evaluate(()=>[...document.querySelectorAll('[role=radiogroup][aria-label=Difficulty] button')].filter(x=>x.scrollWidth>x.clientWidth+1&&!x.querySelector('span span')).map(x=>x.textContent));ok('labels fit, '+f,!o.length,o);}
 await p.context().close();},
async()=>{ // Supernova, jigsaw: last Superstar opens it for the pack; sliders stay shut
 let p=await open({prog:Object.assign(full('farm',L4,5),{'farm:0':{easy:true,med:true,hard:true}}, {'farm:5':L4}),sprog:full('farm',{easy:true,med:true,hard:true}),sel:{'farm:0':'star','farm:1':'nova'}},null,true);await farm(p);
 ok('no Supernova with one Superstar missing',(await picks(p,1)).length===4,await picks(p,1));ok('old Supernova pick falls back',await p.getByRole('button',{name:'Play Superstar'}).count()>0);
 await solve(p,/^Play Superstar/);const t=await p.evaluate(()=>document.body.innerText);ok('Supernova news on the solved screen',/Supernova unlocked!/.test(t));
 await p.evaluate(()=>{const m=document.querySelector('[aria-label="Superstar solved"][role=dialog] button');m&&m.click();});await p.waitForTimeout(500);await shot(p,'supernova-unlocked');
 ok('Next goes to Supernova',/Supernova/.test(await p.evaluate(()=>document.body.innerText.split('Next Puzzle')[1]||'')));
 await p.getByText('Next Puzzle').click();await p.waitForTimeout(1000);ok('Supernova jigsaw opens, 48 pieces',/Supernova · 48 pieces/.test(await p.evaluate(()=>document.body.innerText)));
 const own=await p.evaluate(()=>document.querySelectorAll('[aria-label="Puzzle piece"]').length);ok('48 pieces in the strip',own===48,own);await shot(p,'supernova-play');
 await p.evaluate(()=>[...document.querySelectorAll('button')].find(x=>x.textContent==='Solve puzzle').click());await p.waitForTimeout(900);const s=await saved(p);ok('Supernova solve saved',Object.keys(s.prog).filter(k=>s.prog[k].nova).length===1);
 await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));});await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);await farm(p);
 ok('5 stars on every card',(await picks(p,0)).length===5&&(await picks(p,20)).length===5);await p.getByRole('radio',{name:'Sliders'}).click();await p.waitForTimeout(600);ok('sliders have no Supernova yet',(await picks(p,0)).length===4,await picks(p,0));await p.context().close();},
async()=>{ // Supernova slider
 let p=await open({sprog:full('farm',L4),ssel:{'farm:0':'nova'},game:'sliders',slideNudge:false});await farm(p);ok('slider Supernova picked',(await picks(p,0)).length===5);
 await p.getByRole('button',{name:'Play Supernova'}).first().click();await p.waitForTimeout(3600);ok('slider Supernova is 5 × 5',/Supernova · 5 × 5/.test(await p.evaluate(()=>document.body.innerText)));await p.context().close();},
async()=>{ // Match
 let p=await open({prog:{'farm:0':{easy:true},'farm:1':{easy:true}},sprog:{'farm:0':{easy:true},'farm:2':{easy:true}},sel:{'farm:0':'med','farm:1':'med','farm:2':'med'},game:'match'},null,true);await farm(p);
 ok('no Match at 3 puzzles (Cow solved both ways counts once)',(await tabs(p)).join()==='Jigsaw,Sliders',await tabs(p));await p.evaluate(()=>{});
 await solve(p,/^Play Easy/);ok('Match news',/New game unlocked: Match!/.test(await p.evaluate(()=>document.body.innerText)));await shot(p,'match-unlocked');
 await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);await farm(p);ok('Match tab at 4 puzzles',(await tabs(p)).includes('Match'),await tabs(p));await p.context().close();},
async()=>{ // Match by sliders where jigsaw is locked; reset keeps it
 let p=await open({sprog:{'dogs:0':{easy:true},'dogs:1':{easy:true},'dogs:2':{easy:true},'dogs:3':{easy:true}},game:'sliders'});await p.locator('button[aria-label="Dogs"]').click();await p.waitForTimeout(800);
 ok('Match from slider solves',(await tabs(p)).includes('Match'));await p.getByRole('radio',{name:'Match'}).click();await p.waitForTimeout(500);ok('Match plays though Dogs jigsaws are locked',await p.locator('button[aria-label^="Small"]').count()===1);await p.context().close();
 p=await open({matchOn:{farm:1}});await farm(p);ok('Match stays after a pack reset',(await tabs(p)).includes('Match'));await p.context().close();},
async()=>{ // table
 const prog={'farm:0':L4,'farm:1':{easy:true,med:true},'farm:2':{easy:true,med:true,hard:true},'farm:3':{easy:true}};
 let p=await open({prog,sprog:{'farm:0':{easy:true}}});const tb=()=>p.evaluate(()=>{const d=document.querySelector('.ptable');return d&&{t:d.innerText,h:[...d.querySelectorAll('thead th')].map(x=>x.textContent),r:d.querySelectorAll('tbody tr').length};});
 await holdDots(p);await p.waitForTimeout(500);let t=await tb();ok('table opens, 24 rows',t&&t.r===24,t);ok('Superstar column shown once open',t.h.join()===',Easy,Medium,Hard,Superstar',t.h);ok('never names Supernova or a bonus',!/Supernova|bonus/i.test(t.t));ok('count',/Jigsaw · 4 of 24 solved/.test(t.t),t.t.slice(0,60));
 ok('Superstar cell blank where locked',await p.evaluate(()=>{const r=document.querySelectorAll('.ptable tbody tr');return !r[1].children[4].children.length&&!!r[2].children[4].children.length;}));await shot(p,'table');
 const st=await p.evaluate(async()=>{const d=document.querySelector('.ptable .noscroll');d.scrollTop=600;await new Promise(r=>setTimeout(r,200));const a=d.getBoundingClientRect(),h=d.querySelector('thead th:nth-child(2)').getBoundingClientRect();return [d.scrollTop,Math.abs(a.top-h.top)];});ok('scrolls, header sticks',st[0]>100&&st[1]<2,st);await shot(p,'table-scrolled');
 await p.locator('.ptable .gk-close').click();await p.waitForTimeout(300);ok('X closes',!(await tb()));await p.getByRole('radio',{name:'Sliders'}).click();await p.waitForTimeout(400);
 await holdDots(p);await p.waitForTimeout(400);t=await tb();ok('slider table follows the tab, no Superstar',/Sliders · 1 of 24/.test(t.t)&&t.h.join()===',Easy,Medium,Hard',t.h);await p.mouse.click(20,400);await p.waitForTimeout(300);ok('tap outside closes',!(await tb()));
 await farm(p);ok('card still opens the pack',await p.locator('h1').first().textContent()==='Farm Animals');await p.context().close();
 p=await open({prog:full('farm',L4)},{width:844,height:390});await holdDots(p);await p.waitForTimeout(500);t=await tb();ok('Supernova column once open',t.h.includes('Supernova'));
 const bx=await p.locator('.ptable').boundingBox();ok('table fits iPhone',bx.y>=0&&bx.y+bx.height<=390&&bx.x>=0&&bx.x+bx.width<=844,bx);await shot(p,'table-iphone');await p.context().close();},
];
await Promise.all([0,1].map(async w=>{for(let i=w;i<jobs.length;i+=2)await jobs[i]();}));
console.log(bad?bad+' FAILED':'all ok');await b.close();process.exit(bad?1:0);})().catch(e=>{console.error(e);process.exit(1);});
