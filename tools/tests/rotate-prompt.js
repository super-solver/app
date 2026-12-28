// Rotate prompt wording per device (Graykit 0.1.8 rule). App on :8765.
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const devs=[['ipad','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',{width:744,height:1133},true],
['android','Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36',{width:412,height:915},true],
['iphone','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',{width:393,height:852},true]];
for(const [n,ua,vp,touch] of devs){const ctx=await b.newContext({userAgent:ua,viewport:vp,hasTouch:touch,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();await p.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));
await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1200);{const t=await p.evaluate(()=>{const h=document.querySelector('#rotate h1');return [h.innerText,document.querySelector('#rotate p').innerText,h.scrollWidth<=innerWidth-20]});
const ok=await p.locator('#rotate').isVisible()&&t[2]&&t[0]==='Rotate Your '+{ipad:'iPad',iphone:'iPhone',android:'Device'}[n]&&t[1]==='Super Solver only works in landscape orientation.';if(!ok)process.exitCode=1;console.log(ok?'ok':'FAIL',n,...t);}
await p.screenshot({path:`/mnt/project-files/super-solver/screens/rotate-${n}.png`});await ctx.close();}
await b.close();})();
