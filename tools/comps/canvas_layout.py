# Lays out the design canvas from one table: Explore (Latest top left, then one row per feature), Current, Archive, Pack Pictures (Ross 12-30).
# Moves, renames and labels boards. Never deletes or redraws one.
# Usage: python3 -I canvas_layout.py CANVAS_JSON TABLE_JSON PROJECT_DIR
#   TABLE_JSON = the shared project folder's canvas/canvas-table.json: page titles, the feature rows of Explore, board names, the Latest list. Edit that, not coordinates.
#   PROJECT_DIR = folder holding the .dc.html files named in "latest"; their copies Latest-1.dc.html, Latest-2.dc.html ... are written there. Publish them with the index.
# Rewrites CANVAS_JSON, prints what has no row yet and any overlap. A board missing from the table goes to the "Not Sorted Yet" row on Explore.
import json, re, sys, shutil, os
GX, GLINE, HEAD, GROW = 80, 160, 820, 700      # gap between boards, between lines of one row, heading to boards, row to next heading
COLW = 7200                                    # distance between the columns of rows on Explore (a row's "col": 1, 2 or 3)
SHELF = 8200                                   # width of one area on Archive
SHEET_X = -1160                                # status sheets hang left of the first column (960 wide)
MAXROW = 6
# Areas of the app, used for Current and for each version in Archive. L/D = light line above dark line, dark under its light twin.
AREAS = [('Home', ['Start', 'Home', 'Home-Sliders', 'Home-Table']),
 ('Packs', ['Pack-Farm', 'Pack-Dogs', 'Pack-Pets', 'Pack-Sea', 'Pack-Mine', 'Pack-Supernova']),
 ('Surprise Packs', ['Surprise-Offer', 'Surprise-Present', 'Surprise-Ready', 'Surprise-Offer-Classic', '|', 'Home-Extras', 'Home-Classic', 'Pack-Dinosaurs', 'Pack-LittleDragon', 'Pack-Farm-Classic']),
 ('Jigsaw', ['Puzzle', 'Solved', 'Confirm-StartOver', 'Puzzle-Superstar', 'Solved-Superstar']),
 ('Sliders', ['Pack-Farm-Sliders', 'Slider', 'Slider-Solved']),
 ('Match', ['Pack-Farm-Match', 'Match', 'Match-Play', 'Match-Finish', 'Match-Medium', 'Match-Big']),
 ('Settings', ['Gate', 'Pin', 'About', 'AddPuzzle', '|', 'Settings-Jigsaw', 'Settings-Sliders', 'Settings-Sound', 'Settings-Appearance', '|', 'Settings-Unlocks', 'Settings-Packs', 'Settings-Packs-Extras', 'Settings-MyPuzzles', 'Settings-GrownUpLock', 'Settings-Backup']),
 ('iPhone', ['iPhone-Start', 'iPhone-Home', 'iPhone-Pack-Farm', 'iPhone-Puzzle', 'iPhone-Slider', 'iPhone-Match', '|', 'iPhone-Solved', 'iPhone-Solved-Superstar', 'iPhone-Home-Extras', 'iPhone-Pack-LittleDragon'])]
E = '.dc.html'


def place(c, page, rows, y, used, x0=0):
    """rows = [(heading, [[file or None, ...], ...])]; returns the y below the last row."""
    B, N = c['boards'], c['notes']
    for head, lines in rows:
        lines = [l for l in lines if any(f in B for f in l if f)]
        if not lines: continue
        n = sum(k.startswith(f'row-{page}-') for k in N)
        top = y + HEAD
        for l in lines:
            x, h = x0, 0
            col = max(B[f]['w'] for f in l if f in B)
            for f in l:
                if f not in B:
                    if f is None: x += col + GX     # empty spot under a light board that has no dark twin
                    continue
                b = B[f]; assert f not in used, f; used.add(f)
                b.update(x=x, y=top, page=page); x += b['w'] + GX; h = max(h, b['h'])
            top += h + GLINE
        N[f'row-{page}-{n:02d}'] = heading(head, x0, y, page, 400)
        y = top - GLINE + GROW
    return y


def shelves(c, page, rows, y, used):
    """Three areas side by side, then the next three below (Archive, so a version fits on one screen)."""
    for i in range(0, len(rows), 3):
        y = max(place(c, page, [r], y, used, k * SHELF) for k, r in enumerate(rows[i:i + 3]))
    return y


def heading(text, x, y, page, px):
    return {'x': x, 'y': y, 'text': text, 'kind': 'title1', 'maxW': 8000, 'page': page, 'size': px}


def area_rows(c, page_files, ver):
    """Rows for one captured version: page_files = its files, named <Screen>-<Light|Dark>-v<ver>."""
    rows, seen = [], set()
    for name, screens in AREAS:
        lines, cur = [], []
        for s in screens + ['|']:
            if s != '|': cur.append(s); continue
            L = [f'{s}-Light-v{ver}{E}' for s in cur]; D = [f'{s}-Dark-v{ver}{E}' for s in cur]; cur = []
            L = [f for f in L if f in page_files]
            D = [f if f in page_files else None for f in (f.replace('-Light-', '-Dark-') for f in L)]
            while D and D[-1] is None: D.pop()
            lines += [L, D]; seen |= {f for f in L + D if f}
        if any(lines): rows.append((name, lines))     # an area this version didn't have yet leaves no gap in Archive
    left = sorted(f for f in page_files if f not in seen and f.endswith(f'-v{ver}{E}') and not f.startswith('Status'))
    if left: rows.append(('Other Screens', [left[i:i + MAXROW] for i in range(0, len(left), MAXROW)]))
    return rows


def main(C, T, P):
    c = json.load(open(C)); t = json.load(open(T)); B = c['boards']; used = set()
    c['pages'] = [{'id': p['id'], 'name': p['name']} for p in t['pages']]
    c['launch'] = {'view': 'canvas', 'page': 'explore'}
    c['notes'] = {k: n for k, n in c['notes'].items() if not k.startswith('row-') and not k.endswith('-title')}     # page titles are written again below
    for f, name in t['names'].items():
        if f + E in B: B[f + E]['title'] = name
    for p in t['pages']:
        c['notes'][f"{p['id']}-title"] = heading(p['title'], 0, -1700, p['id'], 640)
    # Latest: a copy of the newest board, always at 0,0 on Explore; one made with it goes to its right
    for f in [f for f in B if f.startswith('Latest-')]: del B[f]; c['order'] = [o for o in c['order'] if o != f]
    c['notes']['row-explore-latest'] = heading('Latest', 0, -HEAD, 'explore', 400)
    x = low = 0
    for i, f in enumerate(t['latest'], 1):
        s, n = f + E, f'Latest-{i}{E}'; b = dict(B[s])
        shutil.copy(os.path.join(P, s), os.path.join(P, n)); used.add(n)
        B[n] = {**b, 'x': x, 'y': 0, 'page': 'explore'}; c['order'].append(n); x += b['w'] + GX; low = max(low, b['h'])
    # Feature rows
    rows = {p: [(r['row'], [[f + E for f in l] for l in r['lines']]) for r in t['rows'][p]] for p in t['rows']}
    # Current: one version, by area
    cur = [f for f, b in B.items() if b.get('page') == 'current']; ver = t['current']
    ends = {'current': place(c, 'current', area_rows(c, set(cur), ver) + rows.pop('current', []), 0, used)}
    # Archive: one block per version, newest at the top
    y = 0
    for v in t['archive']:
        files = {f for f in B if f.endswith(f'-v{v}{E}') and B[f].get('page') == 'archive'}
        y0 = y; c['notes']['row-archive-v' + v.replace('.', '-')] = heading(f'Version {v}', 0, y, 'archive', 900)
        y = shelves(c, 'archive', area_rows(c, files, v), y + 1200, used) + 700
        s = f'Status-Current-v{v}{E}'
        if s in B: B[s].update(x=SHEET_X, y=y0 + 1200 + HEAD); used.add(s)
    for block in t['archiveOlder']:
        y0 = y; c['notes']['row-archive-' + block['id'].replace('.', '-')] = heading(block['title'], 0, y, 'archive', 900)
        y = shelves(c, 'archive', [(r['row'], [[f + E for f in l] for l in r['lines']]) for r in block['rows']], y + 1200, used) + 700
        if block.get('sheet'): B[block['sheet'] + E].update(x=SHEET_X, y=y0 + 1200 + HEAD); used.add(block['sheet'] + E)
    # Status sheets named in the table
    for f, (page, yy) in t['sheets'].items():
        if f + E in B: B[f + E].update(x=SHEET_X, y=yy, page=page); used.add(f + E)
    for col in sorted({r.get('col', 1) for r in t['rows']['explore']}):     # column 1 holds the rows with something open, under Latest
        r = [(r['row'], [[f + E for f in l] for l in r['lines']]) for r in t['rows']['explore'] if r.get('col', 1) == col]
        end = place(c, 'explore', r, low + GROW if col == 1 else -HEAD, used, (col - 1) * COLW)
        if col == 1: ends['explore'] = end
    ends['art'] = place(c, 'art', rows.get('art', []), 0, used)
    for f, row in t.get('sheetsBesideRow', {}).items():
        n = next(n for n in c['notes'].values() if n.get('page') == row[0] and n['text'] == row[1])
        B[f + E].update(x=n['x'] + SHEET_X, y=n['y'] + HEAD, page=row[0]); used.add(f + E)
    lost = sorted(set(B) - used)
    if lost: place(c, 'explore', [('Not Sorted Yet', [lost[i:i + MAXROW] for i in range(0, len(lost), MAXROW)])], ends['explore'], used); print('NOT SORTED:', *lost, sep='\n  ')
    c['order'] += [f for f in B if f not in c['order']]
    c['noteOrder'] = list(c['notes'])
    # Checks
    ids = {p['id'] for p in t['pages']}; astray = [k for d in (B, c['notes']) for k, v in d.items() if v.get('page') not in ids]
    assert not astray, f'on a page that does not exist: {astray}'
    box = [(f, b['page'], b['x'], b['y'], b['x'] + b['w'], b['y'] + b['h']) for f, b in B.items()] + [(k, n['page'], n['x'], n['y'], n['x'] + len(n['text']) * n['size'] * .56, n['y'] + n['size'] * 1.2) if isinstance(n.get('size'), int) and 'text' in n else (k, n.get('page'), n['x'], n['y'], n['x'] + n.get('w', 240), n['y'] + 100) for k, n in c['notes'].items()]
    bad = [(a[0], b[0]) for i, a in enumerate(box) for b in box[i + 1:] if a[1] == b[1] and a[2] < b[4] and b[2] < a[4] and a[3] < b[5] and b[3] < a[5]]
    print(len(B), 'boards,', len(c['notes']), 'headings, overlaps:', bad or 'none')
    json.dump(c, open(C, 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__': main(*sys.argv[1:4])
