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
 'farm': ('Farm Animals', [('Cow','art:cow'),('Rooster','3115336305'),('Goat','3135759814'),('Donkey','4006658131'),
   ('Pig','art:pig'),('Turkey','1939210652'),('Goose','2921808127'),('Pony','1615124829'),
   ('Sheep','art:sheep'),('Field Mouse','2331232212'),('Frog','4061977391'),('Barn Owl','2314482790'),
   ('Chicken','art:chicken'),('Llama','4075468831'),('Highland Cow','3371352308'),('Guinea Fowl','1229786017'),
   ('Horse','art:horse'),('Water Buffalo','2596915948'),('Yak','1075420175'),('Peacock','2756417436'),
   ('Duck','art:duck'),('Camel','1755547242'),('Ostrich','1810274780'),('Reindeer','295415903')]),
 'dogs': ('Dogs', [('Puppy','art:puppy'),('Shiba Inu','1688537381'),('Dalmatian Puppy','943030362'),('Husky','3228695980'),
   ('Beagle','art:beagle'),('Dachshund','3345315833'),('Pug','1272823414'),('Labrador','3528162211'),
   ('Poodle','art:poodle'),('Shiba Inu, Autumn','232045201'),('Bernese','4278900223'),('Border Collie','2552064009'),
   ('Dalmatian','art:dalmatian'),('French Bulldog','4122519075'),('Basset Hound','204918680'),('Chihuahua','2998125214'),
   ('Corgi','art:corgi'),('Dalmatian, Dog Show','1290402374'),('Samoyed','2399156982'),('Shih Tzu','2493071620'),
   ('Retriever','art:golden-retriever'),('Cocker Spaniel','1438037506'),('Whippet','3092560380'),('Dalmatian, Campsite','2023039450')]),
 'pets': ('Domestic Pets', [('Cat','art:cat'),('Kitten','211695594'),('Budgie','912952290'),('Hedgehog','609474351'),
   ('Rabbit','art:rabbit'),('Ferret','2036478828'),('Canary','4183861187'),('Mouse','100911415'),
   ('Hamster','846203869'),('Koi','562514196'),('Snail','3787358028'),('Tree Frog','2799681856'),
   ('Goldfish','art:goldfish'),('Chinchilla','2255087874'),('Bearded Dragon','1471429119'),('Hermit Crab','2294008802'),
   ('Parrot','art:parrot'),('Sugar Glider','1240678612'),('Axolotl','4044300340'),('Cockatoo','3560022193'),
   ('Turtle','art:turtle'),('Tortoise','1451881139'),('Gerbil','1790369113'),('Fennec Fox','3104124936')]),
 'sea': ('Sea Creatures', [('Octopus','art:octopus'),('Seahorse','1548742397'),('Sea Otter','2962246201'),('Pufferfish','1662908044'),
   ('Whale','338458427'),('Starfish','4228933420'),('Penguin','1303527044'),('Jellyfish','2071905664'),
   ('Dolphin','art:dolphin'),('Harbor Seal','1497681496'),('Manta Ray','76258249'),('Pelican','1474398305'),
   ('Crab','art:crab'),('Shark','1278567391'),('Walrus','3356957806'),('Orca','2192770163'),
   ('Sea Turtle','art:sea-turtle'),('Lobster','844492260'),('Seagull','149175183'),('Polar Bear','393900887'),
   ('Clownfish','art:clownfish'),('Puffin','3640335864'),('Parrotfish','3412202889'),('Swordfish','2697312935')]),
}
PICKS = {'1857223620','3345315833','1272823414','1290402374','2552064009','2493071620'}  # re-roll batch 1 picks
# Re-roll 2 (Ross 12-18): APPROVED = picks Ross approved; PROPOSED = my picks, waiting for Ross
APPROVED = {'3115336305','1810274780','1790369113','3412202889','2697312935','1278567391','3356957806','149175183','393900887','3640335864','1688537381','2962246201','76258249','2192770163','844492260','3228695980','1438037506','211695594','4183861187','846203869','2255087874','1471429119','2294008802','1240678612','4044300340','1451881139','3536234159','565320265','3441318034','3884591695','986527802','1970032853'}
PROPOSED = {'1688537381','3787358028','2192770163','2962246201','1662908044','338458427','1303527044','76258249','3701355317','3104124936','3115336305','1810274780','912952290','2036478828','100911415','2799681856','230282934','1580179043','3459416470','3778885223','3124103615','3560022193'}
NOTE = {'2028259613': 'REJECTED: tusk not from the lip', '4185592318': 'REJECTED: on the surface, looks weird', '2967500171': 'REJECTED: floating, wrong setting', '1367418063': 'REJECTED: looks weird', '2596311184': 'REJECTED: looks wrong', '1409933520': 'REJECTED: terrifying', '492528544': 'REJECTED: whale tail', '1303527044': 'floating fish on the water?', '844492260': 'buck teeth?', '1662908044': 'few spikes', '846203869': 'too big, re-roll', '1240678612': 'no flaps', '3441318034': 'no hammer', '3884591695': 'crab-like', '3778885223': 'dark', '565320265': 'dark', '986527802': 'plain sky'}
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
            # renders not in RENDER_DIRS any more: use the copy already saved in pack-art
            path = SRC.get(src) or (glob.glob(f'{SAVE}/{k}/{i:02d}-{slug}.*') or [None])[0]
            if not path: sys.exit(f'missing render {src} for {k} {name}')
            tag = (('Re-roll pick', '#8B5CF6') if src in PICKS else ('Approved', '#2E9E5B') if src in APPROVED
                   else ('Proposed', '#D9822B') if src in PROPOSED else None)
        else:
            path = None
        if path:
            ext = os.path.splitext(path)[1]
            dst = f'{SAVE}/{k}/{i:02d}-{slug}{ext}'
            for old in glob.glob(f'{SAVE}/{k}/{i:02d}-*'):
                if old != dst: os.remove(old)  # slot changed name or file type
            if not os.path.exists(dst) or os.path.getsize(dst) != os.path.getsize(path): shutil.copyfile(path, dst)
            img = f'<div style="position:relative;overflow:hidden;width:{TW}px;height:{TH}px;border-radius:10px;background:url({thumb(path)}) center/cover;box-shadow:0 1px 0 rgba(40,30,20,.06),0 4px 10px rgba(40,30,20,.08)">{boxes(k, i, src, name)}</div>'
        else:
            img = (f'<div style="width:{TW}px;height:{TH}px;box-sizing:border-box;border-radius:10px;border:2px dashed #B9B2A8;background:#F3F1ED;'
                   f'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#8B867F">'
                   f'<div style="font-size:20px;font-weight:600">{name}</div><div style="font-size:13px">In the next batch</div></div>')
        chip = f'<span style="font-size:11px;font-weight:600;color:#fff;background:{tag[1]};border-radius:6px;padding:1px 6px">{tag[0]}</span>' if tag else ''
        if src in NOTE: chip += f'<span style="font-size:11px;font-weight:600;color:#B4431F">{NOTE[src]}</span>'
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
