"""measure every board in the browser: small targets, clipped or overflowing text, low contrast, dead hairlines"""
import json,subprocess,re,sys,html
from concurrent.futures import ThreadPoolExecutor
O='/tmp/paper-app/out';C=json.load(open(O+'/project/canvas.json'))['boards'];names=sys.argv[1:] or [k[:-8] for k in C]
CH='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell'
JS=r"""<script>addEventListener('load',()=>setTimeout(()=>{const T=%s,W=%d,H=%d,o=[];const nm=e=>(e.getAttribute('aria-label')||e.textContent.trim().replace(/\s+/g,' ')||e.tagName).slice(0,40);
const lum=c=>{const a=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};const P=s=>{const m=s.match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};
const vis=e=>{for(let p=e;p&&p.nodeType==1;p=p.parentElement){const c=getComputedStyle(p);if(c.display=='none'||c.visibility=='hidden')return 0}return 1};
for(const e of document.querySelectorAll('a,button,input,[role=slider]')){if(!vis(e))continue;const r=e.getBoundingClientRect();if(!r.width||r.top>=H||r.left>=W)continue;if(T&&(r.width<43.5||r.height<43.5))o.push(['small',nm(e),Math.round(r.width)+'x'+Math.round(r.height)]);if(r.right>W+1||r.bottom>H+1)o.push(['off',nm(e),Math.round(r.right)+','+Math.round(r.bottom)])}
const w=document.createTreeWalker(document.querySelector('.tk'),4);let n;while(n=w.nextNode()){const t=n.textContent.trim();if(!t||!vis(n.parentElement))continue;const e=n.parentElement;const g=document.createRange();g.selectNodeContents(n);const rs=[...g.getClientRects()];if(!rs.length)continue;const c=getComputedStyle(e);
if(rs.length>1&&new Set(rs.map(r=>Math.round(r.top))).size>1)o.push(['wraps',t.slice(0,40),e.tagName]);
const b=e.closest('button,a');if(b){const q=b.getBoundingClientRect(),r=g.getBoundingClientRect();if(r.left<q.left-1||r.right>q.right+1)o.push(['spill',t.slice(0,40),Math.round(r.width)+'>'+Math.round(q.width)])}
if(!e.closest('svg')&&!e.classList.contains('hand')){let p=e,bg=null;while(p&&p.nodeType==1){const k=getComputedStyle(p);if(k.backgroundImage!='none'){bg=null;break}const v=P(k.backgroundColor);if(v.length<4||v[3]==1){bg=v;break}p=p.parentElement}let op=1;for(let p=e;p&&p.nodeType==1;p=p.parentElement)op*=+getComputedStyle(p).opacity;if(bg){const f=P(c.color).slice(0,3).map((v,i)=>v*op+bg[i]*(1-op));const a=lum(f),d=lum(bg.slice(0,3));const k=(Math.max(a,d)+.05)/(Math.min(a,d)+.05);if(k<4.5)o.push(['contrast',t.slice(0,30),k.toFixed(2)])}}
if(+c.fontSize.replace('px','')<12&&!e.closest('svg'))o.push(['tiny',t.slice(0,20),c.fontSize])}
document.body.innerHTML='<pre id=OUT></pre>';OUT.textContent=JSON.stringify(o)},300))</script>"""
def f(n):
    b=C[n+'.dc.html'];t=n.startswith(('Phone','Tablet'));p=f'{O}/local/_m_{n}.html'
    open(p,'w').write(open(f'{O}/local/{n}.html').read()+JS%('true' if t else 'false',b['w'],b['h']))
    r=subprocess.run([CH,'--no-sandbox','--headless','--allow-file-access-from-files',f'--user-data-dir=/tmp/cm-{n}','--virtual-time-budget=3000',f'--window-size={b["w"]},{b["h"]}','--dump-dom','file://'+p],capture_output=True,text=True).stdout
    subprocess.run(['rm',p]);m=re.search(r'<pre id="OUT">(.*?)</pre>',r,re.S);return n,json.loads(html.unescape(m[1])) if m else 'NO RESULT'
with ThreadPoolExecutor(4) as e:R=list(e.map(f,names))
for n,o in R:
    if o=='NO RESULT':print(n,o);continue
    if o:print(n,' | '.join(' '.join(map(str,x)) for x in o))
