# Pack Pictures boards for the core packs as the app ships them (0.6.50 on): pictures from art/, order, face close-ups and slider squares from js/packs.js.
# The boards with the original pictures (pack_art_board.py) stay on the page, labeled Classic.
# Usage: python3 -I core_art_board.py APP_DIR OUT_DIR    Writes Art-<pack>-0650.dc.html and core-art.json (slot, name, file).
import sys, io, re, os, json, base64
from PIL import Image
APP, OUT = sys.argv[1:3]; src = open(f'{APP}/js/packs.js').read(); css = open(f'{APP}/css/art.css').read()
get = lambda n: json.loads(re.search(rf'export const {n}=(.*?);\n', src + '\n', re.S).group(1))
PACKS, FACE, SQ = get('PACKS'), get('FACEPT'), json.loads(re.search(r'export const SL\w*=(\{.*?\});', src).group(1))
TW, TH = 252, 189; man = {}
for p in PACKS:
    k, cells = p['k'], ''; man[k] = []
    for i, name in enumerate(p['items']):
        f = re.search(rf'\.art-{k}-{i}\b[^}}]*?url\(["\']?(?:\.\./)?([^"\')]+)', css).group(1)
        im = Image.open(f'{APP}/{f}').convert('RGB'); assert abs(im.width / im.height - 4 / 3) < .01, (f, im.size)
        b = io.BytesIO(); im.resize((TW * 2, TH * 2), Image.LANCZOS).save(b, 'JPEG', quality=78)
        cx, cy, w = FACE[k][i]; s = w * TW; q = SQ.get(f'{k}:{i}', .5)
        sq = f'<div style="position:absolute;left:{q*(TW-TH):.1f}px;top:0;width:{TH}px;height:{TH}px;box-sizing:border-box;border:2px dashed rgba(255,255,255,.9);box-shadow:0 0 0 400px rgba(20,16,12,.38)"></div>'
        fc = f'<div style="position:absolute;left:{cx*TW-s/2:.1f}px;top:{cy*TH-s/2:.1f}px;width:{s:.1f}px;height:{s:.1f}px;box-sizing:border-box;border:2.5px solid #F2B01E;border-radius:4px"></div>'
        cells += f'<div style="display:flex;flex-direction:column;gap:5px"><div style="position:relative;overflow:hidden;width:{TW}px;height:{TH}px;border-radius:10px;background:url(data:image/jpeg;base64,{base64.b64encode(b.getvalue()).decode()}) center/cover;box-shadow:0 1px 0 rgba(40,30,20,.06),0 4px 10px rgba(40,30,20,.08)">{sq}{fc}</div><div style="display:flex;gap:6px;font-size:15px;font-weight:600;color:#2D2A27"><span style="color:#615C56">{i + 1}</span>{name}</div></div>'
        man[k].append({'slot': i + 1, 'name': name, 'file': f})
    h = 24 + 46 + 6 * (TH + 30) + 5 * 16 + 30
    open(f'{OUT}/Art-{k}-0650.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{p["name"]} pictures</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><div data-pack="{k}" style="width:1133px;height:{h}px;box-sizing:border-box;padding:24px 28px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;overflow:hidden">
<div style="display:flex;gap:14px;align-items:baseline;margin-bottom:14px"><div style="font-size:28px;font-weight:700;white-space:nowrap">{p["name"]}</div><div style="font-size:14px;color:#615C56">24 pictures in play order · live since 0.6.50 · the first one is on Home · white dashed = slider square · gold = face close-up</div></div>
<div style="display:grid;grid-template-columns:repeat(4,{TW}px);gap:16px 18px">{cells}</div></div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
    print(k, h, os.path.getsize(f'{OUT}/Art-{k}-0650.dc.html'))
json.dump(man, open(f'{OUT}/core-art.json', 'w'), indent=1)
