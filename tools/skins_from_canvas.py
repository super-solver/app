"""Build js/skins.js from the approved "Playful themes" canvas boards (12-13).

Usage: python3 -I tools/skins_from_canvas.py <dir with Th-*.dc.html boards>
Reads, per skin variant, the board's colour variables, the Play button colour and edge,
the selected-pill colour, top-bar button colours, the rainbow title colours (Crayon only)
and the drawn scenery SVG, and writes them to js/skins.js. Sizes, spacing, type and motion
are never taken from the boards.
"""
import json, os, re, sys

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'skins.js')
# skin id -> (light board, dark board); Crayon from its Pack board, packs from theirs.
BOARDS = {
    'crayon': ('Th-play-Pack', 'Th-playd-Pack', 'Th-play-Home', 'Th-playd-Home'),
    'farm': ('Th-farm-Pack', 'Th-farmd-Pack'),
    'pets': ('Th-pets-Pack', 'Th-petsd-Pack'),
    'sea': ('Th-sea-Pack', 'Th-sead-Pack'),
    'dogs': ('Th-dogs-Pack', 'Th-dogsd-Pack'),
}
VARS = ['bg', 'bgFlat', 'page', 'card', 'ink', 'muted', 'faint', 'track', 'toggle', 'tray', 'trayIn', 'line', 'soft',
        'chip', 'chipInk', 'sh', 'csh', 'grid', 'veil', 'boardBg', 'redSoft', 'redInk',
        'farm', 'farme', 'pets', 'petse', 'sea', 'seae', 'dogs', 'dogse', 'mine', 'minee', 'good']


def read(name):
    p = os.path.join(SRC, name + '.dc.html')
    return open(p, encoding='utf-8').read()


def one(rx, s, name):
    m = re.search(rx, s, re.S)
    if not m:
        raise SystemExit('not found in %s: %s' % (name, rx))
    return m.group(1)


def variant(name, dark, home=None):
    s = read(name)
    root = one(r'style="(--bg:.*?--good: #[0-9A-Fa-f]+;)', s, name)
    v = {}
    for k in VARS:
        v[k] = one(r'--%s: ([^;]+);' % k, root, name).strip()
    go = re.search(r'height: 64px; border-radius: 32px; background: (#[0-9A-Fa-f]+);[^"]*?box-shadow: 0 6px 0 (#[0-9A-Fa-f]+)', s)
    v['go'], v['goEdge'] = go.group(1), go.group(2)
    b = re.search(r'left: 10px; top: 10px; height: 32px;[^"]*?background: (#[0-9A-Fa-f]+)', s)
    # "In progress" / "Solved" badge on pictures. Boards without one: light uses the skin's good, dark #2B8A55 (as the dark boards).
    v['badge'] = b.group(1) if b else ('#2B8A55' if dark else v['good'])
    v['pill'] = one(r'\[aria-checked=true\]\{background:(#[0-9A-Fa-f]+)', s, name)
    for key, lab in (('hBack', r'Back'), ('hMusic', r'Music'), ('hDark', r'"Dark theme"'), ('hHelp', r'"Piece outlines"'), ('hGear', r'\^="Grown-up"')):
        v[key] = one(r'\.hdr > button\[aria-label%s\][^{]*\{background:(#[0-9A-Fa-f]+)' % ('=' + lab if not lab.startswith('\\^') else lab), s, name)
    deco = one(r'<div class="deco" aria-hidden="true">(<svg.*?</svg>)</div>', s, name)
    v['deco'] = deco.replace('width="1133" height="744" ', '')
    if home:
        h = read(home)
        t = one(r'<h1[^>]*>(<span style="color: #.*?)</h1>', h, home)
        cols = re.findall(r'color: (#[0-9A-Fa-f]+);', t)
        v['rainbow'] = cols[:5]
    return v


def mix(a, b, t):
    a = [int(a[i:i + 2], 16) for i in (1, 3, 5)]; b = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#%02X%02X%02X' % tuple(round(a[i] * t + b[i] * (1 - t)) for i in range(3))


def family(v, dark):
    # Ross 12-13 (comments on dark Sea): top-bar buttons must look like one family inside each skin.
    # The gear is the skin's own toggle tone (no flat grey). In dark, Back and Music are the skin's
    # Play and pill colours mixed into its card (no muddy browns or olives), the rest sit on the card.
    # Dark (Ross rejected the tinted set, then the ring on Back): every button sits on the skin's card.
    # Light keeps the board colours. --hRing stays transparent (kept as a hook in css/app.css).
    v['hGear'] = v['toggle']
    v['hRing'] = 'transparent'
    if dark:
        v['hBack'] = v['hMusic'] = v['hDark'] = v['hHelp'] = v['hGear'] = v['card']
    # Ross 12-13: trays were too see-through (globally): at least 94% opaque.
    m = re.match(r'rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)', v['tray'])
    if m and float(m.group(4)) < 0.94:
        v['tray'] = 'rgba(%s,%s,%s,0.94)' % m.groups()[:3]
    # Ross 12-14: the pack ribbon band (the area that holds the puzzle cards) was too dark: lighter and
    # a little see-through, with a subtle edge line. Piece trays keep --tray.
    t = [int(x) for x in m.groups()[:3]] if m else [128, 128, 128]
    c = [int(v['card'][i:i + 2], 16) for i in (1, 3, 5)]
    if dark:
        r = [round(t[i] * .5 + c[i] * .5) for i in range(3)]
        v['ribbon'] = 'rgba(%d,%d,%d,0.72)' % tuple(r)
        v['ribbonLine'] = 'rgba(255,255,255,0.14)'
    else:
        r = [round(t[i] * .55 + 255 * .45) for i in range(3)]
        v['ribbon'] = 'rgba(%d,%d,%d,0.66)' % tuple(r)
        v['ribbonLine'] = 'rgba(%d,%d,%d,0.9)' % tuple(round(x * .8) for x in t)


def main():
    skins = {}
    for k, b in BOARDS.items():
        skins[k] = {'light': variant(b[0], False, b[2] if len(b) > 2 else None),
                    'dark': variant(b[1], True, b[3] if len(b) > 3 else None)}
        family(skins[k]['light'], False)
        family(skins[k]['dark'], True)
    js = ('// Written by tools/skins_from_canvas.py from the design canvas "Playful themes" boards (approved 12-13).\n'
          '// Skin layer: colours and drawn scenery only; never sizes, spacing, type or motion.\n'
          'export const SKINS = ' + json.dumps(skins, indent=1, ensure_ascii=False) + ';\n')
    open(OUT, 'w', encoding='utf-8').write(js)
    print('wrote', OUT, len(js), 'bytes')


main()
