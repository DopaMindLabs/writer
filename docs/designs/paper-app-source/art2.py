"""Elements sheet (6 x 3 cells of 200 x 160) and the invented 3D stack drawing"""
exec(open('art.py').read().split('# --- neuron')[0])
import re
C=[]
def cell(b):C.append(b)
P=lambda d,w=2.4,c='#161616',f_='none':f'<path d="{d}" stroke="{c}" stroke-width="{w}" fill="{f_}" stroke-linecap="round" stroke-linejoin="round"/>'
def poly(pts,w0,w1,c='#161616',R=random.Random(1),j=.12):return f'<path d="{taper(pts,w0,w1,j,R)}" fill="{c}"/>'
def arc(cx,cy,rx,ry,a0,a1,n=40,R=None,j=0):
    return[(cx+(rx+(R.gauss(0,j) if R else 0))*math.cos(a0+(a1-a0)*i/n),cy+(ry+(R.gauss(0,j) if R else 0))*math.sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
# cells
n=open(OUT+'/neuron-clear.svg').read();body=re.search(r'</defs>(.*)</svg>',n,re.S)[1]
body=re.sub(r'<g fill="none" stroke="#6d6d6d".*?</g>','',body,flags=re.S)
cell(f'<g transform="translate({100-520*.222:.1f} {82-355*.222:.1f}) scale(.222)">{body}</g>')
R=random.Random(23);o=[]
for a in(-2.5,-1.7,-.9,-.1,.8,1.6,2.6):branch(100+13*math.cos(a),80+11*math.sin(a),a,16,3,2,R,o,.55,.74)
cell(wash(100,80,46,38,'#566a8c',R,op=.05,n=10)+'<g fill="#161616">'+''.join(f'<path d="{d}"/>' for d in o)+'</g><path d="M86 74C90 62 112 60 116 74C120 88 110 97 99 96C87 95 82 86 86 74Z" fill="#161616"/><circle cx="100" cy="80" r="5" fill="#8fa3c4"/>')
R=random.Random(41);o=[]
for i in range(11):
    a=i*2*math.pi/11+R.uniform(-.15,.15);branch(100+9*math.cos(a),80+9*math.sin(a),a,14,3.2,2,R,o,.6,.72)
cell(wash(100,80,42,40,'#5f7347',R,op=.05,n=10)+'<g fill="#33421f">'+''.join(f'<path d="{d}"/>' for d in o)+'</g><circle cx="100" cy="80" r="13" fill="#33421f"/><circle cx="100" cy="80" r="5.5" fill="#b9c8a2"/>')
R=random.Random(3);v=''
for x,y in((84,52),(97,46),(111,51),(121,60),(78,64),(91,62),(105,63),(117,73),(86,74),(99,75)):v+=f'<circle cx="{x}" cy="{y}" r="5" fill="#e6c3b8" stroke="#161616" stroke-width="1.6"/>'
cell('<path d="M91 6C92 22 88 28 76 36C58 48 60 78 74 85C90 92 112 92 127 85C141 78 143 48 124 36C112 28 109 22 110 6Z" fill="#a85c44" fill-opacity=".22"/>'+P('M91 6C92 22 88 28 76 36C58 48 60 78 74 85C90 92 112 92 127 85C141 78 143 48 124 36C112 28 109 22 110 6')+v+'<path d="M70 104C86 96 114 96 131 104C138 120 116 126 112 154H90C86 126 62 120 70 104Z" fill="#566a8c" fill-opacity=".25"/>'+P('M90 154C86 126 62 120 70 104C86 96 114 96 131 104C138 120 116 126 112 154')+P('M76 105C90 100 111 100 125 105',4.5))
q=[(14+i*4.3,96-26*math.sin(i/12)) for i in range(41)];s=poly(q,4,4)
for k in range(5):
    seg=q[1+k*8:8+k*8];s+='<path d="M'+'L'.join(f'{f(x)} {f(y)}' for x,y in seg)+'" stroke="#161616" stroke-width="21" fill="none" stroke-linecap="round"/><path d="M'+'L'.join(f'{f(x)} {f(y)}' for x,y in seg)+'" stroke="#dfe4ec" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M'+'L'.join(f'{f(x)} {f(y)}' for x,y in seg)+'" stroke="#161616" stroke-width="3" fill="none"/>'
cell(s)
z='M42 80'+''.join(f'C{48+i*18} {80-(1 if i%2 else -1)*0+(-34 if i%2==0 else 34)} {58+i*18} {80+(-34 if i%2==0 else 34)} {60+i*18} 80' for i in range(6))
cell('<g transform="rotate(-18 100 80)"><rect x="22" y="44" width="156" height="72" rx="36" fill="#a85c44" fill-opacity=".25" stroke="#161616" stroke-width="2.6"/><rect x="29" y="51" width="142" height="58" rx="29" fill="#fff" fill-opacity=".6" stroke="#161616" stroke-width="1.6"/>'+P(z,2)+'</g>')
# marks
R=random.Random(9)
e=[(30+140*t,122-150*t*(1-t)*1.05-40*t) for t in[i/30 for i in range(31)]]
cell(poly(e,3,6.5,R=R)+poly([(143,72),(156,77),(171,83)],3,6.5,R=R)+poly([(166,57),(169,70),(171,83)],3,6.5,R=R))
cell(poly([(118,18),(100,20),(97,34),(97,62),(95,74),(82,80)],3,5,R=R)+poly([(82,80),(95,86),(97,98),(97,126),(100,140),(119,142)],5,3,R=R))
cell('<rect x="36" y="76" width="128" height="8" fill="#161616"/>')
cell(''.join(poly([(100+34*math.cos(a),80+34*math.sin(a)),(100-34*math.cos(a),80-34*math.sin(a))],7,7,R=R) for a in(math.pi/2,math.pi/6,5*math.pi/6)))
cell('<circle cx="100" cy="80" r="34" fill="#161616"/>'+P('M91 70L101 62V98',5.5,'#fff'))
# lab
cell('<g transform="rotate(38 100 80)"><path d="M88 22H112V92L103 136H97L88 92Z" fill="#fff" stroke="#161616" stroke-width="2.6" stroke-linejoin="round"/><path d="M90 74H110V92L102.5 133H97.5L90 92Z" fill="#855074" fill-opacity=".55"/><path d="M92 22C88 4 112 4 108 22Z" fill="#855074" stroke="#161616" stroke-width="2.6"/>'+P('M96 44H104M96 56H104M96 68H104',1.8)+'</g>')
cell('<g transform="rotate(-12 100 80)"><rect x="22" y="56" width="156" height="50" fill="#e8ebf0" stroke="#161616" stroke-width="2.4"/><rect x="22" y="56" width="36" height="50" fill="#fff" stroke="#161616" stroke-width="2.4"/><rect x="82" y="60" width="62" height="42" fill="#fff" fill-opacity=".7" stroke="#161616" stroke-width="1.4"/><ellipse cx="112" cy="81" rx="17" ry="11" fill="#a85c44" fill-opacity=".6"/></g>')
cell('<path d="M20 58C60 40 140 44 180 60V104C140 90 60 88 20 104Z" fill="#c4302b" fill-opacity=".16"/>'+P('M20 58C60 40 140 44 180 60M20 104C60 88 140 90 180 104')+''.join(f'<ellipse cx="{x}" cy="{y}" rx="13" ry="8" transform="rotate({r} {x} {y})" fill="#c4302b" fill-opacity=".55" stroke="#161616" stroke-width="1.6"/>' for x,y,r in((46,76,-20),(82,66,15),(112,80,-30),(146,72,20),(76,84,5))))
# landscape
R=random.Random(12);t=poly([(100,150),(100,118)],8,7,'#4a3a2c',R)
for k in range(5):
    y=26+k*22;w=17+k*8;t+=f'<path d="M100 {y-18}'+''.join(f'L{f(100+w*(j/4)+R.uniform(-1,1))} {f(y-18+(36)*(j/4)+(4 if j%2 else 0))}' for j in range(1,5))+f'Q100 {y+10} '+f'{f(100-w)} {y+18}'+''.join(f'L{f(100-w*(j/4)+R.uniform(-1,1))} {f(y-18+36*(j/4)+(4 if j%2 else 0))}' for j in(3,2,1))+'Z" fill="#2f4638" fill-opacity=".88"/>'
cell(t)
cell('<g transform="rotate(35 100 80)"><path d="M100 14C140 44 142 98 100 134C58 98 60 44 100 14Z" fill="#6f8553" stroke="#33421f" stroke-width="2.4"/>'+P('M100 20V152',2.6,'#33421f')+''.join(P(f'M100 {y}Q{100+s*14} {y-6} {100+s*26} {y-18}',1.5,'#33421f') for y in(56,74,92,110) for s in(-1,1))+'</g>')
R=random.Random(6);cell(wash(72,88,42,24,'#7f93ab',R,op=.07,n=9)+wash(112,72,46,34,'#7f93ab',R,op=.07,n=9)+wash(138,92,36,20,'#7f93ab',R,op=.07,n=9))
R=random.Random(2);cell(wash(100,80,40,40,'#e08a3c',R,op=.1,n=12)+''.join(poly([(100+54*math.cos(a),80+54*math.sin(a)),(100+70*math.cos(a),80+70*math.sin(a))],3,2,'#c98a3c',R) for a in[i*math.pi/6 for i in range(12)]))
assert len(C)==18,len(C)
save('elements',1200,480,''.join(f'<svg x="{i%6*200}" y="{i//6*160}" width="200" height="160" viewBox="0 0 200 160">{b}</svg>' for i,b in enumerate(C)))
# ---- 3D stack: a cell in nine slices, 700 x 520 sheets. Invented, not real data
NS=9;SW,SH=700,520;MID=(NS-1)/2
def closed(pts):return 'M'+'L'.join(f'{f(x)} {f(y)}' for x,y in pts)+'Z'
def ring(fn,n=72):return[fn(2*math.pi*i/n) for i in range(n)]
def outline(pts,w,c,R):
    k=R.randrange(len(pts));q=pts[k:]+pts[:k]+pts[k:k+3];return f'<path d="{taper(q,w,w*.7,.16,R)}" fill="{c}"/>'
def body_(i):
    u=(i-MID)/(MID+.55);k=max(0,1-u*u)**.5
    def p(t):
        r=205*k*(1+.13*math.sin(2*t+.5)+.10*math.sin(3*t+1.2+u)+.05*math.sin(5*t+2*u))
        return(350+20*u+r*1.22*math.cos(t),262-14*u+r*.92*math.sin(t))
    return ring(p)
def ball(i,cx,cy,zc,rx,ry,rz,rot=0):
    u=(i-zc)/rz
    if abs(u)>=1:return None
    k=(1-u*u)**.5;c,s_=math.cos(rot),math.sin(rot)
    return ring(lambda t:(cx+rx*k*math.cos(t)*c-ry*k*math.sin(t)*s_,cy+rx*k*math.cos(t)*s_+ry*k*math.sin(t)*c),40)
NUC=(385,250,4.2,92,80,2.7);NLO=(405,240,4.3,26,23,1.25)
MITO=[(215,215,3,42,17,1.4,.5),(255,345,4,44,17,1.5,-.4),(520,345,3.4,40,16,1.4,.7),(200,290,5.2,40,16,1.3,-.9),(330,130,5,42,17,1.4,.15),(534,240,4.4,34,14,1.4,.72),(400,385,5.8,40,16,1.3,.1),(300,205,1.8,38,16,1.2,1.1),(440,300,7,36,15,1.1,.4),(330,300,7,34,15,1.1,-.6)]
def slice_(i,w=1,ghost=None):
    R=random.Random(100+i);b=body_(i)
    if ghost:
        o=outline(b,4*w,ghost,R);n=ball(i,*NUC);return f'<g opacity=".45">{o}{outline(n,4*w,ghost,R) if n else ""}</g>'
    o=f'<path d="{closed(b)}" fill="#a85c44" fill-opacity=".13"/>'+outline(b,5*w,'#161616',R)
    n=ball(i,*NUC)
    for m in MITO:
        q=ball(i,*m)
        if q:o+=f'<path d="{closed(q)}" fill="#5f7347" fill-opacity=".55"/>'+outline(q,3.2*w,'#161616',R)
    if n:o+=f'<path d="{closed(n)}" fill="#fff"/><path d="{closed(n)}" fill="#566a8c" fill-opacity=".5"/>'+outline(n,4.2*w,'#161616',R)
    q=ball(i,*NLO)
    if q:o+=f'<path d="{closed(q)}" fill="#2d3e66"/>'
    return o
CUR=4
save('stack-flat',SW,SH,slice_(CUR-1,ghost='#a85c44')+slice_(CUR+1,ghost='#566a8c')+slice_(CUR,.8),'#ffffff')
save('stack-slices',SW*NS,SH,''.join(f'<svg x="{i*SW}" y="0" width="{SW}" height="{SH}" viewBox="0 0 {SW} {SH}">{slice_(i,1.6)}</svg>' for i in range(NS)),'#ffffff')
def tilt(yaw,lean,gap,sheets=True,cur=None,veil=.42,last=NS):
    """sheets lying one above another; lean 1 = from straight above"""
    t=math.radians(yaw);a,b,c,d=math.cos(t),math.sin(t)*lean,-math.sin(t),math.cos(t)*lean;o='';box=[]
    for i in range(last):
        e0=-a*SW/2-c*SH/2;f0=-b*SW/2-d*SH/2-(i-MID)*gap
        for x,y in((0,0),(SW,0),(0,SH),(SW,SH)):box.append((a*x+c*y+e0,b*x+d*y+f0))
        sh=f'<rect width="{SW}" height="{SH}" fill="#fff" fill-opacity="{veil}" stroke="{"#111" if i==cur else "#c4c4c4"}" stroke-width="{2.2 if i==cur else 1.1}" vector-effect="non-scaling-stroke"/>' if sheets else ''
        o+=f'<g transform="matrix({a:.4f} {b:.4f} {c:.4f} {d:.4f} {e0:.1f} {f0:.1f})">{sh}{slice_(i,1.1)}</g>'
    return o,(min(x for x,_ in box),min(y for _,y in box),max(x for x,_ in box),max(y for _,y in box))
def out(name,yaw,lean,gap,**k):
    o,bb=tilt(yaw,lean,gap,**k);m=4;w,h=round(bb[2]-bb[0]+2*m),round(bb[3]-bb[1]+2*m)
    save(name,w,h,f'<g transform="translate({m-bb[0]:.1f} {m-bb[1]:.1f})">{o}</g>');print(name,w,h)
out('stack-tilt',-32,.46,62,cur=CUR)
out('stack-cut',-32,.46,62,cur=CUR,last=CUR+1)
D=''.join(f'<g id="s{i}">{slice_(i,1.1)}</g>' for i in range(NS));T=''
for k,y in enumerate((-60,-15,30,75,120,165,210,255)):
    o,_=tilt(y,.5,38,False);o=re.sub(r'(<g transform="matrix[^>]*>).*?</g>(?=<g transform="matrix|$)',lambda m,c=iter(range(NS)):f'{m[1]}<use href="#s{next(c)}"/></g>',o)
    T+=f'<svg x="{k*SW}" y="0" width="{SW}" height="{SH}" viewBox="0 0 {SW} {SH}"><g transform="translate({SW/2} {SH/2}) scale(.92)">{o}</g></svg>'
save('stack-turn',SW*8,SH,T,defs=D)
