/* Peaxh Fantastic */
(function () {
class Component extends DCLogic {
  constructor(...args) {
    super(...args);
    this.dur = [8.0, 5.48, 9.52, 4.92, 10.52, 6.68, 9.36, 5.68, 6.24, 6.4, 4.0];
    const n = this.dur.length;
    this.cur = 0; this.prevIdx = -1; this.flip = false; this.held = false; this.vis = true;
    this.state = { i: 0, prev: -1, flip: false, held: false, vis: true };
    this.v = {};
    this.t = null; this.t0 = 0; this.left = this.dur[0] * 1000;
    this.io = null; this.reel = null;
    this.reduce = false;
    try { this.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
    this.refFns = this.dur.map((_, k) => (el) => this._ref(k, el));
    this.goFns = this.dur.map((_, k) => () => this.go(k));
    this.prevFn = () => this.go((this.cur - 1 + n) % n);
    this.nextFn = () => this.go((this.cur + 1) % n);
    this.reelRef = (el) => this._observe(el);
    this.toggleFn = () => this.toggle();
  }
  componentDidMount() { this._start(); }
  componentWillUnmount() {
    if (this.t) clearTimeout(this.t);
    this.t = null;
    try { if (this.io) this.io.disconnect(); } catch (e) {}
    Object.keys(this.v).forEach((k) => { try { this.v[k].pause(); } catch (e) {} });
  }
  _running() { return !this.reduce && !this.held && this.vis; }
  _sync() { this.setState({ i: this.cur, prev: this.prevIdx, flip: this.flip, held: this.held, vis: this.vis }); }
  _start() {
    if (this.t) clearTimeout(this.t);
    this.t = null;
    const i = this.cur, n = this.dur.length;
    Object.keys(this.v).forEach((k) => { if (+k !== i) { try { this.v[k].pause(); } catch (e) {} } });
    const v = this.v[i];
    if (v) { try { v.currentTime = 0; } catch (e) {} }
    const nx = this.v[(i + 1) % n];
    if (nx) { try { nx.preload = 'auto'; } catch (e) {} }
    this.left = this.dur[i] * 1000;
    this._resume();
  }
  _resume() {
    const v = this.v[this.cur];
    if (!this._running()) {
      if (this.t) { clearTimeout(this.t); this.t = null; this.left -= Date.now() - this.t0; }
      if (v) { try { v.pause(); } catch (e) {} }
      return;
    }
    if (!this.t) {
      this.t0 = Date.now();
      this.t = setTimeout(() => { this.t = null; this.go((this.cur + 1) % this.dur.length); }, Math.max(0, this.left));
    }
    if (v) { try { const p = v.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  }
  go(n) {
    if (n !== this.cur) this.prevIdx = this.cur;
    this.cur = n;
    this.flip = !this.flip;
    this._sync();
    this._start();
  }
  toggle() {
    this.held = !this.held;
    this._sync();
    this._resume();
  }
  _ref(k, el) {
    if (!el || this.v[k] === el) return;
    this.v[k] = el;
    try { el.muted = true; el.defaultMuted = true; el.playsInline = true; } catch (e) {}
    if (k === this.cur && this._running()) { try { const p = el.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  }
  _observe(el) {
    if (!el || this.reel === el) return;
    this.reel = el;
    try { if (this.io) this.io.disconnect(); } catch (e) {}
    if (typeof IntersectionObserver === 'undefined') return;
    try {
      this.io = new IntersectionObserver((ents) => {
        const on = ents.some((en) => en.isIntersecting);
        if (on === this.vis) return;
        this.vis = on;
        this._sync();
        this._resume();
      }, { rootMargin: '200px' });
      this.io.observe(el);
    } catch (e) {}
  }
  renderVals() {
    const s = this.state, i = s.i, run = !this.reduce && !s.held && s.vis;
    const vals = {
      reelRef: this.reelRef,
      prev: this.prevFn,
      next: this.nextFn,
      toggle: this.toggleFn,
      showToggle: !this.reduce,
      running: !s.held,
      stopped: !!s.held,
      toggleLabel: s.held ? 'Play the reel' : 'Pause the reel',
    };
    for (let k = 0; k < this.dur.length; k++) {
      const on = k === i;
      vals['sc' + k] = on ? 'is-on' : (k === s.prev ? 'is-prev' : '');
      vals['cc' + k] = on ? 'is-on' : '';
      vals['c' + k] = on ? 'true' : 'false';
      vals['fc' + k] = this.reduce ? (on ? 'is-full' : '') : (on ? (s.flip ? 'is-runA' : 'is-runB') + (run ? '' : ' is-hold') : (k < i ? 'is-past' : ''));
      vals['go' + k] = this.goFns[k];
      vals['ref' + k] = this.refFns[k];
    }
    return vals;
  }
}
;PXDC.mount(Component);
})();
