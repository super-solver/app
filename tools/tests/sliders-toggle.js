// Pack screen Jigsaw/Sliders toggle: Sliders shows the coming-soon card; choice is remembered.
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const SH='/mnt/project-files/super-solver/screens/';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
for(const [tag,vw,vh,mode] of [['ipad',1133,744,'light'],['ipad-dark',1133,744,'dark'],['iphone',852,393,'light']]){
const ctx=await b.newContext({viewport:{width:vw,height:vh},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l)=>{const bb=await l.boundingBox();await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(60);await touch('touchEnd');await p.waitForTimeout(700);};
await p.goto('http://localhost:8765/?nosw');await p.evaluate(m=>localStorage.setItem('supersolver.app',JSON.stringify({mode:m,prog:{'farm:0':{easy:true}}})),mode);await p.reload();await p.waitForTimeout(1200);
await tap(p.getByText('Tap to Play'));await tap(p.getByText('Farm Animals').first());
await p.screenshot({path:`${SH}sliders-jigsaw-${tag}.png`});
await tap(p.getByRole('radio',{name:/Sliders/}));await p.waitForTimeout(500);await p.screenshot({path:`${SH}sliders-soon-${tag}.png`});
console.log(tag,'soon shown',await p.getByText('Sliders are on the way!').count(),'saved',await p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')).game));
await tap(p.getByRole('radio',{name:/Jigsaw/}));console.log(tag,'back to jigsaw cards',await p.locator('[role=img][aria-label$="puzzle"]').count(),'errs',errs);await ctx.close();}
await b.close();})();
