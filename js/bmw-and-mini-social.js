/* BMW and MINI Social. Middle East case study */
(function () {
class Component extends DCLogic {
  constructor(...args) {
    super(...args);
    this.state = { n: 0 };
    this.defs = {};
    this.g = {};
    this.full = '';
    this.fullG = '';
    this.io = null;
    this.reduce = false;
    try { this.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  }
  componentWillUnmount() {
    try { if (this.io) this.io.disconnect(); } catch (e) {}
    Object.keys(this.g).forEach((id) => this.g[id].v.forEach((v) => { try { if (v) v.pause(); } catch (e) {} }));
  }
  _bump() { this.setState({ n: ((this.state && this.state.n) || 0) + 1 }); }
  _play(v) { try { const p = v.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  _grp(id) {
    if (!this.g[id]) {
      const d = this.defs[id] || [false, 1];
      this.g[id] = { sync: d[0], v: [], vis: false, paused: this.reduce, t: 0 };
    }
    return this.g[id];
  }
  _ref(id, i, el) {
    if (!el) return;
    const g = this._grp(id);
    g.v[i] = el;
    if (el._gid) return;
    el._gid = id;
    el._vis = false;
    el._full = false;
    el._loopSrc = el.getAttribute('src');
    try { el.muted = true; el.defaultMuted = true; el.playsInline = true; el.loop = !g.sync; } catch (e) {}
    if (g.paused) { try { el.pause(); } catch (e) {} }
    el.addEventListener('ended', () => {
      if (el._full) { this._back(); return; }
      if (g.sync && i === 0) this._apply(id);
    });
    if (typeof IntersectionObserver === 'undefined') { g.vis = true; this._apply(id); return; }
    if (!this.io) {
      this.io = new IntersectionObserver((entries) => {
        const hit = {};
        entries.forEach((en) => { en.target._vis = en.isIntersecting; hit[en.target._gid] = 1; });
        Object.keys(hit).forEach((gid) => {
          const grp = this.g[gid];
          const vis = grp.v.some((v) => v && v._vis);
          if (vis !== grp.vis) { grp.vis = vis; this._apply(gid); }
        });
      }, { rootMargin: '600px 0px' });
    }
    try { this.io.observe(el); } catch (e) { g.vis = true; this._apply(id); }
  }
  _live(id) {
    const g = this.g[id];
    return !!g && g.vis && !g.paused && this.fullG !== id;
  }
  _apply(id) {
    const g = this.g[id];
    if (!g || this.fullG === id) return;
    g.t += 1;
    const t = g.t;
    const vs = g.v.filter(Boolean);
    if (!this._live(id)) { vs.forEach((v) => { try { v.pause(); } catch (e) {} }); return; }
    if (!g.sync) { vs.forEach((v) => this._play(v)); return; }
    const warm = vs.every((v) => v.readyState >= 3);
    vs.forEach((v) => { try { v.currentTime = 0; } catch (e) {} });
    if (warm) { vs.forEach((v) => this._play(v)); return; }
    vs.forEach((v) => { try { v.pause(); v.preload = 'auto'; } catch (e) {} });
    const t0 = Date.now();
    const go = () => {
      if (g.t !== t || !this._live(id)) return;
      if (vs.every((v) => v.readyState >= 3) || Date.now() - t0 > 2500) {
        vs.forEach((v) => { try { v.currentTime = 0; } catch (e) {} this._play(v); });
        return;
      }
      setTimeout(go, 100);
    };
    go();
  }
  _loopMode(v, g) {
    try {
      if (v._full) { v._full = false; v.src = v._loopSrc; }
      v.controls = false; v.muted = true; v.defaultMuted = true; v.loop = !g.sync;
    } catch (e) {}
  }
  _pick(id, i, code, src) {
    if (this.full === code) { this._back(); return; }
    if (this.fullG && this.fullG !== id) this._back(true);
    const g = this._grp(id);
    g.t += 1;
    g.v.forEach((v, k) => {
      if (!v || k === i) return;
      this._loopMode(v, g);
      try { v.pause(); v.currentTime = 0; } catch (e) {}
    });
    const v = g.v[i];
    if (!v) return;
    try {
      v._full = true; v.src = src; v.loop = false; v.muted = false; v.defaultMuted = false; v.controls = true; v.preload = 'auto';
    } catch (e) {}
    this._play(v);
    this.full = code;
    this.fullG = id;
    this._bump();
  }
  _back(quiet) {
    const id = this.fullG;
    if (!id) return;
    const g = this.g[id];
    this.full = '';
    this.fullG = '';
    if (g) { g.v.forEach((v) => { if (v) this._loopMode(v, g); }); this._apply(id); }
    if (!quiet) this._bump();
  }
  _phone(el) {
    if (!el || el._ph || this.reduce) return;
    const st = el._ph = { pos: el.scrollTop, hold: Date.now() + 1500, vis: true, over: false, t: 0, io: null };
    const rest = (ms) => { st.hold = Date.now() + ms; st.pos = el.scrollTop; };
    el.addEventListener('pointerenter', () => { st.over = true; });
    el.addEventListener('pointerleave', () => { st.over = false; rest(1200); });
    el.addEventListener('focusin', () => { st.over = true; });
    el.addEventListener('focusout', () => { st.over = false; rest(1200); });
    el.addEventListener('wheel', () => rest(5000), { passive: true });
    el.addEventListener('touchstart', () => rest(5000), { passive: true });
    if (typeof IntersectionObserver !== 'undefined') {
      try { st.io = new IntersectionObserver((en) => { st.vis = en.some((x) => x.isIntersecting); }); st.io.observe(el); } catch (e) {}
    }
    st.t = setInterval(() => {
      if (!el.isConnected) { clearInterval(st.t); try { if (st.io) st.io.disconnect(); } catch (e) {} return; }
      if (!st.vis || st.over || Date.now() < st.hold) return;
      const max = el.scrollHeight - el.clientHeight;
      if (max <= 0) return;
      if (st.pos >= max - 1) {
        st.hold = Date.now() + 2500; st.pos = 0;
        try { el.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { el.scrollTop = 0; }
        return;
      }
      st.pos = Math.min(max, st.pos + 0.5);
      el.scrollTop = st.pos;
    }, 30);
  }
  renderVals() {
    const vals = {};
    vals.ref_ph0 = (el) => this._phone(el);
    vals.ref_ph1 = (el) => this._phone(el);
    vals.ref_rail = (el) => { if (el) this._rail = el; };
    vals.railPrev = () => { const r = this._rail; if (r) { try { r.scrollBy({ left: -Math.max(240, r.clientWidth * 0.8), behavior: this.reduce ? 'auto' : 'smooth' }); } catch (err) { r.scrollLeft -= r.clientWidth * 0.8; } } };
    vals.railNext = () => { const r = this._rail; if (r) { try { r.scrollBy({ left: Math.max(240, r.clientWidth * 0.8), behavior: this.reduce ? 'auto' : 'smooth' }); } catch (err) { r.scrollLeft += r.clientWidth * 0.8; } } };
    return vals;
  }
}
;PXDC.mount(Component);
})();
