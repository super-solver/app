# Two hand-built boards for the design canvas: Pictures (every built-in puzzle picture, from css/art.css)
# (the Status sheets come from status.py). Usage: python3 extra.py SNAPDIR BLOBS.json VERSION
import json,sys,re
D,B,VER=sys.argv[1],json.load(open(sys.argv[2])),sys.argv[3]
src=open('/home/user/app/js/Main.js').read()
packs=re.findall(r"\{k:'(\w+)',name:'([^']+)',at:\d+,items:\[([^\]]+)\]",src)
art=dict(re.findall(r'\.art-([a-z]+-\d+)\{background-image:url\(\.\./art/([\w-]+\.jpg)\)',open('/home/user/app/css/art.css').read()))
def page(title,body,bg='#EDEAE5'):
  faces=''.join(f"@font-face{{font-family:'Jost';font-weight:{w};src:url({B[f'jost-{w}.woff2']}) format('woff2')}}\n" for w in (500,600,700))
  return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{title}</title><script src="./support.js"></script></head>
<body><x-dc><helmet><style>{faces}body{{margin:0;background:{bg}}}</style></helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":744}}}}'>
class Component extends DCLogic {{ renderVals() {{ return {{}}; }} }}
</script></body></html>
'''
rows=''
for k,name,items in packs:
  names=re.findall(r"'([^']+)'",items)
  cells=''.join(f'<div style="display:flex;flex-direction:column;gap:4px"><div style="width:140px;height:105px;border-radius:10px;background:url({B[art[k+"-"+str(i)]]}) center/cover;box-shadow:0 1px 0 rgba(40,30,20,0.06),0 4px 10px rgba(40,30,20,0.08)"></div><span style="font-size:14px;font-weight:600;color:#2D2A27">{n}</span></div>' for i,n in enumerate(names))
  rows+=f'<div style="display:flex;align-items:flex-start;gap:16px"><div style="width:120px;font-size:18px;font-weight:700;color:#2D2A27;padding-top:4px">{name}</div><div style="display:flex;gap:14px">{cells}</div></div>'
pics=page('Super Solver, puzzle pictures',f'<div style="width:1133px;height:744px;box-sizing:border-box;padding:28px 32px;font-family:Jost,system-ui,sans-serif;display:flex;flex-direction:column;gap:18px;background:#EDEAE5"><div><div style="font-size:30px;font-weight:700;color:#2D2A27">Puzzle pictures in the app ({VER})</div><div style="font-size:15px;color:#615C56">All 24 built-in pictures, made in Draw Things. Same files the app ships (art/).</div></div>{rows}</div>')
open(f'{D}/project/Pictures.dc.html','w').write(pics)
# The Status sheets (one per canvas page) are written by tools/comps/status.py.

print('ok')
