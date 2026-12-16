# P17 proposal board (mock only, Ross 12-16): Match card backs with a huge Curious Bird cropped by the card, playing-card look.
# Reads PNGs from mock_cards.js and writes Mock-MatchCards.dc.html. Usage: python3 -I mock_cards_board.py SHOTS_DIR OUT_DIR
import sys, io, base64
from PIL import Image
S, OUT = sys.argv[1:3]
def img(name, w, q=82):
    im = Image.open(f'{S}/{name}.png').convert('RGB')
    h = round(im.height * w / im.width); im = im.resize((w * 2, h * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(label, html): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{label}</div>{html}</div>'
G2 = lambda *c: f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 16px">{"".join(c)}</div>'
note = ('<div style="font-size:13px;color:#2D2A27;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px">'
        'Ross 12-16: the Curious Bird on the card backs should be <b>huge and cropped by the card</b>, and the cards should look <b>more like playing cards</b>. '
        'All options: white card border (soft white in dark), the bird about twice as big and cut off by the inner panel, and the picture side gets the same white border, so both sides read as one card. Two cards are turned up in each shot. '
        '<b>A</b> square card (same size and layout as today), plain inner panel. <b>B</b> portrait playing card (3:4, 128 × 172), striped frame like a real card back; the picture side is cropped to portrait too (approximated here, face crop not re-centred). '
        '<b>D</b> (Ross 12-16, the mix): B\'s striped back on a SQUARE card, running to the edges with no white border; the bird is about three times today\'s size and cropped inside the striped border (Ross 12-16). Picture side keeps the white border. '
        '<b>C</b> square card, classic navy diamond-lattice back with a pale bird. Same in light and dark. Mock only: the app is unchanged until your go.</div>')
body = (G2(cell('D · Ross mix: B stripes, square, full bleed (no white border), bird fills the panel inside the stripes', img('cards-D-light', 532)), cell('D · dark', img('cards-D-dark', 532))) +
        G2(cell('Today (live 0.3.10)', img('cards-now-light', 532)), cell('A · square, white border, huge cropped bird', img('cards-A-light', 532))) +
        G2(cell('B · portrait playing card, striped frame', img('cards-B-light', 532)), cell('C · classic lattice back', img('cards-C-light', 532))) +
        G2(cell('Today · dark', img('cards-now-dark', 532)), cell('A · dark', img('cards-A-dark', 532))) +
        G2(cell('B · dark', img('cards-B-dark', 532)), cell('C · dark', img('cards-C-dark', 532))) + note)
h = 2180
open(f'{OUT}/Mock-MatchCards.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Proposal · Match card backs</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Match card backs</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-16 · mock only, awaiting go · D added, Ross\'s mix of B</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print('ok')
