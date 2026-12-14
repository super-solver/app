# Super Solver logo + icon, final round (Ross 12-14): Crayon rainbow logotype (direction A) + Peck & Say's Curious bird
# in a new pose with a gold star in its speech balloon (tools/logo/bird.py). Sticker icon per the P&S brand notes.
# Usage: python3 -I tools/logo/final.py OUTDIR  -> OUTDIR/Logo-Icon.dc.html, Logo-Lockup.dc.html, Status-Logo.dc.html
import base64, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bird import bird, balloon, mascot, STAR, PURPLE

OUT = sys.argv[1]
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
B = json.load(open(os.path.join(APP, 'tools', 'comps', 'blobs.json')))
FACES = ''.join(f"@font-face{{font-family:'{f}';font-weight:{w};src:url({B[k]}) format('woff2')}}\n" for f, w, k in [
    ('Jost', 500, 'jost-500.woff2'), ('Jost', 600, 'jost-600.woff2'), ('Jost', 700, 'jost-700.woff2'), ('Fredoka', 700, 'fredoka-700.woff2')])

RAIN = ['#E8453C', '#F28C28', '#F2B632', '#3DAA5C', '#2E86DE', '#8E5BD9']
ROT = [-4, 3, -2, 4, -3, 0, 3, -3, 2, -4, 3, -2]
DY = [1, -2, 1, -1, 2, 0, -1, 2, -2, 1, -1, 2]


def logotype(size, dark=False):
    """Direction A, Crayon rainbow: Fredoka Bold, one rainbow colour and a whisper tilt per letter, white (light) or chalkboard (dark) edge."""
    edge = '#1D2626' if dark else '#FFFFFF'
    out, k = [], 0
    for ch in 'Super Solver':
        if ch == ' ':
            out.append('<span style="display:inline-block;width:0.22em"></span>'); continue
        # Ross 12-14: the p of Super sits on top of its neighbours (k 2); l-v-e of Solver set tighter (k 7, 8)
        # Ross 12-14: both capital S overlap the next letter, on top (k 0, 5); e of Super nudged right over the r (k 3); r of Super nudged right (k 4); o of Solver nudged right (k 6)
        ml, mr = {0: ('0', '-0.07em'), 2: ('-0.05em', '-0.06em'), 3: ('0.03em', '-0.10em'), 4: ('0.04em', '-0.06em'), 5: ('0', '-0.07em'), 6: ('0.03em', '-0.05em'), 7: ('0', '-0.08em'), 8: ('0', '-0.08em')}.get(k, ('0', '-0.02em'))
        z = 'position:relative;z-index:2;' if k in (0, 2, 3, 5) else 'position:relative;z-index:1;'
        out.append(f'<span style="display:inline-block;{z}transform:translateY({DY[k] * size / 84:.1f}px) rotate({ROT[k]}deg);color:{RAIN[k % 6]};'
                   f'-webkit-text-stroke:{5 * size / 84:.1f}px {edge};paint-order:stroke fill;margin-left:{ml};margin-right:{mr}">{ch}</span>'); k += 1
    return (f'<span style="font-family:Fredoka;font-weight:700;font-size:{size}px;line-height:1;white-space:nowrap;display:inline-flex;align-items:center">'
            + ''.join(out) + '</span>')


# Icon backgrounds: Super Solver's own (P&S uses a sky fade). Shadow = the background's own hue, darker (light icons only).
BGS = {'violet': ('#DCD0F8', '#9A7BE0', 'rgba(92,62,170,0.42)'),
       'teal': ('#CDEFE6', '#4FBCA2', 'rgba(26,120,98,0.42)'),
       'gold': ('#FFF1BF', '#F5BE3A', 'rgba(176,110,8,0.45)'),      # light gold: bird separated by the white die-cut
       'amber': ('#FFD978', '#E8941A', 'rgba(150,80,0,0.45)')}      # deeper gold/amber: more contrast with the bird
PC = {'violet': None, 'teal': None, 'gold': PURPLE, 'amber': PURPLE}
N = [0]


def icon_svg(px, bg='violet', ios_dark=False, r=0.2237, shadow=True, variant=1):
    """The sticker icon. ios_dark simulates iOS Dark icons: black background, art dimmed (web apps cannot ship their own dark icon)."""
    N[0] += 1; i = N[0]
    top, bot, sh = BGS[bg]
    fill = '#000000' if ios_dark else f'url(#g{i})'
    sh_node = '' if ios_dark or not shadow else '<feMergeNode in="s"/>'
    dim = ' style="filter:brightness(0.82) saturate(0.9)"' if ios_dark else ''
    return (f'<svg viewBox="0 0 100 100" width="{px}" height="{px}" style="border-radius:{px * r:.1f}px;flex:none;display:block">'
            f'<defs><linearGradient id="g{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bot}"/></linearGradient>'
            f'<filter id="f{i}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">'
            '<feMorphology in="SourceAlpha" operator="dilate" radius="3.6" result="d"/>'
            '<feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="w"/>'
            f'<feOffset in="d" dy="2.8" result="o"/><feFlood flood-color="{sh}"/><feComposite in2="o" operator="in" result="s"/>'
            f'<feMerge>{sh_node}<feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
            f'<rect width="100" height="100" fill="{fill}"/>'
            + (f'<g transform="translate(50 54) rotate(-12) scale(1.75) translate(-50 -48)" opacity="{0.22 if ios_dark else 0.42}"><path d="{STAR}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/></g>' if variant == 2 else '') +
            f'<g{dim}><g filter="url(#f{i})" transform="translate(50 52) scale(0.84) translate(-50 -50)">{mascot(variant=variant, pc=PC[bg])}</g></g></svg>')


def css():
    return (f'<helmet><style>{FACES}body{{margin:0}}'
            '.cap{font-family:Jost,system-ui,sans-serif;font-size:12px;font-weight:600;letter-spacing:.4px;color:#615C56}'
            '.capd{color:#B8C4C4}</style></helmet>')


def page(title, inner, w=1133, h=744):
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title><script src="./support.js"></script></head>
<body><x-dc>{css()}
<div style="width:{w}px;height:{h}px;box-sizing:border-box;padding:26px 30px;background:#EDEAE5;font-family:Jost,system-ui,sans-serif;color:#2D2A27;display:flex;flex-direction:column;gap:16px">{inner}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>'''


def head(t, note):
    return f'<div style="display:flex;align-items:baseline;gap:14px"><div style="font-size:28px;font-weight:700;white-space:nowrap">{t}</div><div style="font-size:14px;color:#615C56;line-height:1.4">{note}</div></div>'


def home_row(bgc, txt, dark, bg='violet', variant=1):
    apps = ''.join(f'<div style="display:flex;flex-direction:column;align-items:center;gap:5px">{x}<span style="font-family:Jost;font-size:11px;color:{txt}">{n}</span></div>'
                   for x, n in [(f'<div style="width:64px;height:64px;border-radius:14px;background:{"#1C1C1E" if dark else "#D9DEE8"}"></div>', 'Photos'),
                                (icon_svg(64, bg, dark, variant=variant), 'Super Solver'),
                                (f'<div style="width:64px;height:64px;border-radius:14px;background:{"#1C1C1E" if dark else "#CFE6F5"}"></div>', 'Peck &amp; Say')])
    return f'<div style="border-radius:18px;background:{bgc};display:flex;gap:22px;justify-content:center;padding:14px 10px">{apps}</div>'


# ---------- board 1: the icon, two variants ----------
V = {1: 'Variant 1: piece in the raised wing, star in the balloon', 2: 'Variant 2: star in the background, piece in the balloon'}


def board_icon():
    def col(bg, label, rec=False):
        return (f'<div style="display:flex;flex-direction:column;gap:12px;align-items:flex-start">'
                f'<div class="cap" style="font-size:14px;color:#2D2A27">{label}{" · recommended" if rec else ""}</div>'
                f'<div style="display:flex;gap:16px;align-items:flex-end">{icon_svg(180, bg, variant=2)}'
                f'<div style="display:flex;flex-direction:column;gap:6px;align-items:center">{icon_svg(120, bg, True, variant=2)}<div class="cap">iOS Dark icons</div></div></div>'
                f'{home_row("linear-gradient(135deg,#BFD7F2,#F3D9E6)", "#1E2235", False, bg, 2)}{home_row("#000", "#EDEEF5", True, bg, 2)}'
                f'<div style="display:flex;gap:12px;align-items:center">{icon_svg(40, bg, variant=2)}{icon_svg(29, bg, variant=2)}{icon_svg(40, bg, True, variant=2)}{icon_svg(29, bg, True, variant=2)}'
                f'<span class="cap" style="margin-left:6px">Spotlight 40, Settings 29</span></div></div>')
    inner = head('App icon · Variant 2 on gold', 'Ross 12-14: Variant 2 (star in the background, piece in the balloon) on a gold background with a purple piece. '
                 'The gold bird stays apart from the gold background by its white die-cut edge and an amber shadow. Violet shown for comparison.')
    inner += (f'<div style="flex:1;display:grid;grid-template-columns:1fr 1fr;gap:30px">{col("gold", "Light gold", True)}{col("amber", "Deep gold (amber)")}</div>'
              f'<div style="display:flex;gap:14px;align-items:center"><span class="cap">Before (violet):</span>{icon_svg(64, "violet", variant=2)}{icon_svg(64, "violet", True, variant=2)}</div>')
    return page('Logo · App icon', inner)


# ---------- board 2: lockup + bird in the app ----------
def peek(size, say=False, dark=False, variant=1):
    """The bird perched at the end of the title. Tap = star balloon (5 s) + chirp; hold 2 s = About."""
    bal = (f'<svg viewBox="0 0 44 42" width="{size * .62:.0f}" height="{size * .59:.0f}" style="position:absolute;left:{size * .74:.0f}px;top:{-size * .42:.0f}px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.18))">'
           f'{balloon(2, 2, 1.0, what="star" if variant == 1 else "piece", pc=PURPLE)}</svg>') if say else ''
    return (f'<span style="position:relative;display:inline-block;width:{size}px;height:{size}px;margin-left:{size * .06:.0f}px;vertical-align:middle">'
            f'<svg viewBox="0 0 100 100" width="{size}" height="{size}">{bird(dark, hold=variant == 1)}</svg>{bal}</span>')


def board_lockup():
    cr, crd = '#FFF4D6', '#1D2626'
    hero = (f'<div style="grid-column:1/3;border-radius:28px;background:{cr};box-shadow:inset 0 0 0 2px #EFDDB0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:14px">'
            f'<div class="cap">Logotype (Crayon rainbow), shown at 96 px (Start screen uses 84 px), bird perched at the end. Hold the bird 2 s = About</div>'
            f'<div style="display:flex;align-items:center">{logotype(96)}{peek(116, variant=2)}</div></div>')
    lock = lambda v, dark: (f'<div style="border-radius:22px;background:{"#2A3753" if dark else "#F8F6F3"};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px">'
                            f'<div class="cap{" capd" if dark else ""}">About lockup, {"light gold" if v == 1 else "deep gold"} icon: logotype, then icon</div>'
                            f'<div style="display:flex;align-items:center;gap:18px">{logotype(46, dark)}{icon_svg(84, 'gold' if v == 1 else 'amber', variant=2)}</div></div>')
    home = lambda v, dark: (f'<div style="border-radius:22px;background:{crd if dark else cr};{"" if dark else "box-shadow:inset 0 0 0 2px #EFDDB0;"}display:flex;flex-direction:column;gap:8px;padding:12px 22px">'
                            f'<div class="cap{" capd" if dark else ""}">Home title 32 px, {"dark" if dark else "light"}, after a tap: balloon + chirp (5 s)</div>'
                            f'<div style="display:flex;align-items:center;height:62px;padding-top:16px">{logotype(32, dark)}{peek(50, True, dark, v)}</div></div>')
    inner = head('Logotype and lockup', 'Logotype = direction A, Crayon rainbow: Fredoka Bold, rainbow letters, whisper tilts, white edge (chalkboard edge in dark). '
                 'In the app the bird perches at the end of the title on Start and Home.')
    inner += (f'<div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:210px 130px 130px;gap:14px">'
              f'{hero}{lock(1, False)}{lock(2, True)}{home(2, False)}{home(2, True)}</div>')
    return page('Logo · Logotype and lockup', inner)


def sticker_bird(px, dark=False):
    """The icon's bird as a die-cut sticker on its own: white edge 3.6% of the width, soft shadow (light only)."""
    N[0] += 1; i = N[0]
    sh = '' if dark else '<feOffset in="d" dy="2.8" result="o"/><feFlood flood-color="rgba(120,90,30,0.28)"/><feComposite in2="o" operator="in" result="s"/>'
    return (f'<svg viewBox="-4 -4 108 108" width="{px:.0f}" height="{px:.0f}" style="display:block;overflow:visible"><defs><filter id="f{i}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">'
            '<feMorphology in="SourceAlpha" operator="dilate" radius="3.6" result="d"/><feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="w"/>'
            f'{sh}<feMerge>{"" if dark else "<feMergeNode in=\"s\"/>"}<feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
            f'<g filter="url(#f{i})">{mascot(dark, variant=2, pc=PURPLE)}</g></svg>')


def bird_lockup(size, dark=False, sticker=False):
    """Logotype, then the Curious bird with its purple-piece balloon (Variant 2 pose)."""
    b = size * 2.0
    art = sticker_bird(b, dark) if sticker else f'<svg viewBox="0 0 100 100" width="{b:.0f}" height="{b:.0f}">{mascot(dark, variant=2, pc=PURPLE)}</svg>'
    return (f'<div style="display:flex;align-items:center;gap:{size * .08:.0f}px">{logotype(size, dark)}'
            f'<div style="margin-top:{-size * .5:.0f}px">{art}</div></div>')


def board_bird_lockup():
    cell = lambda dark, sticker, cap: (f'<div style="border-radius:26px;background:{"#1D2626" if dark else "#FFF4D6"};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">'
                                       f'<div class="cap{" capd" if dark else ""}">{cap}</div>{bird_lockup(54, dark, sticker)}</div>')
    inner = head('Lockup with the Curious bird', 'Final logotype, then the bird (new pose) with its purple-piece balloon. Top: drawn bird, as it perches in the app. '
                 'Bottom: the icon version, a die-cut sticker (white edge 3.6%, soft shadow in light only).')
    inner += (f'<div style="flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:14px">'
              f'{cell(False, False, "Light, drawn bird")}{cell(True, False, "Dark, drawn bird")}'
              f'{cell(False, True, "Light, die-cut sticker (icon version)")}{cell(True, True, "Dark, die-cut sticker (icon version)")}</div>')
    return page('Logo · Lockup with the bird', inner)


SEC = [('PICKED (ROSS 12-14)', ['Logotype: direction A, Crayon rainbow.', 'Mascot: the Curious bird from Peck &amp; Say, in a new pose, with a gold star in its speech balloon instead of the &amp;, holding a puzzle piece in its raised wing (Ross 12-14).']),
       ('PICKED', ['Variant 2 (Ross 12-14): star in the background, piece in the balloon.']),
       ('TO PICK', ['Background: Light gold (recommended) or Deep gold, both with a purple piece.']),
       ('IN THE APP (AFTER YOUR GO)', ['Bird perches at the end of the title on Start and Home. Tap: star balloon + chirp, fades after 5 s. Hold 2 s: About (replaces the title hold).',
                                       'About lockup: logotype, then icon.', 'Icons: opaque PNGs, apple-touch 180/167/152, manifest 192/512 + 512 maskable (art in the middle 80%).',
                                       'To see the new icon on the iPad: back up, remove the app from the Home Screen, add it again from Safari.']),
       ('FONTS', ['Fredoka (already credited). No new fonts: the star is drawn, not Titan One.'])]


def status():
    secs = ''.join(f'<div style="display:flex;flex-direction:column;gap:10px"><div class="lbl">{h}</div><ul>' + ''.join(f'<li>{t}</li>' for t in it) + '</ul></div>' for h, it in SEC)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Status · Logo and icon</title><script src="./support.js"></script></head>
<body><x-dc><helmet><style>{FACES}body{{margin:0;background:#212225}}
.lbl{{font-family:Jost,system-ui,sans-serif;font-size:12px;letter-spacing:1.2px;font-weight:600;color:#FFB224}}
ul{{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.55}}</style></helmet>
<div style="width:960px;min-height:744px;box-sizing:border-box;padding:48px 48px 48px 56px;background:#212225;border-left:8px solid #FFB224;font-family:Jost,system-ui,sans-serif;color:#EDEEF0;display:flex;flex-direction:column;gap:30px">
<div style="display:flex;flex-direction:column;gap:12px"><div class="lbl">STATUS · FINAL ROUND · NOTE, NOT PART OF THE APP</div>
<h1 style="margin:0;font-weight:600;font-size:40px;line-height:1.1;color:#FCFCFD">Super Solver logo and icon</h1></div>{secs}</div>
</x-dc><script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":960,"height":744}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>'''


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, 'Logo-Icon.dc.html'), 'w').write(board_icon())
    open(os.path.join(OUT, 'Logo-Lockup.dc.html'), 'w').write(board_lockup())
    open(os.path.join(OUT, 'Status-Logo.dc.html'), 'w').write(status())
    open(os.path.join(OUT, 'Logo-Bird.dc.html'), 'w').write(board_bird_lockup())
    print('ok')
