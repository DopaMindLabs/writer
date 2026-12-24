"""The first open butterfly: pink front wings melting through white and lilac into blue back wings. No outlines,
one half still to draw. Invented, not a real species. Each wing is a fan: u runs from its top edge (0) to its
bottom edge (1), s from the body (0) to the rim (1). Colour is soft gradients inside the wing, no filters."""
import math
W,H=1160,780;CX,CY=580,350
ART='/tmp/paper-app/art/'
f=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')
mix=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
line=lambda pts,close=True:'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in pts)+('Z' if close else '')
def spline(P,n=20):
    """a smooth line through P[1] to P[-2]; the two ends only set its direction there"""
    S=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n):
            t=k/n;S.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return S+[tuple(P[-2])]
class Wing:
    """root, the control points of the top and bottom edge, the points the rim runs through, and how deep it dips at each vein"""
    def __init__(w,root,top,rim,low,veins,dip):
        k=lambda c,e:(e[0]-(e[0]-c[0])*.5,e[1]-(e[1]-c[1])*.5)
        w.root,w.top,w.low,w.veins,w.dip=root,top,low,veins,dip;w.rim=spline([k(top,rim[0])]+rim+[k(low,rim[-1])])
    def edge(w,u):
        k=min(max(u,0),1)*(len(w.rim)-1);j=min(int(k),len(w.rim)-2);return mix(w.rim[j],w.rim[j+1],k-j)
    def at(w,u,s):
        u=min(max(u,0),1);e=w.edge(u);r=w.root;a,b=w.rim[0],w.rim[-1]
        c=mix((w.top[0]-(r[0]+a[0])/2,w.top[1]-(r[1]+a[1])/2),(w.low[0]-(r[0]+b[0])/2,w.low[1]-(r[1]+b[1])/2),u);m=((r[0]+e[0])/2+c[0],(r[1]+e[1])/2+c[1])
        near=min(abs(u-v) for v in w.veins);s=s*(1-w.dip*math.exp(-(near/.03)**2)*s**6);return mix(mix(r,m,s),mix(m,e,s),s)
    def shape(w,u0=0,u1=1,s0=0,s1=1,n=40,m=160):
        m=max(12,int(m*(u1-u0)))
        return[w.at(u0,s0+(s1-s0)*i/n) for i in range(n)]+[w.at(u0+(u1-u0)*i/m,s1) for i in range(m)]+[w.at(u1,s1-(s1-s0)*i/n) for i in range(n)]+([w.at(u1-(u1-u0)*i/m,s0) for i in range(m)] if s0 else [])
FORE=Wing((8,-30),(222,-286),[(424,-320),(506,-322),(549,-282),(532,-206),(506,-134),(494,-62),(472,8),(414,54),(328,56)],(165,44),[.14,.27,.40,.53,.66,.80],0)
HIND=Wing((6,-34),(190,-52),[(372,10),(440,82),(462,160),(444,240),(396,312),(330,368),(254,398),(184,380),(136,322)],(46,170),[.12,.25,.38,.51,.64,.77,.89],.02)
class Side:
    """collects gradients and shapes for one side"""
    def __init__(z):z.defs,z.o,z.n=[],[],0
    def grad(z,kind,attrs,stops):
        z.n+=1;i=f'{kind[0]}{z.n}';z.defs.append(f'<{kind}Gradient id="{i}" {attrs}>'+''.join(f'<stop offset="{o}" stop-color="{c}"'+(f' stop-opacity="{a}"' if a<1 else '')+'/>' for o,c,a in stops)+f'</{kind}Gradient>');return i
    def ramp(z,a,b,*stops):return z.grad('linear',f'gradientUnits="userSpaceOnUse" x1="{f(a[0])}" y1="{f(a[1])}" x2="{f(b[0])}" y2="{f(b[1])}"',stops)
    def glow(z,x,y,rx,ry,turn,c,a):
        i=z.grad('radial','',[(0,c,a),(.45,c,round(a*.62,2)),(1,c,0)]);z.o.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" transform="rotate({turn} {x} {y})" fill="url(#{i})"/>')
    def open(z,name,w):
        z.defs.append(f'<clipPath id="{name}-shape"><path d="{line(w.shape())}"/></clipPath>');z.o.append(f'<g id="{name}" clip-path="url(#{name}-shape)">')
    def fill(z,w,i):z.o.append(f'<path d="{line(w.shape())}" fill="url(#{i})"/>')
    def folds(z,w,c,a):
        """each strip between two veins is lighter along one side, like folded silk"""
        V=[0]+w.veins+[1]
        for u0,u1 in zip(V,V[1:]):
            p,q=w.at(u0,.7),w.at(u1,.7);i=z.ramp(p,q,(0,c,a),(1,c,0));z.o.append(f'<path d="{line(w.shape(u0,u1,0,1,24))}" fill="url(#{i})"/>')
    def vein(z,w,c,a,wide=2.6):
        d=''
        for u in w.veins:
            P=[w.at(u,.08+.92*i/30) for i in range(31)];A,B=[],[]
            for i,(x,y) in enumerate(P):
                g,h=P[max(0,i-1)],P[min(30,i+1)];dx,dy=h[0]-g[0],h[1]-g[1];l=math.hypot(dx,dy);t=wide*(1-.72*i/30)*min(1,(i+.3)/7)/2;A.append((x-dy/l*t,y+dx/l*t));B.append((x+dy/l*t,y-dx/l*t))
            d+=line(A+B[::-1])
        z.o.append(f'<path d="{d}" fill="{c}" fill-opacity="{a}"/>')
    def spot(z,w,u,s,rx,ry,a):
        x,y=w.at(u,s);p,q=w.at(u,s-.04),w.at(u,s);i=z.grad('radial','',[(0,'#fff',a),(.6,'#fff',a),(1,'#fff',0)]);z.o.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{rx}" ry="{ry}" transform="rotate({math.degrees(math.atan2(q[1]-p[1],q[0]-p[0])):.0f} {f(x)} {f(y)})" fill="url(#{i})"/>')
def side():
    z=Side()
    z.open('hind-wing',HIND)
    z.fill(HIND,z.ramp((250,-10),(270,400),(0,'#c9bdf0',1),(.28,'#b4c8f7',1),(.62,'#93d0fa',1),(1,'#7cc3f5',1)))
    z.glow(250,190,190,120,38,'#ffffff',.75);z.glow(400,70,150,90,30,'#f3c6e6',.7);z.glow(60,60,130,110,30,'#8f97e0',.75);z.glow(330,350,190,80,-35,'#6dbcf3',.6)
    z.folds(HIND,'#ffffff',.42);z.vein(HIND,'#5f9fe0',.38)
    z.o.append('</g>')
    z.open('fore-wing',FORE)
    z.fill(FORE,z.ramp((330,-330),(300,70),(0,'#ff9dc3',1),(.34,'#ffc3da',1),(.7,'#ffe1ec',1),(1,'#efd2f0',1)))
    z.glow(330,-150,210,90,-28,'#ffffff',.95);z.glow(400,-20,150,60,-10,'#ffffff',.55);z.glow(520,-290,150,90,20,'#ff86b5',.75);z.glow(230,-240,260,46,-38,'#ff8dba',.8);z.glow(510,-60,60,150,10,'#ffa5c8',.6)
    z.glow(60,-20,190,80,-12,'#a9a2ea',.85);z.glow(20,-24,90,60,-10,'#8089da',.8)
    z.folds(FORE,'#ffffff',.42);z.vein(FORE,'#e873a6',.34)
    for u,s,x,y,a in((.20,.93,15,7,.95),(.30,.945,10,5.5,.95),(.39,.95,7,4.5,.9),(.215,.83,22,9,.8)):z.spot(FORE,u,s,x,y,a)
    z.o.append('</g>');return z
FEEL=[(0,-60),(8,-104),(30,-176),(70,-242),(120,-292),(152,-318)]
def feeler():
    p=spline(FEEL,16);n=len(p);A,B=[],[]
    for i,(x,y) in enumerate(p):
        a,b=p[max(0,i-1)],p[min(n-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy);t=i/(n-1);q=max(0,(t-.8)/.2);w=1.7+3.2*q*q*(3-2*q);A.append((x-dy/d*w,y+dx/d*w));B.append((x+dy/d*w,y-dx/d*w))
    x,y=p[-1];return f'<g id="antenna" fill="#ee93b7"><path d="{line(A+B[::-1])}"/><circle cx="{f(x)}" cy="{f(y)}" r="4.9"/></g>'
def body(z):
    i=z.grad('linear','x1="0" y1="0" x2="0" y2="1"',[(0,'#e795c2',1),(.16,'#a79be2',1),(.45,'#7f8fdc',1),(1,'#8fc0f3',1)]);j=z.grad('linear','x1="0" y1="0" x2="1" y2="0"',[(0,'#fff',0),(.42,'#fff',.42),(.6,'#fff',.1),(1,'#fff',0)])
    P='M0 -84C13 -84 19 -64 18 -38C17 -12 11 0 12 24C13 72 10 138 0 178C-10 138 -13 72 -12 24C-11 0 -17 -12 -18 -38C-19 -64 -13 -84 0 -84Z'
    return f'<path d="{P}" fill="url(#{i})"/><path d="{P}" fill="url(#{j})"/><circle cx="0" cy="-94" r="16" fill="#ea8fb8"/>'
def outside(p,O):
    """the runs of p that lie outside the shape O"""
    def inn(x,y):
        c=False
        for (a,b),(d,e) in zip(O,O[1:]+O[:1]):
            if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a:c=not c
        return c
    runs,r=[],[]
    for q in p:
        if inn(*q):
            if len(r)>3:runs.append(r)
            r=[]
        else:r.append(q)
    return runs+([r] if len(r)>3 else [])
def dots(col='#8c8c8c'):
    st=lambda w,g:f'fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-dasharray="0.1 {g}"'
    F_=FORE.shape();big=''.join(line(q,False) for q in outside(HIND.shape(),F_))+line(F_)+line(spline(FEEL,16),False)
    small=''.join(line([FORE.at(u,s/40) for s in range(12,39)],False) for u in FORE.veins)+''.join(line(q,False) for u in HIND.veins[1:-1] for q in outside([HIND.at(u,s/40) for s in range(14,39)],F_))
    return f'<path d="{big}" {st(4.2,11.5)}/><path d="{small}" {st(3,12)}/>'
def save(n,b,d):open(ART+n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{d}</defs><g transform="translate({CX} {CY})">{b}</g></svg>')
if __name__=='__main__':
    z=side();B,A=body(z),feeler();S,D=''.join(z.o),''.join(z.defs)
    save('butterfly-half',f'<g id="guide">{dots()}</g><g transform="scale(-1 1)">{S}{A}</g><g id="body">{B}</g>',D)
    save('butterfly',f'<g id="wings">{S}{A}</g><use href="#wings" transform="scale(-1 1)"/><g id="body">{B}</g>',D)
