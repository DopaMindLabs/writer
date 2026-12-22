# ---- arranging buttons, bars and menus
LH='.lay .g{color:var(--ink-3)}'
def mbar(x,y,n,v=False,on=False,gap=7,seps=(),kind='sq'):
    """tiny drawing of a bar for the preview"""
    L=n*gap+4;w,h=(12,L) if v else (L,12)
    f,k=('#111','#fff') if on else ('#fff','#8a8a8a')
    dots=''.join(f'<rect x="{x+4 if v else x+4+i*gap}" y="{y+4+i*gap if v else y+4}" width="4" height="4" fill="{k}"></rect>' for i in range(n) if i not in seps)
    return f'<rect x="{x}.5" y="{y}.5" width="{w}" height="{h}" fill="{f}" stroke="{"#111" if on else "#cfcfcf"}"></rect>{dots}'
def dock(x,y,w,h):return f'<rect x="{x}.5" y="{y}.5" width="{w}" height="{h}" fill="none" stroke="#bdbdbd" stroke-dasharray="3 3"></rect>'
def preview(sel):
    q=sel=='Quick menu'
    dial='<circle cx="196" cy="118" r="33" fill="#fff" stroke="#111"></circle><circle cx="196" cy="118" r="8" fill="#a85c44"></circle>'+''.join(f'<rect x="{196+22*M.cos(M.radians(-90+60*i))-2:.1f}" y="{118+22*M.sin(M.radians(-90+60*i))-2:.1f}" width="4" height="4" fill="#111"></rect>' for i in range(6))
    s=f'<svg width="392" height="236" role="img" aria-label="Small picture of the drawing screen with each bar in its place" style="position:absolute;inset:0"><path d="M0 14.5H392" stroke="#e5e5e5"></path>'
    if not q:s+=dock(152,20,88,12)+dock(374,74,12,88)+dock(8,217,60,12)
    s+=mbar(322,1,9,seps=(6,),on=sel=='Top bar').replace('stroke="#cfcfcf"','stroke="none"')
    s+=mbar(6,92,7,True,on=sel=='Size and opacity')+mbar(160,217,10,seps=(6,),on=sel=='Drawing tools')+mbar(344,217,5,on=sel=='Zoom')
    return f'<div style="position:relative;width:392px;height:236px;background:var(--desk);outline:1px solid var(--rule);overflow:hidden"><span style="position:absolute;left:0;top:0;width:100%;height:14px;background:#fff"></span><span style="position:absolute;left:62px;top:36px;width:268px;height:172px;background:#fff;outline:1px solid var(--rule)">{img("neuron-clear","width:256px;height:172px;margin:0 auto;opacity:.45")}</span>{s}{dial if q else ""}</svg></div>'
BARS=[('Drawing tools','Bottom','ToolLayout.dc.html'),('Size and opacity','Left','#'),('Top bar','Top right','#'),('Zoom','Bottom right','#'),('Colour strip','Hidden','#')]
MENUS=[('Quick menu','Pen button','MenuLayout.dc.html'),('Layer menu','Layers panel','LayerMenuLayout.dc.html'),('More menu','Top bar','#')]
def pick(items,sel):
    return ''.join(f'<a href="{h}" {"aria-current=true " if n==sel else ""}class="r t" style="height:32px;padding:0 12px;{"background:var(--ink);color:var(--paper)" if n==sel else ""}"><span style="flex:1">{n}</span><span style="font-size:12px;opacity:.75">{p}</span></a>' for n,p,h in items)
hand=lambda on=1,lg=False:f'<div class="r" style="justify-content:space-between;{"height:44px;font-size:14px" if lg else "height:28px"}"><span class="{"" if lg else "t"}">Drawing hand</span>{chips("Drawing hand",["Left","Right"],on,"flex-wrap:nowrap").replace(chr(34)+"chip",chr(34)+"chip") if not lg else chips("Drawing hand",["Left","Right"],on,"flex-wrap:nowrap").replace("<button ","<button style=\"height:44px;padding:0 18px\" ")}</div>'
def colA(sel):
    return f'''<div style="width:440px;flex-shrink:0;box-sizing:border-box;border-right:1px solid var(--rule);padding:20px 24px">
<div class="r" style="justify-content:space-between;margin-bottom:14px"><a href="Layouts.dc.html" class="r t" style="flex:1;height:32px;box-sizing:border-box;border:1px solid var(--rule);padding:0 10px 0 12px;gap:8px;margin-right:8px"><span class="cap">Layout</span><span style="flex:1;color:var(--ink);font-weight:500">Standard</span>{ic("chevron-down",14)}</a>{g("bookmark-plus","Save this layout")}</div><div style="margin-bottom:14px">{hand()}</div>{preview(sel)}
<div class="cap" style="margin:18px 0 6px">Bars</div>{pick(BARS,sel)}<div class="cap" style="margin:14px 0 6px">Menus</div>{pick(MENUS,sel)}</div>'''
def shell(path,title,sel,colB):
    board(path,title,1080,816,f'''<div role="dialog" aria-label="Buttons and menus" class="c" style="height:100%"><div style="padding:14px 16px 14px 20px;border-bottom:1px solid var(--rule)">{hd("Preferences",g("x","Close",False,"Main.dc.html"),"h1")}</div>
<div style="display:flex;flex:1;min-height:0">{prefnav("Buttons and menus")}{colA(sel)}<div style="flex:1;min-width:0;padding:20px 24px;box-sizing:border-box">{colB}</div></div>
<div class="r" style="gap:10px;padding:14px 20px;border-top:1px solid var(--rule)"><button class="sec">Reset</button><span style="flex:1"></span><a class="sec" href="Arrange.dc.html">{ic("move",14)}Arrange buttons</a><a class="pri" href="Main.dc.html">Done</a></div></div>''',inter=True)
SWA='<span style="width:14px;height:14px;margin:1px;background:#a85c44"></span>'
def lrow(i,n,act,h=34):
    if i is None:return f'<div class="r" style="height:18px;gap:8px"><span style="width:14px"></span><span style="flex:1;height:1px;background:var(--rule)"></span><span style="width:28px"></span></div>'
    a=g('minus','Take '+n+' off') if act=='-' else g('plus','Add '+n)
    return f'<div class="r" style="height:{h}px;gap:8px"><button aria-label="Move {n}" title="Drag to move" style="color:var(--ink-3);display:flex;cursor:grab;width:14px">{ic("grip-vertical",14)}</button><span style="display:flex;color:var(--ink)">{SWA if n=="Colour" else ic(i,16)}</span><span class="t" style="flex:1;color:var(--ink)">{n}</span>{a}</div>'
ON=[('brush','Brush'),('eraser','Eraser'),('lasso','Select'),('shapes','Shapes'),('paint-bucket','Fill'),('type','Text'),(None,''),('square','Colour'),(None,''),('undo-2','Undo'),('redo-2','Redo')]
OFF=[('pipette','Pick colour'),('hand','Move canvas'),('flip-vertical-2','Flip view'),('spline','Steady'),('ruler','Guides'),('layers','Layers'),('image-plus','Add picture'),('blocks','Elements'),('message-square-text','Annotate'),('focus','Focus'),('separator-vertical','Divider')]
lbl=lambda l,x:f'<div><div class="cap" style="margin-bottom:6px">{l}</div>{x}</div>'
colB=f'''{hd("Drawing tools")}
<div class="r" style="gap:24px;align-items:flex-end;margin-top:14px"><div style="width:180px">{lbl("Position",select("Position","Bottom, centre"))}</div>{lbl("Button size",chips("Button size",["Small","Medium","Large"],0,"flex-wrap:nowrap"))}</div>
<div style="margin-top:10px">{sw("Show names under buttons",False)}{sw("Hide while drawing",True)}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:12px"><div><div class="cap" style="padding-bottom:6px;border-bottom:1px solid var(--rule)">On the bar</div>{"".join(lrow(i,n,"-") for i,n in ON)}</div><div><div class="cap" style="padding-bottom:6px;border-bottom:1px solid var(--rule)">Not in use</div>{"".join(lrow(i,n,"+") for i,n in OFF)}</div></div>'''
shell('ToolLayout','O2 · Preferences, buttons','Drawing tools',colB)
# quick menu
its=[('undo-2','Undo'),('pipette','Pick colour'),('eraser','Eraser'),('lasso','Select'),('hand','Move canvas'),('flip-vertical-2','Flip view')]
R=94;D=280
dial=f'<div role="group" aria-label="Quick menu spots" style="position:relative;width:{D}px;height:{D}px;border-radius:50%;border:1px solid var(--rule);box-sizing:border-box;margin:0 auto">'
for i,(n,l) in enumerate(its):
    a=M.radians(-90+60*i);x=D/2+R*M.cos(a);y=D/2+R*M.sin(a);on=l=='Flip view'
    dial+=f'<button aria-label="{l}" aria-pressed="{"true" if on else "false"}" style="position:absolute;left:{x-38:.0f}px;top:{y-24:.0f}px;width:76px;height:48px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;{"background:var(--ink);color:var(--paper)" if on else "color:var(--ink)"}">{ic(n,18)}<span style="font-size:12px;line-height:16px;white-space:nowrap">{l}</span></button>'
dial+=f'<span role="img" aria-label="Colour" style="position:absolute;left:{D/2-22}px;top:{D/2-22}px;width:44px;height:44px;border-radius:50%;background:#a85c44"></span></div>'
OPT=[('flip-vertical-2','Flip view',1),('brush','Last brush',0),('redo-2','Redo',0),('ruler','Guides',0),('layers','Layers',0),('scan','Fit canvas',0),('image-plus','Add picture',0),('circle-slash-2','Leave empty',0)]
opts='<div role="radiogroup" aria-label="Button for this spot" style="display:grid;grid-template-columns:1fr 1fr;gap:0 16px">'+''.join(f'<button role="radio" aria-checked="{"true" if on else "false"}" class="r t" style="gap:10px;height:32px;padding:0 10px;text-align:left;{"background:var(--ink);color:var(--paper)" if on else "color:var(--ink)"}">{ic(i,16)}{n}</button>' for i,n,on in OPT)+'</div>'
colB=f'''{hd("Quick menu")}
<div class="r" style="gap:24px;align-items:flex-end;margin:14px 0 16px"><div style="width:196px">{lbl("Opens with",select("Opens with","Pen button"))}</div>{lbl("Spots",chips("Spots",["4","6","8"],1))}</div>
{dial}<div style="margin-top:16px">{opts}</div>'''
shell('MenuLayout','O3 · Preferences, quick menu','Quick menu',colB)
MON=[('pencil','Rename'),('copy','Duplicate'),('palette','Colour label'),(None,''),('blocks','Save as element'),('share','Export layer'),(None,''),('corner-left-down','Clip to layer below'),('circle-dashed','Mask selection'),('arrow-down-to-line','Merge down'),(None,''),('flip-vertical-2','Flip across'),('flip-horizontal-2','Flip down'),(None,''),('eraser','Clear'),('trash-2','Delete')]
MOFF=[('lock','Lock layer'),('eye-off','Hide other layers'),('arrow-up-to-line','Move to top'),('folder-plus','Put in a group'),('scan','Select contents'),('contrast','Invert colours'),('separator-horizontal','Divider')]
colB=f'''{hd("Layer menu")}<div style="margin-top:8px">{sw("Show icons",True)}{sw("Show keyboard shortcuts",True)}</div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:12px"><div><div class="cap" style="padding-bottom:6px;border-bottom:1px solid var(--rule)">In the menu</div>{"".join(lrow(i,n,"-") for i,n in MON)}</div><div><div class="cap" style="padding-bottom:6px;border-bottom:1px solid var(--rule)">Not in use</div>{"".join(lrow(i,n,"+") for i,n in MOFF)}</div></div>'''
shell('LayerMenuLayout','O4 · Preferences, layer menu','Layer menu',colB)
# arrange on the canvas
grip=lambda n,v=False:f'<button aria-label="Move {n}" title="Move {n}" style="display:flex;align-items:center;justify-content:center;color:var(--ink-3);cursor:grab;{"width:28px;height:18px" if v else "width:18px;height:28px"}">{ic("grip-horizontal" if v else "grip-vertical",14)}</button>'
HR='<span aria-hidden="true" style="width:16px;height:1px;background:var(--rule);margin:6px 0"></span>'
vt=grip('drawing tools',True)+''.join(g(i,l,l=='Brush') for i,l,_ in TOOLS)+HR+'<button class="g" aria-label="Colour"><span style="width:16px;height:16px;background:#a85c44"></span></button>'+HR+g('undo-2','Undo')+g('redo-2','Redo')
zone=lambda st,on=False:f'<span style="position:absolute;box-sizing:border-box;border:1px dashed var(--{"ink" if on else "ink-3"});{"background:rgb(17 17 17/.05);" if on else "opacity:.55;"}{st}"></span>'
topg=grip('top bar')+g('ruler','Guides')+g('sliders-horizontal','Adjust')+g('layers','Layers')+VR+g('expand','Full screen')+g('share','Export')+g('ellipsis','More')
zm=grip('zoom')+g('minus','Zoom out')+'<span class="cap" style="width:38px;text-align:center">100%</span>'+g('plus','Zoom in')+VR+g('scan','Fit canvas')
vs=vside(top='50%').replace('padding:8px 2px;gap:8px">','padding:0 2px 8px;gap:4px">'+grip('size and opacity',True).replace('width:28px','width:16px'),1)
OFF2=[o for o in OFF if o[1] not in('Guides','Layers')]+[('asterisk','Symmetry'),('scan-line','Scan a sketch'),('clapperboard','Time-lapse'),('swatch-book','Colour strip')]
tray=''.join(f'<button title="{n}" style="width:88px;height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--ink);cursor:grab">{ic(i,18)}<span class="cap">{n}</span></button>' for i,n in OFF2)
board('Arrange','O5 · Arrange buttons',1440,880,f'''<header class="r" style="height:44px;border-bottom:1px solid var(--rule);padding:0 12px 0 20px;gap:8px;box-sizing:border-box"><h1 class="ttl" style="font-size:15px">Arrange buttons</h1><span style="flex:1"></span>{g("arrow-left-right","Swap sides for the other hand")}{g("undo-2","Undo last move")}{g("rotate-ccw","Reset")}{VR}<a class="sec" href="Main.dc.html" style="height:28px">Cancel</a><a class="pri" href="Main.dc.html" style="height:28px">Done</a></header>
<main style="position:relative;height:724px;background:var(--desk);overflow:hidden"><div style="opacity:.32">{sheet(260,68,860)}</div>
{zone("left:50%;top:16px;width:308px;height:38px;margin-left:-154px")}{zone("left:50%;bottom:16px;width:308px;height:38px;margin-left:-154px")}{zone("left:16px;bottom:16px;width:152px;height:38px")}{zone("right:16px;top:50%;width:38px;height:334px;margin-top:-167px",True)}
<div class="bar" style="right:16px;top:16px;padding-left:0">{topg}</div>{vs}<div class="bar" style="right:16px;bottom:16px;padding-left:0">{zm}</div>
<div role="group" aria-label="Drawing tools, being moved" class="bar c" style="right:74px;top:174px;padding:0 4px 4px;border-color:var(--ink);box-shadow:0 14px 34px rgb(17 17 17/.16)">{vt}</div></main>
<section aria-label="Not in use" class="r" style="height:112px;border-top:1px solid var(--rule);background:var(--paper);box-sizing:border-box;padding:0 20px;gap:4px"><span class="t b" style="width:96px">Not in use</span>{tray}</section>''',inter=True)
# more menu
mm=f'''<section role="menu" aria-label="More" class="pop" style="position:absolute;right:12px;top:8px;width:216px;padding:6px 0"><a href="SearchTools.dc.html" class="r t" style="height:36px;gap:10px;padding:0 14px;color:var(--ink-3);margin-top:-2px">{ic("search",14)}Search</a>{sep}{gi("pencil","Rename")}{gi("copy","Duplicate")}{gi("tag","Tags",False,"Tags.dc.html")}{gi("proportions","Canvas size")}{sep}{gi("image-plus","Add picture",False,"AddPicture.dc.html")}{gi("blocks","Elements",False,"Elements.dc.html")}{gi("flip-vertical-2","Flip view")}{gi("clapperboard","Time-lapse")}{sep}{gi("focus","Focus",False,"FocusStart.dc.html")}{gi("layout-template","Layouts",False,"Layouts.dc.html")}{gi("move","Arrange buttons",False,"Arrange.dc.html")}{gi("settings","Preferences",False,"Preferences.dc.html")}</section>'''
board('MoreMenu','O6 · More menu',1440,880,top(active='More')+desk(sheet(200,28,1040)+vside()+toolbar()+zoom('100%')+mm),inter=True)
# phone
def prow(i,n,act):
    s=f'<span style="width:18px;height:18px;background:#a85c44"></span>' if n=='Colour' else ic(i,20)
    return f'<div class="r lg" style="height:48px;gap:12px;border-bottom:1px solid var(--rule-s);padding-left:16px"><button aria-label="Move {n}" style="display:flex;color:var(--ink-3)">{ic("grip-vertical",18)}</button><span style="display:flex;width:20px;justify-content:center">{s}</span><span style="flex:1;font-size:14px">{n}</span>{g("minus" if act=="-" else "plus","Take "+n+" off" if act=="-" else "Add "+n)}</div>'
POn=[('brush','Brush'),('eraser','Eraser'),('pencil-ruler','More tools'),('square','Colour'),('layers','Layers'),('undo-2','Undo'),('redo-2','Redo')]
POff=[('pipette','Pick colour'),('paint-bucket','Fill'),('type','Text')]
big=lambda s:s.replace('class="chip','style="height:44px;flex:1;padding:0 4px" class="chip')
board('PhoneLayout','S6 · Phone, arrange buttons',390,844,pt('Arrange buttons',g('chevron-left','Back',False,'PhoneDraw.dc.html'),g('rotate-ccw','Reset')+g('check','Done',False,'PhoneDraw.dc.html'))+f'''<main style="height:720px;overflow:hidden;box-sizing:border-box;"><a href="PhoneLayouts.dc.html" class="r" style="height:52px;padding:0 16px;gap:8px;border-bottom:1px solid var(--rule);font-size:14px;box-sizing:border-box"><span style="flex:1">Layout</span><span style="color:var(--ink-3)">Standard</span><span style="display:flex;color:var(--ink-3)">{ic("chevron-right",16)}</span></a><div style="padding:4px 16px;border-bottom:1px solid var(--rule);margin-bottom:12px">{hand(1,True)}</div><div style="padding:0 16px">{big(chips("Bar",["Tools","Size","Top","Menus"],0))}</div><div class="cap" style="padding:12px 16px 4px">On the bar</div>{"".join(prow(i,n,"-") for i,n in POn)}<div class="cap" style="padding:12px 16px 4px">Not in use</div>{"".join(prow(i,n,"+") for i,n in POff)}</main>'''+pbar(),inter=True)
