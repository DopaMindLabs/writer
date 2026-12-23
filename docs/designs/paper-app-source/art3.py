"""Squiggles, the flamingo one of them becomes, and the blot. All invented."""
import math,random,sys
sys.path.insert(0,'/tmp/paper-app/gen')
src=open('/tmp/paper-app/gen/art.py').read()
exec(src[:src.index("R=random.Random(11)")])          # f, taper, walk, wash, save
INK='#161616'
def crom(p,n=16):
    P=[p[0]]+list(p)+[p[-1]];S=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n):
            t=k/n;S.append(tuple(.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3) for j in(0,1)))
    return S+[tuple(p[-1])]
line=lambda pts,close=False:'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in pts)+('Z' if close else '')
mix=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def at(pts,t):
    i=t*(len(pts)-1);k=min(int(i),len(pts)-2);return mix(pts[k],pts[k+1],i-k)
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
