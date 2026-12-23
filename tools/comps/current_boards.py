# Current page boards from current_shots.js screenshots: one full-screen JPEG per board, versioned file names.
# Usage: python3 -I current_boards.py SHOTDIR OUTDIR VERSION
import sys, io, base64, os, json
from PIL import Image
S, OUT, V = sys.argv[1:4]
NAMES = {'Start': 'Tap to play', 'Home': 'Home', 'Home-Sliders': 'Home, Sliders tab', 'Home-Table': 'Home, progress table', 'Pack-Supernova': 'Pack, Supernova open', 'Pack-Farm': 'Pack, Farm Animals', 'Pack-Dogs': 'Pack, Dogs',
 'Pack-Pets': 'Pack, Domestic Pets', 'Pack-Sea': 'Pack, Sea Creatures', 'Pack-Mine': 'My Puzzles, ghost card', 'Puzzle': 'Puzzle, Easy', 'Solved': 'Solved',
 'Confirm-StartOver': 'Back hold 3 s, start over', 'Puzzle-Superstar': 'Puzzle, Superstar', 'Solved-Superstar': 'Superstar solved',
 'Pack-Farm-Sliders': 'Pack, Sliders tab', 'Slider': 'Slider, Medium, Number helper', 'Slider-Solved': 'Slider solved',
 'Pack-Farm-Match': 'Pack, Match tab', 'Match': 'Match, peek', 'Match-Medium': 'Match, Medium 5 × 4', 'Match-Big': 'Match, Big 6 × 6', 'Match-Play': 'Match, playing', 'Match-Finish': 'Match, all pairs',
 'Gate': 'Grown-Ups Only', 'Pin': 'Grown-up PIN', 'About': 'About, hold the title', 'AddPuzzle': 'Add a Puzzle sheet',
 'Settings-Jigsaw': 'Settings, Jigsaw', 'Settings-Sliders': 'Settings, Sliders', 'Settings-Sound': 'Settings, Sound', 'Settings-Appearance': 'Settings, Appearance',
 'Settings-Unlocks': 'Settings, Unlocks', 'Settings-MyPuzzles': 'Settings, My Puzzles', 'Settings-GrownUpLock': 'Settings, Grown-Up Lock', 'Settings-Backup': 'Settings, Backup'}
meta = {}
for f in sorted(os.listdir(S)):
    if not f.endswith('.png'): continue
    n = f[:-4]; base, m = n.rsplit('-', 1)
    im = Image.open(f'{S}/{f}').convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=76)
    u = base64.b64encode(b.getvalue()).decode(); fn = f'{base}-{"Dark" if m == "D" else "Light"}-v{V}.dc.html'
    title = f'{NAMES[base]} · v{V} · {"Dark" if m == "D" else "Light"}'
    open(f'{OUT}/{fn}', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><img alt="{title}" src="data:image/jpeg;base64,{u}" style="width:1133px;height:744px;display:block"/></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":744}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
    meta[n] = [fn, title]
json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1); print(len(meta))
