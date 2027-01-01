// 0.4.5 (Ross 12-23, on his iPad: the layout moved for the keyboard but stayed wrong after it closed). Every way of closing the keyboard on Add a Puzzle
// must put the screens back exactly, also when iPadOS behaves badly: it can keep the smaller visualViewport.height, leave the page scrolled or shifted,
// close the keyboard without a blur (its hide key), and drop the focusout when the window closes. Chromium has no on-screen keyboard: all of this is simulated.
// Usage: node tools/tests/keyboard-close.js (app on :8766). Prints ok / FAIL lines; exit 1 on any FAIL.
const {chromium}=require('playwright');const path=require('path');const PIC=path.join(__dirname,'../../art/beagle.jpg');
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n+(c||x===undefined?'':' -> '+JSON.stringify(x)));};
const VP={'iPad mini':[{width:1133,height:744},400],iPhone:[{width:844,height:390},225]};
(async()=>{const b=await chromium.launch();
const open=async vp=>{const ctx=await b.newContext({viewport:vp,hasTouch:true});const p=await ctx.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok('no page error',false,e.message));
 await p.addInitScript(()=>{const v=new EventTarget();v.height=innerHeight;v.width=innerWidth;v.offsetTop=0;v.offsetLeft=0;v.scale=1;Object.defineProperty(window,'visualViewport',{value:v,configurable:true});
  window.kb=(h,pan)=>{v.height=innerHeight-h;v.offsetTop=pan||0;v.dispatchEvent(new Event('resize'));};
  window.addEventListener('focusout',e=>{if(window.noBlur)e.stopImmediatePropagation();},true);});   // Safari: no focusout for a field that is removed
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,sfx:false,hold:'1 Second',mode:'light'})));await p.reload();await p.waitForTimeout(900);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);
 const g=await p.locator('button[aria-label^="Grown-Up Settings"]').first().boundingBox();await p.mouse.move(g.x+g.width/2,g.y+g.height/2);await p.mouse.down();await p.waitForTimeout(1300);await p.mouse.up();await p.waitForTimeout(300);for(const d of '1234')await p.getByRole('button',{name:d,exact:true}).click();await p.waitForTimeout(700);
 await p.locator('[aria-label="Settings sections"]').getByText('My Puzzles',{exact:true}).click();await p.waitForTimeout(300);return p;};
const sheet=async p=>{await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(500);await p.locator('input[type=file][accept="image/*"]').first().setInputFiles(PIC);await p.waitForTimeout(700);};
// what is on screen: the stage, the page scroll, and the window's place if it is open
const look=p=>p.evaluate(()=>{const r=e=>{if(!e)return null;const q=e.getBoundingClientRect();return [q.left,q.top,q.right,q.bottom].map(Math.round).join();};return {stage:r(document.getElementById('stage')),sheet:r(document.querySelector('.mpsheet')),scroll:[scrollX,scrollY,document.body.scrollTop].join(),kb:document.documentElement.classList.contains('kb')};});
const same=(a,c)=>JSON.stringify(a)===JSON.stringify(c);
const type=async(p,kb)=>{await p.locator('#mp-name').tap();await p.waitForTimeout(80);await p.evaluate(h=>kb(h),kb);await p.waitForTimeout(400);};
// how the keyboard leaves: normal, or one of the ways iPadOS gets it wrong
const LEAVE={'closes normally':()=>kb(0),'height stays 24 px short':()=>kb(24),'height never comes back':()=>{},'page stays shifted':()=>kb(0,60),'page stays scrolled':()=>{kb(0);scrollTo(0,90);}};
const run=(dev,how)=>async()=>{const [vp,kb]=VP[dev],p=await open(vp),leave=()=>p.evaluate(LEAVE[how]);const t=dev+', '+how+': ';await sheet(p);const a=await look(p);
 const back=async(n,want)=>{await p.waitForTimeout(1900);const c=await look(p);ok(t+n,same(want||a,c),[want||a,c]);};
 await type(p,kb);const m=await look(p);ok(t+'the window moves up, the stage stays',m.kb&&m.stage===a.stage&&m.sheet!==a.sheet,m);
 await p.keyboard.press('Enter');await p.waitForTimeout(60);await leave();await back('the return key');
 await type(p,kb);await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(60);await leave();await back('the checkmark above the keyboard');
 if(how!=='height never comes back'){await type(p,kb);await leave();await back('the hide key, field still in use');await p.evaluate(h=>kb(h),kb);await p.waitForTimeout(400);ok(t+'it comes up again for the same field',(await look(p)).kb);await p.evaluate(()=>document.activeElement.blur());await leave();await p.waitForTimeout(400);}
 await type(p,kb);ok(t+'opening it again moves the same way',same(await look(p),m),[m,await look(p)]);
 await p.touchscreen.tap(vp.width*.3,vp.height*.2);await p.waitForTimeout(60);ok(t+'a tap outside leaves the field',await p.evaluate(()=>document.activeElement.id!=='mp-name'));await leave();await back('a tap outside');
 // Settings behind it is what must be right once the window is closed
 const closed={stage:a.stage,sheet:null,scroll:'0,0,0',kb:false};
 await type(p,kb);await p.evaluate(()=>{window.noBlur=true;});await p.locator('.mpsheet button[aria-label="Close"]').evaluate(e=>e.click());await leave();await back('closing the window while typing, no blur event',closed);await p.evaluate(()=>{window.noBlur=false;});
 await sheet(p);await p.waitForTimeout(300);{const c=await look(p);ok(t+'the window opens again in the right place',same(a,c),[a,c]);}
 await type(p,kb);await p.getByRole('button',{name:'Make & Add Another'}).tap();await p.waitForTimeout(60);await leave();await p.getByText('Choose a picture from Photos or Files').waitFor();await p.waitForTimeout(1900);{const c=await look(p);ok(t+'Make & Add Another',c.stage===a.stage&&c.scroll==='0,0,0'&&!c.kb&&Math.abs(c.sheet.split(',')[1]-a.sheet.split(',')[1])<8,[a,c]);}
 await p.locator('input[type=file][accept="image/*"]').first().setInputFiles(PIC);await p.waitForTimeout(600);
 await type(p,kb);await p.getByRole('button',{name:'Make & Go Home'}).tap();await p.waitForTimeout(60);await leave();await p.locator('.mpsheet').waitFor({state:'detached'});await back('Make & Go Home',closed);
 await p.context().close();};
const jobs=[];for(const dev of Object.keys(VP))for(const how of Object.keys(LEAVE))jobs.push(run(dev,how));
// a turned device gets a new size, also after a height that never came back
jobs.push(async()=>{const p=await open({width:1133,height:744});await sheet(p);await type(p,400);await p.keyboard.press('Enter');await p.waitForTimeout(1900);await p.setViewportSize({width:1180,height:820});await p.evaluate(()=>{visualViewport.width=innerWidth;kb(0);});await p.waitForTimeout(500);const c=await look(p);ok('a new screen size is still followed',Math.abs(c.stage.split(',')[2]-c.stage.split(',')[0]-1180)<2,c);await p.context().close();});
await Promise.all([0,1,2,3].map(async()=>{while(jobs.length)await jobs.shift()().catch(e=>ok('run',false,String(e.message).slice(0,300)));}));
await b.close();console.log(bad?bad+' FAIL':'all ok');process.exit(bad?1:0);})();
