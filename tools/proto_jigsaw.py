# Super Solver: put real jigsaw pieces (from jigsaw.py's pieces.json) into the canvas prototype's puzzle screen.
# Usage: python3 -I proto_jigsaw.py Prototype.dc.html PUZZLE=pieces.json=ART_BLOB_URL [PUZZLE=...]
#   PUZZLE is the prototype's puzzle id, e.g. farm:0 (Cow), farm:1 (Pig). Run it on the ORIGINAL file, with every puzzle that has art.
# Edits Prototype.dc.html in place:
#   - each listed puzzle shows its own picture (board-size, 1520 x 1140) and its own piece shapes
#   - the board shows piece outlines and the placed pieces in their real shapes
#   - the tray on the right lists every loose piece; press and hold (mouse: press) to pick one up, drag, let go
#     near its spot to snap (Low / Medium / High = 15 / 30 / 50% of a piece width), anywhere else to put it back
# Puzzles with no picture yet use the first puzzle's shapes and show their tint colour.
import sys, json, re
P = sys.argv[1]
PUZ = [a.split('=', 2) for a in sys.argv[2:]]          # [(id, pieces.json, blob)]
h = open(P, encoding='utf-8').read()
cls = lambda pid: 'art art-' + pid.replace(':', '-')

def must(old, new, count=1):
    global h
    n = h.count(old)
    if n != count: sys.exit(f'expected {count} match(es), found {n}: {old[:80]!r}')
    h = h.replace(old, new)

# 1. picture
rules = ''.join('.art-%s{background-image:url(%s)}' % (pid.replace(':', '-'), blob) for pid, _, blob in PUZ) + '@keyframes pcsel{0%,100%{scale:1.14}50%{scale:1.2}}'
h, n = re.subn(r'\.art\{background-image:url\(/_blob/[0-9a-f]+\);', rules + '.art{', h)
if n != 1: sys.exit('art rule not found')

# 2. board + tray markup
start = h.index('<div style="width: 760px; height: 570px; position: relative; border-radius: 6px; background: var(--boardBg); overflow: hidden">')
end = h.index('</div>\n</div></div></sc-if>', start)
PIECE = ("background-color: {{pzTint}}; background-size: 760px 570px; background-position: {{%s.bp}}; "
         "clip-path: path('{{%s.dl}}'); -webkit-clip-path: path('{{%s.dl}}')")
board = f'''<div ref="{{{{boardRef}}}}" style="width: 760px; height: 570px; position: relative; border-radius: 6px; background: var(--boardBg); overflow: hidden">
<div class="{{{{pzArt}}}}" aria-hidden="true" style="position: absolute; inset: 0; background-color: {{{{pzTint}}}}; opacity: {{{{guideOp}}}}; transition: opacity .6s ease"></div>
<svg aria-hidden="true" width="760" height="570" viewBox="0 0 760 570" style="position: absolute; left: 0; top: 0; opacity: {{{{outlineOp}}}}; transition: opacity .6s ease"><path d="{{{{outlineD}}}}" style="fill: none; stroke: var(--grid); stroke-width: 2px; stroke-linejoin: round"></path></svg>
<sc-for list="{{{{onBoard}}}}" as="x" hint-placeholder-count="0"><div class="{{{{x.cls}}}}" aria-hidden="true" style="position: absolute; left: {{{{x.l}}}}; top: {{{{x.t}}}}; width: {{{{x.w}}}}; height: {{{{x.h}}}}; {PIECE % ('x','x','x')}"></div></sc-for>
<div aria-hidden="true" style="position: absolute; inset: 0; border-radius: 6px; box-shadow: inset 0 0 0 2px var(--grid); pointer-events: none"></div>
</div>
</div>
<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; border-radius: 32px; background: var(--tray); box-shadow: var(--trayIn); overflow: hidden">
<span style="flex: none; height: 46px; display: flex; align-items: flex-end; justify-content: center; font-size: 15px; font-weight: 600; color: var(--muted)">{{{{leftLabel}}}}</span>
<div style="flex: 1; min-height: 0; position: relative">
<div class="noscroll" onClick="{{{{traySpace}}}}" style="position: absolute; inset: 0; overflow-x: hidden; overflow-y: auto; touch-action: pan-y; display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 12px 0 20px; box-sizing: border-box">
<sc-for list="{{{{tray}}}}" as="x" hint-placeholder-count="4"><div style="width: 100%; flex: none; display: flex; align-items: center; justify-content: center; gap: 6px"><sc-if value="{{{{x.sel}}}}"><button onClick="{{{{x.ccw}}}}" aria-label="Turn anticlockwise" style="width: 48px; height: 48px; flex: none; border-radius: 24px; background: var(--card); box-shadow: var(--sh); color: var(--ink); display: flex; align-items: center; justify-content: center"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v5h5M4.5 9A8 8 0 1 1 6 17.5" style="fill: none; stroke: currentColor; stroke-width: 2.6px; stroke-linecap: round; stroke-linejoin: round"></path></svg></button></sc-if><button onPointerDown="{{{{x.down}}}}" onDragStart="{{{{noDrag}}}}" draggable="false" aria-label="{{{{x.aria}}}}" style="width: {{{{x.bw}}}}; height: {{{{x.bh}}}}; flex: none; position: relative; opacity: {{{{x.op}}}}; transform: rotate({{{{x.rot}}}}); scale: {{{{x.sc}}}}; animation: {{{{x.anim}}}}; transition: transform .2s ease, scale .2s ease; z-index: {{{{x.z}}}}; filter: drop-shadow(0 4px 5px rgba(40,30,20,0.32)); cursor: grab; touch-action: pan-y; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; -webkit-user-drag: none"><span class="{{{{x.cls}}}}" style="position: absolute; left: 0; top: 0; width: {{{{x.w}}}}; height: {{{{x.h}}}}; transform: scale({{{{x.s}}}}); transform-origin: 0 0; {PIECE % ('x','x','x')}"></span></button><sc-if value="{{{{x.sel}}}}"><button onClick="{{{{x.cw}}}}" aria-label="Turn clockwise" style="width: 48px; height: 48px; flex: none; border-radius: 24px; background: var(--card); box-shadow: var(--sh); color: var(--ink); display: flex; align-items: center; justify-content: center"><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4v5h-5M19.5 9A8 8 0 1 0 18 17.5" style="fill: none; stroke: currentColor; stroke-width: 2.6px; stroke-linecap: round; stroke-linejoin: round"></path></svg></button></sc-if></div></sc-for>
</div>
</div>
</div>
</div>
<sc-if value="{{{{dragOn}}}}"><div ref="{{{{floatRef}}}}" aria-hidden="true" style="position: absolute; z-index: 60; left: {{{{fl.l}}}}; top: {{{{fl.t}}}}; width: {{{{fl.w}}}}; height: {{{{fl.h}}}}; pointer-events: none; transform: rotate({{{{fl.rot}}}}); filter: drop-shadow(0 12px 14px rgba(40,30,20,0.38))"><div class="{{{{fl.cls}}}}" style="width: 100%; height: 100%; {PIECE % ('fl','fl','fl')}"></div></div></sc-if>
'''
h = h[:start] + board + h[end + len('</div>\n</div>'):]

# 3. shapes for the script
SH = {}
for pid, J, _ in PUZ:
    data = json.load(open(J))
    S = {lev: [{'id': p['id'], 'x': p['x'], 'y': p['y'], 'w': p['w'], 'h': p['h'], 'dl': re.sub(r'\.0(?=[ ,]|$)', '', p['dLocal'])} for p in L['pieces']]
         for lev, L in data['levels'].items()}
    SH[pid] = S
ART = {pid: cls(pid) for pid, _, _ in PUZ}
must('const PERM={};', 'const SHAPES=' + json.dumps(SH, separators=(',', ':')) + ';\nconst ART=' + json.dumps(ART) + ';\nconst DEFSH=' + json.dumps(PUZ[0][0]) + ';\nfunction shp(id,d){const L=(SHAPES[id]||SHAPES[DEFSH])[d==\'star\'?\'hard\':d];if(!L[0].d)L.forEach(p=>{let k=0;p.d=p.dl.replace(/-?[0-9.]+/g,n=>{const v=(+n)+(k++%2?p.y:p.x);return String(Math.round(v*10)/10);});});return L;}\nconst SNAP={Low:0.15,Medium:0.3,High:0.5};\nconst PERM={};')
# which puzzles have a picture
must("tint:pk.tints[i],art:id==='farm:0'};}", "tint:pk.tints[i],art:ART[id]||''};}")
must("artCls:id==='farm:0'?'art':'',tint:pk.tints[i],ph:id==='farm:0'?'':nm+' picture'", "artCls:ART[id]||'',tint:pk.tints[i],ph:ART[id]?'':nm+' picture'")
must("v.pzArt=P.art?'art':'';", "v.pzArt=P.art;")

# 4. placing pieces: st.placed[key] is now a set of piece ids
must("  place(){const st=this.S();const k=this.key();const D=DIFFS[this.curDiff()];const tot=D.c*D.r;const n=Math.min(tot,(st.placed[k]||0)+1);const pl=Object.assign({},st.placed);pl[k]=n;this.setState({placed:pl});this.sfx('place');if(n>=tot)setTimeout(()=>this.solve(),450);}",
"""  place(){const st=this.S();const k=this.key();const got=st.placed[k]||{};const sh=shp(st.pid,this.curDiff());const o=this.sess(k,sh.length).order;for(let i=0;i<o.length;i++){if(!got[sh[o[i]].id]){this.placeId(sh[o[i]].id);return;}}}
  placeId(pid){const st=this.S();const k=this.key();const tot=shp(st.pid,this.curDiff()).length;const got=Object.assign({},st.placed[k]||{});got[pid]=1;const pl=Object.assign({},st.placed);pl[k]=got;this.setState({placed:pl,drag:null});this.sfx('place');if(Object.keys(got).length>=tot)setTimeout(()=>this.solve(),450);}
  artPt(cx,cy){const r=this._root.getBoundingClientRect();const k=r.width/1133||1;return {x:(cx-r.left)/k,y:(cy-r.top)/k};}
  pickDown(pc,e){if(e.button>0||this.S().drag)return;const sx=e.clientX,sy=e.clientY,last={x:sx,y:sy};
    const star=this.curDiff()==='star',mouse=e.pointerType==='mouse';let moved=0;
    const stop=()=>{clearTimeout(this._ht);window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',stop);};
    const go=()=>{stop();this.startDrag(pc,last);};
    const mv=(ev)=>{last.x=ev.clientX;last.y=ev.clientY;moved=Math.max(moved,Math.hypot(ev.clientX-sx,ev.clientY-sy));if(moved>10){if(mouse)go();else stop();}};
    const up=()=>{stop();if(star&&moved<=10){const cur=this.S().rsel;this.setState({rsel:cur===pc.id?null:pc.id});}};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',stop);
    if(mouse)e.preventDefault();
    this._ht=setTimeout(go,mouse&&!star?0:180);}
  sess(k,n){this._sess=this._sess||{};let o=this._sess[k];if(!o||o.order.length!==n){const a=[];for(let i=0;i<n;i++)a.push(i);for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}const rots=a.map(()=>[90,180,270][Math.floor(Math.random()*3)]);o=this._sess[k]={order:a,rots:rots};}return o;}
  rotOf(pid){const st=this.S();const k=this.key();const r=(st.rot||{})[k]||{};if(r[pid]!==undefined)return r[pid];const sh=shp(st.pid,'star');const i=sh.findIndex(p=>p.id===pid);return this.sess(k,sh.length).rots[i];}
  resetPuzzle(){const st=this.S();const k=this.key();const pl=Object.assign({},st.placed);delete pl[k];const rt=Object.assign({},st.rot||{});delete rt[k];if(this._sess)delete this._sess[k];this.setState({placed:pl,rot:rt,drag:null,rsel:null});this.sfx('turn');}
  turn(pid,by){const st=this.S();const k=this.key();const all=Object.assign({},st.rot||{});const r=Object.assign({},all[k]||{});r[pid]=this.rotOf(pid)+by;all[k]=r;this.setState({rot:all});this.sfx('turn');}
  startDrag(pc,pt){if(!this._root)return;this._dpc=pc;this._dp=this.artPt(pt.x,pt.y);
    this._mv=(ev)=>{this._dp=this.artPt(ev.clientX,ev.clientY);this.moveFloat();};
    this._up=(ev)=>{this.endDrag(ev.type==='pointerup');};
    this._tm=(ev)=>{ev.preventDefault();};
    window.addEventListener('pointermove',this._mv);window.addEventListener('pointerup',this._up);window.addEventListener('pointercancel',this._up);window.addEventListener('touchmove',this._tm,{passive:false});
    this.setState({drag:{id:pc.id},rsel:null});}
  moveFloat(){const el=this._fl,pc=this._dpc,p=this._dp;if(!el||!pc||!p)return;el.style.left=(p.x-pc.w/2)+'px';el.style.top=(p.y-pc.h/2)+'px';}
  endDrag(ok){window.removeEventListener('pointermove',this._mv);window.removeEventListener('pointerup',this._up);window.removeEventListener('pointercancel',this._up);window.removeEventListener('touchmove',this._tm);
    const pc=this._dpc,p=this._dp;this._dpc=null;let hit=false;
    if(ok&&pc&&p&&this._board&&this._root){const rr=this._root.getBoundingClientRect(),b=this._board.getBoundingClientRect();const k=rr.width/1133||1;
      const bx=p.x-(b.left-rr.left)/k,by=p.y-(b.top-rr.top)/k;const D=DIFFS[this.curDiff()];const cw=760/D.c;
      hit=(this.curDiff()!=='star'||((this.rotOf(pc.id)%360)+360)%360===0)&&Math.hypot(bx-(pc.x+pc.w/2),by-(pc.y+pc.h/2))<=(SNAP[this.S().snap]||0.5)*cw;}
    if(hit)this.placeId(pc.id);else this.setState({drag:null});}""")

must("if(kind==='place'){", "if(kind==='turn'){this.note(660,t,0.12,0.06);}else if(kind==='place'){")
must("componentWillUnmount(){this.stopMusic();clearInterval(this._gt);}",
     "componentWillUnmount(){this.stopMusic();clearInterval(this._gt);clearTimeout(this._ht);if(this._mv){window.removeEventListener('pointermove',this._mv);window.removeEventListener('pointerup',this._up);window.removeEventListener('pointercancel',this._up);window.removeEventListener('touchmove',this._tm);}}")
must("if(!this.rootRef){this.rootRef=(el)=>{this._root=el;};",
     "if(!this.rootRef){this.rootRef=(el)=>{this._root=el;};this.boardRef=(el)=>{this._board=el;};this.floatRef=(el)=>{this._fl=el;this.moveFloat();};")
must("const v={rootRef:this.rootRef,", "const v={rootRef:this.rootRef,boardRef:this.boardRef,floatRef:this.floatRef,")

# 5. puzzle screen values
must("const tot=D.c*D.r;const placed=st.placed[id+'|'+d]||0;",
     "const SHp=shp(id,d);const tot=SHp.length;const got=st.placed[id+'|'+d]||{};const placed=Object.keys(got).length;")
old_cells = h[h.index("    v.gridCols='repeat('"):h.index("    v.leftLabel=")]
new_cells = """    const art=P.art;v.outlineD=SHp.map(p=>p.d).join(' ');
    v.onBoard=SHp.filter(p=>got[p.id]).map(p=>({cls:P.art?P.art+' cellin':'cellin',l:p.x+'px',t:p.y+'px',w:p.w+'px',h:p.h+'px',bp:(-p.x)+'px '+(-p.y)+'px',dl:p.dl}));
    v.fadeNote='';if(oL||gL)v.pzSub+=' · '+(oL?'Helpers faded away. You can do it!':'Guide picture faded away');
    const dr=st.drag;const order=this.sess(id+'|'+d,tot).order;v.tray=[];for(let i=0;i<tot;i++){const p=SHp[order[i]];if(got[p.id])continue;const s=Math.min(1,150/p.w);
      v.tray.push({cls:art,s:s,bw:(p.w*s).toFixed(1)+'px',bh:(p.h*s).toFixed(1)+'px',w:p.w+'px',h:p.h+'px',bp:(-p.x)+'px '+(-p.y)+'px',dl:p.dl,aria:'Puzzle piece',
        op:dr&&dr.id===p.id?0:1,rot:d==='star'?this.rotOf(p.id)+'deg':'0deg',sel:d==='star'&&st.rsel===p.id,sc:d==='star'&&st.rsel===p.id?'1.14':'1',anim:d==='star'&&st.rsel===p.id?'pcsel 1.6s ease-in-out .2s infinite':'none',z:d==='star'&&st.rsel===p.id?'2':'auto',ccw:()=>this.turn(p.id,-90),cw:()=>this.turn(p.id,90),down:(e)=>this.pickDown(p,e)});}
    v.traySpace=(e)=>{if(e.target===e.currentTarget&&this.S().rsel)this.setState({rsel:null});};
    v.noDrag=(e)=>{e.preventDefault();};v.dragOn=!!dr;const dp=dr&&SHp.find(p=>p.id===dr.id);const pt=this._dp||{x:0,y:0};
    v.fl=dp?{cls:art,l:(pt.x-dp.w/2)+'px',t:(pt.y-dp.h/2)+'px',w:dp.w+'px',h:dp.h+'px',bp:(-dp.x)+'px '+(-dp.y)+'px',dl:dp.dl,rot:d==='star'?this.rotOf(dp.id)+'deg':'0deg'}:{cls:'',l:'0px',t:'0px',w:'0px',h:'0px',bp:'0px 0px',dl:'',rot:'0deg'};
"""
h = h.replace(old_cells, new_cells)
must("const cw=760/D.c,ch=570/D.r;const order=perm(tot);const set={};for(let i=0;i<placed;i++)set[order[i]]=1;\n", "")
# leaving the puzzle mid-drag drops the piece back
must("enter(id,d){const st=this.S();", "enter(id,d){const st=this.S();if(st.drag||st.rsel)this.setState({drag:null,rsel:null});")

# 6. Ross 12-12: cleaner piece-outline icon (solid edge piece, no dashes)
OLDP='<path d="M4 4h6a2 2 0 1 1 4 0h6v6a2 2 0 1 0 0 4v6h-6a2 2 0 1 0-4 0H4v-6a2 2 0 1 1 0-4z" style="fill: none; stroke: currentColor; stroke-width: 2px; stroke-dasharray: 3 2.4; stroke-linejoin: round"></path>'
NEWP='<path d="M4 6h4.5a2.5 2.5 0 1 1 5 0H18v4.5a2.5 2.5 0 1 1 0 5V20H4z" style="fill: none; stroke: currentColor; stroke-width: 2px; stroke-linejoin: round"></path>'
must(OLDP, NEWP, 2)
# 7. secret: hold the puzzle Back button 3 s to reset this puzzle level; a normal tap leaves and keeps progress
_i = h.index('<sc-if value="{{isPuzzle}}">'); _j = h.index('<button onClick="{{goPack}}" aria-label="Back"', _i)
h = h[:_j] + '<button onClick="{{backClick}}" onPointerDown="{{backDown}}" onPointerUp="{{backUp}}" onPointerLeave="{{backUp}}" onContextMenu="{{noDrag}}" aria-label="Back"' + h[_j+len('<button onClick="{{goPack}}" aria-label="Back"'):]
must("goPack:()=>this.setState({screen:'pack',fin:null}),",
 "goPack:()=>this.setState({screen:'pack',fin:null}),backDown:()=>{clearTimeout(this._bt);this._bReset=false;this._bt=setTimeout(()=>{this._bReset=true;this.resetPuzzle();},3000);},backUp:()=>{clearTimeout(this._bt);},backClick:()=>{clearTimeout(this._bt);if(this._bReset){this._bReset=false;return;}this.setState({screen:'pack',fin:null,drag:null,rsel:null});},")
open(P, 'w', encoding='utf-8').write(h)
print('ok', len(h))
