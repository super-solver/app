# Super Solver mascot: Peck & Say's Curious bird (Ross's own mascot, reused on purpose, Ross 12-14),
# drawn in a new pose: turned the other way, looking up at a speech balloon that holds a gold star,
# near wing raised in a cheer, one foot lifted in a hop. Same colours as Peck & Say js/peck.js.
# All shapes live in a 100 x 100 box. Used by tools/logo/final.py (canvas boards) and tools/logo/icons.py (PNGs).
BODY, BELLY, WING, BEAK, BEAK2, CHEEK = '#F2B33D', '#FFD98A', '#D9961F', '#D9661C', '#B8521A', '#F08A6A'
GOLD, GOLD_EDGE = '#F7C948', '#C08A0E'
STAR = 'M50 22 L58.5 39.5 L77.5 42 L63.5 55 L67 74 L50 65 L33 74 L36.5 55 L22.5 42 L41.5 39.5 Z'  # centre ~(50,48)


def bird(dark=False):
    eye = '#1F2A42' if dark else '#2B2118'
    return (
        '<g transform="rotate(9 46 62)">'
        # feet: one standing, one lifted in a hop
        f'<path d="M40 86 L38 94 M53 85 L59 90 L63 88" stroke="{BEAK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'
        # far wing (small, behind)
        f'<ellipse cx="20" cy="66" rx="4" ry="9" fill="{WING}" transform="rotate(18 20 66)"/>'
        # head tuft, mirrored from Peck & Say
        f'<path d="M50 36 C53 27 46 24 43 27 C45 30 43 33 41 35 Z" fill="{BODY}"/>'
        f'<circle cx="46" cy="62" r="28" fill="{BODY}"/>'
        f'<ellipse cx="50" cy="73" rx="16" ry="13" fill="{BELLY}"/>'
        # cheeks
        f'<ellipse cx="59" cy="60" rx="3.8" ry="2.6" fill="{CHEEK}" opacity="0.7"/>'
        f'<ellipse cx="38" cy="58" rx="3" ry="2.4" fill="{CHEEK}" opacity="0.6"/>'
        # near wing raised in a cheer (a smooth teardrop reaching up-right)
        f'<path d="M65 69 C64 61 70 51 77 46 C81 43 84 46 83 50 C81 57 76 64 71 71 Z" fill="{WING}"/>'
        # eyes looking up and right: big near eye on the right
        f'<circle cx="43" cy="49" r="4.2" fill="{eye}"/><circle cx="58" cy="48" r="5.4" fill="{eye}"/>'
        '<circle cx="44.4" cy="47.4" r="1.4" fill="#FFFFFF"/><circle cx="60" cy="46.2" r="1.8" fill="#FFFFFF"/>'
        # open beak, pointing up-right (a happy "ta-da")
        f'<path d="M48 54 L60 51 L54 58 Z" fill="{BEAK}" stroke="{BEAK}" stroke-width="1.5" stroke-linejoin="round"/>'
        f'<path d="M50 58.5 L56 57.5 L52 62 Z" fill="{BEAK2}" stroke="{BEAK2}" stroke-width="1.2" stroke-linejoin="round"/>'
        '</g>')


def balloon(x=0, y=0, k=1.0, tail='left'):
    """White speech balloon with a gold star. Box 0..40 x 0..34 before scale; tail points down-left."""
    t = 'M10 28 L4 40 L20 30 Z' if tail == 'left' else 'M30 28 L36 40 L20 30 Z'
    return (f'<g transform="translate({x} {y}) scale({k})">'
            f'<rect x="0" y="0" width="40" height="32" rx="14" fill="#FFFFFF"/><path d="{t}" fill="#FFFFFF"/>'
            f'<g transform="translate(20 16) rotate(-8) scale(0.42) translate(-50 -48)"><path d="{STAR}" fill="{GOLD}" stroke="{GOLD_EDGE}" stroke-width="4" stroke-linejoin="round"/></g>'
            '</g>')


def mascot(dark=False):
    """Bird + star balloon, the way the icon and the About lockup show it (100 x 100 box)."""
    return f'<g transform="translate(-4 4) scale(0.94)">{bird(dark)}</g>' + balloon(57, 5, 0.98)
