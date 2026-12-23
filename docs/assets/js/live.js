/* In-page editor for the step viewers: change the input or the function, press Run, and the viewer steps through
 * the new run. The run happens in a Web Worker that holds Pyodide (CPython in WebAssembly) and tools/tracer.py,
 * the same engine that generated the published demos. Nothing is fetched until the first "Edit" click. */
(function () {
  'use strict';
  var ASSET = (document.currentScript && document.currentScript.src || '').replace(/js\/live\.js.*$/, '');
  var TIMEOUT = 8000;             // ms of running time before the worker is killed (an infinite loop must not freeze the page)
  var MAX_STEPS = 400;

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
      R.worker.postMessage({ id: id, type: type, tracer: ASSET + 'tools/tracer.py', payload: payload });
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
  function grow(ta) {
    var n = ta.value.split('\n').length;
    ta.rows = Math.max(3, Math.min(24, n + 1));
  }
  function guardKeys(ta, run) {                    // keys typed here must never reach the book's shortcuts
    ['keydown', 'keyup', 'keypress'].forEach(function (k) { ta.addEventListener(k, function (e) { e.stopPropagation(); }); });
    ta.addEventListener('keydown', function (e) {
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        var s = ta.selectionStart, t = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + '    ' + ta.value.slice(t);
        ta.selectionStart = ta.selectionEnd = s + 4;
        ta.dispatchEvent(new Event('input'));
      } else if (e.key === 'Escape') {
        ta.blur();                                 // keyboard users leave the editor with Esc (Tab inserts spaces)
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault(); run();
      }
    });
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
    H('label', null, 'Đầu vào (Python): các dòng đầu tạo dữ liệu, dòng cuối là lời gọi hàm', box).htmlFor = 'live-src-' + id;
    var src = H('textarea', 'live-src', null, box); src.id = 'live-src-' + id;
    H('label', null, 'Mã của hàm <code>' + esc(base.func) + '</code> (tên hàm giữ nguyên; các hàm khác của đoạn mã vẫn dùng bản gốc)', box).htmlFor = 'live-code-' + id;
    var code = H('textarea', 'live-code', null, box); code.id = 'live-code-' + id;
    var msg = H('div', 'live-msg', null, box);
    H('p', 'live-hint', 'Ctrl/⌘ + Enter để chạy. Phím Esc thoát khỏi ô soạn thảo (Tab chèn 4 dấu cách). Python chạy ngay trong trình duyệt của bạn; lần đầu cần tải khoảng 10 MB từ mạng.', box);
    [src, code].forEach(function (ta) { ta.spellcheck = false; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocomplete', 'off'); });
    src.value = st.src; code.value = st.code; grow(src); grow(code);
    src.addEventListener('input', function () { st.src = src.value; grow(src); });
    code.addEventListener('input', function () { st.code = code.value; grow(code); });
    guardKeys(src, run); guardKeys(code, run);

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
        gtree: base.gtree || null, gpar: base.gpar || null, gheap: base.gheap || null, gsplit: !!base.gsplit,
        positions: (window.GRAPHS[base.graph] || {}).nodes || null
      };
      R.send('run', JSON.stringify(payload), function (s) {
        if (token === st.token) setStatus(s === 'loading' ? 'Đang tải Python (lần đầu hơi lâu)…' : 'Đang chạy…');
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
      if (T.gobj === null && srcChanged && base.graph) parts.push('<p>Hình đồ thị chỉ vẽ cho đầu vào mẫu; với đầu vào của bạn, hãy theo dõi bảng trạng thái bên dưới.</p>');
      if (!e && !res.truncated) parts.unshift('<p>Đã chạy xong: ' + res.steps.length + ' bước.</p>');
      st.msg = parts.join('');
      v.liveT[id] = T;
      paint();
      if (v.id === id) v.load(id);
    }

    function reset() {
      st.token++; st.busy = false; st.err = null; st.msg = '';
      st.src = base.src; st.code = base.code; src.value = st.src; code.value = st.code; grow(src); grow(code);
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
