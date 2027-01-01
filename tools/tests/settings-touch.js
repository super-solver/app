const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
const SH='/mnt/project-files/super-solver/screens/';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true,acceptDownloads:true});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const cdp=await ctx.newCDPSession(p);
const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tap=async(loc,ms=60)=>{const bb=await loc.boundingBox({timeout:4000});await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(450);};
const pin=async(c)=>{for(const k of c)await tap(p.getByRole('button',{name:k,exact:true}).first());await p.waitForTimeout(400);};
const gear=async()=>{await tap(p.locator('[aria-label="Grown-Up Settings, hold"]').first(),2300);};
await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1200);
await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},prog:{'farm:0':{easy:true}}})));await p.reload();await p.waitForTimeout(1000);
await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await p.waitForTimeout(500); // the pack opens in a circle (0.5.0); a press during it is not a hold
await gear();await pin('1234');console.log('settings open',await p.getByText('Appearance').count());
await tap(p.getByText('Appearance',{exact:true}).first());await tap(p.getByRole('button',{name:'Rounded'}));
await p.screenshot({path:SH+'app-settings-lettering.png'});
// footer fingerprint
await tap(p.getByText(/^Version /).first());console.log('footer',(await p.getByText(/Version/).first().innerText()));
// backup
await tap(p.getByText('Backup',{exact:true}).first());
const dl=p.waitForEvent('download',{timeout:5000}).catch(()=>null);await tap(p.getByRole('button',{name:'Save Backup'}));const d=await dl;
let path=null;if(d){path='/tmp/s4/'+d.suggestedFilename();await d.saveAs(path);}console.log('backup file',path);
console.log('saved mark',await p.getByText('Saved ✓').count());await p.screenshot({path:SH+'graykit/v0111-backup-saved.png'});
// change PIN to 2468
await tap(p.getByText('Grown-Up Lock',{exact:true}).first());await tap(p.getByRole('button',{name:/Change PIN/}));
await pin('2468');console.log('title2',await p.locator('h1').last().innerText());await pin('2468');
console.log('toast',await p.evaluate(()=>document.body.innerText.includes('PIN changed')));
await tap(p.getByText('Back to Puzzles').first());
await p.screenshot({path:'/tmp/s4/after-close.png'});
// kid screen in Rounded
await p.screenshot({path:SH+'app-pack-farm-rounded.png'});
// old pin fails, new pin works
await gear();await pin('1234');console.log('old pin rejected',await p.getByText('Try Again').count()>0);await pin('2468');console.log('new pin ok',await p.getByText('Appearance').count()>0);
// restore from the backup (PIN 1234 era, font geo? backup saved after Rounded)
if(path){p.on('dialog',d=>{console.log('UNEXPECTED dialog:',d.message().slice(0,80));d.accept();});await tap(p.getByText('Backup',{exact:true}).first());
 await p.locator('input[type=file]').setInputFiles('/tmp/s4/notes.txt');await p.waitForTimeout(600);console.log('bad file msg',await p.getByText('This file isn’t a Super Solver backup.').count());
 await p.locator('input[type=file]').setInputFiles(path);await p.waitForTimeout(800);
 console.log('ask row',await p.getByText('Restore This Backup?').count());await p.screenshot({path:SH+'graykit/v0111-backup-restore-ask.png'});
 await tap(p.getByRole('button',{name:'Yes, Restore'}));
 await p.waitForTimeout(2500);
 console.log('after restore saved',await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('supersolver.app'));return [s.font,s.pinCode,JSON.stringify(s.prog)]}));}
console.log('errs',errs);await b.close();})().catch(e=>{console.error(String(e).slice(0,700));process.exit(1)});
