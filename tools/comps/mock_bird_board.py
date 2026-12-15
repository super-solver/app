# Proposal board P7 (Ross 12-15): Home bird balloon above (today) vs below. Usage: python3 -I mock_bird_board.py SHOTS_DIR OUT_DIR
import sys, io, base64
from PIL import Image
S, OUT = sys.argv[1:3]
def img(name, w):
    im = Image.open(f'{S}/{name}.png').convert('RGB'); h = round(im.height * w / im.width); im = im.resize((w * 2, h * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=85)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(l, h): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{l}</div>{h}</div>'
G = lambda a, b: f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 20px">{a}{b}</div>'
body = G(cell('Today, light: balloon cut off by the top edge', img('bird-light', 530)), cell('Proposal, light: balloon below, tail up to the bird', img('bird-below-light', 530))) + \
       G(cell('Today, dark', img('bird-dark', 530)), cell('Proposal, dark', img('bird-below-dark', 530))) + \
       G(cell('Proposal, whole Home (light)', img('bird-below-full-light', 530)), cell('Proposal, whole Home (dark)', img('bird-below-full-dark', 530))) + \
       '<div style="font-size:13px;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px"><b>Motion (not shown):</b> same pop as today (grows from the tail, 5 s, then fades). It floats over the top of the Farm tile. Start screen keeps the balloon above: it has room there.</div>'
h = 980
open(f'{OUT}/Mock-Bird.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Bird balloon</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Home bird balloon below</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-15. Mock only, not built. On Home the bird sits at the top edge, so the balloon above it gets cut off. Here it drops below the bird.</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
