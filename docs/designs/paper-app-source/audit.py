import re,json,glob,collections as K
D='/tmp/paper-app/out/project/';B=json.load(open(D+'canvas.json'))['boards']
lab=K.defaultdict(lambda:K.defaultdict(set));ico=K.defaultdict(lambda:K.defaultdict(set));fs=K.defaultdict(set);col=K.defaultdict(set);href=K.defaultdict(set);noname=[]
upper=set();small=[]
for f in sorted(glob.glob(D+'*.dc.html')):
    n=f.split('/')[-1][:-8];s=open(f).read();b=s[s.index('</helmet>'):s.index('data-dc-script')];b=re.sub(r'<svg width="0".*?</svg>','',b,flags=re.S)
    for m in re.finditer(r'<(a|button)\b([^>]*)>(.*?)</\1>',b,re.S):
        at,inn=m[2],m[3];l=re.search(r'aria-label="([^"]*)"',at);i=re.findall(r'#i-([\w-]+)',inn);t=re.sub('<[^>]+>',' ',inn).strip();name=(l[1] if l else t)
        name=re.sub(r'\s+',' ',name)
        if not name:noname.append((n,inn[:80]))
        if i:lab[name][i[0]].add(n);ico[i[0]][name].add(n)
        h=re.search(r'href="([^"]*)"',at)
        if h:href[name][0:0] if 0 else href[(name)].add((h[1],n))
    for x in re.findall(r'font-size:([\d.]+)px',b):fs[float(x)].add(n)
    for x in re.findall(r'(?<![\w&-])#[0-9a-fA-F]{3,8}\b',b):col[x.lower()].add(n)
    for t in re.findall(r'>([^<]+)<',b):
        if re.search(r'\b[A-Z]{4,}\b',t):upper.add((n,t.strip()))
print('== same label, different icons')
for l,v in sorted(lab.items()):
    if len(v)>1:print(l[:50],{k:sorted(x)[:4] for k,x in v.items()})
print('== same icon, different labels')
for i,v in sorted(ico.items()):
    if len(v)>1:print(i,'|',' ; '.join(f'{k[:34]}({len(x)}:{sorted(x)[0]})' for k,x in v.items()))
print('== font sizes');print({k:(len(v),sorted(v)[:4]) for k,v in sorted(fs.items())})
print('== upper',upper);print('== noname',noname)
print('== cross-device links')
def dev(n):return 'P' if n.startswith('Phone') else 'T' if n.startswith('Tablet') else 'D'
have={dev(k[:-8])+re.sub('^(Phone|Tablet)','',k[:-8]) for k in B}
x=K.defaultdict(set)
for l,v in href.items():
    for h,n in v:
        if h.endswith('.dc.html') and dev(n)!='D' and dev(h[:-8])!=dev(n):x[(dev(n),h)].add((l[:30],n))
for k,v in sorted(x.items()):print(k,sorted(v)[:4],len(v))
print('== label goes to several places')
for l,v in sorted(href.items()):
    t=K.defaultdict(set)
    for h,n in v:t[(dev(n),h)].add(n)
    for d in 'DTP':
        u={h:sorted(q)[:3] for (e,h),q in t.items() if e==d}
        if len(u)>1:print(d,l[:40],u)
