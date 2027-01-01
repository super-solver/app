// 0.3.0 (Ross 12-15): the app ships its own Wow (sounds/wow.mp3); Settings > Sound can replace it with a file and go back with "Use App's Wow".
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');const OUT=(process.argv[2]||'/mnt/project-files/super-solver/screens/v030')+'/';
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});
const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2,hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const got=[];p.on('response',r=>{if(r.url().includes('sounds/wow.mp3'))got.push(r.status());});
const cdp=await ctx.newCDPSession(p);const touch=async(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
const tap=async(l,w=600,ms=60)=>{const bb=await l.boundingBox({timeout:4000});await touch('touchStart',bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(ms);await touch('touchEnd');await p.waitForTimeout(w);};
await p.goto('http://localhost:8765/?nosw');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'}}));});await p.reload();await p.waitForTimeout(1200);
await tap(p.locator('.k-start').getByText('Play',{exact:true}),1500);console.log('default fetched',JSON.stringify(got));
await tap(p.locator('[aria-label="Grown-Up Settings, hold"]').first(),900,2400);for(const k of '1234')await tap(p.getByRole('button',{name:k,exact:true}).first(),150);await p.waitForTimeout(500);
await p.locator('[aria-label="Settings sections"]').getByText('Sound',{exact:true}).click();await p.waitForTimeout(400);// Wow lives in the Sound section since 0.3.6
await p.getByText('“Wow” Sound').scrollIntoViewIfNeeded();console.log('default text',await p.getByText("The app's own Wow",{exact:false}).count(),'use-app btn',await p.getByRole('button',{name:'Use App’s Wow'}).count());await p.screenshot({path:OUT+'6-wow-default.png'});
await p.setInputFiles('#ss-wow',require('path').join(__dirname,'../../sounds/wow.mp3'));await p.waitForTimeout(800);console.log('custom text',await p.getByText('Your sound: wow.mp3',{exact:false}).count(),'use-app btn',await p.getByRole('button',{name:'Use App’s Wow'}).count());await p.screenshot({path:OUT+'7-wow-custom.png'});
await tap(p.getByRole('button',{name:'Use App’s Wow'}),900);console.log('back to default',await p.getByText("The app's own Wow",{exact:false}).count(),'wowName',(JSON.parse(await p.evaluate(()=>localStorage.getItem('supersolver.app')))).wowName||null);
console.log('errs',errs);await b.close();})();
