# Status sheets for the design canvas: one per page (Ross 12-14 canvas rules, skill canvas-status-sync).
# A ~960-wide dark sheet (#212225) with an 8px amber (#FFB224) left edge, hung just off the left edge beside the
# first column of boards, labelled "Note, not part of the app", in the app's own font (Jost).
# Sections in order: versions, On This Canvas, Not Shown or Approximated, Not Built Yet, Known Issues, How This Sheet Is Kept.
# Usage: python3 -I tools/comps/status.py SNAPDIR BLOBS.json   -> SNAPDIR/project/Status-Current/Themes/Logo.dc.html
import json, re, sys
D, B = sys.argv[1], json.load(open(sys.argv[2]))
APP = '/home/user/app'
VER = re.search(r"VERSION = '([^']+)'", open(f'{APP}/js/version.js').read()).group(1)
REL = re.search(r"RELEASED = '([^']+)'", open(f'{APP}/js/version.js').read()).group(1)
GK = re.search(r'## (\d+\.\d+\.\d+)', open(f'{APP}/graykit/CHANGELOG.md').read()).group(1)
PNS = '0.3.0'
FACES = ''.join(f"@font-face{{font-family:'Jost';font-weight:{w};src:url({B[f'jost-{w}.woff2']}) format('woff2')}}\n" for w in (500, 600, 700))
KEPT = ['Updated at every end-of-session sync: version bumped, lists brought up to date with the shipped app.',
        'Visual changes are mocked on the canvas first and wait for Ross\'s go; this sync itself needs no approval.']


def sheet(title, kind, secs, h):
    body = ''.join(f'<div style="display:flex;flex-direction:column;gap:10px"><div class="lbl">{lbl.upper()}</div><ul>'
                   + ''.join(f'<li>{t}</li>' for t in items) + '</ul></div>' for lbl, items in secs)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Status · {title}</title><script src="./support.js"></script></head>
<body><x-dc><helmet><style>{FACES}body{{margin:0;background:#212225}}
.lbl{{font-family:Jost,system-ui,sans-serif;font-size:12px;letter-spacing:1.2px;font-weight:600;color:#FFB224}}
ul{{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:15px;line-height:1.55}}</style></helmet>
<div style="width:960px;min-height:{h}px;box-sizing:border-box;padding:48px 48px 48px 56px;background:#212225;border-left:8px solid #FFB224;font-family:Jost,system-ui,sans-serif;color:#EDEEF0;display:flex;flex-direction:column;gap:32px">
<div style="display:flex;flex-direction:column;gap:12px"><div class="lbl">STATUS · {kind.upper()} · NOTE, NOT PART OF THE APP</div>
<h1 style="margin:0;font-weight:600;font-size:40px;line-height:1.1;letter-spacing:-0.6px;color:#FCFCFD">{title}</h1>
<div style="display:flex;gap:10px">{''.join(f'<span style="display:inline-flex;align-items:center;height:28px;padding:0 12px;border-radius:999px;box-shadow:inset 0 0 0 1px #FFB224;color:#FFB224;font-size:12px;font-weight:600;letter-spacing:1px">{t}</span>' for t in (f'APP {VER} · {REL.upper()}', f'GRAYKIT {GK}'))}</div></div>
{body}
</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":960,"height":{h}}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>
'''


V = ('Versions', [f'App: Super Solver {VER}, released {REL}, live at super-solver.github.io/app.',
                  f'Graykit Layered Theme {GK} (graykit/). Grown-up screens (PIN, Settings, Backup, rotate prompt, footer) match Peck &amp; Say {PNS}.'])

COMPS = [V,
    ('On This Canvas', ['Every board marked "live" is a snapshot of the real app at 1133 × 744 (iPad mini), taken from the live code, not redrawn.',
        'Start (pack tiles in the 0.3.0 order: Farm, Dogs, Pets, Sea) and Home: the Crayon rainbow logotype with the Curious bird (sticker bird in light, drawn bird in dark).',
        'Pack ribbons (Farm, Pets, Sea, Dogs), Puzzle, Solved, Superstar medal, My Puzzles Add a Puzzle sheet, Settings, PIN pad, About (with the Wow sound credit), all 24 puzzle pictures.',
        'New in this sync (0.3.5): the Slider boards (16, 17) show Medium, now 4 × 3 on the whole picture. Slider grids: Easy 3 × 3, Medium 4 × 3, Hard 4 × 4, Superstar 5 × 4, Supernova 5 × 5 (hidden). Settings › Play has Drag Tiles (0.3.3, off by default; below the fold on the board).',
        'Proposal rows P1 to P10 are mocks; P9 and P10 (Sliders) shipped in 0.2.50 and 0.3.0. Board 0 (Prototype) is from before the app and is kept for history.']),
    ('Not Shown or Approximated', ['Motion: fades, piece pickup and snapping, confetti, Superstar rays and sparkles, the theme crossfade, the bird hold. Sliders: the start show, corner pop, half-turn spin, nudge hint, tile slides and drags, Peek fade, the solve merge and shine. Boards show one still moment.',
        'Sound: music, place and solve sounds, slider slide / pop / whoosh, the bird\'s chirp, the Wow clip (bundled since 0.3.0). The app mixes with other apps\' audio (ambient). Haptics: the app has none.',
        'Blur: the PIN, Grown-Ups Only and About backdrops blur the screen behind them. The canvas approximates this by blurring the board itself.',
        'Device edges: the iPad status bar (0.3.4: same setup as Peck &amp; Say, page colour shows under the bar; takes effect after re-adding the icon); on iPhone the backdrops reach into the side bars; the rotate prompt. Not visible on the canvas.',
        'The gate\'s hold ring fills over 1 second; the board shows it empty. iOS icon modes: the Logo page simulates Dark icons; Tinted icons are not shown.',
        'Backup progress and restore screens appear only during a save or restore. My Puzzles thumbnails come from the iPad, so the canvas shows a stand-in picture.']),
    ('Not Built Yet', ['Proposals (mock only, parked): Supernova on the puzzle card, falling-star easter egg, polish pass (idle shimmer, medal shimmer sweep).',
        'Supernova (48-piece jigsaw with turning, 5×5 slider) is built but hidden: no board. Secret 7th puzzle, paged Home for more packs, New Game+ pack reset: parked.']),
    ('Known Issues', ['iPad slider spin: 0.3.3 shows only the facing side (back = the mix-up). Not yet confirmed on the iPad.',
        'Status bar (0.3.4, copied from Peck &amp; Say) needs Backup, remove the icon, add it again. Not yet confirmed on the iPad.',
        'The Plain look keeps a plain-text title (no logotype or bird).',
        'Backup page still says "sound" while checking items (copied exactly from Peck &amp; Say).']),
    ('How This Sheet Is Kept', KEPT)]

THEMES = [V,
    ('On This Canvas', ['Rows C to I and G are screenshots of the live app (Ross 12-14): Crayon base (Home, My Puzzles ribbon, puzzle, solved) and the four pack skins, light and dark, plus the PIN and Settings. Recaptured at every sync by tools/comps/theme_shots.js.',
        'Rows A and B are the 12-13 Sky drafts (not chosen), kept for history. Top board: Crayon doodles before/after 0.2.5.']),
    ('Not Shown or Approximated', ['Motion: the skin crossfade, confetti and star animations (boards show one moment). Device edges: on iPhone the scenery reaches into the side bars and status-bar strip.',
        'Boards are flat pictures (2x), not editable layers. My Puzzles uses a stand-in picture.']),
    ('Not Built Yet', ['Rows A and B (Sky base) were not chosen and will not be built.',
        'Falling-star easter egg: proposal on the Live comps page, parked. Farm dark in night blue shipped in 0.2.6; Crayon dark grey-blue in 0.2.9.']),
    ('Known Issues', ['None known on this page.']),
    ('How This Sheet Is Kept', KEPT)]

LOGO = [V,
    ('On This Canvas', ['Final boards (top row): App Icon (deep gold, chosen), Logotype and Lockup, Lockup With the Curious Bird (sticker bird on light, drawn bird on dark). All shipped in 0.1.20.',
        'Explorations A to D (lower rows) are kept for history; direction A\'s Crayon rainbow logotype was chosen, with the Curious bird from Peck &amp; Say in a new pose.']),
    ('Not Shown or Approximated', ['Motion and sound: in the app a tap on the bird pops its purple-piece balloon with a chirp for 5 seconds; a 2-second hold grows the bird and opens About.',
        'iOS icon modes: Dark icons are simulated (black background, dimmed art); Tinted icons are not shown. The real home screen may crop and shade the icon slightly differently.']),
    ('Not Built Yet', ['Nothing: the logotype, bird and icon are in the app (0.1.20). App icon changed in 0.2.2 to the peeking bird, option B (top row; Ross 12-14). Home balloon sits below the bird since 0.2.8. Home lockup enlarged in 0.1.21 (logotype 44 px, bird 60 px).']),
    ('Known Issues', ['To see the new icon, back up, remove Super Solver from the Home Screen, then add it again from Safari.']),
    ('How This Sheet Is Kept', KEPT)]

for name, title, kind, secs, h in [('Status-Current', f'Super Solver comps · {VER}', 'Live comps', COMPS, 1500),
                                   ('Status-Themes', 'Playful themes', 'Playful themes', THEMES, 1000),
                                   ('Status-Logo', 'Logo and icon', 'Logo and icon', LOGO, 1000)]:
    open(f'{D}/project/{name}.dc.html', 'w').write(sheet(title, kind, secs, h))
print('ok', VER, GK)
