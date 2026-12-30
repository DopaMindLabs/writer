# ---- the menu of a tool. It opens from the tools towards the drawing, as one box with them. The layout decides where and how much
def mhd(n,lg=False):return f'<div style="padding:{"14px 16px 6px" if lg else "12px 16px 6px"};font-size:{16 if lg else 14}px;line-height:20px;font-weight:500">{n}</div>'
def mrow(i,n,on=False,lg=False,to=None):
    s=f'width:100%;box-sizing:border-box;height:{44 if lg else 32}px;gap:12px;padding:0 16px;font-size:{16 if lg else 14}px;color:var(--ink);text-align:left;'+('font-weight:500;background:#f3f3f3;box-shadow:inset 1px 0 var(--ink)' if on else '')
    c=f'{i if i[0]=="<" else ic(i,20 if lg else 16)}<span style="white-space:nowrap">{n}</span>'
    return f'<a href="{to}" class="r" style="{s}">{c}</a>' if to else f'<button role="menuitemradio" aria-checked="{"true" if on else "false"}" class="r" style="{s}">{c}</button>'
def szon(b):return _re.sub(r'<a class="g" (href="\w*SizePanel[^>]*?aria-expanded=)"false" style="color:var\(--ink\)"',r'<a class="g on" \1"true" style=""',b)
def m_size(w,lg=False):
    p=_re.search(r'<svg.*?</svg>',sizepanel(w,'12 px',46,80,'#a85c44',lg),_re.S)[0]
    return mhd('Size and opacity',lg)+f'<div style="padding:4px 16px 0">{p}</div>'+msl(w,'12 px',46,80,'#a85c44',lg)
GAP='<div style="height:14px"></div>'
def msw(rows,lg=False):return f'<div class="{"lg" if lg else ""}" style="padding:0 16px">'+''.join(sw(n,o,'min-height:44px' if lg else '') for n,o in rows)+'</div>'
def msl(w,size=None,pct=0,op=None,colour='#111',lg=False,first=None):
    iw=w-32;p=[]
    if first:p.append(taper(*first,iw,kind='line',lg=lg))
    if size:p.append(taper('Size',size,pct,iw,lg=lg))
    if op is not None:p.append(opac(colour,op,iw,lg))
    return f'<div style="padding:2px 16px 14px">'+f'<div style="height:{2 if lg else 8}px"></div>'.join(p)+'</div>'
# third level: what belongs to the chosen row alone opens under it, in line with its word. The black line runs down beside it
def own(on,w,lg=False):
    x=48 if lg else 44;iw=w-x-16;h='min-height:44px' if lg else '';sl_=lambda n,v,p:taper(n,v,p,iw,kind='line',lg=lg);s=lambda n,o=False:sw(n,o,h)
    val=lambda n,c:f'<div class="r t" style="min-height:{44 if lg else 32}px;justify-content:space-between;margin-right:{-12 if lg else -6}px"><span>{n}</span>{c}</div>'
    gap=f'<div style="height:{0 if lg else 4}px"></div>'
    c={'Line':s('Arrow at the start')+s('Arrow at the end',True),'Rectangle':s('Keep square')+gap+sl_('Round corners','8 px',30),'Ellipse':s('Keep round'),'Line by points':s('Curved',True)+s('Join the ends'),
    'Soft edge':sl_('Softness','40%',40),'Flat colour':sl_('Match similar colours','10%',10),'Straight gradient':GRAD(iw),'Round gradient':GRAD(iw),'Similar colour':sl_('How similar','20%',20),
    'Arrow':s('Arrow at the start')+s('Arrow at the end',True),'Number':val('Next number',step('Next number','4')),'Box':sl_('Round corners','0 px',0),'Scale bar':val('Real length',step('Real length','20 µm'))}.get(on)
    return f'<div role="group" aria-label="{on} settings" class="{"lg" if lg else ""}" style="padding:{"0" if lg else "4px"} 16px {"4px" if lg else "8px"} {x}px;background:var(--paper-2);box-shadow:inset 1px 0 var(--ink)">{c}</div>' if c else ''
def GRAD(iw):return f'<div style="padding:6px 0 4px">{swg.replace("width:120px",f"width:{iw}px").replace("margin:0 6px","margin:0")}</div>'
def rows(L,on,w,lg=False,to={}):return ''.join(mrow(i,n,n==on,lg,to.get(n))+(own(n,w,lg) if n==on else '') for i,n in L)
SHAPES=(('slash','Line'),('square','Rectangle'),('ellipse','Ellipse'),('waypoints','Line by points'))
def m_brush(w,size,pct,op,c,on='Pencil',lg=False,n='Brush',all_='Brushes.dc.html'):
    return mhd(n,lg)+''.join(mrow(i,t,t==on,lg) for i,t in(('pen-tool','Ink pen'),('pencil','Pencil'),('brush','Watercolour')))+mrow('ellipsis','All brushes',False,lg,all_)+GAP+msl(w,size,pct,op,c,lg)
def m_shapes(w,size,pct,op,c,lg=False,few=False,on='Rectangle',pair=False):
    # few = Minimal: the shapes, size and opacity, nothing else. pair = Outline and Fill side by side, to keep a phone panel short
    r=''.join(mrow(i,n,n==on,lg) for i,n in SHAPES) if few else rows(SHAPES,on,w,lg)
    both=[('Outline',True),('Fill',False)]
    sh='' if few or on not in('Rectangle','Ellipse') else GAP+(f'<div class="lg" style="padding:0 16px;display:grid;grid-template-columns:1fr 1fr;gap:32px">{"".join(sw(n,o,"min-height:44px") for n,o in both)}</div>' if pair else msw(both,lg))
    return mhd('Shapes',lg)+r+sh+GAP+msl(w,size,pct,op,c,lg)
def m_pen(w,size,pct,op,c,lg=False):return mhd('Pen',lg)+msl(w,size,pct,op,c,lg)
def m_annot(w,on,size,pct,op,c,lg=False,hand=None):
    n1=f'<span style="width:{20 if lg else 16}px;height:{20 if lg else 16}px;border-radius:50%;border:1.5px solid currentColor;box-sizing:border-box;font-size:{12 if lg else 10}px;line-height:{17 if lg else 13}px;font-weight:600;text-align:center">1</span>'
    r=rows((('signature','Freehand'),('tag','Label'),('move-up-right','Arrow'),(n1,'Number'),('square','Box'),('highlighter','Highlight'),('ruler-dimension-line','Scale bar')),on,w,lg,{'Freehand':hand})
    return mhd('Annotate',lg)+r+GAP+msw([('Show annotations',True)],lg)+GAP+msl(w,size,pct,op,c,lg)
def joined(bar,menu,side,st,label,w):
    """side = where the menu opens, seen from the tools"""
    col=side in('above','below');v='' if col else 'flex-direction:column;'
    bar=_re.sub(r'style="[^"]*"',f'style="{v}{"justify-content:center" if col else ""}"',bar,1)
    m=f'<section role="dialog" aria-label="{label}" style="{"" if col else f"width:{w}px;"}flex-shrink:0">{menu}</section>'
    return f'<div class="tm" style="flex-direction:{"column" if col else "row"};align-items:stretch;{st}">'+(m+bar if side in('above','left') else bar+m)+'</div>'
MID='left:50%;transform:translateX(-50%);';VM='top:50%;transform:translateY(-50%)'
OPEN_='closes as soon as you draw'
# computer
board('Diagrams','O17 · Diagrams, Shapes open',1440,880,topof('Diagrams','Corner building')+desk(fig('street',270,124,900,STR)+joined(lbar('Diagrams','Shapes','',30,v=False),m_shapes(336,'3 px',14,100,'#0072b2'),'below',MID+'top:16px','Shapes',336)+cstrip(OK_,5)+zoom('87%')),inter=True)
board('SketchingSize','O18 · Sketching, Brush open',1440,880,topof('Sketching','Kitchen mug',more='SketchingMore')+desk(fig('mug',170,46,1100,MUG)+joined(lbar('Sketching','Brush',GR,22),m_brush(240,'4 px',22,70,GR),'right','left:16px;'+VM,'Brush',240)),inter=True)
board('PaintingBrush','O20 · Painting, Brush open',1440,880,topof('Painting','Hills at dusk',more='PaintingMore')+desk(fig('hills',170,30,1100,HIL)+joined(lbar('Painting','Brush','',46),m_brush(240,'24 px',46,60,DUSK[2],'Watercolour'),'left','right:16px;'+VM,'Brush',240)+cstrip(DUSK,2)),inter=True)
_mp=lambda b,m,l:minpage(1440,880,note(150,120,1,NOTE)+cell(560,110,860),joined(b,m,'above',MID+'bottom:16px',l,240),more='MinimalMore.dc.html')
board('MinimalPen','O21 · Minimal, Pen open',1440,880,_mp(mintools(pen='MinimalLayout.dc.html'),m_pen(240,'3 px',14,100,'#161616'),'Pen'),inter=True)
# a tool picked from More joins the bar until another tool is chosen
_pk=mintools().replace(g('pen-tool','Pen',True,'#'),g('pen-tool','Pen',False,'MinimalLayout.dc.html')).replace(g('eraser','Eraser'),g('eraser','Eraser')+g('shapes','Shapes',True))
board('MinimalPicked','O19 · Minimal, Shapes picked from More',1440,880,_mp(_pk,m_shapes(240,'3 px',14,100,'#161616',few=True),'Shapes'),inter=True)
board('MinimalLayout','O10 · Minimal layout in use',1440,880,minpage(1440,880,note(150,120,1,NOTE)+cell(560,110,860),bl_(mintools(pen='MinimalPen.dc.html'),16),more='MinimalMore.dc.html'),inter=True)
board('SizePanel','A2 · Size and opacity',1440,880,top()+desk(sheet(200,28,1040)+joined(szon(toolbar('Size')),m_size(336),'above',MID+'bottom:16px','Size and opacity',336)+zoom('100%')),inter=True)
board('Annotate','T3 · Annotate a picture',1440,880,top('Cortex slide')+desk(paper(img('micro','width:1040px;height:700px',ALT)+annotated(1040,700,AL,[(108,474),(150,112),(1010,300),(868,672)],(632,396,136,116),(40,656,140,'20 µm'),16))+joined(toolbar('Annotate','#111',tools=PT,size=22),m_annot(366,'Label','2 px',14,100,'#111',hand='AnnotateHand.dc.html'),'above',MID+'bottom:16px','Annotate',366)+zoom('100%')),inter=True)
# tablet: the tools are on the left, so the menu opens to the right
def tj(bar,menu,label,y=118):return joined(bar,menu,'right',f'left:12px;top:{y}px',label,288)
def tstd(active,colour,tools=None,size=46):return _re.search(r'<div role="toolbar".*?</div>',tleft(active,colour,tools,size),_re.S)[0]
tboard('TabletSizePanel','R19 · Tablet, size and opacity',tt()+tdesk(base+tj(szon(tstd('Size','#a85c44')),m_size(288,True),'Size and opacity')))
tboard('TabletMinimalPen','R21 · Tablet, Minimal, Pen open',minpage(1194,834,TN,tj(mintools(True,True,'TabletMinimal.dc.html'),m_pen(288,'3 px',22,100,'#161616',True),'Pen',170),True,'TabletMinimalMore.dc.html'))
tboard('TabletDiagrams','R37 · Tablet, Diagrams, Shapes open',topof('Diagrams','Corner building',dev='t')+tdesk(fig('street',150,24,900,STR)+tj(lbar('Diagrams','Shapes','',30,'t'),m_shapes(288,'3 px',14,100,'#0072b2',True),'Shapes')+cstrip(OK_,5,True)))
tboard('TabletAnnotate','R7 · Tablet, annotate',tt('Cortex slide')+tdesk(tpaper(img('micro','width:980px;height:660px',ALT)+annotated(980,660,TAL,[sc(108,474),sc(150,112),sc(1010,300),sc(868,672)],sc(632,396,136,116),(*sc(40,656),132,'20 µm'),16))+tj(tstd('Annotate','#111',PT,22),m_annot(288,'Scale bar','2 px',14,100,'#111',True,'TabletAnnotateHand.dc.html'),'Annotate')))
# phone: the menu opens above the tools
def pj(l,b):return pabove(l,b).replace('border-top:1px solid var(--rule);','').replace('box-shadow:0 -8px 28px rgb(17 17 17/.07)','box-shadow:0 -8px 28px rgb(17 17 17/.1)')
nob=lambda x:x.replace('border-top:1px solid var(--rule)','border-top:1px solid transparent')
pb('PhoneSizePanel','S20 · Phone, size and opacity',ph+pd+'</main>'+pj('Size and opacity',m_size(390,True))+nob(pbar('Size')))
pb('PhoneShapes','S42 · Phone, Diagrams, Shapes open',phead_('Corner building',['Guides','Layers'],'PhoneMore')+PSTR+pj('Shapes',m_shapes(390,'3 px',14,100,'#0072b2',True,pair=True))+nob(pbar_('Diagrams','Shapes','',30).replace(g('shapes','Shapes',True),g('shapes','Shapes',True,'PhoneDiagrams.dc.html'))))
pb('PhoneAnnotate','S10 · Phone, annotate',ph2+fr(img('micro','position:absolute;'+PS,ALT)+annotated(360,470,PLB,[],(256,266,92,78),(20,444,84,'20 µm'),14))+'</main>'+pj('Annotate',m_annot(390,'Label','2 px',14,100,'#111',True,'PhoneAnnotateHand.dc.html'))+nob(pb2('Annotate')))
# every tool menu, on the tool bar of the Standard layout
W_=336
_er=mhd('Eraser')+rows((('circle','Hard edge'),('circle-dashed','Soft edge'),('pen-line','Whole strokes')),'Soft edge',W_)+GAP+msl(W_,'24 px',46,None,first=('Strength','100%',100))
_fi=mhd('Fill')+rows((('paint-bucket','Flat colour'),('move-right','Straight gradient'),('circle-dot','Round gradient'),('lasso','Fill a drawn area')),'Straight gradient',W_)+GAP+msw([('Look at all layers',False)])+GAP
_tx=mhd('Text')+f'<div class="r t" style="padding:0 16px;height:32px;justify-content:space-between"><span>Font</span><button aria-haspopup="listbox" aria-label="Font: Caveat" class="r t" style="gap:8px;color:var(--ink)">Caveat{ic("chevron-down",14)}</button></div><div class="r t" style="padding:0 10px 0 16px;height:32px;justify-content:space-between"><span>Size</span>{step("Font size","34")}</div>'+GAP+msw([('Bold',False),('Italic',False),('Underline',False)])+GAP+mrow('image-down','Turn into drawing')+GAP
_se=mhd('Select')+rows((('square-dashed','Rectangle'),('circle-dashed','Ellipse'),('lasso','Draw around'),('waypoints','Point by point'),('wand','Similar colour')),'Similar colour',W_)+GAP+mrow('squares-unite','Add to selection')+mrow('squares-subtract','Take from selection')+mrow('squares-exclude','Invert selection')+GAP
_all=[('Brush',m_brush(W_,'12 px',46,80,'#a85c44','Watercolour')),('Eraser',_er),('Shapes',m_shapes(W_,'3 px',14,100,'#a85c44')),('Fill',_fi),('Text',_tx),('Select',_se)]
board('ToolOptions','M · Menu of each tool',1144,1100,f'<div style="background:var(--desk);height:100%;box-sizing:border-box;padding:32px;display:grid;grid-template-columns:repeat(3,336px);gap:24px 36px;justify-content:center;align-items:end">{"".join(joined(toolbar(n),m,"above","position:relative",n,W_) for n,m in _all)}</div>',inter=True)
board('ShapeSettings','O22 · Settings of each shape',784,1010,f'<div style="background:var(--desk);height:100%;box-sizing:border-box;padding:36px;display:grid;grid-template-columns:repeat(2,336px);gap:36px 40px;justify-content:center;align-items:start">{"".join(joined(lbar("Diagrams","Shapes","",30,v=False),m_shapes(336,"3 px",14,100,"#0072b2",on=n),"below","position:relative",f"Shapes, {n}",336) for n in("Rectangle","Ellipse","Line","Line by points"))}</div>',inter=True)
def _to(b,h):return b.replace(g('shapes','Shapes',True),g('shapes','Shapes',True,h))
pb('PhoneDiagrams','S31 · Phone, Diagrams layout',phead_('Corner building',['Guides','Layers'],'PhoneMore')+PSTR+pstrip(OK_,5)+_to(pbar_('Diagrams','Shapes','',30),'PhoneShapes.dc.html'))
