/* One nation... One pulse. ADNOC case study */
(function () {
class Component extends DCLogic {
  constructor(...args) {
    super(...args);
    this.state = { paused: false };
    this.vids = new Set();
  }
  componentDidMount() {
    let reduce = false;
    try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}
    if (reduce) {
      this.vids.forEach((v) => { try { v.pause(); } catch (e) {} });
      this.setState({ paused: true });
    }
  }
  renderVals() {
    const paused = !!(this.state && this.state.paused);
    return {
      vidRef: (el) => {
        if (!el) return;
        this.vids.add(el);
        try {
          el.muted = true;
          el.defaultMuted = true;
          el.loop = true;
          el.playsInline = true;
          if (this.state && this.state.paused) {
            el.pause();
          } else {
            const p = el.play();
            if (p && p.catch) p.catch(() => {});
          }
        } catch (e) {}
      },
      toggleLoops: () => {
        const next = !(this.state && this.state.paused);
        this.vids.forEach((v) => {
          try {
            if (next) { v.pause(); } else { const p = v.play(); if (p && p.catch) p.catch(() => {}); }
          } catch (e) {}
        });
        this.setState({ paused: next });
      },
      loopsLabel: paused ? 'Play loops' : 'Pause loops'
    };
  }
}
;PXDC.mount(Component);
})();
