// iPadOS 15.8 (Ross 1-2): Safari before 16.2 has no color-mix() and drops any style that uses it. The app must not use it anywhere, and the
// see-through fills it was used for (empty level ring, slider card, slider board, Add a Puzzle card) must still have their color, in every look.
// Needs a local server (node tools/tests/old-safari.js [url], default http://localhost:8765/). Prints the colors; ends with an error if one is missing.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');const URL=process.argv[2]||'http://localhost:8765/';const SH=process.argv[3];
const root=path.join(__dirname,'../..');const bad=[];
const walk=(d)=>fs.readdirSync(d,{withFileTypes:true}).forEach(e=>{const f=path.join(d,e.name);if(e.isDirectory())walk(f);else if(/\.(js|css|html)$/.test(f)&&/color-mix\(\s*in/.test(fs.readFileSync(f,'utf8')))bad.push('color-mix in '+path.relative(root,f));});
['js','css','graykit'].forEach(d=>walk(path.join(root,d)));
(async()=>{const b=await chromium.launch();const errs=[];
await Promise.all([[false,'light'],[false,'dark'],[true,'light'],[true,'dark']].map(async([plain,mode])=>{const t=(plain?'plain ':'playful ')+mode;
const ctx=await b.newContext({viewport:{width:1133,height:744},hasTouch:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const see=async(name,loc,prop)=>{const v=await loc.evaluate((e,k)=>getComputedStyle(e)[k],prop);console.log(t,name,v);if(!v||v==='none'||v==='rgba(0, 0, 0, 0)')bad.push(t+' '+name);};
const shot=(n)=>SH?p.screenshot({path:SH+'/'+t.replace(' ','-')+'-'+n+'.png'}):null;
await p.goto(URL+'?nosw');await p.evaluate(()=>{localStorage.clear();indexedDB.deleteDatabase('supersolver');});
await p.evaluate(([m,pl])=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},mode:m,plain:pl,kind:'slider'})),[mode,plain]);
await p.reload();await p.waitForTimeout(800);await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.waitForTimeout(700);
await see('empty level ring',p.locator('.pdots span[aria-hidden="true"]').first(),'boxShadow');await shot('home');
// The progress table (hold a pack on Home) has its own base colors, so its ring has its own value: 45% of its text color
const pk=await p.getByRole('button',{name:/^Farm Animals/}).first().boundingBox();await p.mouse.move(pk.x+pk.width/2,pk.y+60);await p.mouse.down();await p.waitForTimeout(2400);await p.mouse.up();await p.waitForTimeout(600);
const ring=p.locator('.ptable td span[aria-hidden="true"]').first();await see('progress table ring',ring,'boxShadow');await shot('table');
const nums=(x)=>x.match(/[\d.]+/g).slice(0,3).join();if(nums(await ring.evaluate(e=>getComputedStyle(e).boxShadow))!==nums(await p.locator('.ptable').evaluate(e=>getComputedStyle(e).color)))bad.push(t+' progress table ring is not the text color');
await p.locator('.ptable').getByRole('button',{name:'Close'}).click();await p.waitForTimeout(500);
await p.getByRole('button',{name:/^My Puzzles/}).click();await p.waitForTimeout(800);
await see('Add a Puzzle card',p.getByRole('button',{name:/Add a Puzzle, for grown-ups/}),'backgroundColor');await shot('ghost');
await p.getByRole('button',{name:/^(Back|Home)/}).first().click();await p.waitForTimeout(800);
await p.getByRole('button',{name:/^Farm Animals/}).first().click();await p.waitForTimeout(800);
const s=p.getByText('Sliders',{exact:true});if(await s.count()){await s.first().click();await p.waitForTimeout(600);}
const c=p.locator('[role=img][aria-label$=" slider"]').first();await see('slider card',c,'backgroundColor');await shot('sliders');
await c.click();const face=p.locator('button[aria-label^="Tile "]').first().locator('..');await face.waitFor({state:'attached'});
await see('slider board, back',face.locator('xpath=following-sibling::div[1]'),'backgroundColor');await p.waitForTimeout(4500);
await see('slider board',face,'backgroundColor');await shot('board');
await ctx.close();}));
await b.close();console.log('errs',errs);console.log(bad.length||errs.length?'FAILED '+bad.join('; '):'OK');process.exit(bad.length||errs.length?1:0);})().catch(e=>{console.error(String(e).slice(0,800));process.exit(1)});
