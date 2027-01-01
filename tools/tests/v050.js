// 0.5.0: New Best Record (Sliders, Match), screen transitions, medal shimmer, wins with Reduce Motion, background surprises.
// Usage: python3 -m http.server 8765 in the repo, then: node tools/tests/v050.js [best|moves|calm|surprise]
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
const only=process.argv[2];let bad=0;const ok=(n,c,x)=>{console.log((c?'ok   ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++;};
const near=[0,1,2,3,4,5,6,8,7];// Easy slider, one tap from solved
const slider=(n)=>({start:[8,0,1,2,3,4,5,6,7],cells:near,moves:n-1});
const BASE={lv:2,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,um1:1,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},mode:'light',musicDef:false,sfx:false,slideNudge:false,allUnlocked:true,bank:9,sbank:9,matchOn:{farm:1},prog:{'farm:0':{easy:true}},sprog:{}};
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const errs=[];
const open=async(state={},o={})=>{const c=await b.newContext({viewport:{width:o.w||1133,height:o.h||744},hasTouch:true,reducedMotion:o.calm?'reduce':'no-preference'});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  if(o.clock)await p.clock.install();await p.goto('http://localhost:8765/?nosw');await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),Object.assign({},BASE,state));await p.reload();
  await p.waitForSelector('text="Play"');await p.evaluate(()=>{const q=[document.getElementById('stage')].map(s=>Object.values(s).find(v=>v&&v.__k));while(q.length){const n=q.shift();if(n&&n.__c&&n.__c.renderVals){window.APP=n.__c;break;}if(n&&n.__k)q.push(...n.__k);}});return p;};
const saved=(p)=>p.evaluate(()=>JSON.parse(localStorage.getItem('supersolver.app')));const w=(p,ms)=>p.waitForTimeout(ms);
const text=(p)=>p.evaluate(()=>[...document.getElementById('stage').firstElementChild.children].filter(e=>!/fxl|szl|deco/.test(e.className)).map(e=>e.innerText).join(' ').replace(/\s+/g,' '));
const parts={
best:async()=>{
  // one finishing tap at 12 moves, then 9, then 9 again (a tie), then 11
  let p=await open({pack:'farm',game:'sliders',best:{}});
  const solve=async(n,quick)=>{await p.evaluate(([s])=>APP.setState({sboard:{'farm:1|easy':s}}),[slider(n)]);await p.evaluate(()=>APP.senter('farm:1','easy'));await w(p,700);
    if(quick)await p.evaluate(()=>APP.quickSolve());else await p.locator('[data-m=board] button[data-h="7"]').tap();await p.waitForFunction(()=>APP.S().screen==='finish',null,{timeout:4000});await w(p,1500);return text(p);};
  let t=await solve(12);ok('first solve only saves',/12 moves/.test(t)&&!/New Best|Best \d/.test(t)&&(await saved(p)).best.sl['farm:1|easy']===12,t);
  t=await solve(9);ok('fewer moves: New Best Record!, 9 moves, was 12',/New Best Record!.*9 moves, was 12/.test(t)&&(await saved(p)).best.sl['farm:1|easy']===9,t);
  t=await solve(9);ok('a tie is no new best',!/New Best/.test(t)&&/9 moves · Best 9/.test(t),t);
  t=await solve(11);ok('more moves: Best stays',/11 moves · Best 9/.test(t)&&(await saved(p)).best.sl['farm:1|easy']===9,t);
  t=await solve(3,true);ok('Quick Solve is no record',!/New Best|Best \d/.test(t)&&(await saved(p)).best.sl['farm:1|easy']===9,t);
  const nk=await p.evaluate(async()=>{const m=await import('/js/backup.js');return Object.keys(m);});
  ok('the record is in the saved state a backup copies',nk.includes('makeBackup')&&'best' in await saved(p),nk);
  // resets
  await p.evaluate(()=>APP.setState({best:{sl:{'farm:1|easy':9,'dogs:1|easy':8,'mine:x1|easy':7},mt:{'farm|small':10}},mine:[{id:'x1',name:'X'}]}));await w(p,100);
  await p.evaluate(()=>APP.resetPack('farm','jig'));await w(p,100);ok('resetting jigsaws keeps slider records',(await saved(p)).best.sl['farm:1|easy']===9);
  await p.evaluate(()=>APP.resetPack('farm','sl'));await w(p,100);let s=(await saved(p)).best;ok('resetting a pack’s sliders clears its records only',!s.sl['farm:1|easy']&&s.sl['dogs:1|easy']===8&&s.mt['farm|small']===10,s);
  await p.evaluate(()=>APP.deleteMine('x1'));await w(p,100);s=(await saved(p)).best;ok('deleting a puzzle clears its record',!s.sl['mine:x1|easy']&&s.sl['dogs:1|easy']===8,s);
  await p.evaluate(()=>APP.reset());await w(p,100);ok('Start Fresh clears all records',JSON.stringify((await saved(p)).best)==='{}');await p.context().close();
  // Match: a perfect small game is 6 turns
  p=await open({pack:'farm',game:'match',best:{mt:{'farm|small':8,'farm|med':12}}});await p.evaluate(()=>APP.setState({screen:'pack'}));await w(p,500);await p.getByRole('button',{name:/^Small/}).tap();await w(p,3700);
  await p.evaluate(async()=>{const by={};APP.S().mt.cards.forEach((c,i)=>(by[c.s]=by[c.s]||[]).push(i));for(const k in by)for(const i of by[k]){APP.mtap(i);await new Promise(r=>setTimeout(r,40));}});await w(p,2600);
  t=await text(p);s=(await saved(p)).best.mt;ok('Match: New Best Record!, 6 turns, was 8, that size only',/New Best Record! 6 turns, was 8/.test(t)&&s['farm|small']===6&&s['farm|med']===12,[t,s]);
  const box=await p.evaluate(()=>{const a=document.querySelector('[data-m=side]').getBoundingClientRect(),c=document.querySelector('.bestchip').getBoundingClientRect();return [a.left,c.left,c.right,a.right];});ok('the badge fits its panel',box[0]<=box[1]&&box[2]<=box[3],box);await p.context().close();
  // the fullest solved screen still fits: star, badge, two buttons
  p=await open({pack:'farm',game:'sliders',playAgain:true,sprog:{'farm:1':{easy:true,med:true}},best:{sl:{'farm:1|hard':30}}});await p.evaluate(()=>APP.senter('farm:1','hard'));await w(p,500);await p.evaluate(()=>{APP.slSet({cells:[...Array(16).keys()],moves:20});});await w(p,100);await p.evaluate(()=>APP.ssolve());await w(p,1600);
  const f=await p.evaluate(()=>{const a=document.querySelector('[data-m=panel]').getBoundingClientRect(),c=document.querySelector('[data-m=side]').getBoundingClientRect();return [a.top,c.top,c.bottom,a.bottom];});ok('Superstar unlocked with a new best fits the panel',f[0]<=f[1]&&f[2]<=f[3],f);await p.context().close();},
moves:async()=>{
  const p=await open({pack:'farm',game:'jigsaw'});
  const clean=(p)=>p.evaluate(()=>({ghosts:document.querySelector('.fxl').children.length,run:APP._mvs?APP._mvs.jobs.size:0,anims:document.getAnimations().filter(a=>a.constructor.name==='Animation'&&!a.effect.target.closest('.bob')).length,vt:document.documentElement.className}));
  const step=async(n,f,sel)=>{await f();const t0=Date.now();await p.waitForSelector(sel);await w(p,60);const usable=Date.now()-t0;await p.waitForFunction(()=>!document.querySelector('.fxl').children.length&&!APP._mvs.jobs.size&&!/vt-/.test(document.documentElement.className),null,{timeout:3000}).catch(()=>{});const c=await clean(p);
    ok(n+': nothing left behind',!c.ghosts&&!c.run&&!/vt-/.test(c.vt),c);ok(n+': new screen there at once',usable<700,usable);};
  await step('Start to Home',()=>p.locator('.k-start').getByText('Play',{exact:true}).tap(),'[data-m=card]');
  await step('Home tabs',()=>p.locator('[role=radiogroup] button').nth(1).tap(),'[data-m=dots]');await step('Home tabs back',()=>p.locator('[role=radiogroup] button').nth(0).tap(),'[data-m=dots]');
  await step('Home to a pack',()=>p.locator('[data-k=farm] .pcopen').tap(),'[data-m=strip]');
  // a tap during the crossfade goes to the button under the finger
  await p.evaluate(()=>APP.setState({screen:'home'}));await w(p,800);await p.evaluate(()=>document.querySelector('[data-k=farm] .pcopen').click());await w(p,70);const mid=await p.evaluate(()=>/vt-screen/.test(document.documentElement.className));await p.touchscreen.tap(200,560);await w(p,500);ok('a quick tap during the opening is not lost',mid&&await p.evaluate(()=>APP.S().screen==='puzzle'),[mid,await p.evaluate(()=>APP.S().screen)]);
  await p.evaluate(()=>APP.setState({screen:'pack'}));await w(p,800);
  await step('Pack tabs',()=>p.locator('[role=radiogroup] button').nth(1).tap(),'[aria-label$=" slider"]');await step('Match tab',()=>p.locator('[role=radiogroup] button').nth(2).tap(),'button[aria-label^=Small]');
  await step('Match deal',()=>p.locator('button[aria-label^=Small]').tap(),'[data-m=grid]');await step('Match back',()=>p.locator('.hdr button[aria-label=Back]').tap(),'button[aria-label^=Small]');
  await step('Jigsaw tab',()=>p.locator('[role=radiogroup] button').nth(0).tap(),'[data-m=strip]');
  await p.evaluate(()=>{APP._rib.scrollLeft=352*7;});await w(p,400);
  await step('Pack to a puzzle',()=>p.locator('[data-m=card][data-id="farm:8"] [data-m=pic]').tap(),'[data-m=board]');
  const kid=await p.evaluate(()=>{const b=document.querySelector('[data-m=board]').getBoundingClientRect();return [Math.round(b.width),Math.round(b.left)];});ok('the board is at rest',kid[0]===760&&kid[1]===44,kid);
  await step('Back to the pack',()=>p.locator('.hdr button[aria-label=Back]').tap(),'[data-m=strip]');
  const inView=await p.evaluate(()=>{const r=document.querySelector('[data-id="farm:8"]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;});ok('back on the card you came from',inView);
  await p.evaluate(()=>APP.enter('farm:1','easy'));await w(p,700);await step('Last piece to Solved',()=>p.evaluate(()=>APP.solve()),'[data-m=panel]');
  await step('Next Puzzle',()=>p.getByRole('button',{name:/Next Puzzle/}).tap(),'[data-m=board]');
  await p.evaluate(()=>APP.solve());await w(p,1500);await step('Next Puzzle in another pack',()=>p.evaluate(()=>APP.enter('dogs:0','easy','dogs')),'[data-m=board]');ok('and the pack changed',await p.evaluate(()=>APP.S().pack==='dogs'&&APP.S().pid==='dogs:0'));
  await p.evaluate(()=>APP.setState({screen:'pack'}));await w(p,600);await step('Pack to Home',()=>p.locator('.hdr button[aria-label=Back]').tap(),'[data-m=mine]');
  for(const k of ['about','table']){await p.evaluate(k=>APP.setState({[k]:k==='table'?'farm':true}),k);await w(p,500);await p.evaluate(k=>APP.setState({[k]:null}),k);await w(p,30);ok(k+' closes with a copy',await p.evaluate(()=>document.querySelectorAll('.fxl .gk-scrim').length===1&&document.querySelectorAll('.fxwin').length===1));await w(p,400);ok(k+': nothing left behind',(await clean(p)).ghosts===0);}
  // hurried taps: change screens every 60 ms, always ends on the last one with nothing left over
  for(const x of ["APP.setState({screen:'pack',pack:'farm'})","APP.enter('farm:1','easy')","APP.setState({screen:'pack',fin:null})","APP.setState({game:'sliders'})","APP.senter('farm:1','easy')","APP.slStop();APP.setState({screen:'pack',sl:null})","APP.setState({screen:'home'})","APP.setState({screen:'pack',pack:'farm',game:'jigsaw'})"]){await p.evaluate(x=>{eval(x);},x);await w(p,60);}await w(p,1500);
  const c=await clean(p);ok('hurried taps leave nothing behind',!c.ghosts&&!c.run&&await p.evaluate(()=>APP.S().screen==='pack'&&APP.S().game==='jigsaw'&&!!document.querySelector('[data-m=strip]')),c);
  await p.context().close();
  const q=await open({pack:'farm',game:'jigsaw'},{calm:true});await q.locator('.k-start').getByText('Play',{exact:true}).tap();await w(q,80);ok('Reduce Motion: no copies, no motion',await q.evaluate(()=>!document.querySelector('.fxl').children.length&&APP.S().screen==='home'&&document.getAnimations().length===0));
  await q.locator('[data-k=farm] .pcopen').tap();await w(q,80);ok('Reduce Motion: the pack is just there',await q.evaluate(()=>APP.S().screen==='pack'&&!/vt-|tfade/.test(document.documentElement.className)&&document.getAnimations().length===0));await q.context().close();},
calm:async()=>{
  const p=await open({pack:'farm',game:'sliders'},{calm:true});const vis=(s)=>p.evaluate(s=>[...document.querySelectorAll(s)].filter(e=>getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width).length,s);
  await p.evaluate(()=>APP.senter('farm:1','easy'));await w(p,2300);let still=true;for(let i=0;i<8;i++){if(await p.evaluate(()=>!!APP._slFace&&/rotate/.test(APP._slFace.style.transform)))still=false;await w(p,100);}
  ok('slider mix-up does not spin',still&&await p.evaluate(()=>APP.S().sl.phase==='play'&&!APP.sisDone(APP.S().sl.cells)));
  await p.evaluate(()=>APP.enter('farm:1','easy'));await w(p,300);await p.evaluate(()=>APP.solve());await w(p,2200);
  ok('win: border glows, still confetti, none falling',await vis('[data-m=pic] .calmglow')===1&&await vis('.calmconf i')>=45&&await vis('.cfall')===0,[await vis('.calmglow'),await vis('.calmconf i'),await vis('.cfall')]);
  const hit=await p.evaluate(()=>{const B=['[data-m=pic]','[data-m=side]'].map(s=>document.querySelector(s).getBoundingClientRect());return [...document.querySelectorAll('.calmconf i')].filter(i=>{const r=i.getBoundingClientRect();return B.some(b=>r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top);}).length;});ok('confetti is off the picture and the words',hit===0,hit);
  await p.evaluate(()=>APP.enter('farm:1','star'));await w(p,300);await p.evaluate(()=>APP.solve());await w(p,1800);
  ok('medal hangs still with Reduce Motion',await p.evaluate(()=>document.querySelector('.min').style.transform===''));ok('medal: ring and still confetti, no flash, no bar',await vis('.calmglow.round')===1&&await vis('.calmconf i')>=50&&await vis('.mflash')+await vis('.mshine')+await vis('.mtw')+await vis('.mfly')===0);await p.context().close();
  const q=await open({pack:'farm'});await q.evaluate(()=>APP.enter('farm:1','star'));await w(q,500);await q.evaluate(()=>APP.solve());await w(q,1200);
  // the swing must not lean on CSS animations: they hung still on Ross's iPhone (0.5.50)
  const sw=await q.evaluate(async()=>{const e=document.querySelector('.min'),o=[],t0=performance.now();while(performance.now()-t0<2600){o.push(+(e.style.transform.match(/rotate\((-?[\d.]+)/)||[0,0])[1]);await new Promise(requestAnimationFrame);}return {lo:Math.min(...o),hi:Math.max(...o),css:[e,e.querySelector('.mrock')].reduce((n,x)=>n+x.getAnimations().length,0)};});
  ok('medal swings both ways, set frame by frame',sw.hi>2&&sw.lo<-2&&sw.css===0,sw);
  // no hitch over two minutes: each step of the rays, the swing and the rock is as even as the one before
  const lp=await q.evaluate(async()=>{const M=await import('./js/medalswing.js'),el=document.querySelector('.min'),R=document.querySelector('.mrays');let ray=0,sway=0,rock=0,y=0,fade=0;for(let t=16000;t<120000;t+=10){const a=M.rays(t),b=M.rays(t+10),c=M.pose(t),d=M.pose(t+10);ray=Math.max(ray,Math.abs((b[0]-a[0]+360)%360-.2));fade=Math.max(fade,1-b[1],1-b[2]);y=Math.max(y,Math.abs(d[0]-c[0]));sway=Math.max(sway,Math.abs(d[1]-c[1]));rock=Math.max(rock,Math.abs(d[2]-c[2]));}return {ray,fade,sway,rock,y,css:R.getAnimations().length,drawn:/rotate/.test(R.style.transform)};});
  ok('rays and sway go on without a hitch',lp.ray<.001&&lp.fade===0&&lp.sway<.04&&lp.rock<.004&&lp.y<.01&&lp.css===0&&lp.drawn,lp);
  const m=await q.evaluate(()=>{document.querySelectorAll('.min,.mrock').forEach(e=>{e.style.transform='none';});/* measured in the medal's own frame, not mid-swing */const a=document.querySelector('.mshine').getAnimations()[0],r=document.querySelector('.mshine'),c=document.querySelector('.mshine').closest('svg').querySelector('circle[r="112"]');a.pause();const out=[];for(const t of [0,.27,.6,.99]){a.currentTime=1500+4600*t;const x=r.getBoundingClientRect(),y=c.getBoundingClientRect();out.push(x.right<=y.left||x.left>=y.right);}return out;});
  ok('medal shimmer rests fully off the medal',m.every(Boolean),m);ok('normal win has no still confetti',await q.evaluate(()=>getComputedStyle(document.querySelector('.calmconf')||document.body).display!=='block'||!document.querySelector('.calmconf')));await q.context().close();},
surprise:async()=>{
  const p=await open({pack:'farm',game:'jigsaw',mode:'light'},{clock:true});await p.evaluate(()=>{window.LOG=[];const o=APP._sz.play.bind(APP._sz);APP._sz.play=(k,w)=>{const r=o(k,w);if(r)LOG.push([Date.now(),k]);return r;};window.T0=Date.now();});
  const log=()=>p.evaluate(()=>LOG.map(([t,k])=>[Math.round((t-T0)/1000),k]));
  await p.evaluate(()=>APP.setState({screen:'pack'}));await p.clock.runFor(58000);ok('none in the first minute',(await log()).length===0,await log());
  for(let i=0;i<8;i++){await p.clock.runFor(300000);await p.evaluate(()=>APP._sz.stop());}let l=await log();const gaps=l.slice(1).map((x,i)=>x[0]-l[i][0]);ok('then at most one every 5 minutes',l.length>=4&&gaps.every(g=>g>=299),l);
  ok('farm by day: its own and the bird only, never the star',l.every(x=>['birds','balloon','tractor','bird'].includes(x[1])),l);
  await p.evaluate(()=>{LOG.length=0;APP.setState({mode:'dark'});});await p.clock.runFor(500);for(let i=0;i<6;i++){await p.clock.runFor(300000);await p.evaluate(()=>APP._sz.stop());}l=await log();ok('at night: one shooting star in the whole session',l.filter(x=>x[1]==='star').length===1,l);
  // never while dragging, with a window open, or in the Plain look
  await p.evaluate(()=>{LOG.length=0;APP.enter('farm:1','easy');});await p.clock.runFor(1500);await p.evaluate(()=>{APP._sz.next=0;APP.setState({drag:{id:'none'}});});await p.clock.runFor(20000);ok('never while a piece is dragged',(await log()).length===0,await log());
  await p.evaluate(()=>APP.setState({drag:null,about:true}));await p.clock.runFor(20000);ok('never with a window open',(await log()).length===0);
  await p.evaluate(()=>APP.setState({about:false,plain:true}));await p.clock.runFor(20000);ok('never in the Plain look',(await log()).length===0);await p.context().close();
  const q=await open({pack:'farm',game:'jigsaw'});const play=(k)=>q.evaluate(k=>{const w=APP.szWhere();if(!w)return null;APP._sz.key=w.key;return APP._sz.play(k,w);},k);
  await q.evaluate(()=>APP.enter('farm:1','easy'));await w(q,1200);ok('starts on a puzzle',await play('balloon')===true);
  const pc=await q.locator('[data-m=piece]').first().boundingBox();const cdp=await q.context().newCDPSession(q);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pc.x+pc.width/2,y:pc.y+pc.height/2}]});for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pc.x-30*i,y:pc.y+20}]});await w(q,20);}await w(q,300);
  ok('picking up a piece ends it',await q.evaluate(()=>!!APP.S().drag&&!APP._sz.on&&!document.querySelector('.szl').children.length));await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await w(q,200);
  // every one, on every kind of screen: below everything, no taps taken, gone at the end
  const SC={home:["APP.setState({screen:'home'})",'home',['doodle','bird']],pack:["APP.setState({screen:'pack',pack:'farm'})",'farm',['birds','balloon','tractor','star','tail','fly','dog','bubbles','fish','jelly','bird']],puzzle:["APP.enter('farm:1','easy')",'farm',['birds','balloon','star','tail','fly','dog','bubbles','fish','jelly','bird']]};
  for(const s in SC){await q.evaluate(x=>{eval(x);},SC[s][0]);await w(q,1200);const res={};for(const k of SC[s][2]){if(await play(k)!==true){res[k]='did not start';continue;}
      res[k]=await q.evaluate(async()=>{const z=APP._sz,top=document.querySelector('.szl');const T=z.an.map(a=>a.effect.getComputedTiming()),M=Math.max(...T.map(t=>t.endTime));if(getComputedStyle(top).zIndex!=='-1'||getComputedStyle(top).pointerEvents!=='none')return 'layer';if(document.elementsFromPoint(566,20).some(e=>e.closest('.szl')))return 'takes taps';
        const box=[...top.querySelectorAll('.sz')],off=(e)=>{const r=e.getBoundingClientRect();return r.right<=1||r.left>=innerWidth-1||r.bottom<=1||r.top>=innerHeight-1||+getComputedStyle(e).opacity<.05;};
        z.an.forEach(a=>{a.pause();a.currentTime=0;});if(z.on!=='doodle'&&!box.every(off))return 'visible at the start';
        const main=z.an[0].effect.getComputedTiming().endTime;z.an.forEach(a=>{a.currentTime=z.on==='birds'?main-1:M-1;});if(!['bubbles','doodle'].includes(z.on)&&!box.every(off))return 'visible at the end';
        z.an.forEach(a=>{if(a.currentTime<a.effect.getComputedTiming().endTime)a.play();else a.finish();});return true;});await w(q,120);if(res[k]===true&&await q.evaluate(()=>APP._sz.on))res[k]='not over';await q.evaluate(()=>APP._sz.stop());}
    ok(s+': '+SC[s][2].length+' surprises come in from outside, take no taps, leave',Object.values(res).every(x=>x===true),res);}
  await q.evaluate(()=>APP.setState({screen:'pack',pack:'farm',mode:'dark'}));await w(q,900);ok('the farm’s night barn lights up',await q.locator('.szbarn').count()===1&&await play('barn')===true);
  ok('My Puzzles and new packs get the Curious Bird',await q.evaluate(async()=>{const m=await import('/js/surprises.js');return m.choices('crayon',false,'pack').join()==='bird'&&m.choices('newpack',true,'play').join()==='bird';}));
  await q.evaluate(()=>{APP._sz.stop();APP.setState({screen:'puzzle',pack:'farm',pid:'farm:1'});});await w(q,1100);await q.evaluate(()=>{document.querySelector('.hdr h1').textContent='A Very Long Puzzle Name That Fills The Row';});ok('a long name skips what hangs in the header',await play('balloon')===false&&await play('birds')===true);await q.context().close();
  // iPad with a status bar strip and a phone with wide sides: still starts outside the screen
  for(const [n,ww,h] of [['phone',852,393],['big iPad',1366,1024]]){const r=await open({pack:'farm',game:'jigsaw'},{w:ww,h});await r.evaluate(()=>APP.setState({screen:'pack'}));await w(r,900);const out=await r.evaluate(()=>{const z=APP._sz,o={};for(const k of ['birds','tractor','tail','bird','fish','dog','jelly']){const w=APP.szWhere();z.key=w.key;if(!z.play(k,w)){o[k]='no';continue;}z.an.forEach(a=>{a.pause();a.currentTime=0;});o[k]=[...document.querySelectorAll('.sz')].every(e=>{const r=e.getBoundingClientRect();return r.right<=1||r.left>=innerWidth-1||r.bottom<=1||r.top>=innerHeight-1||+getComputedStyle(e).opacity<.05;});z.stop();}return o;});ok(n+': they come in from the real edge',Object.values(out).every(x=>x===true),out);await r.context().close();}
  const c=await open({pack:'farm'},{calm:true});await c.evaluate(()=>APP.setState({screen:'pack'}));await w(c,300);ok('Reduce Motion: none',await c.evaluate(()=>APP._sz.play('birds',APP.szWhere())===false));await c.context().close();}};
for(const k in parts)if(!only||only===k){try{await parts[k]();}catch(e){ok(k+' ran to the end',false,String(e).slice(0,400));}}
ok('no page errors',!errs.length,errs);await b.close();console.log(bad?bad+' FAILED':'all ok');process.exit(bad?1:0);})();
