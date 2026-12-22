import math,random,os
OUT='/tmp/paper-app/art'; os.makedirs(OUT,exist_ok=True)
def f(x): return f'{x:.1f}'.rstrip('0').rstrip('.')
def taper(pts,w0,w1,jit=.12,R=random):
    L=[];Q=[];n=len(pts)
    for i,(x,y) in enumerate(pts):
        a=pts[max(0,i-1)];b=pts[min(n-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy) or 1
        w=(w0+(w1-w0)*i/(n-1))/2*(1+R.uniform(-jit,jit))
        L.append((x-dy/d*w,y+dx/d*w));Q.append((x+dy/d*w,y-dx/d*w))
    P=L+Q[::-1]
    return 'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in P)+'Z'
def walk(x,y,a,length,R,step=9,curl=.13):
    p=[(x,y)];bias=R.uniform(-.03,.03)
    for _ in range(max(3,int(length/step))):
        a+=R.gauss(bias,curl);x+=math.cos(a)*step;y+=math.sin(a)*step;p.append((x,y))
    return p,a
def branch(x,y,a,L,w,depth,R,out,spread=.5,decay=.72,pull=None):
    p,a2=walk(x,y,a,L*R.uniform(.8,1.15),R)
    e=max(w*.62,.7); out.append(taper(p,w,e,R=R))
    if depth==0:return
    if len(p)>6 and R.random()<.55:
        m=p[len(p)//2]; s=R.choice([-1,1])
        branch(m[0],m[1],a+s*R.uniform(.5,1),L*.5,e*.7,max(0,depth-2),R,out,spread,decay)
    for s in(-1,1):
        branch(*p[-1],a2+s*R.uniform(spread*.6,spread*1.3),L*decay,e,depth-1,R,out,spread,decay)
def wash(cx,cy,rx,ry,col,R,n=14,op=.05,k=26):
    s=''
    base=[1+R.uniform(-.18,.18) for _ in range(k)]
    for _ in range(n):
        pts=[]
        for i in range(k):
            t=2*math.pi*i/k; r=base[i]*(1+R.gauss(0,.09)); pts.append((cx+rx*r*math.cos(t),cy+ry*r*math.sin(t)))
        d=''
        for i in range(k):
            a,b=pts[i],pts[(i+1)%k];m=((a[0]+b[0])/2,(a[1]+b[1])/2)
            d+=(f'M{f(m[0])} {f(m[1])}' if i==0 else '')
            c=pts[(i+1)%k];nx=pts[(i+2)%k];m2=((c[0]+nx[0])/2,(c[1]+nx[1])/2)
            d+=f'Q{f(c[0])} {f(c[1])} {f(m2[0])} {f(m2[1])}'
        s+=f'<path d="{d}Z" fill="{col}" fill-opacity="{op}"/>'
    return s
PEN='<filter id="p" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.8 1.35" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>'
def save(name,w,h,body,bg=None,defs=''):
    r=f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    open(f'{OUT}/{name}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{PEN}{defs}</defs>{r}{body}</svg>')
# --- neuron, layers separated (1040x700)
W,H=1040,700
R=random.Random(11); cx,cy=520,420
ink=[]
branch(cx,cy-40,-math.pi/2,130,15,0,R,ink)          # apical trunk
p,_=walk(cx,cy-38,-math.pi/2,120,random.Random(4),curl=.05); ink=[taper(p,17,9,R=R)]
tx,ty=p[-1]
for a in(-2.35,-1.85,-1.3,-.8): branch(tx,ty,a,78,6.5,3,R,ink,.42,.74)
for t,a in((4,-2.8),(6,-.35),(9,-2.7),(10,-.5)): branch(*p[t],a,70,3.6,2,R,ink,.45,.7)
for a in(2.75,2.2,.95,.4,3.05,.1): branch(cx+math.cos(a)*34,cy+math.sin(a)*22,a,84,7,3,R,ink,.45,.74)
ax,_=walk(cx,cy+30,math.pi/2,250,random.Random(8),curl=.06); ink.append(taper(ax,5,2,R=R))
soma=f'M{cx-9} {cy-60}C{cx-14} {cy-22} {cx-46} {cy+2} {cx-44} {cy+20}C{cx-40} {cy+40} {cx+38} {cy+42} {cx+45} {cy+18}C{cx+44} {cy} {cx+14} {cy-24} {cx+9} {cy-60}Z'
inkS='<g fill="#161616">'+''.join(f'<path d="{d}"/>' for d in ink)+f'<path d="{soma}"/></g><ellipse cx="{cx}" cy="{cy+8}" rx="13" ry="11" fill="#a85c44"/>'
R=random.Random(5)
washS=wash(cx-20,190,250,130,'#566a8c',R,op=.04)+wash(cx+20,470,270,120,'#a85c44',R,op=.045)+wash(cx,cy,85,75,'#a85c44',R,op=.06)+wash(300,300,90,60,'#5f7347',R,op=.035)
penS='<g fill="none" stroke="#6d6d6d" stroke-width="1.6" filter="url(#p)">'+f'<circle cx="{cx}" cy="{cy}" r="78"/><ellipse cx="{cx}" cy="180" rx="262" ry="120"/><ellipse cx="{cx}" cy="500" rx="282" ry="112"/><path d="M{cx} 20V690M200 {cy}H840M200 252H840"/></g>'
save('neuron',W,H,washS+penS+inkS,'#ffffff'); save('neuron-clear',W,H,washS+penS+inkS)
save('n-ink',W,H,inkS);save('n-wash',W,H,washS);save('n-pencil',W,H,penS)
# grey adjusted copy
save('neuron-warm',W,H,washS.replace('#566a8c','#1f7f8c').replace('#a85c44','#c4702a').replace('0.04"','0.07"').replace('0.045"','0.085"').replace('0.06"','0.1"')+penS+inkS,'#ffffff')
# --- hills
R=random.Random(2);b=wash(760,190,70,70,'#c98a3c',R,op=.07)
for i,(y,c) in enumerate(((330,'#a9b6c6'),(390,'#7f93ab'),(455,'#5b7088'),(530,'#3f5364'),(610,'#27363f'))):
    ph=[R.uniform(0,6) for _ in range(4)]
    g=lambda x:y+38*math.sin(x/170+ph[0])+22*math.sin(x/71+ph[1])+8*math.sin(x/23+ph[2])
    b+=f'<path d="M0 {H}L'+'L'.join(f'{x} {f(g(x))}' for x in range(0,W+1,14))+f'L{W} {H}Z" fill="{c}" fill-opacity=".9"/>'
for i in range(26):
    x=R.uniform(20,1020);h=R.uniform(40,90);y=655+R.uniform(-20,30)
    b+=f'<path d="M{f(x)} {f(y-h)}L{f(x+h*.22)} {f(y)}H{f(x-h*.22)}Z" fill="#141c20"/>'
save('hills',W,H,b,'#eef0ee')
# --- fern
R=random.Random(9);s='';sp=[(300+70*math.sin(t*1.5)+t*330,660-t*600) for t in[i/40 for i in range(41)]]
s+=f'<path d="{taper(sp,8,2,R=R)}" fill="#33421f"/>'
for i in range(3,40):
    x,y=sp[i];l=190*math.sin(math.pi*(i/40)**.7)+16
    for sd in(-1,1):
        a=-1.05+sd*1.12
        q=[(x+math.cos(a+sd*-.35*t)*l*t,y+math.sin(a+sd*-.35*t)*l*t) for t in[k/14 for k in range(15)]]
        s+=f'<path d="{taper(q,3,1,R=R)}" fill="#3f5226"/>'
        for k in range(1,14):
            ll=26*math.sin(math.pi*(k/14)**.6)*l/190+3;px,py=q[k]
            for s2 in(-1,1):
                aa=a+s2*1.0;ex,ey=px+math.cos(aa)*ll,py+math.sin(aa)*ll
                mx,my=(px+ex)/2,(py+ey)/2;nx,ny=-math.sin(aa)*ll*.22,math.cos(aa)*ll*.22
                s+=f'<path d="M{f(px)} {f(py)}Q{f(mx+nx)} {f(my+ny)} {f(ex)} {f(ey)}Q{f(mx-nx)} {f(my-ny)} {f(px)} {f(py)}" fill="{R.choice(["#5f7347","#6f8553","#4e6338"])}"/>'
save('fern',W,H,wash(500,340,300,200,"#5f7347",R,op=.02,n=22,k=11)+s,'#fbfaf6')
# --- street in two-point perspective; VPs at (-120,360),(1160,360)
VL,VR,HY=(-160,350),(1200,350),350
def lerp(a,b,t):return(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def box(x,top,bot,l,r,fl,fr,win=True,rows=4):
    T,B=(x,top),(x,bot);LT,LB=lerp(T,VL,l),lerp(B,VL,l);RT,RB=lerp(T,VR,r),lerp(B,VR,r)
    P=lambda *q:'M'+'L'.join(f'{f(a)} {f(b)}' for a,b in q)+'Z'
    o=f'<path d="{P(T,B,LB,LT)}" fill="{fl}" stroke="#161616" stroke-width="2.4" stroke-linejoin="round"/><path d="{P(T,B,RB,RT)}" fill="{fr}" stroke="#161616" stroke-width="2.4" stroke-linejoin="round"/>'
    for V,m in((VL,l),(VR,r)):
        cols=max(2,int(m*14))
        for c in range(cols):
            for k in range(rows):
                t0=m*(c+.25)/cols;t1=m*(c+.72)/cols;u0=(k+.22)/rows;u1=(k+.72)/rows
                q=lambda t,u:lerp(lerp(T,V,t),lerp(B,V,t),u)
                o+=f'<path d="{P(q(t0,u0),q(t1,u0),q(t1,u1),q(t0,u1))}" fill="#fff" fill-opacity=".55" stroke="#161616" stroke-width="1.3"/>'
    return o
s=box(180,250,440,.3,.2,'#cdd4de','#e8ebf0',rows=3)+box(860,210,455,.22,.32,'#c7b5a8','#ece2da',rows=4)+box(520,110,560,.33,.36,'#a9b4c5','#dfe4ec',rows=6)
save('street',W,H,s,'#ffffff')
# --- mandala 12-fold mirrored
R=random.Random(21);seg=''
for r in(60,110,165,220,275):
    d=[(r*math.cos(t),r*math.sin(t)) for t in[-.0+.26*k/8 for k in range(9)]]
    seg+=f'<path d="{taper(d,3.5,2,R=R)}"/>'
for r0,r1,w in((60,118,.2),(110,176,.17),(165,236,.13),(220,310,.16)):
    seg+=f'<path d="M{r0} 0C{f(r0+(r1-r0)*.3)} {f(r1*w*.9)} {f(r0+(r1-r0)*.7)} {f(r1*w*.75)} {r1} 0" fill="none" stroke="#161616" stroke-width="3"/>'
    seg+=f'<path d="M{r0+12} 0C{f(r0+(r1-r0)*.35)} {f(r1*w*.45)} {f(r0+(r1-r0)*.6)} {f(r1*w*.4)} {r1-14} 0Z" fill="{R.choice(["#855074","#566a8c","#a85c44"])}" fill-opacity=".75"/>'
seg+='<circle cx="292" cy="62" r="5"/><circle cx="200" cy="38" r="3.4"/><path d="M20 0L52 9L52 0Z"/>'
s='<g transform="translate(520 350)" fill="#161616">'
for i in range(12): s+=f'<g transform="rotate({i*30})">{seg}<g transform="scale(1 -1)">{seg}</g></g>'
save('mandala',W,H,s+'<circle r="14"/></g>','#ffffff')
# --- jellyfish
R=random.Random(33);s=wash(520,240,190,130,'#855074',R,op=.05)+wash(520,430,150,190,'#566a8c',R,op=.03)
s+='<path d="M340 270C340 90 700 90 700 270C670 300 640 262 610 286C580 306 550 268 520 290C490 306 460 266 430 286C400 304 370 296 340 270Z" fill="#855074" fill-opacity=".25" stroke="#4a2b40" stroke-width="3.5"/>'
for x in range(370,690,20):
    q,_=walk(x,285,math.pi/2,R.uniform(180,340),R,curl=.2);s+=f'<path d="{taper(q,3.4,.8,R=R)}" fill="#4a2b40"/>'
save('jelly',W,H,s,'#f6f4f8')
# --- bird frames
def bird(k,scale=1,op=1,col='#161616'):
    a=math.sin(k/8*2*math.pi); y=-a*118; ty=-a*60-14
    dy=a*14
    return f'<g transform="translate(0 {f(dy)}) scale({scale})" fill="{col}" fill-opacity="{op}"><path d="M-150 12C-90 -22 40 -34 118 -14C140 -30 168 -28 178 -10L214 -2L178 6C150 34 40 40 -40 26L-170 44L-140 22Z"/><path d="M58 -18C40 {f(ty)} -10 {f(y)} -118 {f(y*1.35)}C-96 {f(y*.8)} -74 {f(y*.4)} -52 6Z"/><path d="M76 -16C74 {f(ty*.9)} 60 {f(y*.9)} 6 {f(y*1.25)}C0 {f(y*.6)} 0 {f(y*.3)} -6 4Z" fill-opacity="{op*.55}"/></g>'
for k in range(8):save(f'bird{k}',520,350,f'<g transform="translate(250 180)">{bird(k)}</g>','#ffffff')
on=f'<g transform="translate(430 350)">{bird(1,1.35,.28,"#a85c44")}</g><g transform="translate(610 350)">{bird(3,1.35,.28,"#566a8c")}</g><g transform="translate(520 350)">{bird(2,1.35)}</g>'
save('bird',W,H,f'<g transform="translate(520 350)">{bird(2,1.7)}</g>','#ffffff')
save('bird-onion',W,H,'<path d="M0 610C240 590 520 632 1040 600" stroke="#bbb" stroke-width="3" fill="none"/>'+on,'#ffffff')
# --- sketch on paper (for scan)
s='<g filter="url(#p)" stroke="#3a3a3a" fill="none" stroke-width="5" stroke-linecap="round"><path d="M330 210C330 420 380 520 520 520C660 520 710 420 710 210"/><ellipse cx="520" cy="210" rx="190" ry="46"/><path d="M706 270C820 250 830 420 684 420"/><path d="M300 560C420 600 640 600 760 556"/><path d="M450 150C430 110 480 90 460 50M540 150C520 110 570 90 550 50"/><path d="M370 300l30 120M395 290l36 160M425 290l34 180" stroke-width="3"/></g>'
save('mug',W,H,s,'#ffffff');save('mug-clear',W,H,s)
# --- brushes 220x40
def wave(n=40,w=200,x0=10,y0=20,am=9):return[(x0+w*i/n,y0-am*math.sin(i/n*2*math.pi)) for i in range(n+1)]
wd='M'+'L'.join(f'{f(x)} {f(y)}' for x,y in wave())
R=random.Random(1);D='#161616'
def ptaper(m,R=R,j=.08):
    p=wave();n=len(p);L=[];Q=[]
    for i,(x,y) in enumerate(p):
        w=m*math.sin(math.pi*(i/(n-1)))**.6*(1+R.uniform(-j,j))/2+.3;L.append((x,y-w));Q.append((x,y+w))
    return 'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in L+Q[::-1])+'Z'
rough='<filter id="r" x="-10%" y="-40%" width="120%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="{}" numOctaves="3" seed="{}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 {} {}" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>'
blur='<filter id="b" x="-20%" y="-80%" width="140%" height="260%"><feGaussianBlur stdDeviation="{}"/></filter>'
B={}
B['graphite']=(f'<path d="{ptaper(5)}" fill="{D}" filter="url(#r)"/>',rough.format(.9,2,-2.6,1.75))
B['softpencil']=(f'<path d="{ptaper(12)}" fill="{D}" filter="url(#r)"/>',rough.format('.7',5,-4,2.3))
B['colourpencil']=(f'<path d="{ptaper(9)}" fill="#a85c44" filter="url(#r)"/>',rough.format('.8',7,-3.4,2.1))
B['technical']=(f'<path d="{wd}" stroke="{D}" stroke-width="2" fill="none" stroke-linecap="round"/>','')
B['fountain']=('<path d="M'+'L'.join(f'{f(x)} {f(y-1-3.2*abs(math.cos(i/40*2*math.pi+.6)))}' for i,(x,y) in enumerate(wave()))+'L'+'L'.join(f'{f(x)} {f(y+1+3.2*abs(math.cos(i/40*2*math.pi+.6)))}' for i,(x,y) in list(enumerate(wave()))[::-1])+f'Z" fill="{D}"/>','')
B['ballpoint']=(f'<path d="{ptaper(2.6,j=.3)}" fill="#2d3e66" filter="url(#r)"/>',rough.format('.6',3,-1.6,1.5))
B['marker']=(f'<path d="{wd}" stroke="#566a8c" stroke-opacity=".6" stroke-width="13" fill="none"/><path d="M120 {f(20+9*.0)}L210 20" stroke="#566a8c" stroke-opacity="0"/>','')
B['highlighter']=(f'<path d="{wd}" stroke="#fff3a8" stroke-width="17" fill="none"/>','')
B['airbrush']=(f'<path d="{ptaper(16)}" fill="{D}" filter="url(#b)"/>',blur.format(4))
br=''
for k in range(16):
    o=(k-7.5)*1.05;st=R.randint(0,3);en=40-R.randint(0,7);p=wave()[st:en]
    br+='<path d="M'+'L'.join(f'{f(x)} {f(y+o)}' for x,y in p)+f'" stroke="#a85c44" stroke-opacity="{f(R.uniform(.45,1))}" stroke-width="{f(R.uniform(.7,1.7))}" fill="none"/>'
B['bristle']=(br,'')
B['round']=(f'<path d="{ptaper(17)}" fill="#855074" fill-opacity=".9"/>','')
B['watercolour']=(''.join(f'<path d="{ptaper(15+k,R=R,j=.25)}" fill="#566a8c" fill-opacity=".13"/>' for k in range(6)),'')
B['canvas']=(f'<path d="{ptaper(17)}" fill="#5f7347" filter="url(#r)"/>',rough.format('.35',9,-6,3.2))
sp=''
for _ in range(150):
    x=R.uniform(8,212);i=(x-10)/200;y=20-9*math.sin(i*2*math.pi)+R.gauss(0,6);sp+=f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(abs(R.gauss(0,1.3))+.3)}"/>'
B['splatter']=(f'<g fill="{D}">{sp}</g>','')
B['glow']=(f'<rect width="220" height="40" fill="#111"/><path d="{wd}" stroke="#7fd4ff" stroke-width="9" fill="none" filter="url(#b)"/><path d="{wd}" stroke="#eafaff" stroke-width="2.4" fill="none" stroke-linecap="round"/>',blur.format(3))
B['smudge']=(f'<path d="{ptaper(16)}" fill="url(#g)" filter="url(#b)"/>',blur.format(1.6)+'<linearGradient id="g"><stop stop-color="#161616"/><stop offset=".5" stop-color="#8a8a8a"/><stop offset="1" stop-color="#ddd" stop-opacity=".2"/></linearGradient>')
for k,(b,d) in B.items():save('b-'+k,220,40,b,defs=d)
