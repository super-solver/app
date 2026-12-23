# P19 proposal board (mock only, Ross 12-22): Slider Hint. Reads PNGs from mock_hint.js. Usage: python3 -I mock_hint_board.py SHOTS_DIR OUT_DIR
# Also writes two sheets for the chat: sheet-hint.png (the button through one hint) and sheet-more.png (gate, Settings, other sizes).
import sys, io, base64
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
def img(n, w):
    im = Image.open(f'{S}/{n}.png').convert('RGB'); h = round(im.height * w / im.width)
    b = io.BytesIO(); im.resize((w * 2, h * 2), Image.LANCZOS).save(b, 'JPEG', quality=80)
    return f'<img alt="{n}" src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(t, n, w=532): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{t}</div>{img(n, w)}</div>'
A = [('1. Ready: two dots, two hints', '1-ready'), ('2. Playing: gold ring on the moving tile', '2-play-b'), ('3. A tile lands: gold glow, one dot left', '3-landed'), ('4. Both used: More Hints, ask a grown-up', '4-none')]
B = [('5. Grown-Ups Only: hold to add 2 more', '5-gate'), ('6. Settings, Sliders: Limit Hints', '9-settings'), ('7. Medium, 4 x 3', '6-medium'), ('8. Largest grid, 5 x 5', '7-5x5'), ('9. iPhone', '8-iphone')]
note = ('<b>Hint</b> plays the next 5 to 7 slides, on every slider level except Easy. Taps on the board, Undo and Start Over wait until it finishes. '
        '<b>Limit Hints</b> on (default): 2 per puzzle, then a grown-up holds the lock for 2 more. Off: no dots, no limit. '
        '<b>Slider Nudge</b> is unchanged: it only wiggles a tile. '
        '<b>Proposed rules</b>: Start Over does not give hints back; hinted moves count in the move total.')
h = 3560
open(f'{OUT}/Mock-Hint.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Proposal · Slider Hint</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Slider Hint</div><div style="font-size:13px;color:#615C56">Ross 12-22. Mock only, not built. Drawn into real 0.4.1 screens.</div></div>
<div style="font-size:14px;line-height:1.45;background:#FFF6DC;border-radius:8px;padding:10px 14px">{note}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 16px">{"".join(cell(t, n + '-' + m) for t, n in A + B for m in ('light', 'dark'))}</div></div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
from fontTools.ttLib import TTFont
f = TTFont('graykit/fonts/jost-latin-600-normal.woff2'); f.flavor = None; f.save('/tmp/jost.ttf'); F = ImageFont.truetype('/tmp/jost.ttf', 30)
def sheet(rows, out):
    W, P, T = 1130, 30, 52; ims = [(t, [Image.open(f'{S}/{n}-{m}.png').convert('RGB') for m in ('light', 'dark')]) for t, n in rows]
    hs = [round(p[0].height * W / p[0].width) for _, p in ims]
    c = Image.new('RGB', (W * 2 + P * 3, sum(hs) + (T + P) * len(rows) + P), '#EDEAE5'); d = ImageDraw.Draw(c); y = P
    for (t, p), ih in zip(ims, hs):
        d.text((P, y), t, font=F, fill='#2D2A27'); y += T
        for k, i in enumerate(p): c.paste(i.resize((W, ih), Image.LANCZOS), (P + k * (W + P), y))
        y += ih + P
    c.save(out)
sheet(A, f'{S}/sheet-hint.png'); sheet(B, f'{S}/sheet-more.png')
