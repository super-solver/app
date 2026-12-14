# Playful themes page boards from theme_shots.js screenshots (live app, 2x). Each board is the full screen as one JPEG.
# Usage: python3 -I theme_boards.py SHOTDIR OUTDIR
import sys, io, base64, os
from PIL import Image
S, OUT = sys.argv[1:3]
for f in sorted(os.listdir(S)):
    if not f.endswith('.png'): continue
    n = f[:-4]; im = Image.open(f'{S}/{f}').convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=80)
    u = base64.b64encode(b.getvalue()).decode()
    open(f'{OUT}/{n}.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{n} (live screenshot)</title><script src="./support.js"></script></head>
<body style="margin:0"><x-dc><img alt="{n}" src="data:image/jpeg;base64,{u}" style="width:1133px;height:744px;display:block"/></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":744}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
    print(n, len(u) // 1024, 'KB')
