# Super Solver: cut one picture into classic-tab jigsaw pieces at Easy 12 (4x3), Medium 24 (6x4), Hard 48 (8x6).
# Usage: python3 -I jigsaw.py PICTURE.png OUT_DIR SLUG
# Writes OUT_DIR/SLUG/
#   pieces.json            shapes for every level: SVG paths in board units (760 x 570), plus each piece's box
#   <level>/r<R>c<C>.png   each piece cut from the full-size picture, transparent outside its shape
#   preview-<level>.png    the pieces pulled slightly apart, for review
# Same SLUG and level always give the same shapes (seeded), so a re-run is stable.
import sys, os, json, random, math
from PIL import Image, ImageDraw, ImageFilter

PIC, OUT, SLUG = sys.argv[1], sys.argv[2], sys.argv[3]
BW, BH = 760, 570                      # board size in the app (4:3)
LEVELS = {'easy': (4, 3), 'med': (6, 4), 'hard': (8, 6)}
# one tab, along an edge from u=0 to u=1, v = height off the edge (scaled by the piece's short side)
K = [(.37, 0), (.42, 0), (.44, .04), (.40, .09), (.34, .17), (.40, .24), (.50, .24), (.60, .24), (.66, .17), (.60, .09), (.56, .04), (.58, 0), (.63, 0)]

def build(C, R, seed):
    rnd = random.Random(seed)
    cw, ch = BW / C, BH / R
    B = min(cw, ch)
    hs = [[rnd.choice([1, -1]) for c in range(C)] for r in range(R - 1)]   # row r / r+1 edge: +1 bumps down
    vs = [[rnd.choice([1, -1]) for c in range(C - 1)] for r in range(R)]   # col c / c+1 edge: +1 bumps right
    hj = [[rnd.uniform(-.05, .05) for c in range(C)] for r in range(R - 1)]  # small shift so tabs are not all centred
    vj = [[rnd.uniform(-.05, .05) for c in range(C - 1)] for r in range(R)]

    def edge(p0, e, n, L, s, j, rev):
        # rev: walk the shared edge backwards, so both neighbours use the same curve
        pts = []
        for u, v in K:
            u = u + j
            pts.append((p0[0] + u * L * e[0] + v * B * s * n[0], p0[1] + u * L * e[1] + v * B * s * n[1]))
        if rev:
            pts = pts[::-1]
        return pts

    def piece(r, c):
        x, y = c * cw, r * ch
        segs = []  # list of ('L',(x,y)) / ('C',p1,p2,p3)
        def tab(pts, end):
            segs.append(('L', pts[0]))
            for i in range(1, 13, 3): segs.append(('C', pts[i], pts[i + 1], pts[i + 2]))
            segs.append(('L', end))
        # top: left to right
        if r > 0: tab(edge((x, y), (1, 0), (0, 1), cw, hs[r - 1][c], hj[r - 1][c], False), (x + cw, y))
        else: segs.append(('L', (x + cw, y)))
        # right: top to bottom
        if c < C - 1: tab(edge((x + cw, y), (0, 1), (1, 0), ch, vs[r][c], vj[r][c], False), (x + cw, y + ch))
        else: segs.append(('L', (x + cw, y + ch)))
        # bottom: right to left (same curve as the row below's top, reversed)
        if r < R - 1: tab(edge((x, y + ch), (1, 0), (0, 1), cw, hs[r][c], hj[r][c], True), (x, y + ch))
        else: segs.append(('L', (x, y + ch)))
        # left: bottom to top
        if c > 0: tab(edge((x, y), (0, 1), (1, 0), ch, vs[r][c - 1], vj[r][c - 1], True), (x, y))
        else: segs.append(('L', (x, y)))
        return (x, y), segs
    return cw, ch, B, piece

def to_d(start, segs, ox=0, oy=0, k=1):
    q = lambda p: '%.1f %.1f' % ((p[0] - ox) * k, (p[1] - oy) * k)
    d = 'M' + q(start)
    for s in segs:
        d += (' L' + q(s[1])) if s[0] == 'L' else (' C%s %s %s' % (q(s[1]), q(s[2]), q(s[3])))
    return d + ' Z'

def to_poly(start, segs, k, steps=14):
    pts = [(start[0] * k, start[1] * k)]
    cur = start
    for s in segs:
        if s[0] == 'L':
            pts.append((s[1][0] * k, s[1][1] * k)); cur = s[1]
        else:
            p0, p1, p2, p3 = cur, s[1], s[2], s[3]
            for i in range(1, steps + 1):
                t = i / steps; a = (1 - t) ** 3; b = 3 * (1 - t) ** 2 * t; c = 3 * (1 - t) * t * t; e = t ** 3
                pts.append(((a * p0[0] + b * p1[0] + c * p2[0] + e * p3[0]) * k, (a * p0[1] + b * p1[1] + c * p2[1] + e * p3[1]) * k))
            cur = p3
    return pts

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
