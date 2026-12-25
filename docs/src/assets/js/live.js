/* In-page editor for the step viewers: change the input or the function, press Run, and the viewer steps through
 * the new run. The run happens in a Web Worker that holds Pyodide (CPython in WebAssembly) and tools/tracer.py,
 * the same engine that generated the published demos. Nothing is fetched until the first "Edit" click. */
(function () {
  'use strict';
  var ASSET = (document.currentScript && document.currentScript.src || '').replace(/js\/live\.js.*$/, '');
  var TIMEOUT = 8000;             // ms of running time before the worker is killed (an infinite loop must not freeze the page)
  var MAX_STEPS = 800;
  var TRACER_VERSION = '5';       // raise it whenever tools/tracer.py changes, so a cached copy is not used with newer scripts

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function H(tag, cls, html, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }

  /* ------------------------------------------------------------------ the worker */
  var R = { worker: null, seq: 0, wait: {} };
  function failAll(message) {
    var w = R.wait; R.wait = {};
    Object.keys(w).forEach(function (k) { clearTimeout(w[k].timer); w[k].reject(new Error(message)); });
  }
  R.stop = function (message) {
    if (R.worker) { R.worker.terminate(); R.worker = null; }
    failAll(message);
  };
  R.send = function (type, payload, onStatus) {
    if (!R.worker) {
      var w = new Worker(ASSET + 'js/live-worker.js');
      w.onmessage = function (e) {
        var m = e.data, p = R.wait[m.id];
        if (!p) return;                                              // answer to a run that was stopped
        if (m.type === 'status') {
          if (m.text === 'running') p.timer = setTimeout(function () { R.stop('timeout'); }, TIMEOUT);
          if (onStatus) onStatus(m.text);
          return;
        }
        delete R.wait[m.id]; clearTimeout(p.timer);
        if (m.type === 'fail') p.reject(new Error(m.message)); else p.resolve(m);
      };
      w.onerror = function (ev) { if (R.worker === w) R.stop('Không khởi động được Python: ' + (ev.message || 'lỗi tải')); };
      R.worker = w;
    }
    var id = ++R.seq;
    return new Promise(function (resolve, reject) {
      R.wait[id] = { resolve: resolve, reject: reject, timer: null };
      R.worker.postMessage({ id: id, type: type, tracer: ASSET + 'tools/tracer.py?v=' + TRACER_VERSION, payload: payload });
    });
  };

  /* ------------------------------------------------------------------ editor */
  function listing(base) {
    if (base.snip) return base.snip;
    return (base.listing || []).map(function (k) { return CODE[k]; }).join('\n');
  }
  function state(v) {
    var id = v.id;
    if (!v.edit[id]) v.edit[id] = { open: false, src: null, code: null, token: 0, busy: false, msg: '', err: null };
    return v.edit[id];
  }
  /* A small code editor on top of a plain textarea: highlighted Python, line numbers, auto-indent, bracket and quote
   * pairing, Tab / Shift+Tab on whole lines, Ctrl/⌘+/ for comments. Edits go through execCommand so undo keeps working. */
  var PAIRS = { '(': ')', '[': ']', '{': '}', "'": "'", '"': '"' };
  function decorate(ta, run) {
    var wrap = document.createElement('div'); wrap.className = 'ced';
    ta.parentNode.insertBefore(wrap, ta);
    var row = H('div', 'ced-row', null, wrap), gut = H('div', 'ced-gut', null, row), inner = H('div', 'ced-in', null, row);
    gut.setAttribute('aria-hidden', 'true');
    var pre = H('pre', 'ced-hl hljs', null, inner); pre.setAttribute('aria-hidden', 'true');
    inner.appendChild(ta); ta.classList.add('ced-ta');
    ta.spellcheck = false; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocomplete', 'off'); ta.setAttribute('wrap', 'off');
    ta.rows = 1;

    function refresh() {
      var text = ta.value, n = text.split('\n').length, html;
      try { html = window.hljs ? window.hljs.highlight('python', text, true).value : esc(text); } catch (err) { html = esc(text); }
      pre.innerHTML = html + (/\n$/.test(text) ? ' ' : '');
      var nums = []; for (var i = 1; i <= n; i++) nums.push(i);
      gut.textContent = nums.join('\n');
    }
    function caret() {                              // keep the caret inside the visible part of the scrolling frame
      var before = ta.value.slice(0, ta.selectionEnd).split('\n'), cs = getComputedStyle(ta);
      var lh = parseFloat(cs.lineHeight) || 20, padT = parseFloat(cs.paddingTop) || 0, padL = parseFloat(cs.paddingLeft) || 0;
      var cw = ta._cw || (ta._cw = measure()), col = before[before.length - 1].replace(/\t/g, '    ').length;
      var top = padT + (before.length - 1) * lh, left = gut.offsetWidth + padL + col * cw;
      if (top < wrap.scrollTop) wrap.scrollTop = top;
      else if (top + lh + padT > wrap.scrollTop + wrap.clientHeight) wrap.scrollTop = top + lh + padT - wrap.clientHeight;
      if (left < wrap.scrollLeft + gut.offsetWidth) wrap.scrollLeft = Math.max(0, left - gut.offsetWidth - 30);
      else if (left + 12 > wrap.scrollLeft + wrap.clientWidth) wrap.scrollLeft = left + 40 - wrap.clientWidth;
    }
    function measure() {
      var s = H('span', null, '0000000000', pre); s.style.visibility = 'hidden';
      var w = s.getBoundingClientRect().width / 10; pre.removeChild(s); return w || 8;
    }
    function put(text) {                            // replace the selection; one undo step
      ta.focus();
      var ok = false;
      try { ok = document.execCommand('insertText', false, text); } catch (err) { ok = false; }
      if (!ok) {
        var s = ta.selectionStart, e = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
        ta.selectionStart = ta.selectionEnd = s + text.length;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    function lineBounds() {                         // start of the first and end of the last selected line
      var v = ta.value, a = v.lastIndexOf('\n', ta.selectionStart - 1) + 1, b = v.indexOf('\n', ta.selectionEnd);
      if (ta.selectionEnd > ta.selectionStart && v[ta.selectionEnd - 1] === '\n') b = ta.selectionEnd - 1;
      return [a, b < 0 ? v.length : b];
    }
    function reindent(fn) {                         // apply fn to every selected line and keep the selection
      var bd = lineBounds(), v = ta.value, lines = v.slice(bd[0], bd[1]).split('\n'), s0 = ta.selectionStart, e0 = ta.selectionEnd, d0 = 0, dAll = 0;
      var out = lines.map(function (l, i) { var r = fn(l); if (i === 0) d0 = r.length - l.length; dAll += r.length - l.length; return r; });
      ta.setSelectionRange(bd[0], bd[1]); put(out.join('\n'));
      ta.setSelectionRange(Math.max(bd[0], s0 + d0), e0 + dAll);
    }
    function onKey(e) {
      e.stopPropagation();                          // the book's own shortcuts must not see these keys
      if (e.isComposing || e.keyCode === 229) return;
      var k = e.key, mod = e.ctrlKey || e.metaKey, v = ta.value, s = ta.selectionStart, en = ta.selectionEnd, prev = v[s - 1], next = v[en];
      if (mod && k === 'Enter') { e.preventDefault(); run(); return; }
      if (k === 'Escape') { ta.blur(); return; }
      if (ta.readOnly) return;
      if (mod && k === '/') {
        e.preventDefault();
        var bd = lineBounds(), all = v.slice(bd[0], bd[1]).split('\n').filter(function (l) { return l.trim(); });
        var off = all.length && all.every(function (l) { return /^\s*#/.test(l); });
        reindent(function (l) { return !l.trim() ? l : off ? l.replace(/^(\s*)# ?/, '$1') : l.replace(/^(\s*)/, '$1# '); });
      } else if (k === 'Tab' && !mod && !e.altKey) {
        e.preventDefault();
        if (e.shiftKey) reindent(function (l) { return l.replace(/^( {1,4}|\t)/, ''); });
        else if (s !== en && v.slice(s, en).indexOf('\n') >= 0) reindent(function (l) { return '    ' + l; });
        else put('    '.slice(0, 4 - ((s - (v.lastIndexOf('\n', s - 1) + 1)) % 4)));
      } else if (k === 'Enter' && !mod && !e.shiftKey) {
        e.preventDefault();
        var ls = v.lastIndexOf('\n', s - 1) + 1, head = v.slice(ls, s), ind = /^[ \t]*/.exec(head)[0];
        var opens = /[:\(\[\{]\s*$/.test(head.replace(/#.*$/, '')) && !/^\s*#/.test(head);
        if (prev && PAIRS[prev] && PAIRS[prev] === next && '([{'.indexOf(prev) >= 0) put('\n' + ind + '    ' + '\n' + ind), ta.setSelectionRange(s + 1 + ind.length + 4, s + 1 + ind.length + 4);
        else put('\n' + ind + (opens ? '    ' : ''));
      } else if (k === 'Backspace' && s === en && s > 0 && PAIRS[prev] && PAIRS[prev] === next) {
        e.preventDefault(); ta.setSelectionRange(s - 1, s + 1); put('');
      } else if (!mod && !e.altKey && k.length === 1 && PAIRS[k]) {
        var close = PAIRS[k], word = /\w/;
        if (s !== en) { e.preventDefault(); var sel = v.slice(s, en); put(k + sel + close); ta.setSelectionRange(s + 1, s + 1 + sel.length); }
        else if ((k === "'" || k === '"') && next === k) { e.preventDefault(); ta.setSelectionRange(s + 1, s + 1); }
        else if (!(next && word.test(next)) && !((k === "'" || k === '"') && prev && word.test(prev))) {
          e.preventDefault(); put(k + close); ta.setSelectionRange(s + 1, s + 1);
        }
      } else if (!mod && k.length === 1 && ')]}'.indexOf(k) >= 0 && next === k && s === en) {
        e.preventDefault(); ta.setSelectionRange(s + 1, s + 1);
      }
    }
    ['keyup', 'keypress'].forEach(function (k) { ta.addEventListener(k, function (e) { e.stopPropagation(); }); });
    ta.addEventListener('keydown', onKey);
    ta.addEventListener('input', function () { refresh(); caret(); });
    ['keyup', 'click', 'focus'].forEach(function (k) { ta.addEventListener(k, caret); });
    ta._refresh = refresh;
    refresh();
    return wrap;
  }

  function build(v) {
    var id = v.id, base = v.base, st = state(v), host = v.edHost;
    host.innerHTML = ''; host.dataset.id = id;
    if (st.src == null) { st.src = base.src; st.code = base.code; }
    var box = H('div', 'live-ed', null, host);
    var bar = H('div', 'live-bar', '<b>Chỉnh sửa và chạy lại</b>', box);
    var runB = H('button', 'live-run', 'Chạy', bar), stopB = H('button', null, 'Dừng', bar),
        resetB = H('button', null, 'Khôi phục', bar), doneB = H('button', null, 'Đóng', bar);
    [runB, stopB, resetB, doneB].forEach(function (b) { b.type = 'button'; });
    var status = H('span', 'live-status', '', bar);
    H('label', null, 'Đầu vào <span>(dòng cuối là lời gọi hàm)</span>', box).htmlFor = 'live-src-' + id;
    var src = H('textarea', 'live-src', null, box); src.id = 'live-src-' + id;
    H('label', null, 'Hàm <code>' + esc(base.func) + '</code>', box).htmlFor = 'live-code-' + id;
    var code = H('textarea', 'live-code', null, box); code.id = 'live-code-' + id;
    var msg = H('div', 'live-msg', null, box);
    H('p', 'live-hint', 'Ctrl/⌘ + Enter: chạy · Esc: rời ô soạn', box);
    src.value = st.src; code.value = st.code;
    decorate(src, function () { run(); }); decorate(code, function () { run(); });
    src._refresh(); code._refresh();
    src.addEventListener('input', function () { st.src = src.value; });
    code.addEventListener('input', function () { st.code = code.value; });

    function paint() {
      stopB.hidden = !st.busy; runB.disabled = st.busy; src.readOnly = code.readOnly = st.busy;
      msg.innerHTML = st.msg || '';
    }
    function say(html) { st.msg = html; paint(); }
    function setStatus(t) { status.textContent = t; }

    function run() {
      if (st.busy) return;
      var codeChanged = st.code !== base.code, srcChanged = st.src !== base.src;
      if (!codeChanged && !srcChanged) { reset(); say('<p>Chưa có thay đổi nào, nên đang hiện demo gốc.</p>'); return; }
      var token = ++st.token;
      st.busy = true; st.err = null; st.msg = ''; paint(); setStatus('Đang chuẩn bị Python…');
      var lines = {};
      base.marks.forEach(function (m) { lines[m.line] = m.mark; });
      var payload = {
        snippet: listing(base), func: base.func, code: st.code, src: st.src, watch: base.watch,
        mark_lines: codeChanged ? null : lines, all_locals: codeChanged, same_input: !srcChanged, max_steps: MAX_STEPS,
        gtree: base.gtree || null, gpar: base.gpar || null, gheap: base.gheap || null, gheap0: base.gheap0 || null, gsplit: !!base.gsplit, gresid: !!base.gresid, gmatch: !!base.gmatch,
        positions: (window.GRAPHS[base.graph] || {}).nodes || null
      };
      R.send('run', JSON.stringify(payload), function (s) {
        if (token === st.token) setStatus(s === 'loading' ? 'Đang tải Python (~10 MB, chỉ lần đầu)…' : 'Đang chạy…');
      }).then(function (m) {
        if (token !== st.token) return;
        st.busy = false; setStatus('');
        finish(JSON.parse(m.result), codeChanged, srcChanged);
      }, function (err) {
        if (token !== st.token) return;
        st.busy = false; setStatus('');
        var t = err.message === 'timeout' ? 'Chạy quá ' + TIMEOUT / 1000 + ' giây nên đã bị dừng. Có thể có vòng lặp vô hạn.' :
                err.message === 'stopped' ? 'Đã dừng.' : 'Không chạy được: ' + esc(err.message);
        say('<p class="live-bad">' + t + '</p>');
      });
    }

    function finish(res, codeChanged, srcChanged) {
      var e = res.error, parts = [];
      if (e) {
        var where = e.where === 'input' ? 'đầu vào' : e.where === 'listing' ? 'đoạn mã' : e.where === 'run' ? 'lúc chạy' : 'mã của hàm';
        parts.push('<p class="live-bad"><b>' + esc(e.type) + '</b> trong ' + where + (e.line ? ' (dòng ' + e.line + ')' : '') + ': ' + esc(e.msg) + '</p>');
        st.err = e.where === 'code' || e.where === 'run' ? e.line : null;
      }
      if (res.truncated) parts.push('<p class="live-bad">Chỉ ghi lại ' + MAX_STEPS + ' bước đầu tiên (chương trình còn chạy tiếp).</p>');
      if (res.out) parts.push('<p>Kết quả in ra:</p><pre class="live-out">' + esc(res.out) + '</pre>');
      if (!res.steps.length) {                                           // nothing to step through: keep what was on screen
        say(parts.join('') || '<p class="live-bad">Hàm không chạy dòng nào.</p>');
        return;
      }
      var T = Object.assign({}, base);
      T.code = res.code; T.marks = res.marks; T.steps = res.steps; T.src = st.src; T.dyn = codeChanged;
      T.call = res.call || base.call;
      T.ret = res.ret != null ? res.ret : (e ? '(chương trình dừng vì lỗi)' : '');
      if (codeChanged) {
        var src = res.code.split('\n');
        T.caps = [];
        res.marks.forEach(function (m) { T.caps[m.mark] = 'Dòng ' + m.line + ' vừa chạy: ' + (src[m.line - 1] || '').trim(); });
      }
      if (res.graph) T.gobj = res.graph;
      else if (srcChanged || base.gtree || base.gpar) T.gobj = null;
      else T.gobj = undefined;
      if (T.gobj === null && srcChanged && base.graph) parts.push('<p>Không vẽ được đồ thị cho đầu vào này; xem bảng trạng thái.</p>');
      if (!e && !res.truncated) parts.unshift('<p>Đã chạy xong: ' + res.steps.length + ' bước.</p>');
      st.msg = parts.join('');
      v.liveT[id] = T;
      paint();
      if (v.id === id) v.load(id);
    }

    function reset() {
      st.token++; st.busy = false; st.err = null; st.msg = '';
      st.src = base.src; st.code = base.code; src.value = st.src; code.value = st.code; src._refresh(); code._refresh();
      setStatus(''); paint();
      delete v.liveT[id];
      v.load(id);
    }
    runB.addEventListener('click', run);
    stopB.addEventListener('click', function () { R.stop('stopped'); });
    resetB.addEventListener('click', function () { if (st.src === base.src && st.code === base.code && !v.liveT[id]) return; reset(); });
    doneB.addEventListener('click', function () { st.open = false; host.innerHTML = ''; host.dataset.id = ''; });
    paint();
    return box;
  }

  window.LiveEditor = {
    open: function (v) {
      var st = state(v);
      st.open = true;
      this.sync(v);
      var ta = v.edHost.querySelector('.live-src');
      if (ta) ta.focus({ preventScroll: false });
      R.send('init', '', null).catch(function () { /* reported when Run is pressed */ });   // warm Python up while the person types
    },
    /* called by Viewer.load: show the editor that belongs to the tab that is now open */
    sync: function (v) {
      var st = v.edit[v.id], host = v.edHost;
      if (!st || !st.open) { host.innerHTML = ''; host.dataset.id = ''; return; }
      if (host.dataset.id === v.id && host.firstChild) return;         // already showing it: keep focus and cursor
      build(v);
    },
    afterLoad: function (v) {
      var st = v.edit[v.id];
      if (st && st.err && v.lines && v.lines[st.err - 1]) v.lines[st.err - 1].classList.add('err');
    }
  };
})();
