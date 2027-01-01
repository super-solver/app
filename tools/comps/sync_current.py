# Rolls the canvas index at a sync: the boards on Current move to Archive as one version, the new screenshots become Current. canvas_layout.py then places everything, so no coordinates here.
# Usage: python3 -I sync_current.py CANVAS_JSON META_JSON TABLE_JSON OLD NEW   (META_JSON from current_boards.py, TABLE_JSON = the shared project folder's canvas/canvas-table.json)
# Rewrites CANVAS_JSON and TABLE_JSON. Next: write Status-Current-v<NEW>.dc.html, then run canvas_layout.py.
import json, sys
C, M, T, OLD, NEW = sys.argv[1:6]
c = json.load(open(C)); meta = json.load(open(M)); t = json.load(open(T)); B = c['boards']
assert t['current'] == OLD, f"the table says Current is {t['current']}"
gone = {p.replace(f'-v{OLD}', f'-v{NEW}') for p, b in B.items() if b.get('page') == 'current' and f'-v{OLD}.' in p and not p.startswith('Status')}
new = {}
for k, (fn, title) in meta.items():
    w, h = (956, 440) if k.startswith('iPhone') else (1133, 744)
    new[fn] = {'x': 0, 'y': 0, 'w': w, 'h': h, 'title': title, 'page': 'current'}
missing = gone - set(new)
if missing: print('NO NEW SCREENSHOT (fine only if the screen is gone from the app):', *sorted(missing), sep='\n  ')
for p, b in B.items():
    if b.get('page') == 'current' and f'-v{OLD}.' in p: b['page'] = 'archive'
st = f'Status-Current-v{NEW}'
new[st + '.dc.html'] = {**B[f'Status-Current-v{OLD}.dc.html'], 'title': f'Note · Current · v{NEW}', 'page': 'current'}
B[f'Status-Current-v{OLD}.dc.html']['title'] = f'Note · Archive · v{OLD}'
B.update(new); c['order'] += [p for p in new if p not in c['order']]
t['sheets'][st] = t['sheets'].pop(f'Status-Current-v{OLD}')
t['names'].pop(f'Status-Current-v{OLD}', None)
t['archive'].insert(0, OLD); t['current'] = NEW
next(p for p in t['pages'] if p['id'] == 'current')['title'] = f'Current: Version {NEW}'
for f in ('Logo-Lockup', 'Logo-Bird', 'Logo-Peek'):
    if f in t['names']: t['names'][f] = t['names'][f].replace(f'v{OLD}', f'v{NEW}')
json.dump(c, open(C, 'w'), ensure_ascii=False, indent=1); json.dump(t, open(T, 'w'), ensure_ascii=False, indent=1); print(len(new), len(B))
