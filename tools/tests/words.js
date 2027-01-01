// Wording rules for app text and the parent guide (Ross 12-23). Reads the files; no browser or server. Run: node tools/tests/words.js
// "Grown-Up(s)" in titles, buttons and labels, "grown-up(s)" inside sentences, always hyphenated; never "parent" or "adult" in the app;
// "Medium", never "Med"; never "AI". Never "tap", "click" or "touch" (Ross 12-29): "Use the X button", "Turn on", "Select"; "Hold" and "drag" are fine.
// Never "press" either (Graykit 0.1.11), except for a physical button: "press the top button". A setting that controls a gesture may name it.
const fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');let bad=0;
const check=(file,text,rules)=>text.split('\n').forEach((l,i)=>rules.forEach(([re,why])=>{const m=l.match(re);if(m){bad++;console.log('FAIL '+file+':'+(i+1)+' "'+l.slice(Math.max(0,m.index-30),m.index+40)+'" '+why);}}));
// Comments are not app text. Newlines stay, so line numbers are right.
const code=t=>t.replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g,c=>c.replace(/[^\n]/g,' ')).replace(/(^|[\s;{}),])\/\/.*$/gm,'$1');
const both=[[/grown ups?\b|grownups?\b/i,'needs the hyphen'],[/Grown-ups\b/,'Grown-Ups'],[/\bMed\b/,'Medium'],[/\bAI\b/,'no "AI"']];
const gest=/\b(double-|triple-)?(tap|click|touch)(s|es|ped|ping|ed|ing)?\b/i;
const press=/\b(double-|triple-)?press(es|ed|ing)?\b(?! the (top button|side button|$))/i;
const app=both.concat([[/Grown-up\b/,'Grown-Up'],[/grown-Up/,'Grown-Up or grown-up'],[/>[^<>{}$]*\b(parents?|adults?)\b|'[^'<>{}=]*\b(parents?|adults?)\b[^'<>{}=]*'|aria-label="[^"]*\b(parents?|adults?)\b/i,'grown-up']]);
for(const f of ['index.html','manifest.webmanifest','manifest.json'].concat(fs.readdirSync(root+'/js').filter(f=>f.endsWith('.js')).map(f=>'js/'+f))){if(fs.existsSync(root+'/'+f))check(f,code(fs.readFileSync(root+'/'+f,'utf8')),app);}
// App text only: quoted strings with a space or a capital, aria labels and text between tags. Event names and code keys ('click', 'Double-Tap') are not shown.
for(const f of ['js/Main.js','js/backup.js','js/busy.js','js/keyboard.js','js/app.js','js/extraswin.js','js/extras.js','js/extras-list.js','js/best.js','index.html','manifest.webmanifest']){code(fs.readFileSync(root+'/'+f,'utf8')).split('\n').forEach((l,i)=>{const T=[/'(?:[^'\\\n]|\\.)*'/g,/"(?:[^"\\\n]|\\.)*"/g,/[>}][^<>{}$]+(?=<|\$\{)/g].flatMap(re=>l.match(re)||[]).filter(t=>(gest.test(t)||press.test(t.replace(/<$/,'').replace(/\$\{$/,'')))&&(/^[^=;(){}]*$/.test(t.slice(1,-1)))&&(/[A-Za-z] [A-Za-z]/.test(t))&&!/-webkit-tap/.test(t));T.forEach(t=>{bad++;console.log('FAIL '+f+':'+(i+1)+' '+t.slice(0,90)+' no "tap", "click", "touch" or "press"');});});}
const guide='docs/PARENT-GUIDE.md';check(guide,fs.readFileSync(root+'/'+guide,'utf8'),both.concat([[/^#.*[Gg]rown-up/,'Grown-Up in a heading'],[gest,'no "tap", "click" or "touch"'],[press,'no "press", except for a physical button']]));
console.log(bad?bad+' FAIL':'all ok');process.exit(bad?1:0);
