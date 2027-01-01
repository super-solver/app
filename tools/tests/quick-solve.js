// 0.3.11 (Ross 12-16): Quick Solve (hold the puzzle name 5 s + PIN = level solved, jigsaw and slider; Settings switch),
// Back 3 s hold asks "Start This Puzzle Over?" first, In Progress chip goes to the right corner under a Superstar medal.
// App on :8766 (?dev for +1 piece). Screens to argv[2] if given.
const {chromium}=require('playwright');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'PASS':'FAIL',m);};
const page=async(extra,mode)=>{const p=await b.newPage({viewport:{width:1133,height:744}});await p.goto('http://localhost:8766/?nosw&dev');
 await p.evaluate(s=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify(s));},Object.assign({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,sl6:1,hd2:1,mu2:1,um1:1,musicDef:false,mode:mode||'light',screen:'home'},extra));
 await p.reload();await p.waitForTimeout(1000);const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(700);}
 await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(700);return p;};
const hold=async(p,loc,ms)=>{const bb=await loc.boundingBox();await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up();await p.waitForTimeout(400);};
const pin=async p=>{for(const d of '1234'){await p.getByRole('button',{name:d,exact:true}).click();await p.waitForTimeout(80);}await p.waitForTimeout(900);};
const one=async p=>{await p.getByRole('button',{name:'Solve This Level'}).click();await p.waitForTimeout(400);};
const shot=async(p,n)=>{if(OUT)await p.screenshot({path:OUT+'/'+n+'.png'});};
// jigsaw quick solve
let p=await page({});await p.getByRole('button',{name:/^Play Easy/}).first().click();await p.waitForTimeout(1500);
const h1=p.locator('.hdr h1').first();await hold(p,h1,2000);ok(!(await p.getByRole('button',{name:'1',exact:true}).count()),'short hold does nothing');
await hold(p,h1,5300);ok(await p.getByRole('button',{name:'1',exact:true}).count()>0,'5 s hold on name opens PIN');await shot(p,'qs-1-pin');
await pin(p);await one(p);await p.waitForTimeout(1500);const prog=await p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')).prog);
ok(prog&&prog['farm:0']&&prog['farm:0'].easy,'PIN solves Cow Easy');await shot(p,'qs-2-solved');await p.close();
// slider quick solve
p=await page({game:'sliders'});await p.getByRole('button',{name:/^Play Easy/}).first().click();await p.waitForTimeout(4500);
await hold(p,p.locator('.hdr h1').first(),5300);await pin(p);await one(p);await p.waitForTimeout(2500);
const sp=await p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')).sprog);ok(sp&&sp['farm:0']&&sp['farm:0'].easy,'slider Quick Solve solves Cow Easy slider');await p.close();
// switch off
p=await page({quickSolve:false});await p.getByRole('button',{name:/^Play Easy/}).first().click();await p.waitForTimeout(1500);
await hold(p,p.locator('.hdr h1').first(),5300);ok(!(await p.getByRole('button',{name:'1',exact:true}).count()),'Quick Solve off: hold does nothing');await p.close();
// Back hold confirm
p=await page({});await p.getByRole('button',{name:/^Play Easy/}).first().click();await p.waitForTimeout(1500);
for(let i=0;i<3;i++){await p.locator('button',{hasText:'+1 piece'}).first().click();await p.waitForTimeout(250);}
const placed=async()=>p.evaluate(()=>Object.keys((JSON.parse(localStorage.getItem('supersolver.app')).placed||{})['farm:0|easy']||{}).length);
const back=p.locator('button[aria-label="Back"]').first();await hold(p,back,3300);
ok(await p.getByRole('alertdialog').count()===1,'Back hold asks first');await shot(p,'confirm-back');
await p.getByRole('button',{name:'Cancel'}).click();await p.waitForTimeout(400);ok(await placed()===3&&await p.locator('.hdr h1').count()>0,'Cancel keeps the 3 pieces and the puzzle');
await hold(p,back,3300);await p.getByRole('button',{name:'Yes, Start Over'}).click();await p.waitForTimeout(500);ok(await placed()===0,'Yes, Start Over clears the pieces');await p.close();
// In Progress chip with Superstar medal
for(const m of ['light','dark']){p=await page({prog:{'farm:0':{easy:true,med:true,hard:true,star:true},'farm:1':{easy:true}},placed:{'farm:0|easy':{r0c0:1,r1c1:1},'farm:1|med':{r0c0:1}},sel:{'farm:0':'easy','farm:1':'med'}},m);await p.waitForTimeout(500);
 const side=await p.evaluate(()=>{const c=[...document.querySelectorAll('span')].filter(s=>s.textContent.trim()==='In progress');return c.map(s=>s.style.right?'right':'left');});
 ok(side.join()==='right,left','chip right on medal card, left otherwise ('+m+'): '+side.join());await shot(p,'chip-'+m);await p.close();}
await b.close();console.log(bad?'FAILED':'ALL PASS');process.exit(bad?1:0);})();
