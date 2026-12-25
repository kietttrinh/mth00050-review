/* Quiz widget: renders every <div class="quiz" data-bank="..."> from window.QUIZ.
 *
 * A quiz starts collapsed (title, question count and a Start button), like the end-of-chapter
 * quizzes of the Brown edition of the Rust book. After an answer is chosen, every option shows its own
 * explanation. Results persist in localStorage. */
(function () {
  'use strict';
  var KEY = 'mth50-quiz';
  var LABELS = {
    bfs: 'BFS', dfs: 'DFS', hierholzer: 'Hierholzer', fleury: 'Fleury', dijkstra: 'Dijkstra',
    prim: 'Prim', kruskal: 'Kruskal', dsu: 'Union–Find', 'ford-fulkerson': 'Ford–Fulkerson', 'edmonds-karp': 'Edmonds–Karp', 'flow-node': 'Sức chứa trên đỉnh'
  };

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ } }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function typeset(node) {
    try {
      if (window.renderMathInElement) {
        window.renderMathInElement(node, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
      }
    } catch (e) { /* KaTeX not ready yet; app.js typesets the whole page later */ }
  }

  function tally(bank) {
    var st = load()[bank] || {}, total = (window.QUIZ[bank] || []).length, got = 0, done = 0, i;
    for (i = 0; i < total; i++) {
      if (st[i] !== undefined) { done++; if (st[i] === 1) got++; }
    }
    return { got: got, done: done, total: total };
  }

  function render(host, open) {
    var bank = host.getAttribute('data-bank'), qs = (window.QUIZ || {})[bank];
    if (!qs) { host.textContent = ''; return; }
    host.innerHTML = '';
    host._open = !!open;
    if (!document.getElementById('quiz-' + bank) || host.id === 'quiz-' + bank) host.id = 'quiz-' + bank;

    var head = el('div', 'qhead');
    head.appendChild(el('span', 'qtitle', 'Quiz: ' + (LABELS[bank] || bank)));
    head.appendChild(el('span', 'qcount', qs.length + (qs.length === 1 ? ' question' : ' questions')));
    host.appendChild(head);

    var tools = el('div', 'qtools');
    var start = el('button', 'qbtn', open ? 'Collapse' : 'Start');
    start.type = 'button';
    var score = el('span', 'qscore');
    var reset = el('button', 'qbtn', 'Retry');
    reset.type = 'button';
    tools.appendChild(start); tools.appendChild(score);
    if (open) tools.appendChild(reset);
    host.appendChild(tools);

    function refresh() {
      var t = tally(bank);
      score.textContent = t.done ? t.done + '/' + t.total + ' answered, ' + t.got + ' correct' : '';
    }
    refresh();

    start.addEventListener('click', function () { render(host, !host._open); });
    if (!open) return;

    var body = el('div', 'qbody');
    host.appendChild(body);
    qs.forEach(function (q, qi) {
      var item = el('div', 'qitem');
      item.appendChild(el('p', 'qstem', (qi + 1) + '. ' + q.q));
      var list = el('ul', 'qopts');
      var buttons = [];
      q.o.forEach(function (opt, oi) {
        var li = el('li');
        var b = el('button', 'qopt', opt);
        b.type = 'button';
        var why = el('div', 'qwhy', q.why[oi]);
        why.hidden = true;
        b.addEventListener('click', function () { answer(qi, oi); });
        li.appendChild(b); li.appendChild(why);
        list.appendChild(li);
        buttons.push({ b: b, why: why });
      });
      item.appendChild(list);
      body.appendChild(item);

      item._reveal = function (chosen) {
        buttons.forEach(function (x, oi) {
          x.b.disabled = true;
          x.why.hidden = false;
          x.b.classList.toggle('right', oi === q.a);
          x.b.classList.toggle('wrong', oi === chosen && oi !== q.a);
          var tag = oi === q.a ? 'Correct. ' : (oi === chosen ? 'Incorrect. ' : '');
          if (tag && !x.why.dataset.tagged) { x.why.insertAdjacentHTML('afterbegin', '<b>' + tag + '</b>'); x.why.dataset.tagged = '1'; }
        });
        typeset(item);
      };
    });

    function answer(qi, oi) {
      var st = load(); st[bank] = st[bank] || {};
      st[bank][qi] = (qs[qi].a === oi) ? 1 : 0;
      st[bank]['c' + qi] = oi;
      save(st);
      body.querySelectorAll('.qitem')[qi]._reveal(oi);
      refresh(); summary();
    }

    reset.addEventListener('click', function () {
      var st = load(); delete st[bank]; save(st);
      render(host, true); summary();
    });

    // restore earlier answers
    var saved = load()[bank] || {};
    body.querySelectorAll('.qitem').forEach(function (item, qi) {
      if (saved['c' + qi] !== undefined) item._reveal(saved['c' + qi]);
    });
    typeset(body);  // the page-wide typesetting pass ran before this content existed
  }

  function openFromHash() {
    var id = location.hash.slice(1), h = id && document.getElementById(id);
    if (h && h.classList.contains('quiz') && !h._open) { render(h, true); h.scrollIntoView(); }
  }

  function summary() {
    var host = document.getElementById('quiz-summary');
    if (!host || !window.QUIZ) return;
    var rows = Object.keys(LABELS).filter(function (k) { return window.QUIZ[k]; }).map(function (k) {
      var t = tally(k);
      var pct = t.total ? Math.round(100 * t.got / t.total) : 0;
      return '<tr><td><a href="#quiz-' + k + '">' + LABELS[k] + '</a></td><td>' + t.done + '/' + t.total + '</td><td>' + t.got + '</td>' +
             '<td><span class="qbar"><span style="width:' + pct + '%"></span></span></td></tr>';
    }).join('');
    host.innerHTML = '<div class="table-wrapper"><table class="qsum"><thead><tr><th>Group</th><th>Answered</th><th>Correct</th><th>Progress</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function init() {
    if (!window.QUIZ) return;
    document.querySelectorAll('.quiz[data-bank]').forEach(function (h) { render(h, false); });
    summary();
    openFromHash();
  }
  window.addEventListener('hashchange', openFromHash);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.Quiz = { init: init };
})();
