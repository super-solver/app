// Slider Hint solver (Ross 12-16 idea, mock stage): works like a person. It finishes the top rows left to right, then the last two rows column by column,
// and never moves a tile that is already locked in. Each step is a breadth-first search over the empty square plus only the tiles being placed
// (one tile; the last two of a row or a column pair together; everything once 2 x 2 is left), so a 5 x 5 stays small.
// cells[i] = home index of the tile now in cell i; C*R-1 is the empty square. Returns {slides:[cell the tile leaves], goal:[tiles placed], full} for the next step.
function stages(C,R){const at=(r,c)=>r*C+c,out=[];
  for(let r=0;r<R-2;r++){for(let c=0;c<C-2;c++)out.push([at(r,c)]);out.push([at(r,C-2),at(r,C-1)]);}
  for(let c=0;c<C-2;c++)out.push([at(R-2,c),at(R-1,c)]);
  out.push([at(R-2,C-2),at(R-2,C-1),at(R-1,C-2)]);return out;}
function nextStep(cells,C,R){const L=C*R,locked=new Uint8Array(L);
  for(const goal of stages(C,R)){if(goal.every(h=>cells[h]===h)){goal.forEach(h=>{locked[h]=1;});continue;}
    const k=goal.length,s0=[cells.indexOf(L-1),...goal.map(h=>cells.indexOf(h))];
    const key=s=>{let n=0;for(let i=0;i<=k;i++)n=n*L+s[i];return n;};
    const from=new Map([[key(s0),null]]),q=[s0];
    for(let i=0;i<q.length;i++){const s=q[i];let ok=true;for(let j=0;j<k;j++)if(s[j+1]!==goal[j]){ok=false;break;}
      if(ok){const slides=[];let e=from.get(key(s));while(e){slides.push(e[1]);e=from.get(e[0]);}return {slides:slides.reverse(),goal:goal,seen:from.size};}
      const g=s[0],r=Math.floor(g/C),c=g%C,ks=key(s);
      for(const n of [r>0?g-C:-1,r<R-1?g+C:-1,c>0?g-1:-1,c<C-1?g+1:-1]){if(n<0||locked[n])continue;const t=s.slice();t[0]=n;for(let j=1;j<=k;j++)if(t[j]===n)t[j]=g;const kt=key(t);if(!from.has(kt)){from.set(kt,[ks,n]);q.push(t);}}}
    return null;}
  return {slides:[],goal:[],seen:0};}
function slide(cells,n,L){const a=cells.slice(),g=a.indexOf(L-1);a[g]=a[n];a[n]=L-1;return a;}
// One hint: carry on step by step until at least 5 slides are played, stopping early at 5 or more when a tile lands, never past 7.
function hint(cells,C,R){const L=C*R,out=[];let a=cells,landed=[],seen=0;
  while(out.length<5){const s=nextStep(a,C,R);if(!s)return null;if(!s.slides.length)break;seen=Math.max(seen,s.seen);const take=s.slides.slice(0,7-out.length);
    for(const n of take){a=slide(a,n,L);out.push(n);}if(take.length===s.slides.length)landed=landed.concat(s.goal);}
  return {slides:out,cells:a,landed:landed,seen:seen};}
if(typeof module!=='undefined')module.exports={nextStep,slide,hint};
