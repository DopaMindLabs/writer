# ---- annotating by hand: loose pen marks and handwriting, kept as drawn (nothing is recognised or tidied)
import random as _r, math as _m
RED='#c4302b'
def ink(pts,w=4,seed=1,wob=1.0,col=RED):
    """one pen stroke through pts: smooth, slightly unsteady, thinner at both ends"""
    rnd=_r.Random(seed);P=[pts[0]]+list(pts)+[pts[-1]];S=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(14):
            t=k/14;S.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    S.append(tuple(pts[-1]));n=len(S);ph=[rnd.random()*6.3 for _ in range(4)]
    L=[];R=[]
    for i,(x,y) in enumerate(S):
        x+=wob*(.7*_m.sin(i*.21+ph[0])+.35*_m.sin(i*.53+ph[1]));y+=wob*(.7*_m.sin(i*.19+ph[2])+.35*_m.sin(i*.47+ph[3]))
        p,q=S[max(0,i-1)],S[min(n-1,i+1)];dx,dy=q[0]-p[0],q[1]-p[1];l=_m.hypot(dx,dy) or 1
        e=min(1,.45+min(i,n-1-i)/6);h=w/2*e*(.9+.16*_m.sin(i*.13+ph[1]))
        L.append((x-dy/l*h,y+dx/l*h));R.append((x+dy/l*h,y-dx/l*h))
    f=lambda q:' '.join(f'{x:.1f} {y:.1f}' for x,y in q)
    return f'<path d="M{f(L)} L{f(R[::-1])}Z" fill="{col}"></path>'
def loop(cx,cy,a,b,turn=-.2,seed=1,w=4):
    """a hand-drawn ring: overshoots where it closes"""
    rnd=_r.Random(seed);pts=[]
    for k in range(15):
        t=-2.0+k*(2*_m.pi+.55)/14;q=1+.035*rnd.uniform(-1,1)+(.05 if k>12 else 0)
        x,y=a*q*_m.cos(t),b*q*_m.sin(t);pts.append((cx+x*_m.cos(turn)-y*_m.sin(turn),cy+x*_m.sin(turn)+y*_m.cos(turn)))
    return ink(pts,w,seed)
def head(x,y,ang,s=15,w=4,seed=1):
    e=lambda d:(x-s*_m.cos(ang+d),y-s*_m.sin(ang+d))
    return ink([e(.55),((e(.55)[0]+x)/2,(e(.55)[1]+y)/2),(x,y)],w,seed,.4)+ink([(x,y),((e(-.6)[0]+x)/2,(e(-.6)[1]+y)/2),e(-.6)],w,seed+1,.4)
def note(x,y,t,fs=34,rot=-3):return f'<span class="hand" style="left:{x}px;top:{y}px;font-size:{fs}px;color:{RED};font-weight:600;transform:rotate({rot}deg);transform-origin:left center">{t}</span>'
def byhand(W,H,marks,notes,bar,fs):
    x,y,l,t=bar
    return f'<svg width="{W}" height="{H}" role="img" aria-label="Marks drawn by hand" style="position:absolute;left:0;top:0"><rect x="{x}" y="{y}" width="{l}" height="4" fill="#111"></rect>{marks}</svg><span style="position:absolute;left:{x}px;width:{l}px;top:{y-fs*1.25-6:.0f}px;text-align:center;font-size:{fs}px;line-height:{fs*1.25:.0f}px;font-weight:500;color:#111">{t}</span>'+notes
def handset(k=1.0,w=4):
    q=lambda *p:[(a*k,b*k) for a,b in p]
    m=loop(704*k,452*k,92*k,66*k,-.12,3,w)
    m+=ink(q((846,326),(836,356),(812,384),(778,402)),w,5)+head(778*k,402*k,2.72,17*max(k,.9),w,6)
    m+=ink(q((462,196),(446,199),(444,214),(446,250),(444,290),(446,330),(448,342),(464,345)),w,8)
    m+=ink(q((934,196),(948,212),(960,232),(972,252)),w,10)+head(972*k,252*k,1.03,16*max(k,.9),w,11)
    m+=ink(q((800,320),(835,314),(880,315),(918,308)),w*.9,12)
    fs=36*max(k,.88)
    n=note(796*k,276*k,'dense here',fs)+note(270*k,250*k,'measure this',fs,-4)+note(850*k,152*k,'second cell?',fs,-3)
    return m,n
M,N=handset()
board('AnnotateHand','T4 · Annotate by hand',1440,880,top('Cortex slide')+desk(paper(img('micro','width:1040px;height:700px',ALT)+byhand(1040,700,M,N,(40,656,140,'20 µm'),16))+vside(size=22)+obar('Annotate',annobar('Freehand'))+toolbar('Annotate',RED,tools=PT)+zoom('100%')),inter=True)
M,N=handset(S_)
tboard('TabletAnnotateHand','R11 · Tablet, annotate by hand',tt('Cortex slide')+tdesk(tpaper(img('micro','width:980px;height:660px',ALT)+byhand(980,660,M,N,(*sc(40,656),132,'20 µm'),16))+tob('Annotate',annobar('Freehand'))+tleft('Annotate',RED,PT,22)))
pm=loop(301,305,50,42,-.1,3,3.4)+ink([(312,206),(314,222),(311,238),(306,254)],3.4,5)+head(306,254,1.85,13,3.4,6)+ink([(162,108),(150,110),(149,124),(150,160),(149,196),(151,208),(163,211)],3.4,8)
pn=note(243,172,'dense here',28)+note(54,142,'measure',28,-4)
board('PhoneAnnotateHand','S14 · Phone, annotate by hand',390,844,ph2+fr(img('micro','position:absolute;'+PS,ALT)+byhand(360,470,pm,pn,(20,444,84,'20 µm'),14))+vside(size=22,top='44%',lg=True).replace('left:16px;top:44%','left:0;top:44%')+prow2('Annotate',g('signature','Freehand',True)+g('tag','Label',False,'PhoneAnnotate.dc.html')+g('move-up-right','Arrow')+num()+g('square','Box')+g('highlighter','Highlight')+g('ruler-dimension-line','Scale bar'))+pb2('Annotate').replace('background:#161616',f'background:{RED}'),inter=True)
