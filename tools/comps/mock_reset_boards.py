# Proposal boards (mock only, Ross 12-15): P5 pack reset in Settings > Unlocks, P6 My Puzzles reorder.
# Reads the PNGs written by mock_reset.js and writes Mock-Reset / Mock-Reorder .dc.html boards (JPEG data URLs).
# Usage: python3 -I mock_reset_boards.py SHOTS_DIR OUT_DIR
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
G = lambda a, b: f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 20px">{a}{b}</div>'
def board(name, title, sub, body, h):
    open(f'{OUT}/{name}.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">{title}</div><div style="font-size:13px;color:#615C56;line-height:1.4">{sub}</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
board('Mock-Reset', 'Proposal · Reset a pack',
  'Roadmap step 1 (Ross 12-15). Mock only, not built. Settings › Unlocks: each open pack with progress gets "Reset Pack…". It asks inline, the same way as Peck &amp; Say\'s Start Fresh and the My Puzzles delete.',
  G(cell('1 · Unlocks with progress', img('unlocks-1-light', 530)), cell('2 · Tap "Reset Pack…": Cancel or Yes, Reset Pack', img('unlocks-2-ask-light', 530))) +
  G(cell('3 · Done: Farm cleared, Sea Creatures still open', img('unlocks-3-done-light', 530)), cell('Dark', img('unlocks-2-ask-dark', 530))) +
  note('<b>What a reset clears:</b> the pack\'s checkmarks (Easy, Medium, Hard, Superstar, so Superstar is secret again) and its boards in progress. <b>Kept:</b> the Easy-solve total that opens packs, so a pack that is open stays open (same rule as the parked New Game+ note). Settings, My Puzzles and other packs are untouched.<br><b>Later:</b> once Sliders exist, the same inline row offers Jigsaw / Slider / Both before the red button.'), 960)
board('Mock-Reorder', 'Proposal · Re-order My Puzzles',
  'Ross 12-15. Mock only, not built. Settings › My Puzzles: up and down buttons on each row (shown with two or more puzzles; the end arrows fade). The ribbon follows the new order. Pictures here are stand-ins.',
  G(cell('1 · Three puzzles', img('mine-1-light', 530)), cell('2 · "Beach Trip" moved up one', img('mine-2-moved-light', 530))) +
  G(cell('3 · My Puzzles ribbon in the new order', img('mine-3-ribbon-light', 530)), '') +
  note('<b>Why buttons, not drag:</b> Peck &amp; Say has no re-order pattern to copy, and buttons are steady on iPad and iPhone (no accidental drags while scrolling the list). Order is saved and travels in backups.'), 960)
