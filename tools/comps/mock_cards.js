// Match card backs mock (Ross 12-16): huge Curious Bird cropped by the card, playing-card look. Options A/B/C are CSS
// injected into a real Match game; the app is not changed. Usage: node mock_cards.js OUTDIR (app on :8766)
const {chromium}=require('playwright');const OUT=process.argv[2];
const OPTS={
 A:`/* A: white playing-card border, inner panel, huge bird cropped */
  .G button .mface:nth-child(2){background:var(--cardEdge)!important;box-shadow:0 6px 14px rgba(0,0,0,.18),inset 0 0 0 1px rgba(0,0,0,.08)!important}
  .G button .mface:nth-child(2)::before{content:'';position:absolute;inset:9px;border-radius:16px;background:var(--panel)}
  .G button .mface:nth-child(2)>span{position:absolute!important;width:230px!important;height:230px!important;left:-14px;top:-8px;opacity:.5!important;clip-path:inset(17px 65px 71px 23px round 16px)}
  .G button .mface:nth-child(1){box-shadow:inset 0 0 0 8px var(--cardEdge),0 6px 14px rgba(0,0,0,.18)!important}`,
 B:`/* B: portrait 3:4 playing card, striped frame, huge bird */
  .G{grid-template-columns:repeat(4,128px)!important;gap:18px 22px!important}
  .G button{width:128px!important;height:172px!important}
  .G button .mface{border-radius:16px!important}
  .G button .mface:nth-child(2){background:var(--cardEdge)!important;box-shadow:0 6px 14px rgba(0,0,0,.18),inset 0 0 0 1px rgba(0,0,0,.08)!important}
  .G button .mface:nth-child(2)::before{content:'';position:absolute;inset:8px;border-radius:10px;background:repeating-linear-gradient(45deg,var(--panel) 0 6px,var(--panel2) 6px 12px)}
  .G button .mface:nth-child(2)::after{content:'';position:absolute;inset:16px;border-radius:6px;background:var(--panel);box-shadow:0 0 0 2px var(--panel2)}
  .G button .mface:nth-child(2)>span{position:absolute!important;z-index:1;width:210px!important;height:210px!important;left:-36px;top:-6px;opacity:.5!important;clip-path:inset(22px 62px 48px 52px round 6px)}
  .G button .mface:nth-child(1){box-shadow:inset 0 0 0 7px var(--cardEdge),0 6px 14px rgba(0,0,0,.18)!important}`,
 D:`/* D (Ross 12-16): B's striped back on a SQUARE card, full bleed to the edges (no white border), huge bird cut by the card edge */
  .G button .mface:nth-child(2){overflow:hidden;background:repeating-linear-gradient(45deg,var(--panel) 0 7px,var(--panel2) 7px 14px)!important;box-shadow:0 6px 14px rgba(0,0,0,.18)!important}
  .G button .mface:nth-child(2)::before{content:'';position:absolute;inset:12px;border-radius:14px;background:var(--panel);box-shadow:0 0 0 2px var(--panel2)}
  .G button .mface:nth-child(2)>span{position:absolute!important;z-index:1;width:310px!important;height:310px!important;left:-64px;top:-84px;opacity:.5!important;clip-path:inset(96px 98px 78px 76px round 14px)}
  .G button .mface:nth-child(1){box-shadow:inset 0 0 0 8px var(--cardEdge),0 6px 14px rgba(0,0,0,.18)!important}`,
 C:`/* C: classic patterned back (diamond lattice), white border, huge white bird silhouette */
  .G button .mface:nth-child(2){background:var(--cardEdge)!important;box-shadow:0 6px 14px rgba(0,0,0,.18),inset 0 0 0 1px rgba(0,0,0,.08)!important}
  .G button .mface:nth-child(2)::before{content:'';position:absolute;inset:9px;border-radius:16px;background:
    linear-gradient(45deg,transparent 46%,rgba(255,255,255,.16) 46% 54%,transparent 54%) 0 0/18px 18px,
    linear-gradient(-45deg,transparent 46%,rgba(255,255,255,.16) 46% 54%,transparent 54%) 0 0/18px 18px,#3E4C6A}
  .G button .mface:nth-child(2)>span{position:absolute!important;width:230px!important;height:230px!important;left:-14px;top:-8px;opacity:.32!important;filter:grayscale(1) brightness(3)!important;clip-path:inset(17px 65px 71px 23px round 16px)}
  .G button .mface:nth-child(1){box-shadow:inset 0 0 0 8px var(--cardEdge),0 6px 14px rgba(0,0,0,.18)!important}`};
(async()=>{const b=await chromium.launch();
for(const mode of ['light','dark']){for(const k of (process.argv[3]||'now,A,B,C,D').split(',')){
 const ctx=await b.newContext({viewport:{width:1133,height:744},deviceScaleFactor:2});const p=await ctx.newPage();
 await p.goto('http://localhost:8766/?nosw');await p.evaluate(m=>{localStorage.clear();localStorage.setItem('supersolver.app',JSON.stringify({lv:2,sl5:1,sl6:1,hd2:1,mu2:1,um1:1,musicDef:false,mode:m,screen:'pack',pack:'farm',game:'match'}));},mode);
 await p.reload();await p.waitForTimeout(1000);const tp=p.locator('.k-start').getByText('Play',{exact:true});if(await tp.count()){await tp.first().click();await p.waitForTimeout(700);await p.locator('button[aria-label="Farm Animals"]').click();await p.waitForTimeout(700);}
 const mt=p.getByRole('radio',{name:/Match/});if(await mt.count())await mt.first().click();await p.waitForTimeout(500);
 await p.getByRole('button',{name:/^Small/}).first().click();
 await p.evaluate(([css,dark])=>{const g=document.querySelector('[aria-label="Match cards"]');g.classList.add('G');const s=document.createElement('style');
   s.textContent=`.G{--cardEdge:${dark?'#E9ECF2':'#FFFFFF'};--panel:${dark?'#2B3754':'#E6EAF1'};--panel2:${dark?'#3A4A6E':'#C7D0DF'}}`+css;document.head.appendChild(s);},[OPTS[k]||'',mode==='dark']);
 await p.waitForTimeout(4800);
 const cards=p.locator('[aria-label="Match cards"] button');await cards.nth(0).click();await p.waitForTimeout(150);await cards.nth(5).click();await p.waitForTimeout(700);
 await p.screenshot({path:`${OUT}/cards-${k}-${mode}.png`});console.log(k,mode);await ctx.close();}}
await b.close();})();
