# ---- paper: Blank, Dots, Grid, Ruled. A setting, switched any time, never part of the drawing. Spacing is measured on the paper, so it grows and shrinks with it
# paper lines stay one screen pixel at every zoom; only their spacing scales with the drawing
_zl=lambda i,css:f'<div style="position:absolute;left:0;top:0;width:{{{{ lw }}}};height:{{{{ lw }}}};transform:{{{{ li }}}};transform-origin:0 0;display:{{{{ s{i} }}}};{css}"></div>'
ZSH=_zl(1,'background-image:{{ ld }};background-size:{{ lq }}')+_zl(2,'background-image:linear-gradient(#b4bcc688 1px,transparent 1px),linear-gradient(90deg,#b4bcc688 1px,transparent 1px);background-size:{{ lq }};background-position:-1px -1px')+_zl(3,'background-image:linear-gradient(#b4bcc6 1px,transparent 1px);background-size:{{ lr }};background-position:{{ lp }}')
def zlive(k):
    q=26*k;r=max(1,1.43*k)
    return dict(lw=f'{100*k:g}%',li=f'scale({1/k:g})',lq=f'{q:g}px {q:g}px',lr=f'100% {q:g}px',lp=f'0 {q-1:g}px',ld=f'radial-gradient(circle,#b4bcc6 {r:g}px,transparent {r+.5:g}px)')
PSW="state = { p: 1, z: %d };\n  renderVals() { const s = this.state, v = {}; "+PKJS+" const Z = [50, 100, 200]; v.zl = Z[s.z] + '%%'; v.zoom = 'scale(' + Z[s.z] / 100 + ')'; const k = Z[s.z] / 100, q = 26 * k; v.lw = 100 * k + '%%'; v.li = 'scale(' + 1 / k + ')'; v.lq = q + 'px ' + q + 'px'; v.lr = '100%% ' + q + 'px'; v.lp = '0 ' + (q - 1) + 'px'; v.ld = 'radial-gradient(circle,#b4bcc6 ' + Math.max(1, 1.43 * k) + 'px,transparent ' + (Math.max(1, 1.43 * k) + .5) + 'px)'; v.zin = () => this.setState({ z: Math.min(2, s.z + 1) }); v.zout = () => this.setState({ z: Math.max(0, s.z - 1) }); return v; }"
lzoom=lambda st='right:16px;bottom:16px',c='bar':zoom('{{ zl }}',st).replace('aria-label="Zoom out"','aria-label="Zoom out" onClick="{{ zout }}"').replace('aria-label="Zoom in"','aria-label="Zoom in" onClick="{{ zin }}"').replace('aria-label="{{ zl }}, back to 100%"','aria-label="Back to 100%"')
def onsheet(x,y,w,ox='50%',oy='54%'):
    h=round(w*700/1040)
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:#fff;box-shadow:0 0 0 1px var(--rule);transform:{{{{ zoom }}}};transform-origin:{ox} {oy}">{ZSH}{img("neuron-clear","position:absolute;left:0;top:0;width:100%;height:100%","Drawing of a nerve cell")}{labels(w/1040)}</div>'
def ppanel(w,th,lg=False):
    t=(w-28-3*8)//4
    return f'<div style="padding:{"14px 14px 12px" if lg else "10px 14px 12px"}">{pk(t,th,13 if lg else 10,8)}<div style="display:{{{{ dl }}}}"><div style="margin-top:14px">{taper("Spacing","7.5 mm",38,w-28,kind="line")}</div><div style="margin:8px 0 6px">{taper("Strength","45%",45,w-28,kind="line")}</div>{sw("Scale with the canvas",True,"min-height:44px" if lg else "")}</div></div>'
gm2=gm.replace(f'<div style="padding:8px 14px 10px">{pk(59,48,10,8,False,0)}</div>',ppanel(288,48)).replace(gi("box","Two-point perspective",True),gi("box","Two-point perspective",False,"Perspective.dc.html"))
assert gm2!=gm
board('PaperSwitch','X6 · Paper, switched while drawing',1440,880,top(active='Guides')+dkpg(onsheet(96,40,960)+toolbar()+lzoom(),gm2),inter=True,css=PKCSS,live={**PK0,'zl':'92%','zoom':'scale(1)',**zlive(1)},script=(PSW%1).replace("v.zl = Z[s.z] + '%'","v.zl = Math.round(Z[s.z] * .92) + '%'"))
board('PaperZoom','X7 · Zoomed in, paper scales with drawing',1440,880,top()+desk(onsheet(200,28,1040,oy='46%')+toolbar()+lzoom()),inter=True,live={**PK0,'zl':'200%','zoom':'scale(2)',**zlive(2)},script=PSW%2)
LINES=(('#b4bcc6','Grey'),('#8fb0d6','Blue'),('#9cc3a5','Green'),('#e3a79b','Red'))
def canvasbody(w,m='d'):
    """m: d computer, t tablet, p phone. On a phone a slider sits under its name"""
    lg=m!='d';ph=m=='p';gp=12 if ph else 16;t=(w-3*gp)//4 if ph else min(150,(w-3*gp)//4)
    big=lambda s:s.replace('class="chip','style="height:44px;padding:0 16px" class="chip') if lg else s
    sl_=lambda n,v,p:f'<div class="srow" style="display:block;padding:12px 0 2px"><div class="r" style="justify-content:space-between"><span class="sl">{n}</span><span class="cap">{v}</span></div>{taper(n,v,p,w,False,"line",lg=True)}</div>' if ph else setrow(n,f'<span class="cap" style="margin-right:8px">{v}</span>{taper(n,v,p,240,False,"line",lg=lg)}')
    sq=lambda c,i,n:f'<span style="width:44px;height:44px;display:flex;align-items:center;justify-content:center">{swatch(c,28,i==0,n)}</span>' if lg else swatch(c,24,i==0,n)
    cols=''.join(sq(c,i,n) for i,(c,n) in enumerate(LINES))
    return sgrp('Paper for new canvases',f'<div style="padding:8px 0 12px">{pk(t,round(t*(.86 if ph else .68)),16 if ph else 18,gp)}</div><div style="opacity:{{{{ dm }}}}">{sl_("Spacing","7.5 mm",38)}{sl_("Strength","45%",45)}'+setrow('Line colour',f'<span class="r" style="gap:{0 if lg else 10}px;margin-right:{-12 if lg else -6}px">{cols}{g("palette","Choose a colour")}</span>')+srsw('Scale with the canvas',True)+srsw('Snap to the lines',False)+srsw('Show in exports',False)+'</div>')+sgrp('New canvas opens with',f'<div style="padding-top:8px">{big(chips("New canvas opens with",["Last one used","Squiggle","Blot","Other half","Nothing"],0))}</div>')
board('PaperPref','X8 · Settings, canvas',1440,880,setpage('Canvas','Canvas',f'<div style="{SW_}">{canvasbody(800)}</div>'),inter=True,css=PKCSS,live={**PK0,'p0':'pk on','p1':'pk','dm':'.35'},script=PSET%0)
# tablet: panel opens from the top row
trules=(sep+gm2.split(sep,1)[1].rsplit('</section>',1)[0]).replace('padding:6px 14px','padding:13px 14px')
tboard('TabletPaper','R17 · Tablet, paper',tt(on='Guides')+dkpg(onsheet(90,138,752)+tleft(),f'<section role="dialog" aria-label="Guides" class="pop" style="position:absolute;right:12px;top:8px;width:248px">{ppanel(328,56,True)}<div style="padding-bottom:6px">{trules}</div></section>',782,True,328),css=PKCSS,live={**PK0,'zl':'100%','zoom':'scale(1)',**zlive(1)},script=PSW%1)
# phone
board('PhonePaper','S19 · Phone, paper',390,844,ph.replace(g('ruler','Guides',False,'PhonePaper.dc.html'),g('ruler','Guides',True,'PhoneDraw.dc.html'))+pd.replace('<div style="position:absolute;left:-142px;top:20px',psheets(20)+'<div style="position:absolute;left:-142px;top:20px')+'</main>'+pabove('Guides',ppanel(390,72,True).replace('padding:14px 14px 12px','padding:16px 16px 12px').replace('width:85px','width:83px').replace('width="362"','width="358"').replace('width:362px','width:358px'))+pbar(),inter=True,css=PKCSS,live=PK0,script=PSET%1)

# tablet: the More menu, same order as desktop
tmm=mm.replace('padding:6px 14px','padding:13px 14px').replace('height:36px','height:44px')
tboard('TabletMore','R18 · Tablet, more menu',tt(on='More')+dkpg(sheet(90,138,752)+tleft(),tmm,782,True,328))
