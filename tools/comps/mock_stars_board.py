# P18 proposal board (Ross 12-22, 0.4.1): star level labels and the rest of 0.4.1, as built. Reads PNGs from mock_stars.js.
# Usage: python3 -I mock_stars_board.py SHOTS_DIR OUT_DIR
import sys, io, base64
from PIL import Image
S, OUT = sys.argv[1:3]
def img(n, w):
    im = Image.open(f'{S}/{n}.png').convert('RGB'); h = round(im.height * w / im.width)
    b = io.BytesIO(); im.resize((w * 2, h * 2), Image.LANCZOS).save(b, 'JPEG', quality=82)
    return f'<img alt="{n}" src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(t, n, w=532): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{t}</div>{img(n, w)}</div>'
rows = [('Same circles as Home · light', 'stars-match-light'), ('Same circles as Home · dark', 'stars-match-dark'), ('Jigsaw · light', 'built-jigsaw-light'), ('Jigsaw · dark', 'built-jigsaw-dark'),
        ('Supernova open · light', 'built-supernova-light'), ('Supernova open · dark', 'built-supernova-dark'), ('Dark Home, before', 'home-dark-before'), ('Dark Home, after', 'built-home-dark'),
        ('Progress table', 'table'), ('Match appears', 'match-unlocked')]
note = ('<b>Labels:</b> star + Easy, Medium, Hard until Superstar opens on that picture; then four stars; Supernova adds the glowing fifth. A check marks a solved level. '
        '<b>Supernova</b> opens per pack and per mode once every puzzle there is solved on Superstar. <b>Match</b> appears after 4 different puzzles in a pack. '
        '<b>Dark browns</b> are gone: Farm card, Farm pills and fence, Sea sand (Ross: all of them).')
h = 1920
open(f'{OUT}/Mock-Stars.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>0.4.1 · Star level labels</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">0.4.1 · Star level labels</div><div style="font-size:13px;color:#615C56">Approved by Ross 12-22. Screens of the dev build, not live yet.</div></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 16px">{"".join(cell(*r) for r in rows)}</div>
<div style="font-size:14px;line-height:1.45;background:#FFF6DC;border-radius:8px;padding:10px 14px">{note}</div></div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
