# Super Solver app icon, "peeking bird" proposal (Ross 12-14): the Peck & Say treatment applied to Super Solver.
# The Curious bird is scaled up and pushed off the bottom left corner, so only its head and raised wing peek in.
# It still says a purple jigsaw piece in its white balloon, with the big white star behind on the deep gold fade.
# Larger eye on the left (Ross 12-14). Same white die-cut edge and same-hue shadow as the shipped icon.
# Usage: python3 -I tools/logo/peek.py OUTDIR  -> OUTDIR/Logo-Peek.dc.html
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import final  # noqa: E402
from final import BGS, PC, page, head, N  # noqa: E402
from bird import bird, balloon, STAR  # noqa: E402

OUT = sys.argv[1]

# Star placements, like Peck & Say's A/B/C watermark options.
OPTS = {
    'A': ('Star cropped off the right edge', 'translate(92 66) rotate(-12) scale(1.5) translate(-50 -48)'),
    'B': ('Big star behind bird and balloon', 'translate(46 44) rotate(-12) scale(2.1) translate(-50 -48)'),
    'C': ('Small star top left, cropped', 'translate(16 16) rotate(-12) scale(1.05) translate(-50 -48)'),
}


def peek_bird(dark=False):
    """The shipped bird with the eyes swapped: the larger eye on the left."""
    b = bird(dark, hold=False)
    b = b.replace('<circle cx="43" cy="49" r="4.2"', '<circle cx="43" cy="49" r="5.4"').replace('<circle cx="58" cy="48" r="5.4"', '<circle cx="58" cy="48" r="4.2"')
    b = b.replace('<circle cx="44.4" cy="47.4" r="1.4"', '<circle cx="44.8" cy="47.0" r="1.8"').replace('<circle cx="60" cy="46.2" r="1.8"', '<circle cx="59.4" cy="46.6" r="1.4"')
    # single beak like Peck & Say: drop the open lower beak (Ross 12-14)
    b = re.sub(r'<path d="M50 58\.5 L56 57\.5 L52 62 Z"[^>]*/>', '', b)
    assert 'M50 58.5' not in b
    return b


def peek_icon(px, opt='B', ios_dark=False, r=0.2237, shadow=True, maskable=False):
    N[0] += 1; i = N[0]
    top, bot, sh = BGS['amber']
    fill = '#000000' if ios_dark else f'url(#pg{i})'
    sh_node = '' if ios_dark or not shadow else '<feMergeNode in="s"/>'
    dim = ' style="filter:brightness(0.82) saturate(0.9)"' if ios_dark else ''
    star = OPTS[opt][1]
    # bird: scale 1.6 about its body centre (46,62), centre placed at (32,94) -> head and raised wing peek in
    art = (f'<g transform="translate(32 94) scale(1.6) translate(-46 -62)">{peek_bird()}</g>'
           + balloon(50, 9, 1.12, what='piece', pc=PC['amber']))
    if maskable:  # shrink toward the bottom-left corner: the bird still runs off the edges, the balloon moves inside the safe circle
        art = f'<g transform="translate(0 100) scale(0.8) translate(0 -100)">{art}</g>'
    return (f'<svg viewBox="0 0 100 100" width="{px}" height="{px}" style="border-radius:{px * r:.1f}px;flex:none;display:block">'
            f'<defs><linearGradient id="pg{i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bot}"/></linearGradient>'
            f'<clipPath id="pc{i}"><rect width="100" height="100"/></clipPath>'
            f'<filter id="pf{i}" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">'
            '<feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="d"/>'
            '<feFlood flood-color="#FFFFFF"/><feComposite in2="d" operator="in" result="w"/>'
            f'<feOffset in="d" dy="2.2" result="o"/><feFlood flood-color="{sh}"/><feComposite in2="o" operator="in" result="s"/>'
            f'<feMerge>{sh_node}<feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
            f'<g clip-path="url(#pc{i})"><rect width="100" height="100" fill="{fill}"/>'
            f'<g transform="{star}" opacity="{0.12 if ios_dark else 0.42}"><path d="{STAR}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round"/></g>'
            f'<g{dim}><g filter="url(#pf{i})">{art}</g></g></g></svg>')


def cell(inner, label, bgc, txt):
    return (f'<div style="width:100px;height:132px;border-radius:14px;background:{bgc};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px">'
            f'{inner}<span style="font-family:Jost;font-size:11px;color:{txt}">{label}</span></div>')


def board():
    cols = ''
    for k, (label, _) in OPTS.items():
        cols += (f'<div style="display:flex;flex-direction:column;gap:12px">'
                 f'{peek_icon(260, k)}<div class="cap" style="font-size:14px;color:#2D2A27">{k} · {label}</div>'
                 f'<div style="display:flex;gap:10px">{cell(peek_icon(64, k), "Home Screen", "linear-gradient(135deg,#BFD7F2,#F3D9E6)", "#1E2235")}'
                 f'{cell(final.icon_svg(64, "amber", variant=2), "now (0.2.1)", "#D9DEE8", "#1E2235")}'
                 f'{cell(peek_icon(64, k, True), "Dark icons", "#000", "#EDEEF5")}</div>'
                 f'<div style="display:flex;gap:14px;align-items:center">{peek_icon(60, k)}{peek_icon(40, k)}{peek_icon(29, k)}<span class="cap">60 · 40 · 29 px</span></div></div>')
    inner = head('App icon · peeking bird (B chosen, live 0.2.2)',
                 'Ross 12-14: the Peck &amp; Say treatment for Super Solver. The Curious bird is scaled up 1.6x and pushed off the bottom left, '
                 'raised wing kept, larger eye on the left, still saying a purple jigsaw piece. Deep gold fade with the big white star behind. '
                 'A/B/C = where the star sits; Ross chose B (12-14), shipped in 0.2.2. Dark icons simulated (iOS swaps the background for black and dims the art).')
    inner += f'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:28px">{cols}</div>'
    return page('Logo · App icon, peeking bird', inner, w=1133, h=744)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    open(os.path.join(OUT, 'Logo-Peek.dc.html'), 'w').write(board())
    print('ok')
