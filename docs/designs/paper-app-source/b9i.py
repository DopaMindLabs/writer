# ---- menu levels: what each layout shows, what a button opens, what waits in More. One list drives the tables and the menus
IC={'Pen':'pen-tool','Brush':'brush','Smudge':'blend','Eraser':'eraser','Select':'lasso','Shapes':'shapes','Fill':'paint-bucket','Text':'type','Pick colour':'pipette','Annotate':'message-square-text','Elements':'blocks','Undo':'undo-2','Redo':'redo-2','Guides':'ruler','Adjust':'sliders-horizontal','Layers':'layers','Full screen':'maximize-2','Export':'share','Zoom':'scan','Colour strip':'swatch-book','Fit canvas':'scan','More tools':'pencil-ruler'}
TOP5=['Guides','Adjust','Layers','Full screen','Export']
SIX=['Brush','Eraser','Select','Shapes','Fill','Text'];END=['Colour','Size and opacity','Undo','Redo']
SHOW={'Standard':SIX+END+TOP5+['Zoom'],'Tracing':SIX+['Annotate']+END+TOP5+['Zoom'],'Minimal':['Pen','Eraser','Colour','Undo'],
'Sketching':['Brush','Smudge','Eraser','Select']+END+['Guides','Layers','Export'],
'Painting':['Brush','Smudge','Eraser','Fill','Pick colour','Select']+END[1:]+['Colour strip','Adjust','Layers','Export'],
'Diagrams':['Select','Shapes','Text','Elements','Fill','Brush','Eraser']+END[1:]+['Colour strip']+TOP5+['Zoom']}
PSHOW={'Standard':['Brush','Eraser']+END+['Guides','Layers'],'Tracing':['Brush','Eraser','Annotate']+END+['Guides','Layers'],'Minimal':SHOW['Minimal'],
'Sketching':['Brush','Smudge','Eraser']+END+['Layers'],'Painting':['Brush','Smudge','Eraser','Fill']+END[1:]+['Colour strip','Adjust','Layers'],
'Diagrams':['Select','Shapes','Text']+END[1:]+['Colour strip','Guides','Layers']}
PTOOLS={'Standard':['Select','Shapes','Fill','Text'],'Tracing':['Select','Shapes','Fill','Text'],'Diagrams':['Brush','Eraser','Fill','Elements']}
# not on screen and not in More: the panel that holds it
INP={'Pen':'Brushes','Smudge':'Brushes','Pick colour':'Colour','Colour strip':'Colour'}
def where(L,n,ph=False):
    S=(PSHOW if ph else SHOW)[L]
    if n in S:return 'on'
    if ph and n in PTOOLS.get(L,[]):return 'tools'
    if n=='Size and opacity':return 'Pen'
    if n=='Colour':return 'Colour strip'
    if n=='Annotate':return 'Add picture'
    if n in INP:return INP[n]
    return 'more'
OPENS=[('Brush','Brushes'),('Pen','Pen, size and opacity'),('Eraser','Eraser options'),('Select','Selection options'),('Shapes','Shape options'),('Fill','Fill options'),('Text','Text options'),('Smudge','Brushes'),('Pick colour',''),('Annotate','Annotate options'),('Elements','Elements'),('Colour','Colour'),('Size and opacity','Size and opacity'),('Undo',''),('Redo',''),('Guides','Guides'),('Adjust','Adjust'),('Layers','Layers'),('Full screen',''),('Export','Export'),('Zoom',''),('Colour strip','Colour')]
LN=['Standard','Tracing','Minimal','Sketching','Painting','Diagrams']
def lico(n,s=16):return szi(s) if n=='Size and opacity' else f'<span style="display:block;width:{s-2}px;height:{s-2}px;margin:1px;background:#a85c44"></span>' if n=='Colour' else ic(IC[n],s)
def lcell(L,n,ph):
    w=where(L,n,ph);c=lambda x,col,t:f'<span class="r" role="img" aria-label="{t}" title="{t}" style="justify-content:center;color:var(--{col})">{x}</span>'
    if w=='on':return c(lico(n),'ink','On screen')
    if w=='more':return c(ic('ellipsis',16),'ink-3','In More')
    if w=='tools':return c(ic('pencil-ruler',16),'ink-3','In More tools')
    return f'<span class="cap" style="display:block">{w}</span>'
LVCSS='.lv{border-collapse:separate;border-spacing:0;overflow:clip;width:100%;table-layout:fixed}.lv th,.lv td{padding:0;font-weight:400;text-align:center;border-bottom:1px solid var(--rule-s);height:34px;vertical-align:middle}.lv thead th{padding-top:1px;vertical-align:bottom;border-bottom-color:var(--rule);padding-bottom:8px}.lv tbody tr:last-child th,.lv tbody tr:last-child td{border-bottom:0}'
def levels(path,title,h1,ph,pics):
    rows=[(n,o) for n,o in OPENS if not(ph and n=='Zoom')]
    key=lambda i,t:f'<span class="r cap" style="gap:8px;color:var(--ink-2)"><span style="display:flex;color:var(--{"ink" if i=="brush" else "ink-3"})">{ic(i,16)}</span>{t}</span>'
    ks=key('brush','On screen')+(key('pencil-ruler','In More tools') if ph else '')+key('ellipsis','In More')
    hd_=f'<th scope="col" style="width:16%;text-align:left" class="t">Button</th>'+''.join(f'<th scope="col" style="width:11.5%"><span style="display:block;width:max-content;margin:0 auto 8px;outline:1px solid var(--rule)">{pics[L]}</span><span class="t b">{L}</span></th>' for L in LN)+f'<th scope="col" style="width:15%;text-align:left" class="t">Press it to open</th>'
    bd=''.join(f'<tr><th scope="row" style="text-align:left"><span class="r t" style="gap:10px;color:var(--ink)">{lico(n)}{"Zoom, computer only" if n=="Zoom" else n}</span></th>'+''.join(f'<td>{lcell(L,n,ph)}</td>' for L in LN)+f'<td style="text-align:left"><span class="t" style="display:block">{o or "<br>"}</span></td></tr>' for n,o in rows)
    H=(1010 if ph else 1000)
    board(path,title,1440,H,f'<main style="padding:28px 48px 0"><div class="r" style="height:36px;gap:24px;margin-bottom:20px"><h1 class="ttl" style="font-size:24px;flex:1">{h1}</h1>{ks}</div><table class="lv"><thead><tr>{hd_}</tr></thead><tbody>{bd}</tbody></table></main>',inter=True,css=LVCSS)
levels('Levels','O11 · Menu levels, computer and tablet','Computer and tablet',False,{l[0]:mini(144,l[1],l[2],l[3],.6,1.3) for l in LAYS})
levels('LevelsPhone','O12 · Menu levels, phone','Phone',True,{l[0]:pmini(*l[1:]) for l in PL})
# More menu: the buttons a layout leaves out, as icons in their usual order, then the same rows as always
ORDER=SIX+['Redo']+TOP5+['Fit canvas']
def left(L,dev):
    q=[n for n in ORDER if n!='Fit canvas' and where(L,n,dev=='p')=='more']
    return q+(['Fit canvas'] if dev=='d' and 'Zoom' not in SHOW[L] else [])
GO={'Brush':'Brushes','Select':'Selection','Guides':'PaperSwitch','Adjust':'Adjust','Layers':'Layers','Full screen':'FullScreen','Export':'Export'}
PGO={'Brush':'PhoneBrushes','Guides':'PhonePaper'}
def lgrid(L,dev,names=None):
    s,pad=(28,'2px 9px') if dev=='d' else (44,'2px 10px') if dev=='t' else (44,'0 4px')
    to=PGO if dev=='p' else GO
    return f'<div role="group" aria-label="More tools" class="{"" if dev=="d" else "lg"}" style="display:grid;grid-template-columns:repeat(6,{s}px);justify-content:{"start" if dev!="p" else "space-between"};gap:{"4px 18px" if dev=="d" else "0 8px" if dev=="t" else "0"};padding:{pad}">'+''.join(g(IC[n],n,False,to[n]+'.dc.html' if n in to else None).replace('class="g"','class="g" style="color:var(--ink)"') for n in names or left(L,dev))+'</div>'
def moremenu(L,dev):
    if dev=='p':
        b=_re.search(r'<a href="PhoneSearch.*',PMB,_re.S)[0];i=b.index(psep);j=b.index(psep,i+5)
        return b[:i]+psep+lgrid(L,'p')+b[j:]
    m=mm if dev=='d' else tmm
    return m.replace(sep,sep+lgrid(L,dev)+sep,1)
pmr=lambda i,n,h='#':f'<a href="{h}" class="r" style="height:44px;gap:14px;padding:0 16px;font-size:16px"><span style="display:flex;color:var(--ink-2)">{ic(i,20)}</span>{n}</a>'
PMB=pmr('search','Search','PhoneSearch.dc.html')+psep+psep+pmr('pencil','Rename')+pmr('copy','Duplicate')+pmr('tags','Tags','PhoneTags.dc.html')+pmr('proportions','Canvas size')+psep+pmr('image-plus','Add picture','PhoneTrace.dc.html')+pmr('blocks','Elements','PhoneElements.dc.html')+pmr('flip-vertical-2','Flip view')+pmr('clapperboard','Time-lapse','PhoneTimelapse.dc.html')+psep+pmr('focus','Focus','PhoneFocus.dc.html')+pmr('layout-template','Layouts','PhoneLayouts.dc.html')+pmr('move','Arrange buttons','PhoneLayout.dc.html')+pmr('settings','Settings','PhonePref.dc.html')
def fig(a,x,y,w,alt):
    h=round(w*700/1040)
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:#fff;outline:1px solid var(--rule);overflow:hidden">{img(a,"width:102%;height:102%" if a=="hills" else "width:100%;height:100%",alt)}</div>'
MUG='Pencil sketch of a mug';HIL='Painting of blue hills at dusk with an orange sun';STR='Drawing of a corner building in perspective'
def topof(L,title,on=None,more='MoreMenu',dev='d'):
    R=[(IC[n],n,GO[n]+'.dc.html') for n in TOP5 if n in SHOW[L]];k=next((i for i,r in enumerate(R) if r[1] in('Full screen','Export')),len(R))
    R=R[:k]+[None]+R[k:]+[('ellipsis','More',more+'.dc.html')]
    if dev=='d':return top(title,on,R)
    h=tt(title,on);i=h.index('<span style="flex:1">')
    return h[:i]+'<span style="flex:1"></span>'+''.join(VR if x is None else g(x[0],x[1],x[1]==on,x[2]) for x in R)+'</header>'
def sq(c,z):return f'<span style="width:{z}px;height:{z}px;background:{c};border:1px solid rgb(0 0 0/.15);box-sizing:border-box"></span>'
def lbar(L,on,colour,size,dev='d',st='',v=True,pop=''):
    """the tool bar of a layout, in the order of the list"""
    lg=dev!='d';o='';names=[n for n in SHOW[L] if n not in TOP5+['Zoom','Colour strip']]
    for n in names:
        if n in('Colour','Undo') or(n=='Size and opacity' and 'Colour' not in names):o+=HR if v else VR
        if n=='Colour':o+=f'<a class="g" href="Colour.dc.html" aria-label="Colour" title="Colour">{sq(colour,22 if lg else 16)}</a>'
        elif n=='Size and opacity':b=sizebtn(size,bool(pop),lg=lg);o+=f'<span style="position:relative;display:flex">{b}{pop}</span>' if pop else b
        else:o+=g(IC[n],n,n==on,{'Brush':'Brushes.dc.html','Elements':'Elements.dc.html'}.get(n))
    return f'<div role="toolbar" aria-label="Drawing tools" class="bar{" c" if v else ""}{" lg" if lg else ""}" style="{st}">{o}</div>'
def cstrip(cols,on,lg=False,b=16):
    s=''.join(f'<span style="width:44px;height:44px;display:flex;align-items:center;justify-content:center">{swatch(c,32,i==on)}</span>' if lg else swatch(c,28,i==on).replace('flex-shrink:0;','flex-shrink:0;margin:0 3px;') for i,c in enumerate(cols))
    return f'<div role="group" aria-label="Colour strip" class="bar{" lg" if lg else ""}" style="left:50%;transform:translateX(-50%);bottom:{b}px;padding:{"2px 4px" if lg else "6px 6px 6px 8px"}">{s}{VR}{g("chevrons-up-down","Change palette",False,"ColourPalettes.dc.html")}</div>'
OK_=PALS[2][1];LFT='left:16px;top:50%;transform:translateY(-50%)';RGT='right:16px;top:50%;transform:translateY(-50%)'
GR='#4a4a4a'
# computer
INK_C=f'<div style="position:absolute;left:0;top:44px;width:1440px;height:880px;transform:scale(.8);transform-origin:0 0">{note(150,120,1,NOTE)}<div style="position:absolute;left:560px;top:110px;width:860px;height:579px">{img("neuron-clear","width:100%;height:100%","Drawing of a nerve cell")}{labels(860/1040)}</div></div>'
board('MinimalMore','O13 · Minimal, More menu',1440,880,minpage(1440,880,INK_C,f'<div style="position:absolute;left:576px;transform:translateX(-50%);bottom:16px">{mintools()}</div>',more='MinimalLayout.dc.html',mo=True,extra=dk(moremenu('Minimal','d'),288,'position:absolute;right:0;top:44px;bottom:0;border-top:1px solid var(--rule);')),inter=True)
board('Sketching','O14 · Sketching layout in use',1440,880,topof('Sketching','Kitchen mug',more='SketchingMore')+desk(fig('mug',170,46,1100,MUG)+lbar('Sketching','Brush',GR,22,st=LFT)),inter=True)
board('SketchingMore','O15 · Sketching, More menu',1440,880,topof('Sketching','Kitchen mug','More','Sketching')+dkpg(fig('mug',110,90,980,MUG)+lbar('Sketching','Brush',GR,22,st=LFT),moremenu('Sketching','d')),inter=True)
board('PaintingMore','O16 · Painting, More menu',1440,880,topof('Painting','Hills at dusk','More','PaintingLayout')+dkpg(fig('hills',70,60,980,HIL)+lbar('Painting','Brush','',46,st=RGT)+cstrip(DUSK,2),moremenu('Painting','d')),inter=True)
SHO=dict(grp)['Shapes']
board('Diagrams','O17 · Diagrams layout in use',1440,880,topof('Diagrams','Corner building')+desk(fig('street',270,124,900,STR)+lbar('Diagrams','Shapes','',30,st='left:50%;transform:translateX(-50%);top:16px',v=False)+f'<div role="group" aria-label="Shape options" class="bar" style="left:50%;transform:translateX(-50%);top:64px;height:28px">{SHO}</div>'+cstrip(OK_,5)+zoom('87%')),inter=True)
board('SketchingSize','O18 · Sketching, size and opacity open',1440,880,topof('Sketching','Kitchen mug',more='SketchingMore')+desk(fig('mug',170,46,1100,MUG)+lbar('Sketching','Brush',GR,22,st=LFT,pop=sizepanel(size='4 px',pct=22,op=70,colour=GR,px=4,st='position:absolute;left:43px;top:50%;transform:translateY(-50%)'))),inter=True)
# a tool picked from More joins the bar until another tool is chosen
board('MinimalPicked','O19 · Minimal, Shapes picked from More',1440,880,minpage(1440,880,INK_C.replace('top:44px','top:0').replace('scale(.8)','scale(1)'),bl_(mintools().replace(g('pen-tool','Pen',True,'#'),g('pen-tool','Pen',False,'MinimalLayout.dc.html')).replace(g('eraser','Eraser'),g('eraser','Eraser')+g('shapes','Shapes',True)),16)+f'<div role="group" aria-label="Shape options" class="bar" style="left:50%;transform:translateX(-50%);bottom:64px;height:28px">{SHO}</div>',more='MinimalMore.dc.html'),inter=True)
# tablet
TL='left:12px;top:118px'
tboard('TabletSketchingMore','R35 · Tablet, Sketching, More menu',topof('Sketching','Kitchen mug','More','Tablet',dev='t')+dkpg(fig('mug',90,138,752,MUG)+lbar('Sketching','Brush',GR,22,'t',TL),moremenu('Sketching','t'),782,True,328))
tboard('TabletPaintingMore','R36 · Tablet, Painting, More menu',topof('Painting','Hills at dusk','More','Tablet',dev='t')+dkpg(fig('hills',90,100,752,HIL)+lbar('Painting','Brush','',46,'t',TL)+cstrip(DUSK,2,True),moremenu('Painting','t'),782,True,328))
tboard('TabletDiagrams','R37 · Tablet, Diagrams layout in use',topof('Diagrams','Corner building',dev='t')+tdesk(fig('street',150,24,900,STR)+lbar('Diagrams','Shapes','',30,'t',TL)+f'<div role="group" aria-label="Shape options" class="bar lg" style="left:50%;transform:translateX(-50%);bottom:76px">{SHO}</div>'+cstrip(OK_,5,True)))
# phone
def phead_(title,names,more,on=False):return pt(title,g('arrow-left','Gallery',False,'PhoneGallery.dc.html'),''.join(g(IC[n],n,False,PGO.get(n,'')+'.dc.html' if n in PGO else None) for n in names)+g('ellipsis','More',on,more+'.dc.html'))
def pbar_(L,on,colour,size,tools=False):
    names=[n for n in PSHOW[L] if n not in TOP5+['Colour strip']]
    if L in PTOOLS:names.insert(names.index('Size and opacity'),'More tools')
    o=''.join(f'<a class="g" href="PhonePalettes.dc.html" aria-label="Colour">{sq(colour,24)}</a>' if n=='Colour' else sizebtn(size,href='PhoneSizePanel.dc.html',lg=True) if n=='Size and opacity' else g(IC[n],n,n==on or(tools and n=='More tools'),'PhoneTools.dc.html' if n=='More tools' and not tools else 'PhoneDiagrams.dc.html' if n=='More tools' else 'PhoneBrushes.dc.html' if n=='Brush' else None) for n in names)
    return f'<div role="toolbar" aria-label="Drawing tools" class="r lg" style="position:absolute;left:0;right:0;bottom:0;height:72px;padding:0 10px 14px;justify-content:space-between;background:var(--paper);border-top:1px solid var(--rule);box-sizing:border-box">{o}</div>'
def pstrip(cols,on):return f'<div role="group" aria-label="Colour strip" class="r lg" style="position:absolute;left:0;right:0;bottom:71px;height:52px;box-sizing:border-box;padding:0 6px 0 10px;background:var(--paper);border-top:1px solid var(--rule)"><span class="r" style="flex:1;justify-content:space-between">'+''.join(f'<button aria-label="{c}" aria-pressed="{"true" if i==on else "false"}" style="flex:1;height:44px;display:flex;align-items:center;justify-content:center"><span style="width:28px;height:28px;background:{c};border:1px solid rgb(0 0 0/.12);box-sizing:border-box;{"box-shadow:0 0 0 2px var(--paper),0 0 0 3px var(--ink)" if i==on else ""}"></span></button>' for i,c in enumerate(cols))+f'</span>{g("chevrons-up-down","Change palette",False,"PhonePalettes.dc.html")}</div>'
def pcan(a,alt,y=110,h=470,w=640,x=-142,dy=20):return f'<main style="position:relative;height:720px;background:var(--desk);overflow:hidden"><div style="position:absolute;left:15px;top:{y}px;width:360px;height:{h}px;background:#fff;outline:1px solid var(--rule);overflow:hidden"><div style="position:absolute;left:{x}px;top:{dy}px;width:{w}px;height:{round(w*700/1040)}px">{img(a,"width:100%;height:100%",alt)}</div></div></main>'
PMUG=pcan('mug',MUG,w=560,x=-90,dy=50);PHIL=pcan('hills',HIL,60,470,700,-250,0);PSTR=pcan('street',STR,60,470,352,4,116)
sheetmore=lambda L,h,t:psheet(t,h,'',moremenu(L,'p'))
PMIN=minpage(390,844,note(28,84,1,PN)+f'<div style="position:absolute;left:-116px;top:236px;width:640px;height:431px">{img("neuron-clear","width:100%;height:100%","Drawing of a nerve cell")}</div>',bl_(mintools(True),24),True,'PhoneMore.dc.html','PhoneGallery.dc.html')
def pb(path,t,body):board(path,t,390,844,body,inter=True)
pb('PhoneMinimalMore','S26 · Phone, Minimal, More menu',PMIN+sheetmore('Minimal',800,'Pyramidal cells').replace('href="PhoneDraw','href="PhoneMinimal'))
pb('PhoneSketching','S27 · Phone, Sketching layout',phead_('Kitchen mug',['Layers'],'PhoneSketchingMore')+PMUG+pbar_('Sketching','Brush',GR,22))
pb('PhoneSketchingMore','S28 · Phone, Sketching, More menu',phead_('Kitchen mug',['Layers'],'PhoneSketching')+PMUG+sheetmore('Sketching',800,'Kitchen mug').replace('href="PhoneDraw','href="PhoneSketching'))
pb('PhonePainting','S29 · Phone, Painting layout',phead_('Hills at dusk',['Adjust','Layers'],'PhonePaintingMore')+PHIL+pstrip(DUSK,2)+pbar_('Painting','Brush','',46))
pb('PhonePaintingMore','S30 · Phone, Painting, More menu',phead_('Hills at dusk',['Adjust','Layers'],'PhonePainting')+PHIL+sheetmore('Painting',756,'Hills at dusk').replace('href="PhoneDraw','href="PhonePainting'))
pb('PhoneDiagrams','S31 · Phone, Diagrams layout',phead_('Corner building',['Guides','Layers'],'PhoneMore')+PSTR+pstrip(OK_,5)+pbar_('Diagrams','Shapes','',30))
ptl=''.join(f'<button class="c" style="flex:1;align-items:center;justify-content:center;gap:6px;height:72px">{ic(IC[n],22)}<span style="font-size:14px;line-height:18px">{n}</span></button>' for n in PTOOLS['Diagrams'])
pb('PhoneTools','S32 · Phone, Diagrams, More tools open',phead_('Corner building',['Guides','Layers'],'PhoneMore')+PSTR+pabove('More tools',f'<div class="r" style="padding:6px 10px">{ptl}</div>')+pbar_('Diagrams','',"",30,True))
# inside Writer: same four buttons, same More. Page strip closed, page buttons wait in More
WQ=open(f'{ROOT}/InWriter.dc.html').read()
def wshell(main,more):
    b=BODYQ;i=b.index('<div class="r" style="height:40px;padding:0 16px;border-bottom:1px solid var(--rule);gap:2px">')
    row=f'<div class="r" style="height:40px;padding:0 16px;border-bottom:1px solid var(--rule);gap:2px">{g("files","Page thumbnails")}{g("chevron-left","Previous page")}<span class="cap">Page 3 of 3</span>{g("chevron-right","Next page",False,None," disabled style=opacity:.35")}<span style="flex:1"></span>{g("ellipsis","Page actions",more,"InWriterMinimal.dc.html" if more else "InWriterMore.dc.html")}</div>'
    return b[:i]+row+f'<main aria-label="Paper page" style="flex:1;position:relative;overflow:hidden;{RUL}">{main}</main></div></div>'
BODYQ=_re.search(r'<div class="tk"[^>]*>\n(.*)\n</div>\n</x-dc>',_re.sub(r'/_blob/(\w+)',lambda m:'@@'+{v:k for k,v in IDS.items()}[m[1]]+'@@',WQ),_re.S)[1]
WP=f'<span class="hand" style="left:72px;top:30px;font-size:36px;font-weight:600">Pyramidal cells</span><span class="hand" style="left:72px;top:102px;font-size:26px">one apical dendrite, many basal</span><span class="hand" style="left:72px;top:134px;font-size:26px;color:#566a8c">input arrives at the tuft</span><div style="position:absolute;left:210px;top:176px;width:800px;height:538px">{img("neuron-clear","width:100%;height:100%","Drawing of a nerve cell on a ruled page")}{labels(800/1040)}</div>{bl_(mintools(),16)}'
board('InWriterMinimal','Q2 · Inside Writer, Minimal',1440,880,wshell(WP,False),inter=True)
WI=[('lasso','Select'),('redo-2','Redo'),('scan','Fit writing'),('image-plus','Choose photos'),('camera','Take photo'),('file-plus','Blank page')]
wi=''.join(g(i,n).replace('class="g"','class="g" style="color:var(--ink)"') for i,n in WI)
WM=f'<section role="menu" aria-label="Page actions" class="pop" style="position:absolute;right:12px;top:8px;width:260px;padding:6px 0"><div role="group" aria-label="More tools" class="r" style="justify-content:space-between;padding:0 8px">{wi}</div>{sep}{gi("arrow-up","Move earlier")}{gi("arrow-down","Move later")}{sep}{gi("ruler","Guides and input")}{gi("lock","Read-only")}{gi("share","Export")}{gi("import","Import handwriting")}{sep}{gi("layout-template","Layouts",False,"Layouts.dc.html")}{gi("square-arrow-out-up-right","Open in Paper",False,"Main.dc.html")}{sep}{gi("trash-2","Delete page")}</section>'
board('InWriterMore','Q3 · Inside Writer, Minimal, More menu',1440,880,wshell(WP+WM,True),inter=True)
