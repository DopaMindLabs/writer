# ---- the Layers panel, working: choose, hide, drag, group, rename, the menu of a layer, several at once, save as element.
# One component (LYJS) runs every board here. What a board shows before anyone touches it comes from the same script, run once in node
import subprocess as _sp
LY_BASE=[('la','Labels','T'),('in','Ink','n-ink'),('ti','Tint','n-wash'),('wa','Wash','n-wash'),('pe','Pencil guides','n-pencil'),('ph','Photo reference','hills')]
LY_SLOTS=[(i+s,n,a) for s in('','2','3') for i,n,a in LY_BASE]+[(f'n{k}','Layer','') for k in(1,2,3,4)]   # copies and new layers wait here, hidden
LY_GR=['g1','g2','g3','g4']
LY_COL=['#a85c44','#c9a24b','#5f8a6b','#566a8c','#855074']
LY_BL=['Normal','Multiply','Screen','Overlay','Darken','Lighten']
_l=lambda n,**k:{**dict(n=n,v=1,k=0,c=0,m=0,t=0,op=100,bl='Normal',col='',fx=0,fy=0,x=0,p=''),**k}
LY_DOC=dict(o=['la','g1','in','ti','wa','pe','ph'],bg=1,l={'la':_l('Labels'),'g1':_l('Cell'),'in':_l('Ink',p='g1'),'ti':_l('Tint',p='g1',c=1,bl='Multiply',op=30),'wa':_l('Wash',p='g1',bl='Multiply',op=80,t=1),'pe':_l('Pencil guides',k=1),'ph':_l('Photo reference',v=0)})
LYCSS='''.lw{position:absolute;left:0;right:0;padding-left:var(--pl);display:flex;align-items:center;gap:10px;box-sizing:border-box;color:var(--ink-2);background:var(--paper);user-select:none;-webkit-user-select:none}
.lw.gone,.lw .cp,.lw .lkd,.lw .dt,.lw .gp,.lw .e2,.lw .f2,.lw input,.lw.edit .nb{display:none}.lw.clip .cp,.lw.lock .lkd,.lw.one .dt,.lw.one .gp,.lw.hid .e2,.lw.fold .f2,.lw.edit input{display:flex}.lw.hid .e1,.lw.fold .f1{display:none}
.lw.on{background:var(--rule-s);box-shadow:inset 1px 0 var(--ink)}.lw.on .nb{font-weight:500;color:var(--ink)}.lw.dim .nb,.lw.dim .thb{color:var(--ink-3)}.lw.dim .thb{opacity:.5}
.lw .nb{flex:1;min-width:0;align-self:stretch;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lw input{flex:1;min-width:0;height:28px;font-size:inherit;color:var(--ink);border-bottom:1px solid var(--ink)}.lw input:focus{outline:none}
.lw.in{padding-left:calc(var(--pl) + 20px)}.lw .cb{position:absolute;left:1px;top:0;bottom:0;width:3px}
.lw.lift{z-index:5;left:-10px;right:10px;border:1px solid var(--rule);box-shadow:0 8px 28px rgb(17 17 17/.09),0 1px 3px rgb(17 17 17/.05);cursor:grabbing}.lw.ghost{opacity:.35}
.lw button:focus-visible,.lm button:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}
.lm .mr{width:100%;display:flex;align-items:center;gap:10px;padding:7px 14px;text-align:left;box-sizing:border-box}.lm .mr:hover{background:var(--rule-s)}.lm .no{opacity:.35;pointer-events:none}.lm .out{display:none}
.touch .lm .mr{height:44px;padding:0 14px;font-size:14px}.phone .lm .mr{font-size:16px;gap:14px;padding:0 16px}
.lsw{width:20px;height:20px;border:1px solid rgb(0 0 0/.12);box-sizing:border-box;flex-shrink:0}.touch .lsw{width:32px;height:32px}
.sc{overflow:auto;scrollbar-width:none}.sc::-webkit-scrollbar{display:none}
.touch .lw .nb,.touch .lw input{font-size:14px}.phone .lw .nb,.phone .lw input{font-size:16px}'''
LYJS=r'''state = @INIT@;
  H = @H@; T = @T@; BH = @BH@; MH = @MH@; SW = @SW@; touch = @TOUCH@;
  S = @SLOTS@; GR = @GR@; ref = {}; inp = {};
  g(i) { return i[0] === 'g'; }
  kids(d, i) { return d.o.filter((k) => d.l[k].p === i); }
  block(d, i) { return this.g(i) ? [i, ...this.kids(d, i)] : [i]; }
  rows(d) { return d.o.filter((i) => !d.l[i].p || !d.l[d.l[i].p].f); }
  used(d, i) { return d.o.includes(i) || !!(d.l[i] && d.l[i].into); }
  free(d, i) { const b = i[0] === 'n' ? '' : i.slice(0, 2); return b ? [b, b + '2', b + '3'].find((k) => !this.used(d, k)) : this.blank(d); }
  blank(d) { return this.S.find((k) => k[0] === 'n' && !this.used(d, k)); }
  main() { return this.state.sel[this.state.sel.length - 1]; }
  mut(f, more) {
    const s = this.state, d = JSON.parse(JSON.stringify(s.doc)); f(d);
    this.setState({ doc: d, un: [...s.un, { d: s.doc, sel: s.sel }].slice(-60), re: [], say: '', ...(more || {}) });
  }
  step(a, b) {
    const s = this.state; if (!s[a].length) return;
    const x = s[a][s[a].length - 1];
    this.setState({ doc: x.d, sel: x.sel, [a]: s[a].slice(0, -1), [b]: [...s[b], { d: s.doc, sel: s.sel }], menu: 0, say: '', edit: '', save: 0 });
  }
  put(d, id, t, side) {
    const mv = this.block(d, id); if (mv.includes(t)) return;
    let p = d.l[t].p, at;
    if (this.g(id)) { const h = p || t; p = ''; d.o = d.o.filter((k) => !mv.includes(k)); at = d.o.indexOf(h) + (side === 0 && t === h ? 0 : this.block(d, h).length); }
    else {
      d.o = d.o.filter((k) => k !== id);
      if (side === 0) at = d.o.indexOf(t);
      else if (this.g(t)) { p = t; at = d.o.indexOf(t) + (d.l[t].f ? this.kids(d, t).filter((k) => k !== id).length : 0) + 1; }
      else at = d.o.indexOf(t) + 1;
      d.l[id].p = p;
    }
    d.o.splice(at, 0, ...mv);
  }
  nudge(d, id, dir) {
    const mv = this.block(d, id), i = d.o.indexOf(id), me = d.l[id], n = d.o[dir < 0 ? i - 1 : i + mv.length];
    const before = JSON.stringify(d.o) + me.p;
    if (n === undefined) { if (me.p && dir > 0) me.p = ''; }
    else if (this.g(id)) this.put(d, id, dir < 0 ? d.l[n].p || n : n, dir < 0 ? 0 : 1);
    else if (dir < 0) {
      if (n === me.p) { me.p = ''; d.o.splice(i, 1); d.o.splice(i - 1, 0, id); }
      else if (d.l[n].p && d.l[n].p !== me.p) { if (d.l[d.l[n].p].f) this.put(d, id, d.l[n].p, 0); else me.p = d.l[n].p; }
      else if (this.g(n)) me.p = n;
      else this.put(d, id, n, 0);
    } else if (me.p && d.l[n].p !== me.p) me.p = '';
    else if (this.g(n) && d.l[n].f) { const b = this.block(d, n); d.o.splice(i, 1); d.o.splice(i + b.length, 0, id); }
    else this.put(d, id, n, 1);
    return JSON.stringify(d.o) + me.p !== before;
  }
  can(id, dir) { return this.nudge(JSON.parse(JSON.stringify(this.state.doc)), id, dir); }
  below(d, id) { const n = d.o[d.o.indexOf(id) + 1]; return n && !this.g(id) && !this.g(n) && d.l[n].p === d.l[id].p && !d.l[n].k && d.l[n].v ? n : ''; }
  drop(d, id) { d.o = d.o.filter((k) => !this.block(d, id).includes(k)); }
  pick(id, e) {
    const s = this.state, r = this.rows(s.doc);
    if (this.moved) { this.moved = 0; return; }
    let sel = [id], many = s.many;
    if (e && (e.metaKey || e.ctrlKey)) sel = s.sel.includes(id) && s.sel.length > 1 ? s.sel.filter((k) => k !== id) : [...s.sel.filter((k) => k !== id), id];
    else if (e && e.shiftKey) { const a = r.indexOf(this.main()), b = r.indexOf(id); sel = r.slice(Math.min(a, b), Math.max(a, b) + 1).filter((k) => k !== this.main()).concat(this.main()); }
    else if (many) { sel = s.sel.includes(id) ? s.sel.filter((k) => k !== id) : [...s.sel, id]; if (!sel.length) sel = [id]; }
    if (sel.length < 2) many = 0;
    this.setState({ sel, many, menu: 0, bl: 0, edit: '', say: '' });
  }
  name(id, quiet) { this.nm = quiet; this.setState({ edit: id, menu: 0, sel: [id], many: 0 }); setTimeout(() => { const n = this.inp[id]; if (n) { n.focus(); n.select(); } }, 30); }
  over(e, id) {
    const r = this.box.getBoundingClientRect(), k = r.width / this.SW, y = (e.clientY - r.top) / k, R = this.rows(this.state.doc);
    const f = Math.max(0, Math.min(R.length - .01, y / this.H)), i = Math.floor(f);
    return { id, y: y - this.H / 2, t: R[i], side: f - i < .5 ? 0 : 1 };
  }
  group() {
    const s = this.state, d0 = s.doc, id = this.GR.find((k) => !d0.o.includes(k)); if (!id) return;
    const ids = d0.o.filter((k) => s.sel.includes(k)); if (ids.some((k) => this.g(k))) return;
    this.mut((d) => {
      const first = d.l[ids[0]].p || ids[0], at = d.o.indexOf(first);
      d.o.splice(at, 0, id); d.o = d.o.filter((k) => !ids.includes(k)); d.o.splice(d.o.indexOf(id) + 1, 0, ...ids);
      d.l[id] = { n: 'Group', v: 1, p: '', col: '', f: 0 }; ids.forEach((k) => { d.l[k].p = id; });
    }, { sel: [id], many: 0, menu: 0 });
    this.name(id, 1);
  }
  renderVals() {
    const s = this.state, d = s.doc, v = {}, R = this.rows(d), m = this.main(), L = d.l[m], set = (o) => this.setState(o), G = this.g(m), one = s.sel.length === 1;
    const D = s.drag, locked = L.k; let P = R, x1 = d;
    if (D && D.id) { x1 = JSON.parse(JSON.stringify(d)); if (!this.block(d, D.id).includes(D.t)) this.put(x1, D.id, D.t, D.side); if (this.g(D.id)) x1.l[D.id].f = 1; P = this.rows(x1); }
    const all = [...this.S, ...this.GR];
    const ch = (o, more) => this.mut((x) => { Object.assign(x.l[m], o); }, more);
    const chosen = d.o.filter((i) => s.sel.includes(i) || s.sel.includes(d.l[i].p)).filter((i) => !this.g(i));
    const FX = (i) => { const x = d.l[i]; return 'scale(' + (x.fx ? -1 : 1) + ',' + (x.fy ? -1 : 1) + ')'; };
    all.forEach((i) => {
      const x = d.l[i], k = P.indexOf(i), on = s.sel.includes(i), lift = D && D.id === i, off = x && (!x.v || (x.p && !d.l[x.p].v));
      v['r_' + i] = 'lw' + (k < 0 ? ' gone' : '') + (x ? (on ? ' on' : '') + (on && one ? ' one' : '') + (x.p && !lift ? ' in' : '') + (x.v ? '' : ' hid') + (off ? ' dim' : '') + (x.k ? ' lock' : '') + (x.c ? ' clip' : '') + (x.f ? ' fold' : '') + (s.edit === i ? ' edit' : '') + (lift ? ' lift' : '') : '');
      v['t_' + i] = lift ? Math.max(-this.H / 2, Math.min(R.length * this.H, D.y)) : Math.max(k, 0) * this.H;
      v['n_' + i] = x ? x.n : ''; v['c_' + i] = (x && x.col) || 'transparent';
      v['a_' + i] = on ? 'true' : 'false'; v['h_' + i] = (x && x.v ? 'Hide ' : 'Show ') + (x ? x.n : ''); v['o_' + i] = (x ? x.n : '') + ' options';
      v['k_' + i] = (e) => this.pick(i, e); v['q_' + i] = () => this.name(i);
      v['e_' + i] = (e) => { e.stopPropagation(); this.mut((y) => { y.l[i].v = y.l[i].v ? 0 : 1; }); };
      v['f_' + i] = () => this.mut((y) => { y.l[i].f = y.l[i].f ? 0 : 1; if (y.l[i].f) y.sel = 0; }, { sel: s.sel.some((q) => d.l[q].p === i) ? [i] : s.sel });
      v['m_' + i] = (e) => { e.stopPropagation(); set({ menu: s.menu ? 0 : 1, lab: 0, bl: 0 }); };
      if (!this.ref[i]) this.ref[i] = (n) => { this.inp[i] = n; };
      v['i_' + i] = this.ref[i];
      v['w_' + i] = (e) => { const t = e.target.value; const y = JSON.parse(JSON.stringify(this.state.doc)); y.l[i].n = t; const z = this.state; this.setState(this.nm ? { doc: y } : { doc: y, un: [...z.un, { d: z.doc, sel: z.sel }], re: [] }); this.nm = 1; };
      v['z_' + i] = () => { if (this.state.edit === i) { if (!this.state.doc.l[i].n.trim()) { const y = JSON.parse(JSON.stringify(this.state.doc)); y.l[i].n = this.g(i) ? 'Group' : 'Layer'; this.setState({ doc: y, edit: '' }); } else set({ edit: '' }); } };
      v['y_' + i] = (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); v['z_' + i](); } };
      v['pd_' + i] = (e) => {
        this.moved = 0; if (e.button || s.edit === i) return;
        const grip = e.target.closest && e.target.closest('.gp'), tp = e.pointerType === 'touch';
        this.dn = { i, x: e.clientX, y: e.clientY, ok: !tp || !!grip };
        clearTimeout(this.hold); if (tp && !grip) this.hold = setTimeout(() => { this.moved = 1; const z = this.state; this.setState({ many: 1, menu: 0, sel: z.sel.includes(i) ? z.sel : [...z.sel, i] }); }, 450);
      };
      if (this.g(i)) return;
      let root = i, x0 = x; while (d.l[root] && d.l[root].into) root = d.l[root].into;
      const y = d.l[root], at = d.o.indexOf(root), see = x && at >= 0 && y.v && !(y.p && !d.l[y.p].v) && !x.x && !y.x;
      const st = 'position:absolute;inset:0;';
      v['s_' + i] = see ? 'block' : 'none'; v['sz_' + i] = at < 0 ? 0 : (d.o.length - at) * 2 + (root === i ? 0 : 1);
      v['so_' + i] = x ? x.op / 100 * (root === i ? 1 : y.op / 100) : 1; v['sb_' + i] = x ? x.bl.toLowerCase() : 'normal'; v['sf_' + i] = x ? FX(i) : 'none';
      v['sm_' + i] = x && (x.m || y.m) ? 'inset(38% 32% 26% 36%)' : 'none';
      v['po_' + i] = x ? x.op / 100 : 1; v['pv_' + i] = x && !x.x && chosen.includes(root) ? 'block' : 'none';
      v['th_' + i] = x && x.x ? '0' : '1';
    });
    // moves are heard on the whole list, so a quick pull that leaves the row still counts
    v.pm = (e) => {
      const n = this.dn; if (!n) return;
      if (!this.state.drag && Math.abs(e.clientY - n.y) + Math.abs(e.clientX - n.x) < 6) return;
      clearTimeout(this.hold); if (!n.ok) return;
      if (!this.state.drag) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} this.moved = 1; }
      this.setState({ drag: this.over(e, n.i), menu: 0, bl: 0, sel: [n.i], many: 0 });
    };
    v.pu = () => {
      clearTimeout(this.hold); this.dn = null; const q = this.state.drag; if (!q || !q.id) return;
      if (!this.block(this.state.doc, q.id).includes(q.t)) this.mut((y) => this.put(y, q.id, q.t, q.side), { drag: null }); else this.setState({ drag: null });
      setTimeout(() => { this.moved = 0; }, 0);
    };
    const n = R.length;
    v.lh = (n + 1) * this.H; v.bt = n * this.H; v.boxr = this.boxf || (this.boxf = (q) => { if (q) this.box = q; });
    v.r_bg = 'lw' + (d.bg ? '' : ' hid dim'); v.e_bg = () => this.mut((x) => { x.bg = x.bg ? 0 : 1; }); v.h_bg = d.bg ? 'Hide Background' : 'Show Background'; v.sbg = d.bg ? '1' : '0';
    // where a dragged row will land
    v.ld = D && D.id ? 'block' : 'none'; v.ly = D && D.id ? P.indexOf(D.id) * this.H : 0; v.li = D && D.id && x1.l[D.id].p ? 32 : 12;
    // for the chosen layer
    v.ctl = one && !G ? '1' : '.35'; v.ctp = one && !G ? 'auto' : 'none'; v.bname = G ? 'Normal' : L.bl; v.op = G ? 100 : L.op; v.ow = this.OW * v.op / 100; v.ox = Math.min(Math.max(v.ow - this.KW / 2, 0), this.OW - this.KW);
    v.bld = s.bl ? 'block' : 'none'; v.blt = () => set({ bl: s.bl ? 0 : 1, menu: 0 }); ['Normal', 'Multiply', 'Screen', 'Overlay', 'Darken', 'Lighten'].forEach((b, k) => { v['b' + k] = () => ch({ bl: b }, { bl: 0 }); v['bc' + k] = v.bname === b ? 'visible' : 'hidden'; });
    [['t', 'gt'], ['m', 'gm'], ['k', 'gk']].forEach(([p, q]) => { v[q] = !G && one && L[p] ? 'g on' : 'g'; v[q + 'p'] = !G && L[p] ? 'true' : 'false'; v[q + 'f'] = () => ch({ [p]: L[p] ? 0 : 1 }); });
    const slide = (e) => { const r = e.currentTarget.getBoundingClientRect(), q = Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 100); const x = JSON.parse(JSON.stringify(this.state.doc)); x.l[m].op = q; this.setState({ doc: x }); };
    v.od = (e) => { this.sl = 1; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {} set({ un: [...s.un, { d: s.doc, sel: s.sel }], re: [] }); slide(e); }; v.om = (e) => { if (this.sl) slide(e); }; v.ou = () => { this.sl = 0; };
    v.ok = (e) => { const q = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key]; if (q) { e.preventDefault(); ch({ op: Math.max(0, Math.min(100, L.op + q)) }); } };
    // menu
    const row = R.indexOf(m), no = (b) => (b ? 'mr' : 'mr no'), out = (b) => (b ? 'mr' : 'out'), left = d.o.filter((i) => !this.g(i)).length;
    v.menu = s.menu && one && !D && !s.save && row >= 0 ? 'block' : 'none'; v.list = s.save || (this.MODAL && v.menu === 'block') ? 'none' : 'flex'; v.mt = Math.max(8, Math.min(this.T + row * this.H, this.BH - this.MH - (s.lab ? 40 : 0) - 8));
    v.menup = v.menu === 'block' ? 'flex' : 'none'; v.mn = L.n; v.shut = () => set({ menu: 0, bl: 0 }); v.esc = (e) => {
      if (e.key === 'Escape') set({ menu: 0, bl: 0, save: 0, many: 0, sel: [m] });
      else if (e.target.tagName === 'INPUT') return;
      else if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); const q = e.key === 'ArrowUp' ? -1 : 1; if (one && this.can(m, q)) this.mut((x) => this.nudge(x, m, q)); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? v.redo() : v.undo(); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') { e.preventDefault(); if (v.m_dup === 'mr') v.dup(); }
      else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'e') { e.preventDefault(); if (v.m_mrg === 'mr') v.mrg(); }
    };
    v.ren = () => this.name(m);
    const src = this.block(d, m), room = (() => { const x = JSON.parse(JSON.stringify(d)); return src.every((i) => { const q = this.g(i) ? this.GR.find((k) => !x.o.includes(k)) : this.free(x, i); if (q) { x.o.push(q); } return !!q; }); })();
    v.m_dup = no(room);
    v.dup = () => { let nw = ''; this.mut((x) => { const map = {}, add = []; src.forEach((i) => { const q = this.g(i) ? this.GR.find((k) => !x.o.includes(k)) : this.free(x, i); map[i] = q; add.push(q); x.l[q] = { ...x.l[i], k: 0, into: '', n: i === m ? x.l[i].n + ' copy' : x.l[i].n, p: map[x.l[i].p] || x.l[i].p }; x.o.push(q); }); x.o = x.o.filter((k) => !add.includes(k)); x.o.splice(x.o.indexOf(m), 0, ...add); nw = add[0]; }, { menu: 0 }); this.setState({ sel: [nw] }); };
    v.labt = () => set({ lab: s.lab ? 0 : 1 }); v.labd = s.lab ? 'flex' : 'none'; v.labx = s.lab ? 'true' : 'false'; ['', ...this.COL].forEach((c, k) => { v['l' + k] = () => ch({ col: c }, { menu: 0, lab: 0 }); });
    v.m_up = this.can(m, -1) ? 'g' : 'g no'; v.m_dn = this.can(m, 1) ? 'g' : 'g no'; v.up = () => this.mut((x) => this.nudge(x, m, -1)); v.dn = () => this.mut((x) => this.nudge(x, m, 1));
    v.m_clip = out(!G); v.clipn = L.c ? 'Stop clipping' : 'Clip to layer below'; v.clip = () => ch({ c: L.c ? 0 : 1 }, { menu: 0 });
    v.m_mask = out(!G); v.maskn = L.m ? 'Remove mask' : 'Mask selection'; v.mask = () => ch({ m: L.m ? 0 : 1 }, { menu: 0 });
    v.m_mrg = G ? 'out' : no(this.below(d, m) && !locked); v.mrg = () => { const b = this.below(d, m); this.mut((x) => { x.o = x.o.filter((k) => k !== m); x.l[m].into = b; }, { menu: 0, sel: [b] }); };
    v.m_ung = out(G); v.ung = () => { const q = this.kids(d, m); this.mut((x) => { q.forEach((k) => { x.l[k].p = ''; if (!x.l[m].v) x.l[k].v = 0; }); x.o = x.o.filter((k) => k !== m); }, { menu: 0, sel: [q[0] || d.o.find((k) => k !== m)] }); };
    v.m_fl = G ? 'out' : no(!locked); v.fla = () => ch({ fx: L.fx ? 0 : 1 }, { menu: 0 }); v.fld = () => ch({ fy: L.fy ? 0 : 1 }, { menu: 0 });
    v.m_clr = G ? 'out' : no(!locked); v.clr = () => ch({ x: 1 }, { menu: 0, say: L.n + ' cleared' }); v.gs = G ? 'out' : '';
    v.m_del = no(!locked && !src.some((k) => d.l[k].k) && left > src.filter((k) => !this.g(k)).length); v.del = () => { const at = d.o.indexOf(m), rest = d.o.filter((k) => !src.includes(k)); this.mut((x) => this.drop(x, m), { menu: 0, sel: [rest[Math.min(at, rest.length - 1)]], say: L.n + ' deleted' }); };
    // panel buttons
    v.add = () => { const id = this.blank(d); if (!id) return; this.mut((x) => { x.l[id] = { n: 'Layer ' + (d.o.filter((k) => !this.g(k)).length + 1), v: 1, k: 0, c: 0, m: 0, t: 0, op: 100, bl: 'Normal', col: '', fx: 0, fy: 0, x: 0, p: G ? '' : L.p }; x.o.splice(x.o.indexOf(m), 0, id); }, { sel: [id], many: 0, menu: 0 }); };
    v.grp = () => this.group(); v.grpc = s.sel.some((i) => this.g(i)) ? '.35' : '1';
    v.foot = s.sel.length > 1 ? 'flex' : 'none'; v.sname = s.sn; v.snf = (e) => set({ sn: e.target.value });
    v.sav = () => set({ save: 1, menu: 0, sn: one ? L.n : 'Pyramidal cell' }); v.unsav = () => set({ save: 0 }); v.savd = s.save ? 'flex' : 'none';
    v.keep = s.kp ? 'sw on' : 'sw'; v.keepa = s.kp ? 'true' : 'false'; v.keepf = () => set({ kp: s.kp ? 0 : 1 }); v.fav = s.fv ? 'sw on' : 'sw'; v.fava = s.fv ? 'true' : 'false'; v.favf = () => set({ fv: s.fv ? 0 : 1 });
    v.undo = () => this.step('un', 're'); v.redo = () => this.step('re', 'un'); v.undoo = s.un.length ? '1' : '.35'; v.redoo = s.re.length ? '1' : '.35';
    v.sayd = s.say ? 'flex' : 'none'; v.sayt = s.say;
    return v;
  }'''
def ly_thumb(a):
    ck=CK if a!='T' else 'background:#fff'
    return a and (ic('type',16) if a=='T' else PENTH if a=='n-pencil' else img(a,'width:100%;height:100%;object-fit:cover')) or '',ck
def ly_row(i,a,H,lg):
    grp=i[0]=='g';h=H_
    if grp:th=f'<button class="thb" aria-label="Fold or open the group" title="Fold or open" onClick="{h("f_"+i)}" style="width:48px;height:34px;display:flex;align-items:center;justify-content:center;flex-shrink:0"><span class="f1" style="line-height:0">{ic("folder-open",16)}</span><span class="f2">{ic("folder",16)}</span></button>'
    else:
        t,ck=ly_thumb(a);th=f'<span class="cp" style="color:var(--ink-3)">{ic("corner-left-down",14)}</span><span class="thb" style="width:48px;height:34px;border:1px solid var(--rule);flex-shrink:0;overflow:hidden;color:#111;box-sizing:border-box;{ck}"><span style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;opacity:{h("th_"+i)}">{t}</span></span>'
    grip=f'<span class="gp g" role="img" aria-label="Drag to move" style="cursor:grab;touch-action:none;margin:0 -10px 0 0">{ic("grip-vertical")}</span>' if lg else ''
    return f'''<div class="{h("r_"+i)}" style="--pl:12px;top:{h("t_"+i)}px;height:{H}px;padding-right:{4 if lg else 8}px" onPointerDown="{h("pd_"+i)}"><span class="cb" style="background:{h("c_"+i)}"></span>{th}<button class="t nb" aria-pressed="{h("a_"+i)}" onClick="{h("k_"+i)}" onDoubleClick="{h("q_"+i)}">{h("n_"+i)}</button><input aria-label="Name" value="{h("n_"+i)}" ref="{h("i_"+i)}" onChange="{h("w_"+i)}" onBlur="{h("z_"+i)}" onKeyDown="{h("y_"+i)}"><span class="lkd" role="img" aria-label="Locked" style="color:var(--ink-3)">{ic("lock",14)}</span>{grip}<span class="dt" style="margin-right:-10px"><button class="g" style="color:var(--ink)" aria-haspopup="menu" aria-label="{h("o_"+i)}" title="Options" onClick="{h("m_"+i)}">{ic("ellipsis-vertical")}</button></span><button class="g" aria-label="{h("h_"+i)}" title="{h("h_"+i)}" onClick="{h("e_"+i)}"><span class="e1" style="line-height:0">{ic("eye")}</span><span class="e2">{ic("eye-off")}</span></button></div>'''
def ly_menu(mode,save,exp):
    sz=20 if mode=='p' else 16 if mode=='t' else 14;h=H_
    r=lambda i,t,fn,cls=None,k='':f'<button role="menuitem" class="{h(cls) if cls else "mr"}" onClick="{h(fn)}">{ic(i,sz)}<span style="flex:1">{t}</span>{f"""<span class="cap">{k}</span>""" if k and mode=="d" else ""}</button>'
    sw_=''.join(f'<button class="lsw" aria-label="{n}" title="{n}" onClick="{h(f"l{k}")}" style="background:{c}">{x}</button>' for k,(n,c,x) in enumerate([('No colour','var(--paper)','<svg viewBox="0 0 20 20" width="100%" height="100%" aria-hidden="true" stroke="currentColor"><path d="M3 17L17 3"></path></svg>')]+[(n,c,'') for n,c in zip(('Clay','Ochre','Green','Blue','Plum'),LY_COL)]))
    s2=sep.replace('<div ',f'<div class="{h("gs")}" ')
    return f'''{r("pencil","Rename","ren")}{r("copy","Duplicate","dup","m_dup","⌘J")}<button role="menuitem" class="mr" aria-expanded="{h("labx")}" onClick="{h("labt")}">{ic("palette",sz)}<span style="flex:1">Colour label</span></button><div role="group" aria-label="Colour label" style="display:{h("labd")};gap:8px;padding:6px 14px 14px {14+sz+10}px">{sw_}</div>
<div class="mr" role="group" aria-label="Move" style="padding-top:0;padding-bottom:0;background:none">{ic("arrow-up-down",sz)}<span style="flex:1">Move</span><span class="r{" lg" if mode!="d" else ""}" style="margin-right:-6px"><button class="{h("m_up")}" aria-label="Move up" title="Move up" onClick="{h("up")}">{ic("arrow-up")}</button><button class="{h("m_dn")}" aria-label="Move down" title="Move down" onClick="{h("dn")}">{ic("arrow-down")}</button></span></div>{sep}
{r("blocks","Save as element","sav")}<a role="menuitem" class="mr" href="{exp}.dc.html">{ic("share",sz)}<span style="flex:1">Export</span></a>{sep}
{r("corner-left-down",h("clipn"),"clip","m_clip")}{r("eclipse",h("maskn"),"mask","m_mask")}{r("arrow-down-to-line","Merge down","mrg","m_mrg","⌘E")}{r("ungroup","Ungroup","ung","m_ung")}{sep}
{r("flip-vertical-2","Flip across","fla","m_fl")}{r("flip-horizontal-2","Flip down","fld","m_fl")}{s2}{r("eraser","Clear","clr","m_clr")}{r("trash-2","Delete","del","m_del")}'''
def ly_fn(b,label,fn,op=None):
    """give an existing button a working action"""
    a=f'<button class="g" aria-label="{label}" title="{label}"'
    assert a in b,label
    return b.replace(a,a+f' onClick="{H_(fn)}"'+(f' style="opacity:{H_(op)}"' if op else ''),1)
def ly_panel(mode,save_to,close,exp):
    lg=mode!='d';W={'d':288,'t':328,'p':390}[mode];H={'d':50,'t':56,'p':56}[mode];ow={'d':256,'t':296,'p':358}[mode];h=H_
    hb=f'<button class="{{}}" aria-label="{{}}" title="{{}}" aria-pressed="{{}}" onClick="{{}}">{{}}</button>'
    tog=lambda c,l,i:hb.format(h(c),l,l,h(c+'p'),h(c+'f'),ic(i))
    tools=g("plus","New layer")+g("folder-plus","New group")+g("image-plus","Picture as layer",False,"AddPicture.dc.html" if mode!='p' else 'PhoneTrace.dc.html')+g("x","Close",False,close)
    tools=ly_fn(ly_fn(tools,'New layer','add'),'New group','grp','grpc')
    pad='4px 4px 4px 16px' if lg else '8px 8px 8px 16px'
    tabs=ptabs('Layers',tools,lg)
    if mode=='p':tabs=tabs.replace('href="Layers.dc.html"','href="PhoneLayers.dc.html"').replace('href="Elements.dc.html"','href="PhoneElements.dc.html"').replace('font-size:14px;','font-size:16px;')
    kw=14 if lg else 10;hh=44 if lg else 24;c=hh//2
    slider=f'<div style="width:{ow}px"><div class="r" style="justify-content:space-between;margin-bottom:{0 if lg else 4}px"><span class="cap" style="color:var(--ink-2)">Opacity</span><span class="cap" style="color:var(--ink)">{h("op")}%</span></div><div role="slider" tabindex="0" aria-label="Opacity" aria-valuemin="0" aria-valuemax="100" aria-valuenow="{h("op")}" style="touch-action:none;cursor:pointer" onPointerDown="{h("od")}" onPointerMove="{h("om")}" onPointerUp="{h("ou")}" onPointerCancel="{h("ou")}" onKeyDown="{h("ok")}"><div aria-hidden="true" style="position:relative;height:{hh}px"><span style="position:absolute;left:0;right:0;top:{12 if lg else 5}px;height:{20 if lg else 14}px;box-shadow:inset 0 0 0 1px rgb(0 0 0/.25);background:linear-gradient(90deg,transparent,#111),repeating-conic-gradient(#d9d9d9 0 25%,#fff 0 50%) 0 0/8px 8px"></span><span style="position:absolute;left:{h("ox")}px;top:{9 if lg else 2}px;width:{kw}px;height:{26 if lg else 20}px;box-sizing:border-box;background:var(--paper);border:1px solid var(--ink)"></span></div></div></div>'
    bl=f'<div style="flex:1;position:relative"><button aria-haspopup="listbox" aria-label="Blend mode" class="r" onClick="{h("blt")}" style="width:100%;height:{44 if lg else 28}px;border-bottom:1px solid var(--rule);justify-content:space-between;font-size:{16 if mode=="p" else 14 if lg else 13}px">{h("bname")}{ic("chevron-down",14)}</button><div role="listbox" aria-label="Blend mode" class="pop lm" style="display:{h("bld")};position:absolute;left:0;right:0;top:100%;padding:6px 0;z-index:5">'+''.join(f'<button role="option" class="mr t" onClick="{h(f"b{k}")}"><span style="flex:1">{b}</span><span style="visibility:{h(f"bc{k}")};display:flex">{ic("check",14)}</span></button>' for k,b in enumerate(LY_BL))+'</div></div>'
    ctl=f'<div style="padding:{"10px 4px 6px 16px" if lg else "14px 12px 14px 16px"};border-bottom:1px solid var(--rule);display:flex;flex-direction:column;gap:{4 if lg else 14}px;opacity:{h("ctl")};pointer-events:{h("ctp")}"><div class="r" style="gap:{0 if lg else 8}px;position:relative;z-index:5">{bl}{"<span style=width:8px></span>" if lg else ""}{tog("gt","Lock transparency","grid-2x2-check")}{tog("gm","Mask","eclipse")}{tog("gk","Lock layer","lock")}</div>{slider}</div>'
    rows=''.join(ly_row(i,a,H,lg) for i,_,a in LY_SLOTS)+''.join(ly_row(i,'',H,lg) for i in LY_GR)
    bg=f'<div class="{h("r_bg")}" style="top:{h("bt")}px;height:{H}px;padding:0 {4 if lg else 8}px 0 12px"><span class="thb" style="width:48px;height:34px;border:1px solid var(--rule);background:#fff;box-sizing:border-box"></span><span class="t" style="flex:1">Background</span>{swatch("#ffffff",18,label="Background colour")}<button class="g" aria-label="{h("h_bg")}" title="{h("h_bg")}" onClick="{h("e_bg")}"><span class="e1" style="line-height:0">{ic("eye")}</span><span class="e2">{ic("eye-off")}</span></button></div>'
    line=f'<span aria-hidden="true" style="display:{h("ld")};position:absolute;right:12px;left:{h("li")}px;top:{h("ly")}px;height:{H-1}px;box-sizing:border-box;border-top:1px solid var(--ink);background:var(--rule-s);z-index:4"></span>'
    lst=f'<div class="sc" style="flex:1;min-height:0;padding:6px 0"><div ref="{h("boxr")}" onPointerMove="{h("pm")}" onPointerUp="{h("pu")}" onPointerCancel="{h("pu")}" role="group" aria-label="Layers, front to back" style="position:relative;height:{h("lh")}px">{rows}{bg}{line}</div></div>'
    b="lnk big" if lg else "lnk";ph_='height:44px;font-size:14px!important;' if lg else ''
    foot=f'<div class="r" style="display:{h("foot")};gap:16px;padding:12px 16px;border-top:1px solid var(--rule);flex-shrink:0"><button class="{b}" style="opacity:{h("grpc")}" onClick="{h("grp")}">Group</button><a class="{b}" href="{exp}.dc.html">Export</a><button class="pri" onClick="{h("sav")}" style="{ph_}flex:1;padding:0 8px!important;white-space:nowrap">Save as element</button></div>'
    list_=f'<div class="c" style="display:{h("list")};height:100%"><div style="padding:{pad};border-bottom:1px solid var(--rule)">{tabs}</div>{ctl}{lst}{foot}</div>'
    back=lambda t,fn:f'<div class="r{" lg" if lg else ""}" style="height:{52 if lg else 44}px;box-sizing:border-box;padding:0 {4 if lg else 8}px;gap:4px;border-bottom:1px solid var(--rule);flex-shrink:0">{ly_fn(g("arrow-left","Back to layers"),"Back to layers",fn)}<h2 class="ttl" style="font-size:{18 if mode=="p" else 17 if lg else 16}px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">{t}</h2></div>'
    pvh=72 if mode=='p' else round((ow-2)*.673)
    iw=round(pvh/.673);pic=''.join((f'<span style="display:{h("pv_"+i)};position:absolute;inset:0">{labels(iw/1040)}</span>' if a=='T' else img(a,f'position:absolute;inset:0;width:100%;height:100%;opacity:{H_("po_"+i)};mix-blend-mode:{H_("sb_"+i)};display:{H_("pv_"+i)}')).replace('display:block;','') for i,_,a in reversed(LY_SLOTS) if a)
    sw2=lambda l,c,a,f:f'<div class="r" style="justify-content:space-between;min-height:{44 if lg else 32}px"><span class="t swl">{l}</span><button role="switch" aria-checked="{h(a)}" aria-label="{l}" class="{h(c)}" onClick="{h(f)}"><span></span></button></div>'
    fs=f'font-size:{16 if lg else 14}px'
    save=f'''<section aria-label="Save as element" class="c" style="display:{h("savd")};height:100%">{back("Save as element","unsav")}<div class="c sc" style="flex:1;min-height:0;padding:16px;gap:16px">{"<div class=r style=gap:16px>" if mode=="p" else ""}<div role="img" aria-label="The chosen layers on a clear background" style="border:1px solid var(--rule);flex-shrink:0;{CKB}"><div style="position:relative;width:{iw}px;height:{pvh}px;margin:0 auto;isolation:isolate">{pic}</div></div>
<div{" style=flex:1" if mode=="p" else ""}><label class="cap" for="ely" style="display:block;margin-bottom:2px">Name</label><input id="ely" value="{h("sname")}" onChange="{h("snf")}" style="width:100%;height:{44 if lg else 28}px;border-bottom:1px solid var(--rule);box-sizing:border-box;{fs}"></div>{"</div>" if mode=="p" else ""}<div><div class="cap" style="margin-bottom:2px">Collection</div>{select("Collection","Cells")}</div><div>{sw2("Keep its layers","keep","keepa","keepf")}{sw2("Add to favourites","fav","fava","favf")}</div></div>
<div class="r" style="padding:12px 16px;border-top:1px solid var(--rule);flex-shrink:0"><a class="pri" href="{save_to}.dc.html" style="{ph_}flex:1">Save element</a></div></section>'''
    menu_=f'<section aria-label="Layer options" class="c lm" style="display:{h("menup")};height:100%">{back(h("mn"),"shut")}<div role="menu" class="sc" style="padding:6px 0;flex:1;min-height:0">{ly_menu("p",save,exp)}</div></section>' if mode=='p' else ''
    return list_+save+menu_
def ly_art(w,labels_=True):
    """the drawing, one picture per layer, so the eye, opacity and order show on the canvas"""
    h=H_;o=''
    for i,_,a in LY_SLOTS:
        if not a:continue
        p=labels(w/1040) if a=='T' else img(a,'width:100%;height:100%')
        o+=f'<div style="position:absolute;inset:0;display:{h("s_"+i)};z-index:{h("sz_"+i)};opacity:{h("so_"+i)};mix-blend-mode:{h("sb_"+i)};transform:{h("sf_"+i)};clip-path:{h("sm_"+i)}">{p}</div>'
    return f'<div style="position:absolute;inset:0;{CKB}"></div><div style="position:absolute;inset:0;background:#fff;opacity:{h("sbg")}"></div><div style="position:absolute;inset:0;isolation:isolate;overflow:hidden" role="img" aria-label="Ink and watercolour drawing of a nerve cell">{o}</div>'
def ly_js(mode,**st):
    k={'d':(50,210,880,502,288),'t':(56,258,834,704,328),'p':(56,0,844,0,390)}[mode];ow={'d':(256,10),'t':(296,14),'p':(358,14)}[mode]
    init={**dict(doc=LY_DOC,sel=['wa'],many=0,menu=0,lab=0,edit='',drag=None,save=0,bl=0,un=[],re=[],say='',sn='Pyramidal cell',kp=1,fv=0),**st}
    j=LYJS
    for a,b in(('INIT',json.dumps(init,ensure_ascii=False)),('H',k[0]),('T',k[1]),('BH',k[2]),('MH',k[3]),('SW',k[4]),('TOUCH',int(mode!='d')),('SLOTS',json.dumps([i for i,_,_ in LY_SLOTS])),('GR',json.dumps(LY_GR))):j=j.replace(f'@{a}@',str(b))
    j=j.replace('ref = {};',f'OW = {ow[0]}; KW = {ow[1]}; MODAL = {int(mode=="p")}; COL = {json.dumps(LY_COL)}; ref = {{}};')
    r=_sp.run(['node','-e','class DCLogic{constructor(){this.props={};this.state={}}setState(o){Object.assign(this.state,o)}}\nclass C extends DCLogic{'+j+'}\nprocess.stdout.write(JSON.stringify(new C().renderVals(),(k,v)=>typeof v==="function"?0:v))'],capture_output=True,text=True)
    assert r.returncode==0,r.stderr
    return dict(script=j,live=json.loads(r.stdout),css=SWO+LYCSS)
def ly_bar(b):return ly_fn(ly_fn(b,'Undo','undo','undoo'),'Redo','redo','redoo')
def ly_say(lg=False):
    s=say(H_('sayt'),'Undo',lg,False);return s.replace('class="r" style="',f'class="r" style="display:{H_("sayd")};').replace('<button class="lnk',f'<button onClick="{H_("undo")}" class="lnk')
def ly_wrap(b,h='100%'):return f'<div onKeyDown="{H_("esc")}" style="height:{h}">{b}</div>'
def ly_desk(path,title,**st):
    pn=f'<aside aria-label="Layers" style="width:288px;flex-shrink:0;border-left:1px solid var(--rule);background:var(--paper);box-sizing:border-box;height:836px">{ly_panel("d","Elements","Main.dc.html","ExportLayers")}</aside>'
    sh=f'<div style="position:absolute;left:96px;top:40px;width:960px;height:646px;outline:1px solid var(--rule)">{ly_art(960)}</div><div onClick="{H_("shut")}" style="position:absolute;inset:0"></div>'
    mn=f'<div role="menu" aria-label="Layer options" class="pop lm t" style="display:{H_("menu")};position:absolute;right:292px;top:{H_("mt")}px;width:212px;padding:6px 0;z-index:6">{ly_menu("d","","ExportLayers")}</div>'
    board(path,title,1440,880,ly_wrap(top(active='Layers',say=ly_say())+dockmain(pn,sh).replace(toolbar('Brush'),ly_bar(toolbar('Brush')))+mn),inter=True,**ly_js('d',**st))
THREE=['in','ti','wa']
ly_desk('Layers','G · Layers',menu=1)
ly_desk('LayersDrag','G2 · Layers, dragging one into a group',sel=['la'],drag=dict(id='la',y=116,t='in',side=1))
ly_desk('LayersSeveral','G3 · Layers, several chosen',sel=THREE)
ly_desk('SaveElement','Y1 · Save layers as an element',sel=THREE,save=1)
# tablet
_tp=f'<aside aria-label="Layers" class="lg" style="width:328px;flex-shrink:0;border-left:1px solid var(--rule);background:var(--paper);box-sizing:border-box;height:782px">{ly_panel("t","Elements","Main.dc.html","ExportLayers")}</aside>'
_tm=f'<div role="menu" aria-label="Layer options" class="pop lm t" style="display:{H_("menu")};position:absolute;right:332px;top:{H_("mt")}px;width:248px;padding:6px 0;z-index:6">{ly_menu("t","","ExportLayers")}</div>'
_ts=f'<div style="position:absolute;left:90px;top:138px;width:752px;height:506px;outline:1px solid var(--rule)">{ly_art(752)}</div><div onClick="{H_("shut")}" style="position:absolute;inset:0"></div>'
def ly_tab(path,title,**st):tboard(path,title,ly_wrap(tt(on='Layers',say=ly_say(True))+f'<div class="lg" style="display:flex;height:782px"><main style="position:relative;flex:1;background:var(--desk);overflow:hidden">{_ts}{ly_bar(tleft())}</main>{_tp}</div>'+_tm),**ly_js('t',**st))
ly_tab('TabletLayers','R3 · Tablet, layers',menu=1)
# phone: above the tools and without dimming, so the drawing stays in view
_pd=f'<main style="position:relative;height:720px;background:var(--desk);overflow:hidden"><div style="position:absolute;left:15px;top:14px;width:360px;height:242px;outline:1px solid var(--rule)">{ly_art(360)}</div></main>'
_ps=f'<div class="r" style="display:{H_("sayd")};position:absolute;left:0;right:0;top:52px;height:44px;justify-content:center;background:var(--paper);border-bottom:1px solid var(--rule);z-index:3">{ly_say(True).replace("position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)","")}</div>'
def ly_phone(path,title,**st):
    p=f'<section role="dialog" aria-label="Layers" class="lg" style="position:absolute;left:0;right:0;bottom:71px;height:448px;background:var(--paper);border-top:1px solid var(--rule)">{ly_panel("p","PhoneElements","PhoneDraw.dc.html","ExportLayers")}</section>'
    board(path,title,390,844,ly_wrap(ph.replace(g('layers','Layers',False,'PhoneLayers.dc.html'),g('layers','Layers',True,'PhoneDraw.dc.html'))+_pd+_ps+ly_bar(pbar())+p),inter=True,**ly_js('p',**st))
ly_phone('PhoneLayers','S43 · Phone, layers')
ly_phone('PhoneLayerMenu','S44 · Phone, menu of a layer',menu=1)
ly_phone('PhoneSaveElement','S45 · Phone, save as element',sel=THREE,save=1)
