# Super Solver logo + icon exploration boards for the design canvas (Ross 12-14: "focus on Super Solver logo and icon").
# Usage: python3 -I tools/logo/explore.py OUTDIR   -> OUTDIR/Logo-A..D.dc.html + Status-Logo.dc.html
# Exploration only: nothing here ships in the app. Fonts: Fredoka, Nunito, Jost (already in the app) and
# Baloo 2 ExtraBold + Titan One (SIL OFL, used by Peck & Say 0.2.74), inlined as data URLs.
import base64, json, os, sys
OUT = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, '..', '..')
B = json.load(open(os.path.join(APP, 'tools', 'comps', 'blobs.json')))
PNS = os.environ.get('PNS_FONTS', '/tmp/pns/fonts')
def data(p): return 'data:font/woff2;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
FACES = ''.join(f"@font-face{{font-family:'{f}';font-weight:{w};src:url({B[k]}) format('woff2')}}\n" for f, w, k in [
    ('Jost', 500, 'jost-500.woff2'), ('Jost', 600, 'jost-600.woff2'), ('Jost', 700, 'jost-700.woff2'),
    ('Fredoka', 700, 'fredoka-700.woff2'), ('Nunito', 800, 'nunito-800.woff2')])
FACES += f"@font-face{{font-family:'Baloo 2';font-weight:800;src:url({data(PNS + '/baloo-2-latin-800-normal.woff2')}) format('woff2')}}\n"
FACES += f"@font-face{{font-family:'Titan One';font-weight:400;src:url({data(PNS + '/titan-one-latin-400-normal.woff2')}) format('woff2')}}\n"

INK = '#2A2350'
RAIN = ['#E8453C', '#F28C28', '#F2B632', '#3DAA5C', '#2E86DE', '#8E5BD9']
ROT = [-4, 3, -2, 4, -3, 0, 3, -3, 2, -4, 3, -2]
DY = [1, -2, 1, -1, 2, 0, -1, 2, -2, 1, -1, 2]

# ---------- jigsaw piece path (100 box, tabs on top/right, blanks on bottom/left) ----------
PIECE = ('M20 20 H42 C44 20 44 16 42 13 C38 7 42 1 50 1 C58 1 62 7 58 13 C56 16 56 20 58 20 H80 '
         'V42 C80 44 84 44 87 42 C93 38 99 42 99 50 C99 58 93 62 87 58 C84 56 80 56 80 58 V80 '
         'H58 C56 80 56 76 58 73 C62 67 58 61 50 61 C42 61 38 67 42 73 C44 76 44 80 42 80 H20 '
         'V58 C20 56 24 56 27 58 C33 62 39 58 39 50 C39 42 33 38 27 42 C24 44 20 44 20 42 Z')
# piece body is 20..80; with tabs the box is x 20..99, y 1..80 (centre 59.5, 40.5)
def onpiece(k, rot=0): return f'translate(50 50) rotate({rot}) scale({k}) translate(-59.5 -40.5)'
STAR = 'M50 22 L58.5 39.5 L77.5 42 L63.5 55 L67 74 L50 65 L33 74 L36.5 55 L22.5 42 L41.5 39.5 Z'

def word(text, size, font, weight, colors, tilt=True, stroke=None, extra=''):
    out, k = [], 0
    for i, ch in enumerate(text):
        if ch == ' ':
            out.append('<span style="display:inline-block;width:0.22em"></span>'); continue
        c = colors[k % len(colors)] if isinstance(colors, list) else colors
        tf = f'translateY({DY[k % 12] * size / 84:.1f}px) rotate({ROT[k % 12]}deg)' if tilt else 'none'
        st = f'-webkit-text-stroke:{stroke[0] * size / 84:.1f}px {stroke[1]};paint-order:stroke fill;' if stroke else ''
        out.append(f'<span style="display:inline-block;transform:{tf};color:{c};{st}margin-right:-0.02em">{ch}</span>'); k += 1
    return f'<span style="font-family:\'{font}\';font-weight:{weight};font-size:{size}px;line-height:1;white-space:nowrap;display:inline-flex;align-items:center;{extra}">' + ''.join(out) + '</span>'

# ---------- the four directions ----------
def logo_a(size, dark=False):   # Crayon rainbow: today's title, tilted letters with an ink edge
    return word('Super Solver', size, 'Fredoka', 700, RAIN, stroke=(5, '#FFFFFF' if not dark else '#1D2626'))
def logo_b(size, dark=False):   # Stacked badge: SUPER small over SOLVER, Baloo 2 like Peck & Say
    ink = '#FFFFFF' if dark else INK
    return (f'<span style="display:inline-flex;flex-direction:column;align-items:center;line-height:0.86">'
            f'<span style="font-family:\'Baloo 2\';font-weight:800;font-size:{size * .42:.0f}px;letter-spacing:{size * .06:.1f}px;color:#F28C28">SUPER</span>'
            + word('Solver', size, 'Baloo 2', 800, ink) + '</span>')
def logo_c(size, dark=False):   # Star solver: Titan One, the o of Solver is a gold star
    ink = '#FFFFFF' if dark else INK
    s = size
    star = (f'<svg viewBox="20 20 60 56" style="width:{s * .86:.0f}px;height:{s * .8:.0f}px;margin:0 {s * .01:.1f}px;transform:translateY({s * .02:.1f}px) rotate(-8deg)">'
            f'<path d="{STAR}" fill="#F7C948" stroke="#C08A0E" stroke-width="3" stroke-linejoin="round"/></svg>')
    a = word('Super S', s, 'Titan One', 400, ink, tilt=False)
    b = word('lver', s, 'Titan One', 400, ink, tilt=False)
    return f'<span style="display:inline-flex;align-items:center">{a}{star}{b}</span>'
def logo_d(size, dark=False):   # Slider tiles: every letter on its own tile, one gap
    out = []
    t = size * .64
    for i, ch in enumerate('SUPER SOLVER'):
        if ch == ' ':
            out.append(f'<span style="display:inline-block;width:{t * .28:.0f}px"></span>'); continue
        c = RAIN[i % 6]
        out.append(f'<span style="display:inline-flex;align-items:center;justify-content:center;width:{t * .78:.0f}px;height:{t:.0f}px;margin:0 {t * .03:.1f}px;border-radius:{t * .18:.0f}px;background:{c};color:#FFFFFF;'
                   f'font-family:\'Nunito\';font-weight:800;font-size:{t * .72:.0f}px;box-shadow:inset 0 -{t * .08:.1f}px 0 rgba(0,0,0,0.18);transform:rotate({ROT[i] * .5}deg)">{ch}</span>')
    return f'<span style="display:inline-flex;align-items:center">' + ''.join(out) + '</span>'

def icon_a(dark=False):
    return (f'<rect width="100" height="100" fill="{"#1D2626" if dark else "#FFF4D6"}"/>'
            f'<g transform="{onpiece(0.86, -8)}"><path d="{PIECE}" fill="#14A38A" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>'
            f'<path d="{STAR}" transform="translate(50 50) scale(.62) translate(-50 -48)" fill="#F7C948" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/></g>'
            + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="{c}"/>' for x, y, c in [(14, 16, '#E8453C'), (86, 14, '#2E86DE'), (88, 86, '#8E5BD9'), (12, 84, '#F2B632')]))
def icon_b(dark=False):
    return (f'<rect width="100" height="100" fill="{"#173A5C" if dark else "#BFE3FA"}"/>'
            f'<g transform="{onpiece(0.86, 0)}"><path d="{PIECE}" fill="#F28C28" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>'
            f'<circle cx="40" cy="44" r="7.5" fill="#FFF"/><circle cx="60" cy="44" r="7.5" fill="#FFF"/><circle cx="41.5" cy="45.5" r="4.2" fill="{INK}"/><circle cx="61.5" cy="45.5" r="4.2" fill="{INK}"/>'
            f'<circle cx="42.8" cy="44" r="1.5" fill="#FFF"/><circle cx="62.8" cy="44" r="1.5" fill="#FFF"/>'
            f'<path d="M42 58 Q50 66 58 58" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>'
            f'<ellipse cx="32" cy="56" rx="4.5" ry="2.8" fill="#E0457F" opacity=".55"/><ellipse cx="68" cy="56" rx="4.5" ry="2.8" fill="#E0457F" opacity=".55"/></g>')
def icon_c(dark=False):
    bg = '#2B1B4D' if dark else '#7E57D6'
    # one big gold star with a jigsaw seam across it (a puzzle you finished), sparkles around
    seam = 'M50 14 V40 C44 40 42 44 42 48 C42 52 44 56 50 56 V86'
    return (f'<rect width="100" height="100" fill="{bg}"/>'
            f'<path d="{STAR}" transform="translate(50 51) scale(1.32) translate(-50 -48)" fill="#F7C948" stroke="#8A5A00" stroke-width="2.4" stroke-linejoin="round"/>'
            f'<clipPath id="cs"><path d="{STAR}" transform="translate(50 51) scale(1.32) translate(-50 -48)"/></clipPath>'
            f'<path d="{seam}" clip-path="url(#cs)" fill="none" stroke="#C08A0E" stroke-width="2.6" stroke-linecap="round"/>'
            f'<path d="M36 34 Q40 30 46 31" fill="none" stroke="#FFF6C2" stroke-width="3" stroke-linecap="round"/>'
            + ''.join(f'<path d="M{x} {y-5} L{x+1.4} {y-1.4} L{x+5} {y} L{x+1.4} {y+1.4} L{x} {y+5} L{x-1.4} {y+1.4} L{x-5} {y} L{x-1.4} {y-1.4} Z" fill="#FFF6C2"/>' for x, y in [(14, 18), (86, 20), (16, 84), (85, 82)]))
def icon_d(dark=False):
    bg = '#1D2626' if dark else '#FFF4D6'
    tiles = ''
    for r in range(3):
        for c in range(3):
            if (r, c) == (2, 2): continue
            col = RAIN[(r * 3 + c) % 6]
            tiles += f'<rect x="{12 + c * 26}" y="{12 + r * 26}" width="24" height="24" rx="6" fill="{col}"/><rect x="{12 + c * 26}" y="{32 + r * 26}" width="24" height="4" rx="2" fill="rgba(0,0,0,0.15)"/>'
    tiles += f'<path d="{STAR}" transform="translate(37 37) scale(0.26)" fill="#FFFFFF"/>'
    tiles += f'<rect x="64" y="64" width="24" height="24" rx="6" fill="none" stroke="{INK if not dark else "#E8E2D0"}" stroke-width="2" stroke-dasharray="4 3" opacity=".5"/>'
    return f'<rect width="100" height="100" fill="{bg}"/>' + tiles

DIRS = [
    ('A', 'Crayon rainbow', logo_a, icon_a, 'Today\'s rainbow title, made chunkier: Fredoka Bold with tilted letters and a white edge so it reads on any scenery. Icon: a teal puzzle piece holding a gold star, crayon dots around it.'),
    ('B', 'Happy piece', logo_b, icon_b, 'A mascot: a smiling orange puzzle piece (it could peek and wave, like Peck & Say\'s bird, and be the thing you hold for About). Logotype: SUPER over Solver in Baloo 2 ExtraBold, the same family as the Peck & Say logotype.'),
    ('C', 'Super star', logo_c, icon_c, 'Ties to the Superstar medal: the o of Solver is a gold star, in Titan One (round and heavy). Icon: a big gold star with a jigsaw seam across it, on purple.'),
    ('D', 'Slider tiles', logo_d, icon_d, 'Ties to Sliders: every letter on its own rainbow tile, like a sliding puzzle. Icon: a 3x3 slider with the last tile missing and a star in the middle.'),
]

def icon_svg(fn, dark, px, r=0.2237):
    return f'<svg viewBox="0 0 100 100" width="{px}" height="{px}" style="border-radius:{px * r:.0f}px;flex:none;box-shadow:0 2px 6px rgba(0,0,0,0.18)">{fn(dark)}</svg>'

def board(L, name, logo, icon, note):
    crayon = '#FFF4D6'
    cells = []
    # 1. Start title (84px) on Crayon light, and a dark strip
    start = (f'<div style="grid-column:1/3;border-radius:28px;background:{crayon};box-shadow:inset 0 0 0 2px #EFDDB0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px">'
             f'<div class="cap">Start screen title (84 px), Crayon light</div>{logo(84)}</div>')
    dark = (f'<div style="border-radius:22px;background:#1D2626;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:10px;padding:16px 22px">'
            f'<div class="cap" style="color:#B8C4C4">Home title (32 px), Crayon dark</div>{logo(32, True)}</div>')
    home = (f'<div style="border-radius:22px;background:{crayon};box-shadow:inset 0 0 0 2px #EFDDB0;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:10px;padding:16px 22px">'
            f'<div class="cap">Home title (32 px), Crayon light</div>{logo(32)}</div>')
    about = (f'<div style="grid-column:1/3;border-radius:22px;background:#F8F6F3;display:flex;align-items:center;justify-content:center;gap:20px;padding:14px">'
             f'<div class="cap" style="position:absolute;margin:-110px 0 0 -560px"></div>{logo(44)}{icon_svg(icon, False, 80)}'
             f'<div style="font-family:Jost;font-size:13px;color:#615C56;margin-left:10px">About lockup<br/>(logotype, then icon)</div></div>')
    # icons: big + home screen rows
    big = f'<div style="display:flex;gap:16px;align-items:flex-end">{icon_svg(icon, False, 180)}{icon_svg(icon, True, 120)}</div>'
    def row(bgc, txt, dk):
        apps = ''.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:5px">{x}<span style="font-family:Jost;font-size:11px;color:{txt}">{n}</span></div>'
                       for x, n in [(f'<div style="width:64px;height:64px;border-radius:14px;background:{"#3A3F55" if dk else "#D9DEE8"}"></div>', 'Photos'),
                                    (icon_svg(icon, dk, 64), 'Super Solver'),
                                    (f'<div style="width:64px;height:64px;border-radius:14px;background:{"#2F4B3E" if dk else "#CFE6D6"}"></div>', 'Peck & Say')])
        return f'<div style="border-radius:18px;background:{bgc};display:flex;gap:22px;justify-content:center;padding:14px 10px">{apps}</div>'
    small = ''.join(icon_svg(icon, d, p) for d, p in [(False, 40), (False, 29), (True, 40), (True, 29)])
    right = (f'<div style="display:flex;flex-direction:column;gap:14px">'
             f'<div class="cap">App icon: 180 px (iPad home), dark-mode version</div>{big}'
             f'<div class="cap">Home screen at real size, light and dark wallpaper</div>{row("linear-gradient(135deg,#BFD7F2,#F3D9E6)", "#1E2235", False)}{row("linear-gradient(135deg,#1E2440,#3A2A48)", "#EDEEF5", True)}'
             f'<div class="cap">Small sizes (Spotlight, Settings)</div><div style="display:flex;gap:12px;align-items:center">{small}</div></div>')
    left = f'<div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:230px 120px 130px;gap:14px">{start}{home}{dark}{about}</div>'
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Logo {L} · {name}</title><script src="./support.js"></script></head>
<body><x-dc><helmet><style>{FACES}body{{margin:0}}
.cap{{font-family:Jost,system-ui,sans-serif;font-size:12px;font-weight:600;letter-spacing:.4px;color:#615C56}}</style></helmet>
<div style="width:1133px;height:744px;box-sizing:border-box;padding:26px 30px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:16px">
<div style="display:flex;align-items:baseline;gap:14px"><div style="font-size:28px;font-weight:700">{L} · {name}</div><div style="font-size:14px;color:#615C56;max-width:780px;line-height:1.4">{note}</div></div>
<div style="flex:1;display:grid;grid-template-columns:620px 1fr;gap:22px;min-height:0">{left}{right}</div>
</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":744}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>'''

os.makedirs(OUT, exist_ok=True)
for L, name, logo, icon, note in DIRS:
    open(os.path.join(OUT, f'Logo-{L}.dc.html'), 'w').write(board(L, name, logo, icon, note))

SEC = [('WHAT THIS PAGE IS', ['Exploration for the Super Solver logotype and app icon (Ross 12-14). Nothing here is in the app yet.',
        'Each board shows one direction at the sizes it will really be used: Start title 84 px, Home title 32 px (light and dark), the About lockup, the 180 px home-screen icon with its dark-mode version, the icon on a real-size home screen, and the small Spotlight/Settings sizes.']),
       ('DIRECTIONS', ['A Crayon rainbow: today\'s title, chunkier. Piece + star icon.', 'B Happy piece: a puzzle-piece mascot; Baloo 2 like Peck & Say.',
        'C Super star: the o is a gold star (Titan One); star-with-seam icon.', 'D Slider tiles: letters on tiles; 3x3 slider icon.']),
       ('TO PICK', ['A direction (or a mix: one logotype with another icon).', 'Mascot yes or no (B could peek and be held for About, like the bird).']),
       ('FONTS', ['Fredoka, Nunito, Jost are already in the app. Baloo 2 and Titan One (SIL Open Font License) come from Peck & Say and would be added to the credits if picked.'])]
secs = ''.join(f'<div style="display:flex;flex-direction:column;gap:10px"><div class="lbl">{h}</div><ul>' + ''.join(f'<li>{t}</li>' for t in it) + '</ul></div>' for h, it in SEC)
open(os.path.join(OUT, 'Status-Logo.dc.html'), 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Status · Logo and icon exploration</title><script src="./support.js"></script></head>
<body><x-dc><helmet><style>{FACES}body{{margin:0;background:#212225}}
.lbl{{font-family:Jost,system-ui,sans-serif;font-size:12px;letter-spacing:1.2px;font-weight:600;color:#FFB224}}
ul{{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.55}}</style></helmet>
<div style="width:960px;min-height:744px;box-sizing:border-box;padding:48px 48px 48px 56px;background:#212225;border-left:8px solid #FFB224;font-family:Jost,system-ui,sans-serif;color:#EDEEF0;display:flex;flex-direction:column;gap:30px">
<div style="display:flex;flex-direction:column;gap:12px"><div class="lbl">STATUS · EXPLORATION · NOTE, NOT PART OF THE APP</div>
<h1 style="margin:0;font-weight:600;font-size:40px;line-height:1.1;color:#FCFCFD">Super Solver logo and icon</h1></div>{secs}</div>
</x-dc><script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":960,"height":744}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>''')
print('ok')
