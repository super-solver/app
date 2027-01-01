// Placed-piece pop-in must play on the piece just placed, not on another piece already on the board (Ross 12-16 "wrong piece flashes"). Fixed by keying board pieces. App on :8766, ?dev for the +1 piece button.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1133,height:744}});
await p.goto('http://localhost:8766/?nosw&dev');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,sl6:1,hd2:1,mu2:1,musicDef:false,screen:'home'}));});await p.reload();await p.waitForTimeout(1000);
const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(700);}
await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(700);
await p.getByRole('button',{name:/^Play Easy/}).first().click();await p.waitForTimeout(1500);
const btn=p.locator('button',{hasText:'+1 piece'}).first();
let bad=0;for(let i=0;i<10;i++){
 await p.waitForTimeout(600);const before=await p.evaluate(()=>[...document.querySelectorAll('div.cellin')].map(e=>e.style.backgroundPosition));
 await btn.click();await p.waitForTimeout(60);
 const r=await p.evaluate(()=>{const els=[...document.querySelectorAll('div.cellin')];return els.map(e=>({bp:e.style.backgroundPosition,anim:e.getAnimations().filter(a=>a.playState==='running').length}));});
 const added=r.map(x=>x.bp).filter(x=>!before.includes(x));const animating=r.filter(x=>x.anim).map(x=>x.bp);
 const okk=animating.length===1&&animating[0]===added[0];if(!okk)bad++;console.log(okk?'ok':'BAD','placed',added,'animating',animating);}
console.log(bad?'FAIL':'PASS');await b.close();process.exit(bad?1:0);})();
