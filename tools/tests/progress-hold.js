// 0.4.4: Home cards: a tap anywhere opens the pack, a 2 s hold anywhere opens the progress table, the lift after a hold opens nothing behind it.
// Usage: node tools/tests/progress-hold.js [SHOTDIR] (app on :8766). Prints ok / FAIL lines; exit 1 on any FAIL.
const {chromium}=require('playwright');const OUT=process.argv[2];if(OUT)require('fs').mkdirSync(OUT,{recursive:true});
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':' -> '+JSON.stringify(x)));};
const SAVE={lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false,mode:'light',prog:{'farm:0':{easy:true,med:true},'farm:1':{easy:true}}};
(async()=>{const b=await chromium.launch();
const open=async touch=>{const ctx=await b.newContext({viewport:{width:1133,height:744},hasTouch:touch});const p=await ctx.newPage();p.on('pageerror',e=>ok('no page error',false,e.message));
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),SAVE);await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(600);return p;};
const where=p=>p.evaluate(()=>document.querySelector('.ptable')?'table':document.querySelector('.pcard')?'home':document.querySelector('[aria-label="Puzzle kind"]')?'pack':'other');
const back=async p=>{if(await where(p)==='table')await p.locator('.ptable .gk-close').click();else await p.locator('button[aria-label="Back"]').click();await p.waitForTimeout(700);};
const mid=async l=>{const q=await l.boundingBox();return [q.x+q.width/2,q.y+q.height/2];};
await Promise.all([async()=>{ // finger
 const p=await open(true),cdp=await p.context().newCDPSession(p);const t=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]});
 for(const [on,sel] of [['circles','.pdots'],['picture','.pcard [role=img][aria-hidden]']]){const [x,y]=await mid(p.locator(sel).first());const press=async(ms,dx=0)=>{await t('touchStart',x,y);await p.waitForTimeout(ms);if(dx)await t('touchMove',x+dx,y);await t('touchEnd');await p.waitForTimeout(900);};
 await press(60);ok(on+', finger: tap opens the pack and stays there',await where(p)==='pack',await where(p));await back(p);
 await press(1500);ok(on+', finger: let go at 1.5 s opens the pack',await where(p)==='pack',await where(p));await p.waitForTimeout(900);ok(on+', finger: no table later',await where(p)==='pack',await where(p));await back(p);
 await t('touchStart',x,y);await p.waitForTimeout(1700);ok(on+', finger: no table before 2 s',await where(p)==='home',await where(p));await p.waitForTimeout(600);ok(on+', finger: table opens while still holding',await where(p)==='table',await where(p));if(OUT)await p.screenshot({path:OUT+'/table.png'});
 await t('touchEnd');await p.waitForTimeout(900);ok(on+', finger: letting go keeps the table, no pack behind',await where(p)==='table',await where(p));await back(p);ok(on+', finger: closing the table shows Home',await where(p)==='home',await where(p));
 await press(60);ok(on+', finger: a tap after a hold opens the pack',await where(p)==='pack',await where(p));await back(p);
 await press(200,200);ok(on+', finger: sliding off opens nothing',await where(p)==='home',await where(p));
 await t('touchStart',x,y);await p.waitForTimeout(300);await t('touchCancel');await p.waitForTimeout(2100);ok(on+', finger: a canceled touch opens nothing',await where(p)==='home',await where(p));
 }
 const [lx,ly]=await mid(p.locator('.pcard').nth(3));ok('locked card has no circles',await p.locator('.pcard').nth(3).locator('.pdots').count()===0);await t('touchStart',lx,ly);await p.waitForTimeout(2300);await t('touchEnd');await p.waitForTimeout(500);ok('locked card: tap or hold does nothing',await where(p)==='home',await where(p));
 await p.context().close();},
async()=>{ // mouse and keyboard
 const p=await open(false);const d=p.locator('.pcopen').first();await d.click();await p.waitForTimeout(900);ok('mouse: click opens the pack',await where(p)==='pack',await where(p));await back(p);
 await p.mouse.move(...await mid(d));await p.mouse.down();await p.waitForTimeout(2200);await p.mouse.up();await p.waitForTimeout(700);ok('mouse: hold opens the table and it stays',await where(p)==='table',await where(p));await p.mouse.click(20,400);await p.waitForTimeout(400);ok('mouse: a tap outside closes the table',await where(p)==='home',await where(p));
 await d.focus();await p.keyboard.press('Enter');await p.waitForTimeout(900);ok('keyboard: Enter opens the pack',await where(p)==='pack',await where(p));await p.context().close();},
async()=>{ // locked pack: 5 s hold, PIN, unlock for the tab on screen
 const p=await open(true),cdp=await p.context().newCDPSession(p);const t=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y}]});const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')));
 const card=n=>p.locator('button[aria-label="'+n+', locked"]'),pad=()=>p.getByText('Enter Your PIN').count();const press=async(n,ms)=>{const [x,y]=await mid(card(n));await t('touchStart',x,y);await p.waitForTimeout(ms);await t('touchEnd');await p.waitForTimeout(600);};const pin=async c=>{for(const d of c)await p.getByRole('button',{name:d,exact:true}).first().click();await p.waitForTimeout(700);};
 await press('Sea Creatures',60);ok('locked: a tap does nothing',await where(p)==='home'&&!await pad());await press('Sea Creatures',4300);ok('locked: let go at 4.3 s does nothing',await where(p)==='home'&&!await pad());
 await press('Sea Creatures',5300);ok('locked: 5 s hold asks for the PIN, which stays after letting go',await pad()===1);await pin('9999');let s=await saved();ok('locked: wrong PIN unlocks nothing',!(s.extraJ||{}).sea);await pin('1234');s=await saved();
 ok('locked: right PIN opens the pack for Jigsaw only',s.extraJ.sea===1&&!(s.extraS||{}).sea&&!s.extraJ.dogs&&await card('Sea Creatures').count()===0&&await where(p)==='home',[s.extraJ,s.extraS]);ok('locked: Settings stay shut',await p.locator('.ss-set nav').count()===0);
 await p.getByRole('radio',{name:'Sliders'}).click();await p.waitForTimeout(500);await press('Dogs',5300);await pin('1234');s=await saved();ok('locked: on the Sliders tab it opens Sliders only',s.extraS.dogs===1&&!s.extraJ.dogs,[s.extraJ,s.extraS]);await p.locator('button[aria-label="Dogs"]').tap();await p.waitForTimeout(900);ok('locked: then a tap opens the pack',await where(p)==='pack',await where(p));await p.context().close();}].map(f=>f()));
await b.close();console.log(bad?bad+' failed':'all ok');process.exit(bad?1:0);})();
