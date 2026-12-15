# Proposal board P9 (Ross 12-15): Sliders mock from tools/comps/mock_sliders.js shots. Usage: python3 -I mock_sliders_board.py SHOTS_DIR OUT_DIR
import sys, io, base64
from PIL import Image
S, OUT = sys.argv[1:3]
def img(name, w):
    im = Image.open(f'{S}/{name}.png').convert('RGB'); h = round(im.height * w / im.width); im = im.resize((w * 2, h * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=82)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(l, h): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{l}</div>{h}</div>'
G = lambda *a: f'<div style="display:grid;grid-template-columns:repeat({len(a)},1fr);gap:12px 18px">{"".join(a)}</div>'
note = lambda t: f'<div style="font-size:13px;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px">{t}</div>'
body = G(cell('1 · Pack ribbon, Sliders on: square pictures', img('sl-ribbon', 530)), cell('2 · Easy 3 × 3: tap a tile next to the gap', img('sl-puzzle-easy', 530))) + \
  G(*[cell(l, img(f'sl-start-{i}', 200)) for i, l in enumerate(['3a · Solved, about 2 s', '3b · Last tile pops away', '3c · Flips forward on X, slight wobble', '3d · Swings back, tiles mixed', '3e · Settles: ready'], 1)]) + \
  G(cell('4 · Medium 5 × 5, dark, number helper on', img('sl-puzzle-med-dark', 530)), cell('5 · Solved: same fanfare and Solved screen, square picture', img('sl-solved', 530))) + \
  note('<b>Levels:</b> Easy 3 × 3, Medium 5 × 5, Hard 7 × 7. Superstar 9 × 9 is secret after Hard (later). SuperNova slider is super secret, rules to be decided (later). Slider checkmarks and pack unlocks are separate from the jigsaw.<br>'
       '<b>Buttons:</b> Undo (big, pink), Start Over (back to the same mix-up, with the spin). Header: picture button = Peek (shows the whole picture over the board); the piece-outline button becomes the number helper (grown-up default in Settings). Line slide (tap a tile in the gap\'s row or column) is a grown-up setting, ON while testing, OFF at release.<br>'
       '<b>Not shown (motion and sound):</b> slide animation and soft click on each move; pop, spin and settle at the start; last tile pops back in, then the usual fanfare and Wow. The mix is always made of legal moves, so every puzzle can be solved.')
h = 1330
open(f'{OUT}/Mock-Sliders.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Sliders</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Sliders</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-15. Mock only, not built. Drawn over the live 0.2.9 screens. Same pictures cropped to a centre square; the gap starts bottom right.</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
