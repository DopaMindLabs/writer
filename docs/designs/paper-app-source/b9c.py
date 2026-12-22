# ---- search: one box for canvases, typed words inside them, tools, brushes and palettes
VEIL='<div style="position:absolute;inset:0;background:rgb(255 255 255/.72)"></div>'
def hl(t,q):
    i=t.lower().find(q.lower())
    return t if i<0 else f'{t[:i]}<b style="font-weight:600;color:var(--ink)">{t[i:i+len(q)]}</b>{t[i+len(q):]}'
def spop(w,q,body,st,lg=False,close='Gallery.dc.html'):
    h=60 if lg else 56
    return f'<section role="dialog" aria-label="Search" class="pop c" style="position:absolute;{st};width:{w}px"><div class="r{" lg" if lg else ""}" style="height:{h}px;padding:0 {8 if lg else 14}px 0 18px;gap:12px;border-bottom:1px solid var(--rule);flex-shrink:0;color:var(--ink-3)">{ic("search",18)}<input aria-label="Search" placeholder="Search canvases, words, tools" value="{q}" style="flex:1;min-width:0;font-size:17px;color:var(--ink)">{g("x","Clear" if q else "Close",False,close)}</div>{body}</section>'
def cnt(o,lg=False):
    s=f'<div role="group" aria-label="Show" class="r" style="gap:6px;padding:12px 18px {4 if not lg else 6}px">'+''.join(f'<button class="chip{" on" if i==0 else ""}" aria-pressed="{"true" if i==0 else "false"}">{n}<span style="margin-left:6px;opacity:.62">{k}</span></button>' for i,(n,k) in enumerate(o))+'</div>'
    return s.replace('class="chip','style="height:44px;padding:0 16px" class="chip') if lg else s
sec_=lambda t:f'<div class="cap" style="padding:14px 18px 6px">{t}</div>'
def th(a,w=60,h=40):
    if isinstance(a,list):return f'<span style="display:flex;width:{w}px;height:{h}px;flex-shrink:0">{"".join(f"<span style=flex:1;background:{x}></span>" for x in a)}</span>'
    if a.startswith('e:'):return el(a[2:],h*1.25,f'margin:0 {(w-h*1.25)/2}px')
    if a.startswith('i:'):return f'<span style="width:28px;height:{h}px;flex-shrink:0;display:flex;align-items:center;justify-content:center;color:var(--ink-2)">{ic(a[2:],16)}</span>'
    return f'<span style="display:block;width:{w}px;height:{h}px;box-sizing:border-box;border:1px solid var(--rule);overflow:hidden;flex-shrink:0">{img(a,"width:100%;height:100%;object-fit:cover")}</span>'
def srow(a,t,q,c,on=False,h=56,href='Main.dc.html',fs=14,right=''):
    return f'<a href="{href}" class="r"{" aria-current=true" if on else ""} style="height:{h}px;gap:14px;padding:0 18px;{"background:var(--rule-s)" if on else ""}">{th(a)}<span style="flex:1;min-width:0"><span style="display:block;font-size:{fs}px;line-height:20px;color:var(--ink-2);white-space:nowrap">{hl(t,q)}</span><span class="cap" style="display:block">{c}</span></span>{right}</a>'
inside=lambda ws:f'<div><div class="cap" style="margin-bottom:8px">Words inside</div><div style="display:flex;flex-wrap:wrap;gap:4px 14px">{"".join(f"<span class=t>{w}</span>" for w in ws)}</div></div>'
# searching never leaves the gallery: the box on the left is the search, the side list turns into its filters, results take the place of the canvases
COLS=[('#c4302b','Red'),('#e08a3c','Orange'),('#ecc94b','Yellow'),('#5f7347','Green'),('#566a8c','Blue'),('#855074','Purple'),('#8a5a3c','Brown'),('#9e9e9e','Grey')]
def srch(q='',kinds=None,recent=False,col=None,when=0,kind=0,lg=False):
    P='20px'; bh=44 if lg else 32; sq=44 if lg else 24
    cap=lambda t:f'<div class="cap" style="padding:{"14px" if lg else "18px"} 20px 8px">{t}</div>'
    box_=f'<div style="padding:0 20px 8px"><div class="r t" style="height:{bh}px;box-sizing:border-box;gap:{10 if lg else 8}px;padding:0 {0 if lg else 2}px 0 {12 if lg else 10}px;border:1px solid var(--ink);background:var(--paper)"><span style="display:flex;color:var(--ink-3)">{ic("search",14)}</span><input aria-label="Search" placeholder="Search" value="{q}" style="flex:1;min-width:0;width:40px;color:var(--ink)">{g("x","Clear search",False,"Gallery.dc.html")}</div></div>'
    rw=lambda i,n,k,on=False:f'<button class="r t" {"aria-current=true " if on else ""}style="width:100%;gap:10px;padding:{13 if lg else 6}px 20px;text-align:left;{"background:var(--paper);color:var(--ink);font-weight:500;box-shadow:inset 1px 0 var(--ink)" if on else ""}"><span style="display:flex">{ic(i,14)}</span><span style="flex:1">{n}</span><span class="cap">{k}</span></button>'
    IC={'Everything':'search','Canvases':'image','Words inside':'type','Elements':'blocks','Palettes':'swatch-book'}
    a=(cap('Show')+''.join(rw(IC[n],n,k,i==0) for i,(n,k) in enumerate(kinds))) if kinds else ''
    r_=(cap('Recent')+''.join(rw(i,t,'') for i,t in(('history','dendrites'),('history','jellyfish'),('tag','to finish')))) if recent else ''
    if lg:c=f'<div role="group" aria-label="Colour" style="display:grid;grid-template-columns:repeat(4,44px);justify-content:space-between;padding:0 16px 0 20px">'+''.join(f'<span style="display:flex;width:44px;height:44px;align-items:center">{swatch(h,30,n==col,n)}</span>' for h,n in COLS)+'</div>'
    else:c=f'<div role="group" aria-label="Colour" style="display:grid;grid-template-columns:repeat(4,24px);justify-content:space-between;row-gap:14px;padding:2px 20px 0">'+''.join(swatch(h,24,n==col,n) for h,n in COLS)+'</div>'
    ch=lambda l,o,on:'<div style="padding:0 20px">'+(chips(l,o,on).replace('class="chip','style="height:44px;padding:0 13px" class="chip') if lg else chips(l,o,on))+'</div>'
    w=232 if lg else 224
    return f'<nav aria-label="Search" class="c{" lg" if lg else ""}" style="width:{w}px;flex-shrink:0;border-right:1px solid var(--rule);background:var(--paper-2);box-sizing:border-box"><div class="ttl" style="font-size:24px;padding:20px 20px 18px">Paper</div>{box_}<div style="padding:0 20px 2px"><a class="pri" href="NewCanvas.dc.html" style="width:100%{";height:44px" if lg else ""}">{ic("plus",14)}New canvas</a></div>{a}{r_}{cap("Colour")}{c}{cap("When")}{ch("When",["Any time","This week","This month"],when)}'+('' if lg else f'{cap("Kind")}{ch("Kind",["Any","Drawing","Flipbook","Stack","Scan","Traced"],kind)}')+f'<span style="flex:1"></span><div style="padding:12px">{g("settings","Preferences",False,"Preferences.dc.html")}</div></nav>'
def sboard(p,t,n,main,lg=False):
    b=f'<div style="display:flex;height:100%">{n}{main}</div>'
    (tboard(p,t,b) if lg else board(p,t,1440,880,b,inter=True))
smain=lambda h,r,b,lg=False:f'<main style="flex:1;padding:{"14px 28px" if lg else "20px 40px"};min-width:0;overflow:hidden"><div class="r{" lg" if lg else ""}" style="height:{44 if lg else 32}px;margin-bottom:{14 if lg else 24}px"><h1 class="ttl" style="font-size:24px">{h}</h1><span style="flex:1"></span>{r}</div>{b}</main>'
_gm=GAL[GAL.index('<main'):GAL.rindex('</div>')]
sboard('SearchOpen','W1 · Search, box chosen',srch(recent=True),_gm)
# results: canvases first, then the exact spot where a word sits inside a drawing
def cell_(pic,t,q,c,href,h=188,rule=True):return f'<a href="{href}" style="display:block;min-width:0"><span style="display:block;position:relative;height:{h}px;{"border:1px solid var(--rule);" if rule else ""}background:#fff;overflow:hidden">{pic}</span><span class="ttl" style="display:block;font-size:16px;margin-top:10px;color:var(--ink{"-2" if q.lower() in t.lower() else ""})">{hl(t,q)}</span><span class="cap" style="display:block;margin-top:2px">{c}</span></a>'
cover=lambda a:img(a,'width:100%;height:100%;object-fit:cover')
SBOX='outline:1.5px solid #111;outline-offset:5px'
spot_micro=lambda dx=-300,dy=-160,w=780:f'<img src="@@micro@@" alt="Close view of the slide, on the words that matched" style="position:absolute;left:{dx}px;top:{dy}px;width:{w}px;max-width:none"><svg width="300" height="188" aria-hidden="true" style="position:absolute;left:0;top:0"><path d="M108 116L164 62" stroke="#111"></path></svg><span style="position:absolute;left:164px;top:44px;background:#fff;padding:3px 8px;font-size:13px;line-height:18px;{SBOX}">Cell body</span>'
spot_jelly=lambda:f'<img src="@@jelly@@" alt="Close view of the jellyfish, on the words that matched" style="position:absolute;left:-250px;top:-190px;width:660px;max-width:none"><span class="hand" style="left:120px;top:130px;font-size:30px;color:#4a2b40;background:rgb(246 244 248/.85);{SBOX}">stinging cells</span>'
q='cell'
secs=lambda *x:'<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0 24px">'+''.join(f'<div style="grid-column:span {n};min-width:0"><div class="cap" style="padding-bottom:10px">{t}</div><div style="display:grid;grid-template-columns:repeat({n},minmax(0,1fr));gap:24px">{b}</div></div>' for t,n,b in x)+'</div>'
_c1=cell_(cover('neuron'),'Pyramidal cell',q,'Today · Thesis figures','Main.dc.html');_c2=cell_(cover('stack-cut'),'Cell in slices',q,'12 Dec · 9 slices','StackTilt.dc.html')
_i1=cell_(spot_micro(),'Cell body',q,'Label · Cortex slide','Annotate.dc.html');_i2=cell_(spot_jelly(),'stinging cells',q,'Text · Jellyfish','Main.dc.html')
_e1=cell_(f'<span style="display:flex;height:100%;align-items:center;justify-content:center">{el("Pyramidal cell",170)}</span>','Pyramidal cell',q,'Used in 3 canvases','Elements.dc.html')
_p1=cell_(f'<span style="display:flex;height:100%">{"".join(f"<span style=flex:1;background:{x}></span>" for x in PALS[0][1])}</span>','Cell stains',q,'6 colours','PaletteLibrary.dc.html',72,False)
KN=[('Everything',6),('Canvases',2),('Words inside',2),('Elements',1),('Palettes',1)]
_sb=g("bookmark-plus","Save this search")+g("arrow-up-down","Sort")+g("circle-check","Select several",False,"GallerySelect.dc.html")
sboard('SearchResults','W2 · Search, results in the gallery',srch('cell',KN),smain('Results for “cell”',_sb,secs(('Canvases',2,_c1+_c2),('Words inside',2,_i1+_i2))+'<div style="height:32px"></div>'+secs(('Elements',1,_e1),('Palettes',1,_p1))))
# by look, same column
sboard('SearchLook','W3 · Find by look, no typing',srch(recent=True,col='Blue',when=2),smain('Blue, this month',_sb,f'<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px 24px">{"".join(tile(*tl[n]) for n in("Pyramidal cell","Corner building","Hills at dusk"))}</div>'))
# spelling
sboard('SearchClose','W5 · Search, misspelt',srch('jelifish',[('Everything',2),('Canvases',1),('Palettes',1)]),smain('Closest to “jelifish”',_sb,secs(('Canvases',1,cell_(cover('jelly'),'Jellyfish','jelifish','18 Dec · Field sketches','Main.dc.html')),('Palettes',1,cell_(f'<span style="display:flex;height:100%">{"".join(f"<span style=flex:1;background:{x}></span>" for x in PALS[4][1])}</span>','From jellyfish','jelifish','6 colours','PaletteLibrary.dc.html',72,False)))))
# inside a canvas: the More menu filters itself
def mrow(i,t,q,where,on=False,href='#',pin=''):return f'<div class="r" style="{"background:var(--rule-s);" if on else ""}padding-right:8px"><a href="{href}" class="r t"{" aria-current=true" if on else ""} style="flex:1;gap:10px;padding:8px 6px 8px 14px"><span style="display:flex">{ic(i,14)}</span><span style="flex:1">{hl(t,q)}</span><span class="cap">{where}</span></a>{pin}</div>'
q='flip'
w4=f'<section role="dialog" aria-label="More" class="pop" style="position:absolute;right:12px;top:8px;width:296px;padding:0 0 6px"><div class="r" style="height:40px;padding:0 6px 0 14px;gap:10px;border-bottom:1px solid var(--rule);margin-bottom:6px;color:var(--ink-3)">{ic("search",14)}<input aria-label="Search tools" value="flip" style="flex:1;min-width:0;font-size:13px;color:var(--ink)">{g("x","Clear search",False,"MoreMenu.dc.html")}</div>'+mrow('flip-vertical-2','Flip view',q,'',True,pin=g('pin','Add Flip view to a bar',False,'ToolLayout.dc.html'))+mrow('flip-vertical-2','Flip across',q,'Layers')+mrow('flip-horizontal-2','Flip down',q,'Layers')+mrow('film','New flipbook',q,'Gallery',href='Flipbook.dc.html')+'</section>'
board('SearchTools','W4 · Find a tool, inside the More menu',1440,880,top(active='More')+desk(sheet(200,28,1040)+vside()+toolbar()+zoom('100%')+w4),inter=True)
# tablet
q='cell'
tg=lambda x:x
_ts=lambda t,b,n:f'<div class="cap" style="padding-bottom:10px">{t}</div><div style="display:grid;grid-template-columns:repeat({n},minmax(0,1fr));gap:22px;margin-bottom:26px">{b}</div>'
sboard('TabletSearch','R12 · Tablet, search',srch('cell',KN,lg=True),smain('Results for “cell”',g("bookmark-plus","Save this search")+g("arrow-up-down","Sort")+g("circle-check","Select several"),f'<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 22px"><div style="grid-column:span 2">{_ts("Canvases",_c1+_c2,2)}</div><div>{_ts("Elements",_e1,1)}</div><div style="grid-column:span 2">{_ts("Words inside",_i1+_i2,2)}</div><div>{_ts("Palettes",_p1,1)}</div></div>',True),True)
# phone
q='cell'
board('PhoneSearch','S15 · Phone, search',390,844,f'<header class="r lg" style="height:52px;padding:0 6px;box-sizing:border-box;border-bottom:1px solid var(--rule)">{g("chevron-left","Back",False,"PhoneGallery.dc.html")}<input aria-label="Search" placeholder="Search" value="{q}" style="flex:1;min-width:0;font-size:18px;height:44px">{g("x","Clear search")}</header><main style="height:792px;overflow:hidden">'+cnt([('Everything',6),('Canvases',2),('Words inside',2),('Elements',1),('Palettes',1)],True).replace('gap:6px;','gap:6px;overflow:hidden;').replace('padding:0 16px"','padding:0 12px;flex-shrink:0"').replace('12px 18px','12px 16px')+(sec_('Canvases')+srow('neuron','Pyramidal cell',q,'Today · Thesis figures',h=64,fs=15,href='PhoneDraw.dc.html')+srow('stack-cut','Cell in slices',q,'12 Dec · 9 slices',h=64,fs=15,href='PhoneDraw.dc.html')+sec_('Words inside')+srow('micro','Cell body',q,'Label · Cortex slide',h=64,fs=15,href='PhoneAnnotate.dc.html')+srow('jelly','stinging cells',q,'Text · Jellyfish',h=64,fs=15,href='PhoneDraw.dc.html')+sec_('Elements')+srow('e:Pyramidal cell','Pyramidal cell',q,'Cells',h=64,fs=15,href='PhoneElements.dc.html')+sec_('Palettes')+srow(PALS[0][1],'Cell stains',q,'6 colours',h=64,fs=15,href='PhonePalettes.dc.html')).replace('padding:0 18px','padding:0 16px').replace(' 18px 6px',' 16px 6px')+'</main>',inter=True)
