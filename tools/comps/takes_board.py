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
ROWS = [  # 12-20 test batch (super-solver-current.js, 1 take each; ran the first 106-word version); last item = picture in that slot now
 ('Pets', 23, 'Gerbil', [('1549719191', 'X')], 'Fail: kangaroo pose with long legs, thin bare tail, giant strawberries.', None),
 ('Sea', 14, 'Shark', [('1278567391', 'F')], 'Pass, but the rows of teeth may be scary. Replaces Narwhal.', 'sea/14-narwhal.png'),
 ('Sea', 15, 'Walrus', [('3356957806', 'P')], 'Pass: tusks, whiskers, flippers. Lots of plain ice. Replaces Stingray.', 'sea/15-stingray.png'),
 ('Sea', 19, 'Seagull', [('149175183', 'P')], 'Pass: harbor, lighthouse, sandcastles. Replaces Manatee.', 'sea/19-manatee.png'),
 ('Sea', 20, 'Polar Bear', [('393900887', 'P')], 'Pass: cub, seals, icebergs. Lots of plain ice. Replaces Nudibranch.', 'sea/20-nudibranch.png'),
 ('Sea', 22, 'Puffin', [('3640335864', 'P')], 'Pass: true puffin beak, cliffs, lighthouse. Replaces Flying Fish.', 'sea/22-flying-fish.png'),
 ('Sea', 23, 'Blue Tang', [('4085197825', 'X')], 'Fail: looks like Dory, with Nemo-style clownfish (one has two tails).', 'sea/23-mantis-shrimp.png'),
 ('Sea', 24, 'Swordfish', [('367155516', 'X')], 'Fail: dolphin tail and gill marks.', 'sea/24-anglerfish.png'),
]
OLD = None
CH = {'A': ('Approved', '#2E9E5B'), 'P': ('Pass', '#2E9E5B'), 'F': ('Flag', '#D9822B'), 'X': ('Failed', '#C0392B')}
TW, TH = 252, 189
def thumb(path):
    im = Image.open(path).convert('RGB').resize((TW * 2, TH * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=78)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
PA = '/mnt/project-files/super-solver/pack-art/'
def thumbf(p): return thumb(p)
def img(seed, v, dim=False):
    ring = f'outline:4px solid {CH[v][1]};outline-offset:2px;' if v in CH else ''
    op = 'opacity:.55;' if dim or v == '' else ''
    return f'<div style="width:{TW}px;height:{TH}px;border-radius:8px;{ring}{op}background:url({thumb(SRC[seed])}) center/cover"></div>'
cells = []
for pack, slot, name, takes, note, cur in ROWS:
    curpic = (f'<div style="display:flex;flex-direction:column;gap:4px"><div style="width:{TW}px;height:{TH}px;border-radius:8px;outline:4px solid #2D2A27;outline-offset:2px;background:url({thumbf(PA + cur)}) center/cover"></div><div style="font-size:12px;font-weight:600;color:#2D2A27">In the slot now (rejected)</div></div>' if cur else f'<div style="width:{TW}px;height:{TH}px;border-radius:8px;border:2px dashed #B5AFA8;display:flex;align-items:center;justify-content:center;color:#8B867F;font-size:13px">Empty slot</div>')
    pics = curpic + ''.join(f'<div style="display:flex;flex-direction:column;gap:4px">{img(s, v)}<div style="font-size:12px;color:#615C56">Take {t} · {s}'
                   + (f' <span style="font-weight:600;color:#fff;background:{CH[v][1]};border-radius:5px;padding:0 5px">{CH[v][0]}</span>' if v in CH else '')
                   + '</div></div>' for t, (s, v) in enumerate(takes, 1))
    cells.append(f'<div style="display:flex;flex-direction:column;gap:6px;width:{4*TW+36}px"><div style="font-size:16px;font-weight:700">{name} <span style="font-weight:500;color:#8B867F">{pack} {slot}</span></div>'
                 f'<div style="display:flex;gap:12px">{pics}</div><div style="font-size:13px;color:#2D2A27">{note}</div></div>')

W = 3 * (4 * TW + 36) + 2 * 36 + 56
rows = (len(ROWS) + 2) // 3
H = 24 + 60 + rows * (TH + 84) + (rows - 1) * 22 + 40
open(f'{OUT}/Art-takes-1218.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Test batch, 12-20</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><div style="width:{W}px;height:{H}px;box-sizing:border-box;padding:24px 28px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:16px"><div style="font-size:28px;font-weight:700">Test batch · 12-20 (8 new animals) · picture in the slot now, then the test</div><div style="font-size:14px;color:#615C56">green = pass · orange = flag · red = fail · nothing approved yet</div></div>
<div style="display:grid;grid-template-columns:repeat(3,{4*TW+36}px);gap:22px 36px">{''.join(cells)}</div>
</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print(W, H)
