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
ROWS = [
 ('Farm', 2, 'Rooster', [('3115336305', 'P'), ('1140345351', '')], 'Take 1: one big rooster. Take 2: smaller, extra hens.'),
 ('Farm', 23, 'Ostrich', [('3600116270', ''), ('1810274780', 'P')], 'Take 2: more going on, fuller savanna.'),
 ('Pets', 3, 'Budgie', [('875224240', ''), ('912952290', 'P')], 'Take 1 has a plain sky corner.'),
 ('Pets', 6, 'Ferret', [('2031925482', ''), ('2036478828', 'P')], 'Take 2: long ferret body. Take 1 is small, in a hole.'),
 ('Pets', 8, 'Mouse', [('2333303604', ''), ('100911415', 'P')], 'Take 1 has a dog-like snout.'),
 ('Pets', 12, 'Tree Frog', [('2799681856', 'P'), ('4182746108', '')], 'Both good. Take 1 has more detail.'),
 ('Pets', 14, 'Chinchilla', [('2710353809', ''), ('230282934', 'P')], 'Take 2: rounder, more chinchilla-like.'),
 ('Pets', 15, 'Bearded Dragon', [('1580179043', 'P'), ('932530235', '')], 'Take 1 has the spiky beard. Take 2 has cactus.'),
 ('Pets', 16, 'Hermit Crab', [('3459416470', 'P'), ('2854836277', '')], 'Both shells look like scallops, not spiral shells.'),
 ('Pets', 18, 'Sugar Glider', [('4168313072', ''), ('3778885223', 'P')], 'Both are dark night scenes.'),
 ('Pets', 19, 'Axolotl', [('3124103615', 'P'), ('1221916921', '')], 'Take 2 looks like a hedgehog.'),
 ('Pets', 20, 'Cockatoo', [('1691624217', ''), ('3560022193', 'P')], 'Take 1 has a plain sky.'),
 ('Pets', 22, 'Leopard Gecko', [('1729966433', 'X'), ('2894878794', 'X')], 'Both read as a spotted cat. Re-roll.'),
 ('Pets', 23, 'Capybara', [('3430475004', 'X'), ('2742858279', 'X')], 'Both read as a bear. Re-roll.'),
 ('Pets', 24, 'Fennec Fox', [('3536234159', 'A'), ('531696634', '')], 'Take 2 neck too long.'),
 ('Sea', 16, 'Hammerhead', [('1383149244', ''), ('3441318034', 'A')], 'Neither has a hammer head. Take 2 is busier.'),
 ('Sea', 18, 'Lobster', [('3884591695', 'A'), ('3727692484', '')], 'Both read as a crab (no long tail). Take 2 has four eyes.'),
 ('Sea', 22, 'Flying Fish', [('986527802', 'A'), ('1770424930', '')], 'Take 2 odd fins. Both have a lot of plain sky.'),
 ('Sea', 23, 'Mantis Shrimp', [('1970032853', 'A'), ('325418256', '')], 'Take 2: no claws, spider legs, scribble.'),
 ('Sea', 24, 'Anglerfish', [('565320265', 'A'), ('3126822708', '')], 'Both dark and low contrast.'),
]
OLD = ('Sent again: the 12-17 takes you already turned down', ['201440017', '2479104578', '3029524052', '1739981455',
       '1737080254', '963771058', '3720753160', '815372055'])
CH = {'A': ('Approved', '#2E9E5B'), 'P': ('Proposed', '#D9822B'), 'X': ('Re-roll', '#C0392B')}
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
old = ''.join(f'<div style="display:flex;flex-direction:column;gap:4px">{img(s, "", True)}<div style="font-size:12px;color:#8B867F">{s}</div></div>' for s in OLD[1])
W = 4 * (2 * TW + 12) + 3 * 36 + 56
rows = (len(ROWS) + 3) // 4
H = 24 + 60 + rows * (TH + 84) + (rows - 1) * 22 + 40 + 30 + TH + 24 + 30 - 120
open(f'{OUT}/Art-takes-1218.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Every take, 12-18 batch</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><div style="width:{W}px;height:{H}px;box-sizing:border-box;padding:24px 28px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:16px"><div style="font-size:28px;font-weight:700">Every take · 12-18 batch (40 pictures)</div><div style="font-size:14px;color:#615C56">green = approved by Ross · orange = proposed, waiting for Ross · red = re-roll · faded = not picked</div></div>
<div style="display:grid;grid-template-columns:repeat(4,{2*TW+12}px);gap:22px 36px">{''.join(cells)}</div>
<div style="font-size:18px;font-weight:700;margin:30px 0 10px">{OLD[0]} <span style="font-weight:500;font-size:14px;color:#8B867F">Mantis Shrimp, Flying Fish, Hammerhead, Anglerfish, two takes each</span></div>
<div style="display:flex;gap:12px">{old}</div></div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print(W, H)
