// Checks that the base colors in js/Main.js (TV for kid screens, PST for grown-up screens) are Graykit's (graykit/tokens.json).
// Usage (repo root): node tools/tests/graykit-tokens.js
const fs=require('fs');
const tok=JSON.parse(fs.readFileSync('graykit/tokens.json','utf8'));
const G={light:{},dark:{}};for(const t of tok.color.tokens.concat(tok.shadow.tokens)){G.light[t.name]=t.value.light;G.dark[t.name]=t.value.dark;}
const src=fs.readFileSync('js/Main.js','utf8');
const obj=(name)=>{const a=src.indexOf('const '+name+'=');const b=src.indexOf('};',a);return Function('return '+src.slice(a+name.length+7,b+1))();};
const TV=obj('TV'),PST=obj('PST');
// app key -> Graykit token
const KID={bgFlat:'bg',page:'sheet',card:'card',ink:'ink',muted:'muted',faint:'faint-mark',line:'line',soft:'soft',chip:'go-soft',chipInk:'go-text'};
const KIDLIGHT={sh:'elev-2'},KIDDARK={track:'tab',good:'go-text',sh:'elev-2'};
const BOTH={toggle:'icon-bg'};
const SET={ink:'ink',inv:'inv',muted:'muted',faint:'faint',sheet:'sheet',bg:'bg',soft:'soft',line:'line',card:'card'};
let bad=0;const chk=(where,m,have,mode)=>{for(const k in m){const want=G[mode][m[k]];const got=have[k];if(String(got).toUpperCase().replace(/\s/g,'')!==String(want).toUpperCase().replace(/\s/g,'')){bad++;console.log('MISMATCH',where,mode,k,got,'vs',m[k],want);}}};
for(const mode of ['light','dark']){chk('TV',KID,TV[mode],mode);chk('TV',mode==='light'?KIDLIGHT:KIDDARK,TV[mode],mode);chk('TV',BOTH,TV[mode],mode);chk('PST',SET,PST[mode],mode);}
const dg=TV.dark.bg;for(const k of ['bg-glow','bg','bg-deep'])if(!dg.includes(G.dark[k])){bad++;console.log('MISMATCH dark gradient lacks',k);}
console.log(bad?bad+' mismatches':'All base colors match Graykit tokens');process.exit(bad?1:0);
