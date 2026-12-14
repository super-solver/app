# App icons from the final logo (Ross 12-14): Curious bird sticker, purple-piece balloon, big star on a deep gold fade.
# Writes icons/icon-180/167/152/192/512.png and icon-512-maskable.png (art in the middle 80%), all opaque RGB.
# Usage (repo root): python3 -I tools/logo/icons.py   (needs node + playwright; renders with Chromium)
import os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.argv = [sys.argv[0], tempfile.mkdtemp()]
import final  # noqa: E402  (icon_svg: the same art as the canvas boards)
from PIL import Image  # noqa: E402

APP = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(APP, 'icons')
tmp = tempfile.mkdtemp()
jobs = []
for name, px, maskable in [('icon-180', 180, False), ('icon-167', 167, False), ('icon-152', 152, False),
                           ('icon-192', 192, False), ('icon-512', 512, False), ('icon-512-maskable', 512, True)]:
    svg = final.icon_svg(px, 'amber', variant=2, r=0)
    if maskable:  # keep the art inside the middle 80% (safe zone): shrink the sticker, keep the full background
        svg = svg.replace('translate(50 52) scale(0.84)', 'translate(50 52) scale(0.68)')
    page = os.path.join(tmp, name + '.html')
    open(page, 'w').write(f'<!doctype html><html><body style="margin:0;background:#000">{svg}</body></html>')
    jobs.append((page, os.path.join(tmp, name + '.png'), px, os.path.join(OUT, name + '.png')))

js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();"
      + ''.join(f"{{const p=await b.newPage({{viewport:{{width:{px},height:{px}}}}});await p.goto('file://{pg}');await p.screenshot({{path:'{png}'}});await p.close();}}"
                for pg, png, px, _ in jobs) + "await b.close();})();")
subprocess.run(['node', '-e', js], check=True)
for _, png, px, dest in jobs:
    im = Image.open(png).convert('RGB')
    assert im.size == (px, px), (png, im.size)
    im.save(dest)
    print('wrote', os.path.relpath(dest, APP), im.size, im.mode)
