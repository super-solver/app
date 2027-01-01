// Wide layout (0.5.50): iPhone, Android and PC sizes. Nothing off screen, round buttons at least 44 px, pieces drop where the finger is, strip and tray work,
// iPad sizes unchanged, windows and Settings the same size as before. Usage: app on :8765 (or PORT), node tools/tests/wide.js
const {chromium}=require('/opt/node-tools/node_modules/playwright-core');
const URL='http://localhost:'+(process.env.PORT||8765)+'/?nosw';let bad=0;const ok=(n,c,x)=>{console.log((c?'ok   ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++;};
const BASE={lv:2,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,um1:1,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},mode:'light',musicDef:false,sfx:false,slideNudge:false,allUnlocked:true,bank:9,sbank:9,matchOn:{farm:1},prog:{'farm:0':{easy:true}},sprog:{}};
const w=(p,ms)=>p.waitForTimeout(ms);
(async()=>{const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'});const errs=[];
const open=async(vw,vh,o={})=>{const c=await b.newContext({viewport:{width:vw,height:vh},hasTouch:true,reducedMotion:o.motion?'no-preference':'reduce'});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
  if(o.side){const cd=await c.newCDPSession(p);await cd.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:o.side,right:o.side,bottom:21}});}
  await p.goto(URL);await p.evaluate(s=>localStorage.setItem('supersolver.app',JSON.stringify(s)),Object.assign({},BASE,o.state));await p.reload();await p.waitForSelector('text="Play"');
  await p.evaluate(()=>{const q=[document.getElementById('stage')].map(s=>Object.values(s).find(v=>v&&v.__k));while(q.length){const n=q.shift();if(n&&n.__c&&n.__c.renderVals){window.APP=n.__c;break;}if(n&&n.__k)q.push(...n.__k);}});return p;};
// every control, card and title inside the screen (the strip and the tray scroll), clear of the camera, round buttons big enough
const look=(p,side)=>p.evaluate(side=>{const off=[],r=(e)=>e.getBoundingClientRect(),k=document.querySelector('.kid');
  k.querySelectorAll('button,h1,h2,[role=radiogroup],[data-m=frame],[data-m=tray],[data-m=side],[data-m=pic],[data-m=grid]').forEach(e=>{if(e.closest('[data-m=tray] .noscroll'))return;const q=r(e),strip=e.closest('[data-m=strip]');if(!q.width)return;
    if(q.top<-1||q.bottom>innerHeight+1||(!strip&&(q.left<side-1||q.right>innerWidth-side+1)))off.push([e.getAttribute('aria-label')||e.dataset.m||e.textContent.slice(0,20),Math.round(q.left),Math.round(q.top),Math.round(q.right),Math.round(q.bottom)]);});
  const btn=Math.min(...[...k.querySelectorAll('.hdr > button[aria-label]')].filter(e=>!/bird/.test(e.getAttribute('aria-label'))).map(e=>Math.min(r(e).width,r(e).height)));
  // neighbors in a column or row never lie over each other
  const lap=[];k.querySelectorAll('.hdr,.pcard,[data-m=card][data-id],[data-m=side],[data-m=tray] > div:last-child').forEach(b=>{const c=[...b.children].filter(e=>!e.matches('.pcopen,.calmglow')&&r(e).width&&getComputedStyle(e).position!=='absolute');for(let i=1;i<c.length;i++)for(let j=0;j<i;j++){const A=r(c[i]),B=r(c[j]);if(Math.min(A.right,B.right)-Math.max(A.left,B.left)>2&&Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top)>2)lap.push([c[j].textContent.slice(0,14),c[i].textContent.slice(0,14)]);}});
  // the line under the title: 13 real pixels or more, on one line (Graykit 0.1.11)
  const s=k.querySelector('.hdr h1 ~ span'),sz=s?parseFloat(getComputedStyle(s).fontSize):0,sub=s?sz*r(s).height/s.offsetHeight:99,one=!s||s.offsetHeight<sz*2;
  return {off,btn,lap,sub,one,wide:document.documentElement.classList.contains('wide')};},side||0);
const SIZES=[['iPhone Pro Max',956,440,62],['iPhone 16',852,393,59],['iPhone SE',667,375,0],['iPhone SE, first',568,320,0],['small Android',640,360,0],['Pixel',915,412,0],['Galaxy, browser bars',780,310,0],['PC 720',1280,720,0],['PC wide',1920,940,0]];
await Promise.all(SIZES.map(async([n,vw,vh,side])=>{const p=await open(vw,vh,{side,state:{sprog:Object.fromEntries([...Array(12)].map((_,i)=>['farm:'+i,{easy:true}])),prog:{'farm:0':{easy:true,med:true,hard:true},'farm:1':{easy:true},'farm:2':{easy:true},'farm:3':{easy:true}}}});
  const chk=async(s)=>{await w(p,250);const r=await look(p,side);ok(`${n}: ${s}`,r.wide&&!r.off.length&&!r.lap.length&&r.btn>=43.5&&r.sub>=12.95&&r.one,r);};
  const set=(o)=>p.evaluate(o=>APP.setState(o),o);
  await chk('Start');await set({screen:'home'});await chk('Home');await set({screen:'pack',pack:'farm',game:'jigsaw'});await chk('pack');await set({game:'sliders'});await chk('slider pack');await set({game:'match'});await chk('Match sizes');
  await p.evaluate(()=>{APP.setState({game:'jigsaw'});APP.enter('farm:2','hard','farm');});await chk('Hard jigsaw');
  await p.evaluate(()=>APP.senter('farm:1','med'));await chk('Medium slider with Hint');
  await p.evaluate(()=>{APP.setState({screen:'pack',game:'match'});APP.mstart('big');});await w(p,300);await chk('Big Match');
  await p.evaluate(()=>{APP.setState({game:'jigsaw'});APP.enter('farm:0','hard','farm');});await w(p,200);await p.evaluate(()=>APP.solve());await w(p,500);await chk('solved');await p.context().close();}));
// drag: with the finger on the middle of a piece, it is drawn at the board's size right there, and lands only near its place
for(const [n,vw,vh,mode] of [['iPhone',956,440,'Left Drag'],['iPhone, hold to pick up',852,393,'Tap and Hold'],['iPad',1133,744,'Left Drag'],['PC',1280,720,'Left Drag']]){
  const p=await open(vw,vh,{state:{pickup:mode,snap:'low'}});await p.evaluate(()=>APP.enter('farm:3','hard','farm'));await w(p,400);
  const go=async(dx)=>{const s=await p.evaluate(async()=>{const e=document.querySelector('[data-m=piece]'),r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,n:Object.keys(APP.S().placed[APP.key()]||{}).length};});
    await p.mouse.move(s.x,s.y);await p.mouse.down();await p.mouse.move(s.x-30,s.y,{steps:3});await w(p,250);
    const t=await p.evaluate(async()=>{const pc=APP._dpc,b=document.querySelector('[data-m=board]').getBoundingClientRect(),k=b.width/760;return pc?{x:b.left+(pc.x+pc.w/2)*k,y:b.top+(pc.y+pc.h/2)*k,w:pc.w*k,cw:b.width/6}:null;});if(!t)return {t};
    await p.mouse.move(t.x+dx*t.cw,t.y,{steps:4});await w(p,60);const f=await p.evaluate(()=>{const r=APP._fl.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width};});await p.mouse.up();await w(p,250);
    const m=await p.evaluate(()=>Object.keys(APP.S().placed[APP.key()]||{}).length);return {t,f,dx,put:m-s.n};};
  const far=await go(.6),hit=await go(.05),z=Math.abs(hit.f.x-hit.t.x-.05*hit.t.cw)<1.5&&Math.abs(hit.f.y-hit.t.y)<1.5&&Math.abs(hit.f.w-hit.t.w)<1.5;
  ok(`${n}: a piece dropped 60 % off goes back, on its place it stays, drawn at board size under the finger`,far.put===0&&hit.put===1&&z,{far,hit});await p.context().close();}
// strip arrows move by whole cards; a slider tile follows a tap; the tray can show every piece
{const p=await open(956,440,{motion:true,side:62});await p.evaluate(()=>APP.setState({screen:'pack',pack:'farm',game:'jigsaw'}));await w(p,700);
  const left=()=>p.evaluate(()=>{const c=[...document.querySelectorAll('[data-m=card][data-id]')].map(e=>e.getBoundingClientRect().left).filter(x=>x>=0);return Math.round(c[0]);});const a=await left();await p.getByRole('button',{name:'Scroll for more puzzles'}).click();await w(p,1100);const c=await left();ok('Swipe arrow: a card stands at the left again, clear of the camera',Math.abs(a-c)<=1&&a>=62,[a,c]);
  const s0=await p.evaluate(()=>document.querySelector('[data-m=strip]').scrollLeft);ok('and the strip moved',s0>300,s0);
  await p.evaluate(()=>APP.enter('farm:3','hard','farm'));await w(p,900);const n=await p.evaluate(()=>document.querySelectorAll('[data-m=piece]').length);const seen=new Set();
  for(let i=0;i<12;i++){(await p.evaluate(()=>{const t=document.querySelector('.k-puzzle .noscroll').getBoundingClientRect();return [...document.querySelectorAll('[data-m=piece]')].map((e,i)=>[i,e.getBoundingClientRect()]).filter(([,r])=>(r.top+r.bottom)/2>t.top&&(r.top+r.bottom)/2<t.bottom).map(([i])=>i);})).forEach(x=>seen.add(x));if(await p.evaluate(()=>document.querySelector('[data-arrow=down]').style.opacity==='0'))break;await p.locator('[data-arrow=down]').click();await w(p,650);}
  ok('tray arrows reach all '+n+' pieces',seen.size===n,[...seen]);
  // turned to an iPad shape and back (a PC window)
  await p.setViewportSize({width:1133,height:744});await w(p,300);const q=await p.evaluate(()=>[document.documentElement.classList.contains('wide'),document.querySelector('[data-m=board]').getBoundingClientRect().width]);ok('resized to an iPad shape: today’s layout',!q[0]&&Math.abs(q[1]-760)<1,q);
  await p.setViewportSize({width:1400,height:700});await w(p,300);ok('and wide again',await p.evaluate(()=>document.documentElement.classList.contains('wide')&&document.querySelector('[data-m=board]').getBoundingClientRect().width>740));await p.context().close();}
// windows and Settings keep their size; the medal hangs from above the screen
{const p=await open(956,440,{side:62});await p.evaluate(()=>APP.setState({screen:'home',setOpen:true}));await w(p,300);let r=await p.evaluate(()=>{const q=document.querySelector('.ss-set').getBoundingClientRect();return [q.width,q.height];});ok('Settings as before',Math.abs(r[1]-440)<1&&Math.abs(r[0]-670)<1,r);
  await p.evaluate(()=>{APP.setState({setOpen:false});APP.enter('farm:3','star','farm');});await w(p,300);await p.evaluate(()=>APP.solve());await w(p,500);r=await p.evaluate(()=>{const a=document.querySelector('.min svg path').getBoundingClientRect(),c=document.querySelector('.min circle[r="112"]').getBoundingClientRect(),h=document.querySelector('.mtitle').getBoundingClientRect();return [a.top,c.top,c.bottom,h.top];});ok('medal: ribbons reach past the top, the medal hangs above the title',r[0]<-100&&r[1]>50&&r[2]<r[3],r);await p.context().close();}
for(const [vw,vh] of [[1133,744],[1194,834],[1180,820],[1024,768],[1366,1024],[1440,900]]){const p=await open(vw,vh);ok(`${vw} x ${vh} keeps the iPad layout`,await p.evaluate(()=>!document.documentElement.classList.contains('wide')&&getComputedStyle(document.querySelector('.confbox')||document.body).position==='static'));await p.context().close();}
ok('no page errors',!errs.length,[...new Set(errs)]);await b.close();console.log(bad?bad+' failed':'all good');process.exit(bad?1:0);})();
