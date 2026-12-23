"""The first open butterfly: pink, blue and white, one half still to draw. Invented, not a real species."""
import math,random,sys
sys.path.insert(0,'/tmp/paper-app/gen')
src=open('/tmp/paper-app/gen/art.py').read()
exec(src[:src.index("R=random.Random(11)")])          # f, taper, walk, wash, save
W,H=1160,780;CX,CY=580,338
INK='#17123a';WHITE='#ffffff'
mix=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
line=lambda pts,close=False:'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in pts)+('Z' if close else '')
def smooth(p,n=14):
    P=[p[0]]+list(p)+[p[-1]];S=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n):
            t=k/n;S.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return S+[tuple(p[-1])]
# A wing is a fan. Each vein runs from the root to a point on the edge; u counts veins, s runs from root (0) to edge (1).
class Wing:
    def __init__(w,root,ends,lobe):
        w.root,w.V,w.lobe=root,[],lobe
        for (x,y),b in ends:
            dx,dy=x-root[0],y-root[1];w.V.append((root,(root[0]+dx*.5+dy*b,root[1]+dy*.5-dx*b),(x,y)))
        w.n=len(ends)-1;w.K=24
        E=[e for e,_ in ends];w.rim=smooth(E,w.K)                          # a round edge through the vein ends
    def vein(w,i,s):
        a,c,b=w.V[i];return mix(mix(a,c,s),mix(c,b,s),s)
    def at(w,u,s):
        i=min(max(int(u),0),w.n-1);q=u-i;s=s*(1+w.lobe[i]*math.sin(math.pi*min(max(q,0),1))*max(0,s)**4)
        x,y=mix(w.vein(i,s),w.vein(i+1,s),q)
        if s<=0:return x,y
        k=min(max(u,0),w.n)*w.K;j=min(int(k),len(w.rim)-2);a,b=mix(w.V[i][2],w.V[i+1][2],q),mix(w.rim[j],w.rim[j+1],k-j);h=s**3
        return x+(b[0]-a[0])*h,y+(b[1]-a[1])*h
    def gap(w,i,j,s):
        a,b=w.vein(i,s),w.vein(j,s);return math.hypot(a[0]-b[0],a[1]-b[1]) or 1
    def edge(w,k=16):return[w.at(i/k,1) for i in range(w.n*k+1)]
    def outline(w):
        p=[w.vein(0,i/40) for i in range(40)]+w.edge()+[w.vein(w.n,1-i/40) for i in range(1,41)];k=6
        return p[:k]+[(sum(q[0] for q in p[i-k:i+k+1])/(2*k+1),sum(q[1] for q in p[i-k:i+k+1])/(2*k+1)) for i in range(k,len(p)-k)]+p[-k:]   # no sharp corners
    def cell(w,i,j,s0,s1,g=5,r0=10,r1=None,n=44):
        """the part between vein i and vein j, g px in from each, with round ends"""
        m=(i+j)/2;a,b=w.at(m,s0),w.at(m,s1);L=math.hypot(a[0]-b[0],a[1]-b[1]);A,B=[],[]
        wd=lambda s:w.gap(i,j,s)-2*g
        r1=r1 or .5*wd(s1);r0=min(r0,.5*wd(s0));r1=min(r1,.5*wd(s1),L*.6);T=[(1-math.cos(math.pi*k/n))/2 for k in range(n+1)]
        for t in T:
            d,e=t*L,(1-t)*L;c=0
            if d<r0:c=r0-math.sqrt(max(0,r0*r0-(r0-d)**2))
            if e<r1:c=max(c,r1-math.sqrt(max(0,r1*r1-(r1-e)**2)))
            s=s0+(s1-s0)*t;q=(g+c)/w.gap(i,j,s)*(j-i);q=min(q,(j-i)/2);A.append(w.at(i+q,s));B.append(w.at(j-q,s))
        return A+B[::-1]
FORE=Wing((16,-40),[((474,-306),.20),((546,-276),.14),((562,-212),.085),((548,-150),.045),((522,-88),.015),((492,-28),-.01),((456,28),-.035),((410,78),-.07)],[.0,.006,.008,.008,.008,.008,.0])
HIND=Wing((16,-14),[((428,20),.10),((464,90),.07),((460,168),.035),((424,238),.005),((366,294),-.02),((290,328),-.045),((206,332),-.06),((130,302),-.08),((62,234),-.10)],[.006,.016,.018,.02,.02,.018,.012,.0])
TAIL=smooth([(328,284),(346,330),(348,366),(338,398),(326,420)])          # one swallowtail, narrow then round
TW=[(0,70),(.24,30),(.5,17),(.75,20),(1,25)]
PAL=dict(
 fore=[(0,'#ffffff'),(.13,'#ffc0df'),(.3,'#ff4fa8'),(.46,'#ff1688'),(.55,'#ff7fc0'),(.61,'#ffffff'),(.665,'#ffffff'),(.72,'#86dcff'),(.81,'#1c93ff'),(.9,'#0b3ff0'),(1,'#0b2fc8')],
 hind=[(0,'#ffffff'),(.13,'#b8e8ff'),(.32,'#26a4ff'),(.47,'#0d4af2'),(.56,'#7cc9ff'),(.62,'#ffffff'),(.675,'#ffffff'),(.735,'#ffa3d3'),(.82,'#ff3d9f'),(.9,'#ff0f82'),(1,'#d90a72')])
def wide(pts,W_):
    """a shape of changing width along a line"""
    A,B=[],[]
    for i,(x,y) in enumerate(pts):
        t=i/(len(pts)-1);a=pts[max(0,i-1)];b=pts[min(len(pts)-1,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy) or 1
        for (t0,w0),(t1,w1) in zip(W_,W_[1:]):
            if t<=t1:q=(t-t0)/(t1-t0);q=q*q*(3-2*q);w=(w0+(w1-w0)*q)/2;break
        A.append((x-dy/d*w,y+dx/d*w));B.append((x+dy/d*w,y-dx/d*w))
    return A+B[::-1]
def tone(P,s):
    for (a,c),(b,d) in zip(P,P[1:]):
        if s<=b:t=(s-a)/(b-a);break
    else:d=c=P[-1][1];t=0
    h=lambda c:[int(c[i:i+2],16) for i in(1,3,5)];return '#%02x%02x%02x'%tuple(round(x+(y-x)*t) for x,y in zip(h(c),h(d)))
def side(R,P=PAL):
    defs,o=[],[]
    def grad(w,m,s0,s1,pal,k):
        a,b=w.at(m,s0),w.at(m,s1);S=sorted({s0,s1,*[s for s,_ in pal if s0<s<s1]});i=f'{k}{len(defs)}'
        defs.append(f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{f(a[0])}" y1="{f(a[1])}" x2="{f(b[0])}" y2="{f(b[1])}">'+''.join(f'<stop offset="{(s-s0)/(s1-s0):.3f}" stop-color="{tone(pal,s)}"/>' for s in S)+'</linearGradient>');return i
    def paint(w,i,j,s0,s1,pal,k,g=5,r0=10,r1=None,dens=1):
        pts=w.cell(i,j,s0,s1,g,r0,r1);G=grad(w,(i+j)/2,s0,s1,pal,k);b=[f'<path d="{line(pts,True)}" fill="url(#{G})"/>']
        # fine scales: short strokes along the grain, lighter and darker than the paint under them
        dk,lt={'#b3005f':[],'#0726ad':[]},[]
        wd=w.gap(i,j,(s0+s1)/2);n=int(dens*wd*(s1-s0)*2.3)
        for _ in range(n):
            s=R.uniform(s0+.02,s1-.03);q=(g+3)/w.gap(i,j,s);
            if q>.42:continue
            u=i+(j-i)*R.uniform(q,1-q);l=R.uniform(.025,.07);e=min(s+l,s1-.012);p=[w.at(u,s),w.at(u,(s+e)/2),w.at(u,e)];t=taper(p,R.uniform(1.1,2.1),.4,.1,R);c=[int(tone(pal,s)[i_:i_+2],16) for i_ in(1,3,5)]
            if min(c)>150 or R.random()<.45:lt.append(t)
            else:dk['#b3005f' if c[0]>c[2] else '#0726ad'].append(t)
        b.append(f'<path d="{"".join(lt)}" fill="#fff" fill-opacity=".42"/>'+''.join(f'<path d="{"".join(d)}" fill="{c}" fill-opacity=".34"/>' for c,d in dk.items() if d))
        # ink runs in from the end of the cell, like a pen flicked inwards
        k_=[]
        for _ in range(int(wd*.42)):
            u=R.uniform(.12,.88);q=abs(u-.5)*2;s=s1-(s1-s0)*.02-.045*q**3;p=[w.at(i+(j-i)*u,s+.01),w.at(i+(j-i)*u,s-R.uniform(.02,.075))];k_.append(taper([p[0],mix(*p,.5),p[1]],2.2,.3,.1,R))
        b.append(f'<path d="{"".join(k_)}" fill="{INK}"/>');o.append(''.join(b))
    def spot(w,u,s,rx,ry,c=WHITE):
        x,y=w.at(u,s);a,b=w.at(u,s-.03),w.at(u,min(1,s+.03));r=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]));o.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="{f(rx)}" ry="{f(ry)}" transform="rotate({r:.0f} {f(x)} {f(y)})" fill="{c}"/>')
    o.append(f'<path d="M0 -44L90 -18L0 12Z" fill="{INK}"/>')
    # hind wing first, the fore wing lies over it
    for w,pal,k in((HIND,P['hind'],'h'),(FORE,P['fore'],'f')):
        o.append(f'<g id="{"hind-wing" if k=="h" else "fore-wing"}">');O=w.outline();o.append(f'<path d="{line(O,True)}" fill="{INK}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>')
        if k=='h':
            o.append(f'<path d="{line(wide(TAIL,TW),True)}" fill="{INK}"/><circle cx="326" cy="420" r="12.5" fill="{INK}"/><path d="{line(wide(TAIL[16:],[(0,2),(.35,5),(1,12)]),True)}" fill="#ff1f8f"/><circle cx="326" cy="420" r="6" fill="#ff1f8f"/>')
            paint(w,1,5,.12,.47,pal,k,4.5,12,40)                       # the middle cell
            for i,a,b in((0,.12,.915),(1,.5,.92),(2,.515,.92),(3,.515,.92),(4,.5,.92),(5,.2,.915),(6,.2,.915),(7,.22,.91)):paint(w,i,i+1,a,b,pal,k,3.4)
            for i in range(6):
                for q in(.3,.7):spot(w,i+q,.966,3,min(7.5,w.gap(i,i+1,.95)*.13))
        else:
            paint(w,1,5,.1,.5,pal,k,4.5,10,36)
            paint(w,0,1,.18,.9,pal,k,3.4,4)
            for i,a,b in((1,.53,.9),(2,.545,.91),(3,.545,.915),(4,.53,.92),(5,.16,.92),(6,.14,.92)):paint(w,i,i+1,a,b,pal,k,3.4)
            for i in range(1,7):
                for q in(.3,.7):spot(w,i+q,.962,3,min(7,w.gap(i,i+1,.95)*.13))
        # a light edge along the veins, so the wings shine
        o.append(f'<path d="{"".join(taper([w.at(i+.0,s/20) for s in range(3,17)],1.1,.5,.1,R) for i in range(1,w.n))}" fill="#fff" fill-opacity=".28"/>');o.append('</g>')
    # antenna with a club
    A=smooth([(7,-104),(26,-166),(62,-220),(112,-262)]);o.append(f'<path d="{taper(A,3.6,2.6,.06,R)}{taper(smooth([(98,-251),(112,-262),(126,-271)]),4,11,.04,R)}" fill="{INK}"/><circle cx="126" cy="-271" r="5.6" fill="{INK}"/><circle cx="125" cy="-272" r="2" fill="#ff6db9"/>')
    return ''.join(defs),''.join(o)
def body(R):
    o=f'<path d="M-15 6C-22 60 -17 150 0 206C17 150 22 60 15 6Z" fill="{INK}"/><ellipse cx="0" cy="-34" rx="23" ry="52" fill="{INK}"/><ellipse cx="0" cy="-94" rx="15" ry="14" fill="{INK}"/>'
    for y,w in((40,17),(62,17.4),(84,17),(105,16),(125,14),(144,11.6),(161,9)):o+=f'<path d="{taper([(-w,y-3),(-w*.5,y+3),(0,y+5),(w*.5,y+3),(w,y-3)],2.2,2.2,.1,R)}" fill="{'#ff6db9' if y in(40,84,125,161) else '#7fd0ff'}"/>'
    fur={'#ff4fa8':[], '#7fd0ff':[], '#ffffff':[], INK:[]}
    for i in range(230):
        a=R.uniform(0,6.283);q=R.random()**.5;x,y=20*q*math.cos(a),-36+46*q*math.sin(a);b=math.atan2(y+66,x*1.7);l=R.uniform(8,14);c=R.choices(list(fur),(5,3,2,3))[0]
        fur[c].append(taper([(x,y),(x+l*.5*math.cos(b),y+l*.5*math.sin(b)+1),(x+l*math.cos(b),y+l*math.sin(b)+3)],2.8,.5,.08,R))
    o+=''.join(f'<path d="{"".join(d)}" fill="{c}"/>' for c,d in fur.items())
    for s in(-1,1):o+=f'<circle cx="{s*11}" cy="-98" r="7" fill="{INK}"/><circle cx="{s*11-2}" cy="-101" r="2" fill="#fff"/><circle cx="{s*5}" cy="-84" r="2.4" fill="#fff"/>'
    return o
def outside(p,O):
    """the runs of p that lie outside the shape O"""
    def inn(x,y):
        c=False
        for (a,b),(d,e) in zip(O,O[1:]+O[:1]):
            if (b>y)!=(e>y) and x<(d-a)*(y-b)/(e-b)+a:c=not c
        return c
    runs,k=[],[]
    for q in p:
        if inn(*q):
            if len(k)>3:runs.append(k)
            k=[]
        else:k.append(q)
    return runs+([k] if len(k)>3 else [])
def dots(col='#8c8c8c'):
    st=lambda w,g:f'fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-dasharray="0.1 {g}"'
    tw=wide(TAIL,TW);h=len(tw)//2;a0=math.atan2(tw[h-1][1]-420,tw[h-1][0]-326);tail=tw[14:h]+[(326+12.5*math.cos(a0-math.pi*i/12),420+12.5*math.sin(a0-math.pi*i/12)) for i in range(1,12)]+tw[h:-14]
    F_=FORE.outline();big=''.join(line(q) for q in outside(HIND.outline(),F_))+line(tail)+line(F_,True)+line(smooth([(7,-104),(26,-166),(62,-220),(118,-266)]))
    sm=line(FORE.cell(1,5,.12,.5,5,10,34),True)+''.join(line(q) for q in outside(HIND.cell(1,4,.13,.47,5,12,30),F_))+''.join(line([FORE.at(i,s/20) for s in range(11,19)]) for i in range(1,7))+''.join(line([HIND.at(i,s/20) for s in range(10,18)]) for i in(2,3,4))
    return f'<path d="{big}" {st(4.2,11.5)}/><path d="{sm}" {st(3,12)}/>'
if __name__=='__main__':
    R=random.Random(23);D,S=side(R);B=body(R);g=f'<g transform="translate({CX} {CY})">'
    save('butterfly-half',W,H,f'{g}<g id="guide">{dots()}</g><g transform="scale(-1 1)">{S}</g><g id="body">{B}</g></g>',defs=D)
    save('butterfly',W,H,f'{g}<g id="wings">{S}</g><use href="#wings" transform="scale(-1 1)"/><g id="body">{B}</g></g>',defs=D)
