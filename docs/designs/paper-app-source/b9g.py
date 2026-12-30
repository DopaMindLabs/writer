# ---- size and opacity, one button that opens a panel. Replaces the upright bar
board('SizePanel','A2 · Size and opacity',1440,880,top()+desk(sheet(200,28,1040)+toolbar('Size',pop=sizepanel(st='position:absolute;left:50%;bottom:43px;transform:translateX(-50%)'))+zoom('100%')),inter=True)
tboard('TabletSizePanel','R19 · Tablet, size and opacity',tt()+tdesk(base+tleft('Size',pop=sizepanel(328,lg=True,st='position:absolute;left:59px;top:50%;transform:translateY(-50%)'))))
board('PhoneSizePanel','S20 · Phone, size and opacity',390,844,ph+pd+'</main>'+pabove('Size and opacity',sizepanel(392,lg=True,st='border:0;box-shadow:none;width:auto')).replace('role="dialog" aria-label="Size and opacity" class="pop lg"','class="pop lg"')+pbar('Size'),inter=True)
# ---- Minimal layout: page fills the window, four buttons, everything else in More
INK='#1d1d1d'
def note(x,y,s,lines,col=INK):
    """handwriting on the page: (words, size, gap below)"""
    o='';yy=y
    for t,z,gap in lines:o+=f'<span class="hand" style="left:{x}px;top:{yy}px;font-size:{round(z*s)}px;color:{col}">{t}</span>';yy+=round(gap*s)
    return o
NOTE=[('Pyramidal cells',52,86),('one long dendrite up,',32,40),('many short ones round the base',32,66),('inputs land on the spines',32,40),('axon leaves from below',32,66),('ask: why is the tuft so wide?',32,40)]
cell=lambda x,y,w:f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{round(w*700/1040)}px">{img("neuron-clear","width:100%;height:100%","Drawing of a nerve cell")}{labels(w/1040)}</div>'
MT=[('pen-tool','Pen'),('eraser','Eraser')]
def mintools(lg=False,v=False,pen='#',on='Pen',colour='#161616',pop=''):
    z=22 if lg else 16
    b=g('pen-tool','Pen',True,pen)
    if pop:b=f'<span style="position:relative;display:flex">{b}{pop}</span>'
    return f'<div role="toolbar" aria-label="Drawing tools" class="bar{" lg" if lg else ""}" style="position:relative;{"flex-direction:column" if v else ""}">{b}{g("eraser","Eraser")}<a class="g" href="Colour.dc.html" aria-label="Colour" title="Colour"><span style="width:{z}px;height:{z}px;background:{colour};border:1px solid rgb(0 0 0/.15);box-sizing:border-box"></span></a>{g("undo-2","Undo")}</div>'
def minpage(w,h,body,tools,lg=False,more='MoreMenu.dc.html',back='Gallery.dc.html',mo=False,extra=''):
    ex,ey=(6,4) if w==390 else (8,4) if lg else (12,8)   # same spots as the normal top row
    return f'<main style="position:absolute;inset:0;background:#fff;overflow:hidden">{body}<div class="{"lg" if lg else ""}" style="position:absolute;left:{ex}px;top:{ey}px">{g("arrow-left","Gallery",False,back)}</div><div class="{"lg" if lg else ""}" style="position:absolute;right:{ex}px;top:{ey}px">{g("ellipsis","More",mo,more)}</div>{tools}{extra}</main>'
bl_=lambda x,b:f'<div style="position:absolute;left:50%;transform:translateX(-50%);bottom:{b}px">{x}</div>'
ll_=lambda x:f'<div style="position:absolute;left:12px;top:170px">{x}</div>'   # top button never moves between layouts
board('MinimalLayout','O10 · Minimal layout in use',1440,880,minpage(1440,880,note(150,120,1,NOTE)+cell(560,110,860),bl_(mintools(),16),more='MinimalMore.dc.html'),inter=True)
TN=note(120,96,.92,NOTE)+cell(420,190,770)
tboard('TabletMinimal','R20 · Tablet, Minimal layout',minpage(1194,834,TN,ll_(mintools(True,True,'TabletMinimalPen.dc.html')),True,'TabletMinimalMore.dc.html'))
pens=lambda:f'<div role="radiogroup" aria-label="Pen" class="r" style="gap:6px;margin-bottom:6px">'+''.join(f'<button role="radio" aria-checked="{"true" if i==0 else "false"}" aria-label="{n}" title="{n}" class="r t" style="flex:1;height:44px;justify-content:center;gap:8px;border:1px solid var(--{"ink" if i==0 else "rule"});{"background:var(--ink);color:var(--paper)" if i==0 else "color:var(--ink)"}">{ic(k,18)}{n}</button>' for i,(k,n) in enumerate((('pen-tool','Pen'),('pencil','Pencil'),('highlighter','Marker'))))+'</div>'
tboard('TabletMinimalPen','R21 · Tablet, Minimal, pen pressed again',minpage(1194,834,TN,ll_(mintools(True,True,'TabletMinimal.dc.html',pop=sizepanel(328,'3 px',22,100,'#161616',True,pens(),'position:absolute;left:59px;top:-5px',3))),True,'TabletMinimalMore.dc.html'))
# buttons a layout leaves out sit at the top of More, as icons
HID=[('brush','Brush','TabletBrushes.dc.html'),('lasso','Select','#'),('shapes','Shapes','#'),('paint-bucket','Fill','#'),('type','Text','#'),('redo-2','Redo','#'),('ruler','Guides','TabletPaper.dc.html'),('sliders-horizontal','Adjust','Adjust.dc.html'),('layers','Layers','TabletLayers.dc.html'),('maximize-2','Full screen','FullScreen.dc.html'),('share','Export','Export.dc.html')]
def ngrid(items,dev):
    """buttons a layout leaves out: icon with its name under it. items = (icon, name, link)"""
    c,h,z,f=dict(d=(3,52,16,12),t=(3,64,20,14),p=(4,60,20,13))[dev]
    b=lambda i,n,to:(f'<a href="{to}"' if to else '<button')+f' class="c" style="height:{h}px;align-items:center;justify-content:center;gap:5px;color:var(--ink)">{ic(i,z)}<span style="font-size:{f}px;line-height:16px;color:var(--ink-2)">{n}</span>'+('</a>' if to else '</button>')
    return f'<div role="group" aria-label="More tools" style="display:grid;grid-template-columns:repeat({c},1fr);padding:0 6px">'+''.join(b(*x) for x in items)+'</div>'
hidg=ngrid(HID,'t')
assert tmm.count(sep)==3
mmm=tmm.replace(sep,sep+hidg+sep,1)
tboard('TabletMinimalMore','R22 · Tablet, Minimal, More menu',minpage(1194,834,f'<div style="position:absolute;left:0;top:60px;width:1194px;height:834px;transform:scale(.72);transform-origin:0 0">{TN}</div>',ll_(mintools(True,True,'TabletMinimalPen.dc.html')),True,'TabletMinimal.dc.html',mo=True,extra=dk(mmm,328,'position:absolute;right:0;top:52px;bottom:0;border-top:1px solid var(--rule);')))
PN=[('Pyramidal cells',44,62),('one long dendrite up,',28,34),('many short ones round the base',28,34)]
board('PhoneMinimal','S21 · Phone, Minimal layout',390,844,minpage(390,844,note(28,84,1,PN)+f'<div style="position:absolute;left:-116px;top:236px;width:640px;height:431px">{img("neuron-clear","width:100%;height:100%","Drawing of a nerve cell")}</div>'+note(248,262,1,[('apical tuft',26,0)])+note(216,640,1,[('axon',26,0)]),bl_(mintools(True),24),True,'PhoneMore.dc.html','PhoneGallery.dc.html'),inter=True)
# ---- the only notices: something failed (stays) or something was deleted (goes by itself). Top row, plain words, one button
FAIL="Couldn't save your last changes"
board('SaveFailed','A3 · A change could not be saved',1440,880,top(say=say(FAIL,'Try again'))+desk(sheet(200,28,1040)+toolbar()+zoom('100%')),inter=True)
tboard('TabletSaveFailed','R23 · Tablet, a change could not be saved',tt(say=say(FAIL,'Try again',True))+tdesk(base+tleft()))
board('PhoneSaveFailed','S22 · Phone, a change could not be saved',390,844,ph+pd+'</main>'+'<div class="r" style="position:absolute;left:0;right:0;top:52px;height:52px;box-sizing:border-box;padding:0 16px;background:var(--paper);border-bottom:1px solid var(--rule)">'+say(FAIL,'Try again',True,st='flex:1').replace('<button','<span style="flex:1"></span><button')+'</div>'+pbar(),inter=True)
