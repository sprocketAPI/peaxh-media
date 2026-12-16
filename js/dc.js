/* Peaxh Fantastic page runtime.
   Each page on the site was designed on a canvas whose pages carry a small logic class
   (class Component extends DCLogic) and a template with {{holes}}. The page markup is
   saved with its first render already filled in; this file wires it back up: it keeps
   the holes in step with renderVals(), attaches clicks and refs, and re-renders on
   setState the way the canvas did (React class semantics: batched state, callback refs,
   componentDidMount / componentDidUpdate). */
(function () {
  'use strict';
  if (window.PXDC) return;

  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var WHOLE = /^\{\{\s*([^}]*?)\s*\}\}$/;
  var RAW_ATTR = /^(aria|data)-/;

  function report(err) {
    try { console.error('[peaxh]', err); } catch (e) {}
  }

  function lookup(vals, path) {
    path = String(path).trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (path === 'undefined') return undefined;
    if (/^-?\d+(?:\.\d+)?$/.test(path)) return Number(path);
    var q = /^(['"])(.*)\1$/.exec(path);
    if (q) return q[2];
    var parts = path.split('.'), v = vals;
    for (var i = 0; i < parts.length; i++) {
      if (v == null) return undefined;
      v = v[parts[i]];
    }
    return v;
  }

  function attrValue(b, vals) {
    if (b.whole !== null) {
      var v = lookup(vals, b.whole);
      if (typeof v === 'function') return undefined;
      if (v == null) return null;
      if (v === true) return RAW_ATTR.test(b.name) ? 'true' : '';
      if (v === false) return RAW_ATTR.test(b.name) ? 'false' : null;
      return String(v);
    }
    return b.tpl.replace(HOLE, function (_, p) {
      var x = lookup(vals, p);
      return x == null || typeof x === 'function' ? '' : String(x);
    });
  }

  function collect(root) {
    var out = [];
    var els = [root].concat([].slice.call(root.querySelectorAll('[data-dc]')));
    for (var i = 0; i < els.length; i++) {
      var el = els[i], raw = el.getAttribute('data-dc'), spec;
      if (!raw) continue;
      try { spec = JSON.parse(raw); } catch (e) { report(e); continue; }
      el.removeAttribute('data-dc');
      for (var j = 0; j < spec.length; j++) {
        var s = spec[j], b = { el: el, kind: s[0], fn: undefined };
        if (s[0] === 'a') {
          b.name = s[1];
          b.tpl = s[2];
          var w = WHOLE.exec(s[2]);
          b.whole = w ? w[1] : null;
          b.last = el.hasAttribute(b.name) ? el.getAttribute(b.name) : null;
        } else if (s[0] === 'e') {
          b.type = s[1];
          b.path = s[2];
          (function (bb) {
            bb.el.addEventListener(bb.type, function (ev) {
              var fn = bb.fn;
              if (typeof fn === 'function') {
                try { return fn(ev); } catch (e) { report(e); }
              }
            });
          })(b);
        } else if (s[0] === 'i') {
          b.path = s[1];
          b.on = !el.hasAttribute('hidden');
        } else {
          b.path = s[1];
        }
        out.push(b);
      }
    }
    return out;
  }

  function commit(px) {
    var vals;
    try { vals = px.c.renderVals() || {}; } catch (e) { report(e); return; }
    var bs = px.b, i, b, v;
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      if (b.kind === 'a') {
        v = attrValue(b, vals);
        if (v === undefined || v === b.last) continue;
        b.last = v;
        if (v === null) b.el.removeAttribute(b.name);
        else b.el.setAttribute(b.name, v);
      } else if (b.kind === 'i') {
        v = !!lookup(vals, b.path);
        if (v === b.on) continue;
        b.on = v;
        if (v) b.el.removeAttribute('hidden');
        else b.el.setAttribute('hidden', '');
      } else if (b.kind === 'e') {
        b.fn = lookup(vals, b.path);
      }
    }
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      if (b.kind !== 'r') continue;
      v = lookup(vals, b.path);
      if (v === b.fn) continue;
      var old = b.fn;
      b.fn = v;
      try {
        if (typeof old === 'function') old(null);
        else if (old && typeof old === 'object' && 'current' in old) old.current = null;
      } catch (e) { report(e); }
      try {
        if (typeof v === 'function') v(b.el);
        else if (v && typeof v === 'object' && 'current' in v) v.current = b.el;
      } catch (e) { report(e); }
    }
  }

  function flush(px) {
    px.sched = false;
    var c = px.c, prev = c.state, next = Object.assign({}, prev), q = px.q, i;
    px.q = [];
    for (i = 0; i < q.length; i++) {
      var part = q[i];
      try { if (typeof part === 'function') part = part.call(c, next, c.props); } catch (e) { report(e); part = null; }
      if (part) Object.assign(next, part);
    }
    var cbs = px.cbs, force = px.force;
    px.cbs = [];
    px.force = false;
    if (q.length || force) {
      var go = true;
      if (!force && typeof c.shouldComponentUpdate === 'function') {
        try { go = c.shouldComponentUpdate(c.props, next) !== false; } catch (e) { report(e); }
      }
      c.state = next;
      if (go) {
        commit(px);
        if (typeof c.componentDidUpdate === 'function') {
          try { c.componentDidUpdate(c.props, prev); } catch (e) { report(e); }
        }
      }
    }
    for (i = 0; i < cbs.length; i++) {
      try { cbs[i].call(c); } catch (e) { report(e); }
    }
  }

  function schedule(px) {
    if (px.sched) return;
    px.sched = true;
    var run = function () { flush(px); };
    if (typeof queueMicrotask === 'function') queueMicrotask(run);
    else Promise.resolve().then(run);
  }

  class DCLogic {
    constructor(props) {
      this.props = props || {};
      this.state = {};
      Object.defineProperty(this, '__px', { value: null, writable: true, enumerable: false });
    }
    setState(part, cb) {
      var px = this.__px;
      if (!px) {
        try { if (typeof part === 'function') part = part.call(this, this.state, this.props); } catch (e) { report(e); part = null; }
        if (part) this.state = Object.assign({}, this.state, part);
        if (typeof cb === 'function') cb.call(this);
        return;
      }
      px.q.push(part);
      if (typeof cb === 'function') px.cbs.push(cb);
      schedule(px);
    }
    forceUpdate(cb) {
      var px = this.__px;
      if (!px) return;
      px.force = true;
      if (typeof cb === 'function') px.cbs.push(cb);
      schedule(px);
    }
  }

  function loadFragments(root) {
    var els = [].slice.call(root.querySelectorAll('[data-px-frag]'));
    if (!els.length) return Promise.resolve();
    return Promise.all(els.map(function (el) {
      var url = el.getAttribute('data-px-frag');
      el.removeAttribute('data-px-frag');
      return fetch(url, { mode: 'cors', credentials: 'omit' })
        .then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + url); return r.text(); })
        .then(function (html) { el.innerHTML = html; })
        .catch(report);
    }));
  }

  function mount(Component) {
    var start = function () {
      var root = document.querySelector('[data-dc-root]');
      if (!root) { report('no page root'); return; }
      loadFragments(root).then(function () {
        var px = { c: null, b: collect(root), q: [], cbs: [], sched: false, force: false };
        var c;
        try { c = new Component({}); } catch (e) { report(e); return; }
        px.c = c;
        c.__px = px;
        commit(px);
        if (typeof c.componentDidMount === 'function') {
          try { c.componentDidMount(); } catch (e) { report(e); }
        }
        window.PXDC.page = c;
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }

  window.DCLogic = DCLogic;
  window.PXDC = { mount: mount, page: null };
})();
