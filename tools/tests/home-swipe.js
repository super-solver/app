// Home with more than 4 packs (canvas P37): the row swipes, the 5th pack peeks in, arrow button, holds and taps. With 4 packs Home stays as it was.
// The 5th pack is made up here, on the fly. Usage: node tools/tests/home-swipe.js [SHOTDIR] (app on :8766)
const {chromium}=require('playwright');const OUT=process.argv[2];if(OUT)require('fs').mkdirSync(OUT,{recursive:true});
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':' -> '+JSON.stringify(x)));};
const PK='{"k":"new","name":"New Pack","at":96,"items":'+JSON.stringify([...Array(12)].map((_,i)=>'Picture '+(i+1)))+',"tints":'+JSON.stringify(Array(12).fill('#BFEDE6'))+'}';
const SAVE={lv:2,p24:1,um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false,mode:'light',prog:{'farm:0':{easy:true,med:true},'farm:1':{easy:true}},extraJ:{dogs:1,pets:1,sea:1,new:1}};
(async()=>{const b=await chromium.launch();
const open=async(five,size,more={},calm)=>{const ctx=await b.newContext({viewport:size,hasTouch:true,reducedMotion:calm?'reduce':'no-preference'});const p=await ctx.newPage();p.on('pageerror',e=>ok('no page error',false,e.message));
 if(five)await p.route('**/js/packs.js*',async r=>{const a=await r.fetch();const t=(await a.text()).replace('];\nexport const FACEPT',','+PK+'];\nexport const FACEPT');await r.fulfill({response:a,body:t});});
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),Object.assign({},SAVE,more));await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(600);
 const cdp=await ctx.newCDPSession(p);p.t=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]});
 p.swipe=async(x,y,dx)=>{await p.t('touchStart',x,y);for(let i=1;i<=10;i++){await p.t('touchMove',x+dx*i/10,y);await p.waitForTimeout(16);}await p.t('touchEnd');await p.waitForTimeout(900);};return p;};
const where=p=>p.evaluate(()=>document.querySelector('.ptable')?'table':document.querySelector('.pcard')?'home':document.querySelector('[aria-label="Puzzle kind"]')?'pack':'other');
const st=p=>p.evaluate(()=>{const r=document.querySelector('.hstrip'),B=r.getBoundingClientRect();return {l:Math.round(r.scrollLeft),max:r.scrollWidth-r.clientWidth,prev:!!document.querySelector('.hprev'),next:!!document.querySelector('.hnext'),x:[...r.children].map(c=>{const q=c.getBoundingClientRect();return [Math.round(q.left),Math.round(q.right)];}),in:[...r.children].filter(c=>{const q=c.getBoundingClientRect();return q.left>=-1&&q.right<=innerWidth+1;}).map(c=>c.dataset.k)};});
const mid=async l=>{const q=await l.boundingBox();return [q.x+q.width/2,q.y+q.height/2];};const back=async p=>{await p.locator('button[aria-label="Back"]').click();await p.waitForTimeout(800);};
await Promise.all([async()=>{
 const p=await open(false,{width:1133,height:744});const s=await st(p);ok('4 packs: no scrolling, no arrows',s.max<=0&&!s.prev&&!s.next,s);ok('4 packs: cards where they were',s.x[0][0]===24&&s.x[3][1]===1109&&s.x[0][1]===282,s.x);
 ok('4 packs: 24 circles',await p.locator('.pcard').first().locator('.pdots > *').count()===24||await p.locator('.pcard').first().locator('.pdots > *').count()===25);await p.context().close();},
...[['iPad',{width:1133,height:744}],['iPhone',{width:956,height:440}],['PC',{width:1280,height:720}]].map(([n,size])=>async()=>{
 const p=await open(true,size);let s=await st(p);ok(n+': starts at Farm, 4 packs whole',s.l===0&&s.in.join()==='farm,dogs,pets,sea',s);const peek=size.width-s.x[4][0];ok(n+': the 5th pack peeks in',peek>=40&&peek<s.x[4][1]-s.x[4][0],peek);ok(n+': only the forward arrow',!s.prev&&s.next);
 if(OUT)await p.screenshot({path:OUT+'/'+n+'-1.png'});
 const [x,y]=await mid(p.locator('.pcard').nth(2));await p.swipe(x,y,-260);s=await st(p);ok(n+': a swipe slides the row',s.in.includes('new')&&s.l>=s.max-8,s);ok(n+': the swipe opened nothing',await where(p)==='home');ok(n+': only the back arrow at the end',s.prev&&!s.next);if(OUT)await p.screenshot({path:OUT+'/'+n+'-2.png'});
 await p.locator('.hprev').click();await p.waitForTimeout(900);s=await st(p);ok(n+': back arrow goes to the start',s.l<=1,s.l);await p.locator('.hnext').click();await p.waitForTimeout(900);s=await st(p);ok(n+': arrow goes to the 5th pack',s.in.includes('new'),s);
 await p.locator('.pcopen[aria-label="New Pack"]').tap();await p.waitForTimeout(900);ok(n+': a tap opens the 5th pack',await where(p)==='pack'&&await p.getByText('New Pack').count()>0,await where(p));await back(p);s=await st(p);ok(n+': Home comes back where it was',s.in.includes('new'),s);
 let [a,c]=await mid(p.locator('.pcard').nth(3));await p.t('touchStart',a,c);await p.waitForTimeout(2300);await p.t('touchEnd');await p.waitForTimeout(500);ok(n+': a still hold opens the progress table',await where(p)==='table',await where(p));await p.locator('.ptable .gk-close').click();await p.waitForTimeout(700);
 await p.t('touchStart',a,c);await p.waitForTimeout(100);for(let i=1;i<=6;i++)await p.t('touchMove',a+i*12,c);await p.waitForTimeout(2400);ok(n+': a slide that rests opens no table',await where(p)==='home',await where(p));await p.t('touchEnd');await p.waitForTimeout(900);ok(n+': and no pack',await where(p)==='home');
 const q=await p.evaluate(()=>getComputedStyle(document.querySelector('.pcopen')).touchAction);ok(n+': cards let the row swipe',q==='pan-x',q);await p.context().close();}),
async()=>{const p=await open(true,{width:1133,height:744},{extraJ:{new:1},newPack:'new'},true);const s=await st(p);ok('a pack that just opened is in view',s.in.includes('new'),s);
 await p.keyboard.press('Shift+Tab');await p.locator('.pcopen[aria-label="Farm Animals"]').focus();await p.waitForTimeout(500);ok('keyboard: focus brings a pack in view',(await st(p)).in.includes('farm'));await p.context().close();}].map(f=>f()));
await b.close();console.log(bad?bad+' failed':'all ok');process.exit(bad?1:0);})();
