const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const [n,vp] of [['iphone',{width:852,height:393}],['ipad',{width:1133,height:744}]]){
const ctx=await b.newContext({viewport:vp,deviceScaleFactor:2,hasTouch:true,isMobile:n==='iphone'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
const tap=async(l,ms=60)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(600);};
await p.goto('http://localhost:8765/?nosw');await p.waitForTimeout(1000);await tap(p.locator('.k-start').getByText('Play',{exact:true}));await tap(p.locator('button[aria-label="Farm Animals"]'));await tap(p.getByRole('button',{name:/Play Easy/}).first());await p.waitForTimeout(900);
const pc=await p.locator('button[aria-label="Puzzle piece"]').first().boundingBox();const sx=pc.x+pc.width/2,sy=pc.y+pc.height/2;
await touch('touchStart',sx,sy);await p.waitForTimeout(16);const out=[];
for(let k=1;k<=20;k++){const x=sx-k*12,y=sy+(k%5)*3;await touch('touchMove',x,y);await p.waitForTimeout(16);if(k%5===0){const f=await p.locator('[style*="z-index: 60"]').first().boundingBox();out.push(f?Math.round(f.x+f.width/2-x)+','+Math.round(f.y+f.height/2-y):'none');}}
if(n==='iphone')await p.screenshot({path:'/mnt/project-files/super-solver/screens/fix-iphone-dragging.png'});
await touch('touchEnd');console.log(n,'float centre minus finger (px):',out.join(' '),errs);await ctx.close();}
await b.close();})();
