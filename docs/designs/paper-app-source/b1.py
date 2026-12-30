from core import *
PAPERS=['Blank','Dots','Grid','Ruled']
def pcss(k,s=26,c='#b4bcc6'):
    """background for one kind of paper, s = spacing in px"""
    return {'Blank':'','Dots':f'background-image:radial-gradient(circle at {s/2}px {s/2}px,{c} {max(.9,s*.055):.2f}px,transparent {max(1.3,s*.055+.5):.2f}px);background-size:{s}px {s}px','Grid':f'background-image:linear-gradient({c}88 1px,transparent 1px),linear-gradient(90deg,{c}88 1px,transparent 1px);background-size:{s}px {s}px;background-position:-1px -1px','Ruled':f'background-image:linear-gradient({c} 1px,transparent 1px);background-size:100% {s}px;background-position:0 {s-1}px'}[k]
PKCSS='.pk{display:block;text-align:left}.pk .th{display:block;outline:1px solid var(--rule);background-color:#fff;margin-bottom:6px}.pk.on .th{outline:1px solid var(--ink)}.pk.on .cap{color:var(--ink);font-weight:500}'
PK0=dict(p0='pk',p1='pk on',p2='pk',p3='pk',s0='none',s1='block',s2='none',s3='none',dl='block',dm='1')
def pk(w,h,s,gap=8,live=True,on=1,fs=''):
    """four little sheets to pick from"""
    return f'<div role="group" aria-label="Paper" style="display:flex;gap:{gap}px">'+''.join(f'<button class="{f"{{{{ p{i} }}}}" if live else ("pk on" if i==on else "pk")}"{f""" onClick="{{{{ pick{i} }}}}" """ if live else ""} style="width:{w}px"><span class="th" style="height:{h}px;{pcss(n,s)}"></span><span class="cap" style="display:block;{fs}">{n}</span></button>' for i,n in enumerate(PAPERS))+'</div>'
PKJS="for (let i = 0; i < 4; i++) { v['p' + i] = i === s.p ? 'pk on' : 'pk'; v['s' + i] = i === s.p ? 'block' : 'none'; v['pick' + i] = () => this.setState({ p: i }); } v.dl = s.p ? 'block' : 'none'; v.dm = s.p ? '1' : '.35';"
PSET="state = { p: %d };\n  renderVals() { const s = this.state, v = {}; "+PKJS+" return v; }"
psheets=lambda s=26:''.join(f'<div style="position:absolute;inset:0;display:{{{{ s{i} }}}};{pcss(n,s)}"></div>' for i,n in enumerate(PAPERS))
desk=lambda inner,h=836:f'<main style="position:relative;height:{h}px;background:var(--desk);overflow:hidden">{inner}</main>'
board('Main','A · Drawing',1440,880,top()+desk(sheet(200,28,1040,alt='Ink and watercolour drawing of a nerve cell with handwritten labels')+toolbar()+zoom('100%')),inter=True)
tiles=[('neuron','Pyramidal cell','Today · 3000 × 2000'),('micro','Cortex slide','Yesterday · 3120 × 2100'),('street','Corner building','Yesterday · A4 landscape'),('jelly','Jellyfish','18 Dec · 3000 × 2000'),('mandala','Twelve-fold study','16 Dec · 2048 × 2048'),('bird','Bird in flight','14 Dec · 24 frames'),('stack-cut','Cell in slices','12 Dec · 2400 × 1800'),('hills','Hills at dusk','11 Dec · 3840 × 2160'),('fern','Fern, field sketch','9 Dec · A5'),('mug','Mug, scanned','2 Dec · 2480 × 3508')]
def tile(a,t,c,href='Main.dc.html'):
    if a=='bird':href='Flipbook.dc.html'
    if a=='micro' and href=='Main.dc.html':href='Annotate.dc.html'
    b=f'<span style="position:absolute;right:8px;bottom:8px;width:24px;height:24px;background:#fff;color:#111;display:flex;align-items:center;justify-content:center">{ic("film",14)}</span>' if a=='bird' else ''
    return f'<a href="{href}" style="display:block"><span style="display:block;position:relative;height:188px;border:1px solid var(--rule);background:#fff;overflow:hidden">{img(a,"width:100%;height:100%;object-fit:cover")}{b}</span><span class="ttl" style="display:block;font-size:16px;margin-top:10px">{t}</span><span class="cap" style="display:block;margin-top:2px">{c}</span></a>'
HR_={'Elements':'ElementsLibrary.dc.html','All canvases':'Gallery.dc.html','field work':'GalleryTag.dc.html','Bin':'Bin.dc.html'}
def nav(items,on):
    return ''.join(f'<a href="{HR_.get(n,"#")}" class="r t" style="gap:10px;padding:6px 20px;{SELG if n==on else ""}">{ic(i,14)}<span style="flex:1">{n}</span><span class="cap">{k}</span></a>' for i,n,k in items)
TAGS=[('anatomy',2),('field work',3),('thesis',2),('to finish',3)]
KBD='<span class="cap">⌘K</span>'
sbox=f'<div style="padding:0 20px 8px"><a href="SearchOpen.dc.html" class="r t" style="height:32px;box-sizing:border-box;gap:8px;padding:0;border-bottom:1px solid var(--rule);color:var(--ink-3)">{ic("search",14)}<span style="flex:1">Search</span>{KBD}</a></div>'
side=lambda on='All canvases',n=10,b=5:f'''<nav aria-label="Albums and tags" class="c" style="width:224px;flex-shrink:0;border-right:1px solid var(--rule);background:var(--paper-2);box-sizing:border-box">
<div class="ttl" style="font-size:24px;padding:20px 20px 18px">Paper</div>
{sbox}
<div style="padding:0 20px 20px"><a class="pri" href="NewCanvas.dc.html" style="width:100%">{ic("plus",14)}New canvas</a></div>
{nav([("image","All canvases",n),("blocks","Elements",18),("trash-2","Bin",b)],on)}
<div class="cap r" style="padding:20px 12px 6px 20px;justify-content:space-between">Albums{g("folder-plus","New album")}</div>
{nav([("folder","Thesis figures",3),("folder","Field sketches",3),("folder","Flipbooks",1)],on)}
<div class="cap r" style="padding:20px 12px 6px 20px;justify-content:space-between">Tags{g("plus","New tag")}</div>
{nav([("tag",t,k) for t,k in TAGS],on)}
<span style="flex:1"></span>
<div style="padding:12px">{g("settings","Settings",False,"PaperPref.dc.html")}</div></nav>'''
GAL=f'<div style="display:flex;height:100%">{side()}<main style="flex:1;padding:20px 40px;min-width:0"><div class="r" style="height:32px;margin-bottom:24px"><h1 class="ttl" style="font-size:24px">All canvases</h1><span style="flex:1"></span><span class="r" style="margin-right:-6px">{g("list","Show as a list",False,"GalleryList.dc.html")}{g("arrow-up-down","Sort")}{g("import","Import")}{g("circle-check","Select several",False,"GallerySelect.dc.html")}</span></div><div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px 24px">{"".join(tile(*t) for t in tiles)}</div></main></div>'
board('Gallery','B · Gallery',1440,880,GAL,inter=True)

def dk(p,w=288,st=''):
    a='class="pop" style="position:absolute;right:12px;top:8px;width:248px';assert p.count(a)==1
    return p.replace(a,f'style="background:var(--paper);border-left:1px solid var(--rule);box-sizing:border-box;flex-shrink:0;overflow:hidden;{st}width:{w}px')
dkpg=lambda main,p,h=836,lg=False,w=288:f'<div{" class=lg" if lg else ""} style="display:flex;height:{h}px"><main style="position:relative;flex:1;background:var(--desk);overflow:hidden">{main}</main>{dk(p,w)}</div>'
