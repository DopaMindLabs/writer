import json,re,os,shutil,html
from PIL import Image
S='/tmp/paper-app/';W=os.environ['WRITER']+'/docs/designs/';D=W+'paper-app/'
for d in('boards','images','previews'):os.makedirs(D+d,exist_ok=True)
C=json.load(open(S+'out/project/canvas.json'));B=C['boards'];O=C['order'];assert len(O)==len(B)==182
slug={}
for k in O:
    n=k[:-8];code,name=B[k]['title'].split(' · ',1)
    slug[n]=re.sub(r'[^a-z0-9]+','-',(code+' '+name).lower()).strip('-')
assert len(set(slug.values()))==182
FONT='<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;600&family=Geist:wght@400;500;600&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500&display=swap" rel="stylesheet">'
used=set()
for n,s in slug.items():
    t=open(f'{S}out/local/{n}.html').read()
    t=re.sub(r'<style>(@font-face\{[^}]*\})+</style>',lambda m:FONT,t,count=1);assert FONT in t
    t=re.sub(r'<script.*?</script>','',t,flags=re.S)
    t=re.sub(r'<title>.*?</title>',f'<title>{html.escape(B[n+".dc.html"]["title"])}</title>',t).replace('<html lang="en">','<html lang="en-GB">')
    used|=set(re.findall(r'file:///tmp/paper-app/art/([^")\' #]+)',t))
    t=t.replace('file:///tmp/paper-app/art/','../images/')
    t=re.sub(r'href="(\w+)\.dc\.html"',lambda m:f'href="./{slug[m[1]]}.html"',t)
    assert 'file://' not in t and '.dc.html' not in t and '/home/' not in t,n
    t='\n'.join(l.rstrip() for l in t.split('\n')).rstrip()+'\n'
    open(f'{D}boards/{s}.html','w').write(t)
    if os.path.exists(f'{S}out/b/{n}.png'):Image.open(f'{S}out/b/{n}.png').convert('RGB').quantize(256,dither=Image.Dither.NONE).save(f'{D}previews/{s}.png',optimize=True)
for u in used:shutil.copyfile(S+'art/'+u,D+'images/'+u)
css=re.search(r'<style>.*?</style>',open(W+'paper-pages/index.html').read(),re.S)[0]
ix=f'<!doctype html>\n<html lang="en-GB">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Paper app · design mockups</title>\n{FONT}\n{css}\n</head>\n<body>\n<h1>Paper app</h1>\n<p>Static design mockups, not app code. See README.md in this folder for the scope and the decisions.</p>\n'
rd=[]
for p in C['pages']:
    ks=[k for k in O if B[k]['page']==p['id']]
    rd.append(f"### {p['name']}\n\n| Board | Open | Picture | Size |\n|---|---|---|---|")
    for k in ks:
        b=B[k];s=slug[k[:-8]];t=html.escape(b['title'])
        ix+=f'<section>\n<h2><a href="./boards/{s}.html">{t}</a></h2>\n<iframe src="./boards/{s}.html" title="{t}" width="{b["w"]}" height="{b["h"]}" loading="lazy"></iframe>\n</section>\n'
        rd.append(f"| {b['title']} | [HTML](./boards/{s}.html) | [PNG](./previews/{s}.png) | {b['w']} × {b['h']} |")
    rd.append('')
open(D+'index.html','w').write(ix+'</body>\n</html>\n')
pv=lambda n,a:f'![{a}](./previews/{slug[n]}.png)'
open(D+'README.md','w').write(f'''# Paper app: design mockups

Static design mockups for Paper, a standalone drawing app that Writer can also use as a
plugin. They are designs only: nothing here is app code. The app is built in
[writer-paper](https://github.com/DopaMindLabs/writer-paper).

Open [`index.html`](./index.html) in a browser to see every board on one page, or open a
single file in [`boards/`](./boards/). The PNGs in [`previews/`](./previews/) show the same
boards on GitHub. Links between boards work. Drawing and paper switching work only in the
original design, not in these copies.

{pv('Main','Main drawing screen on desktop')}

{pv('Tablet','Drawing on a tablet')}

## Decisions

- One panel is open at a time, with at most two bars at the bottom of the screen.
- Size and opacity are one button beside Colour. It opens a menu with a real stroke and two flat sliders.
- The Minimal layout has four buttons and a page that fills the window. Hidden buttons sit at the top of the More menu.
- Every layout has the same three levels: buttons on screen, the panel a button opens, and the More menu. A layout only chooses
  which buttons are on screen and where a tool's menu opens. The rest wait at the top of More, as
  icons with names.
- The menu of a tool joins the tools as one box and opens towards the drawing. It has a soft shadow and no
  border. Settings of one choice, such as Round corners for Rectangle, open under its row. Bars and every other pop-up keep a thin grey border.
  Minimal shows only size and opacity for its pen.
- A tool picked from More joins the bar until another tool is chosen.
- Paper pages inside Writer can use the same Minimal layout. Page buttons wait in the page menu.
- Desktop and phone keep the tools at the bottom. Tablets keep them in one column on the left.
- A Drawing hand setting mirrors any layout for left-handed use.
- Every button, menu and bar can be moved, hidden or reordered, and layouts can be saved.
- Blank, dots, grid and ruled are a paper setting that can change at any time, not templates.
  Line spacing scales with zoom and canvas size. New canvases start blank.
- Search starts in the box on the left and shows its results in the gallery.
- Dragging a layer opens a gap where it will land. Move, in the layer menu, does the same without dragging.
- Save as element opens inside the Layers panel, not in a window. On phones Layers sits above the tools and the drawing stays in view.
- One click in the gallery opens details beside the list, the eye or Space opens quick view, and Open opens the canvas.
- Deleting moves canvases and elements to a bin. It clears after 30 days, and the number of days is a setting.
- Buttons follow the Lorem ipsum design system: one black button, an outline for an icon with words, an
  underline for words only. An icon on its own never has a box.
- Handwriting and freehand notes stay as drawn. There is no AI and no handwriting recognition.
- Traced pictures are left out of exports unless the person turns that off.
- The 3D stack is for a later version. Its boards are marked "(later)", and
  no other board offers it.
- Saving is silent: no "Saved" on any board. One notice covers failures and Undo.
- A window closes with its X and changes nothing. No Cancel, no Done.
- Settings is a full page on every device, as in Writer. On tablets and phones other large windows are pages too.
- Guides, Adjust, Layers, Tags and More open in one side column, so no panel covers the drawing.
- No words or letters in icons. Back, Full screen, row menus and failure notices use Writer's icons.
- Tidy shapes, which snaps a rough circle into a clean one, is kept and off by default.

## Boards

'''+'\n'.join(rd).rstrip()+'''

The sample drawings, the microscope picture and the sliced cell are invented, not real data.
''')
print(len(used),slug['Main'],slug['Tablet'])
