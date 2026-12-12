#!/usr/bin/env python3
"""Turn the design-canvas Prototype (a .dc.html artboard) into the app's js/Main.js.

Usage (from the repo root):
  python3 -I tools/port_proto.py PROTOTYPE.dc.html

PROTOTYPE.dc.html is the output of tools/proto_jigsaw.py (pieces and art wired in).
Writes:
  js/Main.js         the screens: the Prototype's logic + its template as an htm template
  data/shapes.json   piece outlines for every puzzle (loaded once at launch)
  css/art.css        one class per puzzle that points at its board picture in art/
The canvas Prototype stays the design source: change it there, then run this again.
"""
import html as H
import json
import re
import sys

SRC = sys.argv[1]
src = open(SRC, encoding='utf-8').read()

# ---------- split the artboard ----------
h_end = src.index('</helmet>') + len('</helmet>')
s_start = src.index('<script type="text/x-dc"')
tpl = src[h_end:s_start].replace('</x-dc>', '')
script = src[src.index('>', s_start) + 1:src.rindex('</script>')]

# ---------- the artboard's styles -> css/screens.css (minus the per-puzzle art, which art.css writes) ----------
helmet = src[src.index('<helmet>'):h_end]
styles = '\n'.join(re.findall(r'<style>(.*?)</style>', helmet, re.S))
styles = re.sub(r'\.art-[\w-]+\{background-image:url\([^)]*\)\}', '', styles)
open('css/screens.css', 'w').write('/* Written by tools/port_proto.py from the design Prototype. */\n' + styles.strip() + '\n')

# ---------- template tweaks for the app ----------
# The DEV bar only shows with ?dev in the address.
dev = tpl.index('<div style="position: absolute; left: 50%; top: 4px;')
depth, i = 0, dev
for m in re.finditer(r'<(/?)div\b', tpl[dev:]):
    depth += -1 if m.group(1) else 1
    if depth == 0:
        i = dev + m.start()
        break
dev_end = tpl.index('>', i) + 1
tpl = tpl[:dev] + '<sc-if value="{{devOn}}">' + tpl[dev:dev_end] + '</sc-if>' + tpl[dev_end:]

# ---------- template -> htm ----------
VOID = {'img', 'input', 'br', 'hr', 'meta', 'link', 'area', 'source', 'col', 'wbr'}
TOK = re.compile(r'<!--.*?-->|<(/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=>/]+(?:\s*=\s*"[^"]*")?)*)\s*(/?)>', re.S)
ATTR = re.compile(r'([^\s=>/]+)(?:\s*=\s*"([^"]*)")?')
HOLE = re.compile(r'\{\{\s*([\w.$]+)\s*\}\}')
loops = []  # names bound by enclosing sc-for


def expr(path):
    head = path.split('.')[0]
    parts = path.split('.')
    if head in loops:
        return parts[0] + ''.join('?.' + p for p in parts[1:])
    return 'v.' + '?.'.join(parts)


def esc(text):
    return text.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')


def text_out(t):
    out, pos = [], 0
    for m in HOLE.finditer(t):
        out.append(esc(H.unescape(t[pos:m.start()])))
        out.append('${' + expr(m.group(1)) + '}')
        pos = m.end()
    out.append(esc(H.unescape(t[pos:])))
    return ''.join(out)


def attrs_out(a):
    res = []
    for m in ATTR.finditer(a):
        name, val = m.group(1), m.group(2)
        if name.startswith('hint-'):
            continue
        if val is None:
            res.append(name)
            continue
        whole = HOLE.fullmatch(val.strip())
        if whole:
            res.append('%s=${%s}' % (name, expr(whole.group(1))))
        else:
            res.append('%s="%s"' % (name, text_out(val).replace('"', '&quot;')))
    return (' ' + ' '.join(res)) if res else ''


def attr_val(a, key):
    m = re.search(r'\b' + key + r'="([^"]*)"', a)
    return m.group(1) if m else None


out, pos = [], 0
stack = []  # what each open sc-* tag closes with
for m in TOK.finditer(tpl):
    out.append(text_out(tpl[pos:m.start()]))
    pos = m.end()
    if m.group(0).startswith('<!--'):
        continue
    close, tag, a, selfc = m.group(1), m.group(2), m.group(3) or '', m.group(4)
    if tag == 'sc-for':
        if close:
            kind, name = stack.pop()
            loops.remove(name)
            out.append('`)}')
        else:
            lst = HOLE.fullmatch(attr_val(a, 'list').strip()).group(1)
            name = attr_val(a, 'as')
            out.append('${(%s || []).map((%s) => html`' % (expr(lst), name))
            loops.append(name)
            stack.append(('for', name))
        continue
    if tag == 'sc-if':
        if close:
            stack.pop()
            out.append('` : null}')
        else:
            cond = HOLE.fullmatch(attr_val(a, 'value').strip()).group(1)
            out.append('${%s ? html`' % expr(cond))
            stack.append(('if', None))
        continue
    if close:
        if tag.lower() in VOID:
            continue
        out.append('</%s>' % tag)
    else:
        if tag.lower() in VOID or selfc:
            out.append('<%s%s />' % (tag, attrs_out(a)))
        else:
            out.append('<%s%s>' % (tag, attrs_out(a)))
out.append(text_out(tpl[pos:]))
assert not stack and not loops, stack
body = ''.join(out).strip()

# ---------- logic ----------
# Piece outlines go to data/shapes.json; the module gets them at launch through setShapes().
m = re.search(r'const SHAPES=(\{.*?\});\n', script, re.S)
json.dump(json.loads(m.group(1)), open('data/shapes.json', 'w'), separators=(',', ':'))
script = script[:m.start()] + 'let SHAPES={};\nexport function setShapes(s){SHAPES=s;}\n' + script[m.end():]

# Board pictures: one class per puzzle, pointing at art/<name>.jpg.
names = {}
for line in open('tools/puzzles.txt'):
    p = line.split()
    if len(p) >= 2:
        names[p[0]] = p[1]
css = ''.join('.art-%s{background-image:url(../art/%s.jpg)}\n' % (k.replace(':', '-'), v) for k, v in names.items())
open('css/art.css', 'w').write('/* Written by tools/port_proto.py. */\n' + css)

# My Puzzles starts empty (the Prototype shows sample tiles).
script = re.sub(r"mine:\[\{name:\"Grandma's garden\".*?\}\]", "mine:[]", script, count=1, flags=re.S)
assert 'mine:[]' in script

# Theme layers: the screens ask theme.js for their colors (base light/dark, then Super Solver, then the pack's own).
script = script.replace("const tv=dk?TV.dark:TV.light;", "const tv=themeFor(TV,dk,(sc==='pack'||sc==='puzzle'||sc==='finish')?st.pack:null);")
assert 'themeFor(TV' in script
script = script.replace("const v={rootRef:this.rootRef,", "const v={devOn:DEV,rootRef:this.rootRef,", 1)
assert 'devOn:DEV' in script

head = '''// Written by tools/port_proto.py from the design canvas Prototype. Change the Prototype, then run it again.
import { html, DCLogic } from './dc.js';
import { themeFor } from './theme.js';
const DEV = /[?&]dev\\b/.test(location.search);
'''

# "In progress" chip on pack cards (Ross 12-12): the picked level has some pieces placed but not all.
# It takes the Solved chip's place while showing.
def must_replace(text, old, new):
    assert text.count(old) == 1, 'patch target not found once: ' + old[:60]
    return text.replace(old, new)
script = must_replace(script, "solvedPlain:this.done(id,'easy')&&!this.done(id,'star'),",
    "solvedPlain:this.done(id,'easy')&&!this.done(id,'star'),inProg:(()=>{const n=Object.keys(st.placed[id+'|'+sel]||{}).length;return n>0&&n<shp(id,sel).length;})(),")
CHIP = ('<span style="position: absolute; left: 10px; top: 10px; height: 32px; padding: 0 12px 0 8px; border-radius: 16px; '
        'background: #FFFFFF; color: #2F4A6B; box-shadow: 0 2px 6px rgba(40,25,10,0.18); display: flex; align-items: center; gap: 6px; '
        'font-size: 14px; font-weight: 700"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">'
        '<circle cx="12" cy="12" r="10" style="fill: #3F6FB3"></circle><circle cx="12" cy="7.3" r="1.6" style="fill: #FFFFFF"></circle>'
        '<path d="M12 11v6.2" style="fill: none; stroke: #FFFFFF; stroke-width: 2.8px; stroke-linecap: round"></path></svg>In progress</span>')
body = must_replace(body, "${c?.ph}${c?.solvedPlain ? html`", "${c?.ph}${c?.inProg ? html`" + CHIP + "` : null}${c?.solvedPlain && !c?.inProg ? html`")

tail = '''
// Saved on this iPad between launches.
Component.persistKey = 'app';
Component.persist = %s;
Component.tpl = (v) => html`%s`;
export default Component;
''' % (json.dumps(['mode', 'prog', 'sel', 'placed', 'rot', 'extra', 'allUnlocked', 'snap', 'hold', 'guideDef', 'outlineDef',
                   'hardFade', 'musicDef', 'sfx', 'track', 'vol', 'backup', 'pack']), body)
open('js/Main.js', 'w').write(head + script + tail)
print('Main.js', len(head + script + tail), 'shapes', len(open('data/shapes.json').read()))
