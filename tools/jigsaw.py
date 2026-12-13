# Super Solver: cut one picture into classic-tab jigsaw pieces at every level in jigsaw_geom.LEVELS.
# Usage: python3 -I jigsaw.py PICTURE.png OUT_DIR SLUG
# Writes OUT_DIR/SLUG/
#   pieces.json            shapes for every level: SVG paths in board units (760 x 570), plus each piece's box
#   <level>/r<R>c<C>.png   each piece cut from the full-size picture, transparent outside its shape
#   preview-<level>.png    the pieces pulled slightly apart, for review
# Same SLUG and level always give the same shapes (seeded), so a re-run is stable.
import sys, os, json, math
from PIL import Image, ImageDraw, ImageFilter

PIC, OUT, SLUG = sys.argv[1], sys.argv[2], sys.argv[3]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jigsaw_geom import BW, BH, LEVELS, K, build, to_d, to_poly

img = Image.open(PIC).convert('RGB')
IW, IH = img.size
k = IW / BW                     # board unit -> source pixel
SS = 3                          # supersample the masks for smooth edges
base = os.path.join(OUT, SLUG); os.makedirs(base, exist_ok=True)
data = {'slug': SLUG, 'board': [BW, BH], 'source': [IW, IH], 'levels': {}}

for lev, (C, R) in LEVELS.items():
    cw, ch, B, piece = build(C, R, f'{SLUG}-{lev}')
    T = B * .26                 # how far a tab can stick out
    os.makedirs(os.path.join(base, lev), exist_ok=True)
    L = {'cols': C, 'rows': R, 'cw': round(cw, 2), 'ch': round(ch, 2), 'tab': round(T, 2), 'pieces': []}
    shot = []
    for r in range(R):
        for c in range(C):
            start, segs = piece(r, c)
            bx, by = c * cw - T, r * ch - T          # piece box in board units, tabs included
            bw, bh = cw + 2 * T, ch + 2 * T
            L['pieces'].append({'id': f'r{r}c{c}', 'r': r, 'c': c, 'x': round(bx, 2), 'y': round(by, 2), 'w': round(bw, 2), 'h': round(bh, 2),
                                'd': to_d(start, segs), 'dLocal': to_d(start, segs, bx, by)})
            # cut from the full-size picture
            x0, y0 = math.floor(bx * k), math.floor(by * k)
            x1, y1 = math.ceil((bx + bw) * k), math.ceil((by + bh) * k)
            mask = Image.new('L', ((x1 - x0) * SS, (y1 - y0) * SS), 0)
            poly = [((px - x0) * SS, (py - y0) * SS) for px, py in to_poly(start, segs, k)]
            ImageDraw.Draw(mask).polygon(poly, fill=255)
            mask = mask.resize((x1 - x0, y1 - y0), Image.LANCZOS)
            tile = Image.new('RGB', (x1 - x0, y1 - y0)); tile.paste(img.crop((max(x0, 0), max(y0, 0), min(x1, IW), min(y1, IH))), (max(-x0, 0), max(-y0, 0)))
            out = tile.convert('RGBA'); out.putalpha(mask)
            out.save(os.path.join(base, lev, f'r{r}c{c}.png'), optimize=True)
            shot.append((r, c, x0, y0, out))
    data['levels'][lev] = L
    # review picture: pieces pulled apart on a dark tray, with a thin edge so the shapes read
    gap = round(min(cw, ch) * k * .16)
    PW, PH = IW + gap * (C + 1), IH + gap * (R + 1)
    sheet = Image.new('RGBA', (PW, PH), (34, 45, 69, 255))
    for r, c, x0, y0, out in shot:
        a = out.split()[3]
        edge = a.filter(ImageFilter.MaxFilter(5))
        ring = Image.new('RGBA', out.size, (255, 255, 255, 0)); ring.putalpha(edge.point(lambda v: 200 if v > 40 else 0))
        px, py = x0 + gap * (c + 1), y0 + gap * (r + 1)
        sheet.alpha_composite(ring, (px, py)); sheet.alpha_composite(out, (px, py))
    sheet.convert('RGB').resize((PW // 2, PH // 2), Image.LANCZOS).save(os.path.join(base, f'preview-{lev}.png'), optimize=True)

json.dump(data, open(os.path.join(base, 'pieces.json'), 'w'), separators=(',', ':'))
print({l: v['cols'] * v['rows'] for l, v in data['levels'].items()})
