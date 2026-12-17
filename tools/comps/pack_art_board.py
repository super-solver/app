# "Pack pictures" canvas page (Ross 12-17): the single source of truth for every pack picture, 24 per pack.
# The 6 original pictures are spread evenly (slots 1, 5, 9, 13, 17, 21 = first column of each row of 4).
# Slots waiting for re-roll round 2 show a placeholder. Also copies the chosen files to
# /mnt/project-files/super-solver/pack-art/<pack>/NN-name.<ext>.
# Usage: python3 -I pack_art_board.py APP_DIR RENDER_DIRS(colon-separated) OUT_DIR
import sys, io, base64, glob, re, os, shutil, json
from PIL import Image
APP, DIRS, OUT = sys.argv[1], sys.argv[2].split(':'), sys.argv[3]
SRC = {}
for d in DIRS:
    for f in glob.glob(os.path.join(d, '*.png')):
        m = re.search(r'(\d{5,})(?: copy)?\.png$', f)
        if m: SRC.setdefault(m.group(1), f)
# (name, source): 'art:<file>' = original in the app, a seed = Draw Things render, None = waiting for re-roll round 2
P = {
 'farm': ('Farm Animals', [('Cow','art:cow'),('Rooster',None),('Goat','3135759814'),('Donkey','4006658131'),
   ('Pig','art:pig'),('Turkey','1939210652'),('Goose','2921808127'),('Pony','1615124829'),
   ('Sheep','art:sheep'),('Field Mouse','2331232212'),('Frog','4061977391'),('Barn Owl','2314482790'),
   ('Chicken','art:chicken'),('Llama','4075468831'),('Highland Cow','3371352308'),('Guinea Fowl','1229786017'),
   ('Horse','art:horse'),('Water Buffalo','2596915948'),('Yak','1075420175'),('Peacock','2756417436'),
   ('Duck','art:duck'),('Camel','1755547242'),('Ostrich',None),('Reindeer','295415903')]),
 'dogs': ('Dogs', [('Puppy','art:puppy'),('Shiba Inu','1130307841'),('Dalmatian Puppy','943030362'),('Husky','1857223620'),
   ('Beagle','art:beagle'),('Dachshund','3345315833'),('Pug','1272823414'),('Labrador','3528162211'),
   ('Poodle','art:poodle'),('Shiba Inu, Autumn','232045201'),('Bernese','4278900223'),('Border Collie','2552064009'),
   ('Dalmatian','art:dalmatian'),('French Bulldog','4122519075'),('Basset Hound','204918680'),('Chihuahua','2998125214'),
   ('Corgi','art:corgi'),('Dalmatian, Dog Show','1290402374'),('Samoyed','2399156982'),('Shih Tzu','2493071620'),
   ('Retriever','art:golden-retriever'),('Shiba Inu Puppy','3704428712'),('Whippet','3092560380'),('Dalmatian, Campsite','2023039450')]),
 'pets': ('Domestic Pets', [('Cat','art:cat'),('Guinea Pig','3238411830'),('Budgie',None),('Hedgehog','609474351'),
   ('Rabbit','art:rabbit'),('Ferret',None),('Canary','519611675'),('Mouse',None),
   ('Hamster','art:hamster'),('Koi','562514196'),('Snail','3019343068'),('Tree Frog',None),
   ('Goldfish','art:goldfish'),('Chinchilla',None),('Bearded Dragon',None),('Hermit Crab',None),
   ('Parrot','art:parrot'),('Sugar Glider',None),('Axolotl',None),('Cockatoo',None),
   ('Turtle','art:turtle'),('Leopard Gecko',None),('Capybara',None),('Fennec Fox',None)]),
 'sea': ('Sea Creatures', [('Octopus','art:octopus'),('Seahorse','1548742397'),('Sea Otter','1680540667'),('Pufferfish','2629848129'),
   ('Whale','art:whale'),('Starfish','4228933420'),('Penguin','4006724474'),('Jellyfish','2071905664'),
   ('Dolphin','art:dolphin'),('Harbor Seal','1497681496'),('Manta Ray','3667122061'),('Pelican','1474398305'),
   ('Crab','art:crab'),('Narwhal','2294383917'),('Stingray','927403442'),('Hammerhead',None),
   ('Sea Turtle','art:sea-turtle'),('Lobster',None),('Manatee','1072388220'),('Nudibranch','832778882'),
   ('Clownfish','art:clownfish'),('Flying Fish',None),('Mantis Shrimp',None),('Anglerfish',None)]),
}
PICKS = {'1857223620','3345315833','1272823414','1290402374','2552064009','2493071620'}  # re-roll batch 1 picks
SAVE = '/mnt/project-files/super-solver/pack-art'
TW, TH = 252, 189
# face points of the 6 originals = FACEPT in js/Main.js [cx, cy, width] (fractions of the 4:3 picture)
FACE = {'farm':[[.475,.38,.30],[.64,.38,.30],[.52,.43,.28],[.46,.33,.28],[.50,.32,.30],[.50,.40,.32]],
 'dogs':[[.50,.44,.30],[.52,.47,.26],[.49,.40,.28],[.50,.40,.26],[.50,.44,.28],[.49,.40,.28]],
 'pets':[[.50,.32,.25],[.49,.35,.26],[.49,.38,.30],[.50,.50,.22],[.50,.38,.22],[.61,.42,.25]],
 'sea':[[.51,.38,.30],[.41,.46,.30],[.37,.40,.28],[.50,.50,.32],[.40,.42,.22],[.49,.46,.28]]}
FACES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pack_faces.json')))
def boxes(k, i, src, name):
    sq = f'<div style="position:absolute;left:{TW/8}px;top:0;width:{TH}px;height:{TH}px;box-sizing:border-box;border:2px dashed rgba(255,255,255,.9);box-shadow:0 0 0 400px rgba(20,16,12,.38)"></div>'
    pt = FACES.get(k, {}).get(name)
    if not pt and src and src.startswith('art:'): pt = FACE[k][(i - 1) // 4]
    cx, cy, w = pt or [.5, .36, .32]; s = w * TW
    # gold solid = face set; gold dashed = default spot, drag it onto the face
    fc = f'<div style="position:absolute;left:{cx*TW-s/2:.1f}px;top:{cy*TH-s/2:.1f}px;width:{s:.1f}px;height:{s:.1f}px;box-sizing:border-box;border:2.5px {"solid" if pt else "dashed"} #F2B01E;border-radius:4px"></div>'
    return sq + fc
def thumb(path):
    im = Image.open(path).convert('RGB').resize((TW * 2, TH * 2), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=78)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
manifest = {}
for k, (title, items) in P.items():
    os.makedirs(f'{SAVE}/{k}', exist_ok=True)
    cells, man = [], []
    for i, (name, src) in enumerate(items, 1):
        slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
        tag, img = '', None
        if src and src.startswith('art:'):
            path = f'{APP}/art/{src[4:]}.jpg'; tag = ('Original', '#3B7DD8')
        elif src:
            path = SRC[src]; tag = ('Re-roll pick', '#8B5CF6') if src in PICKS else None
        else:
            path = None
        if path:
            ext = os.path.splitext(path)[1]
            dst = f'{SAVE}/{k}/{i:02d}-{slug}{ext}'
            if not os.path.exists(dst): shutil.copyfile(path, dst)
            img = f'<div style="position:relative;overflow:hidden;width:{TW}px;height:{TH}px;border-radius:10px;background:url({thumb(path)}) center/cover;box-shadow:0 1px 0 rgba(40,30,20,.06),0 4px 10px rgba(40,30,20,.08)">{boxes(k, i, src, name)}</div>'
        else:
            img = (f'<div style="width:{TW}px;height:{TH}px;box-sizing:border-box;border-radius:10px;border:2px dashed #B9B2A8;background:#F3F1ED;'
                   f'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#8B867F">'
                   f'<div style="font-size:20px;font-weight:600">{name}</div><div style="font-size:13px">Waiting for re-roll round 2</div></div>')
        chip = f'<span style="font-size:11px;font-weight:600;color:#fff;background:{tag[1]};border-radius:6px;padding:1px 6px">{tag[0]}</span>' if tag else ''
        cells.append(f'<div style="display:flex;flex-direction:column;gap:5px">{img}<div style="display:flex;gap:6px;align-items:center;font-size:15px;font-weight:600;color:#2D2A27"><span style="color:#8B867F">{i}</span>{name}{chip}</div></div>')
        man.append({'slot': i, 'name': name, 'source': src or 'pending', 'file': f'{k}/{i:02d}-{slug}{os.path.splitext(path)[1]}' if path else None})
    manifest[k] = man
    done = sum(1 for _, s in items if s)
    h = 24 + 46 + 6 * (TH + 30) + 5 * 16 + 30
    body = ''.join(cells)
    open(f'{OUT}/Art-{k}.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title} pictures</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><div data-pack="{k}" style="width:1133px;height:{h}px;box-sizing:border-box;padding:24px 28px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:14px"><div style="font-size:28px;font-weight:700">{title}</div><div style="font-size:14px;color:#615C56">{done} of 24 ready · in play order · the 6 originals start each row · dashed = slider square · gold = face close-up (dashed gold = not set yet, drag onto the face)</div></div>
<div style="display:grid;grid-template-columns:repeat(4,{TW}px);gap:16px 18px">{body}</div></div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
    print(k, done, h)
json.dump(manifest, open(f'{SAVE}/pack-art.json', 'w'), indent=1)
