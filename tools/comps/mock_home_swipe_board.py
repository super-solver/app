# Boards P37 to P39: swipeable Home with a placeholder 5th pack (Ross 12-29). Mock only. Inputs are pictures of a patched copy of 0.5.53
# (source/ beside the PNGs in screens/home-swipe/): LAY = background and single cards, SH = whole screens. Usage: mock_home_swipe_board.py LAY SH OUTDIR
import base64, io, json, sys
from PIL import Image
LAY, SH, OUT = sys.argv[1:4]
def uri(p, alpha=False):
    im = Image.open(p); b = io.BytesIO()
    im.save(b, 'WEBP', quality=84) if alpha else im.convert('RGB').save(b, 'JPEG', quality=80)
    return f"data:image/{'webp' if alpha else 'jpeg'};base64," + base64.b64encode(b.getvalue()).decode()
FONT = 'Jost,system-ui,sans-serif'
def page(name, title, h, body, css='', script='renderVals() { return {}; }'):
    open(f'{OUT}/{name}.dc.html', 'w').write(f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title><script src="./support.js"></script></head>
<body><x-dc><helmet><style>body{{margin:0}}button{{font-family:inherit;border:0;cursor:pointer}}.strip{{scrollbar-width:none}}.strip::-webkit-scrollbar{{display:none}}{css}</style></helmet>
<div style="width:1133px;height:{h}px;box-sizing:border-box;background:#EDEAE5;font-family:{FONT};color:#2D2A27;overflow:hidden">{body}</div></x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":{h}}}}}'>
class Component extends DCLogic {{ {script} }}
</script></body></html>''')
def head(t, s): return f'<div style="padding:22px 26px 14px;display:flex;flex-direction:column;gap:6px"><div style="font-size:26px;font-weight:700">{t}</div><div style="font-size:15px;line-height:1.4;color:#615C56">{s}</div></div>'
ARR = {'prev': 'M15 5l-7 7 7 7', 'next': 'M9 5l7 7-7 7'}
def stage(k, W, H, top, ch, cw, xs, pad, ins, snap, arrow, gapH, radius, dots=False):
    """One playable screen: the background picture, a real scrolling strip of cards, arrow buttons."""
    card = lambda i, n: f'<div style="position:absolute;left:{xs[i]}px;top:0;width:{cw}px;height:{ch}px;scroll-snap-align:{"none" if dots else "start"}"><img alt="{n}" draggable="false" src="{uri(f"{LAY}/{k}-{i+1}.png", True)}" style="position:absolute;left:-24px;top:-12px;width:{cw+48}px;height:{ch+40}px;max-width:none"></div>'
    names = ['Farm Animals', 'Dogs', 'Domestic Pets', 'Sea Creatures']
    five = (f'<sc-if value="{{{{ locked }}}}" hint-placeholder-val="{{{{ true }}}}">{card(4, "New Pack, locked")}</sc-if>'
            f'<sc-if value="{{{{ open }}}}" hint-placeholder-val="{{{{ false }}}}">{card(4, "New Pack").replace(uri(f"{LAY}/{k}-5.png", True), uri(f"{LAY}/{k}-5o.png", True))}</sc-if>')
    pages = ''.join(f'<div style="position:absolute;left:{i*W}px;top:0;width:{W}px;height:1px;scroll-snap-align:start"></div>' for i in (0, 1)) if dots else ''
    total = 2 * W if dots else xs[4] + cw + pad
    side = lambda s, hide: (f'<sc-if value="{{{{ {k}{s} }}}}" hint-placeholder-val="{{{{ {"true" if s == "next" else "false"} }}}}"><button onClick="{{{{ {k}Go{s} }}}}" aria-label="{"More packs" if s == "next" else "Back"}" '
        f'style="position:absolute;top:{top+ch/2-arrow/2}px;{"right" if s == "next" else "left"}:{hide}px;width:{arrow}px;height:{arrow}px;border-radius:{arrow/2}px;background:#FFFFFF;color:#2A2350;box-shadow:0 4px 14px rgba(0,0,0,.22);display:flex;align-items:center;justify-content:center;padding:0">'
        f'<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="{ARR[s]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"></path></svg></button></sc-if>')
    arrows = '' if dots else side('prev', ins[0]) + side('next', ins[1])
    dd = (f'<div style="position:absolute;left:0;right:0;top:{top+ch+13}px;display:flex;gap:12px;justify-content:center"><span style="width:{{{{ d1 }}}};height:14px;border-radius:7px;background:{{{{ c1 }}}}"></span><span style="width:{{{{ d2 }}}};height:14px;border-radius:7px;background:{{{{ c2 }}}}"></span></div>') if dots else ''
    return (f'<div style="position:relative;width:{W}px;height:{H}px;margin:0 auto;overflow:hidden;border-radius:{radius}px"><img alt="Home" src="{uri(f"{LAY}/{k}-bg.png")}" style="position:absolute;left:0;top:0;width:{W}px;height:{H}px">'
        f'<div class="strip" ref="{{{{ {k}Ref }}}}" onScroll="{{{{ {k}Scroll }}}}" onPointerDown="{{{{ {k}Down }}}}" tabindex="0" role="group" aria-label="Puzzle packs" style="position:absolute;left:0;top:{top-12}px;width:{W}px;height:{ch+gapH}px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-padding-left:{0 if dots else pad}px;cursor:grab;user-select:none">'
        f'<div style="position:relative;width:{total}px;height:{ch+12}px;margin-top:12px">{pages}{"".join(card(i, n) for i, n in enumerate(names))}{five}</div></div>{arrows}{dd}</div>')
JS = '''
constructor(p) { super(p); this.state = { open: false, ip: 0, ph: 0, pg: 0 }; this.el = {}; this.fn = {};
  ['ip', 'ph', 'pg'].forEach((k) => { this.fn[k + 'Ref'] = (e) => { if (e) this.el[k] = e; };
    this.fn[k + 'Scroll'] = () => { const e = this.el[k]; if (!e) return; const v = e.scrollLeft > (e.scrollWidth - e.clientWidth) / 2 ? 1 : 0; if (this.state[k] !== v) this.setState({ [k]: v }); };
    const go = (d) => () => { const e = this.el[k]; if (e) e.scrollTo({ left: d > 0 ? e.scrollWidth : 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
    this.fn[k + 'Gonext'] = go(1); this.fn[k + 'Goprev'] = go(-1);
    this.fn[k + 'Down'] = (ev) => { const e = this.el[k]; if (!e || ev.pointerType !== 'mouse') return; const z = e.getBoundingClientRect().width / e.offsetWidth || 1, x = ev.clientX, s = e.scrollLeft; let last = x; ev.preventDefault();
      e.style.scrollSnapType = 'none'; const mv = (m) => { last = m.clientX; e.scrollLeft = s - (m.clientX - x) / z; };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); const d = last - x; if (Math.abs(d) > 20) go(d < 0 ? 1 : -1)(); setTimeout(() => { e.style.scrollSnapType = 'x mandatory'; }, 450); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); }; }); }
renderVals() { const s = this.state, on = '#2D2A27', off = 'transparent'; const o = Object.assign({}, this.fn, { open: s.open, locked: !s.open, setOpen: () => this.setState({ open: true }), setLocked: () => this.setState({ open: false }),
    lb: s.open ? off : on, lf: s.open ? on : '#FFFFFF', ob: s.open ? on : off, of: s.open ? '#FFFFFF' : on, lp: s.open ? 'false' : 'true', op: s.open ? 'true' : 'false',
    d1: s.pg ? '14px' : '30px', d2: s.pg ? '30px' : '14px', c1: s.pg ? '#B4ADCF' : '#2A2350', c2: s.pg ? '#2A2350' : '#B4ADCF' });
  ['ip', 'ph'].forEach((k) => { o[k + 'next'] = !s[k]; o[k + 'prev'] = !!s[k]; }); return o; }
'''
def sw():
    b = lambda t, f, bg, fg, p: f'<button onClick="{{{{ {f} }}}}" aria-pressed="{{{{ {p} }}}}" style="height:44px;padding:0 20px;border-radius:22px;background:{{{{ {bg} }}}};color:{{{{ {fg} }}}};font-size:16px;font-weight:600">{t}</button>'
    return f'<div style="display:flex;align-items:center;gap:12px;padding:0 26px 16px;font-size:16px;font-weight:600"><span>5th pack</span><div style="display:flex;gap:4px;padding:4px;border-radius:26px;background:#FFFFFF">{b("Locked", "setLocked", "lb", "lf", "lp")}{b("Open", "setOpen", "ob", "of", "op")}</div></div>'
cap = lambda t: f'<div style="padding:0 26px 8px;font-size:15px;font-weight:600;color:#615C56">{t}</div>'
xi = [24 + i * 258 for i in range(5)]; cw = 189.75; xp = [64.97 + i * (cw + 12) for i in range(5)]
page('Mock-HomeSwipe', 'Proposal · Swipeable Home, one row', 1470, head('Proposal · Swipeable Home · A, One Row', 'Mock only, not built. Same swipe as the puzzles inside a pack. The next pack peeks in at the edge. Swipe, drag or tap the arrow. My Puzzles stays in place.')
     + sw() + cap('iPad') + stage('ip', 1133, 744, 98, 454, 240, xi, 24, (12, 12), 1, 64, 30, 0) + '<div style="height:20px"></div>' + cap('iPhone')
     + stage('ph', 956, 440, 62, 278, cw, xp, 64.97, (40, 35), 1, 50, 22, 40), script=JS)
xg = [24 + i * 275.75 for i in range(4)] + [1133 + 24]
page('Mock-HomePages', 'Proposal · Swipeable Home, pages', 940, head('Proposal · Swipeable Home · B, Pages of Four', 'Mock only, not built. Cards keep today\'s width. A full page turns at once, with dots below. Page 2 stays mostly empty until there are 8 packs.')
     + sw() + cap('iPad') + stage('pg', 1133, 744, 98, 424, 257.75, xg, 24, (12, 12), 1, 64, 28, 0, True), script=JS)
def pic(n, W, H, r, c): return f'<div style="display:flex;flex-direction:column;gap:8px"><div style="font-size:15px;font-weight:600;color:#615C56">{c}</div><img alt="{c}" src="{uri(f"{SH}/{n}.png")}" style="width:{W}px;height:{H}px;border-radius:{r}px;display:block"></div>'
page('Mock-NewPack', 'Proposal · Placeholder 5th pack', 1280, head('Proposal · Placeholder 5th Pack', 'Stand-in for a small pack of 12 pictures. Name, color, face and pictures are placeholders. It uses the Crayon look until the pack gets its own theme.')
     + '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 21px;padding:0 26px">'
     + pic('k1', 530, 348, 12, 'Pack screen, iPad, light') + pic('kd', 530, 348, 12, 'Pack screen, iPad, dark') + pic('a2', 530, 348, 12, 'Home, locked, light') + pic('ad', 530, 348, 12, 'Home, open, dark')
     + pic('kp', 530, 244, 24, 'Pack screen, iPhone') + pic('pd', 530, 244, 24, 'Home, locked, iPhone, dark') + '</div>'
     + '<div style="padding:26px;font-size:16px;line-height:1.5;max-width:1040px"><b>Idea for opening it:</b> "Solve 87 more to open" counts Easy solves in the 4 core packs. At 96, every core puzzle is solved on Easy, so Hard is unlocked on all of them. The count is separate for Jigsaw and Sliders, like today.</div>')
