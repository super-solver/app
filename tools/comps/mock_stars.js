// Star level labels as built on the dev branch (0.4.1, Ross 12-22): the same round level mark as the Home pack circles, side by side.
// Usage: node tools/comps/mock_stars.js OUTDIR (app on :8766). Writes stars-match-<mode>.png (Home card beside the three moments) and full screens.
const {chromium}=require('playwright');const OUT=process.argv[2];require('fs').mkdirSync(OUT,{recursive:true});
const L=['easy','med','hard','star','nova'];const up=n=>{const o={};L.slice(0,n).forEach(k=>o[k]=true);return o;};
const mixed={};[4,3,3,2,2,2,1,1,1,1,4,1,3].forEach((n,i)=>mixed['farm:'+i]=up(n));mixed['farm:0']=up(1);mixed['farm:1']=up(3);mixed['farm:2']=up(4);
const done={};for(let i=0;i<24;i++)done['farm:'+i]=up(i%5===1||i===0?5:4);done['farm:2']=up(4);
const BASE={lv:2,p24:1,um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false};
(async()=>{const b=await chromium.launch();
const open=async(mode,save,vp,dsf=2)=>{const ctx=await b.newContext({viewport:vp||{width:1133,height:744},deviceScaleFactor:dsf});const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),Object.assign({mode},BASE,save));await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(600);return p;};
const farm=async p=>{await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(900);};
const url=async l=>'data:image/png;base64,'+(await l.screenshot()).toString('base64');
const cards=p=>p.locator('div:has(> [role=radiogroup][aria-label=Difficulty])');
const sel={'farm:0':'med','farm:1':'star','farm:2':'star'};
await Promise.all(['light','dark'].map(async mode=>{
 let p=await open(mode,{prog:mixed,sprog:mixed,sel,ssel:sel});await p.screenshot({path:`${OUT}/built-home-${mode}.png`});const h1=await url(p.locator('.pcard').first());
 await farm(p);await p.screenshot({path:`${OUT}/built-jigsaw-${mode}.png`});const c1=await url(cards(p).nth(0)),c2=await url(cards(p).nth(1));
 await p.getByRole('radio',{name:'Sliders'}).click();await p.waitForTimeout(600);await p.screenshot({path:`${OUT}/built-sliders-${mode}.png`});await p.context().close();
 p=await open(mode,{prog:done,sel:{'farm:0':'nova','farm:1':'nova','farm:2':'nova'}});const h2=await url(p.locator('.pcard').first());await farm(p);await p.screenshot({path:`${OUT}/built-supernova-${mode}.png`});const c3=await url(cards(p).nth(2));await p.context().close();
 const d=mode==='dark',ctx=await b.newContext({viewport:{width:1700,height:545},deviceScaleFactor:1.5});p=await ctx.newPage();await p.goto('http://localhost:8766/docs/ROADMAP.md');
 const f=(t,u,w)=>`<div style="display:flex;flex-direction:column;gap:12px;align-items:center"><div style="font:600 19px Jost,Futura,sans-serif">${t}</div><img src="${u}" style="width:${w}px;display:block"></div>`;
 await p.setContent(`<body style="margin:0;background:${d?'#1A2338':'#EDEAE5'};color:${d?'#EEF1F6':'#2D2A27'}"><style>@font-face{font-family:Jost;src:url(http://localhost:8766/graykit/fonts/jost-latin-600-normal.woff2);font-weight:600}</style><div style="display:flex;gap:24px;justify-content:center;align-items:flex-start;padding:30px 20px">${f('Home pack card',h1,258)}${f('Before Superstar',c1,330)}${f('Superstar unlocked',c2,330)}${f('Supernova unlocked',c3,330)}${f('Home, Supernova open',h2,258)}</div></body>`);await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/stars-match-${mode}.png`});await ctx.close();
 p=await open(mode,{prog:mixed,sel},{width:844,height:390},3);await farm(p);await p.screenshot({path:`${OUT}/built-iphone-${mode}.png`});await p.context().close();}));
await b.close();})().catch(e=>{console.error(e);process.exit(1)});
