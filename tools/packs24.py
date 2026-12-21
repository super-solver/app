# Super Solver 0.4.0 (Ross 12-20): 24 puzzles per pack from the approved "Pack pictures" boards.
# Usage: python3 -I tools/packs24.py PACK_ART_DIR
#   PACK_ART_DIR = /mnt/project-files/super-solver/pack-art (pack-art.json + <pack>/NN-name.png|jpg, written by tools/comps/pack_art_board.py)
# Writes:
#   art/<slug>.jpg          board picture, 1520 x 1140 JPEG q88 (new pictures; Hamster and Whale get their new renders)
#   tools/puzzles.txt       id slug md5, in play order (id = <pack>:<slot index>)
#   css/art.css             one class per puzzle
#   js/packs.js             PACKS items + tints, FACEPT, ART, and OLD_IDS (the 0.3 ids of the 6 originals, for the save migration)
# Puzzle ids follow the play order. The 6 originals of each pack keep their slug, so their jigsaw cuts stay the same;
# the save migration in Main.js moves their progress from the old ids (0-5) to the new slots.
import sys, os, json, hashlib, re
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, '..')
PA = sys.argv[1]
J = json.load(open(os.path.join(PA, 'pack-art.json')))
FACES = json.load(open(os.path.join(HERE, 'comps', 'pack_faces.json')))
OLD = {}  # old id -> slug (0.3.x), from the 0.3 list kept in tools/puzzles-0.3.txt
for line in open(os.path.join(HERE, 'puzzles-0.3.txt')):
    if line.strip():
        pid, slug = line.split()[:2]
        OLD[pid] = slug
OLD_BY_SLUG = {v: k for k, v in OLD.items()}
ORDER = ['farm', 'dogs', 'pets', 'sea']
NAMES = {'farm': 'Farm Animals', 'dogs': 'Dogs', 'pets': 'Domestic Pets', 'sea': 'Sea Creatures'}
AT = {'farm': 0, 'dogs': 3, 'pets': 6, 'sea': 9}
# originals: board name -> slug (Retriever keeps its old slug)
ORIG = {'Retriever': 'golden-retriever'}
# the originals keep their 0.3 thumbnail tints
OLD_TINT = {"Cow": "#FCE6C8", "Pig": "#F9D3DA", "Sheep": "#E8EEF5", "Chicken": "#FFF0C2", "Horse": "#EADBC8", "Duck": "#DDF0F7", "Puppy": "#D8EDCF", "Beagle": "#F2E3CF", "Poodle": "#F1E0EE", "Dalmatian": "#ECECEC", "Corgi": "#FBE3C6", "Retriever": "#F6E7C4", "Cat": "#F8D9E2", "Rabbit": "#EFE3D6", "Hamster": "#FBE6C9", "Goldfish": "#FFE0C7", "Parrot": "#DDF2D2", "Turtle": "#D9EEDF", "Octopus": "#CFE6F8", "Whale": "#D6E2F5", "Dolphin": "#D3EEF5", "Crab": "#FADAD2", "Sea Turtle": "#D5F0E6", "Clownfish": "#FFE2C8"}

def slugify(n):
    return re.sub(r'[^a-z0-9]+', '-', n.lower()).strip('-')

def tint(im):
    s = im.resize((1, 1), Image.BOX).getpixel((0, 0))
    return '#%02X%02X%02X' % tuple(round(c * .35 + 255 * .65) for c in s[:3])

lines, css, packs, facept, art, oldids = [], [], [], {}, {}, {}
for k in ORDER:
    items, tints, fp = [], [], []
    for i, it in enumerate(sorted(J[k], key=lambda x: x['slot'])):
        name, src = it['name'], it['source']
        pid = f'{k}:{i}'
        slug = ORIG.get(name) or slugify(name)
        orig_slug = slug if f'{slug}' in OLD_BY_SLUG else None
        out = os.path.join(APP, 'art', slug + '.jpg')
        if src and not src.startswith('art:'):
            im = Image.open(os.path.join(PA, it['file'])).convert('RGB').resize((1520, 1140), Image.LANCZOS)
            im.save(out, 'JPEG', quality=88)
        im = Image.open(out).convert('RGB')
        if orig_slug:
            oldids[OLD_BY_SLUG[slug]] = pid
        md5 = hashlib.md5(open(out, 'rb').read()).hexdigest()
        lines.append(f'{pid} {slug} {md5}')
        css.append(f'.art-{k}-{i}{{background-image:url(../art/{slug}.jpg)}}')
        art[pid] = f'art art-{k}-{i}'
        items.append(name)
        tints.append(OLD_TINT[name] if orig_slug and name in OLD_TINT else tint(im))
        f = FACES.get(k, {}).get(name) or [.5, .4, .3]
        fp.append([round(v, 3) for v in f])
    packs.append({'k': k, 'name': NAMES[k], 'at': AT[k], 'items': items, 'tints': tints})
    facept[k] = fp
assert len(oldids) == 24, sorted(oldids)
open(os.path.join(HERE, 'puzzles.txt'), 'w').write('\n'.join(lines) + '\n')
open(os.path.join(APP, 'css', 'art.css'), 'w').write('/* Written by tools/packs24.py. */\n' + '\n'.join(css) + '\n')
js = ('// Written by tools/packs24.py (0.4.0, Ross 12-20): the 4 built-in packs, 24 puzzles each, in play order.\n'
      '// face close-up per picture: [centre x, centre y, face width] as fractions of the 4:3 picture (set on the Pack pictures boards).\n'
      'export const PACKS=' + json.dumps(packs, ensure_ascii=False, separators=(',', ':')) + ';\n'
      'export const FACEPT=' + json.dumps(facept, separators=(',', ':')) + ';\n'
      'export const ART=' + json.dumps(art, separators=(',', ':')) + ';\n'
      '// 0.3.x id of each original picture -> its 0.4.0 id (save migration).\n'
      'export const OLD_IDS=' + json.dumps(oldids, separators=(',', ':')) + ';\n')
open(os.path.join(APP, 'js', 'packs.js'), 'w').write(js)
print(len(lines), 'puzzles', oldids)
