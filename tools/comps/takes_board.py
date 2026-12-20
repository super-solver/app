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
ROWS = [  # current batch (super-solver-current.js, 12-19 notes), prompts checked against the PNG metadata; last item = current pick
 ('Dogs', 2, 'Shiba Inu', [('1260083906', ''), ('1688537381', 'P'), ('2100625170', '')], 'All three stand on grass now. Take 2: full body, bridge, lanterns. Better than the current one on water.', 'dogs/02-shiba-inu.png'),
 ('Pets', 9, 'Hamster', [('1787363863', 'X'), ('2035323259', 'X'), ('648869310', 'X')], 'Keep current. Still big in all three, and a teddy bear sits in the cage again in every take.', 'pets/09-hamster.png'),
 ('Pets', 10, 'Koi', [('1673603854', 'X'), ('3343037045', 'X'), ('3995183815', 'X')], 'Keep current. The split works, but the bottom half is mostly empty water.', 'pets/10-koi.png'),
 ('Pets', 11, 'Snail', [('1202708781', ''), ('1372436599', ''), ('3787358028', 'P')], 'Take 3: smaller snail, houses, boots, mushrooms. Take 1 has rain streaks.', 'pets/11-snail.png'),
 ('Pets', 18, 'Sugar Glider', [('1758924178', 'X'), ('2337176654', 'X'), ('2856273961', 'X')], 'Keep current. All three have bat wings again.', 'pets/18-sugar-glider.png'),
 ('Pets', 19, 'Axolotl', [('2176556202', 'X'), ('3322191755', 'X'), ('4015365353', 'X')], 'Keep current. Fish tails, weak gills, empty water.', 'pets/19-axolotl.png'),
 ('Pets', 23, 'Capybara', [('1478988741', 'X'), ('1807667960', 'X'), ('3816771825', 'X')], 'All three are bears again. Fifth fail.', None),
 ('Sea', 5, 'Whale', [('1073748125', 'X'), ('1446608028', 'X'), ('722185506', 'X')], 'Keep current. Mostly empty water; take 2 looks like an orca.', 'sea/05-whale.png'),
 ('Sea', 14, 'Narwhal', [('1064797920', 'X'), ('2161260157', 'X'), ('3019001806', 'X')], 'Keep current. Take 1 is a seal with a horn, take 2 is tiny, take 3 has the tusk on top of its head.', 'sea/14-narwhal.png'),
 ('Sea', 16, 'Orca', [('1913339959', ''), ('2192770163', 'P'), ('3577861038', '')], 'Take 2: clear orca, lighthouse, boat. The bottom half is a bit plain. Replaces the Hammerhead, or pick the Squid.', 'sea/16-hammerhead.png'),
 ('Sea', 16, 'Squid', [('1334386277', ''), ('2354695519', ''), ('3589475604', '')], 'Busy reefs, but each one has eight curly arms and no long tentacles, so it reads close to the Octopus (Sea 1).', 'sea/16-hammerhead.png'),
 ('Sea', 18, 'Lobster', [('221288991', 'X'), ('844492260', 'P'), ('97294090', 'X')], 'Take 2: two claws, long tail, reads as a lobster. Takes 1 and 3 are crabs.', 'sea/18-lobster.png'),
 ('Sea', 19, 'Manatee', [('1550429600', ''), ('2088154599', ''), ('3957171081', '')], 'Good manatees, no floating, but the water is plainer than the current one. Your call.', 'sea/19-manatee.png'),
 ('Sea', 20, 'Nudibranch', [('1018393467', ''), ('2530173278', ''), ('304454405', '')], 'They look like snails with horns. Busy reef. Close call against the current one.', 'sea/20-nudibranch.png'),
 ('Sea', 22, 'Flying Fish', [('2023095646', 'X'), ('2768497082', 'X'), ('245435285', 'X')], 'Keep current. Dolphins and sharks, no forked tail.', 'sea/22-flying-fish.png'),
 ('Sea', 23, 'Mantis Shrimp', [('1884144919', 'X'), ('3600046707', 'X'), ('4274194229', 'X')], 'Keep current. Still bug-like with frog faces.', 'sea/23-mantis-shrimp.png'),
]
OLD = None
CH = {'A': ('Approved', '#2E9E5B'), 'P': ('Pick', '#D9822B'), 'X': ('Failed', '#C0392B')}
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
    curpic = (f'<div style="display:flex;flex-direction:column;gap:4px"><div style="width:{TW}px;height:{TH}px;border-radius:8px;outline:4px solid #2D2A27;outline-offset:2px;background:url({thumbf(PA + cur)}) center/cover"></div><div style="font-size:12px;font-weight:600;color:#2D2A27">Current pick</div></div>' if cur else f'<div style="width:{TW}px;height:{TH}px;border-radius:8px;border:2px dashed #B5AFA8;display:flex;align-items:center;justify-content:center;color:#8B867F;font-size:13px">No current pick</div>')
    pics = curpic + ''.join(f'<div style="display:flex;flex-direction:column;gap:4px">{img(s, v)}<div style="font-size:12px;color:#615C56">Take {t} · {s}'
                   + (f' <span style="font-weight:600;color:#fff;background:{CH[v][1]};border-radius:5px;padding:0 5px">{CH[v][0]}</span>' if v in CH else '')
                   + '</div></div>' for t, (s, v) in enumerate(takes, 1))
    cells.append(f'<div style="display:flex;flex-direction:column;gap:6px;width:{4*TW+36}px"><div style="font-size:16px;font-weight:700">{name} <span style="font-weight:500;color:#8B867F">{pack} {slot}</span></div>'
                 f'<div style="display:flex;gap:12px">{pics}</div><div style="font-size:13px;color:#2D2A27">{note}</div></div>')

W = 3 * (4 * TW + 36) + 2 * 36 + 56
rows = (len(ROWS) + 2) // 3
H = 24 + 60 + rows * (TH + 84) + (rows - 1) * 22 + 40
open(f'{OUT}/Art-takes-1218.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Every take, 12-19 batch</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><div style="width:{W}px;height:{H}px;box-sizing:border-box;padding:24px 28px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:16px"><div style="font-size:28px;font-weight:700">Every take · 12-19 batch (48) · current pick first</div><div style="font-size:14px;color:#615C56">black = current pick · green = approved · orange = proposed pick · red = failed · faded = not picked</div></div>
<div style="display:grid;grid-template-columns:repeat(3,{4*TW+36}px);gap:22px 36px">{''.join(cells)}</div>
</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print(W, H)
