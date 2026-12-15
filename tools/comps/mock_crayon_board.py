# Proposal board P8 (Ross 12-15): Crayon dark, green chalkboard (0.2.8) vs neutral grey-blue. Usage: python3 -I mock_crayon_board.py SHOTS_DIR OUT_DIR
import sys, io, base64
from PIL import Image
S, OUT = sys.argv[1:3]
def img(name, w):
    im = Image.open(f'{S}/{name}.png').convert('RGB'); h = round(im.height * w / im.width); im = im.resize((w * 2, h * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(l, h): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{l}</div>{h}</div>'
G = lambda a, b: f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 20px">{a}{b}</div>'
body = ''.join(G(cell(f'Today (0.2.8) · {n}', img(f'before-{k}', 530)), cell(f'Proposal, grey-blue · {n}', img(f'after-{k}', 530))) for k, n in [('home', 'Home'), ('ribbon', 'My Puzzles ribbon'), ('puzzle', 'My Puzzles puzzle')])
body += '<div style="font-size:13px;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px"><b>Tokens:</b> page #1D2626 → #1E222B, sheet #263232 → #272C37, cards #2E3B3B → #303643, lines #41514F → #464D5C, toggles #36464A → #3A4150, tray and ribbon in the same grey-blue. Near the layer 1/2 dark blue (#1F2A42) but much less saturated. Doodles, rainbow, pills, Play button and the green "Solve N more" chip are unchanged. Crayon light unchanged.</div>'
h = 1400
open(f'{OUT}/Mock-CrayonDark.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Crayon dark</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Crayon dark in neutral grey-blue</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-15. Mock only, not shipped. Today Crayon dark leans green; this moves it to a neutral grey-blue so the doodle colours stand out.</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
