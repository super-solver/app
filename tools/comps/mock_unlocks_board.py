# P16 proposal board (mock only, Ross 12-16): pack unlocks split by Jigsaw / Sliders, Home mode tab, new Settings > Unlocks.
# Reads PNGs from mock_unlocks.js and writes Mock-UnlocksByMode.dc.html. Usage: python3 -I mock_unlocks_board.py SHOTS_DIR OUT_DIR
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
        '<b>Home</b>: Jigsaw / Sliders tab centred in the header (as P13; one shared choice with the pack screen). Each mode opens its own packs: 3 Easy jigsaws open the jigsaw Dogs pack, 3 Easy sliders open the slider Dogs pack (then 6 and 9). Example: 7 jigsaw solves, 2 slider solves. '
        '<b>Settings &gt; Unlocks</b>: each pack gets a Jigsaw line and a Sliders line with one button each: <b>Unlock Jigsaw / Unlock Sliders</b> while locked, <b>Reset Jigsaw Progress… / Reset Sliders Progress…</b> once it has progress (inline Cancel / Yes, Reset, then Done ✓), or Open ✓. Bottom: Unlock All Packs, Unlock All Jigsaw Packs, Unlock All Slider Packs. '
        '<b>Relock Packs</b> (was "Back to Normal Unlocks", Ross 12-16: confusing): a row that appears only after a hand unlock. It locks again every pack opened with an Unlock button; packs earned by solving stay open; no progress is lost. '
        '<b>Offer Play Again</b> (new switch, Unlocks section, default <b>Off</b>, Ross 12-16): Off = the solved screen shows only Next Puzzle. <b>Where Next goes</b> (Ross 12-16, both settings): first the next puzzle in the pack not yet solved on Easy; once every Easy is solved, the next puzzle at the lowest level it still needs (Medium, then Hard, then Superstar where unlocked), never a level already solved. Nothing left in the pack: the next open pack, else back to the pack screen. Today it reuses the level just played, and after Superstar always Easy. Harder levels stay on the puzzle cards, which already pre-select the next level of a solved puzzle. On = today\'s Next Puzzle + Play Again one level up. Applies to jigsaws and sliders (same finish buttons); Match keeps its own Play Again. Try Superstar still appears when it unlocks. '
        '<b>Next button</b> shows the next puzzle\'s face close-up (Match crop) cut to a circle (Ross 12-16), plus its name. '
        '<b>Solved chip</b> (Ross 12-16) on puzzle cards and the solved picture takes the colour of the highest level solved: green Easy, blue Medium, purple Hard (P13 colours). Superstar keeps its gold medal, shown only once earned; Supernova never shows. Same on slider cards, using slider progress. Secret levels are never named in Settings. A pack open today stays open in both modes after the update.</div>')
body = (G2(cell('Home · Jigsaw chosen · Dogs and Domestic Pets open', img('home-jigsaw-light', 532)), cell('Home · Sliders chosen · only Farm open', img('home-sliders-light', 532))) +
        G2(cell('Home · Jigsaw · dark', img('home-jigsaw-dark', 532)), cell('Home · Sliders · dark', img('home-sliders-dark', 532))) +
        G2(cell('Solved · today (Next Puzzle + Play Again)', img('finish-jigsaw-before-light', 532)), cell('Solved · Offer Play Again off (default): one choice, next unsolved Easy, round face, chip in Medium blue', img('finish-jigsaw-one-light', 532))) +
        G2(cell('Solved · today · dark', img('finish-jigsaw-before-dark', 532)), cell('Solved · one choice · dark', img('finish-jigsaw-one-dark', 532))) +
        G2(cell('Pack · Solved chip today (always green)', img('chip-before-light', 532)), cell('Pack · Solved chip in the highest level colour (Pig Hard purple, Sheep Medium blue)', img('chip-after-light', 532))) +
        G2(cell('Pack · scrolled: Chicken Easy green, Horse Medium blue', img('chip-after-end-light', 532)), cell('Pack · new chip colours · dark', img('chip-after-dark', 532))) +
        G2(cell('Unlocks · before (live 0.3.9)', img('unlocks-0-before-light', 532)), cell('Unlocks · new, per pack and per mode (Offer Play Again off)', img('unlocks-1-overview-light', 532))) +
        G2(cell('Reset Jigsaw Progress… asks inline', img('unlocks-2-ask-light', 532)), cell('After Yes, Reset', img('unlocks-3-done-light', 532))) +
        G2(cell('Scrolled down · after Unlock All Slider Packs: Relock Packs row', img('unlocks-4-bottom-light', 532)), cell('Offer Play Again switched on', img('unlocks-5-switch-on-light', 532))) +
        G2(cell('Unlocks · dark', img('unlocks-1-overview-dark', 532)), '<div></div>') + note)
h = 4230
open(f'{OUT}/Mock-UnlocksByMode.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Proposal · Unlocks by mode</title><script src="./support.js"></script></head>
<body><x-dc><div style="width:1133px;height:{h}px;box-sizing:border-box;padding:22px 26px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:12px;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline"><div style="font-size:26px;font-weight:700;white-space:nowrap">Proposal · Packs unlock per mode</div><div style="font-size:13px;color:#615C56;line-height:1.4">Ross 12-16. Mock only, not built. New parts injected into real screenshots (iPad mini). Before: a pack opens when either count reaches it.</div></div>
{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print('ok')
