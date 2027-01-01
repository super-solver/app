// Match, fast taps (Ross 12-27): a tap while a missed pair is showing turns the pair back at once and opens the tapped card.
// Also card backs follow the look (pack colors in light and dark, neutral in Plain). App on :8765.
const {chromium}=require('playwright');let bad=0;const ok=(c,t)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',t);};
(async()=>{const b=await chromium.launch();
const open=async(o={})=>{const ctx=await b.newContext({viewport:{width:1133,height:744},hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>ok(false,'page error '+e.message));
 await p.goto('http://localhost:8765/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),Object.assign({lv:2,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,um1:1,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},mode:'light',musicDef:false,sfx:false,allUnlocked:true,bank:9,matchOn:{farm:1,dogs:1,pets:1,sea:1}},o.state||{}));
 await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).tap();await p.waitForTimeout(900);await p.locator(`button[aria-label="${o.pack||'Farm Animals'}"]`).tap();await p.waitForTimeout(1000);
 await p.getByRole('radio',{name:'Match'}).tap();await p.waitForTimeout(600);await p.getByRole('button',{name:/^Small/}).tap();await p.waitForTimeout(600);
 const cards=p.locator('[role=grid] > button');const lab=()=>cards.evaluateAll(x=>x.map(e=>e.getAttribute('aria-label')));const names=await lab();const pos={};names.forEach((l,i)=>(pos[l]=pos[l]||[]).push(i));
 const at=await cards.evaluateAll(x=>x.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];}));await p.waitForTimeout(3600);
 return {ctx,p,pairs:Object.values(pos),tap:async(i,w)=>{await p.touchscreen.tap(...at[i]);await p.waitForTimeout(w===undefined?60:w);},
  up:async()=>(await lab()).map((l,i)=>/face down$/.test(l)?-1:i).filter(i=>i>=0),turns:()=>p.evaluate(()=>{const t=document.querySelector('#stage').innerText.match(/Turns\s+(\d+)/);return t?+t[1]:-1;})};};
const same=(a,c)=>JSON.stringify(a)===JSON.stringify([...c].sort((x,y)=>x-y));
{const g=await open(),[A,B,C,D,E,F]=g.pairs;
 await g.tap(A[0]);await g.tap(B[0]);ok(same(await g.up(),[A[0],B[0]]),'missed pair shows');ok(await g.turns()===1,'one turn');
 await g.tap(C[0]);ok(same(await g.up(),[C[0]]),'third tap: pair turns back, new card opens');ok(await g.turns()===1,'still one turn');
 await g.p.waitForTimeout(1300);ok(same(await g.up(),[C[0]]),'the old timer does not close the new card');
 await g.tap(C[1]);ok(same(await g.up(),C),'it was the first pick: its match makes a pair');ok(await g.turns()===2,'two turns');
 // a found card is no pick: the pair stays
 await g.tap(A[0]);await g.tap(B[0]);await g.tap(C[0]);ok(same(await g.up(),[A[0],B[0],...C]),'tap on a found card changes nothing');
 // first of the two still showing
 await g.tap(A[0]);ok(same(await g.up(),[A[0],...C]),'tap on the first shown card keeps it as the new first pick');await g.tap(A[1]);ok(same(await g.up(),[...A,...C]),'and its match makes a pair');ok(await g.turns()===4,'four turns');
 // second of the two: a double tap is one tap, a later tap picks it
 await g.tap(B[0]);await g.tap(D[0],40);await g.tap(D[0]);ok(same(await g.up(),[B[0],D[0],...A,...C]),'double tap on the second card: pair still shows');
 await g.p.waitForTimeout(450);await g.tap(D[0]);ok(same(await g.up(),[D[0],...A,...C]),'later tap on it keeps it as the new first pick');await g.tap(D[1]);ok(await g.turns()===6,'six turns');
 // untouched, the pair turns back alone
 await g.tap(B[0]);await g.tap(E[0]);await g.p.waitForTimeout(1250);ok(same(await g.up(),[...A,...C,...D]),'left alone, the pair turns back');ok(await g.turns()===7,'seven turns');
 // a burst with no pauses: 4 misses in a row, 8 taps
 for(let i=0;i<4;i++){await g.tap(B[i%2],0);await g.tap(i%2?E[0]:F[0],0);}await g.p.waitForTimeout(60);ok(await g.turns()===11,'8 taps without a pause = 4 turns');
 await g.tap(B[0],0);await g.tap(B[1],0);await g.tap(E[0],0);await g.tap(E[1],0);await g.tap(F[0],0);await g.tap(F[1],0);await g.p.waitForTimeout(1300);
 ok(await g.p.getByText('14 turns').count()>0,'finish says 14 turns');ok(await g.p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')).best.mt['farm|small'])===14,'best saved as 14');
 await g.p.getByRole('button',{name:'Play Again'}).tap();await g.p.waitForTimeout(500);ok((await g.up()).length===12,'Play Again deals');await g.ctx.close();}
const seen={};for(const [pack,mode,plain] of [['Farm Animals','light'],['Farm Animals','dark'],['Dogs','light'],['Dogs','dark'],['Domestic Pets','light'],['Domestic Pets','dark'],['Sea Creatures','light'],['Sea Creatures','dark'],['Farm Animals','light',true],['Sea Creatures','light',true]]){
 const g=await open({pack,state:{mode,plain:!!plain}});const c=await g.p.evaluate(()=>getComputedStyle(document.querySelector('[role=grid]')).getPropertyValue('--mbA').trim());seen[pack+mode+(plain?'P':'')]=c;await g.ctx.close();}
console.log(seen);const v=Object.values(seen);ok(new Set(v.slice(0,8)).size===8,'every pack has its own back in light and dark');ok(v[8]==='#C9C1B4'&&v[9]===v[8],'Plain backs are neutral in every pack');
// each back is a tone of its own background: same family of color (hue), except the farm's grass under its sky
const hue=h=>{const [r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const M=Math.max(r,g,b),d=M-Math.min(r,g,b);return d?((M===r?(g-b)/d:M===g?2+(b-r)/d:4+(r-g)/d)*60+360)%360:0;};
const BG={'Farm Animalslight':'#7CC05A','Farm Animalsdark':'#1B2A4E','Dogslight':'#DDF1C2','Dogsdark':'#1C2A1C','Domestic Petslight':'#FFE9E1','Domestic Petsdark':'#2A1E2B','Sea Creatureslight':'#5CC6E3','Sea Creaturesdark':'#0B2D48'};
for(const k in BG){const d=Math.abs(hue(seen[k])-hue(BG[k]));ok(Math.min(d,360-d)<=20,k+' back is a tone of its background '+Math.round(Math.min(d,360-d)));}
await b.close();console.log(bad?'FAILED':'ALL PASS');process.exit(bad?1:0);})();
