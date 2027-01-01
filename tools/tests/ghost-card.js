// My Puzzles ghost "+" card (0.2.6): Home tile opens an empty My Puzzles ribbon with only the ghost card; tapping it asks Grown-Ups Only (hold the lock, 0.2.51) then the PIN,
// then opens the Add a Puzzle sheet over the ribbon; the new puzzle appears before the ghost card. Wrong PIN and Cancel keep you on the ribbon.
// Needs a local server on 8765 and /tmp/mp/photo.jpg. Screens go to project files screens/v026/.
const {chromium}=require('playwright');const fs=require('fs');const SH='/mnt/project-files/super-solver/screens/v026/';fs.mkdirSync(SH,{recursive:true});
(async()=>{const b=await chromium.launch();const errs=[];
for(const dark of [false,true]){const t=dark?'dark':'light';
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const hold=async()=>{const lk=p.getByRole('button',{name:'Hold to unlock'});const lb=await lk.boundingBox();await p.mouse.move(lb.x+66,lb.y+66);await p.mouse.down();await p.waitForTimeout(2300);await p.mouse.up();await p.waitForTimeout(400);};
const key=async(d)=>{const k=p.getByRole('button',{name:d,exact:true});const kb=await k.boundingBox();await p.mouse.move(kb.x+10,kb.y+10);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(100);};
await p.goto('http://localhost:8765/?nosw');await p.evaluate(()=>{localStorage.clear();indexedDB.deleteDatabase('supersolver');});
await p.evaluate(d=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},mode:d?'dark':'light'})),dark);await p.reload();await p.waitForTimeout(1000);
await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(500);
console.log(t,'tile enabled when empty',!(await p.getByRole('button',{name:/^My Puzzles/}).isDisabled()));
await p.getByRole('button',{name:/^My Puzzles/}).click();await p.waitForTimeout(900);await p.screenshot({path:SH+`ghost-empty-${t}.png`});
const g=p.getByRole('button',{name:/Add a Puzzle, for grown-ups/});console.log(t,'ghost shown',await g.count());
await g.click();await p.waitForTimeout(400);await hold();for(const d of '9999')await key(d);await p.waitForTimeout(500);console.log(t,'wrong PIN keeps pad',await p.getByText('Try Again').count());
await p.getByText('Cancel',{exact:true}).click();await p.waitForTimeout(400);console.log(t,'cancel closes pad',await p.getByText('Enter Your PIN').count()===0);
await g.click();await p.waitForTimeout(400);await hold();await p.screenshot({path:SH+`ghost-pin-${t}.png`});for(const d of '1234')await key(d);await p.waitForTimeout(700);
console.log(t,'sheet opened, settings closed',await p.getByText('Choose a Picture').count()>0,await p.locator('.ss-set nav').count()===0);
await p.locator('input[type=file][accept="image/*"]').first().setInputFiles('/tmp/mp/photo.jpg');await p.waitForTimeout(1200);await p.locator('#mp-name').fill('Our Garden');
await p.screenshot({path:SH+`ghost-sheet-${t}.png`});
await p.getByRole('button',{name:'Make & Add Another'}).click();await p.getByText('Choose a picture from Photos or Files').waitFor();await p.waitForTimeout(700);await p.getByRole('button',{name:'Done'}).click();await p.waitForTimeout(300);
const card=p.locator('[role=img][aria-label="Our Garden puzzle"]').locator('..');const cb=await card.boundingBox();const gb=await g.boundingBox();
console.log(t,'card h',Math.round(cb.height),'ghost h',Math.round(gb.height),'ghost after card',gb.x>cb.x);
await p.screenshot({path:SH+`ghost-ribbon-${t}.png`});
// gear hold still opens Settings (no leftover add route)
const gear=p.getByRole('button',{name:/Grown-Up/}).first();const bb=await gear.boundingBox();await p.mouse.move(bb.x+20,bb.y+20);await p.mouse.down();await p.waitForTimeout(2300);await p.mouse.up();await p.waitForTimeout(500);
for(const d of '1234')await key(d);await p.waitForTimeout(600);console.log(t,'gear PIN opens Settings',await p.locator('.ss-set nav').count()>0);
await ctx.close();}
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1)});
