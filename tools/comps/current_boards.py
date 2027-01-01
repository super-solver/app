# Current page boards from current_shots.js screenshots: one full-screen JPEG per board, versioned file names.
# iPhone boards (names starting iPhone-) are 956 x 440, everything else 1133 x 744.
# Usage: python3 -I current_boards.py SHOTDIR OUTDIR VERSION
import sys, io, base64, os, json
from PIL import Image
S, OUT, V = sys.argv[1:4]
NAMES = {'Start': 'Start', 'Home': 'Home', 'Home-Sliders': 'Home, Sliders tab', 'Pack-Farm': 'Pack, Farm Animals', 'Pack-Dogs': 'Pack, Dogs',
 'Pack-Pets': 'Pack, Domestic Pets', 'Pack-Sea': 'Pack, Sea Creatures', 'Pack-Mine': 'My Puzzles, ghost card', 'Puzzle': 'Puzzle, Easy', 'Solved': 'Solved',
 'Confirm-StartOver': 'Start Over Question', 'Puzzle-Superstar': 'Puzzle, Superstar', 'Solved-Superstar': 'Superstar solved',
 'Pack-Farm-Sliders': 'Pack, Sliders tab', 'Slider': 'Slider, Medium, Number helper', 'Slider-Solved': 'Slider solved',
 'Pack-Farm-Match': 'Pack, Match tab', 'Match': 'Match, peek', 'Match-Medium': 'Match, Medium 5 × 4', 'Match-Big': 'Match, Big 6 × 6', 'Match-Play': 'Match, playing', 'Match-Finish': 'Match, all pairs',
 'Gate': 'Grown-Ups Only', 'Pin': 'Grown-Up PIN', 'About': 'About', 'AddPuzzle': 'Add a Puzzle sheet',
 'Settings-Jigsaw': 'Settings, Jigsaw', 'Settings-Sliders': 'Settings, Sliders', 'Settings-Sound': 'Settings, Sound', 'Settings-Appearance': 'Settings, Appearance',
 'Settings-Unlocks': 'Settings, Unlocks', 'Settings-Packs': 'Settings, Packs', 'Settings-MyPuzzles': 'Settings, My Puzzles', 'Settings-GrownUpLock': 'Settings, Grown-Up Lock', 'Settings-Backup': 'Settings, Backup'}
NAMES.update({'Surprise-Offer': 'Surprise Pack Earned', 'Surprise-Present': 'Home, Present After Not Now', 'Surprise-Ready': 'New Pack Downloaded', 'Surprise-Offer-Classic': 'Four Classic Packs Earned',
 'Home-Extras': 'Home, Swiped to the Surprise Packs', 'Home-Classic': 'Home, Swiped to the Classic Packs', 'Pack-Dinosaurs': 'Pack, Dinosaurs', 'Pack-LittleDragon': 'Pack, Little Dragon', 'Pack-Farm-Classic': 'Pack, Farm (Classic)',
 'Settings-Packs-Extras': 'Settings, Packs, With Every Pack', 'iPhone-Home-Extras': 'iPhone, Home, Surprise Packs', 'iPhone-Pack-LittleDragon': 'iPhone, Pack, Little Dragon'})
NAMES.update({'Home-Table': 'Home, progress table', 'Pack-Supernova': 'Pack, Supernova open', 'iPhone-Start': 'iPhone, Start', 'iPhone-Home': 'iPhone, Home',
 'iPhone-Pack-Farm': 'iPhone, Pack', 'iPhone-Puzzle': 'iPhone, Puzzle, Easy', 'iPhone-Solved': 'iPhone, Solved', 'iPhone-Solved-Superstar': 'iPhone, Superstar solved',
 'iPhone-Slider': 'iPhone, Slider, Medium', 'iPhone-Match': 'iPhone, Match, peek'})
meta = {}
for f in sorted(os.listdir(S)):
    if not f.endswith('.png'): continue
    n = f[:-4]; base, m = n.rsplit('-', 1)
    im = Image.open(f'{S}/{f}').convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=76)
    u = base64.b64encode(b.getvalue()).decode(); fn = f'{base}-{"Dark" if m == "D" else "Light"}-v{V}.dc.html'
    W, H = (956, 440) if base.startswith('iPhone') else (1133, 744)
    title = f'{NAMES[base]} · v{V} · {"Dark" if m == "D" else "Light"}'
    open(f'{OUT}/{fn}', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><img alt="{title}" src="data:image/jpeg;base64,{u}" style="width:{W}px;height:{H}px;display:block"/></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
    meta[n] = [fn, title]
json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1); print(len(meta))
