// Level names on the puzzle cards: iPad spells out all three; wide screens (iPhone, PC) spell out the picked one beside its star, whole and inside its button. Puzzles with four levels, and phones under 600 px wide, show stars only.
// node tools/tests/level-names.js [OUT_DIR]   Needs a local server on 8765 in the repo root. With OUT_DIR it saves pictures.
const {chromium}=require('playwright'),OUT=process.argv[2];if(OUT)require('fs').mkdirSync(OUT,{recursive:true});
const D={mini:[1133,744,0],iphone:[956,440,62],iphone390:[844,390,47],iphoneSE:[667,375,0],iphoneOld:[568,320,0],android:[915,412,40],pc:[1600,740,0]};
const all={};for(const k of ['farm','dogs','pets','sea'])for(let i=0;i<24;i++)all[k+':'+i]={easy:1};all['farm:3']={easy:1,med:1,hard:1};delete all['farm:9'];// one left, so no new pack is offered
const pick={'farm:0':'easy','farm:1':'med','farm:2':'hard'};
(async()=>{let bad=0;const b=await chromium.launch();for(const n in D){const [w,h,s]=D[n];const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:OUT?3:1});const p=await c.newPage();
if(s){const cd=await c.newCDPSession(p);await cd.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:s,right:s,bottom:21}});}
await p.addInitScript(v=>{if(!localStorage.getItem('supersolver.app'))localStorage.setItem('supersolver.app',v)},JSON.stringify({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,mu3:1,musicDef:false,sfx:false,mode:'light',prog:all,sprog:all,sel:pick,ssel:pick,allJ:true,allS:true}));
for(const font of ['geo','round','friendly'])for(const g of ['Jigsaw','Sliders']){if(font!=='geo'&&g==='Sliders')continue;
await p.goto('http://localhost:8765/?nosw');await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(900);
if(font!=='geo'){await p.evaluate(f=>{const q=[document.getElementById('stage')].map(s=>Object.values(s).find(v=>v&&v.__k));while(q.length){const n=q.shift();if(n&&n.__c&&n.__c.renderVals){n.__c.setState({font:f});break;}if(n&&n.__k)q.push(...n.__k);}},font);await p.waitForTimeout(500);}
await p.evaluate(g=>[...document.querySelectorAll('.hdr [role=radio]')].find(x=>x.textContent.trim()===g).click(),g);await p.waitForTimeout(500);
const r=await p.evaluate(()=>[...document.querySelectorAll('.k-pack [data-id]')].slice(0,4).map(c=>[...c.querySelectorAll('[role=radio]')].map(x=>{const l=x.children[1],B=x.getBoundingClientRect(),L=l&&l.getBoundingClientRect(),S=x.children[0].getBoundingClientRect();return {t:L&&L.width?l.textContent:'*',in:!L||!L.width||(S.left>=B.left+1&&L.right<=B.right-3),w:Math.round(B.width)};})));
const got=r.map(c=>c.map(x=>x.t).join(' ')).join(' | '),want=n==='mini'?'Easy Medium Hard | Easy Medium Hard | Easy Medium Hard | * * * *':n==='iphoneOld'?'* * * | * * * | * * * | * * * *':'Easy * * | * Medium * | * * Hard | * * * *',ok=got===want&&r.flat().every(x=>x.in);
if(!ok)bad++;console.log(ok?'ok  ':'FAIL',n,font,g,got,'narrowest '+Math.min(...r.flat().map(x=>x.w))+' px',r.flat().every(x=>x.in)?'':'does not fit');if(OUT&&font==='geo')await p.screenshot({path:`${OUT}/${n}-${g}.png`});}
await c.close();}await b.close();console.log(bad?'BAD':'all ok');process.exit(bad?1:0)})().catch(e=>{console.log('FAIL',String(e).slice(0,400));process.exit(1)});
