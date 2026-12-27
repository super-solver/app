# P20 board: the name field above the iPhone keyboard (Ross 12-26). Reads PNGs from mock_namefield.js. Usage: python3 -I mock_namefield_board.py SHOTS_DIR OUT_DIR
# Also writes sheet-namefield.png for the chat.
import sys, io, base64
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
S, OUT = sys.argv[1:3]
R = [('1. Before: tap Puzzle Name', '1-sheet-big'), ('2. The field opens above the iOS bar, with the date in gray', '2-empty-big'), ('3. The name shows as it is typed', '3-typed-big'), ('4. The checkmark puts the name back in the sheet', '4-back-big'), ('5. A small iPhone, 667 x 375', '3-typed-small')]
def cell(t, n, w=532):
    im = Image.open(f'{S}/{n}.png').convert('RGB'); h = round(im.height * w / im.width); b = io.BytesIO(); im.resize((w * 2, h * 2), Image.LANCZOS).save(b, 'JPEG', quality=80)
    return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{t}</div><img alt="{t}" src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;height:{h}px;border-radius:10px;display:block"/></div>'
note = ('<b>iPhone only.</b> Tapping Puzzle Name opens the same field, wide, just above the iOS bar, with the sheet dimmed behind it. The checkmark or a tap outside closes the keyboard and puts the name back in the sheet. '
        'The iOS bar stays: a web app cannot remove it. The keyboard here is drawn, sized from a screenshot of a 956 x 440 iPhone: the bar and keyboard take 282 px, so 158 px stay free.')
h = 1620
open(f'{OUT}/Mock-NameField.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Name field above the iPhone keyboard</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Name field above the iPhone keyboard</div><div style="font-size:13px;color:#615C56">Ross 12-26. Live since 0.4.7.</div></div>
<div style="font-size:14px;line-height:1.45;background:#FFF6DC;border-radius:8px;padding:10px 14px">{note}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 16px">{"".join(cell(t, n + '-' + m) for t, n in R for m in ('light', 'dark'))}</div></div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
f = TTFont('graykit/fonts/jost-latin-600-normal.woff2'); f.flavor = None; f.save('/tmp/jost.ttf'); F = ImageFont.truetype('/tmp/jost.ttf', 30)
W, P, T = 1130, 30, 52; Q = R[1:4]; ih = round(880 * W / 1912)
c = Image.new('RGB', (W * 2 + P * 3, (ih + T + P) * len(Q) + P), '#EDEAE5'); d = ImageDraw.Draw(c); y = P
for t, n in Q:
    d.text((P, y), t[3:], font=F, fill='#2D2A27'); y += T
    for k, m in enumerate(('light', 'dark')): c.paste(Image.open(f'{S}/{n}-{m}.png').convert('RGB').resize((W, ih), Image.LANCZOS), (P + k * (W + P), y))
    y += ih + P
c.save(f'{S}/sheet-namefield.png')
