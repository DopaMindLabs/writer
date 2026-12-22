import re,json,os,glob
ROOT='/tmp/paper-app/out/project';LOC='/tmp/paper-app/out/local'
for d in(ROOT,LOC):os.makedirs(d,exist_ok=True)
IDS=dict(l.split() for l in open('/tmp/paper-app/gen/ids.txt'))
LU='/tmp/paper-app/npm/x_lucide-static-1.94.0/package/icons/'
CSS='''body{margin:0}
.tk{--paper:#fff;--paper-2:#fafafa;--ink:#111;--ink-2:#404040;--ink-3:#737373;--rule:#e5e5e5;--rule-s:#f0f0f0;--desk:#f4f4f4;--success:#1b9a52;--success-deep:#17695a;font-family:'Geist',system-ui,sans-serif;color:var(--ink);position:relative;overflow:hidden;background:var(--paper);box-sizing:border-box}
.tk.dark{--paper:#111;--paper-2:#1a1a1a;--ink:#f5f5f5;--ink-2:#c8c8c8;--ink-3:#9a9a9a;--rule:#2c2c2c;--rule-s:#1f1f1f;--desk:#0a0a0a}
:where(.tk) :where(button,input,select){font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;border-radius:0}
:where(.tk) :where(a){color:inherit;text-decoration:none}
a:hover{color:var(--ink)}
.g{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;color:var(--ink-3);flex-shrink:0}
.g svg{width:16px;height:16px}.lg .g{width:44px;height:44px}.lg .g svg{width:20px;height:20px}
.g.on,.tk a.g.on{background:var(--ink);color:var(--paper)}
.vr{width:1px;height:16px;background:var(--rule);margin:0 6px;flex-shrink:0}
.bar{position:absolute;display:flex;align-items:center;gap:2px;padding:4px;background:var(--paper);border:1px solid var(--rule)}
.pop{background:var(--paper);border:1px solid var(--rule);box-shadow:0 8px 28px rgb(17 17 17/.09),0 1px 3px rgb(17 17 17/.05);box-sizing:border-box}
.cap{font-size:12px;line-height:16px;color:var(--ink-3)}
.t{font-size:13px;line-height:18px;color:var(--ink-2)}.t.b{font-weight:500;color:var(--ink)}
.ttl{font-family:'Source Serif 4',serif;font-weight:400;letter-spacing:-.2px;margin:0}
.chip{padding:5px 12px;font-size:12px;line-height:16px;border:1px solid var(--rule)!important;white-space:nowrap}
.chip.on{border-color:var(--ink)!important;background:var(--ink)!important;color:var(--paper)!important}
.pri,.sec{height:32px;padding:0 16px!important;font-size:13px!important;font-weight:500;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--ink)!important;box-sizing:border-box}
.pri,.tk a.pri{background:var(--ink)!important;color:var(--paper)!important}.sec{border-color:var(--rule)!important}
.hand{font-family:'Caveat',cursive;position:absolute;white-space:nowrap;line-height:1}
.lg a.ttl{padding:10px 0}.lg [aria-haspopup=listbox]{height:44px!important}
.r{display:flex;align-items:center}.c{display:flex;flex-direction:column}'''
FONT='https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500&family=Geist:wght@400;500;600&family=Caveat:wght@400;600&display=swap'
def ic(n,s=None):
    st=f' width="{s}" height="{s}"' if s else ''
    return f'<svg{st} aria-hidden="true"><use href="#i-{n}"></use></svg>'
def sym(n):
    solid=n=='star-on'
    if solid:n='star'
    b=re.search(r'<svg[^>]*>(.*)</svg>',open(LU+n+'.svg').read(),re.S).group(1)
    b=re.sub(r'\s+',' ',b).strip(); b=re.sub(r'<(\w+)([^>]*?)\s*/>',r'<\1\2></\1>',b)
    if n=='pen-tool': b=f'<g transform="matrix(1 0 0 -1 0 24)">{b}</g>'
    if solid:b=b.replace('<path','<path fill="currentColor"')
    return f'<symbol id="i-{n}{"-on" if solid else ""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">{b}</symbol>'
def g(n,label,on=False,href=None,extra=''):
    c='g on' if on else 'g'
    if href:return f'<a class="{c}" href="{href}" aria-label="{label}" title="{label}"{extra}>{ic(n)}</a>'
    p=' aria-pressed="true"' if on else ''
    return f'<button class="{c}" aria-label="{label}" title="{label}"{p}{extra}>{ic(n)}</button>'
def star(n,on=False):return f'<button class="g" aria-label="{"Remove "+n+" from favourites" if on else "Add "+n+" to favourites"}" title="{"Remove from favourites" if on else "Add to favourites"}" aria-pressed="{"true" if on else "false"}"{" style=color:var(--ink)" if on else ""}>{ic("star-on" if on else "star")}</button>'
VR='<span aria-hidden="true" class="vr"></span>'
def img(n,style='',alt=''): return f'<img src="@@{n}@@" alt="{alt}" style="display:block;{style}">'
def chips(label,opts,on=0,st=''):
    return f'<div role="group" aria-label="{label}" style="display:flex;gap:6px;flex-wrap:wrap;{st}">'+''.join(f'<button class="chip{" on" if i==on else ""}" aria-pressed="{"true" if i==on else "false"}">{o}</button>' for i,o in enumerate(opts))+'</div>'
_n=[0]
def taper(label,val,pct,w=264,show=True,kind='taper',fill='var(--ink)'):
    """thin-to-thick control SP approved; kind=line for neutral values"""
    x=w*pct/100
    if kind=='taper':
        h=lambda q:1+8*q/w
        s=f'<path d="M0 {12-h(0)}L{w} {12-h(w)}V{12+h(w)}L0 {12+h(0)}Z" fill="var(--rule)"></path><path d="M0 {12-h(0)}L{x:.0f} {12-h(x):.1f}V{12+h(x):.1f}L0 {12+h(0)}Z" fill="{fill}"></path>'
    elif kind=='mid':
        a,b=sorted((w/2,x));s=f'<rect x="0" y="11.5" width="{w}" height="1" fill="var(--ink-3)"></rect><rect x="{w/2-.5}" y="7" width="1" height="10" fill="var(--ink-3)"></rect><rect x="{a:.0f}" y="10.5" width="{b-a:.0f}" height="3" fill="{fill}"></rect>'
    else:
        s=f'<rect x="0" y="11.5" width="{w}" height="1" fill="var(--ink-3)"></rect><rect x="0" y="10.5" width="{x:.0f}" height="3" fill="{fill}"></rect>'
    hx=min(max(x-5,0),w-10)
    t=f'<div class="r" style="justify-content:space-between;margin-bottom:4px"><span class="cap" style="color:var(--ink-2)">{label}</span><span class="cap">{val}</span></div>' if show else ''
    return f'<div style="width:{w}px">{t}<div role="slider" tabindex="0" aria-label="{label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{pct}" aria-valuetext="{val}"><svg width="{w}" height="24" aria-hidden="true" style="display:block">{s}<rect x="{hx:.0f}.5" y="2.5" width="9" height="19" fill="var(--paper)" stroke="var(--ink)"></rect></svg></div></div>'
def sw(label,on,st=''):
    k='left:13px;background:var(--paper)' if on else 'left:1px;background:var(--paper);box-shadow:0 0 0 1px var(--ink-3)'
    return f'<div class="r" style="justify-content:space-between;gap:12px;min-height:32px;{st}"><span class="t">{label}</span><button role="switch" aria-checked="{"true" if on else "false"}" aria-label="{label}" style="position:relative;width:28px;height:16px;border-radius:99px;border:1px solid var(--{"ink" if on else "ink-3"});background:var(--{"ink" if on else "paper"});flex-shrink:0"><span style="position:absolute;top:1px;width:12px;height:12px;border-radius:99px;{k}"></span></button></div>'
def swatch(c,s=24,on=False,label=''):
    b='box-shadow:0 0 0 2px var(--paper),0 0 0 3px var(--ink)' if on else ''
    return f'<button aria-label="{label or c}" aria-pressed="{"true" if on else "false"}" style="width:{s}px;height:{s}px;background:{c};border:1px solid rgb(0 0 0/.12);flex-shrink:0;box-sizing:border-box;{b}"></button>'
def field(label,val,w='100%',unit=''):
    i='f'+str(abs(hash(label+val))%99999)
    return f'<div style="width:{w}"><label for="{i}" class="cap" style="display:block;margin-bottom:2px">{label}</label><div class="r" style="border-bottom:1px solid var(--rule);height:28px"><input id="{i}" value="{val}" style="width:100%;font-size:14px;min-width:0"><span class="cap">{unit}</span></div></div>'
def select(label,val,w='100%',line=True):
    return f'<button aria-haspopup="listbox" aria-label="{label}: {val}" class="r" style="width:{w};height:28px;{"border-bottom:1px solid var(--rule);" if line else ""}justify-content:space-between;font-size:13px">{val}{ic("chevron-down",14)}</button>'
TOOLS=[('brush','Brush','Brushes.dc.html'),('eraser','Eraser',None),('lasso','Select','Selection.dc.html'),('shapes','Shapes','ToolOptions.dc.html'),('paint-bucket','Fill','ToolOptions.dc.html'),('type','Text','ToolOptions.dc.html')]
def toolbar(active='Brush',colour='#a85c44',lg=False,style='left:50%;transform:translateX(-50%);bottom:16px',tools=None):
    s=f'<div role="toolbar" aria-label="Drawing tools" class="bar{" lg" if lg else ""}" style="{style}">'
    s+=''.join(g(i,l,l==active,h) for i,l,h in(tools or TOOLS))+VR
    z=22 if lg else 16
    s+=f'<a class="g{" on" if active=="Colour" else ""}" href="Colour.dc.html" aria-label="Colour" title="Colour"><span style="width:{z}px;height:{z}px;background:{colour};border:1px solid rgb(0 0 0/.15);box-sizing:border-box"></span></a>'+VR+g('undo-2','Undo')+g('redo-2','Redo')+'</div>'
    return s
def zoom(p='85%',style='right:16px;bottom:16px'):
    return f'<div role="group" aria-label="Zoom" class="bar" style="{style}">{g("minus","Zoom out")}<button class="cap" aria-label="{p}, back to 100%" style="width:38px;height:28px;text-align:center">{p}</button>{g("plus","Zoom in")}{VR}{g("scan","Fit canvas")}</div>'
def vside(size=46,op=80,h=56,top='50%',lg=False):
    """compact size + opacity: a dot above each shows the current value"""
    W=20 if lg else 16;c=W/2
    def one(l,p,kind):
        y=h*(1-p/100)
        if kind:
            w=lambda q:.5+3.5*q/h
            dot=f'<circle cx="{c}" cy="7" r="{1+3.5*p/100:.1f}" fill="var(--ink)"></circle>'
            bar=f'<path d="M{c-w(h)} 0H{c+w(h)}L{c+w(0)} {h}H{c-w(0)}Z" fill="var(--rule)"></path><path d="M{c-w(h-y):.1f} {y:.0f}H{c+w(h-y):.1f}L{c+w(0)} {h}H{c-w(0)}Z" fill="var(--ink)"></path>'
        else:
            ck=''.join(f'<rect x="{c-3+3*i}" y="{3*j}" width="3" height="3"></rect>' for j in range(h//3) for i in range(2) if (i+j)%2)
            dot=f'<circle cx="{c}" cy="7" r="4" fill="var(--ink)" fill-opacity="{p/100}" stroke="var(--ink-3)" stroke-width=".75"></circle>'
            bar=f'<g fill="var(--rule)">{ck}</g>'+f'<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--ink)"></stop><stop offset="1" stop-color="var(--ink)" stop-opacity="0"></stop></linearGradient></defs><rect x="{c-3}" y="0" width="6" height="{h}" fill="url(#fade)"></rect>'
        return f'<div role="slider" tabindex="0" aria-orientation="vertical" aria-label="{l}" title="{l}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{p}" style="width:{W}px;height:{h+20}px"><svg width="{W}" height="{h+20}" aria-hidden="true" style="display:block">{dot}<g transform="translate(0 20)">{bar}<rect x="{c-6.5}" y="{y-3:.0f}.5" width="13" height="5" fill="var(--paper)" stroke="var(--ink)"></rect></g></svg></div>'
    return f'<div class="bar c" style="left:16px;top:{top};transform:translateY(-50%);padding:8px 2px;gap:8px">{one("Size",size,1)}<span style="width:10px;height:1px;background:var(--rule)"></span>{one("Opacity",op,0)}</div>'
def top(title='Pyramidal cell',active=None,right=None,back='Gallery.dc.html',saved=True):
    R=right or [('ruler','Guides','PaperSwitch.dc.html'),('sliders-horizontal','Adjust','Adjust.dc.html'),('layers','Layers','Layers.dc.html'),None,('expand','Full screen','FullScreen.dc.html'),('share','Export','Export.dc.html'),('ellipsis','More','MoreMenu.dc.html')]
    r=''.join(VR if x is None else g(x[0],x[1],x[1]==active,x[2]) for x in R)
    st=f'<span role="status" class="r" style="gap:6px;font-size:12px;font-weight:500;color:var(--success-deep);margin-left:12px"><span style="color:var(--success);display:flex">{ic("check",12)}</span>Saved</span>' if saved else ''
    return f'<header class="r" style="height:44px;border-bottom:1px solid var(--rule);padding:0 12px;gap:2px;background:var(--paper);position:relative;box-sizing:border-box">{g("chevron-left","Gallery",False,back)}<h1 class="ttl" style="font-size:15px;margin-left:6px">{title}</h1>{st}<span style="flex:1"></span>{r}</header>'
def labels(s=1,col='#2b2b2b'):
    L=[(640,96,'apical tuft',34),(250,300,'',0),(735,560,'basal dendrites',34),(545,640,'axon',34),(652,374,'soma',32)]
    return ''.join(f'<span class="hand" style="left:{x*s:.0f}px;top:{y*s:.0f}px;font-size:{z*s:.0f}px;color:{col}">{t}</span>' for x,y,t,z in L if t)
def sheet(x,y,w,art='neuron',inner='',h=None,lab=True,alt='Ink and watercolour drawing of a nerve cell',st=''):
    h=h or round(w*700/1040)
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:#fff;outline:1px solid var(--rule);{st}">{img(art,"width:100%;height:100%",alt)}{labels(w/1040) if lab else ""}{inner}</div>'
EL=['Pyramidal cell','Interneuron','Astrocyte','Synapse','Axon','Mitochondrion','Curved arrow','Bracket','Scale bar','Asterisk','Number','Pipette','Slide','Blood vessel','Fir tree','Leaf','Cloud','Sun']
def cut(name,cols,rows,i,w,h,st='',alt=''):
    """one cell of a picture that holds many"""
    return f'<span style="display:block;position:relative;width:{w}px;height:{h}px;overflow:hidden;flex-shrink:0;{st}"><img src="@@{name}@@" alt="{alt}" style="display:block;position:absolute;left:{-(i%cols)*w}px;top:{-(i//cols)*h}px;width:{cols*w}px;height:{rows*h}px;max-width:none"></span>'
el=lambda n,w,st='',alt='':cut('elements',6,3,EL.index(n),w,round(w*.8),st,alt)
BOARDS={}
def board(path,title,w,h,body,cls='',inter=False,ptitle=None,css='',live=None,script='renderVals() {{ return {{}}; }}'.replace('{{','{').replace('}}','}')):
    """live = what each {{hole}} shows before anyone touches it, used for the local picture only"""
    names=sorted(set(re.findall(r'href="#i-([\w-]+)"',body)))
    syms='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+''.join(sym(n) for n in names)+'</defs></svg>'
    src=f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{ptitle or title.split("· ")[-1]}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="{FONT.replace("&","&amp;")}" rel="stylesheet">
<style>
{CSS}{css}
</style>
</helmet>
{syms}
<div class="tk {cls}" style="width:{w}px;height:{h}px">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  {script}
}}
</script>
</body>
</html>
'''
    miss=[n for n in re.findall(r'@@([\w-]+)@@',src) if n not in IDS]; assert not miss,miss
    open(f'{ROOT}/{path}.dc.html','w').write(re.sub(r'@@([\w-]+)@@',lambda m:'/_blob/'+IDS[m[1]],src))
    F='file:///tmp/paper-app/npm/'
    ff=''.join(f"@font-face{{font-family:'{n}';font-weight:{wt};src:url({F}{p}-{wt}-normal.woff2)}}" for n,p,ws in(('Geist','x_fontsource-geist-5.3.1/package/files/geist-latin',(400,500,600)),('Source Serif 4','x_fontsource-source-serif-4-5.3.2/package/files/source-serif-4-latin',(400,500)),('Caveat','x_fontsource-caveat-5.3.1/package/files/caveat-latin',(400,600))) for wt in ws)
    loc=re.sub(r'@@([\w-]+)@@',lambda m:f'file:///tmp/paper-app/art/{m[1]}.{"jpg" if m[1]=="micro" else "svg"}',src).replace('<script src="./support.js"></script>',f'<style>{ff}</style>')
    loc=re.sub(r'<link href="https://fonts[^>]*>','',loc)
    loc=re.sub(r' (?:on[A-Z]\w+|ref)="\{\{[^}]*\}\}"','',loc);loc=re.sub(r'\{\{\s*(\w+)\s*\}\}',lambda m:str((live or {})[m[1]]),loc)
    open(f'{LOC}/{path}.html','w').write(loc)
    BOARDS[path]=(title,w,h,inter)
def layout(pages,title='Paper app · Drawing',maxw=4700):
    """pages = [(id, name, [board, ...])]; boards flow left to right, wrapping at maxw. A None starts a new row"""
    b={};order=[];notes={};seen=set()
    for pid,name,items in pages:
        rows=[[]];x=0
        for p in items:
            if p is None:rows.append([]);x=0;continue
            w=BOARDS[p][1]
            if x and x+w>maxw:rows.append([]);x=0
            rows[-1].append(p);x+=w+80
        y=0
        for r in rows:
            x=0
            for p in r:
                assert p not in seen,p
                seen.add(p);t,w,h,i=BOARDS[p];e={"x":x,"y":y,"w":w,"h":h,"title":t,"page":pid}
                if i:e["is_interactive"]=True
                b[p+'.dc.html']=e;order.append(p+'.dc.html');x+=w+80
            y+=max(BOARDS[p][2] for p in r)+120
        notes['title-'+pid]={"x":0,"y":-300,"text":name,"kind":"title1","maxW":2960,"page":pid}
    assert seen==set(BOARDS),set(BOARDS)-seen
    json.dump({"v":3,"createdOnFiles":{"v":1,"at":"2026-12-21T22:50:00Z"},"title":title,"launch":{"view":"canvas","page":pages[0][0]},"pages":[{"id":i,"name":n} for i,n,_ in pages],"boards":b,"order":order,"notes":notes,"designSystems":[]},open(ROOT+'/canvas.json','w'),ensure_ascii=False)
