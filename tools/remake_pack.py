#!/usr/bin/env python3
"""A core pack gets new pictures, and its current ones become an extra pack, "<Pack> (Classic)" (Ross 12-31).

Usage: python3 -I tools/remake_pack.py PACK PICTURES_DIR FACES_JSON
  PACK           farm, dogs, pets or sea
  PICTURES_DIR   the 24 new pictures, 4:3, named ...-NN-<name>-<take>-seed<seed>.png
  FACES_JSON     {"<pack>": {"Cow": [centre x, centre y, width], ...}, "slide": {"Rooster": 0, ...}, "order": ["Cow", "Pig", ...]}
                 slide = where the square of the square sliders sits (0 = left edge, 1 = right edge), only where it is not the centre
                 order = the play order of the new pack; the Classic pack keeps the old one
The first puzzle of the order is also the face on Home, in every pack (Ross 12-31).
Run it again to change crops or pictures, or to swap an animal (a new picture file, and its name in place of the old one in FACES_JSON): the Classic pack is only made once, from the pictures that were there before.
Writes packs/<pack>c/ (once), art/<slug>.jpg, art/face-<pack>.jpg, js/packs.js, css/art.css, tools/puzzles.txt, tools/comps/pack_faces.json. Then add the Classic pack to js/extras-list.js.
"""
import glob, hashlib, json, os, re, shutil, sys
from PIL import Image

pack, pics, faces = sys.argv[1:4]
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
at = lambda *p: os.path.join(APP, *p)
# the pack's colors on Home, as in the Crayon look (js/skins.js)
CARD = {'farm': ['#FFE3A8', '#F2B23E', '#24336E', '#F2C94C'], 'dogs': ['#D3F2C0', '#6FC34E', '#263D2A', '#7DBA62'], 'pets': ['#FFD3E3', '#EC7FA8', '#43293A', '#DE7FA1'], 'sea': ['#C8EEFF', '#4FB3EA', '#1E3552', '#5FA8E0']}

js = open(at('js', 'packs.js')).read()
def read(name): return json.loads(re.search(r'^export const %s=(.*);$' % name, js, re.M)[1])
def write(name, v):
    global js
    line = 'export const %s=%s;' % (name, json.dumps(v, ensure_ascii=False, separators=(',', ':')))
    js = re.sub(r'^export const %s=.*;$' % name, lambda m: line, js, flags=re.M)
PACKS, FACEPT, SLIDEAT = read('PACKS'), read('FACEPT'), read('SLIDEAT')
P = next(p for p in PACKS if p['k'] == pack)
rows = [l.split() for l in open(at('tools', 'puzzles.txt')) if l.strip()]
was = [r[1] for r in rows if r[0].startswith(pack + ':')]
slug = dict(zip(P['items'], was))
J = json.load(open(faces))
F, order = J[pack], J['order']
assert sorted(F) == sorted(order) and len(order) == len(set(order)) == len(P['items']), 'the same names everywhere'
for n in order:  # a name that is new in the pack takes the place of one that is gone
    slug.setdefault(n, re.sub('[ ,]+', '-', n.lower()))
slugs = [slug[n] for n in order]
def find(n):  # by the picture's name in the app: "Dalmatian, Dog Show" = ...-18-dalmatian-dog-show-a-seed1.png
    s = re.sub('[ ,]+', '-', n.lower())
    L = [f for f in glob.glob(os.path.join(pics, '*')) if re.search(r'-\d\d-%s(-[a-z])?-seed' % s, os.path.basename(f))]
    assert len(L) == 1, (s, L)
    return L[0]
files = [find(n) for n in order]

classic = at('packs', pack + 'c')
if not os.path.exists(os.path.join(classic, 'pack.json')):
    os.makedirs(classic, exist_ok=True)
    for i, s in enumerate(was):
        shutil.copyfile(at('art', s + '.jpg'), os.path.join(classic, '%d.jpg' % i))
    shutil.copyfile(at('art', 'face-%s.jpg' % pack), os.path.join(classic, 'face.jpg'))
    json.dump({'items': P['items'], 'tints': P['tints'], 'face': FACEPT[pack], 'card': CARD[pack]}, open(os.path.join(classic, 'pack.json'), 'w'), ensure_ascii=False)

def tint(im):
    c = im.resize((1, 1), Image.BOX).getpixel((0, 0))
    return '#%02X%02X%02X' % tuple(round(v * .35 + 255 * .65) for v in c)

P['items'], P['tints'] = order, []
for i, (s, f) in enumerate(zip(slugs, files)):
    im = Image.open(f).convert('RGB')
    small = im.resize((1520, 1140), Image.LANCZOS)
    small.save(at('art', s + '.jpg'), 'JPEG', quality=88)
    P['tints'].append(tint(small))
    next(r for r in rows if r[0] == '%s:%d' % (pack, i))[1:] = s, hashlib.md5(open(at('art', s + '.jpg'), 'rb').read()).hexdigest()
    if i == 0:
        cx, cy, w = F[P['items'][i]]
        W, H = im.size
        r = w * W / 2
        size = Image.open(os.path.join(classic, 'face.jpg')).size
        im.crop((round(cx * W - r), round(cy * H - r), round(cx * W + r), round(cy * H + r))).resize(size, Image.LANCZOS).save(at('art', 'face-%s.jpg' % pack), 'JPEG', quality=90)
FACEPT[pack] = [F[n] for n in P['items']]
SLIDEAT = {k: v for k, v in SLIDEAT.items() if not k.startswith(pack + ':')}
SLIDEAT.update({'%s:%d' % (pack, P['items'].index(n)): v for n, v in J.get('slide', {}).items()})
for s in set(was) - set(slugs):
    os.remove(at('art', s + '.jpg'))
write('PACKS', PACKS); write('FACEPT', FACEPT); write('SLIDEAT', SLIDEAT)
open(at('js', 'packs.js'), 'w').write(js)
css = open(at('css', 'art.css')).read()
for i, s in enumerate(slugs):
    css = re.sub(r'(\.art-%s-%d\{background-image:url\(\.\./art/)[^)]*' % (pack, i), lambda m: m[1] + s + '.jpg', css)
open(at('css', 'art.css'), 'w').write(css)
open(at('tools', 'puzzles.txt'), 'w').write('\n'.join(' '.join(r) for r in rows) + '\n')
pf = at('tools', 'comps', 'pack_faces.json')
all_faces = json.load(open(pf)); all_faces[pack] = F
json.dump(all_faces, open(pf, 'w'), indent=1)
mb = sum(os.path.getsize(os.path.join(classic, f)) for f in os.listdir(classic)) / 1e6
print('%s: 24 new pictures. Classic pack: %.1f MB' % (pack, mb))
