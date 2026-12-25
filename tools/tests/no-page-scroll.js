// 0.4.6 (Ross 12-24, iPhone and iPad): the page itself must have nowhere to scroll, on any screen or size. If it has, iOS scrolls it to center the field
// being typed in and leaves it there. Chromium has no on-screen keyboard, so the scroll iOS makes is done here by hand, with the app's own resets switched off.
// Usage: node tools/tests/no-page-scroll.js [SHOTDIR] (app on :8766). Prints ok / FAIL lines; exit 1 on any FAIL.
const {chromium,devices}=require('playwright');const path=require('path');const OUT=process.argv[2];const PIC=path.join(__dirname,'../../art/beagle.jpg');
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':' -> '+JSON.stringify(x)));};
const run=(dev,vp,ua)=>async()=>{const c=await b.newContext({viewport:vp,hasTouch:true,userAgent:ua,deviceScaleFactor:OUT?2:1});const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok('no page error',false,e.message));
 const room=async n=>{const r=await p.evaluate(()=>{const d=document.scrollingElement;d.scrollLeft=999;d.scrollTop=999;document.body.scrollLeft=999;document.body.scrollTop=999;const v=document.getElementById('view');v.scrollLeft=999;v.scrollTop=999;const o=[d,document.body,v].map(e=>e.scrollLeft+','+e.scrollTop);[d,document.body,v].forEach(e=>{e.scrollLeft=0;e.scrollTop=0;});return o.concat(d.scrollWidth-innerWidth,d.scrollHeight-innerHeight).join(' ');});ok(dev+': '+n+' has nowhere to scroll',r==='0,0 0,0 0,0 0 0',r);};
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,p24:1,um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false,hold:'1 Second',mode:'dark'})));await p.reload();await p.waitForTimeout(900);
 await room('Start');await p.getByText('Tap to Play').click();await p.waitForTimeout(500);await room('Home');
 await p.locator('.pcard').first().click();await p.waitForTimeout(900);await room('the pack');await p.getByRole('button',{name:/Play/}).first().click().catch(()=>{});await p.waitForTimeout(900);await room('a puzzle');
 await p.reload();await p.waitForTimeout(900);await p.getByText('Tap to Play').click();await p.waitForTimeout(500);
 const g=await p.locator('button[aria-label^="Grown-Up Settings"]').first().boundingBox();await p.mouse.move(g.x+g.width/2,g.y+g.height/2);await p.mouse.down();await p.waitForTimeout(1300);await p.mouse.up();await p.waitForTimeout(300);await room('the PIN');for(const d of '1234')await p.getByRole('button',{name:d,exact:true}).click();await p.waitForTimeout(700);
 await p.locator('[aria-label="Settings sections"]').getByText('My Puzzles',{exact:true}).click();await p.waitForTimeout(300);await room('Settings');
 await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(400);await p.locator('input[type=file][accept="image/*"]').first().setInputFiles(PIC);await p.waitForTimeout(700);await room('Add a Puzzle');
 // the iPhone's own scroll, and nobody to undo it
 await p.evaluate(()=>{window.addEventListener('scroll',e=>e.stopImmediatePropagation(),true);window.scrollTo=()=>{};});
 const look=()=>p.evaluate(()=>{const r=document.getElementById('stage').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round).join();});const a=await look();
 await p.locator('#mp-name').tap();await p.waitForTimeout(100);await p.evaluate(()=>{const q=document.getElementById('mp-name').getBoundingClientRect(),d=document.scrollingElement;d.scrollLeft=q.left+q.width/2-innerWidth/2;d.scrollTop=41;});await room('Add a Puzzle while typing');
 await p.evaluate(()=>{const q=document.getElementById('mp-name').getBoundingClientRect(),d=document.scrollingElement;d.scrollLeft=q.left+q.width/2-innerWidth/2;d.scrollTop=41;});
 await p.keyboard.press('Enter');await p.waitForTimeout(400);await p.getByRole('button',{name:'Make & Add Another'}).click();await p.getByText('Choose a picture from Photos or Files').waitFor();await p.waitForTimeout(700);await p.getByRole('button',{name:'Done'}).click();await p.waitForTimeout(2200);
 ok(dev+': after submitting, Settings is where it was',await look()===a,[a,await look()]);const line=await p.evaluate(()=>getComputedStyle(document.querySelector('[data-kb-report]'),'::after').content);ok(dev+': the numbers line shows',/After: 0,0/.test(line),line);
 if(OUT)await p.screenshot({path:OUT+'/noscroll-'+dev.replace(/\W+/g,'-')+'.png'});await c.close();};
let b;(async()=>{b=await chromium.launch();const ph=devices['iPhone 15'].userAgent;
await Promise.all([run('iPhone Pro Max',{width:956,height:440},ph),run('iPhone small',{width:667,height:375},ph),run('iPad mini',{width:1133,height:744}),run('iPad Pro',{width:1376,height:1032})].map(f=>f().catch(e=>ok('run',false,String(e.message).slice(0,300)))));
await b.close();console.log(bad?bad+' FAIL':'all ok');process.exit(bad?1:0);})();
