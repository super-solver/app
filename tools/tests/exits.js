// 0.5.1 (Ross 12-27): no layout hitch on any way out of a screen, at iPad and desktop size. On every frame of the change the picture of the old
// screen must sit exactly where that screen was, same size, same button colors; nothing may stay behind to bend the next change (in 0.5.0 a zoom
// left over from opening a pack made the next Back jump); nothing slides sideways or grows out of a card. App on :8765 (or PORT).
const {chromium}=require('playwright');let bad=0;const ok=(c,t,x)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',t,c||x===undefined?'':JSON.stringify(x).slice(0,400));};
const click=(s)=>`document.querySelector('div:not(.fxl) > .kid ${s}, div:not(.fxl) > .kid${s}').click()`,BACK=click('button[aria-label=Back]');
const home="APP.setState({screen:'home'})",farm=click('[data-k=farm] .pcopen');
const pack=(g)=>`APP.setState({screen:'pack',pack:'farm',game:'${g}'})`;
const CASES=[['My Puzzles back to Home',[home,farm,home,click('[data-k=mine]')],BACK],['Farm back to Home',[home,farm],BACK],
 ['Jigsaw back',[home,farm,"APP.enter('farm:1','easy')"],BACK],['Slider back',[pack('sliders'),"APP.senter('farm:1','med')",4500],BACK],['Match back',[pack('match'),"APP.mstart('small')",3600],BACK],
 ['Solved back',[pack('jigsaw'),"APP.enter('farm:1','easy')","APP.solve()",400],BACK],['Next Puzzle',[pack('jigsaw'),"APP.enter('farm:1','easy')","APP.solve()",400],"APP.renderVals().nextPuzzle()"],
 ['Next Puzzle in another pack',[pack('jigsaw'),"APP.enter('farm:1','easy')","APP.solve()"],"APP.enter('dogs:0','easy','dogs')"],
 ['Open a pack',[home],farm],['Open a puzzle',[pack('jigsaw')],"APP.enter('farm:1','easy')"],['Last piece to Solved',[pack('jigsaw'),"APP.enter('farm:1','easy')"],"APP.solve()"],['Tabs',[pack('jigsaw')],"APP.setState({game:'sliders'})"]];
const run=async(b,size,[name,pre,go])=>{const p=await b.newPage({viewport:size});p.on('pageerror',e=>ok(false,name+' page error '+e.message));
 await p.goto('http://localhost:'+(process.env.PORT||8765)+'/?nosw');await p.evaluate(()=>localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl3:1,sl5:1,sl6:1,hd2:1,mu2:1,um1:1,p24:1,cl:{farm:1,dogs:1,pets:1,sea:1},ex:{dino:'rm',ldragon:'rm',farmc:'rm',dogsc:'rm',petsc:'rm',seac:'rm'},mode:'light',musicDef:false,sfx:false,slideNudge:false,allUnlocked:true,bank:9,matchOn:{farm:1}})));await p.reload();await p.waitForTimeout(900);
 await p.evaluate(()=>{const s=document.getElementById('stage');for(const k in s){const v=s[k];if(v&&v.__k){const q=[v];while(q.length){const n=q.shift();if(n&&n.__c&&n.__c.renderVals){window.APP=n.__c;return;}if(n&&n.__k)q.push(...n.__k);}}}});
 for(const x of pre){if(typeof x==='number')await p.waitForTimeout(x);else{await p.evaluate(x=>{eval(x);},x);await p.waitForTimeout(1100);}}
 const r=await p.evaluate(go=>new Promise(res=>{
  const live=()=>document.querySelector('div:not(.fxl) > .kid'),box=e=>{const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round);};
  const look=k=>[box(k),...[...k.querySelectorAll('.hdr > button,[data-m=frame],[data-m=board],[data-m=tray],[data-m=strip],[data-m=grid],[data-m=panel],[data-m=pic],[data-m=card]')].map(e=>[...box(e),e.matches('.hdr > button')?getComputedStyle(e).backgroundColor:''])];
  const was=JSON.stringify(look(live())),out={frames:0,moved:0,bent:0,slid:0,seen:0};const de=document.documentElement,t0=performance.now();eval(go);
  const f=()=>{out.frames++;const g=document.querySelector('.fxl > .kid');if(g){out.seen++;if(JSON.stringify(look(g))!==was)out.moved++;}
   if(document.getAnimations().some(a=>(a.effect.pseudoElement||'').includes('view-transition'))){out.seen++;for(const w of ['old','new']){const s=getComputedStyle(de,'::view-transition-'+w+'(root)');if((s.transform!=='none'&&s.transform!=='')||(s.clipPath&&s.clipPath!=='none'))out.bent++;}}
   for(const a of document.getAnimations())if(a.constructor===Animation&&a.effect.target&&!a.effect.target.closest('[data-m=grid]'))for(const k of a.effect.getKeyframes()){const x=/translateX\((-?[\d.]+)/.exec(k.transform||'')||/translate\((-?[\d.]+)/.exec(k.transform||'');if(x&&Math.abs(+x[1])>20)out.slid++;}
   if(performance.now()-t0<1250)requestAnimationFrame(f);else{const k=live();out.rest=look(k).length;out.left=document.querySelector('.fxl').children.length+document.getAnimations().filter(a=>a.constructor===Animation&&!a.effect.target?.closest('.bob')).length;const end=JSON.stringify(look(k));setTimeout(()=>{out.settled=JSON.stringify(look(live()))===end;res(out);},300);}};f();}),go);
 const n=`${name} ${size.width}x${size.height}: `;ok(r.seen>0&&!r.moved,n+'the old screen stays put while it fades',r);ok(!r.bent,n+'the browser fade is not bent or cut',r);ok(!r.slid,n+'nothing slides sideways',r);ok(!r.left&&r.settled,n+'at rest, nothing left behind',r);await p.close();};
(async()=>{const b=await chromium.launch();const jobs=[];for(const s of [{width:1133,height:744},{width:1600,height:860}])for(const c of CASES)jobs.push([s,c]);
 await Promise.all([0,1,2,3].map(async()=>{while(jobs.length){const [s,c]=jobs.shift();await run(b,s,c).catch(e=>ok(false,c[0]+' '+e.message));}}));
 await b.close();console.log(bad?'FAILED':'ALL PASS');process.exit(bad?1:0);})();
