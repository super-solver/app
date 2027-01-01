// Canvas "Current" page (Ross 12-17, Trial Time pattern): screenshots of the live build, one per screen, light and dark.
// Needs the LIVE commit served (a git worktree of main), default :8766. Usage: node tools/comps/current_shots.js OUTDIR [light|dark|iphone] [port]. Run the three at the same time.
// SHOTS=Home-Table,Slider-Solved does only the groups with those names (tags at each block).
// iphone = the wide layout at 956 x 440 with the camera's 62 px at both sides (0.5.50).
const {chromium}=require('playwright');const fs=require('fs');const OUT=process.argv[2],ONLY=process.argv[3],PORT=process.argv[4]||8766;fs.mkdirSync(OUT,{recursive:true});
const APP=require('path').resolve(__dirname,'../..');const PICK=(process.env.SHOTS||'').split(',').filter(Boolean),SKIP=(process.env.SKIP||'').split(','),want=(...n)=>!n.some(x=>SKIP.includes(x))&&(!PICK.length||n.some(x=>PICK.includes(x)));// SKIP=Extras leaves that group out
const prog={};['farm:0','farm:1','farm:2','farm:3','farm:4','farm:5','dogs:0','dogs:1','dogs:2'].forEach(k=>prog[k]={easy:true});
prog['farm:0']={easy:true,med:true,hard:true,star:true};prog['farm:1']={easy:true,med:true};prog['farm:2']={easy:true,med:true,hard:true};
const sprog={'farm:0':{easy:true,med:true},'farm:1':{easy:true},'farm:2':{easy:true}};
const BASE={lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},mu3:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,um1:1,musicDef:false,sfx:false,prog,sprog,ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'}};// 'rm' = no present pops up over the other screens (9 Easy solves would earn the Classic packs)
const HIDE='div[style*="ui-monospace"]{display:none !important}';
(async()=>{const b=await chromium.launch();
const open=async(mode,extra,dev,phone)=>{const ctx=await b.newContext({viewport:phone||{width:1133,height:744},deviceScaleFactor:2});const p=await ctx.newPage();
 if(phone&&phone.width>phone.height){const cd=await ctx.newCDPSession(p);await cd.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:62,right:62,bottom:21}});}
 await p.goto('http://localhost:'+PORT+'/?nosw'+(dev?'&dev':''));await p.evaluate(s=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify(s));},Object.assign({},BASE,{mode},extra||{}));
 await p.reload();await p.waitForTimeout(1200);await p.addStyleTag({content:HIDE});p.ctx=ctx;return p;};
const shot=async(p,n,w=500)=>{await p.waitForTimeout(w);await p.screenshot({path:`${OUT}/${n}.png`});console.log(n);};
const go=async(p,l,w=800)=>{await l.first().click();await p.waitForTimeout(w);};
const home=async p=>{await go(p,p.locator('.k-start').getByText('Play',{exact:true}),900);};
const pack=async(p,name)=>{await home(p);await go(p,p.locator(`button[aria-label="${name}"]`),1100);};
const hold=async(p,loc,ms)=>{const bb=await loc.first().boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(500);};
const pin=async p=>{for(const d of '1234'){await p.getByRole('button',{name:d,exact:true}).first().click();await p.waitForTimeout(90);}await p.waitForTimeout(800);};
const devClick=async(p,t,n=1)=>{for(let i=0;i<n;i++){await p.evaluate(t=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent===t);b&&b.click();},t);await p.waitForTimeout(160);}};
const settings=async p=>{await home(p);await hold(p,p.locator('button[aria-label="Grown-Up Settings, hold"]'),2400);await pin(p);};
const grab=p=>p.evaluate(()=>{const q=[document.getElementById('stage')].map(s=>Object.values(s).find(v=>v&&v.__k));while(q.length){const n=q.shift();if(n&&n.__c&&n.__c.renderVals){window.APP=n.__c;break;}if(n&&n.__k)q.push(...n.__k);}});
const easy=(k,n)=>{const o={};for(let i=0;i<n;i++)o[k+':'+i]={easy:true};return o;};
// every extra pack downloaded, then the windows closed; ends on Home
const extras=async(mode,phone)=>{const p=await open(mode,{prog:Object.assign({},prog,easy('ldragon',3),{'dino:0':{easy:true,med:true},'dino:1':{easy:true},'farmc:0':{easy:true}}),allJ:true,allS:true,ex:{dino:'gift',ldragon:'gift',farmc:'gift',dogsc:'gift',petsc:'gift',seac:'gift'}},false,phone);await home(p);await grab(p);
 for(const k of ['dino','ldragon','farmc']){await p.evaluate(k=>{APP.exGet(k);},k);await p.getByText(/Your New Packs? (Is|Are) Here!/).waitFor({timeout:30000});await go(p,p.getByRole('button',{name:'Later'}),700);}
 const ex=await p.evaluate(()=>JSON.stringify(APP.S().ex));if(/gift/.test(ex))throw Error('not downloaded '+ex);return p;};
const L4={easy:true,med:true,hard:true,star:true},allStar={};for(let i=0;i<24;i++)allStar['farm:'+i]=L4;
// iPhone, wide layout
const IPHONE={width:956,height:440};
if(!ONLY||ONLY==='iphone'){
 let p=await open('light',{},false,IPHONE);await shot(p,'iPhone-Start-L',300);await home(p);await shot(p,'iPhone-Home-L');await p.ctx.close();
 p=await open('dark',{},false,IPHONE);await home(p);await shot(p,'iPhone-Home-D');await p.ctx.close();
 p=await open('light',{},false,IPHONE);await pack(p,'Farm Animals');await shot(p,'iPhone-Pack-Farm-L');await p.ctx.close();
 p=await open('light',{prog:Object.assign({},prog,{'farm:0':undefined})},true,IPHONE);await pack(p,'Farm Animals');await go(p,p.getByRole('button',{name:/^Play Easy/}),1500);
 await devClick(p,'+1 piece',4);await shot(p,'iPhone-Puzzle-L',600);await devClick(p,'Solve puzzle');await shot(p,'iPhone-Solved-L',3400);await p.ctx.close();
 p=await open('light',{sel:{'farm:2':'star'}},true,IPHONE);await pack(p,'Farm Animals');await go(p,p.getByRole('button',{name:/^Play Superstar/}),1500);await devClick(p,'Solve puzzle');await shot(p,'iPhone-Solved-Superstar-L',3800);await p.ctx.close();
 p=await open('light',{game:'sliders',ssel:{'farm:1':'med'},slideNudge:false},false,IPHONE);await pack(p,'Farm Animals');await go(p,p.getByRole('button',{name:/^Play Medium/}),4800);await shot(p,'iPhone-Slider-L',300);await p.ctx.close();
 p=await open('light',{},false,IPHONE);await pack(p,'Farm Animals');await go(p,p.getByRole('radio',{name:'Match'}),700);await go(p,p.locator('button[aria-label^="Small"]'),900);await shot(p,'iPhone-Match-L',300);await p.ctx.close();
}
if((!ONLY||ONLY==='iphone')&&want('iPhone-Extras')){const p=await extras('light',IPHONE);await go(p,p.locator('.hnext'),1000);await shot(p,'iPhone-Home-Extras-L');
 await p.evaluate(()=>APP.setState({screen:'pack',pack:'ldragon',game:'jigsaw'}));await shot(p,'iPhone-Pack-LittleDragon-L',1300);await p.ctx.close();}
for(const [M,mode] of [['L','light'],['D','dark']]){
 if(ONLY&&ONLY!==mode)continue;
 if(want('Extras')){let p=await open(mode,{prog:easy('farm',24),ex:{farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'}});await home(p);await p.getByText('You Earned a New Pack!').waitFor({timeout:12000});await shot(p,`Surprise-Offer-${M}`,900);
  await go(p,p.getByRole('button',{name:'Not Now'}),900);await go(p,p.locator('.hnext'),1000);await shot(p,`Surprise-Present-${M}`);await p.locator('.pcard.gift .pcopen').click();await p.getByText('Your New Pack Is Here!').waitFor({timeout:30000});await shot(p,`Surprise-Ready-${M}`,1000);await p.ctx.close();
  if(M==='L'){p=await open(mode,{prog:easy('farm',9),ex:{}});await home(p);await p.getByText('You Earned 4 New Packs!').waitFor({timeout:12000});await shot(p,'Surprise-Offer-Classic-L',900);await p.ctx.close();}
  p=await extras(mode);await go(p,p.locator('.hnext'),1000);await shot(p,`Home-Extras-${M}`);if(await p.locator('.hnext').count())await go(p,p.locator('.hnext'),1000);await shot(p,`Home-Classic-${M}`);
  for(const [k,n] of [['dino','Dinosaurs'],['ldragon','LittleDragon'],['farmc','Farm-Classic']]){if(M==='D'&&k==='farmc')continue;await p.evaluate(k=>APP.setState({screen:'pack',pack:k,game:'jigsaw'}),k);await shot(p,`Pack-${n}-${M}`,1400);}
  await p.ctx.close();}
 if(want('Settings-Packs-Extras')&&M==='L'){const p=await extras(mode);await hold(p,p.locator('button[aria-label="Grown-Up Settings, hold"]'),2400);await pin(p);await go(p,p.locator('[aria-label="Settings sections"]').getByText('Packs',{exact:true}),600);await p.locator('[data-pk=seac]').evaluate(e=>e.scrollIntoView({block:'end'}));await shot(p,'Settings-Packs-Extras-L',300);await p.ctx.close();}
 if(M==='L'&&want('About')){const p=await open(mode);await home(p);await hold(p,p.locator('[aria-label="Super Solver. Hold for About."]'),2400);await shot(p,'About-L');await p.ctx.close();}
 if(want('Home-Table')){const p=await open(mode);await home(p);await hold(p,p.locator('button[aria-label="Farm Animals"]'),2300);await shot(p,`Home-Table-${M}`);await p.ctx.close();}
 if(want('Pack-Supernova')){const p=await open(mode,{prog:allStar,sel:{'farm:0':'nova'}});await pack(p,'Farm Animals');await shot(p,`Pack-Supernova-${M}`);await p.ctx.close();}
 if(want('Slider-Solved')){const p=await open(mode,{game:'sliders',ssel:{'farm:1':'med'},slNums:true,slideNudge:false});await pack(p,'Farm Animals');await go(p,p.getByRole('button',{name:/^Play Medium/}),4800);
  await hold(p,p.locator('.hdr h1'),5400);await pin(p);await go(p,p.getByText('Solve This Level'),300);await shot(p,`Slider-Solved-${M}`,3600);await p.ctx.close();}
 if(PICK.length)continue;
 let p=await open(mode);await shot(p,`Start-${M}`,300);await home(p);await shot(p,`Home-${M}`);
 await go(p,p.getByRole('radio',{name:'Sliders'}),700);await shot(p,`Home-Sliders-${M}`);await p.ctx.close();
 for(const [k,name] of [['Farm','Farm Animals'],['Dogs','Dogs'],['Pets','Domestic Pets'],['Sea','Sea Creatures']]){
  if(M==='D'&&k!=='Farm')continue;p=await open(mode,{allJ:true,allS:true});await pack(p,name);await shot(p,`Pack-${k}-${M}`);
  if(k==='Farm'){await go(p,p.getByRole('radio',{name:'Sliders'}),800);await shot(p,`Pack-Farm-Sliders-${M}`);await go(p,p.getByRole('radio',{name:'Match'}),800);await shot(p,`Pack-Farm-Match-${M}`);}
  await p.ctx.close();}
 // jigsaw: Pig Easy with a few pieces placed, then solved
 p=await open(mode,{prog:Object.assign({},prog,{'farm:1':undefined})},true);await pack(p,'Farm Animals');await go(p,p.getByRole('button',{name:/^Play Easy/}),1500);
 await devClick(p,'+1 piece',4);await shot(p,`Puzzle-${M}`,600);await devClick(p,'Solve puzzle');await shot(p,`Solved-${M}`,3400);await p.ctx.close();
 // Superstar (Duck has Hard solved, so Superstar is open)
 p=await open(mode,{sel:{'farm:2':'star'}},true);await pack(p,'Farm Animals');await go(p,p.getByRole('button',{name:/^Play Superstar/}),1500);
 await devClick(p,'+1 piece',3);await shot(p,`Puzzle-Superstar-${M}`,600);await devClick(p,'Solve puzzle');await shot(p,`Solved-Superstar-${M}`,3800);await p.ctx.close();
 // slider Medium, Number helper on, 
 p=await open(mode,{game:'sliders',ssel:{'farm:1':'med'},sprog:Object.assign({},sprog,{'farm:1':{easy:true}}),slNums:true,slideNudge:false});await pack(p,'Farm Animals');
 await go(p,p.getByRole('button',{name:/^Play Medium/}),4800);await shot(p,`Slider-${M}`,300);await p.ctx.close();
 // Match Small
 p=await open(mode);await pack(p,'Farm Animals');await go(p,p.getByRole('radio',{name:'Match'}),700);await go(p,p.locator('button[aria-label^="Small"]'),700);await shot(p,`Match-${M}`,300);
 const cards=p.locator('[role=grid] > button');const n=await cards.count();const lab=[];for(let i=0;i<n;i++)lab.push(await cards.nth(i).getAttribute('aria-label'));await p.waitForTimeout(3400);
 const pos={};lab.forEach((l,i)=>{const key=l;(pos[key]=pos[key]||[]).push(i);});
 const keys=Object.keys(pos);for(const kk of keys.slice(0,3)){await cards.nth(pos[kk][0]).click();await p.waitForTimeout(150);await cards.nth(pos[kk][1]).click();await p.waitForTimeout(500);}
 await shot(p,`Match-Play-${M}`,700);for(const kk of keys.slice(3)){await cards.nth(pos[kk][0]).click();await p.waitForTimeout(150);await cards.nth(pos[kk][1]).click();await p.waitForTimeout(500);}
 await shot(p,`Match-Finish-${M}`,1400);await p.ctx.close();
 for(const z of ['Medium','Big']){p=await open(mode);await pack(p,'Farm Animals');await go(p,p.getByRole('radio',{name:'Match'}),700);await go(p,p.locator(`button[aria-label^="${z}"]`),900);await shot(p,`Match-${z}-${M}`,300);await p.ctx.close();}
 if(M==='D')continue;
 // light only: start-over confirm, gate, PIN, every Settings section, Add a Puzzle sheet, About
 p=await open(mode,{},true);await pack(p,'Farm Animals');await go(p,p.getByRole('button',{name:/^Play Easy/}),1500);await devClick(p,'+1 piece',3);
 await hold(p,p.locator('button[aria-label="Back"]'),3400);await shot(p,'Confirm-StartOver-L');await p.ctx.close();
 p=await open(mode);await home(p);await go(p,p.getByRole('button',{name:/^My Puzzles/}),900);await shot(p,'Pack-Mine-L');
 await go(p,p.getByRole('button',{name:/Add a Puzzle/}),600);await shot(p,'Gate-L');await p.ctx.close();
 p=await open(mode);await home(p);await hold(p,p.locator('button[aria-label="Grown-Up Settings, hold"]'),2400);
 await p.getByRole('button',{name:'1',exact:true}).first().click();await p.waitForTimeout(90);await p.getByRole('button',{name:'2',exact:true}).first().click();await shot(p,'Pin-L');await p.ctx.close();
 p=await open(mode,{ex:{},prog:Object.assign({},prog,{'dogs:2':undefined})});await settings(p);
 for(const s of ['Jigsaw','Sliders','Sound','Appearance','Packs','My Puzzles','Grown-Up Lock','Backup']){await go(p,p.locator('[aria-label="Settings sections"]').getByText(s,{exact:true}),600);await shot(p,'Settings-'+s.replace(/\W+/g,'')+'-L',200);}
 await go(p,p.locator('[aria-label="Settings sections"]').getByText('My Puzzles',{exact:true}),500);await go(p,p.getByText('+ Add a Puzzle'),600);
 await p.locator('input[type=file][accept="image/*"]').first().setInputFiles(APP+'/art/golden-retriever.jpg');await p.waitForTimeout(1300);await p.locator('#mp-name').fill('Our Dog');await shot(p,'AddPuzzle-L');await p.ctx.close();
}
await b.close();})().catch(e=>{console.error(String(e).slice(0,900));process.exit(1)});
