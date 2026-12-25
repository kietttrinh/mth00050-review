/* Step viewer.
 *
 * Shows a published Python function next to the state of its variables after each marked line.
 * The data (window.TRACES) is produced by assets/tools/gen_traces.py, which really executes the
 * code under sys.settrace, so every state shown is a recorded program state and not a hand-made picture.
 *
 * Layout idea: the Aquascope interpreter embedded in the Brown edition of the Rust book (code with
 * step markers, and the program state next to it). This implementation is written for this site:
 * the graph is drawn on a canvas and animated, and the variables of the current step sit beside it. */
(function () {
  'use strict';
  var R = 17;

  var ASSET = path_to_root + 'assets/';        // path_to_root is defined by mdBook in the head of every page
  function withLive(cb) {                      // the in-page editor (and Python) are only fetched when someone asks for them
    if (window.LiveEditor) return cb();
    var s = document.createElement('script');
    s.src = ASSET + 'js/live.js';
    s.onload = cb;
    document.head.appendChild(s);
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
      case 'obj': var kv = ['key', 'value', 'val', 'data'].filter(function (a) { return j.k.indexOf(a) >= 0; })[0];
        return kv ? nat(j.v[j.k.indexOf(kv)]) : null;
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
      case 'obj': return j.cls + '(' + j.k.map(function (k, x) { return k + '=' + fmt(j.v[x], plain); }).join(', ') + ')';
      case 'ref': return '…';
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
  /* Labels and visibility of the arcs of a flow network. `orig` shows flow/capacity on every arc; `res` shows the residual
   * graph: a forward arc keeps c - f and disappears when it is saturated, a bent reverse arc carries f and appears as soon as
   * some flow could be given back. */
  function residual(c, res, e, el) {
    var mode = c.mode || 'orig';
    c.G.edges.forEach(function (ed, k) {
      if (ed.orig) return;                           // an arc of the picture that the network is drawn from, not of the network
      var r = res && res[ed.u] ? res[ed.u][ed.v] : undefined, cap = ed.w, num = typeof cap === 'number';
      if (ed.back) {
        if (mode === 'res' && r > 0) { el[k] = fin(r); e[k] = 'back'; } else e[k] = 'off';
      } else if (mode === 'res') {
        if (r === undefined) r = num ? cap : Infinity;
        el[k] = fin(r); e[k] = r > 0 ? '' : 'off';
      } else if (num) el[k] = (r === undefined ? cap : cap - r) + '/' + cap;
      else { var f = res && res[ed.v] ? res[ed.v][ed.u] : 0; el[k] = (f || 0) + '/' + cap; }     // unbounded arc: the flow is what the reverse arc holds
    });
  }

  /* ------------------------------------------------------------------ painters
   * Each painter turns the recorded variables of step i into node and edge classes.
   *   n: node classes, e: edge classes, nl: small labels under nodes, nt: replacement node text,
   *   el: replacement edge labels. */
  /* Painter rules used when a program was edited and the demo has no rules of its own: they look for the names
   * that the listings use for the same ideas. */
  var AUTO_RULES = [['n', 'seen', 'fix'], ['n', 'visited', 'fix'], ['n', 'fixed', 'fix'], ['n', 'done', 'fix'], ['n', 'S', 'fix'],
    ['n', 'comp', 'q'], ['n', 'q', 'q'], ['n', 'st', 'q'], ['n', 'stack', 'q'], ['n', 'frontier', 'q'],
    ['nl', 'dist'], ['par', 'par', 'pick'], ['par', 'parent', 'pick'], ['n', 'u', 'cur']];
  var PAINT = {
    /* Generic painter driven by the rules in T.pcfg (see tools/demo_specs.py). */
    gen: function (c) {
      var n = {}, e = {}, nl = {}, nt = {}, el = {}, slot = {}, cfg = c.T.pcfg || AUTO_RULES;
      function id(x) { return Array.isArray(x) ? '(' + x.map(function (y) { return typeof y === 'string' ? "'" + y + "'" : id(y); }).join(', ') + (x.length === 1 ? ',' : '') + ')' : String(x); }
      function nodesOf(v) {                       // a node, a list or set of nodes, or a dict
        if (v == null) return [];
        if (Array.isArray(v)) {
          return v.map(id);
        }
        if (typeof v === 'object') return Object.keys(v).filter(function (k) { return v[k] !== null; });
        return [id(v)];
      }
      cfg.forEach(function (r) {
        var kind = r[0], v = kind === 'sn' ? r[1] : c.V(r[1]);
        if (kind === 'sn') r[1].forEach(function (x) { n[x] = r[2]; });
        else if (kind === 'n') nodesOf(v).forEach(function (x) { n[x] = r[2]; });
        else if (kind === 'n1') { if (v != null) n[id(v)] = r[2]; }
        else if (kind === 'nl') { for (var k in (v || {})) nl[k] = fin(v[k]); }
        else if (kind === 'groups') (v || []).forEach(function (g, gi) { g.forEach(function (x) { n[id(x)] = r[2][gi % r[2].length]; }); });
        else if (kind === 'e') (v || []).forEach(function (p) { setEdge(e, edgeIdx(c.G, id(p[0]), id(p[1]), p.length > 2 ? p[2] : undefined), r[2]); });
        else if (kind === 'par') { for (var q in (v || {})) if (v[q] !== null) setEdge(e, edgeIdx(c.G, id(v[q]), q), r[2]); }
        else if (kind === 'resid') residual(c, v, e, el);
        else if (kind === 'built') c.G.edges.forEach(function (ed, k) {     // arcs appear as the capacity dict gets them
          if (!ed.back && !(v && v[ed.u] && v[ed.u][ed.v] !== undefined)) e[k] = 'off';
        });
        else if (kind === 'eall') c.G.edges.forEach(function (_, k) { e[k] = r[2]; });
        else if (kind === 'up') { for (var w in (v || {})) if (id(v[w]) !== w) setEdge(e, edgeIdx(c.G, w, id(v[w])), r[2]); }
        else if (kind === 'tree') {               // nested [key, left, right]; slots missing from this snapshot are hidden
          var present = {};
          (function walk(s, p) { if (!s) return; present['r' + p] = 1; slot['r' + p] = s[0]; nt['r' + p] = s[0]; walk(s[1], p + 'L'); walk(s[2], p + 'R'); })(v, '');
          Object.keys(c.G.nodes).forEach(function (x) { n[x] = present[x] ? '' : 'off'; if (!present[x]) nt[x] = ''; });
          c.G.edges.forEach(function (ed, k) { e[k] = present[ed.u] && present[ed.v] ? '' : 'off'; });
        }
        else if (kind === 'key' || kind === 'keys') {
          var want = kind === 'key' ? (v == null ? [] : [v]) : (v || []);
          for (var sl in slot) if (want.indexOf(slot[sl]) >= 0) n[sl] = r[2];
        }
        else if (kind === 'heap0') {              // a 0-indexed list (heapq); nodes beyond the end are hidden
          var len0 = (v || []).length;
          Object.keys(c.G.nodes).forEach(function (x) { n[x] = +x < len0 ? '' : 'off'; nt[x] = +x < len0 ? v[+x] : ''; });
          c.G.edges.forEach(function (ed, k) { e[k] = +ed.v < len0 ? '' : 'off'; });
        }
        else if (kind === 'heap') {               // 1-indexed array, a[0] unused; nodes beyond the end are hidden
          var len = (v || []).length;
          Object.keys(c.G.nodes).forEach(function (x) { n[x] = +x < len ? '' : 'off'; nt[x] = +x < len ? v[+x] : ''; });
          c.G.edges.forEach(function (ed, k) { e[k] = +ed.v < len ? '' : 'off'; });
        }
        else if (kind === 'split') {              // vertex-capacity reduction: the split network grows out of the original one
          var have = {}, any = false;
          if (v && typeof v === 'object') Object.keys(v).forEach(function (a) { Object.keys(v[a] || {}).forEach(function (b) { have[a + '|' + b] = 1; any = true; }); });
          var full = v === undefined;                // no such variable in this step: show the finished network
          var outOf = function (x) { return x.replace(/'in'\)$/, "'out')"); };
          var side = function (x) { return /'out'\)$/.test(x) ? 'out' : 'in'; };
          var name = function (x) { var m = /^\(\s*'?(.*?)'?,\s*'(?:in|out)'\)$/.exec(x); return m ? m[1] : x; };
          var shown = {};
          c.G.edges.forEach(function (ed, k) {
            if (ed.back) return;
            var su = side(ed.u), sv = side(ed.v), built;
            if (su === 'in' && sv === 'in') { built = full || have[outOf(ed.u) + '|' + ed.v]; e[k] = built ? 'off' : ''; }     // original arc
            else { built = full || have[ed.u + '|' + ed.v]; e[k] = built ? '' : 'off'; if (built) { shown[ed.u] = 1; shown[ed.v] = 1; } }
          });
          Object.keys(c.G.nodes).forEach(function (x) {
            nt[x] = name(x); nl[x] = side(x);
            n[x] = side(x) === 'out' && !shown[x] ? 'off' : '';
            if (n[x] === 'off') nl[x] = '';
          });
        }
        else if (kind === 'chain') for (var i = 0; v && i + 1 < v.length; i++) setEdge(e, edgeIdx(c.G, id(v[i]), id(v[i + 1])), r[2]);
      });
      return { n: n, e: e, nl: nl, nt: nt, el: el };
    },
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
      c.G.edges.forEach(function (ed, k) { var key = [ed.u, ed.v].sort().join('\u0001'); (byPair[key] = byPair[key] || []).push(k); });
      for (var key in byPair) {
        var a = key.split('\u0001')[0], b = key.split('\u0001')[1], remain = (adj[a] || []).filter(function (x) { return String(x) === b; }).length;
        byPair[key].slice(0, byPair[key].length - remain).forEach(function (k) { used[k] = 1; e[k] = 'pick'; });
      }
      for (var t = 0; t + 1 < path.length; t++) {
        var kk = [String(path[t]), String(path[t + 1])].sort().join('\u0001'), cand = (byPair[kk] || []).filter(function (x) { return used[x] === 1; })[0];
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
      var res = c.V('res') || {}, par = c.V('par') || {}, n = {}, e = {}, el = {}, rev = {}, G = c.G;
      residual(c, res, e, el);
      n.s = 'src'; n.t = 'src';
      function arcs(u, v) {                         // index of the forward arc u -> v and of the reverse arc u -> v
        var fw = -1, bk = -1;
        G.edges.forEach(function (ed, k) { if (ed.u === u && ed.v === v) { if (ed.back) bk = k; else fw = k; } });
        return [fw, bk];
      }
      if (par.t !== undefined && par.t !== null || 't' in par) {
        var v = 't';
        while (par[v] != null) {
          var u = par[v], ab = arcs(u, v);
          if (ab[0] >= 0) e[ab[0]] = 'path';
          else if (c.mode === 'res' && ab[1] >= 0) e[ab[1]] = 'path';
          else { var bw = arcs(v, u)[0]; if (bw >= 0) { e[bw] = 'cand'; rev[bw] = 1; } }
          if (!n[v] || n[v] === 'src') n[v] = n[v] || 'cur';
          v = u;
        }
      } else if (c.m === 0) {
        Object.keys(par).forEach(function (v) { n[v] = 'fix'; });
        G.edges.forEach(function (ed, k) { if (e[k] !== 'off' && par[ed.u] !== undefined && par[ed.v] === undefined) e[k] = 'pick'; });
      }
      return { n: n, e: e, nl: {}, el: el, rev: rev };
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
    /* Painter for programs the page has no rules for: it looks at what each variable holds, not at its name alone.
     *   a vertex                      -> the current vertex (u, cur, node ... first);
     *   a collection of vertices      -> visited/result when the name says so, otherwise waiting (stack, queue);
     *   a dict vertex -> number       -> a label under the vertex (distance);
     *   a dict vertex -> vertex       -> parent edges;  vertex -> True/False -> visited;
     *   a list of (u, v[, w])         -> those edges;
     *   a dict vertex -> [vertices]   -> edges that are gone since the first step were used (Hierholzer, Fleury). */
    auto: function (c) {
      var G = c.G, n = {}, e = {}, nl = {}, st = c.T.steps[c.i], first = c.T.steps[0], isId = {};
      Object.keys(G.nodes).forEach(function (x) { isId[x] = 1; });
      var numeric = Object.keys(isId).every(function (x) { return /^-?\d+$/.test(x); });
      function asId(x) { return (typeof x === 'string' || typeof x === 'number') && isId[String(x)] ? String(x) : null; }
      function idsIn(v) {                          // vertices held by a list, set, tuple or dict (keys); tuples inside a list count
        var out = [];
        if (Array.isArray(v)) v.forEach(function (x) {
          if (Array.isArray(x)) x.forEach(function (y) { if (typeof y === 'string' || numeric) { var i = asId(y); if (i !== null) out.push(i); } });
          else { var j = asId(x); if (j !== null) out.push(j); }
        });
        return out;
      }
      var FIX = /^(seen|visited|vis|done|fixed|closed|explored|found|settled|marked|used|reached|S|comp\w*|order|path|result|res|ans|answer|route|tour|walk|circuit|cycle|trail|perm\w*|topo\w*|out|output|tree|mst|bridges|cut\w*)$/i;
      var PATHY = /^(order|path|route|tour|walk|circuit|cycle|trail|result|res|ans|answer|out|output)$/i;
      var EDGEY = /^(tree|mst|edges?|result|res|chosen|picked|used|bridges|cut\w*|matching|answer|ans)$/i;
      var CURN = ['u', 'cur', 'current', 'node', 'v', 'x', 'vertex', 'r', 'curr', 'c', 'i', 'k', 'start', 's', 'src', 'source'];
      var cur = null, curRank = 99, waiting = {}, fixed = {}, labels = [];
      var byPair = {};
      G.edges.forEach(function (ed, k) { var key = [ed.u, ed.v].sort().join('\u0001'); (byPair[key] = byPair[key] || []).push(k); });
      function edgeOf(u, v, mark) { var k = edgeIdx(G, String(u), String(v)); if (k >= 0) e[k] = mark; return k >= 0; }
      Object.keys(st.vars).forEach(function (name) {
        var j = st.vars[name], v = c.V(name), id;
        if (name.charAt(0) === '_') return;
        if (j.t === 'num' || j.t === 'str') {
          id = asId(v);
          if (id !== null) { var rank = CURN.indexOf(name.toLowerCase()); if (rank < 0) rank = 50; if (rank <= curRank) { cur = id; curRank = rank; } }
          return;
        }
        if (j.t === 'list' || j.t === 'set' || j.t === 'tuple') {
          var ids = idsIn(v);
          var pairs = (v || []).filter(function (x) { return Array.isArray(x) && x.length >= 2 && asId(x[0]) !== null && asId(x[1]) !== null; });
          if (pairs.length && pairs.length === v.length) {            // a list of edges
            pairs.forEach(function (p) { edgeOf(p[0], p[1], EDGEY.test(name) ? 'pick' : 'cand'); });
            return;
          }
          if (!ids.length) return;
          if (FIX.test(name)) ids.forEach(function (x) { fixed[x] = 1; });
          else ids.forEach(function (x) { waiting[x] = 1; });
          if (PATHY.test(name) && j.t === 'list') {
            for (var t = 0; t + 1 < v.length; t++) if (asId(v[t]) !== null && asId(v[t + 1]) !== null) edgeOf(v[t], v[t + 1], 'path');
            ids.forEach(function (x, k) { if (ids.length <= 26) nl[x] = (nl[x] ? nl[x] + ',' : '') + (k + 1); });
          }
          return;
        }
        if (j.t === 'dict' && v && typeof v === 'object') {
          var keys = Object.keys(v).filter(function (k) { return isId[k]; });
          if (!keys.length) return;
          var vals = keys.map(function (k) { return v[k]; });
          if (vals.every(function (x) { return typeof x === 'number' || x === Infinity || x === -Infinity; })) { labels.push([name, keys, v]); return; }
          if (vals.every(function (x) { return typeof x === 'boolean'; })) { keys.forEach(function (k) { if (v[k]) fixed[k] = 1; }); return; }
          if (vals.every(function (x) { return x === null || asId(x) !== null; })) {          // parent map
            keys.forEach(function (k) { if (v[k] !== null && String(v[k]) !== k) edgeOf(k, v[k], 'pick'); });
            return;
          }
          if (vals.every(Array.isArray) && first.vars[name] && first.vars[name].t === 'dict') {   // adjacency that loses edges
            var was = nat(first.vars[name]), left = {};
            keys.forEach(function (k) { (v[k] || []).forEach(function (x) { var key = [k, String(x)].sort().join('\u0001'); if (k <= String(x)) left[key] = (left[key] || 0) + 1; }); });
            Object.keys(byPair).forEach(function (key) {
              var parts = key.split('\u0001'), had = 0;
              (was[parts[0]] || []).forEach(function (x) { if (String(x) === parts[1]) had++; });
              if (!had) return;
              var gone = Math.min(byPair[key].length, Math.max(0, had - (left[key] || 0)));
              byPair[key].slice(0, gone).forEach(function (k) { e[k] = 'pick'; });
            });
          }
        }
      });
      Object.keys(waiting).forEach(function (x) { n[x] = 'q'; });
      Object.keys(fixed).forEach(function (x) { n[x] = 'fix'; });
      if (cur !== null) n[cur] = 'cur';
      labels.slice(0, 1).forEach(function (l) {
        l[1].forEach(function (k) { nl[k] = fin(l[2][k]); });
      });
      return { n: n, e: e, nl: nl };
    },
    trav: function (c) {
      var list = c.V('order') || c.V('res') || [], cur = c.V('r') != null ? c.V('r') : c.V('x'), n = {}, nl = {};
      list.forEach(function (v, k) { n[v] = 'fix'; nl[v] = k + 1; });
      if (cur != null) n[cur] = 'cur';
      return { n: n, e: {}, nl: nl };
    }
  };

  /* ------------------------------------------------------------------ canvas graph
   * Draws the graph on a <canvas> and animates between two recorded states:
   *   - node and edge colours fade into the new state,
   *   - a small arrow travels along every edge that was just chosen (in the direction of the move),
   *   - a pointer glides to the current node and a ring spreads out from it,
   *   - candidate edges show marching dashes and chosen directed edges show flowing chevrons.
   * The loop only runs while something moves and while the canvas is on screen. */
  var REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var probe = document.createElement('canvas'); probe.width = probe.height = 1;
  var pctx = probe.getContext('2d');

  function rgba(css) {                       // any CSS colour -> [r, g, b, a]
    pctx.clearRect(0, 0, 1, 1); pctx.fillStyle = '#000'; pctx.fillStyle = css; pctx.fillRect(0, 0, 1, 1);
    var d = pctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  }
  function css(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a == null ? c[3] : c[3] * a) + ')'; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function CanvasGraph(host, G, label) {
    this.G = G; this.W = 580; this.H = G.h || 310; this.R = R;
    this.cv = H('canvas', null, null, host);
    this.cv.setAttribute('role', 'img'); this.cv.setAttribute('aria-label', label);
    this.cv.style.aspectRatio = this.W + ' / ' + this.H;
    this.ctx = this.cv.getContext('2d');
    this.ids = Object.keys(G.nodes);
    this.nodes = {}; this.edges = []; this.tokens = []; this.rings = [];
    this.pointer = { x: 0, y: 0, a: 0, id: null };
    this.cls = { n: {}, e: {} };
    this.raf = 0; this.last = 0; this.visible = true; this.t0 = performance.now();
    this.palette();
    var self = this;
    G.edges.forEach(function (e) { self.edges.push(self.buildEdge(e)); });
    this.ids.forEach(function (id) { self.nodes[id] = { fill: null, stroke: null, text: null, sw: 2, alpha: 1, label: '', sub: '' }; });
    if (window.ResizeObserver) { this.ro = new ResizeObserver(function () { self.resize(); }); this.ro.observe(this.cv); }
    else { this._rs = function () { self.resize(); }; window.addEventListener('resize', this._rs); }
    if (window.IntersectionObserver) {
      this.io = new IntersectionObserver(function (en) { self.visible = en[0].isIntersecting; if (self.visible) self.kick(); });
      this.io.observe(this.cv);
    }
    this.mo = new MutationObserver(function () { self.palette(); self.snapColours(); self.kick(); });
    this.mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    this.resize();
  }

  CanvasGraph.prototype.destroy = function () {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0; this.dead = true;
    if (this.ro) this.ro.disconnect();
    if (this.io) this.io.disconnect();
    if (this.mo) this.mo.disconnect();
    if (this._rs) window.removeEventListener('resize', this._rs);
  };

  CanvasGraph.prototype.palette = function () {
    var cs = getComputedStyle(document.documentElement);
    function g(n, d) { return rgba(cs.getPropertyValue(n).trim() || d); }
    this.P = { fg: g('--fg', '#222'), bg: g('--bg', '#fff'), muted: g('--muted', '#777'), ok: g('--ok', '#2b8a3e'), links: g('--links', '#2a5da8'),
      hot: g('--hot', '#d9480f'), bad: g('--bad', '#c92a2a'), soft: g('--quote-bg', '#f1f1f1'), on: g('--on-accent', '#fff') };
    this.mono = (cs.getPropertyValue('--mono-font') || 'monospace').trim();
  };

  CanvasGraph.prototype.resize = function () {
    var w = this.cv.clientWidth || this.W, dpr = window.devicePixelRatio || 1;
    this.scale = w / this.W;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(w * this.H / this.W * dpr);
    this.ctx.setTransform(this.scale * dpr, 0, 0, this.scale * dpr, 0, 0);
    this.kick(true);
  };

  /* Quadratic edge with an arc-length table, so arrows move at constant speed. */
  CanvasGraph.prototype.buildEdge = function (e) {
    var N = this.G.nodes, a = N[e.u], b = N[e.v];
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    var c = e.curve || 0, cx = mx - dy / L * c, cy = my + dx / L * c;
    var sl = Math.hypot(cx - a[0], cy - a[1]) || 1, x1 = a[0] + (cx - a[0]) / sl * R, y1 = a[1] + (cy - a[1]) / sl * R;
    var el = Math.hypot(b[0] - cx, b[1] - cy) || 1, x2 = b[0] - (b[0] - cx) / el * R, y2 = b[1] - (b[1] - cy) / el * R;
    var pts = [], len = 0, k, prev = null;
    for (k = 0; k <= 24; k++) {
      var t = k / 24, u = 1 - t, x = u * u * x1 + 2 * u * t * cx + t * t * x2, y = u * u * y1 + 2 * u * t * cy + t * t * y2;
      if (prev) len += Math.hypot(x - prev[0], y - prev[1]);
      pts.push([x, y, len]); prev = [x, y];
    }
    return { e: e, p: [x1, y1, cx, cy, x2, y2], pts: pts, len: len, lx: .25 * x1 + .5 * cx + .25 * x2, ly: .25 * y1 + .5 * cy + .25 * y2,
      col: null, w: 2, label: e.w != null ? String(e.w) : '', cls: '', rev: false };
  };
  CanvasGraph.prototype.at = function (E, d) {           // point and direction at distance d from the start
    var pts = E.pts, i = 1;
    d = Math.max(0, Math.min(E.len, d));
    while (i < pts.length - 1 && pts[i][2] < d) i++;
    var a = pts[i - 1], b = pts[i], s = (b[2] - a[2]) || 1, f = (d - a[2]) / s;
    return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, dx: (b[0] - a[0]) / s, dy: (b[1] - a[1]) / s };
  };

  var NODE_STYLE = {
    '': function (P) { return { fill: P.bg, stroke: P.fg, text: P.fg, sw: 2, alpha: 1 }; },
    cur: function (P) { return { fill: P.hot, stroke: P.hot, text: P.on, sw: 2, alpha: 1 }; },
    fix: function (P) { return { fill: P.links, stroke: P.links, text: P.on, sw: 2, alpha: 1 }; },
    q: function (P) { return { fill: P.soft, stroke: P.links, text: P.fg, sw: 3, alpha: 1 }; },
    seen: function (P) { return { fill: P.soft, stroke: P.ok, text: P.fg, sw: 3, alpha: 1 }; },
    src: function (P) { return { fill: P.bg, stroke: P.ok, text: P.fg, sw: 4, alpha: 1 }; },
    gone: function (P) { return { fill: P.bg, stroke: P.fg, text: P.fg, sw: 2, alpha: .15 }; },
    off: function (P) { return { fill: P.bg, stroke: P.bg, text: P.bg, sw: 0, alpha: 0 }; }
  };
  var EDGE_STYLE = {
    '': function (P) { return { col: P.muted, w: 2, a: 1 }; },
    pick: function (P) { return { col: P.ok, w: 4, a: 1 }; },
    back: function (P) { return { col: P.hot, w: 3, a: 1 }; },
    path: function (P) { return { col: P.links, w: 5, a: 1 }; },
    cand: function (P) { return { col: P.hot, w: 3, a: 1 }; },
    rej: function (P) { return { col: P.bad, w: 2, a: .6 }; },
    dim: function (P) { return { col: P.muted, w: 2, a: .22 }; },
    off: function (P) { return { col: P.muted, w: 0, a: 0 }; }
  };

  /* Targets for the current palette; the drawn values chase them a little each frame. */
  CanvasGraph.prototype.targets = function () {
    var self = this, P = this.P;
    this.ids.forEach(function (id) {
      var nd = self.nodes[id], st = (NODE_STYLE[self.cls.n[id] || ''] || NODE_STYLE[''])(P);
      nd.tFill = st.fill.slice(); nd.tStroke = st.stroke.slice(); nd.tText = st.text.slice(); nd.tSw = st.sw; nd.tAlpha = st.alpha;
    });
    this.edges.forEach(function (E, k) {
      var cl = self.cls.e[k] || '', st = (EDGE_STYLE[cl] || EDGE_STYLE[''])(P);
      E.tCol = st.col.slice(); E.tCol[3] = st.a; E.tW = st.w; E.cls = cl;
    });
  };
  CanvasGraph.prototype.snapColours = function () {
    this.targets();
    this.ids.forEach(function (id) { var n = this.nodes[id]; n.fill = n.tFill.slice(); n.stroke = n.tStroke.slice(); n.text = n.tText.slice(); n.sw = n.tSw; n.alpha = n.tAlpha; }, this);
    this.edges.forEach(function (E) { E.col = E.tCol.slice(); E.w = E.tW; });
  };

  /* Move to a new state. `p` is what a painter returned; `animate` is true for a plain step forward. */
  CanvasGraph.prototype.set = function (p, animate, first) {
    var self = this, old = this.cls, nn = p.n || {}, ee = p.e || {}, rev = p.rev || {};
    var fresh = [], newCur = null;
    if (animate && !REDUCE && !first) {
      this.edges.forEach(function (E, k) {
        var now = ee[k] || '', was = old.e[k] || '';
        if (now !== was && (now === 'pick' || now === 'path' || now === 'cand')) fresh.push(k);
      });
      var strong = fresh.filter(function (k) { return ee[k] !== 'cand'; });
      if (!strong.length && fresh.length > 3) fresh = [];
      fresh.forEach(function (k) {
        var E = self.edges[k], dir = self.direction(E, k, old.n, nn, rev);
        self.tokens.push({ E: E, back: dir < 0, t0: performance.now(), col: (EDGE_STYLE[ee[k]](self.P)).col });
      });
      for (var id in nn) if (nn[id] === 'cur' && old.n[id] !== 'cur') { newCur = id; }
      if (newCur) this.rings.push({ id: newCur, t0: performance.now() });
    }
    this.cls = { n: nn, e: ee };
    this.edges.forEach(function (E, k) { E.rev = !!rev[k]; E.label = (p.el && p.el[k] != null) ? String(p.el[k]) : (E.e.w != null ? String(E.e.w) : ''); });
    this.ids.forEach(function (id) {
      var nd = self.nodes[id];
      nd.label = (p.nt && p.nt[id] != null) ? String(p.nt[id]) : id;
      nd.sub = (p.nl && p.nl[id] != null) ? String(p.nl[id]) : '';
    });
    var cur = null; for (var c in nn) if (nn[c] === 'cur') { cur = c; break; }
    var pt = this.pointer;
    if (cur) {
      var pos = this.G.nodes[cur];
      if (first || pt.a < .05) { pt.x = pos[0]; pt.y = pos[1]; }
      pt.id = cur;
    } else pt.id = null;
    this.targets();
    if (first || REDUCE) { this.snapColours(); if (cur) { pt.x = this.G.nodes[cur][0]; pt.y = this.G.nodes[cur][1]; pt.a = 1; } else pt.a = 0; }
    this.kick(true);
  };

  /* +1 when the move goes from e.u to e.v, -1 for the other way. */
  CanvasGraph.prototype.direction = function (E, k, pn, nn, rev) {
    var e = E.e;
    if (e.dir) return rev[k] ? -1 : 1;
    var a = e.u, b = e.v, na = nn[a] && !pn[a], nb = nn[b] && !pn[b];
    if (nb && !na) return 1;
    if (na && !nb) return -1;
    if (pn[a] === 'cur' && pn[b] !== 'cur') return 1;
    if (pn[b] === 'cur' && pn[a] !== 'cur') return -1;
    if (nn[a] === 'cur' && nn[b] !== 'cur') return 1;
    if (nn[b] === 'cur' && nn[a] !== 'cur') return -1;
    return 1;
  };

  CanvasGraph.prototype.kick = function (force) {
    if (this.dead) return;
    if (force) this.drawNow = true;
    if (!this.raf) { this.last = 0; var self = this; this.raf = requestAnimationFrame(function (ts) { self.frame(ts); }); }
  };

  CanvasGraph.prototype.frame = function (ts) {
    this.raf = 0;
    if (this.dead) return;
    var dt = this.last ? Math.min(.05, (ts - this.last) / 1000) : .016; this.last = ts;
    var k = REDUCE ? 1 : 1 - Math.exp(-dt * 12), busy = false, self = this;
    function chase(a, b) { var d = b - a; if (Math.abs(d) < .004) return b; busy = true; return a + d * k; }
    function chase4(a, b) { if (!a) return b.slice(); for (var i = 0; i < 4; i++) a[i] = chase(a[i], b[i]); return a; }
    this.ids.forEach(function (id) {
      var n = self.nodes[id];
      n.fill = chase4(n.fill, n.tFill); n.stroke = chase4(n.stroke, n.tStroke); n.text = chase4(n.text, n.tText);
      n.sw = chase(n.sw, n.tSw); n.alpha = chase(n.alpha, n.tAlpha);
    });
    this.edges.forEach(function (E) { E.col = chase4(E.col, E.tCol); E.w = chase(E.w, E.tW); });
    var pt = this.pointer;
    if (pt.id) { var q = this.G.nodes[pt.id]; pt.x = chase(pt.x, q[0]); pt.y = chase(pt.y, q[1]); pt.a = chase(pt.a, 1); }
    else pt.a = chase(pt.a, 0);
    var now = performance.now();
    this.tokens = this.tokens.filter(function (t) { return now - t.t0 < 800; });
    this.rings = this.rings.filter(function (r) { return now - r.t0 < 700; });
    var moving = !REDUCE && this.edges.some(function (E) { return E.cls === 'cand' || (E.cls === 'path' && E.e.dir); });
    this.draw(now);
    this.drawNow = false;
    if (this.visible && !document.hidden && (busy || moving || this.tokens.length || this.rings.length || pt.a > .02)) this.kick();
  };

  CanvasGraph.prototype.draw = function (now) {
    var c = this.ctx, P = this.P, self = this, tm = (now - this.t0) / 1000;
    c.clearRect(0, 0, this.W, this.H);
    c.lineCap = 'round'; c.lineJoin = 'round';
    /* edges */
    this.edges.forEach(function (E) {
      var q = E.p, col = css(E.col), dirSign = E.rev ? -1 : 1;
      c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[2], q[3], q[4], q[5]);
      c.strokeStyle = col; c.lineWidth = E.w; c.setLineDash([]);
      if (E.cls === 'cand') { c.setLineDash([7, 5]); c.lineDashOffset = REDUCE ? 0 : -tm * 26 * dirSign; }
      else if (E.cls === 'rej') { c.setLineDash([3, 6]); c.lineDashOffset = 0; }
      c.stroke(); c.setLineDash([]);
      if (E.e.dir) {                                        // arrow head
        var ax = (q[4] - q[2]), ay = (q[5] - q[3]), al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
        var bx = q[4] - ax * 11, by = q[5] - ay * 11;
        c.beginPath(); c.moveTo(q[4], q[5]); c.lineTo(bx - ay * 5, by + ax * 5); c.lineTo(bx + ay * 5, by - ax * 5); c.closePath();
        c.fillStyle = col; c.fill();
      }
      if (E.cls === 'path' && E.e.dir && !REDUCE && E.len > 30) {   // chevrons flowing along a chosen directed edge
        var gap = 30, off = (tm * 34) % gap, d;
        for (d = off; d < E.len - 6; d += gap) {
          var s = self.at(E, dirSign > 0 ? d : E.len - d), ux = s.dx * dirSign, uy = s.dy * dirSign;
          c.beginPath(); c.moveTo(s.x - ux * 4 - uy * 4, s.y - uy * 4 + ux * 4); c.lineTo(s.x + ux * 3, s.y + uy * 3); c.lineTo(s.x - ux * 4 + uy * 4, s.y - uy * 4 - ux * 4);
          c.strokeStyle = css(P.bg); c.lineWidth = 2; c.stroke();
        }
      }
    });
    /* nodes */
    this.ids.forEach(function (id) {
      var n = self.nodes[id], p = self.G.nodes[id];
      c.globalAlpha = n.alpha;
      c.beginPath(); c.arc(p[0], p[1], R, 0, Math.PI * 2);
      c.fillStyle = css(n.fill); c.fill(); c.lineWidth = n.sw; c.strokeStyle = css(n.stroke); c.stroke();
      c.fillStyle = css(n.text); c.font = '700 14px "Open Sans", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(n.label, p[0], p[1] + 1);
      c.globalAlpha = 1;
    });
    /* rings */
    this.rings.forEach(function (r) {
      var f = (now - r.t0) / 700, p = self.G.nodes[r.id];
      c.beginPath(); c.arc(p[0], p[1], R + 3 + 16 * ease(f), 0, Math.PI * 2);
      c.strokeStyle = css(P.hot, 1 - f); c.lineWidth = 3; c.stroke();
    });
    /* labels: weights on edges, values under nodes */
    c.textAlign = 'center'; c.textBaseline = 'middle';
    this.edges.forEach(function (E) {
      if (E.label === '' || !E.col || E.col[3] < .04) return;
      c.globalAlpha = Math.min(1, E.col[3]);
      c.font = '600 12px "Open Sans", sans-serif';
      c.lineWidth = 4; c.strokeStyle = css(P.bg); c.strokeText(E.label, E.lx, E.ly);
      c.fillStyle = css(P.fg); c.fillText(E.label, E.lx, E.ly); c.globalAlpha = 1;
    });
    this.ids.forEach(function (id) {
      var n = self.nodes[id], p = self.G.nodes[id];
      if (n.sub === '') return;
      c.globalAlpha = n.alpha; c.font = '700 13px ' + self.mono;
      c.lineWidth = 4; c.strokeStyle = css(P.bg); c.strokeText(n.sub, p[0], p[1] + R + 12);
      c.fillStyle = css(P.hot); c.fillText(n.sub, p[0], p[1] + R + 12); c.globalAlpha = 1;
    });
    /* travelling arrows */
    this.tokens.forEach(function (t) {
      var f = Math.min(1, (now - t.t0) / 650), e = ease(f), E = t.E, d = (t.back ? 1 - e : e) * E.len;
      var s = self.at(E, d), ux = s.dx * (t.back ? -1 : 1), uy = s.dy * (t.back ? -1 : 1), a = f < .85 ? 1 : (1 - f) / .15;
      c.save(); c.globalAlpha = a; c.translate(s.x, s.y); c.rotate(Math.atan2(uy, ux));
      c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, 7); c.lineTo(-2, 0); c.lineTo(-6, -7); c.closePath();
      c.fillStyle = css(t.col); c.fill(); c.lineWidth = 2; c.strokeStyle = css(P.bg); c.stroke();
      c.restore();
    });
    /* pointer above the current node */
    var pt = this.pointer;
    if (pt.a > .02) {
      var bob = REDUCE ? 0 : Math.sin(tm * 6) * 2.5, tx = pt.x, ty = pt.y - R - 5 + bob;
      c.globalAlpha = pt.a; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx - 8, ty - 13); c.lineTo(tx + 8, ty - 13); c.closePath();
      c.fillStyle = css(P.hot); c.fill(); c.lineWidth = 2; c.strokeStyle = css(P.bg); c.stroke(); c.globalAlpha = 1;
    }
  };

  /* ------------------------------------------------------------------ state panel
   * Python-Tutor-style memory picture: a frame of variables on the left, the objects they point to on
   * the right, and an arrow from every variable (or container cell) to the object it refers to.
   * Numbers, strings, None and small tuples are written inside the cell; lists, dicts and sets are
   * objects of their own. A recorded state is a snapshot, so two names that refer to one object are
   * drawn as two objects. */
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function compound(j) { return j.t === 'list' || j.t === 'tuple' || j.t === 'set' || j.t === 'dict' || j.t === 'obj' || j.t === 'ref'; }
  /* Small flat containers are written inside the cell: tuples anywhere, short lists and sets inside another container.
   * An object that several names hold (it carries an id) always gets a box, so every name can point at it. */
  function inlineOk(j, nested) {
    if (!compound(j)) return true;
    if (j.id != null || j.t === 'ref' || j.t === 'dict' || j.t === 'obj' || j.v.some(compound)) return false;
    return j.t === 'tuple' ? j.v.length <= 4 : !!nested && j.v.length <= 6;
  }
  function isMatrix(j) {
    return j.t === 'dict' && j.v.length > 0 && j.v.every(function (r) { return r.t === 'dict' && r.v.every(function (x) { return !compound(x); }); });
  }
  /* Every shared object of one snapshot by id, so a reference can be drawn before the place that defines it. */
  function collectDefs(j, defs) {
    if (!j || typeof j !== 'object') return;
    if (j.id != null && j.t !== 'ref') defs[j.id] = j;
    if (j.v && Array.isArray(j.v)) j.v.forEach(function (x) { collectDefs(x, defs); });
  }

  function StatePanel(host) {
    this.host = host; this.seq = 0;
  }
  /* frames: [{name, vars, prev, up}] from the outermost caller to the running function (last). */
  StatePanel.prototype.render = function (frames, hide) {
    var self = this, host = this.host;
    host.innerHTML = ''; this.seq = 0; this.drawn = {}; this.defs = {};
    frames.forEach(function (f) { Object.keys(f.vars).forEach(function (k) { collectDefs(f.vars[k], self.defs); }); });
    this.grid = H('div', 'pt-grid', null, host);
    var fcol = H('div', 'pt-col', null, this.grid); this.ocol = H('div', 'pt-col pt-objs', null, this.grid);
    H('div', 'pt-head', 'Frames', fcol); H('div', 'pt-head', 'Objects', this.ocol);
    frames.forEach(function (f, n) {
      var frame = H('div', 'pt-frame' + (n < frames.length - 1 ? ' pt-up' : ''), null, fcol);
      H('div', 'pt-ftitle', esc(f.name), frame);
      var tb = H('table', 'pt-vars', null, frame);
      Object.keys(f.vars).forEach(function (name) {
        if (hide.indexOf(name) >= 0) return;
        var tr = H('tr', null, null, tb); H('td', 'name', esc(name), tr);
        self.cell(H('td', 'val', null, tr), f.vars[name], f.prev ? f.prev[name] : null);
      });
    });
    this.arrows();
  };
  /* Fill one cell: the value itself, or a dot that points at an object (drawn once, however many names hold it). */
  StatePanel.prototype.cell = function (td, j, pj, nested) {
    if (inlineOk(j, nested)) {
      td.textContent = fmt(j);
      if (!(pj && same(pj, j))) td.classList.add('hot');
      return;
    }
    var dot = H('span', 'ptr', null, td);
    td.classList.add('has-ptr');
    if (j.id != null) {                                    // shared: one box, many arrows
      var def = j.t === 'ref' ? this.defs[j.id] : j;
      if (!def) { td.textContent = '↺'; return; }
      if (this.drawn[j.id]) { dot.dataset.t = this.drawn[j.id]; return; }
      var sid = 'o' + (this.seq++);
      this.drawn[j.id] = sid; dot.dataset.t = sid;
      this.object(def, pj && pj.id === j.id ? pj : null, sid);
      return;
    }
    var id = 'o' + (this.seq++);
    dot.dataset.t = id;
    this.object(j, pj, id);
  };
  StatePanel.prototype.object = function (j, pj, id) {
    var self = this, o = H('div', 'pt-obj', null, this.ocol), keep = pj && pj.t === j.t;
    o.dataset.id = id;
    H('div', 'pt-type', j.t === 'obj' ? esc(j.cls) : j.t, o);
    if (!j.v.length) { H('div', 'pt-empty', j.t === 'obj' ? 'no attributes' : 'empty ' + j.t, o); return; }
    if (isMatrix(j)) {                                     // dict of dicts: one table, no arrows
      var mt = H('table', 'pt-dict pt-matrix', null, o), hr = H('tr', null, null, mt);
      H('td', 'k', '', hr);
      j.v[0].k.forEach(function (c) { H('td', 'k', esc(c), hr); });
      j.k.forEach(function (rk, ri) {
        var r = H('tr', null, null, mt); H('td', 'k', esc(rk), r);
        j.v[ri].v.forEach(function (x, ci) {
          var was = keep && pj.v[ri] && pj.v[ri].t === 'dict' ? pj.v[ri].v[ci] : null;
          H('td', 'v' + (was && same(was, x) ? '' : ' hot'), esc(fmt(x)), r);
        });
      });
      return;
    }
    if (j.t === 'dict' || j.t === 'obj') {
      var tb = H('table', 'pt-dict' + (j.t === 'obj' ? ' pt-attrs' : ''), null, o);
      j.k.forEach(function (k, x) {
        var tr = H('tr', null, null, tb), at = keep ? pj.k.indexOf(k) : -1;
        H('td', 'k', esc(k), tr);
        self.cell(H('td', 'v', null, tr), j.v[x], at >= 0 ? pj.v[at] : null, true);
      });
      return;
    }
    var row = H('div', 'pt-seq', null, o), before = keep ? pj.v : [];
    if (j.v.length > 1 && j.v.every(function (r) { return r.t === 'list' && r.v.length === j.v[0].v.length && r.id == null && r.v.every(function (x) { return !compound(x); }); })) {
      o.removeChild(row);                                  // list of equal-length flat lists: draw it as a table (matrix, grid)
      var gt = H('table', 'pt-dict pt-matrix', null, o), gh = H('tr', null, null, gt);
      H('td', 'k', '', gh);
      j.v[0].v.forEach(function (_, ci) { H('td', 'k', String(ci), gh); });
      j.v.forEach(function (r, ri) {
        var tr = H('tr', null, null, gt); H('td', 'k', String(ri), tr);
        r.v.forEach(function (x, ci) {
          var was = keep && pj.v[ri] && pj.v[ri].t === 'list' ? pj.v[ri].v[ci] : null;
          H('td', 'v' + (was && same(was, x) ? '' : ' hot'), esc(fmt(x)), tr);
        });
      });
      return;
    }
    j.v.forEach(function (x, n) {
      var c = H('div', 'pt-cell', null, row);
      if (j.t !== 'set') H('span', 'idx', String(n), c);
      var at = -1;
      for (var m = 0; m < before.length; m++) if (same(before[m], x)) { at = m; break; }
      self.cell(H('span', 'v', null, c), x, at >= 0 ? before[at] : null, true);
    });
  };
  /* One curved arrow per dot, drawn over the panel from the measured positions. */
  StatePanel.prototype.arrows = function () {
    var grid = this.grid; if (!grid) return;
    var old = grid.querySelector('svg.pt-arrows'); if (old) old.remove();
    var box = grid.getBoundingClientRect(), NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'pt-arrows'); svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
    [].forEach.call(grid.querySelectorAll('.ptr'), function (dot) {
      var o = grid.querySelector('.pt-obj[data-id="' + dot.dataset.t + '"]'); if (!o) return;
      var a = dot.getBoundingClientRect(), inner = o.querySelector('table, .pt-seq, .pt-empty') || o, b = inner.getBoundingClientRect();
      var x1 = a.left + a.width / 2 - box.left, y1 = a.top + a.height / 2 - box.top;
      var x2 = b.left - box.left - 2, y2 = b.top - box.top + Math.min(11, b.height / 2);      // first row of the object
      var frame = dot.closest('.pt-frame'), out = frame ? frame.getBoundingClientRect().right - box.left + 30 : x1 + 30;   // leave the frame before bending
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', 'M' + x1 + ' ' + y1 + ' C' + Math.max(x1 + 30, out) + ' ' + y1 + ' ' + (x2 - 30) + ' ' + y2 + ' ' + (x2 - 8) + ' ' + y2 + ' L' + x2 + ' ' + y2);
      var head = document.createElementNS(NS, 'polygon');
      head.setAttribute('points', x2 + ',' + y2 + ' ' + (x2 - 8) + ',' + (y2 - 4.5) + ' ' + (x2 - 8) + ',' + (y2 + 4.5));
      svg.appendChild(path); svg.appendChild(head);
    });
    grid.appendChild(svg);
  };

  /* ------------------------------------------------------------------ viewer */
  function Viewer(root, ids) {
    this.root = root; this.ids = ids; this.i = 0; this.timer = null; this.cg = null;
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
    this.edHost = H('div', 'live-host', null, this.body);     // the editor lives here, outside the part that load() rebuilds
    this.liveT = {}; this.edit = {};
    this.main = H('div', 'trace-main', null, this.body);
    this.load(ids[0]);
  }

  Viewer.prototype.load = function (id) {
    this.stop();
    if (this.cg) { this.cg.destroy(); this.cg = null; }
    if (this.ro) { this.ro.disconnect(); this.ro = null; }
    this.fname = null;
    this.id = id; this.base = window.TRACES[id]; this.T = this.liveT[id] || this.base;
    this.G = this.T.gobj !== undefined ? this.T.gobj : window.GRAPHS[this.T.graph]; this.i = 0; this.shown = -1;
    if (this.tabs) [].forEach.call(this.tabs.children, function (b) { b.classList.toggle('on', b.dataset.id === id); });
    this.main.innerHTML = '';
    this.buildCode(); this.buildControls(); this.buildView();
    if (window.LiveEditor) window.LiveEditor.sync(this);
    this.go(0);
    if (window.LiveEditor) window.LiveEditor.afterLoad(this);
  };

  Viewer.prototype.buildCode = function () {
    var T = this.T, markOf = {}, self = this;
    T.marks.forEach(function (m, k) { markOf[m.line] = { mark: m.mark, k: k }; });
    this.badges = {};
    var box = H('div', 'trace-code', null, this.main);
    if (T.call) {
      var cb = H('div', 'trace-call', '<span class="pr">&gt;&gt;&gt;</span> <code>' + esc(T.call) + '</code><br><span class="rv">' + esc(T.ret || '') + '</span>', box);
      if (T.src) H('details', 'trace-input', '<summary>Đầu vào</summary><pre>' + esc(T.src) + '</pre>', cb);
      if (this.liveT[this.id]) H('span', 'trace-edited', 'Đã chỉnh sửa. Bấm Khôi phục trong khung chỉnh sửa để quay lại bản gốc.', cb);
    }
    var pre = H('pre', null, null, box), code = H('code', 'language-python hljs', null, pre);
    this.lines = [];
    T.code.split('\n').forEach(function (src, off) {
      var ln = H('span', 'tl', (window.hljs ? window.hljs.highlight('python', src, true).value : esc(src)) || ' ', code);
      self.lines.push(ln);
      // a long line wraps under its own text, not back to column 0 (a comment continues after its '# ')
      var lead = src.length - src.replace(/^ +/, '').length;
      ln.style.setProperty('--hang', lead + (/^\s*#/.test(src) ? 2 : 4));
      var mk = markOf[off + 1];
      if (mk) {
        var b = H('span', 'step-marker', 'L' + (T.dyn ? off + 1 : mk.mark + 1), ln);
        b.title = 'Show the state after this line';
        b.addEventListener('click', function () {
          var j = self.T.steps.findIndex(function (s, x) { return s.m === mk.mark && x >= self.i; });
          if (j < 0) j = self.T.steps.findIndex(function (s) { return s.m === mk.mark; });
          if (j >= 0) self.go(j);
        });
        self.badges[mk.mark] = { badge: b, line: ln };
      }
    });
    if (window.addButtons) window.addButtons(pre, function () { return T.code; }, function (btns) {
      var e = H('button', 'edit-button', null, btns);        // next to Copy: nothing is editable until this is pressed
      e.type = 'button'; e.title = 'Edit the code and the input, then run it'; e.setAttribute('aria-label', 'Edit and run');
      e.addEventListener('click', function () { self.openEditor(); });
    });
  };

  Viewer.prototype.buildControls = function () {
    var self = this, c = H('div', 'trace-ctl', null, this.main);
    function mk(t, label, f) { var b = H('button', null, t, c); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.addEventListener('click', f); return b; }
    mk('Start', 'Go to the first step', function () { self.go(0); });
    mk('Back', 'Previous step', function () { self.go(self.i - 1); });
    this.play = mk('Play', 'Play or pause', function () { self.toggle(); });
    mk('Next', 'Next step', function () { self.go(self.i + 1); });
    mk('End', 'Go to the last step', function () { self.go(self.T.steps.length - 1); });
    this.range = H('input', null, null, c);
    this.range.type = 'range'; this.range.min = 0; this.range.max = this.T.steps.length - 1; this.range.value = 0;
    this.range.setAttribute('aria-label', 'Step');
    this.range.addEventListener('input', function () { self.stop(); self.go(+self.range.value); });
    H('span', 'lg', '<i class="r">&#9654;</i> just ran &nbsp;<i class="g">&#9654;</i> next', c);
    this.cnt = H('span', 'cnt', '', c);
    var ed = mk('Sửa và chạy', 'Edit the code and the input, then run it', function () { self.openEditor(); });
    ed.classList.add('edit-open');
  };

  Viewer.prototype.buildView = function () {
    var view = H('div', 'trace-view', null, this.main);
    if (this.G) {
      var gw = H('div', 'trace-graph', null, view);
      this.cg = new CanvasGraph(gw, this.G, 'Graph illustration: ' + this.T.title);
      var vb = (this.T.pcfg || []).filter(function (r) { return r[0] === 'vbox'; })[0];
      this.vbox = vb ? { rule: vb, el: H('div', 'trace-vbox', null, gw) } : null;     // a table that lists a value for every vertex
      if (this.G.edges.some(function (ed) { return ed.back; })) this.buildModes(gw);
    }
    var side = H('div', 'trace-side', null, view);
    this.now = H('div', 'trace-now', null, side);
    this.now.setAttribute('aria-live', 'polite');
    this.vars = H('div', 'trace-vars', null, side);
    this.panel = new StatePanel(this.vars);
    var self = this;
    if (window.ResizeObserver) { this.ro = new ResizeObserver(function () { self.panel.arrows(); }); this.ro.observe(this.vars); }
  };

  Viewer.prototype.renderVars = function (i) {
    var T = this.T, st = T.steps[i], before = i ? T.steps[i - 1] : null;
    this.fname = this.fname || ((/def\s+(\w+)/.exec(T.code) || [])[1] || 'frame');
    var frames = (st.stack || []).map(function (f, n) {
      var was = before && before.stack && before.stack[n] && before.stack[n].f === f.f ? before.stack[n].v : null;
      return { name: f.f, vars: f.v, prev: was };
    });
    frames.push({ name: st.fn || this.fname, vars: st.vars, prev: before ? before.vars : null });
    this.panel.render(frames, T.hide);
  };

  Viewer.prototype.caption = function (i) {
    var s = this.T.steps[i], text = this.T.caps[s.m] || '';
    if (this.T.dyn) return esc(text);
    return esc(text).replace(/\{(\w+)\}/g, function (_, name) { return s.vars[name] ? '<code>' + esc(fmt(s.vars[name], true)) + '</code>' : '?'; });
  };

  Viewer.prototype.go = function (i) {
    var T = this.T, n = T.steps.length, before = this.i;
    this.i = Math.max(0, Math.min(n - 1, i));
    var s = T.steps[this.i], first = this.shown < 0;
    this.lines.forEach(function (l) { l.classList.remove('on'); });
    for (var m in this.badges) this.badges[m].badge.classList.toggle('on', +m === s.m);
    if (this.badges[s.m]) this.badges[s.m].line.classList.add('on');
    this.lines.forEach(function (l) { l.classList.remove('tl-next'); });
    var nx = T.steps[this.i + 1];
    if (nx && this.badges[nx.m] && nx.m !== s.m) this.badges[nx.m].line.classList.add('tl-next');
    this.cnt.textContent = 'Step ' + (this.i + 1) + ' / ' + n;
    this.range.value = this.i;
    this.now.innerHTML = '<p><strong>L' + (s.m + 1) + '.</strong> ' + this.caption(this.i) + '</p>';
    this.renderVars(this.i);
    if (this.cg) this.paint(first, this.i === before + 1);
    this.shown = this.i;
    if (this.timer && this.i >= n - 1) this.stop();
  };

  Viewer.prototype.paint = function (first, forward) {
    var T = this.T, st = T.steps[this.i];
    var ctx = {
      T: T, G: this.G, i: this.i, m: st.m, mode: this.gmode,
      V: function (name) { return st.vars[name] ? nat(st.vars[name]) : undefined; },
      at: function (k, name) { var v = T.steps[k].vars[name]; return v ? nat(v) : undefined; }
    };
    var P;
    try { P = PAINT[T.dyn && T.paint !== 'flow' ? 'gen' : T.paint](ctx) || {}; } catch (err) { P = {}; }      // an edited program may hold anything
    var empty = function (p) { return !p || (!Object.keys(p.n || {}).length && !Object.keys(p.e || {}).length); };
    if (T.dyn || T.gobj || empty(P)) {                                  // new code or a new graph: read the variables by shape as well
      var A = null;
      try { A = PAINT.auto(ctx); } catch (err) { A = null; }
      if (A && (empty(P) || T.dyn)) {
        var M = { n: Object.assign({}, A.n), e: Object.assign({}, A.e), nl: Object.assign({}, A.nl), nt: P.nt, el: P.el };
        if (!empty(P) && T.dyn) { M.n = Object.assign(M.n, P.n || {}); M.e = Object.assign(M.e, P.e || {}); M.nl = Object.assign(M.nl, P.nl || {}); }
        P = M;
      }
    }
    var nodes = this.G.nodes;
    ['n', 'nl', 'nt'].forEach(function (k) {
      if (!P[k]) return;
      Object.keys(P[k]).forEach(function (id) { if (!(id in nodes)) delete P[k][id]; });
    });
    this.cg.set(P, forward, first);
    if (this.vbox) this.paintBox(ctx);
  };

  /* Two views of a flow network: the arcs with flow/capacity, and its residual graph. */
  Viewer.prototype.buildModes = function (host) {
    var self = this, box = H('div', 'trace-modes', null, host), btns = {}, note = H('p', 'trace-legend', '', box);
    var info = {
      orig: 'Nhãn <code>f/c</code> trên mỗi cung: luồng đang chảy / dung lượng.',
      res: 'Đồ thị thặng dư: cung xám <code>u → v</code> mang dung lượng còn lại <code>c − f</code> và biến mất khi đã đầy; cung cam cong <code>v → u</code> mang <code>f</code>, là lượng luồng có thể hoàn lại.'
    };
    this.gmode = this.gmode || 'res';
    function show() {
      Object.keys(btns).forEach(function (k) { btns[k].setAttribute('aria-pressed', k === self.gmode ? 'true' : 'false'); });
      note.innerHTML = info[self.gmode];
    }
    [['res', 'Đồ thị thặng dư'], ['orig', 'Luồng / dung lượng']].forEach(function (m) {
      var b = H('button', null, m[1], box); b.type = 'button'; btns[m[0]] = b;
      b.addEventListener('click', function () { self.gmode = m[0]; show(); self.paint(false, false); });
    });
    box.insertBefore(note, null);
    show();
  };

  Viewer.prototype.paintBox = function (ctx) {
    var r = this.vbox.rule, el = this.vbox.el, now = ctx.V(r[1]), before = this.i ? ctx.at(this.i - 1, r[1]) : null, keys;
    if (!now || typeof now !== 'object') { el.hidden = true; return; }
    el.hidden = false;
    keys = Object.keys(now).sort();
    var rows = keys.map(function (k) {
      var ch = before && String(before[k]) !== String(now[k]);
      return '<tr' + (ch ? ' class="chg"' : '') + '><th scope="row">' + esc(k) + '</th><td>' + esc(now[k]) + '</td></tr>';
    }).join('');
    el.innerHTML = '<table><caption>' + esc(r[2]) + '</caption><thead><tr><th scope="col">Đỉnh</th><th scope="col">' + esc(r[3]) + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
  };

  Viewer.prototype.openEditor = function () {
    var self = this;
    this.stop();
    withLive(function () { window.LiveEditor.open(self); });
  };

  Viewer.prototype.toggle = function () {
    var self = this;
    if (this.timer) { this.stop(); return; }
    if (this.i >= this.T.steps.length - 1) this.go(0);
    this.play.textContent = 'Pause';
    this.timer = setInterval(function () { self.go(self.i + 1); }, 1300);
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
