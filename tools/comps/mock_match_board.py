# Proposal board (mock only, Ross 12-16): per-pack matching (memory) game.
# Reads PNGs from mock_match.js and writes Mock-Match.dc.html. Usage: python3 -I mock_match_board.py SHOTS_DIR OUT_DIR
import sys, io, base64
from PIL import Image
S, OUT = sys.argv[1:3]
def img(name, w, q=80):
    im = Image.open(f'{S}/{name}.png').convert('RGB')
    h = round(im.height * w / im.width); im = im.resize((w * 2, h * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(label, html): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{label}</div>{html}</div>'
G2 = lambda *c: f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 16px">{"".join(c)}</div>'
note = ('<div style="font-size:13px;color:#2D2A27;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px">'
        '<b>Entry</b>: a third <b>Match</b> tab on the pack screen, beside Jigsaw and Sliders. Home keeps Jigsaw / Sliders only (Match has no progress, so no circle grid). '
        '<b>My Puzzles has no Match</b> (Ross 12-16). '
        '<b>Sizes</b>: Small 4 × 3 (6 pairs) uses today\'s 6 pictures, so it could ship now. Medium 5 × 4 (10 pairs) and Big 6 × 6 (18 pairs) stay dimmed with "More pictures coming soon" until the new art is in. '
        '<b>Play</b>: all cards show face up for a few seconds, then flip to the grey Curious Bird back. Tap two cards: a pair stays up with a green ring and check; a miss flips back after about 1 s. Tray shows pairs found, turns and Start Over (new shuffle). '
        '<b>Rules</b> (Ross 12-16): a fun memory game, separate from unlocking. No Superstar, no Supernova, no progress circles, nothing saved. '
        '<b>Finish</b> (not drawn): the same confetti and fanfare as the jigsaw, "You found all the pairs!", Play Again and Back. '
        '<b>Faces</b>: square close-ups, the same crops planned for the progress table. Farm crops picked by hand here; Dogs use a generic centre crop. Pack skins follow light and dark.'
        '</div>')
body = (G2(cell('Match tab · pick a size', img('match-1-pick-farm-light', 532)), cell('Pick a size · dark', img('match-1-pick-farm-dark', 532))) +
        G2(cell('Start · every card face up for a few seconds', img('match-2-peek-farm-light', 532)), cell('Start · dark', img('match-2-peek-farm-dark', 532))) +
        G2(cell('Playing · 3 of 6 pairs, one card turned', img('match-3-play-farm-light', 532)), cell('Playing · dark', img('match-3-play-farm-dark', 532))) +
        G2(cell('Dogs pack skin', img('match-3-play-dogs-light', 532)), note))
h = 1620
open(f'{OUT}/Mock-Match.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Proposal · Match game</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Match game</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-16. Mock only, not built. Match tab and cards injected into real pack screenshots (iPad mini).</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print('ok')
