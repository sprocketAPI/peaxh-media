/* The New Game Plan. Visa case study */
(function () {
class Component extends DCLogic {
  constructor(...args) {
    super(...args);
    this.state = { n: 0 };
    this.defs = { hero: [false, 1], rb: [true, 3], up: [true, 2], pc: [false, 1], ww: [false, 2], tri: [false, 3] };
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
  renderVals() {
    const vals = {
      vidRef: (el) => this._ref('hero', 0, el)
    };
    vals.ref_rb0 = (el) => this._ref('rb', 0, el);
    vals.onRB_ENG = this.full === 'RB_ENG' ? '1' : '0';
    vals.pickRB_ENG = () => this._pick('rb', 0, 'RB_ENG', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-eng-42cd97f6.mp4');
    vals.onRB_SAU = this.full === 'RB_SAU' ? '1' : '0';
    vals.pickRB_SAU = () => this._pick('rb', 0, 'RB_SAU', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-gcc-sau-29bd0fec.mp4');
    vals.onRB_EGY = this.full === 'RB_EGY' ? '1' : '0';
    vals.pickRB_EGY = () => this._pick('rb', 0, 'RB_EGY', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-gcc-egy-a9bfe39e.mp4');
    vals.ref_rb1 = (el) => this._ref('rb', 1, el);
    vals.onRB_NIG = this.full === 'RB_NIG' ? '1' : '0';
    vals.pickRB_NIG = () => this._pick('rb', 1, 'RB_NIG', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-nig-aaf35362.mp4');
    vals.onRB_SA = this.full === 'RB_SA' ? '1' : '0';
    vals.pickRB_SA = () => this._pick('rb', 1, 'RB_SA', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-sa-027d0cf6.mp4');
    vals.onRB_FR = this.full === 'RB_FR' ? '1' : '0';
    vals.pickRB_FR = () => this._pick('rb', 1, 'RB_FR', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-fr-6a599d56.mp4');
    vals.ref_rb2 = (el) => this._ref('rb', 2, el);
    vals.onRB_KZK = this.full === 'RB_KZK' ? '1' : '0';
    vals.pickRB_KZK = () => this._pick('rb', 2, 'RB_KZK', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-kzk-90c46f92.mp4');
    vals.onRB_RUS = this.full === 'RB_RUS' ? '1' : '0';
    vals.pickRB_RUS = () => this._pick('rb', 2, 'RB_RUS', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-rus-0222781f.mp4');
    vals.ref_up0 = (el) => this._ref('up', 0, el);
    vals.onUP_EN = this.full === 'UP_EN' ? '1' : '0';
    vals.pickUP_EN = () => this._pick('up', 0, 'UP_EN', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-up-en-64f21d77.mp4');
    vals.onUP_SAU = this.full === 'UP_SAU' ? '1' : '0';
    vals.pickUP_SAU = () => this._pick('up', 0, 'UP_SAU', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-up-sau-b26f64b3.mp4');
    vals.ref_up1 = (el) => this._ref('up', 1, el);
    vals.onUP_KZK = this.full === 'UP_KZK' ? '1' : '0';
    vals.pickUP_KZK = () => this._pick('up', 1, 'UP_KZK', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-up-kzk-f9c346a3.mp4');
    vals.onUP_RUS = this.full === 'UP_RUS' ? '1' : '0';
    vals.pickUP_RUS = () => this._pick('up', 1, 'UP_RUS', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-up-rus-bc5a38fd.mp4');
    vals.ref_pc0 = (el) => this._ref('pc', 0, el);
    vals.onPC_EN = this.full === 'PC_EN' ? '1' : '0';
    vals.pickPC_EN = () => this._pick('pc', 0, 'PC_EN', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-pc-en-930b4622.mp4');
    vals.onPC_SAU = this.full === 'PC_SAU' ? '1' : '0';
    vals.pickPC_SAU = () => this._pick('pc', 0, 'PC_SAU', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-pc-sau-767cad49.mp4');
    vals.ref_ww0 = (el) => this._ref('ww', 0, el);
    vals.onWW_EN = this.full === 'WW_EN' ? '1' : '0';
    vals.pickWW_EN = () => this._pick('ww', 0, 'WW_EN', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-ww-en-a1c1ff91.mp4');
    vals.onWW_SA = this.full === 'WW_SA' ? '1' : '0';
    vals.pickWW_SA = () => this._pick('ww', 0, 'WW_SA', 'https://sprocketapi.github.io/peaxh-media/media/visa-full-ww-sa-e3b93780.mp4');
    vals.ref_ww1 = (el) => this._ref('ww', 1, el);
    vals.ref_tri0 = (el) => this._ref('tri', 0, el);
    vals.ref_tri1 = (el) => this._ref('tri', 1, el);
    vals.ref_tri2 = (el) => this._ref('tri', 2, el);
    return vals;
  }
}
;PXDC.mount(Component);
})();
