// My Puzzles: add a puzzle from a picture (crop, name), see it on Home and in its pack, play it, backup carries it, delete it.
// Needs a local server on 8765 and a test picture at /tmp/mp/photo.jpg. Screens go to project files screens/mypuzzles/.
const {chromium}=require('playwright');const fs=require('fs');const SH='/mnt/project-files/super-solver/screens/mypuzzles/';fs.mkdirSync(SH,{recursive:true});
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:1,hasTouch:true,acceptDownloads:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(t,pts)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});
const openSet=async()=>{const g=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await g.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(2300);await p.mouse.up();await p.waitForTimeout(400);
 for(const d of '1234'){const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(100);}await p.waitForTimeout(600);};
await p.goto('http://localhost:8765/?nosw&dev');await p.evaluate(()=>{localStorage.clear();indexedDB.deleteDatabase('supersolver');});await p.reload();await p.waitForTimeout(900);
await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);await p.screenshot({path:SH+'1-home-empty.png'});
console.log('tile enabled when empty (ghost card, 0.2.6)',!(await p.getByRole('button',{name:/^My Puzzles/}).isDisabled()));
await openSet();await p.locator('.ss-set').getByText('My Puzzles',{exact:true}).first().click();await p.waitForTimeout(400);await p.getByText('+ Add a Puzzle').click();await p.waitForTimeout(500);
await p.screenshot({path:SH+'2-add-empty.png'});
await p.locator('input[type=file][accept="image/*"]').first().setInputFiles('/tmp/mp/photo.jpg');await p.waitForTimeout(1200);
// pinch zoom with two touches, then a one-finger drag
const fr=await p.locator('[role=dialog] div[style*="width: 600px; height: 450px"]').boundingBox();const cx=fr.x+300,cy=fr.y+225;
await touch('touchStart',[{x:cx-60,y:cy,id:1},{x:cx+60,y:cy,id:2}]);for(let k=1;k<=8;k++){await touch('touchMove',[{x:cx-60-k*12,y:cy,id:1},{x:cx+60+k*12,y:cy,id:2}]);await p.waitForTimeout(20);}await touch('touchEnd',[]);
await touch('touchStart',[{x:cx,y:cy,id:3}]);for(let k=1;k<=6;k++){await touch('touchMove',[{x:cx,y:cy-k*15,id:3}]);await p.waitForTimeout(20);}await touch('touchEnd',[]);
console.log('zoom after pinch',await p.locator('input[aria-label=Zoom]').inputValue());
const IMG=async()=>p.evaluate(()=>{const i=document.querySelector('[role=dialog] img');return i?[i.style.left,i.style.top,i.style.width].join(' '):null;});
console.log('crop before save',await IMG());await p.locator('#mp-name').fill('Test Garden');await p.screenshot({path:SH+'3-add-cropped.png'});
await p.getByRole('button',{name:'Make & Add Another'}).click();await p.getByText('Choose a picture from Photos or Files').waitFor();await p.waitForTimeout(700);await p.getByRole('button',{name:'Done'}).click();await p.waitForTimeout(300);await p.screenshot({path:SH+'4-settings-list.png'});
console.log('saved list',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('supersolver.app')).mine)));
await p.getByText('Back to Puzzles').click();await p.waitForTimeout(600);await p.screenshot({path:SH+'5-home-with-puzzle.png'});
await p.getByRole('button',{name:/^My Puzzles/}).click();await p.waitForTimeout(800);await p.screenshot({path:SH+'6-pack.png'});
await p.getByRole('button',{name:/Play Easy/}).first().click();await p.waitForTimeout(900);await p.screenshot({path:SH+'7-puzzle.png'});
await p.getByText('Solve puzzle').click();await p.waitForTimeout(2600);await p.screenshot({path:SH+'8-solved.png'});
console.log('solved text',await p.evaluate(()=>document.body.innerText.includes('Super solving')),'next',await p.evaluate(()=>document.body.innerText.match(/Back to My Puzzles|Next Puzzle/)?.[0]));
console.log('pack counter not moved (Pets still locked)',await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));return Object.keys(s.prog);}));
await p.getByRole('button',{name:'Back'}).first().click();await p.waitForTimeout(500);await p.getByRole('button',{name:'Back'}).first().click();await p.waitForTimeout(500);
await openSet();await p.locator('.ss-set').getByText('Backup',{exact:true}).first().click();await p.waitForTimeout(400);const dl=p.waitForEvent('download',{timeout:8000});await p.getByRole('button',{name:'Save Backup'}).click();
const d=await dl;await d.saveAs('/tmp/mp/bk.json');const j=JSON.parse(fs.readFileSync('/tmp/mp/bk.json'));console.log('backup pictures',Object.keys(j.audio||{}),'mine in settings',!!(j.settings.app&&j.settings.app.mine&&j.settings.app.mine.length));
await p.reload();await p.waitForTimeout(1200);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(600);console.log('after relaunch thumb css',await p.evaluate(()=>(document.getElementById('mine-art')||{}).textContent?.length>10));
await openSet();await p.locator('.ss-set').getByText('My Puzzles',{exact:true}).first().click();await p.waitForTimeout(300);await p.getByRole('button',{name:'Edit'}).click();await p.waitForTimeout(1200);await p.screenshot({path:SH+'9-edit.png'});console.log('crop on Edit',await IMG(),'zoom',await p.locator('input[aria-label=Zoom]').inputValue());
await p.getByRole('button',{name:'Cancel'}).click();await p.waitForTimeout(300);
await p.getByRole('button',{name:'Delete…'}).click();await p.waitForTimeout(300);await p.screenshot({path:SH+'10-delete-confirm.png'});
await p.getByRole('button',{name:'Yes, Delete'}).click();await p.waitForTimeout(600);
console.log('after delete',await p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')).mine.length));
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,600));process.exit(1)});
