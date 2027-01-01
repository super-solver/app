// Skins: Crayon on Start/Home, each pack's skin on ribbon/puzzle/solved, light + dark; Plain look; PIN + Settings stay base.
// Run with a local server: python3 -m http.server 8765 (repo root). Screens go to project files screens/skins/.
const {chromium}=require('playwright');const SH='/mnt/project-files/super-solver/screens/skins/';
const ALL={prog:{'farm:0':{easy:true,med:true},'farm:1':{easy:true},'farm:2':{easy:true},'pets:0':{easy:true},'pets:1':{easy:true},'pets:2':{easy:true},'sea:0':{easy:true},'sea:1':{easy:true},'sea:2':{easy:true}},placed:{'farm:1:easy':[0,1,2,3,4]}};
(async()=>{const b=await chromium.launch();const errs=[];
for(const mode of ['light','dark']) for(const plain of [false,true]){
 const tag=(plain?'plain-':'')+mode;
 const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message));
 await p.goto('http://localhost:8765/?nosw&dev');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(Object.assign({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'}},s))),Object.assign({mode,plain},ALL));await p.reload();await p.waitForTimeout(900);
 await p.screenshot({path:`${SH}${tag}-start.png`});
 await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);await p.screenshot({path:`${SH}${tag}-home.png`});
 const dis=await p.getByRole('switch',{name:'Dark theme'}).isDisabled();console.log(tag,'theme button disabled',dis);
 for(const [k,name] of [['farm','Farm Animals'],['pets','Domestic Pets'],['sea','Sea Creatures'],['dogs','Dogs']]){
  if(k==='dogs'){await p.getByText('+3 Easy solves').click();await p.waitForTimeout(300);}
  await p.getByRole('button',{name}).first().click();await p.waitForTimeout(700);await p.screenshot({path:`${SH}${tag}-${k}-pack.png`});
  if(k==='farm'||plain===false){
   await p.getByRole('button',{name:/Play/}).nth(1).click();await p.waitForTimeout(900);await p.screenshot({path:`${SH}${tag}-${k}-puzzle.png`});
   await p.getByText('Solve puzzle').click();await p.waitForTimeout(2600);await p.screenshot({path:`${SH}${tag}-${k}-solved.png`});
   await p.getByRole('button',{name:'Back'}).first().click();await p.waitForTimeout(500);}
  await p.getByRole('button',{name:'Back'}).first().click();await p.waitForTimeout(500);}
 if(!plain){ // grown-up screens over a skin stay base
  const g=p.getByRole('button',{name:/Grown-Up/});const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(2300);await p.mouse.up();await p.waitForTimeout(500);
  await p.screenshot({path:`${SH}${tag}-pin.png`});
  for(const d of ['1','2','3','4']){const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(120);}
  await p.waitForTimeout(700);const look=p.getByText('Appearance');if(await look.count())await look.first().click();await p.waitForTimeout(500);await p.screenshot({path:`${SH}${tag}-settings.png`});}
 await ctx.close();}
console.log('errors',errs);await b.close();})();
