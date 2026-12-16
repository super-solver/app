# Super Solver: jigsaw piece geometry shared by jigsaw.py (cuts PNGs) and shapes.py (writes data/shapes.json).
import random

BW, BH = 760, 570                      # board size in the app (4:3)
# Easy 12, Medium 20, Hard 24, Superstar 35, Supernova 48 (hidden for now; the only level with turning)
LEVELS = {'easy': (4, 3), 'med': (5, 4), 'hard': (6, 4), 'star': (7, 5), 'nova': (8, 6)}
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

