# Turn capture.js snapshots into Design canvas artboards (project/<Name>.dc.html). Usage: python3 build.py SNAPDIR BLOBS.json
import json,sys,re,html
D=sys.argv[1];B=json.load(open(sys.argv[2]));snap=json.load(open(D+'/snap.json'))
css=open('/home/user/app/css/screens.css').read()
# Skin rules (.sk/.hdr) from css/app.css, so skinned boards keep their top-bar colours, pills and scenery layer.
css+='\n'+'\n'.join(l for l in open('/home/user/app/css/app.css').read().splitlines() if l.startswith(('.sk','.hdr')))+'\n.sk > .deco{clip-path:inset(744px 1133px)}'
# Graykit 0.1.2 About parts (.gk-scrim/.gk-about/.gk-close); the canvas can't blur behind a board, so the scrim's backdrop blur is dropped (the screen under it is blurred instead, below).
css+='\n'+'\n'.join(l for l in open('/home/user/app/graykit/graykit-components.css').read().splitlines() if l.startswith(('.gk-scrim','.gk-about','.gk-close')))+'\n.gk-scrim{-webkit-backdrop-filter:none !important;backdrop-filter:none !important}'
# Graykit 0.1.1 tokens (radius steps, base colors) as plain :root vars; fonts come from blobs below.
_gk=re.sub(r'@font-face\{[^}]*\}\n?','',open('/home/user/app/graykit/graykit.css').read())
_blk=lambda sel:re.search(re.escape(sel)+r'\s*\{([^}]*)\}',_gk).group(1)
GK_LIGHT=':root{'+_blk(':root, [data-theme="light"]')+re.findall(r'\n:root \{([^}]*)\}',_gk)[0]+'}\n'
GK_DARK=':root{'+_blk('[data-theme="dark"]')+'}\n'
faces=''.join(f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url({B[f'{fam.lower()}-{w}.woff2']}) format('woff2')}}\n" for fam,ws in [('Jost',[500,600,700]),('Fredoka',[500,600,700]),('Nunito',[500,600,700,800])] for w in ws)
# art-<pack>-<i> class -> picture file, read from the app's own css/art.css
ART={c:f[:-4] for c,f in re.findall(r'\.(art-[a-z]+-\d+)\{background-image:url\(\.\./art/([\w-]+\.jpg)\)',open('/home/user/app/css/art.css').read())}
TITLES={'Start':'Super Solver, tap to play','Main':'Super Solver, home','MainDark':'Super Solver, home (dark)','Pack':'Super Solver, pack ribbon','PackPets':'Super Solver, Domestic Pets ribbon','PackSea':'Super Solver, Sea Creatures ribbon','PackDogs':'Super Solver, Dogs ribbon','Sliders':'Super Solver, sliders ribbon','Gate':'Super Solver, Grown-Ups Only gate','SliderPlay':'Super Solver, slider board','SliderPlayDark':'Super Solver, slider board (dark)','Unlocks':'Super Solver, Unlocks: reset a pack','Puzzle':'Super Solver, puzzle','PuzzleDark':'Super Solver, puzzle (dark)','Finish':'Super Solver, solved','Superstar':'Super Solver, Superstar solved','MyPuzzles':'Super Solver, My Puzzles: add a puzzle','Pin':'Super Solver, grown-up PIN','Settings':'Super Solver, settings','About':'Super Solver, About (hold the title)'}
for name,s in snap.items():
  rules=[]
  for i in s['imgs']:
    if i.startswith('url:art/'):
      f=i[8:];cn=re.sub(r'[^A-Za-z0-9]+','-',f);rules.append('.img-'+cn+'{background-image:url('+B[f]+') !important}')
  root='\n'.join(rules)+'\n' if rules else ''
  def fix(m):
    tag=m.group(0);u=re.search(r'var\(--img-art-([\w-]+)\)',tag).group(1)
    tag=re.sub(r'var\(--img-art-[\w-]+\) ?','',tag)
    if ' class="' in tag: tag=tag.replace(' class="',' class="img-'+u+' ',1)
    else: tag=tag.replace(' style="',' class="img-'+u+'" style="',1)
    return tag
  s['html']=re.sub(r'<[a-z]+[^>]*var\(--img-art-[^>]*>',fix,s['html'])
  arts=''.join(f".{c}{{background-image:url({B[ART[c]+'.jpg']})}}\n" for c in s['imgs'] if c in ART)
  if 'backdrop-filter' in s['html'] or 'gk-scrim' in s['html']:
    # backdrop-filter blurs the canvas behind the board; blur the screen under the overlay instead
    s['html']=re.sub(r'(-webkit-)?backdrop-filter: blur\(\d+px\);','',s['html'])
    s['html']=re.sub(r'<div class="pk-fade( kid)?" style="',lambda m:'<div class="pk-fade'+(m.group(1) or '')+'" data-under="1" style="filter: blur(3px); ',s['html'],count=1) if 'data-under' not in s['html'] else s['html']
  bg='#1F2A42' if s['theme']=='dark' else '#EDEAE5'
  doc=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{TITLES[name]}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<style>
{faces}body{{margin:0;background:{bg}}}
button{{font-family:inherit;border:0;padding:0;margin:0;cursor:pointer;color:inherit;background:none}}
input{{font-family:inherit}}
{GK_LIGHT}{GK_DARK if s['theme']=='dark' else ''}{root}{arts}{css}
</style>
</helmet>
{s['html']}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1133,"height":744}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
  open(f'{D}/project/{name}.dc.html','w').write(doc);print(name,len(doc))
