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
ROWS = [  # next batch (super-solver-next-batch.js), prompts checked against the PNG metadata
 ('Dogs', 4, 'Husky', [('1149252276', ''), ('3228695980', 'P'), ('3725199150', '')], 'Take 2: big and clear, mittens, footprints. All three have plain snow.'),
 ('Dogs', 22, 'Saint Bernard', [('3420060164', ''), ('3744628401', 'P'), ('320496833', '')], 'All three have the barrel. Take 1 dog on the take 3 scene, scaled up: see saint-bernard-composite.png.'),
 ('Dogs', 22, 'Cocker Spaniel', [('1678317062', ''), ('3395589489', ''), ('1438037506', 'P')], 'Take 3: true spaniel ears, flowers up front. Pick this or the Saint Bernard for slot 22.'),
 ('Pets', 2, 'Kitten', [('2817424849', ''), ('211695594', 'P'), ('3112369055', '')], 'Take 2: clear tabby stripes, full greenhouse.'),
 ('Pets', 7, 'Canary', [('3561164405', ''), ('2441561325', ''), ('4183861187', 'P')], 'Take 3: slimmest, most bird-like. All three lean toward a baby chick.'),
 ('Pets', 9, 'Hamster', [('3410348475', ''), ('846203869', 'P'), ('110517148', '')], 'Still too big in all three. Take 2 is the smallest, but has a teddy bear inside the cage.'),
 ('Pets', 14, 'Chinchilla', [('3285570938', ''), ('2255087874', 'P'), ('2012957008', '')], 'Take 2: llamas, cactus, village, busy sky.'),
 ('Pets', 15, 'Bearded Dragon', [('1471429119', 'P'), ('2436775043', ''), ('1915327886', '')], 'Take 1: the only one with a real beard and side spines.'),
 ('Pets', 16, 'Hermit Crab', [('2468636550', ''), ('2294008802', 'P'), ('801404823', '')], 'Take 2: true spiral snail shell. Beats the conch take.'),
 ('Pets', 18, 'Sugar Glider', [('3103937855', 'X'), ('1240678612', 'P'), ('834161023', 'X')], 'Takes 1 and 3 have bat wings. Take 2 has no wings, but no gliding flaps either.'),
 ('Pets', 19, 'Axolotl', [('1161081029', ''), ('439751491', ''), ('4044300340', 'P')], 'Take 3: frilly gills, no fangs, lily pads and boat.'),
 ('Pets', 22, 'Tortoise', [('1518343013', ''), ('1451881139', 'P'), ('1549880828', '')], 'Take 2: domed shell, stumpy legs. Takes 1 and 3 look like turtles.'),
]
OLD = None
CH = {'A': ('Approved', '#2E9E5B'), 'P': ('Pick', '#D9822B'), 'X': ('Re-roll', '#C0392B')}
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
    cells.append(f'<div style="display:flex;flex-direction:column;gap:6px;width:{3*TW+24}px"><div style="font-size:16px;font-weight:700">{name} <span style="font-weight:500;color:#8B867F">{pack} {slot}</span></div>'
                 f'<div style="display:flex;gap:12px">{pics}</div><div style="font-size:13px;color:#2D2A27">{note}</div></div>')

W = 3 * (3 * TW + 24) + 2 * 36 + 56
rows = (len(ROWS) + 2) // 3
H = 24 + 60 + rows * (TH + 84) + (rows - 1) * 22 + 40
open(f'{OUT}/Art-takes-1218.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Every take, 12-18 batch</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><div style="width:{W}px;height:{H}px;box-sizing:border-box;padding:24px 28px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:16px"><div style="font-size:28px;font-weight:700">Every take · next batch (36 of 84 so far)</div><div style="font-size:14px;color:#615C56">orange = proposed pick · red = failed · faded = not picked</div></div>
<div style="display:grid;grid-template-columns:repeat(3,{3*TW+24}px);gap:22px 36px">{''.join(cells)}</div>
</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print(W, H)
