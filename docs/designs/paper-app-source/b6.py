# ---- ready-made layouts and the palette library
DUSK=PALS[1][1]
def mini(W,bars,art='neuron-clear',pal=None,op=.55,k=1.0):
    """picture of a layout; bars = list of (where, buttons)"""
    H=round(W*236/392);z=W/392*k;d=max(2,round(4*z));gp=max(4,round(7*z));t=max(6,round(12*z));m=max(4,round(7*z))
    hd_=round(14*W/392) if any(w=='top' for w,_ in bars) else 0
    o='';full=any(w=='full' for w,_ in bars)
    for w,n in bars:
        L=n*gp+gp-d
        if w=='full':
            # page fills the window; only back and More in the corners
            o+=''.join(f'<rect x="{x}" y="{m}" width="{d}" height="{d}" fill="#444"></rect>' for x in(m,W-m-d));continue
        if w=='top':
            o+=f'<rect x="0" y="0" width="{W}" height="{hd_+1}" fill="#fff"></rect><path d="M0 {hd_+.5}H{W}" stroke="#e5e5e5"></path>'+''.join(f'<rect x="{W-m-L+i*gp}" y="{(hd_-d)//2}" width="{d}" height="{d}" fill="#8a8a8a"></rect>' for i in range(n));continue
        if w=='strip':
            q=max(5,round(11*z));L=q*len(pal);x=(W-L)//2;y=H-m-q
            o+=f'<rect x="{x-1.5}" y="{y-1.5}" width="{L+3}" height="{q+3}" fill="#fff" stroke="#cfcfcf"></rect>'+''.join(f'<rect x="{x+i*q}" y="{y}" width="{q}" height="{q}" fill="{c}"></rect>' for i,c in enumerate(pal));continue
        v=w in('left','right');bw,bh=(t,L) if v else (L,t)
        x={'left':m,'right':W-m-t,'bottom':(W-L)//2,'topmid':(W-L)//2,'br':W-m-L,'bl':m,'tr':W-m-L}[w]
        y={'left':hd_+(H-hd_-L)//2,'right':hd_+(H-hd_-L)//2,'bottom':H-m-t,'topmid':hd_+m,'br':H-m-t,'bl':H-m-t,'tr':m}[w]
        o+=f'<rect x="{x}.5" y="{y}.5" width="{bw}" height="{bh}" fill="#fff" stroke="#b4b4b4"></rect>'+''.join(f'<rect x="{x+(t-d)/2+.5 if v else x+gp-d+.5+i*gp:.1f}" y="{y+gp-d+.5+i*gp if v else y+(t-d)/2+.5:.1f}" width="{d}" height="{d}" fill="#444"></rect>' for i in range(n))
    cw=round(W*.68);ch=round(cw*172/268);ct=hd_+(H-hd_-ch)//2
    iw=min(cw,round(ch*1.486))
    fit=f'width:{cw}px;height:{ch}px;object-fit:cover' if art in('hills','micro') else f'width:{iw}px;height:{ch}px;margin:0 auto'
    if full:return f'<span style="display:block;position:relative;width:{W}px;height:{H}px;background:#fff;overflow:hidden">{img(art,f"position:absolute;left:{(W-round(H*.86*1.486))//2}px;top:{round(H*.05)}px;width:{round(H*.86*1.486)}px;height:{round(H*.86)}px;opacity:{op}")}<svg width="{W}" height="{H}" aria-hidden="true" style="position:absolute;left:0;top:0">{o}</svg></span>'
    return f'<span style="display:block;position:relative;width:{W}px;height:{H}px;background:var(--desk);overflow:hidden"><span style="position:absolute;left:{(W-cw)//2}px;top:{ct}px;width:{cw}px;height:{ch}px;background:#fff;outline:1px solid var(--rule)">{img(art,fit+f";opacity:{op}")}</span><svg width="{W}" height="{H}" aria-hidden="true" style="position:absolute;left:0;top:0">{o}</svg></span>'
LAYS=[('Standard',[('top',7),('bottom',10),('br',5)],'neuron-clear',None),
('Tracing',[('top',7),('bottom',11),('br',5)],'micro',None),
('Minimal',[('full',0),('bottom',4)],'neuron-clear',None),
('Sketching',[('top',4),('left',9),('right',6)],'mug-clear',None),
('Painting',[('top',4),('right',9),('strip',0)],'hills',DUSK),
('Diagrams',[('top',7),('topmid',11),('strip',0),('br',5)],'street',PALS[2][1])]
MINE=[('Thesis figures',[('top',6),('left',10),('strip',0)],'neuron-clear',PALS[3][1]),('Sofa mode',[('right',6),('br',4)],'fern',None)]
def lcard(n,bars,art,pal,on=False,use=False):
    return f'<button role="radio" aria-checked="{"true" if on else "false"}" aria-label="{n}{", in use" if use else ""}" style="text-align:left;width:172px"><span style="display:block;outline:{"2px solid var(--ink)" if on else "1px solid var(--rule)"}">{mini(172,bars,art,pal,.6,1.25)}</span><span class="r t" style="height:32px;gap:6px;color:var(--ink);{"font-weight:500" if on else ""}"><span style="flex:1">{n}</span>{ic("check",14) if use else ""}</span></button>'
grid=lambda x:f'<div style="display:grid;grid-template-columns:repeat(3,172px);gap:12px 18px">{x}</div>'
newl=f'<button style="width:172px;text-align:left"><span style="display:flex;align-items:center;justify-content:center;width:172px;height:104px;border:1px dashed var(--ink-3);box-sizing:border-box;color:var(--ink)">{ic("bookmark-plus",18)}</span><span class="r t" style="height:32px;color:var(--ink)">Save this layout</span></button>'
def irow(l,its):return f'<div class="r" style="min-height:40px;border-bottom:1px solid var(--rule-s);gap:12px"><span class="cap" style="width:52px;flex-shrink:0">{l}</span><span class="r" style="gap:11px;color:var(--ink)">{its}</span></div>'
ii=lambda *n:''.join(f'<span title="{t}" role="img" aria-label="{t}" style="display:flex">{szi(16) if i=="size" else ic(i,16)}</span>' for i,t in n)
det=f'''{hd("Painting")}<div style="margin:12px 0 14px;outline:1px solid var(--rule)">{mini(268,*[LAYS[4][i] for i in(1,2,3)],1,1.1)}</div>
{irow("Right",ii(("brush","Brush"),("blend","Smudge"),("eraser","Eraser"),("paint-bucket","Fill"),("pipette","Pick colour"),("lasso","Select"),("size","Size and opacity"),("undo-2","Undo"),("redo-2","Redo"))).replace('gap:11px','gap:7px')}
{irow("Bottom",'<span style="display:flex">'+"".join(f'<span style="width:20px;height:16px;background:{c}"></span>' for c in DUSK)+'</span>')}{irow("Top",ii(("sliders-horizontal","Adjust"),("layers","Layers"),("share","Export"),("ellipsis","More")))}'''
board('Layouts','O7 · Layouts',1080,816,f'''<div role="dialog" aria-label="Layouts" class="c" style="height:100%"><div style="padding:14px 16px 14px 20px;border-bottom:1px solid var(--rule)">{hd("Preferences",g("x","Close",False,"Main.dc.html"),"h1")}</div>
<div style="display:flex;flex:1;min-height:0">{prefnav("Buttons and menus")}<div style="width:588px;flex-shrink:0;box-sizing:border-box;border-right:1px solid var(--rule);padding:20px 18px 0 18px"><div class="r" style="height:28px;margin-bottom:12px;gap:4px;margin-left:-6px">{g("chevron-left","Back to buttons and menus",False,"ToolLayout.dc.html")}<h2 class="ttl" style="font-size:17px;flex:1">Layouts</h2>{g("import","Import a layout")}{g("share","Share this layout")}</div>
<div style="margin:0 0 18px">{hand()}</div><div role="radiogroup" aria-label="Layouts"><div class="cap" style="margin-bottom:10px">Ready-made</div>{grid("".join(lcard(*l,on=l[0]=="Painting",use=l[0]=="Standard") for l in LAYS))}<div class="cap" style="margin:18px 0 10px">Saved by you</div>{grid("".join(lcard(*l) for l in MINE)+newl)}</div></div>
<div style="flex:1;min-width:0;padding:20px 24px;box-sizing:border-box">{det}</div></div>
<div class="r" style="gap:10px;padding:14px 20px;border-top:1px solid var(--rule)"><span style="flex:1"></span><a class="sec" href="ToolLayout.dc.html">Change buttons</a><a class="pri" href="PaintingLayout.dc.html">Use Painting</a></div></div>''',inter=True)
# the painting layout in use
pv=''.join(g(i,l,l=='Brush') for i,l in(('brush','Brush'),('blend','Smudge'),('eraser','Eraser'),('paint-bucket','Fill'),('pipette','Pick colour'),('lasso','Select')))+sizebtn(46)+HR+g('undo-2','Undo')+g('redo-2','Redo')
strip=''.join(swatch(c,28,i==2) for i,c in enumerate(DUSK)).replace('flex-shrink:0;','flex-shrink:0;margin:0 3px;')
pr=[('sliders-horizontal','Adjust','Adjust.dc.html'),('layers','Layers','Layers.dc.html'),None,('share','Export','Export.dc.html'),('ellipsis','More','MoreMenu.dc.html')]
board('PaintingLayout','O8 · Painting layout in use',1440,880,top('Hills at dusk',right=pr)+desk(f'<div style="position:absolute;left:170px;top:32px;width:1100px;height:688px;outline:1px solid var(--rule);overflow:hidden">{img("hills","width:102%;height:100%;object-fit:cover","Painting of blue hills at dusk with an orange sun")}</div>'+f'<div role="toolbar" aria-label="Drawing tools" class="bar c" style="right:16px;top:50%;transform:translateY(-50%)">{pv}</div><div role="group" aria-label="Colours, Dusk" class="bar" style="left:50%;transform:translateX(-50%);bottom:16px;padding:6px 6px 6px 8px">{strip}{VR}{g("chevrons-up-down","Change palette",False,"ColourPalettes.dc.html")}</div>'),inter=True)
# palette library
def pcard(n,c,f,m,on=False):
    return f'<div role="group" aria-label="{n}" style="min-width:0"><button aria-label="Choose {n}" aria-pressed="{"true" if on else "false"}" style="display:flex;width:100%;outline:{"2px solid var(--ink);outline-offset:2px" if on else "1px solid rgb(0 0 0/.08)"}">{"".join(f"""<span style="flex:1;height:52px;background:{x}"></span>""" for x in c)}</button><div class="r" style="height:32px;margin-top:2px;margin-right:-6px"><span class="t{" b" if on else ""}" style="flex:1;color:var(--ink)">{n}</span>{star(n,f)}</div></div>'
def ln(i,n,k,on=False,ind=True):return f'<button class="r t" {"aria-current=page " if on else ""}style="width:100%;height:32px;padding:0 20px;gap:10px;text-align:left;{SELG if on else ""}">{ic(i,14) if i else ""}<span style="flex:1">{n}</span><span class="cap">{k}</span></button>'
lib=ln('swatch-book','All palettes',46,True)+ln('star','Favourites',4)+ln('user-round','Mine',5)+'<div class="cap" style="padding:18px 20px 6px">Ready-made</div>'+''.join(ln('',n,k) for n,k in(('Colour-blind safe',6),('Charts and figures',8),('Skin tones',5),('Landscape',7),('Pastel',4),('Bright',5),('Greys',3),('Print',3)))
ok=PALS[2]
board('PaletteLibrary','F5 · Palette library',1080,744,f'''<div role="dialog" aria-label="Palettes" class="c" style="height:100%"><div style="padding:14px 16px 14px 20px;border-bottom:1px solid var(--rule)">{hd("Palettes",g("search","Search palettes")+g("image-plus","Palette from a picture",False,"SavePalette.dc.html")+g("import","Import palettes")+g("x","Close",False,"Main.dc.html"),"h1")}</div>
<div style="display:flex;flex:1;min-height:0"><nav aria-label="Palette groups" style="width:208px;flex-shrink:0;box-sizing:border-box;border-right:1px solid var(--rule);background:var(--paper-2);padding:16px 0"><div style="padding:0 16px 14px"><a class="sec" href="SavePalette.dc.html" style="width:100%;background:var(--paper)">{ic("plus",14)}New palette</a></div>{lib}</nav>
<div style="flex:1;min-width:0;padding:24px 28px 0;box-sizing:border-box"><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px 24px">{"".join(pcard(*p,on=p[0]=="Okabe-Ito") for p in PALS)}</div></div></div>
<div class="r" style="gap:10px;padding:14px 20px;border-top:1px solid var(--rule)"><span class="t b">{ok[0]}</span>{g("copy","Save a copy")}<span style="display:flex">{"".join(f"""<span style="width:28px;height:28px;background:{c}"></span>""" for c in ok[1])}</span><span style="flex:1"></span><a class="sec" href="PaintingLayout.dc.html">Show on canvas</a><a class="pri" href="ColourPalettes.dc.html">Use palette</a></div></div>''',inter=True)
# save a palette
SP_=[('#aab5c4',.37,.25),('#b0bfae',.255,.434),('#161616',.5,.434),('#a85c44',.5,.617),('#b87263',.587,.60),('#cfaea4',.33,.69)]
dots=''.join(f'<button aria-label="Colour {i+1}, drag to pick another" style="position:absolute;left:{x*100:.1f}%;top:{y*100:.1f}%;width:22px;height:22px;margin:-11px;border-radius:50%;background:{c};border:2px solid #fff;outline:1px solid #111;box-sizing:border-box"></button>' for i,(c,x,y) in enumerate(SP_) if x)
sws=''.join(f'<button aria-label="{c}, drag to move" style="flex:1;height:52px;background:{c}"></button>' for c,_,_ in SP_)
board('SavePalette','F6 · New palette',560,744,f'''<div role="dialog" aria-label="New palette" class="c" style="height:100%"><div style="padding:14px 16px 14px 20px;border-bottom:1px solid var(--rule)">{hd("New palette",g("x","Close",False,"PaletteLibrary.dc.html"),"h1")}</div>
<div class="c" style="flex:1;padding:20px 24px;gap:18px;box-sizing:border-box;min-height:0">{chips("Colours from",["This drawing","Recent colours","A picture","Pick my own"],0)}
<div style="position:relative;width:512px;height:300px;outline:1px solid var(--rule)"><div style="position:absolute;left:43px;top:7px;width:426px;height:286px">{img("neuron-clear","width:100%;height:100%","The drawing the colours come from")}{dots}</div></div>
<div class="r" style="gap:8px"><div style="flex:1;display:flex">{sws}</div><button aria-label="Add a colour" title="Add a colour" style="width:52px;height:52px;border:1px dashed var(--ink-3);display:flex;align-items:center;justify-content:center;box-sizing:border-box">{ic("plus",16)}</button></div>
{field("Name","Nerve cell")}<div>{sw("Add to favourites",True)}{sw("Show on canvas",False)}</div></div>
<div class="r" style="gap:10px;padding:14px 20px;border-top:1px solid var(--rule)"><span style="flex:1"></span><a class="pri" href="ColourPalettes.dc.html">Save palette</a></div></div>''',inter=True)
# phone: layouts
def pmini(bars,art,pal=None):
    W,H=92,142;o=''
    for w,n in bars:
        if w=='full':o+=''.join(f'<rect x="{x}" y="6" width="5" height="5" fill="#444"></rect>' for x in(6,W-11));continue
        if w=='mid':
            L=n*9+4;x=(W-L)//2;o+=f'<rect x="{x}.5" y="{H-19}.5" width="{L}" height="12" fill="#fff" stroke="#b4b4b4"></rect>'+''.join(f'<rect x="{x+4.5+i*9}" y="{H-15}" width="4" height="4" fill="#444"></rect>' for i in range(n));continue
        if w in('bottom','top'):
            y=H-20 if w=='bottom' else 0;h=20 if w=='bottom' else 12
            o+=f'<rect x="0" y="{y}" width="{W}" height="{h}" fill="#fff"></rect><path d="M0 {y+.5 if w=="bottom" else h+.5}H{W}" stroke="#dcdcdc"></path>'
            sp=(W-16)/(max(n,2)-1) if w=='bottom' else 9
            o+=''.join(f'<rect x="{(8+i*sp if w=="bottom" else W-10-i*9)-2.5:.1f}" y="{y+(6 if w=="bottom" else 4)}" width="5" height="5" fill="#444"></rect>' for i in range(n))
        elif w=='strip':
            q=W/len(pal);o+=''.join(f'<rect x="{i*q:.1f}" y="{H-32}" width="{q+.3:.1f}" height="12" fill="{c}"></rect>' for i,c in enumerate(pal))
        else:
            x=0 if w=='left' else W-9
            o+=f'<rect x="{x}.5" y="{(H-n*8-6)//2}.5" width="8" height="{n*8+4}" fill="#fff" stroke="#b4b4b4"></rect>'+''.join(f'<rect x="{x+2.5}" y="{(H-n*8-6)//2+4.5+i*8}" width="4" height="4" fill="#444"></rect>' for i in range(n))
    return f'<span style="display:block;position:relative;width:{W}px;height:{H}px;margin:0 auto;background:#fff;outline:1px solid #cfcfcf;overflow:hidden">{img(art,f"position:absolute;left:0;top:12px;width:{W}px;height:100px;object-fit:cover;opacity:.6")}<svg width="{W}" height="{H}" aria-hidden="true" style="position:absolute;left:0;top:0">{o}</svg></span>'
PL=[('Standard',[('top',3),('bottom',7)],'neuron-clear',None),('Tracing',[('top',3),('bottom',7)],'micro',None),('Minimal',[('full',0),('mid',4)],'neuron-clear',None),('Sketching',[('top',2),('left',6),('bottom',5)],'mug-clear',None),('Painting',[('top',3),('strip',0),('bottom',6)],'hills',DUSK),('Diagrams',[('top',4),('strip',0),('bottom',7)],'street',PALS[2][1])]
def plc(n,b,a,p,on=False):return f'<button role="radio" aria-checked="{"true" if on else "false"}" style="text-align:left"><span style="display:block;padding:7px 0;background:var(--desk);outline:{"2px solid var(--ink)" if on else "1px solid var(--rule)"}">{pmini(b,a,p)}</span><span style="display:flex;align-items:center;height:28px;font-size:14px;{"font-weight:500" if on else ""}">{n}</span></button>'
board('PhoneLayouts','S7 · Phone, layouts',390,844,pt('Layouts',g('chevron-left','Back',False,'PhoneLayout.dc.html'),g('bookmark-plus','Save this layout'))+f'<main role="radiogroup" aria-label="Layouts" style="height:716px;overflow:hidden;box-sizing:border-box;padding:12px 16px 0"><div>{hand(1,True)}</div><div style="margin:8px 0 12px">{big(chips("Show",["Ready-made","Saved by you"],0))}</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">{"".join(plc(*l,on=l[0]=="Minimal") for l in PL)}</div></main><div style="position:absolute;left:0;right:0;bottom:0;padding:12px 16px 20px;background:var(--paper);border-top:1px solid var(--rule)"><a class="pri" href="PhoneMinimal.dc.html" style="width:100%;height:44px">Use Minimal</a></div>',inter=True)
# the same four views as the desktop Colour panel, 44 px tall
ctabs=lambda gap,on='Palettes':f'<nav aria-label="Colour views" class="r" style="gap:{gap}px;padding:0 16px;border-bottom:1px solid var(--rule)">'+''.join(f'<a href="#" {"aria-current=page " if n==on else ""}class="t" style="display:flex;align-items:center;height:44px;font-size:14px;{TABS(n==on)}">{n}</a>' for n in('Wheel','Sliders','Harmony','Palettes'))+'</nav>'
nowcol='<div role="img" aria-label="New and previous colour" style="display:flex;width:88px;height:44px"><span style="flex:1;background:#a85c44"></span><span style="flex:1;background:#566a8c"></span></div><input aria-label="Hex" value="#A85C44" style="width:96px;font-size:16px;height:44px;border-bottom:1px solid var(--rule)"><span style="flex:1"></span>'
def pprow(n,c,f,on=False):return f'<div class="r lg" style="height:80px;border-bottom:1px solid var(--rule-s);padding:0 4px 0 16px;gap:4px;{SELW if on else ""}"><button aria-label="Use {n}" aria-pressed="{"true" if on else "false"}" style="flex:1;text-align:left;min-width:0"><span style="display:block;font-size:14px;line-height:18px;margin-bottom:8px;{"font-weight:500" if on else ""}">{n}</span><span style="display:flex">{"".join(f"""<span style="flex:1;height:28px;background:{x}"></span>""" for x in c)}</span></button>{star(n,f)}</div>'
board('PhonePalettes','S8 · Phone, colour palettes',390,844,ph+pd+'</main>'+f'<div style="position:absolute;inset:0;background:rgb(17 17 17/.28)"></div><section role="dialog" aria-label="Colour" style="position:absolute;left:0;right:0;bottom:0;height:648px;background:var(--paper);border-radius:16px 16px 0 0;overflow:hidden"><div class="r lg" style="padding:8px 6px 0 16px"><h2 class="ttl" style="font-size:18px">Colour</h2><span style="flex:1"></span>{g("x","Close",False,"PhoneDraw.dc.html")}</div>{ctabs(22)}<div class="r lg" style="padding:10px 6px 10px 16px;border-bottom:1px solid var(--rule)">{big(chips("Show",["Favourites","Mine","All"],2,"flex:1;flex-wrap:nowrap"))}{g("search","Search palettes")}{g("plus","New palette")}</div>{"".join(pprow(n,c,f,i==0) for i,(n,c,f,m) in enumerate(PALS[:5]))}<div class="r lg" style="position:absolute;left:0;right:0;bottom:0;height:80px;box-sizing:border-box;gap:12px;padding:0 6px 14px 16px;background:var(--paper);border-top:1px solid var(--rule)">{nowcol}{g("shuffle","Random colour")}{g("pipette","Pick colour")}</div></section>',inter=True)
