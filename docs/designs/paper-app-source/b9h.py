# ---- pages. On touch screens, anything with its own list of sections fills the screen instead of floating over the drawing
import math as _m
PGCSS='.pg .t,.pg .chip{font-size:14px;line-height:20px}.pg input{font-size:16px!important}.pg [aria-haspopup=listbox]{font-size:14px!important}'
def phead(t,right='',back='Main.dc.html'):
    return f'<header class="r lg" style="height:52px;border-bottom:1px solid var(--rule);padding:0 16px 0 8px;box-sizing:border-box;background:var(--paper)">{g("chevron-left","Back",False,back)}<h1 class="ttl" style="font-size:17px;margin-left:4px">{t}</h1><span style="flex:1"></span><span class="r" style="gap:2px">{right}</span></header>'
def pside(label,rows,w=232):return f'<nav aria-label="{label}" class="pg" style="width:{w}px;flex-shrink:0;box-sizing:border-box;background:var(--paper-2);border-right:1px solid var(--rule);padding:8px 0">{rows}</nav>'
def prow1(n,h,on,ht=48):return f'<a href="{h}" class="r t" {"aria-current=page " if on else ""}style="height:{ht}px;padding:0 20px;{SELG if on else ""}">{n}</a>'
def tpage(path,title,head,side,body,w=1194,h=834,**k):
    k['css']=PGCSS+k.get('css','');tboard(path,title,head+f'<div style="display:flex;height:{h-52}px">{side}<main class="pg lg" style="flex:1;min-width:0;overflow:hidden">{body}</main></div>',w,h,**k)
tch=lambda s:s.replace('class="chip','style="height:44px;padding:0 16px" class="chip')
ROW='min-height:48px'
tfield=lambda *a:field(*a).replace('height:28px','height:44px')
col=lambda w,x,top=28:f'<div style="width:{w}px;margin:0 auto;padding-top:{top}px">{x}</div>'
sw44=lambda c,on=False,label='':f'<span style="width:44px;height:44px;display:flex;align-items:center;justify-content:center">{swatch(c,28,on,label)}</span>'
# preferences
TPREF=[('Canvas','TabletPref.dc.html'),('Buttons and menus','TabletButtons.dc.html'),('Pen and touch','TabletPen.dc.html'),('Shortcuts','#'),('Appearance','#'),('Storage','#'),('Backup','#')]
tprefnav=lambda on,w=208:pside('Preferences',''.join(prow1(n,h,n==on) for n,h in TPREF),w)
LINES=(('#b4bcc6','Grey'),('#8fb0d6','Blue'),('#9cc3a5','Green'),('#e3a79b','Red'))
def paperbody(w,phone=False):
    gp=12 if phone else 18;t=(w-3*gp)//4;hw=w if phone else (w-40)//2
    sl_=[taper("Spacing","7.5 mm",38,hw,kind="line",lg=True),taper("Strength","45%",45,hw,kind="line",lg=True)]
    return f'''<div class="cap" style="margin-bottom:10px">Paper for new canvases</div>{pk(t,round(t*(.86 if phone else .68)),16 if phone else 20,gp)}
<div style="opacity:{{{{ dm }}}};margin-top:{18 if phone else 22}px">{('<div style="height:4px"></div>').join(sl_) if phone else f'<div style="display:flex;gap:40px">{"".join(sl_)}</div>'}
<div class="r" style="{ROW};margin-top:4px"><span class="t" style="flex:1">Line colour</span>{"".join(sw44(c,i==0,n) for i,(c,n) in enumerate(LINES))}<span style="margin-right:-12px;display:flex">{g("palette","Choose a colour")}</span></div>
{sw("Scale with the canvas",True,ROW)}{sw("Snap to the lines",False,ROW)}{sw("Show in exports",False,ROW)}</div>
<div style="border-top:1px solid var(--rule);margin-top:12px;padding-top:18px"><div class="cap" style="margin-bottom:10px">New canvas opens with</div>{tch(chips("New canvas opens with",["Last one used","Squiggle","Blot","Other half","Nothing"],0))}</div>'''
PGRID=dict(css=PKCSS,live={**PK0,'p1':'pk','p2':'pk on'},script=PSET%2)
tpage('TabletPref','R24 · Tablet, preferences',phead('Preferences'),tprefnav('Canvas'),col(720,paperbody(720)),**PGRID)
def tge(n,v):return f'<div class="r" style="justify-content:space-between;height:52px;border-bottom:1px solid var(--rule-s)"><span class="t">{n}</span><div style="width:168px">{select(n,v,line=False)}</div></div>'
penbody=sw("Draw with the pen only",True,ROW)+sw("Show brush outline",True,ROW)+'<div class="cap" style="margin:18px 0 4px">Gestures</div>'+tge("Two-finger tap","Undo")+tge("Three-finger tap","Redo")+tge("Touch and hold","Pick colour")+tge("Pen double tap","Eraser")+tge("Pen button","Quick menu")
# buttons and menus: the picture shows the tablet, tools in one column at the left
def tpreview(sel):
    q=sel=='Quick menu'
    s='<svg width="336" height="234" role="img" aria-label="Small picture of the drawing screen with each bar in its place" style="position:absolute;inset:0"><path d="M0 15.5H336" stroke="#e5e5e5"></path>'
    s+=mbar(262,2,9,seps=(6,),on=sel=='Top bar').replace('stroke="#cfcfcf"','stroke="none"')
    if not q:s+=dock(124,22,88,12)+dock(318,84,12,82)+dock(124,216,88,12)
    s+=mbar(6,84,11,v=True,seps=(6,),on=sel=='Drawing tools')
    if q:s+='<circle cx="168" cy="124" r="33" fill="#fff" stroke="#111"></circle><circle cx="168" cy="124" r="8" fill="#a85c44"></circle>'+''.join(f'<rect x="{168+22*_m.cos(_m.radians(-90+60*i))-2:.1f}" y="{124+22*_m.sin(_m.radians(-90+60*i))-2:.1f}" width="4" height="4" fill="#111"></rect>' for i in range(6))
    return f'<div style="position:relative;width:336px;height:234px;background:var(--desk);outline:1px solid var(--rule);overflow:hidden"><span style="position:absolute;left:0;top:0;width:100%;height:15px;background:#fff"></span><span style="position:absolute;left:32px;top:40px;width:272px;height:170px;background:#fff;outline:1px solid var(--rule)">{img("neuron-clear","width:252px;height:170px;margin:0 auto;opacity:.45")}</span>{s}</svg></div>'
TBARS=[('Drawing tools','Left','TabletButtons.dc.html'),('Top bar','Top right','#'),('Colour strip','Hidden','#')]
TMENUS=[('Quick menu','Pen button','TabletQuick.dc.html'),('Layer menu','Layers panel','TabletLayerMenu.dc.html'),('More menu','Top bar','#')]
tpick=lambda items,sel:''.join(f'<a href="{h}" {"aria-current=true " if n==sel else ""}class="r t" style="height:44px;padding:0 12px;{SELW if n==sel else ""}"><span style="flex:1">{n}</span><span class="cap" style="font-weight:400">{p}</span></a>' for n,p,h in items)
def tcolA(sel):
    return f'''<div style="width:384px;flex-shrink:0;box-sizing:border-box;border-right:1px solid var(--rule);padding:16px 24px"><div class="r" style="margin-bottom:8px;gap:4px"><a href="TabletLayouts.dc.html" class="r t" style="flex:1;height:44px;box-sizing:border-box;border:1px solid var(--rule);padding:0 10px 0 12px;gap:8px"><span class="cap">Layout</span><span style="flex:1;color:var(--ink);font-weight:500">Standard</span>{ic("chevron-right",16)}</a><span style="margin-right:-12px;display:flex">{g("bookmark-plus","Save this layout")}</span></div><div style="margin-bottom:12px">{hand(1,True)}</div>{tpreview(sel)}
<div class="cap" style="margin:16px 0 4px">Bars</div>{tpick(TBARS,sel)}<div class="cap" style="margin:12px 0 4px">Menus</div>{tpick(TMENUS,sel)}</div>'''
thd=lambda t:f'<div class="r" style="height:44px"><h2 class="ttl" style="font-size:17px;flex:1">{t}</h2><span style="margin-right:-12px;display:flex">{RST}</span></div>'
def tlrow(i,n,act):
    if i is None:return '<div class="r" style="height:14px"><span style="flex:1;height:1px;background:var(--rule)"></span></div>'
    s='<span style="width:18px;height:18px;background:#a85c44"></span>' if n=='Colour' else szi(20) if i=='size' else ic(i,20)
    return f'<div class="r" style="height:44px;gap:10px"><button aria-label="Move {n}" title="Drag to move" style="display:flex;color:var(--ink-3);cursor:grab">{ic("grip-vertical",18)}</button><span style="display:flex;width:20px;justify-content:center;color:var(--ink)">{s}</span><span class="t" style="flex:1;color:var(--ink);white-space:nowrap">{n}</span><span style="margin-right:-12px;display:flex">{g("minus","Take "+n+" off") if act=="-" else g("plus","Add "+n)}</span></div>'
tcols=lambda a,on,b,off:f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:10px"><div><div class="cap" style="padding-bottom:6px;border-bottom:1px solid var(--rule)">{a}</div>{"".join(tlrow(i,n,"-") for i,n in on)}</div><div><div class="cap" style="padding-bottom:6px;border-bottom:1px solid var(--rule)">{b}</div>{"".join(tlrow(i,n,"+") for i,n in off)}</div></div>'
def tbuttons(path,title,sel,b):
    tpage(path,title,phead('Preferences',rowbtn(ic("move",16)+'Arrange buttons','sec','','Arrange.dc.html')),tprefnav('Buttons and menus'),f'<div style="display:flex;height:100%">{tcolA(sel)}<div style="flex:1;min-width:0;padding:12px 32px 0 28px;box-sizing:border-box">{b}</div></div>')
tbuttons('TabletButtons','R25 · Tablet, preferences, buttons','Drawing tools',f'''{thd("Drawing tools")}<div class="r" style="gap:32px;align-items:flex-end;margin-top:4px"><div style="flex:1">{lbl("Position",select("Position","Left, middle"))}</div>{lbl("Button size",tch(chips("Button size",["Small","Medium","Large"],2,"flex-wrap:nowrap")))}</div>
<div style="margin-top:6px">{sw("Show names under buttons",False,"min-height:44px")}{sw("Hide while drawing",True,"min-height:44px")}</div>{tcols("On the bar",ON,"Not in use",OFF)}''')
tdial=dial.replace('width:280px;height:280px','width:280px;height:280px')
topts='<div role="radiogroup" aria-label="Button for this spot" style="display:grid;grid-template-columns:1fr 1fr;gap:0 24px">'+''.join(f'<button role="radio" aria-checked="{"true" if on else "false"}" class="r t" style="gap:12px;height:44px;padding:0 12px;text-align:left;{SELW if on else ""}">{ic(i,20)}{n}</button>' for i,n,on in OPT)+'</div>'
tbuttons('TabletQuick','R26 · Tablet, preferences, quick menu','Quick menu',f'''{thd("Quick menu")}<div class="r" style="gap:32px;align-items:flex-end;margin:4px 0 24px"><div style="flex:1">{lbl("Opens with",select("Opens with","Pen button"))}</div>{lbl("Spots",tch(chips("Spots",["4","6","8"],1)))}</div>{tdial}<div style="margin-top:24px">{topts}</div>''')
tbuttons('TabletLayerMenu','R27 · Tablet, preferences, layer menu','Layer menu',f'{thd("Layer menu")}<div>{sw("Show icons",True,"min-height:44px")}</div>{tcols("In the menu",MON,"Not in use",MOFF)}')
tpage('TabletPen','R28 · Tablet, preferences, pen and touch',phead('Preferences'),tprefnav('Pen and touch'),col(720,penbody,16))
tpage('TabletPrefUpright','R29 · Tablet, preferences, upright',phead('Preferences'),tprefnav('Canvas'),col(562,paperbody(562)),834,1194,**PGRID)
# new canvas
tpl_=''.join(f'<button class="r" aria-pressed="{"true" if n=="A4" else "false"}" style="width:100%;height:60px;gap:16px;padding:0 20px;text-align:left;{SELG if n=="A4" else "color:var(--ink-2)"}"><span style="width:40px;display:flex;justify-content:center"><span style="width:{w}px;height:{h}px;border:1px solid currentColor;box-sizing:border-box"></span></span><span style="flex:1;font-size:14px">{n}</span><span class="cap" style="font-weight:400">{d}</span></button>' for n,d,w,h in pres)+f'<button class="r t" style="gap:16px;height:60px;padding:0 20px;width:100%"><span style="width:40px;display:flex;justify-content:center">{ic("bookmark-plus",20)}</span>Save this size</button>'
tpage('TabletNew','R30 · Tablet, new canvas, size',phead('New canvas',rowbtn('Create','pri','','TabletBlank.dc.html'),'Gallery.dc.html'),pside('Sizes',tpl_,320),col(640,f'''{tch(chips("Kind",["Drawing","Flipbook"],0))}
<div class="r" style="height:236px;justify-content:center;background:var(--desk);margin:20px 0 14px"><div style="position:relative;width:260px;height:184px;background:#fff;outline:1px solid var(--rule);overflow:hidden">{psheets(16)}</div></div>
<div class="r" style="gap:24px;align-items:flex-end">{tfield("Width","297","120px")}{tfield("Height","210","120px")}<div style="width:88px">{select("Unit","mm")}</div><span style="flex:1"></span><span class="r">{g("rectangle-vertical","Portrait")}{g("rectangle-horizontal","Landscape",True)}</span></div>
<div class="r" style="gap:24px;align-items:flex-end;margin-top:14px">{tfield("Resolution","300","264px","dpi")}<span class="cap" style="padding-bottom:14px">3508 × 2480 px</span></div>
<div style="display:flex;gap:40px;margin-top:26px"><div><div class="cap" style="margin-bottom:10px">Paper</div>{pk(72,60,14,12)}</div><div><div class="cap" style="margin-bottom:10px">Colour</div><div class="r" style="height:60px;margin-left:-8px">{sw44("#ffffff",True,"White")}{sw44("#f7f3ea",False,"Cream")}{sw44("#e9ecef",False,"Cool grey")}{sw44("#161616",False,"Black")}<button aria-label="Transparent" title="Transparent" style="width:44px;height:44px;display:flex;align-items:center;justify-content:center"><span style="width:28px;height:28px;border:1px solid var(--rule);box-sizing:border-box;background:conic-gradient(#ddd 25%,#fff 0 50%,#ddd 0 75%,#fff 0) 0 0/10px 10px"></span></button>{g("palette","Choose a colour")}</div></div></div>''',24),css=PKCSS,live={**PK0,'p0':'pk on','p1':'pk','s0':'block','s1':'none'},script=PSET%0)
# brush editor
_W=376;_l=lambda n,v,p,k='line':taper(n,v,p,_W,kind=k,lg=True)
tshape=f'<div class="r" style="gap:12px;margin-bottom:20px">{tips}<span style="display:flex;margin-left:-4px">{g("plus","Add your own shape")}</span></div>'+'<div style="height:10px"></div>'.join((_l('Size','46 px',46,'taper'),_l('Hardness','30%',30),_l('Flow','65%',65),_l('Spacing','8%',8),_l('Roundness','100%',100),_l('Rotation','0°',50,'mid')))+sw('Turn with the stroke',False,ROW+';margin-top:8px')
_br='filter:grayscale(1) brightness(.4)'
tpad=f'<div style="position:relative;flex:1;background:#fff;overflow:hidden">{img("b-watercolour","position:absolute;left:44px;top:56px;width:440px;height:84px;"+_br)}{img("b-watercolour","position:absolute;left:84px;top:270px;width:390px;height:200px;transform:rotate(-24deg);"+_br)}{img("b-watercolour","position:absolute;left:70px;top:600px;width:260px;height:44px;"+_br)}<span style="position:absolute;right:8px;bottom:8px">{g("eraser","Clear")}</span></div>'
tpage('TabletBrushEditor','R31 · Tablet, brush editor',phead('Watercolour',g("copy","Duplicate")+g("share","Export brush")+g("rotate-ccw","Reset"),'Brushes.dc.html'),pside('Brush settings',''.join(prow1(n,'#' if i else 'TabletBrushEditor.dc.html',i==0) for i,(n,_) in enumerate([('Shape',0),('Texture',0),('Pen',0),('Variation',0)])),200),f'<div style="display:flex;height:100%"><div style="width:440px;flex-shrink:0;border-right:1px solid var(--rule);padding:28px 32px;box-sizing:border-box">{tshape}</div>{tpad}</div>')
# export
tfl=''.join(f'<button aria-pressed="{"true" if n=="PNG" else "false"}" class="r" style="width:100%;height:52px;padding:0 20px;text-align:left;{SELG if n=="PNG" else "color:var(--ink-2)"}"><span style="font-size:14px;flex:1">{n}</span><span class="cap" style="font-weight:400">{d}</span></button>' for n,d,_ in KINDS)
tpage('TabletExport','R32 · Tablet, export',phead('Export',rowbtn('Share','sec','margin-right:8px')+rowbtn('Export')),pside('File type',tfl,320),col(640,f'''<div style="background:conic-gradient(#ececec 25%,#fff 0 50%,#ececec 0 75%,#fff 0) 0 0/16px 16px;border:1px solid var(--rule);padding:12px 0;margin-bottom:24px">{img("neuron-clear","width:498px;height:335px;margin:0 auto","Preview with a clear background")}</div>{tch(chips("Export",["Whole drawing","Chosen layers","Selection"],0))}
<div class="r cap" style="justify-content:space-between;margin:22px 0 8px"><span>Size</span><span>6000 × 4000 px</span></div>{tch(chips("Size",["1×","2×","3×"],1))}<div style="margin-top:14px">{sw("Clear background",True,ROW)}{sw("Leave out traced pictures",True,ROW)}</div>'''))
# palette library
def tln(i,n,k,on=False):return f'<button class="r t" {"aria-current=page " if on else ""}style="width:100%;height:44px;padding:0 20px;gap:12px;text-align:left;{SELG if on else ""}">{ic(i,18) if i else ""}<span style="flex:1">{n}</span><span class="cap" style="font-weight:400">{k}</span></button>'
tlib=f'<div style="padding:8px 16px 12px"><a class="sec" href="#" style="width:100%;height:44px;font-size:14px!important">{ic("plus",16)}New palette</a></div>'+tln('swatch-book','All palettes',46,True)+tln('star','Favourites',4)+tln('user-round','Mine',5)+'<div class="cap" style="padding:16px 20px 4px">Ready-made</div>'+''.join(tln('',n,k) for n,k in(('Colour-blind safe',6),('Charts and figures',8),('Skin tones',5),('Landscape',7),('Pastel',4),('Bright',5),('Greys',3),('Print',3)))
tpc=lambda *a,**k:pcard(*a,**k).replace('height:52px','height:72px').replace('height:32px;margin-top:2px;margin-right:-6px','height:44px;margin-right:-12px')
tpage('TabletLibrary','R33 · Tablet, palette library',phead('Palettes',g("search","Search palettes")+g("image-plus","Palette from a picture")+g("import","Import palettes")+VR+rowbtn('Show on canvas','sec','margin:0 8px 0 6px','#')+rowbtn('Use Okabe-Ito','pri','','TabletPalettes.dc.html'),'TabletPalettes.dc.html'),pside('Palette groups',tlib,248),f'<div style="padding:28px 32px 0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 28px">{"".join(tpc(*p,on=p[0]=="Okabe-Ito") for p in PALS)}</div>')
# templates
tpage('TabletTemplates','R34 · Tablet, templates',phead('Templates',rowbtn('Use four panels','pri','','TabletBlank.dc.html'),'TabletBlank.dc.html'),'',f'<div role="radiogroup" aria-label="Templates" style="padding:12px 64px 0"><div class="r" style="justify-content:space-between;margin-bottom:6px"><span class="cap">Ready-made</span><div style="width:230px">{sw("Leave lines out of exports",True,"min-height:44px")}</div></div>{g4("".join(tcell(k,n,k=="panels") for k,n in TPL)).replace("row-gap:8px","row-gap:14px")}<div class="cap" style="margin:18px 0 10px">Saved by you</div>{g4(tcell("two","Thesis, two panels")+tnew4)}</div>')
# phone: the list first, then one page for each row
PPREF=[('Canvas','PhonePrefPaper.dc.html'),('Arrange buttons','PhoneLayout.dc.html'),('Pen and touch','PhonePrefPen.dc.html'),('Appearance','#'),('Storage','#'),('Backup','#')]
def ppage(path,title,t,back,body,**k):
    k['css']=PGCSS+k.get('css','');board(path,title,390,844,pt(t,g('chevron-left','Back',False,back))+f'<main class="pg lg" style="height:792px;overflow:hidden">{body}</main>',inter=True,**k)
ppage('PhonePref','S23 · Phone, preferences','Preferences','PhoneMore.dc.html',''.join(f'<a href="{h}" class="r" style="height:52px;padding:0 16px;border-bottom:1px solid var(--rule-s);font-size:14px"><span style="flex:1">{n}</span><span style="display:flex;color:var(--ink-3)">{ic("chevron-right",16)}</span></a>' for n,h in PPREF))
ppage('PhonePrefPaper','S24 · Phone, preferences, canvas','Canvas','PhonePref.dc.html',f'<div style="padding:16px 16px 0">{paperbody(358,True)}</div>',**PGRID)
ppage('PhonePrefPen','S25 · Phone, preferences, pen and touch','Pen and touch','PhonePref.dc.html',f'<div style="padding:8px 16px 0">{penbody}</div>')
