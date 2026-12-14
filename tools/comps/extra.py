# Two hand-built boards for the design canvas: Pictures (every built-in puzzle picture, from css/art.css)
# and Notes (what the static comps can't show). Usage: python3 extra.py SNAPDIR BLOBS.json VERSION
import json,sys,re
D,B,VER=sys.argv[1],json.load(open(sys.argv[2])),sys.argv[3]
src=open('/home/user/app/js/Main.js').read()
packs=re.findall(r"\{k:'(\w+)',name:'([^']+)',at:\d+,items:\[([^\]]+)\]",src)
art=dict(re.findall(r'\.art-([a-z]+-\d+)\{background-image:url\(\.\./art/([\w-]+\.jpg)\)',open('/home/user/app/css/art.css').read()))
def page(title,body,bg='#EDEAE5'):
  faces=''.join(f"@font-face{{font-family:'Jost';font-weight:{w};src:url({B[f'jost-{w}.woff2']}) format('woff2')}}\n" for w in (500,600,700))
  return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title><script src="./support.js"></script></head>
<body><x-dc><helmet><style>{faces}body{{margin:0;background:{bg}}}</style></helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":744}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>
'''
rows=''
for k,name,items in packs:
  names=re.findall(r"'([^']+)'",items)
  cells=''.join(f'<div style="display:flex;flex-direction:column;gap:4px"><div style="width:140px;height:105px;border-radius:10px;background:url({B[art[k+"-"+str(i)]]}) center/cover;box-shadow:0 1px 0 rgba(40,30,20,0.06),0 4px 10px rgba(40,30,20,0.08)"></div><span style="font-size:14px;font-weight:600;color:#2D2A27">{n}</span></div>' for i,n in enumerate(names))
  rows+=f'<div style="display:flex;align-items:flex-start;gap:16px"><div style="width:120px;font-size:18px;font-weight:700;color:#2D2A27;padding-top:4px">{name}</div><div style="display:flex;gap:14px">{cells}</div></div>'
pics=page('Super Solver, puzzle pictures',f'<div style="width:1133px;height:744px;box-sizing:border-box;padding:28px 32px;font-family:Jost,system-ui,sans-serif;display:flex;flex-direction:column;gap:18px;background:#EDEAE5"><div><div style="font-size:30px;font-weight:700;color:#2D2A27">Puzzle pictures in the app ({VER})</div><div style="font-size:15px;color:#615C56">All 24 built-in pictures, made in Draw Things. Same files the app ships (art/).</div></div>{rows}</div>')
open(f'{D}/project/Pictures.dc.html','w').write(pics)
# Status sheet: the Trial Time canvas note treatment (Ross 12-13): a 960-wide dark sheet with an amber
# left edge, hung off the left edge of the boards (x -1040, y 0), labelled as a note, not part of the app.
SEC=[('BASE: GRAYKIT 0.1.1',['From 0.1.11 the app is built on Graykit Layered Theme 0.1.1 (copied into graykit/). Plain look: Graykit base colors and corner steps. Grown-up screens (PIN, Settings, backup, rotate prompt, footer) match Peck & Say 0.2.74. About (board 14) is the Graykit 0.1.2 About screen (from Peck & Say) with the Super Solver title, icon and credits, opened by holding the Super Solver title for 2 seconds.','One deviation: in dark, the round icon buttons keep #3A4867, because Graykit tab #25314A made the Back button nearly invisible.']),
 ('SKINS (0.1.12+)',['Kid screens wear a Skin by default: Crayon on Start and Home, each pack its own skin on its ribbon, puzzle and solved screens, light and dark (from the Playful themes page, with Ross\'s 12-13 review: hollow progress dots, dark top-bar buttons on the skin card, trays 94% solid, tray arrows in their own bands). My Puzzles and packs without a skin wear Crayon.','Settings > Appearance > Look: Playful or Plain (Plain = the Graykit base look, nothing drawn behind the screens). Grown-up screens always stay plain.','Scenery is simple drawn shapes, mirrored past the screen edges in the app (side bars on iPhone). Boards show the 1133 x 744 part only.']),
 ('LEVELS (0.1.15)',['Easy 12 (4x3), Medium 20 (5x4), Hard 24 (6x4), Superstar 35 (7x5, secret after Hard, no turning). SuperNova 48 (8x6) with turning is built but hidden: not on any board.','Hard Mode Fades Helpers (0.1.17): outlines fade first, then the guide picture. Hard: outlines 5 to 11 of 24 placed, picture 8 to 14. Superstar: outlines 4 to 11 of 35, picture 7 to 16. Boards 4 and 11 show the start and end of a puzzle, so the fades are not shown.','Saves from before 0.1.15 move once: old Medium or Hard solved = Medium + Hard solved; old Superstar = Superstar + SuperNova; old Medium boards carry on as Hard.']),
 ('MY PUZZLES (0.1.14)',['Board 6 is the live Add a Puzzle sheet (Settings > My Puzzles). The picture shown is a stand-in; real ones come from Photos or Files and stay on the iPad. The Home tile, pack and puzzle screens for My Puzzles use the Crayon skin; their thumbnails come from the iPad, so they are not drawn on the canvas.']),
 ('ON THIS CANVAS',['Every board marked "live" is a snapshot of the real app at 1133 × 744 (iPad mini), taken from the live code, not redrawn.',
  'Boards 3 to 3d: the four pack ribbons. Board 10: all 24 built-in puzzle pictures (the same files the app ships).']),
 ('NOT SHOWN: MOTION',['Fades, piece pickup and snapping, confetti fall, the Superstar rays and sparkles, the theme crossfade and the drag float all move in the app. Boards show one still moment.']),
 ('APPROXIMATED: BLUR',["The PIN scrim blurs the screen behind it. Canvas boards can't blur what is under them, so the board blurs the home screen itself. In the app the dim and blur also cover the iPhone side bars."]),
 ('NOT SHOWN: DEVICE EDGES',['Side bars on iPhone, the iPad status bar strip (takes the skin colour from 0.1.13) and the rotate prompt depend on the device. See screens/graykit/ (v0111-Rotate*, before/after sheets).']),
 ('NOT SHOWN: BACKUP STEPS',['The Backup Ready, Restore This Backup? and progress screens appear only during a save or restore. See screens/graykit/v0111-backup-*.png.']),
 ('NOT SHOWN: SOUND',['Music, the place and solve sounds, and the Wow clip.']),
 ('NOT BUILT YET',['Sliders gameplay (board 13 shows the live Coming soon card).','The old Prototype board (0) is from before the app.'])]
secs=''.join(f'<div style="display:flex;flex-direction:column;gap:10px"><div class="lbl">{h}</div><ul>'+''.join(f'<li>{t}</li>' for t in items)+'</ul></div>' for h,items in SEC)
faces=''.join(f"@font-face{{font-family:'Jost';font-weight:{w};src:url({B[f'jost-{w}.woff2']}) format('woff2')}}\n" for w in (500,600,700))
status=f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Status · Super Solver comps · {VER}</title><script src="./support.js"></script></head>
<body><x-dc><helmet><style>{faces}body{{margin:0;background:#212225}}
.lbl{{font-family:Jost,system-ui,sans-serif;font-size:12px;letter-spacing:1.2px;font-weight:600;color:#FFB224}}
ul{{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.55}}</style></helmet>
<div style="width:960px;min-height:1800px;box-sizing:border-box;padding:48px 48px 48px 56px;background:#212225;border-left:8px solid #FFB224;font-family:Jost,system-ui,sans-serif;color:#EDEEF0;display:flex;flex-direction:column;gap:36px">
<div style="display:flex;flex-direction:column;gap:12px"><div class="lbl">STATUS · CURRENT · NOTE, NOT PART OF THE APP</div>
<h1 style="margin:0;font-weight:600;font-size:40px;line-height:1.1;letter-spacing:-0.6px;color:#FCFCFD">Super Solver comps · {VER}</h1>
<div><span style="display:inline-flex;align-items:center;height:28px;padding:0 12px;border-radius:999px;box-shadow:inset 0 0 0 1px #FFB224;color:#FFB224;font-size:12px;font-weight:600;letter-spacing:1px">{VER.upper()} · 2026-12-13</span></div></div>
{secs}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":960,"height":1800}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>
"""
open(f'{D}/project/Status-Current.dc.html','w').write(status)
print('ok')
