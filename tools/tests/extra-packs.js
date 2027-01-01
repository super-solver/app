// Extra packs (docs/EXTRA-PACKS.md): hidden until earned, offered online, downloaded, offline, turned off, removed. Serves the app itself with a test pack.
// node tools/tests/extra-packs.js [OUT_DIR]   With OUT_DIR it saves pictures of every step.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..'),OUT=process.argv[2];
const pics=['cat','cow','duck','frog','goat','horse','llama','pig','pony','pug','whale','yak'].map(n=>fs.existsSync(root+'/art/'+n+'.jpg')?n:'cow');
const pack={items:pics.map((_,i)=>'Picture '+(i+1)),tints:pics.map(()=>'#BFEDE6'),face:[],card:['#C4F1EA','#2FB5AC','#123F4B','#45C9C0']};
const list=(two)=>"export const EXTRAS="+JSON.stringify([{k:'tst',name:'Test Pack',n:12,mb:3}].concat(two?[{k:'tst2',name:'Test Pack Two',n:12,mb:3}]:[]))+';';
const MIME={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',jpg:'image/jpeg',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/json',m4a:'audio/mp4',mp3:'audio/mpeg'};
let bad=0;const ok=(t,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t+(c||x===undefined?'':' '+JSON.stringify(x)));};
const serve=()=>{const S={down:false,slow:0,fail:null,hits:[],two:false};const srv=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html';
  if(S.down){q.socket.destroy();return;}let b=null;const m=u.match(/^packs\/(tst2?)\/(.+)$/);
  if(m){S.hits.push(q.method+' '+m[2]);if(S.fail&&S.fail===m[2]&&q.method==='GET'){q.socket.destroy();return;}b=m[2]==='pack.json'?Buffer.from(JSON.stringify(pack)):fs.readFileSync(root+'/art/'+(m[2]==='face.jpg'?'face-pets':pics[+m[2].split('.')[0]])+'.jpg');}
  else if(u==='js/extras-list.js')b=Buffer.from(list(S.two));else{const f=path.join(root,u);if(f.startsWith(root)&&fs.existsSync(f)&&fs.statSync(f).isFile())b=fs.readFileSync(f);}
  setTimeout(()=>{a.writeHead(b?200:404,{'Content-Type':MIME[u.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'});a.end(b||'');},m&&q.method==='GET'?S.slow:0);});
  return new Promise(r=>srv.listen(0,'127.0.0.1',()=>r(Object.assign(S,{url:'http://localhost:'+srv.address().port+'/',close:()=>{srv.closeAllConnections&&srv.closeAllConnections();srv.close();}}))));};
const prog=(n)=>{const o={};for(const k of ['farm','dogs','pets','sea'])for(let i=0;i<24;i++)if(n-->0)o[k+':'+i]={easy:1};return o;};
const part=(o)=>{const r={};for(const k in o)for(let i=0;i<o[k];i++)r[k+':'+i]={easy:1};return r;};// {farm:14} = the first 14 of Farm solved on Easy
const grab=p=>p.evaluate(()=>{const q=[document.getElementById('stage')].map(s=>Object.values(s).find(v=>v&&v.__k));while(q.length){const n=q.shift();if(n&&n.__c&&n.__c.renderVals){window.APP=n.__c;break;}if(n&&n.__k)q.push(...n.__k);}});
const BASE={lv:2,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},um1:1,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,mu3:1,musicDef:false,sfx:false};
const Z={ipad:[1133,744],iphone:[956,440],pc:[1280,720]};
const T=p=>p.evaluate(()=>(document.querySelector('.exw h2')||{}).textContent||'');const w=(p,t)=>p.waitForTimeout(t);const cards=p=>p.locator('.pcard').count();
const till=async(p,f,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){if(await f())return true;await w(p,60);}return false;};
async function open(b,S,size,save,q='?nosw',dark){const c=await b.newContext({viewport:{width:Z[size][0],height:Z[size][1]},deviceScaleFactor:OUT?2:1,hasTouch:true});const p=await c.newPage();p.setDefaultTimeout(5000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  if(size==='iphone'){const cd=await c.newCDPSession(p);await cd.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:62,right:62,bottom:21}});}
  await p.addInitScript(v=>{if(!localStorage.getItem('supersolver.app'))localStorage.setItem('supersolver.app',v);},JSON.stringify(Object.assign({mode:dark?'dark':'light'},BASE,save)));
  await p.goto(S.url+q);if(OUT)await p.addStyleTag({content:'*{backdrop-filter:none !important;-webkit-backdrop-filter:none !important}'});await start(p);p.ctx=c;p.tag=size+(dark?'-dark':'');p.shot=async n=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});await p.screenshot({path:OUT+'/'+p.tag+'-'+n+'.png'});}};return p;}
const start=async p=>{await p.locator('.k-start').getByText('Play',{exact:true}).click();await p.locator('.k-home').waitFor();await w(p,900);};
const settings=async p=>{const g=await p.locator('button[aria-label="Grown-Up Settings, hold"]').first().boundingBox();await p.mouse.move(g.x+g.width/2,g.y+g.height/2);await p.mouse.down();await w(p,2300);await p.mouse.up();for(const d of '1234')await p.getByRole('button',{name:d,exact:true}).first().click();await p.locator('.ss-page nav').getByText('Packs',{exact:true}).click();await w(p,300);};
const home=async p=>{await p.getByText('Back to Puzzles').click();await w(p,500);};
const np=p=>p.locator('[data-np]').innerText().catch(()=>'');const saved=(p,k)=>p.evaluate(k=>JSON.parse(localStorage.getItem('supersolver.app'))[k],k);
// The whole story once per size
async function story(b,size,dark){const S=await serve(),p=await open(b,S,size,{prog:part({farm:20,sea:23}),allS:true},'?nosw',dark),t=p.tag+': ';S.slow=60;
  await w(p,1500);ok(t+'23 of 24 in a pack solved: 4 packs, nothing else',await cards(p)===4&&!(await T(p))&&!S.hits.length,S.hits);await p.shot('0');
  await p.evaluate(()=>{});await p.locator('.pcopen').nth(3).click();await w(p,700);
  // solve the last one with Quick Solve while the server is unreachable
  S.down=true;await p.locator('[data-m=card] [data-m=pic]').last().click();await w(p,700);
  const n=await p.locator('h1').first().boundingBox();await p.mouse.move(n.x+n.width/2,n.y+n.height/2);await p.mouse.down();await w(p,5200);await p.mouse.up();for(const d of '1234')await p.getByRole('button',{name:d,exact:true}).first().click();await w(p,500);await p.getByText('Solve This Level').first().click();
  await w(p,4600);ok(t+'earned without internet: nothing shows',!(await T(p)));
  S.down=false;await p.evaluate(()=>window.dispatchEvent(new Event('online')));ok(t+'internet back: the offer',await till(p,async()=>await T(p)==='You Earned a New Pack!'));await w(p,500);await p.shot('1');
  await p.getByRole('button',{name:'Not Now'}).click();await w(p,300);for(let i=0;i<2;i++){await p.locator('button[aria-label=Back]').click();await w(p,900);}
  ok(t+'Not Now: a present is the 5th card',await cards(p)===5&&await p.locator('.pcard.gift').count()===1);await p.shot('2');await p.locator('.hnext').click();await w(p,900);await p.shot('3');
  S.fail='5.jpg';await p.locator('.pcard.gift .pcopen').click();ok(t+'a download that breaks off',await till(p,async()=>await T(p)==='The Internet Went Away'));await w(p,300);await p.shot('4');
  ok(t+'and no half pack on Home',await p.locator('.pcard.gift').count()===1);
  S.fail=null;S.hits.length=0;S.slow=400;await p.getByRole('button',{name:'Try Again'}).click();await w(p,700);await p.shot('5');ok(t+'Try Again finishes',await till(p,async()=>await T(p)==='Your New Pack Is Here!'));
  ok(t+'and only fetches what was missing',S.hits.length<14&&!S.hits.includes('GET 0.jpg'),S.hits);await w(p,900);await p.shot('6');
  await p.getByRole('button',{name:'Later'}).click();await w(p,1200);ok(t+'the pack is on Home',await p.locator('.pcopen[aria-label="Test Pack"]').count()===1&&await p.locator('.pcard.gift').count()===0);await p.shot('7');
  await p.locator('.pcopen[aria-label="Test Pack"]').click();await w(p,900);ok(t+'it opens with 12 puzzles',await p.locator('h1').first().textContent()==='Test Pack'&&await p.locator('[data-m=card]').count()===12);await p.shot('8');
  await p.locator('[data-m=card] [data-m=pic]').first().click();await w(p,900);const bg=await p.evaluate(()=>[...document.querySelectorAll('.art-tst-0')].length);ok(t+'a puzzle in it opens with its picture',bg>0,bg);await p.shot('9');
  ok(t+'no errors',!p.errs.length,p.errs);await p.ctx.close();S.close();}
// Settings > Packs
async function manage(b,size,dark){const S=await serve();const pr=part({farm:14,dogs:9});const p=await open(b,S,size,{prog:pr,sprog:{'farm:0':{easy:1}}},'?nosw',dark),t=p.tag+' Settings: ';const sw=k=>p.locator('[data-pk='+k+'] [role=switch]');
  await settings(p);await p.shot('s0');ok(t+'4 packs, and the new one below',await p.locator('[data-pk]').count()===4&&/Closest: Farm Animals, 10 left/.test(await np(p)),await np(p));
  if(size==='iphone'){const side=await p.evaluate(()=>{const e=document.elementFromPoint(20,200);const s=getComputedStyle(document.querySelector('.ss-page')).boxShadow;return s;});ok(t+'its color fills the sides',/1200px/.test(side),side);}
  await p.locator('[data-pk=dogs] [aria-expanded]').click();await w(p,200);await p.shot('s1');ok(t+'a row opens to its two lines',await p.getByText('Reset Jigsaw Progress…').count()===1);await p.locator('[data-pk=dogs] [aria-expanded]').click();
  S.down=true;await p.locator('[data-np] button').click();ok(t+'no internet: says so',await till(p,async()=>/No internet/.test(await np(p))),await np(p));S.down=false;
  await p.locator('[data-lk]').click();await home(p);ok(t+'Show Locked Packs: a locked 5th card',await cards(p)===5&&await p.getByText('Solve 10 more to open').count()===1);ok(t+'with an arrow',await p.locator('.hnext').count()===1);await p.locator('.hnext').click();await w(p,900);await p.shot('s2');
  await settings(p);S.slow=300;await p.locator('[data-np] button').click();await w(p,900);await p.locator('[data-np]').evaluate(e=>e.scrollIntoView({block:'center'}));await p.shot('s3');ok(t+'a bar while it downloads',await p.locator('[data-np] [role=progressbar]').count()===1);
  await p.locator('[data-np] button').click();await w(p,200);ok(t+'Cancel stops it',await p.locator('[data-np] [role=progressbar]').count()===0&&/Closest: Farm Animals, 10 left/.test(await np(p)));S.slow=20;await p.locator('[data-np] button').click();
  ok(t+'Unlock Now: its own row, on',await till(p,async()=>await p.locator('[data-pk=tst]').count()===1)&&await sw('tst').getAttribute('aria-checked')==='true');
  await sw('sea').click();await p.locator('[data-pk=tst] [aria-expanded]').click();await w(p,300);await p.locator('[data-pk=tst]').evaluate(e=>e.scrollIntoView({block:'center'}));await p.shot('s4');await home(p);
  ok(t+'Sea Creatures off: 4 cards, no arrows',await cards(p)===4&&await p.locator('.pcopen[aria-label="Sea Creatures"]').count()===0&&await p.locator('.harr').count()===0);await p.shot('s5');
  await settings(p);for(const k of ['farm','dogs','pets','tst'])await sw(k).click();ok(t+'the last pack stays on',await sw('tst').getAttribute('aria-checked')==='true');
  await p.locator('[data-pk=tst] [aria-expanded]').click();await p.getByText('Remove Download…').click();await w(p,150);await p.shot('s6');await p.getByText('Yes, Remove').click();await w(p,300);
  ok(t+'removed: offered again here only, other packs back on',/Removed/.test(await np(p))&&await sw('farm').getAttribute('aria-checked')==='true',await np(p));ok(t+'its files are gone',await p.evaluate(()=>caches.has('ss-pack-tst'))===false);await home(p);ok(t+'and Home shows the 4 packs',await cards(p)===4&&await p.locator('.pcard.gift').count()===0);
  ok(t+'no errors',!p.errs.length,p.errs);await p.ctx.close();S.close();}
// With the service worker: the pack works offline, comes back after a restart, and is offered again if the device clears it
async function offline(b){const S=await serve(),t='offline: ';const p=await open(b,S,'ipad',{prog:prog(96),ex:{tst:'gift'}},'');S.two=false;await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>new Promise(r=>{if(navigator.serviceWorker.controller)r();else{navigator.serviceWorker.addEventListener('controllerchange',()=>r());setTimeout(r,3000);}}))).catch(()=>{});
  await w(p,1500);if(await p.locator('.k-start').count())await start(p);
  await p.locator('.pcard.gift .pcopen').click();ok(t+'downloaded',await till(p,async()=>await T(p)==='Your New Pack Is Here!'));await p.getByRole('button',{name:'Later'}).click();await w(p,300);
  S.down=true;await p.reload();await start(p);ok(t+'restart without internet: the pack is there',await p.locator('.pcopen[aria-label="Test Pack"]').count()===1);
  const pic=await p.evaluate(()=>fetch('packs/tst/7.jpg').then(r=>r.ok).catch(()=>false));ok(t+'and so are its pictures',pic);
  await p.evaluate(()=>caches.delete('ss-pack-tst'));await p.reload();await start(p);ok(t+'files cleared by the device: a present again',await p.locator('.pcard.gift').count()===1&&await cards(p)===5);
  ok(t+'no errors',!p.errs.length,p.errs);await p.ctx.close();S.close();}
// A second pack waits for the first; a pack that is off is not needed; Sliders count too
async function rules(b){const S=await serve();S.two=true;let p=await open(b,S,'pc',{prog:part({dogs:12}),sprog:part({farm:24,dogs:12})});ok('rules: one pack with every slider solved earns it',await till(p,async()=>!!(await T(p))));await p.getByRole('button',{name:'Get It'}).click();ok('rules: Play opens it',await till(p,async()=>await T(p)==='Your New Pack Is Here!'));await p.locator('.exgo').click();await w(p,900);ok('rules: the pack screen',await p.locator('h1').first().textContent()==='Test Pack');
  await p.locator('button[aria-label=Back]').click();await w(p,2500);await grab(p);await p.evaluate(()=>{APP._exWait=0;});await w(p,1600);ok('rules: the second pack waits for another full pack',!(await T(p))&&await cards(p)===5);
  await p.evaluate(()=>APP.setState({prog:Object.assign({},APP.S().prog,Object.fromEntries([...Array(24)].map((_,i)=>['farm:'+i,{easy:1}])))}));await w(p,1600);ok('rules: the same pack in the other game counts once',!(await T(p)));
  await p.evaluate(()=>{APP.resetPack('farm','jig');APP.resetPack('farm','sl');});await w(p,300);await p.evaluate(()=>APP.setState({prog:Object.assign({},APP.S().prog,Object.fromEntries([...Array(24)].map((_,i)=>['farm:'+i,{easy:1}])))}));await w(p,1600);ok('rules: nor again after a reset',!(await T(p)));
  await p.evaluate(()=>APP.setState({prog:Object.assign({},APP.S().prog,Object.fromEntries([...Array(12)].map((_,i)=>['tst:'+i,{easy:1}])))}));ok('rules: an extra pack counts like the others',await till(p,async()=>await T(p)==='You Earned a New Pack!'));await p.ctx.close();
  // from before this rule: one surprise downloaded, all four packs solved, so the second one comes; with no full pack, an unlocked one takes nothing away
  p=await open(b,S,'pc',{prog:prog(96),ex:{tst:'got'}});ok('rules: an older save',await till(p,async()=>await T(p)==='You Earned a New Pack!')&&Object.keys(await saved(p,'exFrom')).length===2,await saved(p,'exFrom'));await p.ctx.close();
  p=await open(b,S,'pc',{prog:part({farm:23}),ex:{tst:'got'}});await grab(p);await p.evaluate(()=>APP.setState({prog:Object.assign({},APP.S().prog,{'farm:23':{easy:1}})}));ok('rules: one unlocked by a grown-up takes nothing away',await till(p,async()=>await T(p)==='You Earned a New Pack!'));await p.ctx.close();
  p=await open(b,S,'pc',{prog:part({dogs:24}),off:{dogs:1}});ok('rules: a full pack still counts when it is off',await till(p,async()=>!!(await T(p))));ok('rules: no errors',!p.errs.length,p.errs);await p.ctx.close();S.close();}
// The app as it ships now: no list, no trace
async function none(b){const c=await b.newContext({viewport:{width:1133,height:744}});const S=await serve();const p=await c.newPage();p.setDefaultTimeout(5000);await p.route('**/js/extras-list.js',r=>r.fulfill({contentType:'text/javascript',body:'export const EXTRAS=[];'}));await p.addInitScript(v=>localStorage.setItem('supersolver.app',v),JSON.stringify(Object.assign({prog:prog(96)},BASE)));await p.goto(S.url+'?nosw');await start(p);await w(p,2500);
  ok('no extra packs in the list: Home is as before',!(await T(p))&&await cards(p)===4);await settings(p);ok('and Settings has no New Packs',await p.getByText('New Packs').count()===0&&await p.locator('[data-pk]').count()===4);await c.close();S.close();}
(async()=>{const b=await chromium.launch();const jobs=[()=>story(b,'ipad'),()=>story(b,'iphone'),()=>manage(b,'ipad'),()=>manage(b,'iphone'),()=>offline(b),()=>rules(b),()=>none(b)].concat(OUT?[()=>story(b,'ipad',true),()=>manage(b,'ipad',true)]:[]);
  const only=process.env.ONLY;if(only)jobs.splice(0,jobs.length,{offline:()=>offline(b),rules:()=>rules(b)}[only]);
  let i=0;const run=async()=>{while(i<jobs.length){const j=jobs[i++];try{await j();}catch(e){bad++;console.log('FAIL '+String(e.stack||e).slice(0,400));}}};await Promise.all([run(),run(),run()]);await b.close();console.log(bad?bad+' FAIL':'all ok');process.exit(bad?1:0);})();
