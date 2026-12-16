# Proposal board (mock only, Ross 12-16): pack card 5x5 progress grid in gacha colours.
# Reads PNGs from mock_progress.js and writes Mock-Progress.dc.html. Usage: python3 -I mock_progress_board.py SHOTS_DIR OUT_DIR
import sys, io, base64
from PIL import Image
S, OUT = sys.argv[1:3]
def img(name, w, q=82):
    im = Image.open(f'{S}/{name}.png').convert('RGB')
    h = round(im.height * w / im.width); im = im.resize((w * 2, h * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q)
    return f'<img src="data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}" style="width:{w}px;border-radius:10px;display:block"/>'
def cell(label, html): return f'<div style="display:flex;flex-direction:column;gap:6px"><div style="font:600 13px Jost,system-ui;color:#615C56">{label}</div>{html}</div>'
def dot(c, star=False):
    mark = ('<path d="M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3-4.8-4.3 6.4-.7z" fill="#fff"/>' if star else
            '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>')
    return f'<span style="width:20px;height:20px;border-radius:10px;background:{c};display:inline-flex;align-items:center;justify-content:center"><svg width="12" height="12" viewBox="0 0 24 24">{mark}</svg></span>'
leg = ''.join(f'<span style="display:inline-flex;align-items:center;gap:6px;margin-right:16px">{dot(c, s)}{l}</span>' for l, c, s in
              [('Easy', '#3D9B5A', 0), ('Medium', '#3B7DD8', 0), ('Hard', '#8B5CF6', 0), ('Superstar', '#F2B01E', 1), ('Supernova', '#E5484D', 1)])
leg += '<span style="display:inline-flex;align-items:center;gap:6px">Last spot left empty: the only clue to the super-secret bonus</span>'
note = ('<div style="font-size:13px;color:#2D2A27;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px">'
        f'<div style="display:flex;flex-wrap:wrap;align-items:center;margin-bottom:6px">{leg}</div>'
        '<b>Rules:</b> one circle per puzzle, in picture order, 5 per row. Colour = the highest level solved for that puzzle <b>in the chosen mode</b>. Face picture sits higher on the card. '
        '<b>Mode tab on Home</b> (Ross 12-16, option 1): the same Jigsaw / Sliders switch as the pack screen, centred in the Home header; one shared choice, so the pack screen opens in the mode picked on Home. '
        '<b>Tap the circles</b>: opens a progress table in the About-style window (same scrim, red X, tap outside closes): colour key and each puzzle by level for the chosen mode. The bonus puzzle is never mentioned (super secret, Ross 12-16); only the empty last spot on the card hints at it. Superstar shows only for puzzles where it is unlocked; Supernova never shows. Tapping the rest of the card still opens the pack. '
        'Secrets (Ross 12-16): a Superstar or Supernova cell shows only for a puzzle where that level is unlocked; otherwise it is blank. The column and key entry appear only once one is unlocked in that pack. At 24 puzzles: <b>A</b> one column that scrolls inside the window with a sticky level header, or <b>B</b> a wider window with two columns of 12 and smaller rows, no scrolling. Grey thumbnails = pictures not made yet. Supernova solves show as a Superstar star (Supernova is never shown). '
        '<b>Today</b> (6 puzzles): circles 7 to 24 are faded until the new pictures arrive. <b>24 puzzles</b> uses example progress. '
        '</div>')
G2 = lambda *c: f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px 16px">{"".join(c)}</div>'
body = (G2(cell('Jigsaw chosen · today, 6 puzzles', img('prog-1-today-light', 532)), cell('Sliders chosen · slider progress', img('prog-2-sliders-light', 532))) +
        G2(cell('Jigsaw · dark', img('prog-1-today-dark', 532)), cell('Sliders · dark', img('prog-2-sliders-dark', 532))) +
        G2(cell('24 puzzles · example progress', img('prog-3-full-light', 532)), cell('24 puzzles · dark', img('prog-3-full-dark', 532))) +
        G2(cell('Tap the circles · progress table', img('prog-4-modal-light', 532)), cell('Progress table · dark', img('prog-4-modal-dark', 532))) +
        G2(cell('24 puzzles · A: one column, scrolls (sticky header)', img('prog-5-table24-one-light', 532)), cell('24 puzzles · B: two columns of 12, no scroll', img('prog-5-table24-two-light', 532))) +
        G2(cell('A · dark', img('prog-5-table24-one-dark', 532)), cell('B · dark', img('prog-5-table24-two-dark', 532))) + note)
h = 2470
open(f'{OUT}/Mock-Progress.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Proposal · Pack progress grid</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Pack progress grid</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-16. Mock only, not built. Grid and mode tab injected into real Home screenshots (iPad mini). Before: a row of 6 circles, no mode tab on Home.</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print('ok')

# P14: progress table option A (Ross picked 12-16): Supernova room, thumbnails vs names only, iPad + iPhone
body2 = (G2(cell('iPad · with faces', img('table-ipad-faces-light', 532)), cell('iPad · names only', img('table-ipad-names-light', 532))) +
         G2(cell('iPhone · with faces', img('table-iphone-faces-light', 532)), cell('iPhone · names only', img('table-iphone-names-light', 532))) +
         G2(cell('iPad · dark, with faces', img('table-ipad-faces-dark', 532)), cell('iPhone · dark, names only', img('table-iphone-names-dark', 532))) +
         '<div style="font-size:13px;color:#2D2A27;line-height:1.45;background:#FFF6DC;border-left:5px solid #FFB224;border-radius:8px;padding:8px 12px">'
         '<b>Option A</b> (Ross 12-16): one column that scrolls inside the window; the level header stays pinned. Room for five level columns. '
         '<b>Supernova is shown here only to prove it fits</b>: in the app its key entry, column and cells stay hidden until a Supernova is unlocked (Cow solved, Pig unlocked). Superstar cells show only where unlocked. '
         '<b>Faces</b> (Ross 12-16): each row shows a small square close-up of the animal\'s face (square to save space, Ross 12-16), so a 5-year-old can find it without reading. Built pack faces are cropped once by a script (face position saved per picture, checked by eye); My Puzzles uses the centre of the picture, or a face spot set in the Add a Puzzle sheet. Grey squares = pictures not made yet. '
         'iPhone fits about 3 rows at a time.</div>')
h2 = 1300
open(f'{OUT}/Mock-ProgressTable.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Proposal · Progress table</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h2}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Progress table, 24 puzzles</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-16. Mock only, not built. Opens when the circle grid on a pack card is tapped. Face close-ups or names only?</div></div>
{body2}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h2}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print('ok2')
