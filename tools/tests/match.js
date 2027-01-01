// Match (0.3.9): Match tab on the pack screen, size picker (all three open since 0.4.0), peek, a miss flips back, pairs stay up, finish.
// My Puzzles has no Match tab. Usage: node tools/tests/match.js [OUTDIR]   (needs the app on :8765)
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=(process.argv[2]||'/mnt/project-files/super-solver/screens/match-build')+'/';
require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const runs=[['farm','Farm Animals','light'],['farm','Farm Animals','dark'],['dogs','Dogs','light'],['pets','Domestic Pets','light'],['sea','Sea Creatures','dark']];
for(const [pk,name,mode] of runs){
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,w=500)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(w);};
const shot=async(n)=>p.screenshot({path:OUT+n+'-'+pk+'-'+mode+'.png'});
await p.goto('http://localhost:8765/?nosw');await p.evaluate(m=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,sl6:1,hd2:1,mu2:1,matchOn:{farm:1,dogs:1,pets:1,sea:1},mode:m,bank:9,allUnlocked:true,sfx:false})),mode);await p.reload();await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}),900);await tap(p.locator('button[aria-label="'+name+'"]'),900);
await tap(p.getByRole('radio',{name:'Match'}),700);await shot('1-pick');
const small=p.locator('button[aria-label^="Small"]'),med=p.locator('button[aria-label^="Medium"]');
const pickOk=(await small.isEnabled())&&(await med.isEnabled())&&(await p.locator('button[aria-label^="Big"]').isEnabled());
await tap(small,600);await shot('2-peek');
const cards=p.locator('[role=grid] > button');const n=await cards.count();
const labels=[];for(let i=0;i<n;i++)labels.push(await cards.nth(i).getAttribute('aria-label'));
await p.waitForTimeout(3300);const down=await p.locator('[role=grid] > button[aria-label$="face down"]').count();
// a miss: two different cards flip back
const pos={};labels.forEach((l,i)=>{(pos[l]=pos[l]||[]).push(i);});const names=Object.keys(pos);
const a=pos[names[0]][0],c=pos[names[1]][0];await tap(cards.nth(a),150);await tap(cards.nth(c),300);await shot('3-miss');await p.waitForTimeout(1300);
const backDown=await p.locator('[role=grid] > button[aria-label$="face down"]').count();
// find three pairs
for(const nm of names.slice(0,3)){await tap(cards.nth(pos[nm][0]),150);await tap(cards.nth(pos[nm][1]),450);}
await tap(cards.nth(pos[names[3]][0]),700);await shot('4-play');
await tap(cards.nth(pos[names[3]][1]),450);for(const nm of names.slice(4)){await tap(cards.nth(pos[nm][0]),150);await tap(cards.nth(pos[nm][1]),450);}
await p.waitForTimeout(1200);await shot('5-finish');
const fin=await p.getByText('You found all the pairs!').count()>0,turns=await p.getByText('7 turns').count();
await tap(p.getByRole('button',{name:'Back',exact:true}).last(),700);const backPick=await small.count();
await tap(p.locator('button[aria-label="Back"]').first(),800);
let mineTab=-1;if(pk==='farm'&&mode==='light'){await tap(p.locator('button[aria-label^="My Puzzles"]'),900);mineTab=await p.getByRole('radio',{name:'Match'}).count();}
console.log(pk,mode,{pickOk,n,pairs:names.length,down,backDown,fin,turns,backPick,mineTab,errs});await ctx.close();}
await b.close();})();
