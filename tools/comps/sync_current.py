# Rolls the canvas index at a sync: the boards on Current go to the top of Archive, the new screenshots take their places, the iPhone row and the logo row follow.
# Usage: python3 -I sync_current.py CANVAS_JSON META_JSON OLD NEW "live 29-Dec-2026" DY   (DY = Archive offset of the old block, 7300 above the last one). Rewrites CANVAS_JSON.
import json, re, sys
C, M, OLD, NEW, LIVE, DY = sys.argv[1:7]; DY = int(DY)
c = json.load(open(C)); meta = json.load(open(M)); B = c['boards']
place = {p.replace(f'-v{OLD}', f'-v{NEW}'): dict(b) for p, b in B.items() if b.get('page') == 'current' and f'-v{OLD}' in p}
for p, b in B.items():
    if b.get('page') == 'current' and f'-v{OLD}' in p:
        b['page'] = 'archive'; b['y'] += DY
        if p.startswith('Status'): b['title'] = f'Status · Archive · v{OLD}'
x = 0; phone = ['iPhone-Start', 'iPhone-Home', 'iPhone-Pack-Farm', 'iPhone-Puzzle', 'iPhone-Slider', 'iPhone-Match', 'iPhone-Solved', 'iPhone-Solved-Superstar']
new = {}
for n in phone:
    for m in 'LD':
        if f'{n}-{m}' in meta:
            fn, t = meta[f'{n}-{m}']; new[fn] = {'x': x, 'y': 6912, 'w': 956, 'h': 440, 'title': t, 'page': 'current'}; x += 1036
for k, (fn, t) in meta.items():
    if fn in new: continue
    new[fn] = {**place[fn], 'title': t}
st = f'Status-Current-v{NEW}.dc.html'; new[st] = {'x': -1040, 'y': 0, 'w': 960, 'h': 1240, 'title': f'Status · Current · v{NEW}', 'page': 'current'}
missing = set(place) - set(new); assert not missing, missing
for p in ('Logo-Lockup.dc.html', 'Logo-Bird.dc.html', 'Logo-Peek.dc.html'):
    B[p]['y'] = 7472; B[p]['title'] = B[p]['title'].replace(f'v{OLD}', f'v{NEW}')
B.update(new); c['order'] += [p for p in new if p not in c['order']]
c['notes']['current-title']['text'] = f'Super Solver · Current · v{NEW} ({LIVE})'
c['notes']['archive-title'].update(text=f'Super Solver · Archive · v{OLD} and older', y=DY - 300)
B['Status-Archive.dc.html']['y'] = DY - 900
json.dump(c, open(C, 'w'), ensure_ascii=False, indent=1); print(len(new), len(B))
