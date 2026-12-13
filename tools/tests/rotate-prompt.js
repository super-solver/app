const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const devs=[['ipad','Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',{width:744,height:1133},true],
['android','Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Mobile Safari/537.36',{width:412,height:915},true],
['iphone','Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',{width:393,height:852},true]];
for(const [n,ua,vp,touch] of devs){const ctx=await b.newContext({userAgent:ua,viewport:vp,hasTouch:touch,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();await p.addInitScript(()=>Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5}));
await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1200);console.log(n,await p.locator('#rotate h1').innerText(),await p.locator('#rotate').isVisible());
await p.screenshot({path:`/mnt/project-files/super-solver/screens/rotate-${n}.png`});await ctx.close();}
await b.close();})();
