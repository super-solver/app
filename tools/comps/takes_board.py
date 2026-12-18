# "Pack pictures" canvas page: one board with every take of a Draw Things batch, side by side per animal,
# so Ross sees every render, which take is picked, and why (Ross 12-18 "so I can see everything").
# Usage: python3 -I takes_board.py RENDER_DIRS(colon-separated) OUT_DIR
import sys, io, base64, glob, re, os
from PIL import Image
DIRS, OUT = sys.argv[1].split(':'), sys.argv[2]
SRC = {}
for d in DIRS:
    for f in glob.glob(os.path.join(d, '*.png')):
        m = re.search(r'(\d{5,})(?: copy)?\.png$', f)
        if m: SRC.setdefault(m.group(1), f)
# (pack, slot, name, [(seed, verdict)], note); verdict: A = approved, P = proposed pick, X = re-roll, '' = not picked
ROWS = [  # 12-18 evening: Ross ran super-solver-reroll-2.js again (not next-batch), 38 of 40 takes
 ('Farm', 2, 'Rooster', [('4202763979', ''), ('452878133', '')], 'Both fine. Current pick stays.'),
 ('Farm', 23, 'Ostrich', [('3123562353', ''), ('841707401', '')], 'Both fine. Current pick stays.'),
 ('Pets', 3, 'Budgie', [('1677544045', ''), ('1739701724', '')], 'Plain grass and sky. Current pick stays.'),
 ('Pets', 6, 'Ferret', [('1023775799', ''), ('3271128206', '')], 'Raccoon-banded tail / tiny ferret.'),
 ('Pets', 8, 'Mouse', [('533019983', ''), ('578475314', '')], 'Same as current. Current pick stays.'),
 ('Pets', 12, 'Tree Frog', [('2166275121', ''), ('2420163312', '')], 'Good, like the current pick.'),
 ('Pets', 14, 'Chinchilla', [('1614877755', ''), ('3647348653', '')], 'Plain sky again.'),
 ('Pets', 15, 'Bearded Dragon', [('1874740095', ''), ('4060523254', '')], 'Take 1 lost the beard. Take 2 plain sky.'),
 ('Pets', 16, 'Hermit Crab', [('1041910646', ''), ('3615944335', 'P')], 'Take 2 has a spiral conch shell. Better than current.'),
 ('Pets', 18, 'Sugar Glider', [('2303458499', ''), ('251127209', '')], 'Night again, no gliding flaps.'),
 ('Pets', 19, 'Axolotl', [('1533579638', 'P'), ('3262319228', '')], 'Take 1 has real frilly gills. Better than current.'),
 ('Pets', 20, 'Cockatoo', [('1696021577', ''), ('4208103922', '')], 'Same as current. Current pick stays.'),
 ('Pets', 22, 'Leopard Gecko', [('3650139293', 'X'), ('3802539863', 'X')], 'Removed from the pack (Tortoise instead).'),
 ('Pets', 23, 'Capybara', [('2065646590', 'X'), ('3475080442', 'X')], 'Bear and beaver again.'),
 ('Pets', 24, 'Fennec Fox', [('1431488186', ''), ('114718716', '')], 'Plain sand. Current pick stays.'),
 ('Sea', 16, 'Hammerhead', [('2899009533', 'X'), ('3237621528', 'X')], 'Still no hammer head.'),
 ('Sea', 18, 'Lobster', [('2319649443', 'X'), ('3736665320', 'X')], 'Still crabs.'),
 ('Sea', 22, 'Flying Fish', [('1780000051', ''), ('676462308', '')], 'Same look as current.'),
 ('Sea', 24, 'Anglerfish', [('2516087549', ''), ('2559168038', '')], 'Still dark.'),
]
OLD = None
CH = {'A': ('Approved', '#2E9E5B'), 'P': ('Better', '#D9822B'), 'X': ('Re-roll', '#C0392B')}
TW, TH = 252, 189
def thumb(path):
    im = Image.open(path).convert('RGB').resize((TW * 2, TH * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=78)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def img(seed, v, dim=False):
    ring = f'outline:4px solid {CH[v][1]};outline-offset:2px;' if v in CH else ''
    op = 'opacity:.55;' if dim or v == '' else ''
    return f'<div style="width:{TW}px;height:{TH}px;border-radius:8px;{ring}{op}background:url({thumb(SRC[seed])}) center/cover"></div>'
cells = []
for pack, slot, name, takes, note in ROWS:
    pics = ''.join(f'<div style="display:flex;flex-direction:column;gap:4px">{img(s, v)}<div style="font-size:12px;color:#615C56">Take {t} · {s}'
                   + (f' <span style="font-weight:600;color:#fff;background:{CH[v][1]};border-radius:5px;padding:0 5px">{CH[v][0]}</span>' if v in CH else '')
                   + '</div></div>' for t, (s, v) in enumerate(takes, 1))
    cells.append(f'<div style="display:flex;flex-direction:column;gap:6px;width:{2*TW+12}px"><div style="font-size:16px;font-weight:700">{name} <span style="font-weight:500;color:#8B867F">{pack} {slot}</span></div>'
                 f'<div style="display:flex;gap:12px">{pics}</div><div style="font-size:13px;color:#2D2A27">{note}</div></div>')

W = 4 * (2 * TW + 12) + 3 * 36 + 56
rows = (len(ROWS) + 3) // 4
H = 24 + 60 + rows * (TH + 84) + (rows - 1) * 22 + 40
open(f'{OUT}/Art-takes-1218.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Every take, 12-18 batch</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><div style="width:{W}px;height:{H}px;box-sizing:border-box;padding:24px 28px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:16px"><div style="font-size:28px;font-weight:700">Every take · 12-18 evening (38 pictures, re-roll 2 script run again)</div><div style="font-size:14px;color:#615C56">orange = better than the current pick · red = failed again · faded = not better than the current pick</div></div>
<div style="display:grid;grid-template-columns:repeat(4,{2*TW+12}px);gap:22px 36px">{''.join(cells)}</div>
</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print(W, H)
