// 0.3.11 (Ross 12-16): Settings › Grown-Up Lock must always show the hold time in use. A save with no hold time
// (left empty by the 0.3.8 move to 2 s) shows and uses 2 Seconds; saved 1/3 s stay as chosen. App on :8766.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0;
for(const [h,hd,want] of [[null,0,'2 Seconds'],[null,1,'2 Seconds'],['1 Second',1,'1 Second'],['1 Second',0,'2 Seconds'],['3 Seconds',1,'3 Seconds'],['Short',1,'2 Seconds']]){
  const p=await b.newPage({viewport:{width:1133,height:744}});await p.goto('http://localhost:8766/?nosw');
  const s={lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},sl5:1,sl6:1,mu2:1,um1:1,setOpen:true};if(h)s.hold=h;if(hd)s.hd2=1;
  await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),s);await p.reload();await p.waitForTimeout(1200);
  await p.getByRole('button',{name:'Grown-Up Lock'}).click();await p.waitForTimeout(300);
  const on=await p.evaluate(()=>[...document.querySelectorAll('button[aria-pressed="true"]')].map(b=>b.textContent).filter(t=>/Second/.test(t)));
  const ok=on.length===1&&on[0]===want;if(!ok)bad++;console.log(ok?'PASS':'FAIL',JSON.stringify(h),'hd2',hd,'->',on.join(','));await p.close();}
await b.close();console.log(bad?'FAILED':'ALL PASS');process.exit(bad?1:0);})();
