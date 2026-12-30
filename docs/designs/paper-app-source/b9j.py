# ---- gallery details: one press opens a panel at the right, the eye opens quick view, then open. Bin, and how long it keeps things
GD_AL={'Pyramidal cell':'Thesis figures','Cortex slide':'Thesis figures','Cell in slices':'Thesis figures','Jellyfish':'Field sketches','Hills at dusk':'Field sketches','Fern, field sketch':'Field sketches','Bird in flight':'Flipbooks'}
GD_TG={**TG,'Corner building':'to finish','Mug, scanned':'to finish'}
GD_X={'Pyramidal cell':('3 Dec',7),'Cortex slide':('9 Dec',4),'Corner building':('19 Dec',3),'Jellyfish':('17 Dec',5),'Twelve-fold study':('16 Dec',2),'Bird in flight':('13 Dec',1),'Cell in slices':('10 Dec',2),'Hills at dusk':('11 Dec',6),'Fern, field sketch':('9 Dec',3),'Mug, scanned':('2 Dec',1)}
GD_OP={'bird':'Flipbook','micro':'Annotate'}
# one item = picture, name, date, size, columns for the list, rows for the panel
def gd_canvases():
    r=[]
    for a,n,c in tiles:
        d,z=c.split(' · ');fr=a=='bird';z2='1920 × 1080' if fr else z
        r.append(dict(a=a,n=n,d=d,z=z,cols=[GD_TG.get(n,''),z,d],tags=GD_TG.get(n,''),meta=([('Frames','24')] if fr else [])+[('Size',z2),('Changed',d),('Created',GD_X[n][0]),('Layers',str(GD_X[n][1]))],album=GD_AL.get(n,'None'),open=GD_OP.get(a,'Main')))
    return r
GD_CO=dict([(n,'Cells') for n in EL[:6]+['Blood vessel']]+[(n,'Marks') for n in EL[6:11]]+[(n,'Lab') for n in('Pipette','Slide')]+[(n,'Nature') for n in('Fir tree','Leaf','Cloud','Sun')])
GD_US={'Pyramidal cell':['neuron','micro','stack-cut'],'Synapse':['neuron','micro'],'Curved arrow':['neuron'],'Scale bar':['neuron','micro'],'Fir tree':['hills'],'Leaf':['fern'],'Interneuron':['micro']}
GD_SV=['18 Dec','18 Dec','17 Dec','16 Dec','16 Dec','16 Dec','14 Dec','14 Dec','12 Dec','12 Dec','12 Dec','10 Dec','10 Dec','9 Dec','8 Dec','8 Dec','6 Dec','6 Dec']
def gd_elements():
    nm={a:n for a,n,_ in tiles};r=[]
    for i,n in enumerate(EL):
        u=[(a,nm[a]) for a in GD_US.get(n,[])];k=len(u)
        r.append(dict(a='e:'+n,n=n,d=GD_SV[i],z=GD_CO[n],cols=[GD_CO[n],f'{k} canvas{"es" if k!=1 else ""}' if k else 'Not used',GD_SV[i]],meta=[('Saved',GD_SV[i]),('Layers','3' if GD_CO[n]=='Cells' else '1')],coll=GD_CO[n],used=u,open='Main'))
    return r
def gd_bin():
    return [dict(a=a,n=n,d=d,z=z,cols=[k,d,f'{l} days'],meta=[('Kind',k)]+([('Size',z)] if k=='Canvas' else [])+[('Moved to bin',d),('Cleared in',f'{l} days'),('Was in',w)],open='') for a,n,k,z,d,l,w in(
     ('flamingo','Flamingo','Canvas','3000 × 2000','Yesterday',29,'Field sketches'),('blot','Ink blot','Canvas','2048 × 2048','16 Dec',25,'All canvases'),('neuron-warm','Neuron, first try','Canvas','3000 × 2000','9 Dec',18,'Thesis figures'),('e:Curved arrow','Thick arrow','Element','','2 Dec',11,'Marks'),('butterfly-half','Butterfly wing','Canvas','3000 × 2000','24 Nov',3,'Field sketches'))]
GD={'c':gd_canvases(),'e':gd_elements(),'b':gd_bin()}
GDH={'c':['Name','Tags','Size','Changed'],'e':['Name','Collection','Used in','Saved'],'b':['Name','Kind','Moved to bin','Cleared in']}
H_=lambda n:'{{ '+n+' }}'
GCSS='''.lr{display:grid;align-items:center;column-gap:16px;margin:0 -16px;padding:0 16px;border-bottom:1px solid var(--rule-s);font-size:13px;line-height:18px;color:var(--ink-2);cursor:default}
.lr.on{background:var(--rule-s);box-shadow:inset 1px 0 var(--ink)}.lr .n{color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lr.on .n{font-weight:500}
.lr .q,.tl .q{opacity:0}.lr:hover .q,.lr.hov .q,.tl:hover .q,.lr:focus-within .q,.tl:focus-within .q{opacity:1}.lr .q .g{color:var(--ink)}
.lr:focus,.tl:focus,.gdk:focus{outline:none}.lr:focus-visible,.tl:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.tl{display:block;cursor:default;position:relative}.tl.on .p{outline:2px solid var(--ink)}.tl.on .nm{font-weight:500}
.tl.gone,.lr.gone{display:none}.sc{overflow:auto;scrollbar-width:none}.sc::-webkit-scrollbar{display:none}
.mt{display:grid;grid-template-columns:96px 1fr;row-gap:8px;font-size:13px;line-height:18px;margin:0}.mt dt{color:var(--ink-3)}.mt dd{margin:0;color:var(--ink)}
.touch .mt,.touch .lr{font-size:14px;line-height:20px}.phone .mt{font-size:16px;line-height:22px;grid-template-columns:120px 1fr}.phone .lr{font-size:16px;line-height:22px}
.eyeb{position:absolute;right:8px;bottom:8px;background:var(--paper);border:1px solid var(--rule);display:flex}.eyeb .g{color:var(--ink)}
.phone .sc [aria-haspopup=listbox],.phone .sc .t{font-size:16px!important}'''
GDJS='''state = { i: %(i)d, q: %(q)d, g: %(g)d, h: %(h)d, x: -1, b: %(b)d, z: 0 };
  renderVals() {
    const s = this.state, N = %(N)d, names = %(names)s, v = {}, set = (o) => this.setState(o);
    const step = (d) => { let j = s.i < 0 ? 0 : s.i + d; if (j === s.x) j += d; if (j >= 0 && j < N) set({ i: j }); };
    const bin = () => { if (s.i >= 0) set({ x: s.i, i: -1, q: 0 }); };
    for (let k = 0; k < N; k++) {
      const on = k === s.i, gone = k === s.x || s.z;
      v['r' + k] = 'lr' + (on ? ' on' : '') + (k === s.h ? ' hov' : '') + (gone ? ' gone' : '');
      v['t' + k] = 'tl' + (on ? ' on' : '') + (gone ? ' gone' : '');
      v['a' + k] = on ? 'true' : 'false';
      v['d' + k] = on ? 'flex' : 'none';
      v['v' + k] = on && s.q ? 'flex' : 'none';
      v['k' + k] = () => set({ i: k, h: -1 });
      v['e' + k] = (e) => { e.stopPropagation(); set({ i: k, q: 1, h: -1 }); };
    }
    v.lst = s.g ? 'none' : 'block'; v.grd = s.g ? 'block' : 'none'; v.tol = s.g ? 'inline-flex' : 'none'; v.tog = s.g ? 'none' : 'inline-flex';
    v.pan = s.i < 0 ? 'none' : 'flex'; v.cv = s.q && s.i >= 0 ? 'block' : 'none';
    v.ask = s.b ? 'block' : 'none'; v.none = s.z ? 'block' : 'none'; v.lst = s.z ? 'none' : v.lst; v.asks = () => set({ b: 1 }); v.noask = () => set({ b: 0 }); v.empty = () => set({ b: 0, z: 1, i: -1, x: -1 });
    v.say = s.x < 0 ? 'none' : 'flex'; v.nm = s.x < 0 ? '' : names[s.x];
    v.p0 = s.i > 0 ? '1' : '.35'; v.p1 = s.i < N - 1 ? '1' : '.35';
    v.flip = () => set({ g: s.g ? 0 : 1 }); v.shut = () => set({ i: -1 }); v.look = () => set({ q: 1 }); v.unlook = () => set({ q: 0 });
    v.prev = () => step(-1); v.next = () => step(1); v.bin = bin; v.undo = () => set({ i: s.x, x: -1 });
    const go = (e) => { const a = e.currentTarget.closest('.gdk').querySelector('[data-open="' + s.i + '"]'); if (a) a.click(); };
    v.dbl = go;
    v.key = (e) => {
      const k = e.key;
      if (k === 'Escape') set(s.b ? { b: 0 } : s.q ? { q: 0 } : { i: -1 });
      else if (k === 'ArrowDown' || k === 'ArrowRight') step(1);
      else if (k === 'ArrowUp' || k === 'ArrowLeft') step(-1);
      else if (e.target.closest('button,a,input')) return;
      else if (k === ' ' && s.i >= 0) set({ q: s.q ? 0 : 1 });
      else if (k === 'Enter') go(e);
      else if (k === 'Delete' || k === 'Backspace') bin();
      else return;
      e.preventDefault();
    };
    return v;
  }'''
def gd_live(N,i,q,g_,h,b=0):
    v={}
    for k in range(N):
        on=k==i;v.update({f'r{k}':'lr'+(' on' if on else '')+(' hov' if k==h else ''),f't{k}':'tl'+(' on' if on else ''),f'a{k}':'true' if on else 'false',f'd{k}':'flex' if on else 'none',f'v{k}':'flex' if on and q else 'none'})
    v.update(lst='none' if g_ else 'block',grd='block' if g_ else 'none',tol='inline-flex' if g_ else 'none',tog='none' if g_ else 'inline-flex',pan='none' if i<0 else 'flex',cv='block' if q and i>=0 else 'none',say='none',ask='block' if b else 'none',none='none',nm='',p0='1' if i>0 else '.35',p1='1' if i<N-1 else '.35')
    return v
def gd_btn(i,l,fn,st='',cls='g'):return f'<button class="{cls}" aria-label="{l}" title="{l}" onClick="{H_(fn)}"{f""" style="{st}" """ if st else ""}>{ic(i)}</button>'
def gd_pic(a,w,h,fit='cover',alt=''):
    if a.startswith('e:'):
        n=min(w,int(h/.8))//5*5;return f'<span style="width:{w}px;height:{h}px;display:flex;align-items:center;justify-content:center;background:#fff">{el(a[2:],n,"",alt)}</span>'
    return img(a,f'width:{w}px;height:{h}px;object-fit:{fit};background:#fff',alt)
def gd_word(t,c,st='',href=None,fn=None,ex=''):
    a=f'a href="{href}"' if href else f'button onClick="{H_(fn)}"' if fn else 'button'
    return f'<{a} class="{c}" style="{st}"{ex}>{t}</{"a" if href else "button"}>'
def gd_acts(K,x,k,lg=False,qv=False,phone=False):
    """the same buttons in the panel and in quick view. Bin first and apart, the main one black"""
    h='height:44px;font-size:14px!important;' if lg else '';o=f' data-open="{k}"' if not qv else ''
    sq=f'<button class="sec" aria-label="Move to bin" title="Move to bin" onClick="{H_("bin")}" style="{h}width:{44 if lg else 32}px;padding:0!important;flex-shrink:0">{ic("trash-2",20 if lg else 16)}</button>'
    op=lambda b:('PhoneDraw' if phone else b)+'.dc.html'
    gr='' if qv and not phone else 'flex:1;'
    if K=='c':return sq+gd_word('Open','pri',h+gr,op(x['open']),ex=o)
    if K=='e':return sq+gd_word('Edit','sec',h,op('Main'),ex=o)+gd_word('Place on a canvas','pri',h+gr+'padding:0 12px!important;white-space:nowrap',('PhoneElements' if phone else 'Elements')+'.dc.html')
    return gd_word('Delete for good','sec',h+'padding:0 12px!important;white-space:nowrap')+gd_word('Restore','pri',h+gr,fn='bin')
def gd_meta(K,x,lg=False,phone=False):
    m='<dl class="mt">'+''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a,b in x['meta'])+'</dl>'
    sl=lambda l,v:f'<div><div class="cap" style="margin-bottom:2px">{l}</div>{select(l,v)}</div>'
    if K=='c':
        tg_=[t for t in x['tags'].split(', ') if t]
        c=lambda s:s.replace('class="chip"','class="chip" style="height:44px;padding:0 14px"') if lg else s
        m+=sl('Album',x['album'])+f'<div><div class="cap r" style="justify-content:space-between;height:{44 if lg else 28}px;margin-right:{-12 if lg else -6}px">Tags{g("plus","Add a tag")}</div><div style="display:flex;gap:6px;flex-wrap:wrap">{c("".join(f"""<button class="chip">{t}</button>""" for t in tg_))}</div></div>'
    if K=='e':
        m+=sl('Collection',x['coll'])
        if x['used']:m+='<div><div class="cap" style="margin-bottom:4px">Used in</div>'+''.join(f'<a href="{"PhoneDraw" if phone else GD_OP.get(a,"Main")}.dc.html" class="r" style="gap:12px;height:52px">{th(a)}<span class="t">{t}</span></a>' for a,t in x['used'])+'</div>'
    return m
def gd_eye(lg):return f'<span class="eyeb">{gd_btn("eye","Quick view","look")}</span>'
def gd_panel(K,items,lg=False,wide=False):
    """one panel, right of the list. wide = under the list, for a tablet held upright"""
    w=320 if lg else 300;p=20;iw=w-2*p-1
    out=''
    for k,x in enumerate(items):
        more='' if K=='b' else (star(x['n'],x['n']=='Synapse') if K=='e' else '')+g('share','Export',False,'Export.dc.html' if K=='c' else 'ExportLayers.dc.html')+g('ellipsis','More')
        hd_=f'<div class="r" style="height:{52 if wide else 60 if lg else 56}px;{"" if wide else "padding-top:6px!important;" if lg else "padding-top:8px!important;"}padding:0 {8 if lg else 14}px 0 {p}px;flex-shrink:0"><h2 class="ttl" style="font-size:17px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{x["n"]}</h2>{more}{gd_btn("x","Close","shut")}</div>'
        iw_,ih=(300,202) if wide else (iw-2,round((iw-2)*.673))
        pic=f'<div style="position:relative;width:{iw_}px;height:{ih}px;border:1px solid var(--rule);flex-shrink:0"><button aria-label="Quick view of {x["n"]}" onClick="{H_("look")}" style="display:block">{gd_pic(x["a"],iw_,ih,alt=x["n"])}</button>{gd_eye(lg)}</div>'
        ft=f'<div class="r" style="gap:10px;padding:14px {p}px;border-top:1px solid var(--rule);flex-shrink:0">{gd_acts(K,x,k,lg)}</div>'
        mt=f'<div class="c" style="gap:{16 if lg else 18}px;flex:1;min-width:0">{gd_meta(K,x,lg)}</div>'
        body=f'<div class="{"r" if wide else "c"} sc" style="flex:1;min-height:0;{"align-items:flex-start;gap:24px" if wide else "gap:18px"};padding:0 {p}px 16px">{pic}{mt}</div>'
        out+=f'<section aria-label="Details, {x["n"]}" style="display:{H_(f"d{k}")};flex-direction:column;height:100%">{hd_}{body}{ft}</section>'
    s='height:448px;border-top:1px solid var(--rule)' if wide else f'width:{w}px;border-left:1px solid var(--rule)'
    return f'<aside aria-label="Details" class="{"lg" if lg else ""}" style="display:{H_("pan")};flex-direction:column;{s};flex-shrink:0;box-sizing:border-box;background:var(--paper-2)">{out}</aside>'
def gd_list(K,items,mode):
    """mode d desktop, t tablet, p phone"""
    lg=mode!='d';h={'d':64,'t':68,'p':72}[mode] if K!='e' else {'d':56,'t':64,'p':72}[mode]
    tw,th_=(72,48) if K!='e' or lg else (60,40)
    cs={'d':{'c':[0,1,2],'e':[0,1,2],'b':[0,1,2]},'t':{'c':[1,2],'e':[0,2],'b':[1,2]},'p':{'c':[],'e':[],'b':[]}}[mode][K]
    ws={'d':{'c':'190px 108px 76px','e':'100px 100px 76px','b':'90px 108px 84px'},'t':{'c':'112px 80px','e':'90px 70px','b':'108px 80px'},'p':dict(c='',e='',b='')}[mode][K]
    gt=f'{tw}px minmax(0,1fr) {ws}{" 28px" if not lg else ""}'
    head='' if mode=='p' else f'<div class="cap" aria-hidden="true" style="display:grid;grid-template-columns:{gt};column-gap:16px;padding-bottom:8px;border-bottom:1px solid var(--rule)"><span></span><span>{GDH[K][0]}</span>'+''.join(f'<span>{GDH[K][c+1]}</span>' for c in cs)+'</div>'
    row=''
    for k,x in enumerate(items):
        sub={'c':x['d'],'e':x['z'],'b':'Cleared in '+x['cols'][2]}[K]
        nm=f'<span style="min-width:0"><span class="n" style="display:block">{x["n"]}</span><span class="cap" style="display:block">{sub}</span></span>' if mode=='p' else f'<span class="n">{x["n"]}</span>'
        row+=f'<div role="option" tabindex="0" aria-selected="{H_(f"a{k}")}" class="{H_(f"r{k}")}" onClick="{H_(f"k{k}")}" onDoubleClick="{H_("dbl")}" style="height:{h}px;grid-template-columns:{gt}"><span style="display:block;width:{tw}px;height:{th_}px;box-sizing:border-box;border:1px solid var(--rule);overflow:hidden">{gd_pic(x["a"],tw-2,th_-2)}</span>{nm}'+''.join(f'<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{x["cols"][c]}</span>' for c in cs)+('' if lg else f'<span class="q" style="display:flex"><button class="g" aria-label="Quick view of {x["n"]}" title="Quick view" onClick="{H_(f"e{k}")}">{ic("eye")}</button></span>')+'</div>'
    return f'{head}<div role="listbox" aria-label="{ {"c":"Canvases","e":"Elements","b":"Bin"}[K]}">{row}</div>'
def gd_grid(K,items,mode):
    lg=mode!='d';out=''
    for k,x in enumerate(items):
        eye='' if lg else f'<span class="q" style="position:absolute;right:8px;top:8px;background:var(--paper);border:1px solid var(--rule);display:flex"><button class="g" aria-label="Quick view of {x["n"]}" title="Quick view" onClick="{H_(f"e{k}")}" style="color:var(--ink)">{ic("eye")}</button></span>'
        if K=='e':
            w={'d':150,'t':130,'p':110}[mode]
            b=f'<span class="p" style="display:block;outline:1px solid var(--rule);background:#fff">{el(x["n"],w)}</span><span class="r t nm" style="height:34px;color:var(--ink)">{x["n"]}</span>'
        else:
            ht={'d':188,'t':188,'p':114}[mode]
            b=f'<span class="p" style="display:block;position:relative;height:{ht}px;box-sizing:border-box;border:1px solid var(--rule);background:#fff;overflow:hidden">{img(x["a"],"width:100%;height:100%;object-fit:cover") if x["a"][:2]!="e:" else f"<span style=display:flex;height:100%;align-items:center;justify-content:center>{el(x['a'][2:],110 if mode=='p' else 170)}</span>"}{FILM if x["a"]=="bird" else ""}</span><span class="ttl" style="display:block;font-size:{15 if mode=="p" else 16}px;margin-top:{8 if mode=="p" else 10}px">{x["n"]}</span><span class="cap" style="display:block;margin-top:{0 if mode=="p" else 2}px">{x["d"]}{"" if mode=="p" else " · "+x["z"]}</span>'
        out+=f'<div role="option" tabindex="0" aria-selected="{H_(f"a{k}")}" class="{H_(f"t{k}")}" onClick="{H_(f"k{k}")}" onDoubleClick="{H_("dbl")}">{b}{eye}</div>'
    if K=='e':gs={'d':'repeat(5,150px);justify-content:space-between;row-gap:14px;column-gap:20px','t':'repeat(4,130px);justify-content:space-between;row-gap:10px;column-gap:16px','p':'repeat(3,110px);justify-content:space-between;row-gap:6px'}[mode]
    else:gs={'d':f'repeat(4,minmax(0,1fr));gap:32px 24px','t':'repeat(3,minmax(0,1fr));gap:26px 22px','p':'repeat(2,minmax(0,1fr));gap:20px 14px'}[mode]
    return f'<div role="listbox" aria-label="{ {"c":"Canvases","e":"Elements","b":"Bin"}[K]}" style="display:grid;grid-template-columns:{gs}">{out}</div>'
def gd_look(K,items,W,H,mode):
    """quick view: the picture big, over the list. Arrows go to the next one"""
    out='';lg=mode!='d'
    if mode=='p':
        for k,x in enumerate(items):
            e=x['a'].startswith('e:');pw,ph_=(390,312) if e else (390,263)
            nb=lambda i,l,f,o:f'<button class="g" aria-label="{l}" title="{l}" onClick="{H_(f)}" style="color:var(--ink);opacity:{H_(o)}">{ic(i)}</button>'
            out+=f'<section role="dialog" aria-label="Quick view, {x["n"]}" style="display:{H_(f"v{k}")};flex-direction:column;position:absolute;inset:0;background:var(--desk)"><header class="r lg" style="height:52px;padding:0 6px;box-sizing:border-box;border-bottom:1px solid var(--rule);background:var(--paper)">{gd_btn("arrow-left","Back","unlook")}<h1 class="ttl" style="font-size:18px;margin-left:4px;flex:1">{x["n"]}</h1></header><div style="flex:1;display:flex;align-items:center;touch-action:pinch-zoom">{gd_pic(x["a"],pw,ph_,"contain",x["n"])}</div><div class="r lg" style="gap:6px;padding:12px 10px 20px;background:var(--paper);border-top:1px solid var(--rule)">{nb("chevron-left","Previous","prev","p0")}<div class="r" style="flex:1;gap:8px">{gd_acts(K,x,k,True,True,True)}</div>{nb("chevron-right","Next","next","p1")}</div></section>'
        return out
    w={'d':1072,'t':1034,'u':802}[mode];pad=16;hh=60 if lg else 56;pw=w-2*pad-2;ph_=round(pw*.673);x0=(W-w)//2
    for k,x in enumerate(items):
        out+=f'<section role="dialog" aria-label="Quick view, {x["n"]}" class="pop" style="display:{H_(f"v{k}")};flex-direction:column;position:absolute;left:{x0}px;top:{(H-hh-ph_-pad)//2}px;width:{w}px"><div class="r{" lg" if lg else ""}" style="height:{hh}px;padding:0 {8 if lg else 14}px 0 {pad+2}px;gap:10px"><h2 class="ttl" style="font-size:17px">{x["n"]}</h2><span class="cap">{x["z"]}</span><span style="flex:1"></span>{gd_acts(K,x,k,lg,True)}{gd_btn("x","Close","unlook")}</div><div style="padding:0 {pad}px {pad}px">{gd_pic(x["a"],pw,ph_,"contain",x["n"]).replace("display:block;","display:block;outline:1px solid var(--rule);",1)}</div></section>'
    a=44;m=(x0-a)//2
    nb=lambda i,l,f,o,s:f'<button aria-label="{l}" title="{l}" onClick="{H_(f)}" style="position:absolute;top:{(H-a)//2}px;{s}:{m}px;width:{a}px;height:{a}px;background:var(--paper);display:flex;align-items:center;justify-content:center;opacity:{H_(o)}">{ic(i,20)}</button>'
    return f'<div style="display:{H_("cv")}"><div onClick="{H_("unlook")}" style="position:absolute;inset:0;background:rgb(17 17 17/.42)"></div>{nb("chevron-left","Previous","prev","p0","left")}{nb("chevron-right","Next","next","p1","right")}{out}</div>'
gd_tog=lambda:f'<button class="g" aria-label="Show as a list" title="Show as a list" onClick="{H_("flip")}" style="display:{H_("tol")}">{ic("list")}</button><button class="g" aria-label="Show as pictures" title="Show as pictures" onClick="{H_("flip")}" style="display:{H_("tog")}">{ic("layout-grid")}</button>'
def gd_say(K,lg):
    t=say(f'“{H_("nm")}” '+('restored' if K=='b' else 'moved to bin'),'Undo',lg,False,'').replace('<button ',f'<button onClick="{H_("undo")}" ')
    return f'<div style="display:{H_("say")};position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)">{t}</div>'
GD_T={'c':'All canvases','e':'Elements','b':'Bin'}
GD_KEEP=lambda lg:f'<a href="BinDays.dc.html" class="r t" style="gap:6px;height:{44 if lg else 28}px;margin-right:8px">Clears after 30 days{ic("chevron-right",14)}</a>'
def gd_icons(K,lg):
    sel=g("circle-check","Select several",False,None if K!='c' or lg else "GallerySelect.dc.html");so=g("arrow-up-down","Sort")
    if K=='c':return gd_tog()+so+g("import","Import")+sel
    if K=='e':return gd_tog()+g("folder-plus","New collection")+so+g("import","Import elements")+g("share","Share a collection")+sel
    return GD_KEEP(lg)+gd_tog()+so+sel+f'<button class="sec" onClick="{H_("asks")}" style="margin-left:8px;{"height:44px;font-size:14px!important" if lg else ""}">Empty bin</button>'
def gd_ask(lg):
    h='height:44px;font-size:14px!important' if lg else ''
    return f'<div style="display:{H_("ask")}"><div style="position:absolute;inset:0;background:rgb(17 17 17/.28)"></div><section role="alertdialog" aria-label="Empty the bin?" class="pop c" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:{358 if lg else 400}px"><div class="{"lg" if lg else ""}" style="padding:{"6px 6px 6px" if lg else "14px 16px 14px"} 20px;border-bottom:1px solid var(--rule)">{hd("Empty the bin?",gd_btn("x","Close","noask"))}</div><div class="t" style="padding:20px;font-size:{16 if lg else 14}px;line-height:22px">4 canvases and 1 element go for good.</div><div class="r" style="padding:14px 20px;border-top:1px solid var(--rule)"><span style="flex:1"></span>{gd_word("Empty bin","pri",h,fn="empty")}</div></section></div>'
GD_NONE=lambda:f'<p class="t" style="display:{H_("none")};margin:0;padding:12px 0">Nothing in the bin</p>'
def gd_board(path,title,K,i,q=0,g_=0,h=-1,mode='d',up=False,ask=0):
    its=GD[K];N=len(its);lg=mode=='t';W,HH=(1440,880) if mode=='d' else (834,1194) if up else (1194,834)
    kw=dict(css=GCSS,live=gd_live(N,i,q,g_,h,ask),script=GDJS%dict(b=ask,i=i,q=q,g=g_,h=h,N=N,names=json.dumps([x['n'] for x in its],ensure_ascii=False)))
    root=lambda b:f'<div class="gdk" onKeyDown="{H_("key")}" style="position:relative;height:100%">{b}</div>'
    chp=(lambda s:tch(s) if lg else s)(f'<div style="margin:-6px 0 {14 if lg else 20}px">{cchips(0)}</div>') if K=='e' else ''
    hh=44 if lg else 32
    main=f'<main class="sc" style="flex:1;min-width:0;min-height:0;box-sizing:border-box;padding:{"14px 28px" if lg else "20px 40px"}"><div class="r{" lg" if lg else ""}" style="position:relative;height:{hh}px;margin-bottom:{14 if lg else 24}px"><h1 class="ttl" style="font-size:24px;white-space:nowrap">{GD_T[K]}</h1>{gd_say(K,lg)}<span style="flex:1"></span><span class="r" style="margin-right:{0 if K=="b" else -12 if lg else -6}px;flex-shrink:0">{gd_icons(K,lg)}</span></div>{chp}<div style="display:{H_("lst")}">{gd_list(K,its,mode)}</div><div style="display:{H_("grd")}">{gd_grid(K,its,mode)}</div>{GD_NONE() if K=="b" else ""}</main>'
    s_=side(GD_T[K]) if not lg else f'<div class="lg" style="display:flex">{tside_(GD_T[K])}</div>'
    pn=gd_panel(K,its,lg,up)
    mid=f'<div class="c" style="flex:1;min-width:0">{main}{pn}</div>' if up else main+pn
    b=root(f'<div style="display:flex;height:100%">{s_}{mid}</div>{gd_look(K,its,W,HH,"u" if up else mode)}{gd_ask(lg) if K=="b" else ""}')
    (tboard(path,title,b,W,HH,**kw) if lg else board(path,title,W,HH,b,inter=True,**kw))
def tside_(on):
    s=side(on).replace(KBD,'')
    for a,b in(('height:32px;box-sizing:border-box;gap:8px;','height:44px;box-sizing:border-box;gap:10px;'),('padding:6px 20px','padding:13px 20px'),('width:224px','width:232px'),('padding:20px 12px 6px 20px','padding:12px 6px 0 20px'),('href="NewCanvas.dc.html" style="width:100%','href="NewCanvas.dc.html" style="height:44px;width:100%')):s=s.replace(a,b)
    return s
# the gallery itself now works this way, nothing chosen yet
gd_board('Gallery','B · Gallery','c',-1,g_=1)
gd_board('ElementsLibrary','Y3 · Elements library','e',3,g_=1)
gd_board('TabletGallery','R2 · Tablet, gallery','c',-1,g_=1,mode='t')
gd_board('GalleryList','AA1 · Gallery as a list, details open','c',0,h=3)
gd_board('QuickView','AA2 · Quick view of a canvas','c',0,q=1)
gd_board('ElementsList','AA3 · Elements as a list, details open','e',3)
gd_board('ElementView','AA4 · Quick view of an element','e',3,q=1)
gd_board('GalleryDetails','AA5 · Gallery as pictures, details open','c',3,g_=1)
gd_board('Bin','AA6 · Bin','b',0)
gd_board('BinEmpty','AA7 · Empty the bin, asks first','b',-1,ask=1)
# any whole number of days
DAYJS='''state = { n: 30 };
  renderVals() {
    const n = this.state.n, set = (x) => this.setState({ n: x });
    return { n, less: () => set(Math.max(1, (+n || 1) - 1)), more: () => set((+n || 0) + 1), type: (e) => set(e.target.value.replace(/[^0-9]/g, '')), done: () => set(Math.max(1, +n || 30)), word: +n === 1 ? 'day' : 'days' };
  }'''
def gd_days(lg):
    z=44 if lg else 32;f=16 if lg else 13
    b=lambda i,l,fn:f'<button aria-label="{l}" title="{l}" onClick="{H_(fn)}" style="width:{z}px;height:{z}px;display:flex;align-items:center;justify-content:center">{ic(i,20 if lg else 16)}</button>'
    return f'<span class="r" style="border:1px solid var(--rule)">{b("minus","Fewer days","less")}<input aria-label="Days before the bin clears" inputmode="numeric" value="{H_("n")}" onChange="{H_("type")}" onBlur="{H_("done")}" style="width:{52 if lg else 44}px;height:{z}px;box-sizing:border-box;text-align:center;font-size:{f}px;border-left:1px solid var(--rule);border-right:1px solid var(--rule)">{b("plus","More days","more")}</span><span class="t" style="width:36px;margin-left:6px;font-size:{14 if lg else 13}px">{H_("word")}</span>'
gd_set=lambda lg,ph=False:sgrp('Bin',setrow('Clear things after',gd_days(lg),f'min-height:{60 if lg else 52}px')+setrow('5 things in the bin',gd_word('Empty bin','sec','height:44px;font-size:14px!important' if lg else '','PhoneBin.dc.html' if ph else 'BinEmpty.dc.html'),f'min-height:{60 if lg else 52}px'),True)
DK=dict(live=dict(n=30,word='days'),script=DAYJS)
board('BinDays','AA8 · Settings, storage, days in the bin',1440,880,setpage('Storage','Storage',f'<div style="width:640px;padding:0 40px">{gd_set(False)}</div>',back='Bin.dc.html'),inter=True,**DK)
# tablet: nothing to hover, so the eye sits on the picture in the panel
gd_board('TabletList','R40 · Tablet, gallery as a list, details open','c',0,mode='t')
gd_board('TabletView','R41 · Tablet, quick view of a canvas','c',0,q=1,mode='t')
gd_board('TabletElementsList','R42 · Tablet, elements as a list, details open','e',3,mode='t')
gd_board('TabletElementView','R43 · Tablet, quick view of an element','e',3,q=1,mode='t')
gd_board('TabletListUpright','R44 · Tablet upright, details under the list','c',0,mode='t',up=True)
gd_board('TabletBin','R45 · Tablet, bin','b',0,mode='t')
tboard('TabletBinDays','R46 · Tablet, settings, days in the bin',tset('Storage','Storage',f'<div style="padding:0 24px">{gd_set(True)}</div>'),css=PGCSS,**DK)
# phone
def gd_sheet(K,items):
    out=''
    for k,x in enumerate(items):
        more='' if K=='b' else g('share','Export')+g('ellipsis','More')
        pic=f'<div style="position:relative;width:358px;height:200px;box-sizing:border-box;border:1px solid var(--rule)"><button aria-label="Quick view of {x["n"]}" onClick="{H_("look")}" style="display:block">{gd_pic(x["a"],356,198,alt=x["n"])}</button>{gd_eye(True)}</div>'
        out+=f'<div style="display:{H_(f"d{k}")};flex-direction:column;max-height:760px"><div class="r lg" style="padding:0 6px 0 16px"><h2 class="ttl" style="font-size:18px;flex:1">{x["n"]}</h2>{more}{gd_btn("x","Close","shut")}</div><div class="c lg sc" style="gap:16px;padding:8px 16px 16px;min-height:0">{pic}{gd_meta(K,x,True,True)}</div><div class="r" style="gap:10px;padding:12px 16px 20px;border-top:1px solid var(--rule)">{gd_acts(K,x,k,True,False,True)}</div></div>'
    return f'<div style="display:{H_("pan")}"><div onClick="{H_("shut")}" style="position:absolute;inset:0;background:rgb(17 17 17/.28)"></div><section role="dialog" aria-label="Details" style="position:absolute;left:0;right:0;bottom:0;background:var(--paper);border-radius:16px 16px 0 0;overflow:hidden"><div aria-hidden="true" class="grab"></div>{out}</section></div>'
def gd_phone(path,title,K,i,q=0,g_=0):
    its=GD[K];N=len(its)
    kw=dict(css=GCSS,live=gd_live(N,i,q,g_,-1),script=GDJS%dict(b=0,i=i,q=q,g=g_,h=-1,N=N,names=json.dumps([x['n'] for x in its],ensure_ascii=False)))
    hd_=pt({'c':'Paper','e':'Elements','b':'Bin'}[K],'',g('panel-left','Albums and tags',False,'PhoneSide.dc.html')+gd_tog()+g('ellipsis','More'))
    sr=f'<div style="padding:12px 16px 0"><a href="PhoneSearch.dc.html" class="r" style="height:44px;gap:10px;border-bottom:1px solid var(--rule);color:var(--ink-3);font-size:16px">{ic("search",18)}Search</a></div>' if K!='b' else f'<div class="r" style="padding:8px 16px;border-bottom:1px solid var(--rule);justify-content:space-between"><a href="PhoneBinDays.dc.html" class="r" style="gap:6px;height:44px;font-size:16px;color:var(--ink-2)">Clears after 30 days{ic("chevron-right",18)}</a>{gd_word("Empty bin","sec","height:44px;font-size:14px!important",fn="asks")}</div>'
    ch=f'<div style="overflow:hidden;padding:12px 0 0 16px">{tch(cchips(0,False)).replace("flex-wrap:wrap","")}</div>' if K=='e' else ''
    ft=f'<div class="r" style="position:absolute;left:0;right:0;bottom:0;padding:12px 16px 20px;gap:10px;background:var(--paper);border-top:1px solid var(--rule)"><a class="pri" href="PhoneDraw.dc.html" style="height:44px;flex:1">{ic("plus",16)}New canvas</a><a class="sec" href="PhoneScan.dc.html" aria-label="Scan a sketch" title="Scan a sketch" style="height:44px;width:52px;padding:0!important">{ic("scan-line",18)}</a></div>' if K=='c' else ''
    nt=f'<div style="display:{H_("say")};justify-content:center;padding:8px 0;border-bottom:1px solid var(--rule)">{say(f"“{H_(chr(110)+chr(109))}” "+("restored" if K=="b" else "moved to bin"),"Undo",True,False,"").replace("<button ",f"""<button onClick="{H_("undo")}" """)}</div>'
    b=f'<div class="gdk" onKeyDown="{H_("key")}" style="position:relative;height:100%">{hd_}{nt}<div class="sc" style="position:absolute;top:52px;left:0;right:0;bottom:{77 if K=="c" else 0}px">{sr}{ch}<div style="display:{H_("lst")};padding:4px 16px 0">{gd_list(K,its,"p")}</div><div style="display:{H_("grd")};padding:16px">{gd_grid(K,its,"p")}</div>{f'<div style="padding:0 16px">{GD_NONE()}</div>' if K=="b" else ""}</div>{ft}{gd_sheet(K,its)}{gd_look(K,its,390,844,"p")}{gd_ask(True) if K=="b" else ""}</div>'
    board(path,title,390,844,b,inter=True,**kw)
gd_phone('PhoneGallery','S1 · Phone, gallery','c',-1,g_=1)
gd_phone('PhoneList','S33 · Phone, gallery as a list','c',-1)
gd_phone('PhoneDetails','S34 · Phone, canvas details','c',0)
gd_phone('PhoneView','S35 · Phone, quick view of a canvas','c',0,q=1)
gd_phone('PhoneElementsList','S36 · Phone, elements as a list','e',-1)
gd_phone('PhoneElementDetails','S37 · Phone, element details','e',3)
gd_phone('PhoneElementView','S38 · Phone, quick view of an element','e',3,q=1)
gd_phone('PhoneBin','S39 · Phone, bin','b',-1)
ppage('PhoneBinDays','S40 · Phone, settings, days in the bin','Storage','PhonePref.dc.html',f'<div style="padding:0 16px">{gd_set(True,True)}</div>',**DK)
_sr=lambda i,n,k,h='#',on=False:f'<a href="{h}" class="r" style="height:44px;gap:14px;padding:0 16px;font-size:16px;color:var(--ink-2);{SELG if on else ""}">{ic(i,18)}<span style="flex:1">{n}</span><span class="cap">{k}</span></a>'
_sc=lambda t,i,l:f'<div class="cap r lg" style="padding:8px 4px 0 16px;justify-content:space-between">{t}{g(i,l)}</div>'
board('PhoneSide','S41 · Phone, albums, tags and bin',390,844,pt('Paper','',g('panel-left','Albums and tags')+g('list','Show as a list')+g('ellipsis','More'))+f'<main style="padding:72px 16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px">{"".join(pti(*t) for t in tiles)}</main><a href="PhoneGallery.dc.html" aria-label="Close" style="position:absolute;inset:0;background:rgb(17 17 17/.28)"></a><nav aria-label="Albums and tags" class="c" style="position:absolute;left:0;top:0;bottom:0;width:300px;background:var(--paper-2);border-right:1px solid var(--rule);box-sizing:border-box"><div class="r lg" style="height:52px;padding:0 4px 0 16px;flex-shrink:0"><span class="ttl" style="font-size:18px;flex:1">Paper</span>{g("x","Close",False,"PhoneGallery.dc.html")}</div>{_sr("image","All canvases",10,"PhoneGallery.dc.html",True)}{_sr("blocks","Elements",18,"PhoneElementsList.dc.html")}{_sr("trash-2","Bin",5,"PhoneBin.dc.html")}{_sc("Albums","folder-plus","New album")}{_sr("folder","Thesis figures",3)}{_sr("folder","Field sketches",3)}{_sr("folder","Flipbooks",1)}{_sc("Tags","plus","New tag")}{"".join(_sr("tag",t,k) for t,k in TAGS)}<span style="flex:1"></span><div style="padding:8px 0 16px">{_sr("settings","Settings","","PhonePref.dc.html")}</div></nav>',inter=True)
