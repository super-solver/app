# Reads the gold face boxes and the dashed slider squares (pack_squares.json: 0 = left edge, .5 = centre, 1 = right edge) Ross drags on the canvas "Pack pictures" boards back into pack_faces.json.
# Usage: python3 -I pack_faces_read.py BOARD.html [BOARD.html ...]  (boards saved from the canvas with read_file)
import sys, re, json, os
J = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pack_faces.json')
TW, TH = 252, 189
faces = json.load(open(J)) if os.path.exists(J) else {}
JS = J.replace('pack_faces', 'pack_squares')
squares = json.load(open(JS)) if os.path.exists(JS) else {}
for f in sys.argv[1:]:
    s = re.sub(r'data:image/jpeg;base64,[A-Za-z0-9+/=]+', 'IMG', open(f).read())
    k = re.search(r'data-pack="(\w+)"', s); k = k.group(1) if k else {'Farm': 'farm', 'Dogs': 'dogs', 'Domestic': 'pets', 'Sea': 'sea'}[re.search(r'<title>(\w+)', s).group(1)]
    for c in s.split('display:flex;flex-direction:column;gap:5px')[1:]:
        n = re.search(r'<span style="color:#8B867F">\d+</span>([^<]+)', c)
        b = re.findall(r'left: ?([\d.]+)px; ?top: ?([\d.]+)px; ?width: ?([\d.]+)px[^"]*#F2B01E', c)
        q = re.findall(r'left: ?([\d.]+)px; ?top: ?[\d.]+(?:px)?; ?width: ?189px[^"]*dashed rgba\(255, ?255, ?255', c)
        if n and q: squares.setdefault(k, {})[n.group(1)] = round(float(q[-1]) / (TW - TH), 3)
        if n and b:
            l, t, w = map(float, b[-1])
            faces.setdefault(k, {})[n.group(1)] = [round((l + w / 2) / TW, 3), round((t + w / 2) / TH, 3), round(w / TW, 3)]
json.dump(faces, open(J, 'w'), indent=1)
json.dump(squares, open(JS, 'w'), indent=1)
print({k: len(v) for k, v in faces.items()})
