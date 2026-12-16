/* Projects. Peaxh Fantastic */
(function () {
class Component extends DCLogic {
  constructor(...args) {
    super(...args);
    this.v = [];
    this.io = null;
    this.reduce = false;
    try { this.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
  }
  componentWillUnmount() {
    try { if (this.io) this.io.disconnect(); } catch (e) {}
    this.v.forEach((v) => { try { if (v) v.pause(); } catch (e) {} });
  }
  _play(v) { try { const p = v.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
  _ref(i, el) {
    if (!el || el._cut) return;
    el._cut = true;
    this.v[i] = el;
    try { el.muted = true; el.defaultMuted = true; el.playsInline = true; el.loop = true; } catch (e) {}
    if (this.reduce) { try { el.pause(); } catch (e) {} return; }
    if (typeof IntersectionObserver === 'undefined') { this._play(el); return; }
    if (!this.io) {
      this.io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) this._play(en.target);
          else { try { en.target.pause(); } catch (e) {} }
        });
      }, { rootMargin: '400px 0px' });
    }
    try { this.io.observe(el); } catch (e) { this._play(el); }
  }
  renderVals() {
    const vals = {};
    for (let i = 0; i < 10; i++) vals['ref_cut' + i] = (el) => this._ref(i, el);
    return vals;
  }
}
;PXDC.mount(Component);
})();
