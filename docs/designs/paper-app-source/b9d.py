# ---- starting from empty: something to draw on, never a white hole
import json as _j
SQG=_j.load(open('/tmp/paper-app/art/squiggles.json'))
# pointer drawing for boards that can be tried in Play
DRAW="""
  strokes = []; cur = null; W = %d; H = %d;
  setCv = (el) => { this.cv = el; if (el) { el.width = this.W * 2; el.height = this.H * 2; this.redraw(); } };
  at(e) { const r = this.cv.getBoundingClientRect(); return [(e.clientX - r.left) * this.W / r.width, (e.clientY - r.top) * this.H / r.height]; }
  down = (e) => { e.preventDefault(); try { this.cv.setPointerCapture(e.pointerId); } catch (_) {} this.cur = [this.at(e)]; if (!this.state.go) this.setState({ go: true }); this.redraw(); };
  move = (e) => { if (!this.cur) return; this.cur.push(this.at(e)); this.redraw(); };
  up = () => { if (this.cur) { this.strokes.push(this.cur); this.cur = null; this.redraw(); } };
  undo = () => { this.strokes.pop(); this.redraw(); };
  redraw() {
    if (!this.cv) return;
    const c = this.cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, this.W, this.H);
    c.strokeStyle = c.fillStyle = '#161616'; c.lineCap = c.lineJoin = 'round';
    for (const s of this.cur ? [...this.strokes, this.cur] : this.strokes) {
      let w = 4; c.beginPath(); c.arc(s[0][0], s[0][1], 1.6, 0, 7); c.fill();
      for (let i = 1; i < s.length; i++) {
        const [a, b] = s[i - 1], [x, y] = s[i]; w += (Math.max(1.8, 7 - Math.hypot(x - a, y - b) * 0.16) - w) * 0.25;
        c.lineWidth = w; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke();
      }
    }
  }"""
pad=lambda w,h,st='left:0;top:0':f'<canvas ref="{{{{ setCv }}}}" onPointerDown="{{{{ down }}}}" onPointerMove="{{{{ move }}}}" onPointerUp="{{{{ up }}}}" onPointerCancel="{{{{ up }}}}" aria-label="Paper to draw on" style="position:absolute;{st};width:{w}px;height:{h}px;touch-action:none;cursor:crosshair"></canvas>'
liveundo=lambda s:s.replace('aria-label="Undo"','aria-label="Undo" onClick="{{ undo }}"',1)
# three drawings with one half left to do
def halves(x,y,w,h):
    st=f'position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;max-width:none'
    two=lambda a,t:f'<img src="@@{a}@@" alt="{t}" style="{st};clip-path:inset(0 50% 0 0)"><img src="@@{a}@@" alt="" style="{st};clip-path:inset(0 0 0 50%);filter:grayscale(1);opacity:.13">'
    return f'<div style="display:{{{{ h0 }}}}"><img src="@@butterfly-half@@" alt="A butterfly in pastel pink, white and blue, left half painted, right half in dots" style="{st}"></div><div style="display:{{{{ h1 }}}}">{two("neuron-clear","A nerve cell, right half faint")}</div><div style="display:{{{{ h2 }}}}">{two("mandala","A round pattern, right half faint")}</div>'
HALF=lambda w,h:"state = { h: 0, go: false };"+DRAW%(w,h)+"""
  renderVals() {
    const s = this.state, b = (v) => (v ? 'block' : 'none');
    return { h0: b(s.h === 0), h1: b(s.h === 1), h2: b(s.h === 2), before: b(!s.go), after: b(s.go), next: () => this.setState({ h: (s.h + 1) % 3 }), setCv: this.setCv, down: this.down, move: this.move, up: this.up, undo: this.undo };
  }"""
HV0=dict(h0='block',h1='none',h2='none',before='block',after='none')
shuf=lambda l='Another drawing':f'<button class="g" aria-label="{l}" title="{l}" onClick="{{{{ next }}}}">{ic("shuffle")}</button>'
def firstopen(w,h,pic,ty,fs,bar_,head_,lg):
    bh=44 if lg else 36
    alts=''.join(f'<a class="sec" href="{l}" style="height:{bh}px;background:var(--paper);{"font-size:14px!important" if lg else ""}">{n}</a>' for n,l in(('Blank canvas','BlankCanvas.dc.html'),('Trace a picture','AddPicture.dc.html'),('Scan a sketch','AddPicture.dc.html'),('See a sample','Main.dc.html')))
    c="lg" if lg else ""
    return f"""<main style="position:absolute;inset:0;background:#fff;overflow:hidden">{halves(*pic)}{pad(w,h)}
<div style="display:{{{{ before }}}}"><div class="ttl" style="position:absolute;left:20px;top:20px;font-size:24px;pointer-events:none">Paper</div><div class="r {c}" style="position:absolute;right:{8 if lg else 12}px;top:{13 if lg else 21}px">{g("import","Import")}{g("settings","Settings",False,"PaperPref.dc.html")}</div>
<div class="r {c}" style="position:absolute;left:0;right:0;top:{ty}px;justify-content:center;gap:10px;pointer-events:none"><h1 class="ttl" style="font-size:{fs}px;line-height:{fs+8}px">Draw the other half</h1><span style="pointer-events:auto;display:flex">{shuf()}</span></div>
<div class="r" style="position:absolute;left:0;right:0;top:{ty+fs+28}px;justify-content:center;gap:10px;pointer-events:none"><span class="r" style="gap:10px;pointer-events:auto">{alts}</span></div></div>
<div style="display:{{{{ after }}}}"><div style="position:absolute;left:0;right:0;top:0">{head_}</div>{bar_}</div></main>"""
board('FirstOpen','X1 · First open, draw straight away',1440,880,firstopen(1440,880,(240,20,960,646),686,40,liveundo(toolbar(colour='#161616')+zoom('100%')),top('Untitled'),False),inter=True,live=HV0,script=HALF(1440,880))
tboard('TabletFirst','R16 · Tablet, first open',firstopen(1194,834,(157,22,880,592),640,36,liveundo(tleft(colour='#161616',y=170)),tt('Untitled'),True),live=HV0,script=HALF(1194,834))
# blank canvas: starters under the paper, gone at the first stroke
def tpl(k,w=240,h=150):
    L='stroke="#b8b8b8" stroke-width="1"';o=''
    if k=='dots':o=''.join(f'<circle cx="{x}" cy="{y}" r="1" fill="#a8a8a8"></circle>' for x in range(15,w,15) for y in range(15,h,15))
    if k=='grid':o=''.join(f'<path d="M{x}.5 0V{h}" stroke="#dcdcdc"></path>' for x in range(15,w,15))+''.join(f'<path d="M0 {y}.5H{w}" stroke="#dcdcdc"></path>' for y in range(15,h,15))
    if k=='ruled':o=''.join(f'<path d="M0 {y}.5H{w}" stroke="#cfcfcf"></path>' for y in range(25,h,15))
    if k=='panels':o=''.join(f'<rect x="{x}.5" y="{y}.5" width="100" height="56" fill="none" {L}></rect><text x="{x+7}" y="{y+16}" font-size="11" font-weight="600" fill="#111">{c}</text>' for c,x,y in(('A',14,14),('B',126,14),('C',14,80),('D',126,80)))
    if k=='two':o=''.join(f'<rect x="{x}.5" y="14.5" width="100" height="106" fill="none" {L}></rect><text x="{x+7}" y="30" font-size="11" font-weight="600" fill="#111">{c}</text><rect x="{x+62}" y="110" width="30" height="2.5" fill="#111"></rect>' for c,x in(('A',14),('B',126)))
    if k=='axes':o='<path d="M42.5 18V118.5H212" fill="none" stroke="#111"></path>'+''.join(f'<path d="M{42+i*32}.5 118V123" stroke="#111"></path>' for i in range(1,6))+''.join(f'<path d="M37 {118-i*24}.5H42" stroke="#111"></path>' for i in range(1,5))
    if k=='time':o='<path d="M18 75.5H222" stroke="#111"></path>'+''.join(f'<path d="M{18+i*51}.5 69V82" stroke="#111"></path><rect x="{6+i*51 if 0<i<4 else (18 if i==0 else 192)}.5" y="{30 if i%2 else 94}.5" width="30" height="24" fill="none" {L}></rect>' for i in range(5))
    if k=='story':o=''.join(f'<rect x="{16+c*72}.5" y="{12+r*68}.5" width="62" height="40" fill="none" {L}></rect><path d="M{16+c*72} {60+r*68}.5h62M{16+c*72} {66+r*68}.5h40" stroke="#dcdcdc"></path>' for r in(0,1) for c in(0,1,2))
    return f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" aria-hidden="true" style="display:block;background:#fff">{o}</svg>'

sqv=lambda hole=True,box='0 0 1040 700',st='width:100%;height:100%':f'<svg viewBox="{box}" aria-hidden="true" style="display:block;{st}">'+''.join(f'<path d="{d}" fill="#7f93ab" style="display:{{{{ q{i} }}}}"></path>' for i,d in enumerate(SQG))+'</svg>' if hole else f'<svg viewBox="{box}" aria-hidden="true" style="display:block;{st}"><path d="{SQG[0]}" fill="#7f93ab"></path></svg>'
ring4=''.join(f'<circle cx="{16+20*(i%4)}" cy="{20+20*(i//4)}" r="8" fill="none" stroke="#9a9a9a" stroke-dasharray="1.5 2.5"></circle>' for i in range(8))
def starters(cls='',w=92,h=60,few=False):
    pic=lambda x:f'<span class="th" style="height:{h}px">{x}</span>'
    I=[('Blank','blank',pic('')),('Squiggle','squiggle',pic(sqv(False,'150 90 740 600'))),('Blot','blot',pic(img('blot','width:100%;height:100%;object-fit:cover'))),('Other half','half',pic(img('butterfly-half','width:100%;height:100%;object-fit:cover')))]
    L=[('Circles','WarmUp.dc.html',pic(f'<svg viewBox="0 0 92 60" style="display:block;width:100%;height:100%" aria-hidden="true">{ring4}</svg>')),('Picture','AddPicture.dc.html',pic(img('micro','width:100%;height:100%;object-fit:cover'))),('Template','Templates.dc.html',pic(tpl('panels').replace('width="240" height="150"','width="100%" height="100%"')))]
    a=''.join(f'<button class="{{{{ k_{k} }}}}" onClick="{{{{ pick_{k} }}}}" style="width:{w}px">{p}<span class="cap">{n}</span></button>' for n,k,p in I)
    b=''.join(f'<a class="st" href="{l}" style="width:{w}px">{p}<span class="cap">{n}</span></a>' for n,l,p in L)
    return f'<div role="group" aria-label="Start with" class="r" style="gap:10px">{a}{b}</div>'
STCSS='.st{display:block;text-align:left;flex-shrink:0}.st .th{display:block;overflow:hidden;background:#fff;outline:1px solid var(--rule);margin-bottom:6px}.st.on .th{outline:2px solid var(--ink)}.st.on .cap{color:var(--ink);font-weight:500}'
def onpaper(box='0 0 1040 700',mw='100%'):
    f='position:absolute;inset:0'
    return f'<div style="{f};display:{{{{ s_squiggle }}}}">{sqv(True,box)}</div><div style="{f};display:{{{{ s_blot }}}}"><img src="@@blot@@" alt="A blot of colour" style="display:block;width:100%;height:100%;object-fit:cover;transform:{{{{ turn }}}}"></div><div style="{f};display:{{{{ s_half }}}}"><img src="@@butterfly-half@@" alt="A butterfly, left half painted" style="display:block;width:100%;height:100%;object-fit:contain"></div>'
BLANK=lambda w,h:"state = { k: 'squiggle', i: 0, go: false };"+DRAW%(w,h)+"""
  renderVals() {
    const s = this.state, v = { setCv: this.setCv, down: this.down, move: this.move, up: this.up, undo: this.undo };
    for (const k of ['blank', 'squiggle', 'blot', 'half']) { v['k_' + k] = s.k === k ? 'st on' : 'st'; v['s_' + k] = s.k === k ? 'block' : 'none'; v['pick_' + k] = () => this.setState({ k }); }
    for (let i = 0; i < 5; i++) v['q' + i] = i === s.i ? 'block' : 'none';
    v.turn = ['none', 'scaleX(-1)', 'rotate(180deg)', 'scaleY(-1)'][s.i % 4]; v.before = s.go ? 'none' : 'block';
    v.next = () => this.setState({ i: (s.i + 1) % 5, k: s.k === 'blot' ? 'blot' : 'squiggle' });
    return v;
  }"""
BV0=dict(k_blank='st',k_squiggle='st on',k_blot='st',k_half='st',s_squiggle='block',s_blot='none',s_half='none',q0='block',q1='none',q2='none',q3='none',q4='none',turn='none',before='block')
empty=lambda x,y,w,h,inner:f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px;height:{h}px;background:#fff;outline:1px solid var(--rule)">{inner}</div>'
strip=lambda x,y,lg=False:f'<div style="display:{{{{ before }}}}"><div class="r{" lg" if lg else ""}" style="position:absolute;left:{x}px;top:{y}px;transform:translateX(-50%);padding:12px 6px 10px 14px;gap:8px;background:var(--paper);border:1px solid var(--rule)">{starters()}{shuf("Another one")}</div></div>'
board('BlankCanvas','X2 · New canvas, opens with a squiggle',1440,880,top('Untitled')+desk(empty(270,20,900,606,onpaper()+pad(900,606))+strip(720,640)+liveundo(toolbar(colour='#161616'))+zoom('87%')),inter=True,css=STCSS,live=BV0,script=BLANK(900,606))
board('SquiggleDone','X3 · Same squiggle, five minutes later',1440,880,top('Flamingo')+desk(sheet(200,28,1040,'flamingo',lab=False,alt='The squiggle, turned into a flamingo standing in water')+toolbar(colour='#e9506e')+zoom('100%')),inter=True)
tboard('TabletBlank','R13 · Tablet, new canvas',tt('Untitled')+tdesk(empty(185,18,900,606,onpaper()+pad(900,606))+strip(635,640,True)+liveundo(tleft(colour='#161616'))),css=STCSS,live=BV0,script=BLANK(900,606))
# templates: real layouts only. Blank, dots, grid and ruled are a paper setting (b9f)
_t0=tpl
def tpl(k,w=240,h=150):
    L='fill="none" stroke="#b8b8b8" stroke-width="1"';o='';T=lambda x,y,c:f'<text x="{x}" y="{y}" font-size="11" font-weight="600" fill="#111">{c}</text>'
    if k=='wide':o=''.join(f'<rect x="{x}.5" y="{y}.5" width="{a}" height="{b}" {L}></rect>{T(x+7,y+16,c)}' for c,x,y,a,b in(('A',14,14,212,58),('B',14,82,102,54),('C',124,82,102,54)))
    elif k=='cornell':o='<path d="M74.5 12V112M14 112.5H226" stroke="#111" fill="none"></path>'+''.join(f'<path d="M84 {y}.5H226" stroke="#dcdcdc"></path>' for y in range(26,108,14))
    elif k=='map':
        P=[(38,34),(196,30),(210,108),(120,132),(32,112)]
        o=''.join(f'<path d="M120 74L{x} {y}" stroke="#b8b8b8"></path>' for x,y in P)+''.join(f'<ellipse cx="{x}" cy="{y}" rx="24" ry="12" fill="#fff" stroke="#b8b8b8"></ellipse>' for x,y in P)+'<ellipse cx="120" cy="74" rx="36" ry="18" fill="#fff" stroke="#111"></ellipse>'
    elif k=='comic':o=f'<path d="M14.5 12.5H140L126 68.5H14.5ZM150 12.5H225.5V68.5H136ZM14.5 78.5H74.5V137.5H14.5ZM84.5 78.5H225.5V137.5H84.5Z" {L}></path>'
    else:return _t0(k,w,h)
    return f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" aria-hidden="true" style="display:block;background:#fff">{o}</svg>'
def tcell(k,n,on=False):return f'<button role="radio" aria-checked="{"true" if on else "false"}" style="width:240px;text-align:left"><span style="display:block;outline:{"2px solid var(--ink)" if on else "1px solid var(--rule)"}">{tpl(k)}</span><span class="r t" style="height:36px;{"font-weight:500;color:var(--ink)" if on else ""}">{n}</span></button>'
g4=lambda x:f'<div style="display:grid;grid-template-columns:repeat(4,240px);justify-content:space-between;row-gap:8px">{x}</div>'
TPL=[('panels','Figure, four panels'),('wide','Figure, one wide'),('axes','Graph axes'),('time','Timeline'),('cornell','Lecture notes'),('map','Concept map'),('story','Storyboard'),('comic','Comic page')]
tnew4=f'<button style="width:240px;text-align:left"><span style="display:flex;align-items:center;justify-content:center;height:150px;border:1px dashed var(--ink-3);box-sizing:border-box;color:var(--ink)">{ic("bookmark-plus",20)}</span><span class="r t" style="height:36px;color:var(--ink)">Save this canvas</span></button>'
board('Templates','X5 · Templates',1080,806,f'''<div role="dialog" aria-label="Templates" class="c" style="height:100%"><div style="padding:14px 16px 14px 20px;border-bottom:1px solid var(--rule)">{hd("Templates",g("x","Close",False,"BlankCanvas.dc.html"),"h1")}</div>
<div role="radiogroup" aria-label="Templates" style="flex:1;padding:14px 24px 0;box-sizing:border-box;min-height:0"><div class="r" style="justify-content:space-between;margin-bottom:8px"><span class="cap">Ready-made</span><div style="width:200px">{sw("Leave lines out of exports",True)}</div></div>{g4("".join(tcell(k,n,k=="panels") for k,n in TPL))}<div class="cap" style="margin:14px 0 10px">Saved by you</div>{g4(tcell("two","Thesis, two panels")+tnew4)}</div>
<div class="r" style="gap:10px;padding:14px 20px;border-top:1px solid var(--rule)"><span style="flex:1"></span><a class="pri" href="BlankCanvas.dc.html">Use four panels</a></div></div>''',inter=True)
# warm up: one easy thing, one minute, thrown away unless kept
_rows=[(130+i*195,150+j*200) for j in range(3) for i in range(5)]
wg=''.join(f'<circle cx="{x}" cy="{y}" r="70" fill="none" stroke="#d4d4d4" stroke-dasharray="3 5"></circle>' for x,y in _rows)
wk=''.join(loop(x+_r.Random(n).randint(-5,5),y+_r.Random(n+9).randint(-5,5),70+_r.Random(n+3).randint(-6,5),70+_r.Random(n+5).randint(-7,4),.1*(n%5)-.2,n+20,5).replace(RED,'#161616') for n,(x,y) in enumerate(_rows[:8]))
wsvg=f'<svg width="1040" height="700" role="img" aria-label="Rows of circles, eight drawn by hand and seven still dotted" style="display:block">{wg}{wk}</svg>'
board('WarmUp','X4 · Warm up',1440,880,f'<main style="position:absolute;inset:0;background:var(--desk);overflow:hidden">{prog(55)}{goal().replace("Left dendrites, lines only","Draw circles for one minute")}{empty(200,60,1040,700,wsvg)}<div style="position:absolute;right:12px;top:8px">{g("x","Stop",False,"BlankCanvas.dc.html")}</div>{fbar()}<div class="r" style="position:absolute;right:20px;bottom:18px;gap:10px"><button class="sec">{ic("shuffle",14)}Another</button><a class="pri" href="Main.dc.html">Keep it</a></div></main>',inter=True)

# phone
def pfirst():
    row=lambda n,l:f'<a href="{l}" class="r" style="height:52px;padding:0 16px;font-size:14px;border-top:1px solid var(--rule);background:var(--paper)"><span style="flex:1">{n}</span><span style="display:flex;color:var(--ink-3)">{ic("chevron-right",18)}</span></a>'
    return f"""<main style="position:absolute;inset:0;background:#fff;overflow:hidden">{halves(2,140,386,260)}{pad(390,844)}
<div style="display:{{{{ before }}}}"><div style="position:absolute;left:0;right:0;top:0">{pt("Paper","",g("import","Import")+g("settings","Settings",False,"PhonePref.dc.html"))}</div>
<div class="r lg" style="position:absolute;left:16px;right:8px;top:520px;pointer-events:none"><h2 class="ttl" style="font-size:30px;line-height:38px;flex:1">Draw the other half</h2><span style="pointer-events:auto">{shuf()}</span></div>
<nav aria-label="Other ways to start" style="position:absolute;left:0;right:0;bottom:24px">{row("Blank canvas","PhoneBlank.dc.html")}{row("Trace a picture","PhoneTrace.dc.html")}{row("Scan a sketch","PhoneScan.dc.html")}{row("See a sample","PhoneDraw.dc.html")}</nav></div>
<div style="display:{{{{ after }}}}"><div style="position:absolute;left:0;right:0;top:0">{ph.replace("Pyramidal cell","Untitled")}</div>{liveundo(pbar().replace("background:#a85c44","background:#161616"))}</div></main>"""
board('PhoneFirst','S16 · Phone, first open',390,844,pfirst(),inter=True,live=HV0,script=HALF(390,844))
_ps=starters(w=84,h=56).replace('WarmUp','PhoneBlank').replace('AddPicture','PhoneTrace').replace('Templates.dc.html','#')
board('PhoneBlank','S17 · Phone, new canvas',390,844,ph.replace('Pyramidal cell','Untitled')+f'<main style="position:relative;height:720px;background:var(--desk);overflow:hidden">{empty(15,60,360,470,onpaper("210 80 610 700")+pad(360,470))}<div style="display:{{{{ before }}}}"><div class="r lg" style="position:absolute;left:0;right:0;bottom:0;height:112px;box-sizing:border-box;background:var(--paper);border-top:1px solid var(--rule)"><div style="flex:1;min-width:0;overflow:hidden;padding:4px 0 0 14px">{_ps}</div><span style="border-left:1px solid var(--rule);height:111px;display:flex;align-items:center;padding:0 2px">{shuf("Another one")}</span></div></div></main>'+liveundo(pbar().replace('background:#a85c44','background:#161616')),inter=True,css=STCSS,live=BV0,script=BLANK(360,470))
