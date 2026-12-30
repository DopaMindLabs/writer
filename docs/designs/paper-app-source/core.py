import re,json,os,glob
ROOT='/tmp/paper-app/out/project';LOC='/tmp/paper-app/out/local'
for d in(ROOT,LOC):os.makedirs(d,exist_ok=True)
IDS=dict(l.split() for l in open('/tmp/paper-app/gen/ids.txt'))
LU='/tmp/paper-app/npm/x_lucide-static-1.94.0/package/icons/'
CSS='''body{margin:0}
.tk{--paper:#fff;--paper-2:#fafafa;--ink:#111;--ink-2:#404040;--ink-3:#737373;--rule:#e5e5e5;--rule-s:#f0f0f0;--desk:#f4f4f4;--warn:#e65c00;--success:#1b9a52;--success-deep:#17695a;font-family:'Geist',system-ui,sans-serif;color:var(--ink);position:relative;overflow:hidden;background:var(--paper);box-sizing:border-box}
.tk.dark{--paper:#111;--paper-2:#1a1a1a;--ink:#f5f5f5;--ink-2:#c8c8c8;--ink-3:#9a9a9a;--rule:#2c2c2c;--rule-s:#1f1f1f;--desk:#0a0a0a}
:where(.tk) :where(button,input,select){font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;border-radius:0}
:where(.tk) :where(a){color:inherit;text-decoration:none}
a:hover{color:var(--ink)}
.g{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;color:var(--ink-3);flex-shrink:0}
.g svg{width:16px;height:16px}.lg .g{width:44px;height:44px}.lg .g svg{width:20px;height:20px}
.g.on,.tk a.g.on{color:var(--ink)}
.vr{width:1px;height:16px;background:var(--rule);margin:0 6px;flex-shrink:0}
.bar{position:absolute;display:flex;align-items:center;gap:2px;padding:4px;background:var(--paper);border:1px solid var(--rule)}
.tm{position:absolute;display:flex;background:var(--paper);box-shadow:0 2px 14px rgb(17 17 17/.13)}.tm .bar{position:static;transform:none;border-color:transparent;justify-content:flex-start}
.pop{background:var(--paper);border:1px solid var(--rule);box-shadow:0 8px 28px rgb(17 17 17/.09),0 1px 3px rgb(17 17 17/.05);box-sizing:border-box}
.pop.tp{border-color:transparent;box-shadow:0 2px 14px rgb(17 17 17/.13)}
.cap{font-size:12px;line-height:16px;color:var(--ink-3)}
.t{font-size:13px;line-height:18px;color:var(--ink-2)}.t.b{font-weight:500;color:var(--ink)}
.ttl{font-family:'Source Serif 4',serif;font-weight:400;letter-spacing:-.2px;margin:0}
.chip{padding:5px 12px;font-size:12px;line-height:16px;border:1px solid var(--rule)!important;white-space:nowrap}
.chip.on{border-color:var(--ink)!important;background:var(--ink)!important;color:var(--paper)!important}
.pri,.sec{height:32px;padding:0 16px!important;font-size:13px!important;font-weight:500;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--ink)!important;box-sizing:border-box}
.pri,.tk a.pri{background:var(--ink)!important;color:var(--paper)!important}.sec{background:var(--paper)}
.sw{position:relative;width:28px;height:16px;border-radius:99px;border:1px solid var(--ink-3);background:var(--paper);flex-shrink:0}
.sw span{position:absolute;top:1px;left:1px;width:12px;height:12px;border-radius:99px;background:var(--paper);box-shadow:0 0 0 1px var(--ink-3)}
.sw.on{border-color:var(--ink);background:var(--ink)}.sw.on span{left:13px;box-shadow:none}
.touch .sw{width:44px;height:24px}.touch .sw span{top:2px;left:2px;width:18px;height:18px}.touch .sw.on span{left:22px}
.srow{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:48px;box-sizing:border-box;border-bottom:1px solid var(--rule-s);font-size:13px;line-height:18px}.srow:last-child{border-bottom:0}.sl{font-weight:500}
.sgrp{padding:22px 0 4px;margin:0;font-weight:400}
.touch .srow{font-size:14px;line-height:20px;min-height:52px}.phone .srow{font-size:16px;line-height:22px}.phone .srow [aria-haspopup=listbox]{font-size:16px!important}.phone .sl{font-weight:400}.phone .swl{font-size:16px;line-height:22px}
.grab{width:36px;height:4px;border-radius:2px;background:#d4d4d4;margin:8px auto 0}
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
def taper(label,val,pct,w=264,show=True,kind='taper',fill='var(--ink)',lg=False):
    """thin-to-thick control SP approved; kind=line for neutral values"""
    x=w*pct/100
    if lg:
        # touch: 44 px tall, wider handle
        h=lambda q:1+9*q/w
        s=f'<path d="M0 {22-h(0)}L{w} {22-h(w)}V{22+h(w)}L0 {22+h(0)}Z" fill="var(--rule)"></path><path d="M0 {22-h(0)}L{x:.0f} {22-h(x):.1f}V{22+h(x):.1f}L0 {22+h(0)}Z" fill="{fill}"></path>' if kind=='taper' else f'<rect x="0" y="21.5" width="{w}" height="1" fill="var(--ink-3)"></rect><rect x="0" y="20.5" width="{x:.0f}" height="3" fill="{fill}"></rect>'
        if kind=='mid':
            a,b=sorted((w/2,x));s=f'<rect x="0" y="21.5" width="{w}" height="1" fill="var(--ink-3)"></rect><rect x="{w/2-.5}" y="15" width="1" height="14" fill="var(--ink-3)"></rect><rect x="{a:.0f}" y="20.5" width="{b-a:.0f}" height="3" fill="{fill}"></rect>'
    elif kind=='taper':
        h=lambda q:1+8*q/w
        s=f'<path d="M0 {12-h(0)}L{w} {12-h(w)}V{12+h(w)}L0 {12+h(0)}Z" fill="var(--rule)"></path><path d="M0 {12-h(0)}L{x:.0f} {12-h(x):.1f}V{12+h(x):.1f}L0 {12+h(0)}Z" fill="{fill}"></path>'
    elif kind=='mid':
        a,b=sorted((w/2,x));s=f'<rect x="0" y="11.5" width="{w}" height="1" fill="var(--ink-3)"></rect><rect x="{w/2-.5}" y="7" width="1" height="10" fill="var(--ink-3)"></rect><rect x="{a:.0f}" y="10.5" width="{b-a:.0f}" height="3" fill="{fill}"></rect>'
    else:
        s=f'<rect x="0" y="11.5" width="{w}" height="1" fill="var(--ink-3)"></rect><rect x="0" y="10.5" width="{x:.0f}" height="3" fill="{fill}"></rect>'
    hx=min(max(x-(7 if lg else 5),0),w-(14 if lg else 10))
    kn=f'<rect x="{hx:.0f}.5" y="7.5" width="13" height="29" fill="var(--paper)" stroke="var(--ink)"></rect>' if lg else f'<rect x="{hx:.0f}.5" y="2.5" width="9" height="19" fill="var(--paper)" stroke="var(--ink)"></rect>'
    t=f'<div class="r" style="justify-content:space-between;margin-bottom:{0 if lg else 4}px"><span class="cap" style="color:var(--ink-2)">{label}</span><span class="cap" style="color:var(--ink)">{val}</span></div>' if show else ''
    return f'<div style="width:{w}px">{t}<div role="slider" tabindex="0" aria-label="{label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{pct}" aria-valuetext="{val}"><svg width="{w}" height="{44 if lg else 24}" aria-hidden="true" style="display:block">{s}{kn}</svg></div></div>'
def swb(label,on):return f'<button role="switch" aria-checked="{"true" if on else "false"}" aria-label="{label}" class="sw{" on" if on else ""}"><span></span></button>'
def sw(label,on,st=''):return f'<div class="r" style="justify-content:space-between;gap:12px;min-height:32px;{st}"><span class="t swl">{label}</span>{swb(label,on)}</div>'
def swatch(c,s=24,on=False,label=''):
    b='box-shadow:0 0 0 2px var(--paper),0 0 0 3px var(--ink)' if on else ''
    return f'<button aria-label="{label or c}" aria-pressed="{"true" if on else "false"}" style="width:{s}px;height:{s}px;background:{c};border:1px solid rgb(0 0 0/.12);flex-shrink:0;box-sizing:border-box;{b}"></button>'
def field(label,val,w='100%',unit=''):
    i='f'+str(abs(hash(label+val))%99999)
    return f'<div style="width:{w}"><label for="{i}" class="cap" style="display:block;margin-bottom:2px">{label}</label><div class="r" style="border-bottom:1px solid var(--rule);height:28px"><input id="{i}" value="{val}" style="width:100%;font-size:14px;min-width:0"><span class="cap">{unit}</span></div></div>'
def select(label,val,w='100%',line=True):
    return f'<button aria-haspopup="listbox" aria-label="{label}: {val}" class="r" style="width:{w};height:28px;{"border-bottom:1px solid var(--rule);" if line else ""}justify-content:space-between;font-size:13px">{val}{ic("chevron-down",14)}</button>'
TOOLS=[('brush','Brush','Brushes.dc.html'),('eraser','Eraser',None),('lasso','Select','Selection.dc.html'),('shapes','Shapes','ToolOptions.dc.html'),('paint-bucket','Fill','ToolOptions.dc.html'),('type','Text','ToolOptions.dc.html')]
def toolbar(active='Brush',colour='#a85c44',lg=False,style='left:50%;transform:translateX(-50%);bottom:16px',tools=None,size=46,pop=''):
    s=f'<div role="toolbar" aria-label="Drawing tools" class="bar{" lg" if lg else ""}" style="{style}">'
    s+=''.join(g(i,l,l==active,h) for i,l,h in(tools or TOOLS))+VR
    z=22 if lg else 16
    s+=f'<a class="g{" on" if active=="Colour" else ""}" href="Colour.dc.html" aria-label="Colour" title="Colour"><span style="width:{z}px;height:{z}px;background:{colour};border:1px solid rgb(0 0 0/.15);box-sizing:border-box"></span></a>'+(f'<span style="position:relative;display:flex">{sizebtn(size,True,lg=lg)}{pop}</span>' if pop else sizebtn(size,lg=lg))+VR+g('undo-2','Undo')+g('redo-2','Redo')+'</div>'
    return s
def zoom(p='85%',style='right:16px;bottom:16px'):
    return f'<div role="group" aria-label="Zoom" class="bar" style="{style}">{g("minus","Zoom out")}<button class="cap" aria-label="{p}, back to 100%" style="width:38px;height:28px;text-align:center">{p}</button>{g("plus","Zoom in")}{VR}{g("scan","Fit canvas")}</div>'
def szi(px=20,pct=46):
    """a short stroke, as thick as the brush: the picture on the size button"""
    return f'<svg width="{px}" height="{px}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="{1.5+7*pct/100:.1f}"><path d="M4 16C6 6 10 6 12 12S18 18 20 8"></path></svg>'
def sizebtn(pct=46,on=False,href='SizePanel.dc.html',lg=False):
    c='g on' if on else 'g'
    return f'<a class="{c}" href="{href}" aria-label="Size and opacity" title="Size and opacity" aria-expanded="{"true" if on else "false"}" style="">{szi(24 if lg else 18,pct)}</a>'
def opac(c,op,w,lg=False,label='Opacity',show=True):
    """opacity, from see-through to the colour in use. The one look for it, everywhere (SP, 30 Dec 2026). Black where there is no single colour: a layer, a picture"""
    H,t,k=(44,20,14) if lg else (24,14,10);x=min(max(w*op/100-k/2,0),w-k)
    t_=f'<div class="r" style="justify-content:space-between;margin-bottom:{0 if lg else 4}px"><span class="cap" style="color:var(--ink-2)">{label}</span><span class="cap" style="color:var(--ink)">{op}%</span></div>' if show else ''
    return f'<div style="width:{w}px">{t_}<div role="slider" tabindex="0" aria-label="{label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{op}" aria-valuetext="{op}%" style="position:relative;height:{H}px"><span style="position:absolute;left:0;right:0;top:{(H-t)//2}px;height:{t}px;box-shadow:inset 0 0 0 1px rgb(0 0 0/.25);background:linear-gradient(90deg,transparent,{c}),repeating-conic-gradient(#d9d9d9 0 25%,#fff 0 50%) 0 0/8px 8px"></span><span style="position:absolute;left:{x:.0f}px;top:{(H-t)//2-3}px;width:{k}px;height:{t+6}px;box-sizing:border-box;background:var(--paper);border:1px solid var(--ink)"></span></div></div>'
def sizepanel(w=288,size='12 px',pct=46,op=80,colour='#a85c44',lg=False,head='',st='',px=12):
    """real stroke on top, then two sliders with their values"""
    p=16;iw=w-2*p-2;h=72 if lg else 60
    pic=f'<svg width="{iw}" height="{h}" role="img" aria-label="Stroke at this size and opacity" style="display:block;margin-bottom:{4 if lg else 12}px"><path d="M{px/2+4:.0f} {h*.66:.0f}C{iw*.2:.0f} {h*.08:.0f} {iw*.34:.0f} {h*.08:.0f} {iw*.5:.0f} {h*.5:.0f}S{iw*.8:.0f} {h*.92:.0f} {iw-px/2-4:.0f} {h*.34:.0f}" fill="none" stroke="{colour}" stroke-opacity="{op/100}" stroke-width="{px}" stroke-linecap="round"></path></svg>'
    return f'<section role="dialog" aria-label="Size and opacity" class="pop{" lg" if lg else ""}" style="width:{w}px;padding:{p}px;{st}">{head}{pic}{taper("Size",size,pct,iw,lg=lg)}<div style="height:{4 if lg else 12}px"></div>{opac(colour,op,iw,lg)}</section>'
def top(title='Pyramidal cell',active=None,right=None,back='Gallery.dc.html',say=''):
    R=right or [('ruler','Guides','PaperSwitch.dc.html'),('sliders-horizontal','Adjust','Adjust.dc.html'),('layers','Layers','Layers.dc.html'),None,('maximize-2','Full screen','FullScreen.dc.html'),('share','Export','Export.dc.html'),('ellipsis','More','MoreMenu.dc.html')]
    r=''.join(VR if x is None else g(x[0],x[1],x[1]==active,x[2]) for x in R)
    return f'<header class="r" style="height:44px;border-bottom:1px solid var(--rule);padding:0 12px;gap:2px;background:var(--paper);position:relative;box-sizing:border-box">{g("arrow-left","Gallery",False,back)}<h1 class="ttl" style="font-size:15px;margin-left:6px">{title}</h1>{say}<span style="flex:1"></span>{r}</header>'
def labels(s=1,col='#2b2b2b'):
    L=[(640,96,'apical tuft',34),(250,300,'',0),(735,560,'basal dendrites',34),(545,640,'axon',34),(652,374,'soma',32)]
    return ''.join(f'<span class="hand" style="left:{x*s:.0f}px;top:{y*s:.0f}px;font-size:{z*s:.0f}px;color:{col}">{t}</span>' for x,y,t,z in L if t)
def sheet(x,y,w,art='neuron',inner='',h=None,lab=True,alt='Ink and watercolour drawing of a nerve cell',st=''):
    h=h or round(w*700/1040)
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:#fff;outline:1px solid var(--rule);{st}">{img(art,"width:100%;height:100%",alt)}{labels(w/1040) if lab else ""}{inner}</div>'
# one look for the chosen row in any list: thin bar at the left, medium weight, and the panel's other grey behind it
SELG='background:var(--paper);color:var(--ink);font-weight:500;box-shadow:inset 1px 0 var(--ink)'    # list on a grey panel
SELW='background:var(--rule-s);color:var(--ink);font-weight:500;box-shadow:inset 1px 0 var(--ink)'   # list on a white panel
def rowbtn(t,c='pri',st='',href=None):
    """a word button in a 52 px top row: 36 px to look at, 44 px to touch"""
    a='a href="'+href+'"' if href else 'button'
    return f'<{a} style="height:44px;display:flex;align-items:center;flex-shrink:0;{st}"><span class="{c}" style="height:36px;padding:0 14px!important">{t}</span></{a[0] if href else "button"}>'
def notice(t,body='',act='',href='',kind='info',close='',phone=False,at='right:16px;top:60px',touch=None,on='',shut='',show='flex'):
    """Toast from the Design System page: the InlineBanner look, floating. Tint behind, 1 px grey border, no shadow, 3 px left edge in the status colour, title, serif words, action under the words, close at the top right.
    16 px from the right and 16 px under the top row; on phones above the bottom bar. `on` and `shut` are the handlers of a live board, used in place of links"""
    tint,col,deep=dict(info=('#e7ecf4','#1f86d6','#14568f'),success=('#e8efe6','#1b9a52','#17695a'),error=('#fbebe7','#e11d2e','#a60321'))[kind]
    if phone and at=='right:16px;top:60px':at='left:12px;right:12px;bottom:88px'
    lg=phone if touch is None else touch;f,l=(14,20) if lg else (13,18)
    tag=lambda fn,to,attr,inner:f'<button onClick="{fn}" {attr}>{inner}</button>' if fn else f'<a href="{to}.dc.html" {attr}>{inner}</a>' if to else f'<button {attr}>{inner}</button>'
    a=tag(on,href,f'class="r" style="{"height:44px;margin:-4px 0 -12px" if lg else "height:24px;margin-top:4px"};width:max-content"',f'<span style="font-size:{f if lg else 12}px;line-height:16px;font-weight:500;color:{deep};padding-bottom:1px;border-bottom:1px solid {col}">{act}</span>') if act else ''
    c=tag(shut,close,f'aria-label="Close" title="Close" class="r" style="width:44px;height:44px;margin:-13px -17px -20px 0;flex-shrink:0;justify-content:center;color:{deep}"',ic("x",14))
    w=f'<p class="ttl" style="margin:2px 0 0;letter-spacing:0;font-weight:400;font-size:{f+.5}px;line-height:20px;color:{deep}">{body}</p>' if body else ''
    return f'<div role="{"alert" if kind=="error" else "status"}" style="position:absolute;z-index:5;{at};{"" if phone else "width:320px;"}box-sizing:border-box;display:{show};align-items:flex-start;gap:12px;padding:12px 16px;background:{tint};border:1px solid var(--rule);border-left:3px solid {col};color:{deep};white-space:normal;text-align:left"><span style="display:flex;margin-top:1px;flex-shrink:0;color:{col}">{ic(dict(info="info",success="check",error="x")[kind],16)}</span><div style="flex:1;min-width:0"><p style="margin:0;font-size:{f}px;line-height:{l}px;font-weight:500;letter-spacing:-.1px">{t}</p>{w}{a}</div>{c}</div>'
KEPT='You can put it back for 30 days.'
EL=['Pyramidal cell','Interneuron','Astrocyte','Synapse','Axon','Mitochondrion','Curved arrow','Bracket','Scale bar','Asterisk','Number','Pipette','Slide','Blood vessel','Fir tree','Leaf','Cloud','Sun']
def cut(name,cols,rows,i,w,h,st='',alt=''):
    """one cell of a picture that holds many"""
    return f'<span style="display:block;position:relative;width:{w}px;height:{h}px;overflow:hidden;flex-shrink:0;{st}"><img src="@@{name}@@" alt="{alt}" style="display:block;position:absolute;left:{-(i%cols)*w}px;top:{-(i//cols)*h}px;width:{cols*w}px;height:{rows*h}px;max-width:none"></span>'
el=lambda n,w,st='',alt='':cut('elements',6,3,EL.index(n),w,round(w*.8),st,alt)
SETS=[('Drawing',[('Canvas','PaperPref'),('Buttons','ToolLayout'),('Pen and touch','Preferences')]),('App',[('Appearance',''),('Shortcuts','')]),('Your work',[('Backups',''),('Storage','BinDays')])]
def setpage(on,title,body,right='',lg=False,w=1440,h=880,nw=None,back='Main.dc.html'):
    """the whole window: sections at the left under Back and the word Settings, one section at the right. Same page on computers and tablets"""
    nw=nw or(216 if lg else 240);hh=52 if lg else 56;rh=44 if lg else 32;fs=22 if lg else 24
    li=lambda n,p:f'<a href="{p+".dc.html" if p else "#"}" class="r" {"aria-current=page " if n==on else ""}style="height:{rh}px;padding:0 {16 if lg else 20}px;font-size:{14 if lg else 13}px;color:var(--ink-2);{SELG if n==on else ""}">{n}</a>'
    nav=''.join(f'<div class="cap" style="padding:{14 if i else 6}px {16 if lg else 20}px 6px">{t}</div>'+''.join(li(*x) for x in xs) for i,(t,xs) in enumerate(SETS))
    return f'''<div style="display:flex;height:{h}px"><nav aria-label="Settings" class="{"lg" if lg else ""}" style="width:{nw}px;flex-shrink:0;box-sizing:border-box;background:var(--paper-2);border-right:1px solid var(--rule)"><div class="r" style="height:{hh}px;padding:0 {4 if lg else 13}px;gap:{0 if lg else 5}px;margin-bottom:{6 if lg else 10}px">{g("arrow-left","Back",False,back)}<h1 class="ttl" style="font-size:{fs}px">Settings</h1></div>{nav}</nav>
<main class="{"pg lg" if lg else ""}" style="flex:1;min-width:0;overflow:hidden"><header class="r" style="height:{hh}px;box-sizing:border-box;padding:0 {24 if lg else 40}px;border-bottom:1px solid var(--rule);gap:10px"><h2 class="ttl" style="font-size:{fs}px;flex:1">{title}</h2>{right}</header>{body}</main></div>'''
def setrow(label,ctl,st=''):return f'<div class="srow" style="{st}"><span class="sl">{label}</span><span class="r" style="flex-shrink:0;gap:6px">{ctl}</span></div>'
srsw=lambda l,on:setrow(l,swb(l,on))
srsel=lambda l,v,w=168:setrow(l,select(l,v,f'{w}px',False))
def sgrp(n,rows,first=False):return f'<section aria-label="{n}"><h3 class="cap sgrp">{n}</h3>{rows}</section>'
BOARDS={}
SWO='.sw{border-color:var(--rule);background:var(--rule)}.sw span{box-shadow:none}'   # a switch that is off: pale grey, no outline, as in the design system (SP, 30 Dec 2026)
LNK='''.lnk{height:32px;display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:var(--ink);white-space:nowrap;flex-shrink:0;text-decoration:underline!important;text-decoration-thickness:1px!important;text-underline-offset:4px}.lg .lnk,.lnk.big{height:44px;font-size:14px}'''   # an action that stands alone: underlined words, no box. Only boards that use it carry the style
def board(path,title,w,h,body,cls='',inter=False,ptitle=None,css='',live=None,script='renderVals() {{ return {{}}; }}'.replace('{{','{').replace('}}','}')):
    """live = what each {{hole}} shows before anyone touches it, used for the local picture only"""
    if 'class="lnk' in body:css=LNK+css
    if 'class="sw"' in body:css=SWO+css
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
<div class="tk{" touch phone" if w==390 else " touch" if w in(834,1194) else ""}{" "+cls if cls else ""}" style="width:{w}px;height:{h}px">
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
