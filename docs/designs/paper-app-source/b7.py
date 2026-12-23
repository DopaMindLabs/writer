# ---- tracing and annotating over a picture. The micro picture is an invented sample (micro.py), not real data
AN=('message-square-text','Annotate','Annotate.dc.html')
PT=TOOLS+[AN]
obar=lambda n,o:f'<div role="group" aria-label="{n} options" class="bar" style="left:50%;transform:translateX(-50%);bottom:64px;height:28px">{o}</div>'
CLIP='clip-path:polygon(0 0,100% 0,100% 55%,55.3% 55%,55.3% 65.2%,47.6% 65.2%,47.6% 100%,0 100%)'
ALT='Microscope picture of a nerve cell'
def traced(st):
    return img('micro',f'position:absolute;{st};opacity:.36',ALT+', faded')+img('n-ink',f'position:absolute;{st};{CLIP}','Pen lines traced over part of the cell')
cur=lambda x,y,r=9:f'<span aria-hidden="true" style="position:absolute;left:{x-r}px;top:{y-r}px;width:{2*r}px;height:{2*r}px;border-radius:50%;border:1px solid #111;box-sizing:border-box;background:rgb(255 255 255/.35)"></span>'
trace_o=lambda w=110,lg=False:g('eye','Hide the picture')+sl('Picture strength','36%',36,w,lg)+VR+g('lock','Lock the picture',True)+g('contrast','Black and white')+g('move','Move or turn the picture')
paper=lambda inner:f'<div style="position:absolute;left:200px;top:28px;width:1040px;height:700px;background:#fff;outline:1px solid var(--rule);overflow:hidden">{inner}</div>'
board('Trace','T2 · Trace over a picture',1440,880,top('Cortex slide')+desk(paper(traced('left:0;top:0;width:1040px;height:700px')+cur(576,431))+obar('Picture',trace_o())+toolbar('Brush','#161616',tools=PT,size=22)+zoom('100%')),inter=True)
# annotate
num=lambda s=28:f'<button class="g" aria-label="Number" title="Number"><span style="width:16px;height:16px;border-radius:50%;border:1.5px solid currentColor;box-sizing:border-box;font-size:10px;line-height:13px;font-weight:600;text-align:center">1</span></button>'
def annobar(on='Label',hand='AnnotateHand.dc.html',lab_='Annotate.dc.html'):return g('signature','Freehand',on=='Freehand',None if on=='Freehand' else hand)+g('case-sensitive','Label',on=='Label',None if on=='Label' else lab_)+g('move-up-right','Arrow')+num()+VR+g('square','Box')+g('highlighter','Highlight')+g('ruler-dimension-line','Scale bar')+VR+g('eye','Hide annotations')
anno_o=annobar()
def lab(x,y,t,ax,ay,fs=16,left=False,sel=False):
    """label at x,y (text start, or text end when left) with a line to ax,ay"""
    w=round(len(t)*fs*.54);ex=x+8 if left else x-8
    line=f'<path d="M{ex} {y}L{ax} {ay}" stroke="#111" stroke-width="1.5"></path><circle cx="{ax}" cy="{ay}" r="3" fill="#111"></circle>'
    if sel:line+=''.join(f'<rect x="{a-4}.5" y="{b-4}.5" width="8" height="8" fill="#fff" stroke="#111"></rect>' for a,b in((ax,ay),(ex,y)))
    pos=f'right:{{W}}px' if left else f'left:{x}px'
    box='outline:1px solid #111;outline-offset:3px;padding-left:4px;margin-left:-4px;background:rgb(255 255 255/.55);' if sel else ''
    return line,f'<span style="position:absolute;{"left:"+str(x-w)+"px;width:"+str(w)+"px;text-align:right" if left else "left:"+str(x)+"px"};top:{y-fs*.625:.0f}px;font-size:{fs}px;line-height:{fs*1.25:.0f}px;font-weight:500;color:#111;white-space:nowrap;{box}">{t}</span>'
def annotated(w,h,labs,nums,box,bar,fs,nr=11):
    L=[lab(*a,fs=fs,**k) for a,k in labs];x,y,bw,bh=box;bx,by,bl,bt=bar
    s=f'<svg width="{w}" height="{h}" role="img" aria-label="Lines, box and scale bar" style="position:absolute;left:0;top:0"><rect x="{x}" y="{y}" width="{bw}" height="{bh}" fill="none" stroke="#111" stroke-width="1.5"></rect><rect x="{bx}" y="{by}" width="{bl}" height="4" fill="#111"></rect>{"".join(a for a,_ in L)}</svg>'
    s+=f'<span style="position:absolute;left:{bx}px;width:{bl}px;top:{by-fs*1.25-6:.0f}px;text-align:center;font-size:{fs}px;line-height:{fs*1.25:.0f}px;font-weight:500;color:#111">{bt}</span>'
    s+=''.join(f'<span style="position:absolute;left:{a-nr}px;top:{b-nr}px;width:{2*nr}px;height:{2*nr}px;border-radius:50%;background:#111;color:#fff;font-size:12px;font-weight:600;line-height:{2*nr}px;text-align:center">{i+1}</span>' for i,(a,b) in enumerate(nums))
    return s+''.join(b for _,b in L)
AL=[((752,84,'Apical tuft',612,112),{}),((752,300,'Cell body',540,412),{'sel':True}),((800,440,'Basal dendrites',768,440),{}),((600,652,'Axon',516,612),{}),((300,262,'Apical dendrite',514,300),{'left':True})]
board('Annotate','T3 · Annotate a picture',1440,880,top('Cortex slide')+desk(paper(img('micro','width:1040px;height:700px',ALT)+annotated(1040,700,AL,[(108,474),(150,112),(1010,300),(868,672)],(632,396,136,116),(40,656,140,'20 µm'),16))+obar('Annotate',anno_o)+toolbar('Annotate','#111',tools=PT,size=22)+zoom('100%')),inter=True)
# add a picture
SRC=[('folder-open','Files'),('images','Photos'),('camera','Camera'),('scan-line','Scan a sketch'),('clipboard','Clipboard'),('brush','Another canvas')]
srcn=''.join(f'<button class="r t" {"aria-current=true " if n=="Files" else ""}style="width:100%;height:36px;padding:0 20px;gap:10px;text-align:left;{SELG if n=="Files" else ""}">{ic(i,16)}{n}</button>' for i,n in SRC)
board('AddPicture','T1 · Add picture',820,640,f'''<div role="dialog" aria-label="Add picture" class="c" style="height:100%"><div style="padding:14px 16px 14px 20px;border-bottom:1px solid var(--rule)">{hd("Add picture",g("x","Close",False,"Main.dc.html"),"h1")}</div>
<div style="display:flex;flex:1;min-height:0"><nav aria-label="Where from" style="width:196px;flex-shrink:0;box-sizing:border-box;border-right:1px solid var(--rule);background:var(--paper-2);padding:12px 0">{srcn}</nav>
<div class="c" style="flex:1;min-width:0;padding:20px 28px;gap:16px;box-sizing:border-box"><div class="r" style="justify-content:space-between">{chips("Use it to",["Trace","Annotate","Just add it"],0)}<span class="cap">cortex-slide.tif</span></div>
<div style="position:relative;height:290px;background:#fff;outline:1px solid var(--rule);overflow:hidden">{img("micro","width:100%;height:100%;object-fit:cover;opacity:.36",ALT)}</div>
{taper("Picture strength","36%",36,568,True,"line")}<div>{sw("Lock it in place",True)}{sw("Leave it out of exports",True)}</div></div></div>
<div class="r" style="gap:10px;padding:14px 20px;border-top:1px solid var(--rule)"><span style="flex:1"></span><a class="pri" href="Trace.dc.html">Start tracing</a></div></div>''',inter=True)
# phone
fr=lambda inner:f'<main style="position:relative;height:720px;background:var(--desk);overflow:hidden"><div style="position:absolute;left:15px;top:80px;width:360px;height:470px;background:#fff;outline:1px solid var(--rule);overflow:hidden">{inner}</div>'
prow2=lambda n,o:f'<div role="group" aria-label="{n} options" class="r lg" style="position:absolute;left:0;right:0;bottom:0;height:52px;padding:0 10px;box-sizing:border-box;background:var(--paper);border-top:1px solid var(--rule);justify-content:space-between">{o}</div></main>'
pb2=lambda on:pbar('Brush' if on=='Brush' else '',22).replace(g("pencil-ruler","More tools"),g("pencil-ruler","More tools")+g(AN[0],'Annotate',on=='Annotate',('Phone' if on=='Brush' else '')+'Annotate.dc.html' if on=='Brush' else None)).replace('background:#a85c44','background:#161616')
ph2=pt('Cortex slide',g('chevron-left','Gallery',False,'PhoneGallery.dc.html'),g('ruler','Guides',False,'PhonePaper.dc.html')+g('layers','Layers')+g('ellipsis','More',False,'PhoneMore.dc.html'))
PS='left:-168px;top:0;width:698px;height:470px;max-width:none'
board('PhoneTrace','S9 · Phone, trace',390,844,ph2+fr(traced(PS)+cur(219,290,8))+prow2('Picture',g('eye','Hide the picture')+sl('Picture strength','36%',36,150,True)+g('lock','Lock the picture',True)+g('contrast','Black and white')+g('move','Move or turn the picture'))+pb2('Brush'),inter=True)
PLB=[((236,40,'Apical tuft',222,92),{}),((246,196,'Cell body',194,276),{'sel':True}),((214,440,'Axon',178,412),{})]
board('PhoneAnnotate','S10 · Phone, annotate',390,844,ph2+fr(img('micro','position:absolute;'+PS,ALT)+annotated(360,470,PLB,[],(256,266,92,78),(20,444,84,'20 µm'),14))+prow2('Annotate',g('signature','Freehand',False,'PhoneAnnotateHand.dc.html')+g('case-sensitive','Label',True)+g('move-up-right','Arrow')+num()+g('square','Box')+g('highlighter','Highlight')+g('ruler-dimension-line','Scale bar')+g('eye','Hide annotations'))+pb2('Annotate'),inter=True)
