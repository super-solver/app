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
 ('Dogs', 4, 'Husky', [('1149252276', ''), ('3228695980', 'A'), ('3725199150', '')], 'Take 2: big and clear, mittens, footprints. All three have plain snow.'),
 ('Dogs', 22, 'Saint Bernard', [('3420060164', ''), ('3744628401', ''), ('320496833', '')], 'Not used: Ross picked the Cocker Spaniel for slot 22.'),
 ('Dogs', 22, 'Cocker Spaniel', [('1678317062', ''), ('3395589489', ''), ('1438037506', 'A')], 'Take 3: true spaniel ears, flowers up front. Approved for slot 22.'),
 ('Pets', 2, 'Kitten', [('2817424849', ''), ('211695594', 'A'), ('3112369055', '')], 'Take 2: clear tabby stripes, full greenhouse.'),
 ('Pets', 7, 'Canary', [('3561164405', ''), ('2441561325', ''), ('4183861187', 'A')], 'Take 3: slimmest, most bird-like. All three lean toward a baby chick.'),
 ('Pets', 9, 'Hamster', [('3410348475', ''), ('846203869', 'A'), ('110517148', '')], 'Still too big in all three. Take 2 is the smallest, but has a teddy bear inside the cage.'),
 ('Pets', 14, 'Chinchilla', [('3285570938', ''), ('2255087874', 'A'), ('2012957008', '')], 'Take 2: llamas, cactus, village, busy sky.'),
 ('Pets', 15, 'Bearded Dragon', [('1471429119', 'A'), ('2436775043', ''), ('1915327886', '')], 'Take 1: the only one with a real beard and side spines.'),
 ('Pets', 16, 'Hermit Crab', [('2468636550', ''), ('2294008802', 'A'), ('801404823', '')], 'Take 2: true spiral snail shell. Beats the conch take.'),
 ('Pets', 18, 'Sugar Glider', [('3103937855', 'X'), ('1240678612', 'A'), ('834161023', 'X')], 'Takes 1 and 3 have bat wings. Take 2 has no wings, but no gliding flaps either.'),
 ('Pets', 19, 'Axolotl', [('1161081029', ''), ('439751491', ''), ('4044300340', 'A')], 'Take 3: frilly gills, no fangs, lily pads and boat.'),
 ('Pets', 22, 'Tortoise', [('1518343013', ''), ('1451881139', 'A'), ('1549880828', '')], 'Take 2: domed shell, stumpy legs. Takes 1 and 3 look like turtles.'),
 ('Pets', 23, 'Capybara', [('3312602522', 'X'), ('4014240067', 'X'), ('4177367711', 'X')], 'All three are bears or beavers again (one has a beaver tail). Fourth fail.'),
 ('Pets', 24, 'Fennec Fox', [('965998769', ''), ('2121286691', ''), ('3104124936', 'P')], 'Take 3: biggest ears, tents, camel, balloon. Busier than the approved one.'),
 ('Sea', 3, 'Sea Otter', [('2124578386', ''), ('2962246201', 'P'), ('3948622789', '')], 'Take 2: floating on its back, lighthouse, boats. Take 1 sits up.'),
 ('Sea', 4, 'Pufferfish', [('1392356624', ''), ('1662908044', 'P'), ('3117539334', '')], 'Take 2 has a few spikes. None is fully puffed into a spiky ball.'),
 ('Sea', 5, 'Whale', [('338458427', 'P'), ('922315623', ''), ('3975348880', '')], 'Take 1: long white flipper, spout, island and boats. Reads as a humpback.'),
 ('Sea', 7, 'Penguin', [('365064808', ''), ('1303527044', 'P'), ('2377327116', '')], 'Take 2: big and clear, whale tail, fish, other penguins.'),
 ('Sea', 11, 'Manta Ray', [('76258249', 'P'), ('2635830129', ''), ('2688031190', '')], 'No teeth in any. Take 1: best wing shape, reef, turtle.'),
 ('Sea', 14, 'Narwhal', [('2028259613', 'P'), ('4081210205', ''), ('4235861704', '')], 'Take 1: tusk from the mouth, daytime. Take 3 has a unicorn horn. Water is a bit plain.'),
 ('Sea', 15, 'Stingray', [('417593536', 'X'), ('2620160384', ''), ('4185592318', 'P')], 'Take 3: diamond body seen from above. Take 1 is a starfish.'),
 ('Sea', 16, 'Hammerhead', [('557655948', 'X'), ('1744794466', 'X'), ('2358079262', 'X')], 'No hammer head in any of the three.'),
 ('Sea', 18, 'Lobster', [('1391614362', ''), ('1410043986', ''), ('3701355317', 'P')], 'Take 3: long segmented tail with a fan, big claws. Finally a lobster.'),
 ('Sea', 19, 'Manatee', [('2967500171', 'P'), ('3129940707', ''), ('3457743654', 'X')], 'Take 1: paddle tail, cypress roots, turtle. Take 3 is a seal.'),
 ('Sea', 20, 'Nudibranch', [('402461644', ''), ('1367418063', 'P'), ('2218910846', '')], 'Take 2: frilly orange back, moon blurry through the water.'),
 ('Sea', 22, 'Flying Fish', [('492528544', 'P'), ('2727405912', ''), ('3035129713', '')], 'Take 1: wing fins spread, gliding over waves.'),
 ('Sea', 23, 'Mantis Shrimp', [('1409933520', 'P'), ('1892017064', ''), ('3959495191', 'X')], 'Take 1: rainbow body, folded claws, but insect-like legs. Take 3 is a praying mantis.'),
 ('Sea', 24, 'Anglerfish', [('973461066', ''), ('2596311184', 'P'), ('4270823903', '')], 'Take 2: round lure on a stalk, lighter than the approved one.'),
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
<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:16px"><div style="font-size:28px;font-weight:700">Every take · next batch (all 84)</div><div style="font-size:14px;color:#615C56">green = approved · orange = proposed pick · red = failed · faded = not picked</div></div>
<div style="display:grid;grid-template-columns:repeat(3,{3*TW+24}px);gap:22px 36px">{''.join(cells)}</div>
</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print(W, H)
