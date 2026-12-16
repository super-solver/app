# Proposal board (mock only, Ross 12-15 polish): Settings with separate Jigsaw, Sliders and Sound sections.
# Reads the PNGs from mock_settings.js (node mock_settings.js SHOTS_DIR, app on :8766) and writes Mock-Settings.dc.html.
# Usage: python3 -I mock_settings_board.py SHOTS_DIR OUT_DIR
import sys, io, base64
from PIL import Image
S, OUT = sys.argv[1:3]
def img(name, w, q=82):
    im = Image.open(f'{S}/{name}.png').convert('RGB')
    h = round(im.height * w / im.width); im = im.resize((w * 2, h * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(label, html): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{label}</div>{html}</div>'
def note(t): return f'<div style="font-size:13px;color:#2D2A27;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px">{t}</div>'
G3 = lambda *c: f'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px 16px">{"".join(c)}</div>'
h = 760
body = (G3(cell('Jigsaw', img('set-jigsaw-light', 350)), cell('Sliders', img('set-sliders-light', 350)), cell('Sound', img('set-sound-light', 350))) +
        G3(cell('Jigsaw · dark', img('set-jigsaw-dark', 350)), cell('Sliders · dark', img('set-sliders-dark', 350)), cell('Sound · dark', img('set-sound-dark', 350))) +
        note('<b>What moves:</b> Play is split in three. <b>Jigsaw</b>: Snap Sensitivity, Pick Up Pieces, Show Guide Picture, Show Piece Outlines, Hard Mode Fades Helpers. '
             '<b>Sliders</b>: Slider Spin, Slider Hints, Slide a Whole Row, Drag Tiles. <b>Sound</b>: Background Music and Sound Effects switches, Music Track (was a second "Background Music" label), Music Volume, the Wow sound. '
             'Appearance, Unlocks, My Puzzles, Grown-Up Lock and Backup are unchanged. No setting changes its value. Shared Peck &amp; Say parts (nav, PIN, Backup, footer) keep their look.'))
open(f'{OUT}/Mock-Settings.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Proposal · Settings sections</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Settings sections</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-15 polish. Mock only, not built. Real screenshots of a local build that is not live. Settings gets separate Jigsaw, Sliders and Sound sections.</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print('ok')
