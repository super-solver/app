# Proposal boards (mock only, Ross 12-14): Supernova picker, Farm dark in blue + falling star, My Puzzles ghost card.
# Reads the PNGs written by mock_nova.js and mock_ghost.js and writes <Name>.dc.html boards (JPEG data URLs).
# Usage: python3 -I proposals.py NOVA_DIR GHOST_DIR OUT_DIR
import sys, io, base64
from PIL import Image
NOVA, GHOST, OUT = sys.argv[1:4]
def img(path, w, crop=None, q=82):
    im = Image.open(path).convert('RGB')
    if crop: im = im.crop(crop)
    h = round(im.height * w / im.width)
    im = im.resize((w * 2, h * 2), Image.LANCZOS) if im.width >= w * 2 else im.resize((w, h), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(label, html): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{label}</div>{html}</div>'
def note(t): return f'<div style="font-size:13px;color:#2D2A27;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px">{t}</div>'
def board(name, title, sub, body, h=744):
    html = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">{title}</div><div style="font-size:13px;color:#615C56;line-height:1.4">{sub}</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>'''
    open(f'{OUT}/{name}.dc.html', 'w').write(html)
G = lambda a, b: f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 20px">{a}{b}</div>'
# 1 Supernova picker
board('Mock-Nova', 'Proposal · Supernova on the puzzle card',
  'Ross 12-14. Mock only, not built. Once Supernova is open, the picker compacts to E M H, star coin, Supernova coin. Cards: today, available, picked, solved.',
  cell('Light', img(f'{NOVA}/nova-card-light.png', 1080, (0, 300, 2266, 1240))) +
  cell('Dark', img(f'{NOVA}/nova-card-dark.png', 1080, (0, 300, 2266, 1240))) +
  note('<b>Motion (not shown):</b> on a Supernova-solved card, about 12 tiny glints drift around the card edge in one slow loop (about 12 s), and 3 or 4 soft fireflies pulse in and out (2 to 3 s each), kept faint so the ribbon does not get busy (Ross: subtle). They stop with Reduce Motion. The Supernova medal sits beside the Superstar medal on the picture.'), h=1180)
# 2 Farm dark blue + falling star
board('Mock-FarmDark', 'Proposal · Farm dark in night blue',
  'Ross 12-14: Farm dark skews brown; move it to dark blue. Mock only, not built. Left: live 0.2.5. Right: proposal (page #1A2442, cards #22305A, tray and ribbon in navy; pills stay amber).',
  G(cell('Pack, today', img(f'{NOVA}/farm-dark-pack-now.png', 530)), cell('Pack, blue', img(f'{NOVA}/farm-dark-pack-blue.png', 530))) +
  G(cell('Puzzle, today', img(f'{NOVA}/farm-dark-puzzle-now.png', 530, (0, 0, 2266, 760))), cell('Puzzle, blue', img(f'{NOVA}/farm-dark-puzzle-blue.png', 530, (0, 0, 2266, 760)))))
# 3 falling star
board('Mock-FallingStar', 'Proposal · Falling star easter egg (Farm dark)',
  'Ross 12-14. Mock only, not built. A rare shooting star crosses the night sky behind the header, then is gone. Two frames of one fall, shown on the blue proposal.',
  G(cell('Frame 1 (start, about 0.1 s)', img(f'{NOVA}/farm-dark-fallingstar-1.png', 530)), cell('Frame 2 (mid-fall, about 0.4 s)', img(f'{NOVA}/farm-dark-fallingstar-2.png', 530))) +
  note('<b>Motion (not shown):</b> sparkle head with a fading tail, top right toward lower left at about 28°, about 0.8 s, sky only (never over cards or pieces). No sound.<br><b>Proposed rarity:</b> at most once per app session, a 1-in-8 chance each time a Farm dark screen opens, and never in the first 2 minutes. That is roughly once every few days of normal play. Off with Reduce Motion.') +
  cell('Context: pack screen, blue proposal', img(f'{NOVA}/farm-dark-pack-blue.png', 440)))
# 4 ghost card
board('Mock-Ghost', 'Proposal · My Puzzles ghost "+" card',
  'Roadmap top (Ross 12-13). Mock only, not built. A dashed "Add a Puzzle" card ends the My Puzzles ribbon; tapping it asks for the PIN, then opens the Add a Puzzle sheet. With no puzzles yet, the ghost card is the only card and the Home tile opens it.',
  G(cell('1 · Ribbon with the ghost card', img(f'{GHOST}/ghost-1-ribbon-light.png', 530)), cell('2 · Tap: PIN pad (same as the gear)', img(f'{GHOST}/ghost-2-pin-light.png', 530))) +
  G(cell('3 · Add a Puzzle sheet (today it opens over Settings; here it would open over the ribbon)', img(f'{GHOST}/ghost-3-add-light.png', 530)), cell('Empty, dark: ghost card only', img(f'{GHOST}/ghost-0-empty-dark.png', 530))), h=860) 
