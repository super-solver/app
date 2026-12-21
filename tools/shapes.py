# Super Solver: write data/shapes.json, the piece outlines the app loads at launch.
# Usage: python3 -I tools/shapes.py
# For each puzzle in tools/puzzles.txt (id, slug, art hash) and each level in jigsaw_geom.LEVELS:
#   [{id:'r0c0', x, y, w, h, dl}]  box in board units (760 x 570, tabs included), dl = SVG path local to the box
# Seeded by '<slug>-<level>': the same slug and level always give the same shapes.
# Hard reuses the old Medium (6x4) cut and Supernova the old Hard (8x6) cut: their seeds keep the old level names.
import os, sys, json, re
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from jigsaw_geom import LEVELS, build, to_d

SEED = {'hard': 'med', 'nova': 'hard'}   # level -> seed name used before 0.1.15, so those cuts stay the same

def num(m):
    v = m.group(0)
    return v[:-2] if v.endswith('.0') else v

def level(slug, lev):
    C, R = LEVELS[lev]
    cw, ch, B, piece = build(C, R, f'{slug}-{SEED.get(lev, lev)}')
    T = B * .26
    out = []
    for r in range(R):
        for c in range(C):
            start, segs = piece(r, c)
            bx, by = c * cw - T, r * ch - T
            dl = re.sub(r'-?\d+\.\d', num, to_d(start, segs, bx, by))
            out.append({'id': f'r{r}c{c}', 'x': round(bx, 2), 'y': round(by, 2), 'w': round(cw + 2 * T, 2), 'h': round(ch + 2 * T, 2), 'dl': dl})
    return out

# Supernova (hidden, not offered yet) is cut only for the 24 original pictures (0.4.0: keeps shapes.json small).
ORIG = {l.split()[1] for l in open(os.path.join(HERE, 'puzzles-0.3.txt')) if l.strip()}
data = {}
for line in open(os.path.join(HERE, 'puzzles.txt')):
    if not line.strip(): continue
    pid, slug = line.split()[:2]
    data[pid] = {lev: level(slug, lev) for lev in LEVELS if lev != 'nova' or slug in ORIG}
json.dump(data, open(os.path.join(HERE, '..', 'data', 'shapes.json'), 'w'), separators=(',', ':'))
print(len(data), {l: c * r for l, (c, r) in LEVELS.items()})
