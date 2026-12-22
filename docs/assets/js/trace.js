/* Step viewer.
 *
 * Shows a published Python function next to the state of its variables after each marked line.
 * The data (window.TRACES) is produced by assets/tools/gen_traces.py, which really executes the
 * code under sys.settrace, so every card is a recorded program state and not a hand-made picture.
 *
 * Layout idea: the Aquascope interpreter embedded in the Brown edition of the Rust book (code with
 * step markers above one dashed state card per step). This implementation is written for this site. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', R = 17;

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function H(tag, cls, html, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  /* ------------------------------------------------------------------ values */
  function nat(j) {
    switch (j.t) {
      case 'none': return null;
      case 'bool': case 'num': case 'str': return j.v;
      case 'inf': return Infinity;
      case 'ninf': return -Infinity;
      case 'list': case 'tuple': case 'set': return j.v.map(nat);
      case 'dict': var o = {}; j.k.forEach(function (k, x) { o[k] = nat(j.v[x]); }); return o;
      case 'node': return nat(j.v);
    }
    return null;
  }
  function fmt(j, plain) {
    switch (j.t) {
      case 'none': return 'None';
      case 'bool': return j.v ? 'True' : 'False';
      case 'num': return String(j.v);
      case 'inf': return '∞';
      case 'ninf': return '−∞';
      case 'str': return plain ? j.v : "'" + j.v + "'";
      case 'node': return 'Node(' + fmt(j.v, plain) + ')';
      case 'list': return '[' + j.v.map(function (x) { return fmt(x, plain); }).join(', ') + ']';
      case 'tuple': return '(' + j.v.map(function (x) { return fmt(x, plain); }).join(', ') + (j.v.length === 1 ? ',)' : ')');
      case 'set': return j.v.length ? '{' + j.v.map(function (x) { return fmt(x, plain); }).join(', ') + '}' : 'set()';
      case 'dict': return '{' + j.k.map(function (k, x) { return k + ': ' + fmt(j.v[x], plain); }).join(', ') + '}';
    }
    return '';
  }
  var fin = function (x) { return x === Infinity ? '∞' : x === -Infinity ? '−∞' : x; };

  /* ------------------------------------------------------------------ graph helpers */
  function edgeIdx(G, u, v, w) {
    for (var k = 0; k < G.edges.length; k++) {
      var e = G.edges[k];
      if (w !== undefined && e.w !== w) continue;
      if ((e.u === u && e.v === v) || (!e.dir && e.u === v && e.v === u)) return k;
    }
    return -1;
  }
  function setEdge(map, k, cls) { if (k >= 0) map[k] = cls; }

  /* ------------------------------------------------------------------ painters
   * Each painter turns the recorded variables of step i into node and edge classes.
   *   n: node classes, e: edge classes, nl: small labels under nodes, nt: replacement node text,
   *   el: replacement edge labels. */
  var PAINT = {
    bfs: function (c) {
      var dist = c.V('dist') || {}, par = c.V('par') || {}, q = c.V('q') || [], u = c.V('u'), n = {}, e = {}, nl = {};
      for (var v in dist) if (dist[v] !== null) { n[v] = q.indexOf(v) >= 0 ? 'q' : 'fix'; nl[v] = dist[v]; }
      if (c.m >= 1 && u != null) n[u] = 'cur';
      for (var x in par) if (par[x] !== null) setEdge(e, edgeIdx(c.G, par[x], x), 'pick');
      return { n: n, e: e, nl: nl };
    },
    dfs: function (c) {
      var seen = c.V('seen') || [], st = c.V('st') || [], u = c.V('u'), order = c.V('order') || [], n = {}, nl = {};
      st.forEach(function (v) { if (seen.indexOf(v) < 0) n[v] = 'q'; });
      seen.forEach(function (v) { n[v] = 'fix'; nl[v] = order.indexOf(v) + 1; });
      if (u != null) n[u] = 'cur';
      return { n: n, e: {}, nl: nl };
    },
    dijkstra: function (c) {
      var fixed = {}, n = {}, e = {}, nl = {}, k;
      for (k = 0; k <= c.i; k++) {
        var s = c.T.steps[k];
        if (s.m === 1) {
          var d = c.at(k, 'dist'), uu = c.at(k, 'u'), du = c.at(k, 'du');
          if (d && uu in d && d[uu] === du) fixed[uu] = 1;
        }
      }
      var dist = c.V('dist') || {}, par = c.V('par') || {}, pq = c.V('pq') || [], u = c.V('u');
      pq.forEach(function (ent) { if (!fixed[ent[2]]) n[ent[2]] = 'q'; });
      for (var v in fixed) n[v] = 'fix';
      if (c.m >= 1 && u != null && fixed[u]) n[u] = 'cur';
      for (var x in dist) nl[x] = fin(dist[x]);
      for (var y in par) if (par[y] !== null) setEdge(e, edgeIdx(c.G, par[y], y), 'pick');
      if (c.i === c.T.steps.length - 1 && dist.G !== undefined) {
        var p = 'G';
        while (par[p] != null) { setEdge(e, edgeIdx(c.G, par[p], p), 'path'); p = par[p]; }
      }
      return { n: n, e: e, nl: nl };
    },
    prim: function (c) {
      var seen = c.V('seen') || [], tree = c.V('tree') || [], pq = c.V('pq') || [], u = c.V('u'), n = {}, e = {};
      pq.forEach(function (ent) { if (ent[3] !== null && seen.indexOf(ent[2]) < 0) setEdge(e, edgeIdx(c.G, ent[3], ent[2], ent[0]), 'cand'); });
      seen.forEach(function (v) { n[v] = 'fix'; });
      tree.forEach(function (t) { setEdge(e, edgeIdx(c.G, t[0], t[1], t[2]), 'pick'); });
      if (u != null && c.m >= 1) n[u] = 'cur';
      return { n: n, e: e, nl: {} };
    },
    kruskal: function (c) {
      var tree = c.V('tree') || [], p = c.V('dsu.p') || {}, n = {}, e = {}, k, inTree = {};
      var root = function (x) { var g = 0; while (p[x] !== x && g++ < 50) x = p[x]; return x; };
      var size = {};
      for (var v in p) { var r = root(v); size[r] = (size[r] || 0) + 1; }
      for (var x in p) if (size[root(x)] > 1) n[x] = 'seen';
      tree.forEach(function (t) { var id = edgeIdx(c.G, t[0], t[1], t[2]); inTree[id] = 1; setEdge(e, id, 'pick'); });
      for (k = 0; k <= c.i; k++) {
        if (c.T.steps[k].m !== 0) continue;
        var id2 = edgeIdx(c.G, c.at(k, 'u'), c.at(k, 'v'), c.at(k, 'w'));
        if (inTree[id2]) continue;
        setEdge(e, id2, k === c.i ? 'cand' : 'rej');
      }
      return { n: n, e: e, nl: {} };
    },
    bf: function (c) {
      var dist = c.V('dist') || {}, par = c.V('par') || {}, n = {}, e = {}, nl = {};
      for (var v in dist) nl[v] = fin(dist[v]);
      for (var x in par) if (par[x] !== null) setEdge(e, edgeIdx(c.G, par[x], x), 'path');
      if (c.m === 1) { setEdge(e, edgeIdx(c.G, c.V('u'), c.V('v'), c.V('w')), 'pick'); n[c.V('v')] = 'cur'; }
      return { n: n, e: e, nl: nl };
    },
    fw: function (c) {
      var n = {}, k = c.V('k'), i = c.V('i'), j = c.V('j');
      if (k != null) n[k] = 'cur';
      if (c.m === 1) { if (i != null) n[i] = n[i] || 'seen'; if (j != null) n[j] = n[j] || 'seen'; }
      return { n: n, e: {}, nl: {} };
    },
    hier: function (c) {
      var stack = c.V('stack') || [], path = c.V('path') || [], adj = c.V('adj') || {}, n = {}, e = {}, used = {}, byPair = {};
      c.G.edges.forEach(function (ed, k) { var key = [ed.u, ed.v].sort().join(''); (byPair[key] = byPair[key] || []).push(k); });
      for (var key in byPair) {
        var a = key[0], b = key[1], remain = (adj[a] || []).filter(function (x) { return x === b; }).length;
        byPair[key].slice(0, byPair[key].length - remain).forEach(function (k) { used[k] = 1; e[k] = 'pick'; });
      }
      for (var t = 0; t + 1 < path.length; t++) {
        var kk = [path[t], path[t + 1]].sort().join(''), cand = (byPair[kk] || []).filter(function (x) { return used[x] === 1; })[0];
        if (cand !== undefined) { used[cand] = 2; e[cand] = 'path'; }
      }
      stack.forEach(function (v) { n[v] = 'q'; });
      path.forEach(function (v) { n[v] = 'fix'; });
      if (stack.length) n[stack[stack.length - 1]] = 'cur';
      return { n: n, e: e, nl: {} };
    },
    fleury: function (c) {
      var used = c.V('used') || [], free = c.V('free') || [], pick = c.V('pick'), u = c.V('u'), perm = c.T.perm, n = {}, e = {};
      if (c.m === 0) free.forEach(function (k) { e[perm[k]] = 'cand'; });
      used.forEach(function (f, k) { if (f) e[perm[k]] = 'path'; });
      if (c.m >= 1 && pick != null) e[perm[pick]] = 'pick';
      if (u != null) n[u] = 'cur';
      return { n: n, e: e, nl: {} };
    },
    flow: function (c) {
      var res = c.V('res') || {}, par = c.V('par') || {}, n = {}, e = {}, el = {}, G = c.G;
      G.edges.forEach(function (ed, k) {
        var r = res[ed.u] && res[ed.u][ed.v];
        el[k] = ((r === undefined ? ed.w : ed.w - r)) + '/' + ed.w;
      });
      n.s = 'src'; n.t = 'src';
      if (par.t !== undefined && par.t !== null || 't' in par) {
        var v = 't';
        while (par[v] != null) {
          var u = par[v], fw = edgeIdx(G, u, v);
          if (fw >= 0) e[fw] = 'path'; else { var bw = edgeIdx(G, v, u); if (bw >= 0) e[bw] = 'cand'; }
          if (!n[v] || n[v] === 'src') n[v] = n[v] || 'cur';
          v = u;
        }
      } else if (c.m === 0) {
        Object.keys(par).forEach(function (v) { n[v] = 'fix'; });
        G.edges.forEach(function (ed, k) { if (par[ed.u] !== undefined && par[ed.v] === undefined) e[k] = 'pick'; });
      }
      return { n: n, e: e, nl: {}, el: el };
    },
    heap: function (c) {
      var a = c.V('a') || [], i = c.V('i'), l = c.V('l'), r = c.V('r'), big = c.V('big'), N = c.V('n'), n = {}, nt = {};
      for (var k = 1; k <= 6; k++) {
        if (k > N) { n[k] = 'gone'; nt[k] = a[k] != null ? a[k] : ''; } else nt[k] = a[k];
      }
      if (c.m >= 0) { if (l != null && l <= N) n[l] = 'q'; if (r != null && r <= N) n[r] = 'q'; }
      if (c.m >= 1 && big != null) n[big] = 'fix';
      if (i != null && i <= N) n[i] = 'cur';
      return { n: n, e: {}, nl: {}, nt: nt };
    },
    trav: function (c) {
      var list = c.V('order') || c.V('res') || [], cur = c.V('r') != null ? c.V('r') : c.V('x'), n = {}, nl = {};
      list.forEach(function (v, k) { n[v] = 'fix'; nl[v] = k + 1; });
      if (cur != null) n[cur] = 'cur';
      return { n: n, e: {}, nl: nl };
    }
  };

  /* ------------------------------------------------------------------ viewer */
  function Viewer(root, ids) {
    this.root = root; this.ids = ids; this.i = 0; this.timer = null;
    root.classList.add('trace');
    var cap = root.querySelector('figcaption');
    this.cap = cap;
    this.body = H('div', 'trace-box');
    root.insertBefore(this.body, cap);
    if (ids.length > 1) {
      this.tabs = H('div', 'trace-tabs', null, this.body);
      var self = this;
      ids.forEach(function (id) {
        var b = H('button', null, esc(window.TRACES[id].title), self.tabs);
        b.type = 'button'; b.dataset.id = id;
        b.addEventListener('click', function () { self.load(id); });
      });
    }
    this.main = H('div', 'trace-main', null, this.body);
    this.load(ids[0]);
  }

  Viewer.prototype.load = function (id) {
    this.stop();
    this.id = id; this.T = window.TRACES[id]; this.G = window.GRAPHS[this.T.graph]; this.i = 0;
    if (this.tabs) [].forEach.call(this.tabs.children, function (b) { b.classList.toggle('on', b.dataset.id === id); });
    this.main.innerHTML = '';
    this.buildCode(); this.buildControls(); this.buildView(); this.buildSteps();
    this.go(0);
  };

  Viewer.prototype.buildCode = function () {
    var T = this.T, markOf = {}, self = this;
    T.marks.forEach(function (m, k) { markOf[m.line] = { mark: m.mark, k: k }; });
    this.badges = {};
    var box = H('div', 'trace-code', null, this.main), pre = H('pre', null, null, box), code = H('code', 'language-python hljs', null, pre);
    this.lines = [];
    T.code.split('\n').forEach(function (src, off) {
      var ln = H('span', 'tl', (window.hljs ? window.hljs.highlight('python', src, true).value : esc(src)) || ' ', code);
      self.lines.push(ln);
      var mk = markOf[off + 1];
      if (mk) {
        var b = H('span', 'step-marker', 'L' + (mk.mark + 1), ln);
        b.title = 'Show the state after this line';
        b.addEventListener('click', function () {
          var j = self.T.steps.findIndex(function (s, x) { return s.m === mk.mark && x >= self.i; });
          if (j < 0) j = self.T.steps.findIndex(function (s) { return s.m === mk.mark; });
          if (j >= 0) self.go(j);
        });
        self.badges[mk.mark] = { badge: b, line: ln };
      }
    });
    if (window.addButtons) window.addButtons(pre, function () { return T.code; });
  };

  Viewer.prototype.buildControls = function () {
    var self = this, c = H('div', 'trace-ctl', null, this.main);
    function mk(t, label, f) { var b = H('button', null, t, c); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.addEventListener('click', f); return b; }
    mk('Start', 'Go to the first step', function () { self.go(0); });
    mk('Back', 'Previous step', function () { self.go(self.i - 1); });
    this.play = mk('Play', 'Play or pause', function () { self.toggle(); });
    mk('Next', 'Next step', function () { self.go(self.i + 1); });
    mk('End', 'Go to the last step', function () { self.go(self.T.steps.length - 1); });
    this.cnt = H('span', 'cnt', '', c);
  };

  Viewer.prototype.buildView = function () {
    var view = H('div', 'trace-view', null, this.main);
    if (this.G) {
      var gw = H('div', 'trace-graph', null, view);
      this.svg = S('svg', { viewBox: '0 0 580 ' + (this.G.h || 310), role: 'img', 'aria-label': 'Graph illustration' }, gw);
      this.buildGraph();
    }
    this.now = H('div', 'trace-now', null, view);
  };

  Viewer.prototype.geom = function (e) {
    var N = this.G.nodes, a = N[e.u], b = N[e.v];
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    var c = e.curve || 0, cx = mx - dy / L * c, cy = my + dx / L * c;
    var sdx = cx - a[0], sdy = cy - a[1], sl = Math.hypot(sdx, sdy) || 1;
    var x1 = a[0] + sdx / sl * R, y1 = a[1] + sdy / sl * R;
    var edx = b[0] - cx, edy = b[1] - cy, el = Math.hypot(edx, edy) || 1;
    var x2 = b[0] - edx / el * R, y2 = b[1] - edy / el * R;
    return { d: 'M' + x1 + ' ' + y1 + ' Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2, lx: .25 * x1 + .5 * cx + .25 * x2, ly: .25 * y1 + .5 * cy + .25 * y2, ax: edx / el, ay: edy / el, x2: x2, y2: y2 };
  };

  Viewer.prototype.buildGraph = function () {
    var self = this, G = this.G;
    this.eg = S('g', {}, this.svg); this.ng = S('g', {}, this.svg); this.E = []; this.N = {};
    G.edges.forEach(function (e) {
      var g = self.geom(e), grp = S('g', { 'class': 'ed' }, self.eg);
      S('path', { d: g.d }, grp);
      if (e.dir) {
        var px = -g.ay, py = g.ax, bx = g.x2 - g.ax * 11, by = g.y2 - g.ay * 11;
        S('polygon', { points: g.x2 + ',' + g.y2 + ' ' + (bx + px * 5) + ',' + (by + py * 5) + ' ' + (bx - px * 5) + ',' + (by - py * 5) }, grp);
      }
      var lb = S('text', { x: g.lx, y: g.ly + 4, 'text-anchor': 'middle', 'class': 'el' }, grp);
      self.E.push({ grp: grp, lb: lb, e: e });
    });
    for (var id in G.nodes) {
      var p = G.nodes[id], g2 = S('g', { 'class': 'nd' }, this.ng);
      S('circle', { cx: p[0], cy: p[1], r: R }, g2);
      var t = S('text', { x: p[0], y: p[1] + 5, 'text-anchor': 'middle', 'class': 'nt' }, g2);
      var sb = S('text', { x: p[0], y: p[1] + R + 14, 'text-anchor': 'middle', 'class': 'ns' }, g2);
      this.N[id] = { g: g2, t: t, sb: sb };
    }
  };

  /* One card per step; a variable is highlighted when it changed since the previous card. */
  Viewer.prototype.cell = function (j, prev) {
    var changed = !prev || JSON.stringify(prev) !== JSON.stringify(j);
    return { text: fmt(j), changed: changed };
  };
  Viewer.prototype.varRow = function (name, j, pj) {
    var tr = H('tr'), same = pj && JSON.stringify(pj) === JSON.stringify(j);
    H('td', 'name', esc(name), tr);
    var td = H('td', 'val', null, tr);
    if (j.t === 'dict' && j.k.length) {
      var matrix = j.v.every(function (x) { return x.t === 'dict'; });
      var inner = H('table', 'locals inner', null, td), rows;
      if (matrix) {
        var cols = j.v[0].k, head = H('tr', null, null, inner);
        H('td', null, '', head);
        cols.forEach(function (c) { H('td', null, esc(c), head); });
        j.k.forEach(function (rk, ri) {
          var r = H('tr', null, null, inner); H('td', null, esc(rk), r);
          j.v[ri].v.forEach(function (x, ci) {
            var was = pj && pj.t === 'dict' && pj.v[ri] && pj.v[ri].v[ci];
            var cc = H('td', was && JSON.stringify(was) === JSON.stringify(x) ? null : 'hot', esc(fmt(x)), r);
          });
        });
      } else {
        var hr = H('tr', null, null, inner), vr = H('tr', null, null, inner);
        j.k.forEach(function (k, x) {
          H('td', null, esc(k), hr);
          var was = pj && pj.t === 'dict' ? pj.v[pj.k.indexOf(k)] : null;
          H('td', was && JSON.stringify(was) === JSON.stringify(j.v[x]) ? null : 'hot', esc(fmt(j.v[x])), vr);
        });
      }
    } else {
      td.textContent = fmt(j);
      if (!same) td.classList.add('hot');
    }
    return tr;
  };
  Viewer.prototype.buildSteps = function () {
    var self = this, T = this.T;
    this.stepsBox = H('div', 'trace-steps', null, this.main);
    this.cards = [];
    T.steps.forEach(function (s, i) {
      var card = H('div', 'step', null, self.stepsBox);
      card.tabIndex = 0;
      card.addEventListener('click', function () { self.go(i); });
      H('span', 'step-label', 'L' + (s.m + 1), card);
      H('span', 'step-no', ' #' + (i + 1), card);
      var tb = H('table', 'locals', null, card), prev = i ? T.steps[i - 1].vars : null;
      Object.keys(s.vars).forEach(function (name) {
        if (T.hide.indexOf(name) >= 0) return;
        tb.appendChild(self.varRow(name, s.vars[name], prev ? prev[name] : null));
      });
      self.cards.push(card);
    });
  };

  Viewer.prototype.caption = function (i) {
    var s = this.T.steps[i], text = this.T.caps[s.m] || '';
    return esc(text).replace(/\{(\w+)\}/g, function (_, name) { return s.vars[name] ? '<code>' + esc(fmt(s.vars[name], true)) + '</code>' : '?'; });
  };

  Viewer.prototype.go = function (i) {
    var T = this.T, n = T.steps.length;
    this.i = Math.max(0, Math.min(n - 1, i));
    var s = T.steps[this.i], self = this;
    this.cards.forEach(function (c, k) { c.classList.toggle('on', k === self.i); });
    var card = this.cards[this.i];
    this.stepsBox.scrollLeft = card.offsetLeft - (this.stepsBox.clientWidth - card.offsetWidth) / 2;
    this.lines.forEach(function (l) { l.classList.remove('on'); });
    for (var m in this.badges) this.badges[m].badge.classList.toggle('on', +m === s.m);
    if (this.badges[s.m]) this.badges[s.m].line.classList.add('on');
    this.cnt.textContent = 'Step ' + (this.i + 1) + ' / ' + n;
    this.now.innerHTML = '<p><strong>L' + (s.m + 1) + '.</strong> ' + this.caption(this.i) + '</p>';
    if (this.svg) this.paint();
    if (this.timer && this.i >= n - 1) this.stop();
  };

  Viewer.prototype.paint = function () {
    var self = this, T = this.T, st = T.steps[this.i];
    var ctx = {
      T: T, G: this.G, i: this.i, m: st.m,
      V: function (name) { return st.vars[name] ? nat(st.vars[name]) : undefined; },
      at: function (k, name) { var v = T.steps[k].vars[name]; return v ? nat(v) : undefined; }
    };
    var p = PAINT[T.paint](ctx);
    for (var id in this.N) {
      var nd = this.N[id];
      nd.g.setAttribute('class', 'nd ' + ((p.n && p.n[id]) || ''));
      nd.t.textContent = (p.nt && p.nt[id] != null) ? p.nt[id] : id;
      nd.sb.textContent = (p.nl && p.nl[id] != null) ? p.nl[id] : '';
    }
    this.E.forEach(function (E, k) {
      E.grp.setAttribute('class', 'ed ' + ((p.e && p.e[k]) || ''));
      E.lb.textContent = (p.el && p.el[k] != null) ? p.el[k] : (E.e.w != null ? E.e.w : '');
    });
  };

  Viewer.prototype.toggle = function () {
    var self = this;
    if (this.timer) { this.stop(); return; }
    if (this.i >= this.T.steps.length - 1) this.go(0);
    this.play.textContent = 'Pause';
    this.timer = setInterval(function () { self.go(self.i + 1); }, 1100);
  };
  Viewer.prototype.stop = function () {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.play) this.play.textContent = 'Play';
  };

  function mountAll() {
    if (!window.TRACES) return;
    document.querySelectorAll('[data-trace]').forEach(function (el) {
      if (el._viewer) return;
      var ids = el.dataset.trace.split(',').filter(function (id) { return window.TRACES[id]; });
      if (ids.length) el._viewer = new Viewer(el, ids);
    });
  }
  window.TraceViewer = { mountAll: mountAll, Viewer: Viewer };
})();
