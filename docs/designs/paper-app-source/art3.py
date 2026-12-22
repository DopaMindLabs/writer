"""Moth with one half still to draw, squiggles, and the flamingo one of them becomes. All invented."""
import math,random,sys
sys.path.insert(0,'/tmp/paper-app/gen')
src=open('/tmp/paper-app/gen/art.py').read()
exec(src[:src.index("R=random.Random(11)")])          # f, taper, walk, wash, save
INK='#161616'
def bez(P,n=40):
    o=[]
    for i in range(0,len(P)-1,3):
        a,b,c,d=P[i:i+4]
        for k in range(n):
            t=k/n;u=1-t;o.append(tuple(u**3*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t**3*d[j] for j in(0,1)))
    return o+[P[-1]]
def crom(p,n=16):
    P=[p[0]]+list(p)+[p[-1]];S=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n):
            t=k/n;S.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return S+[tuple(p[-1])]
line=lambda pts,close=False:'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in pts)+('Z' if close else '')
mix=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def quad(a,c,b,n=18):return[mix(mix(a,c,i/n),mix(c,b,i/n),i/n) for i in range(n+1)]
# ---- wings, one side only, body axis at x = 0, y down
FORE_TOP=bez([(16,-66),(120,-190),(330,-290),(556,-268)])
FORE_OUT=bez([(556,-268),(574,-240),(548,-204),(520,-150),(470,-76),(452,-14),(432,16)])+[(424,28),(408,33)]
FORE_IN=bez([(408,33),(280,24),(130,6),(20,-14)])
FORE=FORE_TOP+FORE_OUT[1:]+FORE_IN[1:]
HIND_TOP=bez([(20,-14),(150,6),(280,26),(372,60)])
HIND_OUT=bez([(372,60),(414,150),(352,232),(268,262),(240,300),(268,356),(300,392),(312,424),(262,432),(236,398),(206,350),(196,300),(176,262),(120,232),(60,170),(18,60)])
HIND=HIND_TOP+HIND_OUT[1:]
def at(pts,t):
    i=t*(len(pts)-1);k=min(int(i),len(pts)-2);return mix(pts[k],pts[k+1],i-k)
froot=(18,-40);hroot=(18,14)
FV=[(at(FORE_TOP,.62),.16),(at(FORE_TOP,.86),.12)]+[(at(FORE_OUT,t),.1-.18*t) for t in(.02,.15,.29,.43,.57,.71,.86)]+[(at(FORE_IN,.12),-.06)]
HV=[(at(HIND_OUT,t),b) for t,b in((.03,.1),(.1,.06),(.17,.02),(.235,-.03),(.36,-.1),(.72,-.02),(.82,.03))]
def vein(root,end,b,n=26):
    m=mix(root,end,.5);dx,dy=end[0]-root[0],end[1]-root[1];return quad(root,(m[0]+dy*b*1.6,m[1]-dx*b*1.6),end,n)
def dot(pts,step):
    """points every `step` px along a line"""
    o=[pts[0]];acc=0
    for a,b in zip(pts,pts[1:]):
        l=math.hypot(b[0]-a[0],b[1]-a[1])
        while acc+l>=step:
            t=(step-acc)/l;a=mix(a,b,t);o.append(a);l=math.hypot(b[0]-a[0],b[1]-a[1]);acc=0
        acc+=l
    return o
def inner(edge,root,k,wave=0,n=0):
    """a line that follows an edge, pulled towards the root"""
    return[mix(p,root,k+wave*math.sin(i/len(edge)*math.pi*2*n)) for i,p in enumerate(edge)]
EYES=[(300,-128,40),(236,136,34)]
def moth_side(R):
    o=[]
    clip=lambda i,body:f'<g clip-path="url(#{i})">{body}</g>'
    # watercolour, wet and uneven, kept inside each wing
    w=wash(470,-170,150,170,'#566a8c',R,op=.10)+wash(330,-90,190,110,'#7f93ab',R,op=.08)+wash(90,-60,170,90,'#c8553d',R,op=.12)+wash(210,-160,130,60,'#e08a3c',R,op=.07)+wash(520,-240,60,50,'#3b3f63',R,op=.10)
    o.append(clip('cf',f'<path d="{line(FORE,True)}" fill="#dfe4ec"/>'+w))
    w=wash(300,150,130,110,'#855074',R,op=.09)+wash(120,90,150,100,'#e08a3c',R,op=.12)+wash(90,60,90,60,'#c8553d',R,op=.10)+wash(268,360,60,90,'#566a8c',R,op=.10)+wash(372,150,50,90,'#3b3f63',R,op=.08)
    o.append(clip('ch',f'<path d="{line(HIND,True)}" fill="#f1e3d3"/>'+w))
    kf=[];kh=[];K=[kf]
    add=lambda pts,a,b,j=.12:K[0].append(taper(pts,a,b,j,R))
    for e,b in FV:add(vein(froot,e,b),4.2,1.1)
    K[0]=kh
    for e,b in HV:add(vein(hroot,e,b),3.6,1)
    K[0]=kf
    for (e,b),(e2,b2) in zip(FV,FV[1:]):        # cross veins
        p=vein(froot,e,b);q=vein(froot,e2,b2);t=.42+R.uniform(-.05,.05);add([at(p,t),at(q,t)],1.8,1.2)
    # hatching: short strokes from each edge along the grain
    def fringe(edge,root,n,lo,hi,w0=1.8):
        for i in range(n):
            t=(i+R.uniform(-.35,.35))/n;t=min(max(t,0),1);p=at(edge,t);L=math.hypot(root[0]-p[0],root[1]-p[1]);l=R.uniform(lo,hi)
            q=mix(p,root,min(l/L,.9));add([p,mix(p,q,.5),q],w0,.3,.05)
    fringe(FORE_OUT,froot,150,20,62);fringe(FORE_TOP[24:],froot,86,8,26,1.5);K[0]=kh;fringe(HIND_OUT[:44],hroot,86,16,48);fringe(HIND_OUT[150:],hroot,60,8,20,1.4)
    # tail grain
    for i in range(26):
        t=i/26;a=at(HIND_OUT,.24+.20*t);b=at(HIND_OUT,.70-.12*t);add([mix(a,b,.06),mix(a,b,R.uniform(.22,.42))],1.4,.3,.05)
    # scales between veins, inner third
    for root,V in((froot,FV),(hroot,HV)):
        K[0]=kf if V is FV else kh
        for (e,b),(e2,b2) in zip(V,V[1:]):
            p=vein(root,e,b);q=vein(root,e2,b2)
            for _ in range(26):
                t=R.uniform(.12,.5);s=R.uniform(.18,.82);a=mix(at(p,t),at(q,t),s);c=mix(at(p,t+.035),at(q,t+.035),s);add([a,c],1.3,.3,.05)
    # bands
    def band(edge,root,k,am,n,w,col,op=1):
        p=[mix(q,root,k+am*abs(math.sin(i/len(edge)*math.pi*n))) for i,q in enumerate(edge)]
        return f'<path d="{line(p)}" fill="none" stroke="{col}" stroke-width="{w}" stroke-opacity="{op}" stroke-linejoin="round"/>'
    fe=dot(FORE_OUT,3);he=dot(HIND_OUT[:46],3)
    o.append(clip('cf',band(fe,froot,.21,.035,8,9,'#fff',.75)+band(fe,froot,.17,.035,8,3.4,INK)+band(fe,froot,.255,.02,8,2,INK)))
    o.append(clip('ch',band(he,hroot,.225,.03,5,8,'#fff',.7)+band(he,hroot,.18,.03,5,3,INK)))
    for n in range(8):
        q=mix(at(FORE_OUT,(n+.5)/8.6),froot,.1);o.append(f'<circle cx="{f(q[0])}" cy="{f(q[1])}" r="5.5" fill="#fff" fill-opacity=".9"/>')
    o.append(clip('cf',f'<path d="{"".join(kf)}" fill="{INK}"/>')+clip('ch',f'<path d="{"".join(kh)}" fill="{INK}"/>'))
    # edges, drawn twice like a pen going back over a line
    e=[]
    for pts,a,b in((FORE_TOP,3.4,7.5),(FORE_OUT,6.5,4),(FORE_IN,4,2.6),(HIND_TOP,2.4,3.2),(HIND_OUT,5.2,3)):
        e.append(taper(pts,a,b,.14,R));e.append(taper([(x+R.uniform(-.5,.5)+1.4,y+R.uniform(-.5,.5)+1.6) for x,y in pts],1,.8,.2,R))
    o.append(f'<path d="{"".join(e)}" fill="{INK}"/>')
    # eyespots
    for cx,cy,r in EYES:
        s=f'<g transform="rotate(-14 {cx} {cy})"><ellipse cx="{cx}" cy="{cy}" rx="{r*1.16}" ry="{r}" fill="#fbf7ef"/><ellipse cx="{cx}" cy="{cy}" rx="{r*1.16}" ry="{r}" fill="none" stroke="{INK}" stroke-width="4.5"/><ellipse cx="{cx+1}" cy="{cy}" rx="{r*.84}" ry="{r*.72}" fill="#eeb136"/><ellipse cx="{cx+2}" cy="{cy}" rx="{r*.56}" ry="{r*.5}" fill="#c8553d"/><ellipse cx="{cx+3}" cy="{cy}" rx="{r*.4}" ry="{r*.36}" fill="{INK}"/><circle cx="{cx-r*.1}" cy="{cy-r*.14}" r="{r*.1}" fill="#fff"/></g>'
        ray=''.join(taper([(cx+r*1.0*math.cos(a),cy+r*.86*math.sin(a)),(cx+r*.74*math.cos(a),cy+r*.62*math.sin(a))],1.6,.4,.1,R) for a in[i/34*2*math.pi for i in range(34)])
        o.append(s+f'<path d="{ray}" fill="{INK}"/>')
    # one antenna, a feather
    A=bez([(8,-104),(30,-160),(76,-206),(142,-222)],24);d=taper(A,3.4,1.4,.1,R)
    for i in range(2,46,1):
        t=i/46;p=at(A,t);q=at(A,min(1,t+.02));dx,dy=q[0]-p[0],q[1]-p[1];l=math.hypot(dx,dy) or 1;h=26*math.sin(math.pi*min(1,t*.94+.06))**.7
        for s in(-1,1):e_=(p[0]+dx/l*h*.55-s*dy/l*h,p[1]+dy/l*h*.55+s*dx/l*h);d+=taper([p,mix(p,e_,.5),e_],1.7,.5,.08,R)
    o.append(f'<path d="{d}" fill="{INK}"/>')
    return ''.join(o)
def body(R):
    o=wash(0,-50,34,56,'#c8553d',R,op=.14,n=10)+'<path d="M-26 10C-34 70 -26 150 0 212C26 150 34 70 26 10Z" fill="#eab77c"/>';d=''
    seg=[(0,30,27),(0,58,28),(0,86,27),(0,112,25),(0,137,22),(0,160,18),(0,181,13),(0,198,8)]
    for x,y,w in seg:d+=taper([(-w,y-6),(-w*.5,y+3),(0,y+6),(w*.5,y+3),(w,y-6)],2.2,2.2,.15,R)
    for s in(-1,1):
        d+=taper([(s*a,b) for a,b in[(24,14),(29,58),(28,90),(25,118),(19,156),(9,196),(0,212)]],3.6,2,.15,R)
        for i in range(120):
            t=R.random();y=18+t*178;w=(29-20*t**2.2)*R.uniform(.35,1);d+=taper([(s*w,y),(s*w*.98,y+R.uniform(6,14))],1.4,.4,.05,R)
    for i in range(420):                        # fur
        a=R.uniform(0,2*math.pi);q=R.random()**.5;x=30*q*math.cos(a);y=-44+58*q*math.sin(a);l=R.uniform(8,22);b=math.atan2(y+70,x*1.6);d+=taper([(x,y),(x+l*.5*math.cos(b),y+l*.5*math.sin(b)+1),(x+l*math.cos(b),y+l*math.sin(b)+3)],1.8,.4,.08,R)
    h=f'<ellipse cx="0" cy="-100" rx="15" ry="13" fill="{INK}"/><circle cx="-14" cy="-102" r="6.5" fill="{INK}"/><circle cx="14" cy="-102" r="6.5" fill="{INK}"/><circle cx="-16" cy="-104" r="1.7" fill="#fff"/><circle cx="12" cy="-104" r="1.7" fill="#fff"/>'
    return o+f'<path d="{d}" fill="{INK}"/>'+h
def dots(col='#a3a3a3'):
    """the half that is still to draw"""
    st=lambda w,g:f'fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="round" stroke-dasharray="0.1 {g}"'
    A=bez([(8,-104),(30,-160),(76,-206),(142,-222)],24)
    return f'<path d="{line(FORE_TOP)}{line(FORE_OUT)}{line(FORE_IN)}{line(HIND_TOP)}{line(HIND_OUT)}{line(A)}" {st(3.4,10)}/>'+f'<path d="{"".join(line(vein(froot,e,b)) for e,b in FV[1::2])}{"".join(line(vein(hroot,e,b)) for e,b in HV[::2])}{line(inner(FORE_OUT,froot,.2))}" {st(2.2,11)}/>'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="{r*k*1.16:.1f}" ry="{r*k:.1f}" transform="rotate(-14 {x} {y})" {st(3,9)}/>' for x,y,r in EYES for k in(1,.5))
R=random.Random(17)
CL=f'<clipPath id="cf"><path d="{line(FORE,True)}"/></clipPath><clipPath id="ch"><path d="{line(HIND,True)}"/></clipPath>'
side_=moth_side(R);bod=body(R)
R2=random.Random(4);started=taper(FORE_TOP[:27],3.4,6.4,.14,R2)
MW,MH=1160,780
base=f'<g transform="translate(580 320)">'
half=base+f'<g transform="scale(-1 1)">{side_}</g>{dots()}{bod}</g>'
save('moth-half',MW,MH,half,defs=CL)
save('moth',MW,MH,base+f'<g transform="scale(-1 1)">{side_}</g>{side_}{bod}</g>',defs=CL)
print('tip of started line',FORE_TOP[26])
# ---- squiggles: one line each. The first is the flamingo's
SQ=[[(300,262),(262,232),(268,176),(322,140),(384,160),(404,226),(372,296),(338,366),(352,446),(430,486),(540,478),(664,430),(764,344),(742,292),(660,276),(560,300),(486,362),(500,424),(560,452),(572,520),(566,590),(574,652)],
[(170,470),(230,300),(330,250),(400,330),(350,430),(270,400),(300,280),(430,210),(560,280),(540,420),(440,430),(450,300),(590,210),(720,280),(700,430),(600,420),(620,300),(760,240),(880,330)],
[(520,350),(560,330),(580,370),(530,410),(470,380),(460,310),(530,260),(620,290),(650,380),(590,470),(470,480),(380,400),(380,280),(480,190),(640,190),(750,300),(740,470),(610,580),(430,570)],
[(140,520),(240,330),(310,250),(360,360),(400,440),(480,250),(560,150),(630,300),(680,420),(740,330),(800,290),(860,420),(910,520),(760,560),(520,545),(330,560)],
[(250,220),(420,170),(520,260),(420,360),(300,440),(360,560),(520,560),(600,440),(520,330),(620,220),(790,240),(830,380),(720,500),(800,590)]]
SQD=[line(crom(p)) for p in SQ]
def sq(p,w,col=INK,seed=3):return f'<path d="{taper(crom(p),w*.8,w*.55,.12,random.Random(seed))}" fill="{col}"/>'
if __name__=='__main__':
    import json;json.dump([taper(crom(p),7.5,5.5,.12,random.Random(3)) for p in SQ],open('/tmp/paper-app/art/squiggles.json','w'))
    # ---- the flamingo
    R=random.Random(8);W2,H2=1040,700
    B_=[(300,262),(262,232),(268,176),(322,140),(384,160),(404,226),(372,296),(338,366),(352,446),(430,486),(540,478),(664,430),(764,344)]
    FR=[(300,262),(318,252),(330,266),(322,304),(300,352),(292,410),(318,468),(384,506),(476,510),(566,492),(664,430)]
    BK=[(346,388),(398,346),(470,314),(560,286),(650,274)]
    shape=crom([(300,262),(262,232),(268,176),(322,140),(384,160),(404,226),(372,296),(346,356)])+crom(BK)+crom([(664,276),(742,292),(764,344),(664,430)])+crom(FR)[::-1]
    w=wash(330,190,80,60,'#f0785a',R,op=.10,n=10)+wash(560,360,240,110,'#ee6f55',R,op=.09)+wash(660,340,120,70,'#e2446a',R,op=.11)+wash(350,440,70,70,'#e9506e',R,op=.08)
    a=wash(520,640,430,34,'#7fa6c4',R,op=.08)+wash(600,656,260,20,'#566a8c',R,op=.06)
    a+=f'<g transform="translate(7 5)"><g clip-path="url(#bd)"><path d="{line(shape,True)}" fill="#f9b9a2"/>{w}</g></g>'
    k=[]
    add=lambda p,x=2.4,y=.8,c=True,j=.12:k.append(taper(crom(p) if c else p,x,y,j,R))
    add(FR,3.2,3.6);add(BK,2,3.6)
    k.append('M300 262C286 246 270 238 262 226C250 232 240 250 236 272C234 290 240 306 250 312C250 296 256 284 268 278C282 272 294 270 300 262Z')
    # feathers over the back, three rows that fan out
    for row,(n,L,x0,y0) in enumerate(((9,66,520,336),(10,84,548,366),(9,92,560,402))):
        for i in range(n):
            t=i/(n-1);x=x0+t*(150-row*8);y=y0-34*math.sin(t*2.2)+t*8;an=.34-.62*t+row*.10;l=L*(1-.25*t);nx,ny=-math.sin(an),math.cos(an);tx,ty=x+l*math.cos(an),y+l*math.sin(an);m=(x+l*.55*math.cos(an),y+l*.55*math.sin(an))
            add([(x-nx*10,y-ny*10),(m[0]-nx*15,m[1]-ny*15),(tx,ty),(m[0]+nx*15,m[1]+ny*15),(x+nx*10,y+ny*10)],2.2,1.6)
            add([(x,y),m,(tx-6*math.cos(an),ty-6*math.sin(an))],1.4,.5)
    for i in range(7):   # tail
        an=-.62+i*.13;add([(716,352),(716+58*math.cos(an),352+52*math.sin(an)),(716+(120-i*7)*math.cos(an),352+(112-i*6)*math.sin(an)+8)],4.5,1)
    for i in range(110):  # breast and neck texture
        t=R.random();p=at(crom(B_[5:12]),t);l=R.uniform(6,16);q=at(crom(B_[5:12]),min(1,t+.03));dx,dy=q[0]-p[0],q[1]-p[1];n=math.hypot(dx,dy) or 1;u=R.uniform(4,30);x,y=p[0]+(dy/n)*u*(1 if t>.42 else -.8),p[1]-(dx/n)*u*(1 if t>.42 else -1);add([(x,y),(x+dx/n*l,y+dy/n*l)],1.5,.4,False,.05)
    # legs: the line's own tail is one, the other is folded
    add([(606,470),(622,512),(604,548),(520,560)],4.6,3.2);add([(520,560),(500,566),(488,580)],3,1.4);add([(520,560),(506,578),(504,592)],3,1.2)
    add([(560,452),(550,470),(558,500)],2,1);add([(566,540),(560,548),(568,560)],2,1);add([(574,652),(548,660),(524,662)],4,1.6);add([(574,652),(602,662),(626,660)],4,1.6)
    for y,x0,x1 in((664,430,540),(664,606,760),(676,360,500),(680,640,820),(648,700,800),(650,330,430)):add([(x0,y),((x0*2+x1)/3,y-4),((x0+x1*2)/3,y+4),(x1,y)],1.6,2.4)
    eye='<circle cx="330" cy="166" r="9" fill="#fff"/><circle cx="330" cy="166" r="9" fill="none" stroke="#161616" stroke-width="2.4"/><circle cx="328" cy="167" r="4.6" fill="#161616"/>'
    save('flamingo',W2,H2,a+sq(SQ[0],11)+f'<path d="{"".join(k)}" fill="{INK}"/>'+eye,defs=f'<clipPath id="bd"><path d="{line(shape,True)}"/></clipPath>')
    # ---- blot
    R=random.Random(31)
    b=wash(430,330,180,150,'#566a8c',R,op=.10)+wash(640,400,170,130,'#855074',R,op=.10)+wash(560,250,120,90,'#e9506e',R,op=.09)+wash(720,250,60,50,'#eeb136',R,op=.12)
    for _ in range(46):
        q=R.uniform(0,6.3);l=R.uniform(200,400);x,y=540+l*1.1*math.cos(q),340+l*.62*math.sin(q);c=R.choice(['#566a8c','#855074','#e9506e']);b+=f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(abs(R.gauss(0,5))+1.5)}" fill="{c}" fill-opacity=".55"/>'
    save('blot',W2,H2,b)
