/* Book chrome: sidebar, menu bar, themes, search, previous/next navigation.
 *
 * The markup this script emits follows the structure of the mdBook default theme
 * (https://github.com/rust-lang/mdBook, MPL-2.0) so that the unmodified upstream
 * stylesheets in assets/vendor/mdbook/css apply to it. The script itself is written
 * for this project; see assets/vendor/NOTICES.md for attributions.
 *
 * The table of contents below is the single source for the sidebar, the arrows and
 * the keyboard navigation. */
(function () {
  'use strict';

  var BOOK_TITLE = 'Ôn tập đồ thị MTH50';
  var REPO = 'https://github.com/kietttrinh/mth00050-review';
  var KEY_THEME = 'mth50-theme', KEY_SIDEBAR = 'mth50-sidebar', KEY_WIDTH = 'mth50-sidebar-width';

  var TOC = [
    { t: 'Lời nói đầu', p: 'index.html' },
    { t: 'Phạm vi nội dung và cách học', p: 'intro/scope.html' },
    { t: 'Bộ công cụ Python', p: 'intro/python-toolkit.html' },
    { part: 'Phần I. Đồ thị' },
    { n: '1', t: 'Đồ thị và cách biểu diễn', p: 'graph/representation.html', sub: [
      { t: 'Bậc, đường đi và liên thông', p: 'graph/paths-connectivity.html' },
      { t: 'Đồ thị đặc biệt, cầu và đỉnh cắt', p: 'graph/special-graphs.html' } ] },
    { n: '2', t: 'Duyệt đồ thị: BFS và DFS', p: 'graph/bfs-dfs.html' },
    { n: '3', t: 'Đường đi ngắn nhất', p: 'graph/shortest-paths.html', sub: [
      { t: 'Dijkstra', p: 'graph/dijkstra.html' },
      { t: 'Bellman–Ford', p: 'graph/bellman-ford.html' },
      { t: 'Floyd–Warshall', p: 'graph/floyd-warshall.html' } ] },
    { n: '4', t: 'Đường đi và chu trình Euler', p: 'graph/euler.html', sub: [
      { t: 'Hierholzer', p: 'graph/hierholzer.html' },
      { t: 'Fleury', p: 'graph/fleury.html' } ] },
    { n: '5', t: 'Chu trình Hamilton và TSP', p: 'graph/hamilton-tsp.html' },
    { part: 'Phần II. Cây' },
    { n: '6', t: 'Cây và cây nhị phân', p: 'tree/trees.html', sub: [
      { t: 'Duyệt cây và cây tìm kiếm nhị phân', p: 'tree/traversal-bst.html' },
      { t: 'Heap', p: 'tree/heap.html' } ] },
    { n: '7', t: 'Cây khung nhỏ nhất', p: 'tree/mst.html', sub: [
      { t: 'Prim', p: 'tree/prim.html' },
      { t: 'Union–Find', p: 'tree/union-find.html' },
      { t: 'Kruskal', p: 'tree/kruskal.html' } ] },
    { part: 'Phần III. Mạng và luồng' },
    { n: '8', t: 'Mạng và luồng cực đại', p: 'network/flow-networks.html', sub: [
      { t: 'Ford–Fulkerson', p: 'network/ford-fulkerson.html' },
      { t: 'Edmonds–Karp', p: 'network/edmonds-karp.html' },
      { t: 'Lát cắt cực tiểu và mô hình hóa', p: 'network/min-cut-modeling.html' } ] },
    { part: 'Phần IV. Ôn tập' },
    { n: '9', t: 'Tổng hợp các thuật toán thực hành', p: 'review/exam-algorithms.html' },
    { n: '10', t: 'Câu hỏi trắc nghiệm', p: 'review/quiz.html' },
    { n: '11', t: 'Bài tập cài đặt', p: 'review/coding-practice.html' },
    { n: '12', t: 'Chứng minh thường gặp', p: 'review/proofs.html' },
    { part: 'Phụ lục' },
    { n: 'A', t: 'Bảng độ phức tạp', p: 'appendix/complexity.html' },
    { n: 'B', t: 'Bài tập tổng hợp', p: 'appendix/exercises.html' },
    { n: 'C', t: 'Lộ trình ôn tập', p: 'appendix/study-plan.html' }
  ];

  /* ---------- paths ---------- */
  var scriptSrc = (document.currentScript && document.currentScript.src) || '';
  var ROOT = scriptSrc.replace(/assets\/js\/book\.js.*$/, '');
  var here = location.href.split('#')[0].split('?')[0];
  var rel = here.indexOf(ROOT) === 0 ? here.slice(ROOT.length) : '';
  if (rel === '' || rel.slice(-1) === '/') rel += 'index.html';
  var depth = rel.split('/').length - 1;
  var UP = new Array(depth + 1).join('../');
  function href(p) { return UP + p; }

  /* ---------- flat list for prev/next ---------- */
  var flat = [];
  TOC.forEach(function (it) {
    if (it.p) flat.push(it);
    if (it.n) it.num = it.n + '.';
    if (it.sub) it.sub.forEach(function (s, i) { s.num = it.n + '.' + (i + 1) + '.'; s.chapter = it.n; flat.push(s); });
    if (it.p) it.chapter = it.n;
  });
  var idx = -1;
  flat.forEach(function (it, i) { if (it.p === rel) idx = i; });
  var cur = idx >= 0 ? flat[idx] : null;

  /* ---------- theme (same set and storage model as mdBook) ---------- */
  var THEMES = [['default_theme', 'Auto'], ['light', 'Light'], ['rust', 'Rust'], ['coal', 'Coal'], ['navy', 'Navy'], ['ayu', 'Ayu']];
  var CLASSES = ['light', 'rust', 'coal', 'navy', 'ayu'];
  var html = document.documentElement;
  function savedTheme() { try { return localStorage.getItem(KEY_THEME) || 'default_theme'; } catch (e) { return 'default_theme'; } }
  function setSheets(eff) {
    /* The three highlight.js stylesheets are not scoped to a theme, so exactly one is enabled. */
    var dark = eff === 'coal' || eff === 'navy', ayu = eff === 'ayu';
    var on = { 'highlight-css': !dark && !ayu, 'tomorrow-night-css': dark, 'ayu-highlight-css': ayu };
    Object.keys(on).forEach(function (id) { var l = document.getElementById(id); if (l) l.disabled = !on[id]; });
  }
  function applyTheme(name) {
    var eff = name === 'default_theme' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'navy' : 'light') : name;
    CLASSES.forEach(function (c) { html.classList.remove(c); });
    html.classList.add(eff, 'js');
    setSheets(eff);
  }
  applyTheme(savedTheme());

  /* ---------- icons: Font Awesome Free 6.2.0 glyphs (CC BY 4.0), see NOTICES.md ---------- */
  function fa(vb, d) { return '<span class="fa-svg"><svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '"><path d="' + d + '"/></svg></span>'; }
  var I = {
    bars: fa('0 0 448 512', 'M0 96C0 78.3 14.3 64 32 64H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32H32c-17.7 0-32-14.3-32-32s14.3-32 32-32H416c17.7 0 32 14.3 32 32z'),
    brush: fa('0 0 576 512', 'M371.3 367.1c27.3-3.9 51.9-19.4 67.2-42.9L600.2 74.1c12.6-19.5 9.4-45.3-7.6-61.2S549.7-4.4 531.1 9.6L294.4 187.2c-24 18-38.2 46.1-38.4 76.1L371.3 367.1zm-19.6 25.4l-116-104.4C175.9 290.3 128 339.6 128 400c0 3.9 .2 7.8 .6 11.6c1.8 17.5-10.2 36.4-27.8 36.4H96c-17.7 0-32 14.3-32 32s14.3 32 32 32H240c61.9 0 112-50.1 112-112c0-2.5-.1-5-.2-7.5z'),
    search: fa('0 0 512 512', 'M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352c79.5 0 144-64.5 144-144s-64.5-144-144-144S64 128.5 64 208s64.5 144 144 144z'),
    print: fa('0 0 512 512', 'M128 0C92.7 0 64 28.7 64 64v96h64V64H354.7L384 93.3V160h64V93.3c0-17-6.7-33.3-18.7-45.3L400 18.7C388 6.7 371.7 0 354.7 0H128zM384 352v32 64H128V384 368 352H384zm64 32h32c17.7 0 32-14.3 32-32V256c0-35.3-28.7-64-64-64H64c-35.3 0-64 28.7-64 64v96c0 17.7 14.3 32 32 32H64v64c0 35.3 28.7 64 64 64H384c35.3 0 64-28.7 64-64V384zm-16-88c-13.3 0-24-10.7-24-24s10.7-24 24-24s24 10.7 24 24s-10.7 24-24 24z'),
    git: fa('0 0 496 512', 'M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8z'),
    left: fa('0 0 320 512', 'M41.4 233.4c-12.5 12.5-12.5 32.8 0 45.3l160 160c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L109.3 256 246.6 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0l-160 160z'),
    right: fa('0 0 320 512', 'M278.6 233.4c12.5 12.5 12.5 32.8 0 45.3l-160 160c-12.5 12.5-32.8 12.5-45.3 0s-12.5-32.8 0-45.3L210.7 256 73.4 118.6c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0l160 160z'),
    spin: fa('0 0 512 512', 'M304 48c0-26.5-21.5-48-48-48s-48 21.5-48 48s21.5 48 48 48s48-21.5 48-48zm0 416c0-26.5-21.5-48-48-48s-48 21.5-48 48s21.5 48 48 48s48-21.5 48-48zM48 304c26.5 0 48-21.5 48-48s-21.5-48-48-48s-48 21.5-48 48s21.5 48 48 48zm464-48c0-26.5-21.5-48-48-48s-48 21.5-48 48s21.5 48 48 48s48-21.5 48-48zM142.9 437c18.7-18.7 18.7-49.1 0-67.9s-49.1-18.7-67.9 0s-18.7 49.1 0 67.9s49.1 18.7 67.9 0zm0-294.2c18.7-18.7 18.7-49.1 0-67.9S93.7 56.2 75 75s-18.7 49.1 0 67.9s49.1 18.7 67.9 0zM369.1 437c18.7 18.7 49.1 18.7 67.9 0s18.7-49.1 0-67.9s-49.1-18.7-67.9 0s-18.7 49.1 0 67.9z')
  };

  /* ---------- build chrome ---------- */
  var main = document.querySelector('main');
  if (!main) return;
  var body = document.body;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function item(it) {
    var num = it.num ? '<strong aria-hidden="true">' + it.num + '</strong> ' : '';
    return '<span class="chapter-link-wrapper"><a href="' + href(it.p) + '"' + (it.p === rel ? ' class="active"' : '') + '>' + num + esc(it.t) + '</a></span>';
  }
  function tocHtml() {
    var h = '<ol class="chapter">';
    TOC.forEach(function (it) {
      if (it.part) { h += '<li class="part-title">' + esc(it.part) + '</li>'; return; }
      h += '<li class="chapter-item expanded">' + item(it);
      if (it.sub) {
        h += '<ol class="section">';
        it.sub.forEach(function (s) { h += '<li class="chapter-item expanded">' + item(s) + '</li>'; });
        h += '</ol>';
      }
      h += '</li>';
    });
    return h + '</ol>';
  }

  var prev = idx > 0 ? flat[idx - 1] : null, next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;
  function navLink(it, dir, cls) {
    if (!it) return '';
    var label = dir === 'prev' ? 'Previous chapter: ' : 'Next chapter: ';
    return '<a rel="' + dir + '" href="' + href(it.p) + '" class="' + cls + ' ' + (dir === 'prev' ? 'previous' : 'next') +
      '" title="' + label + esc(it.t) + '" aria-label="' + label + esc(it.t) + '" aria-keyshortcuts="' + (dir === 'prev' ? 'Left' : 'Right') + '">' + (dir === 'prev' ? I.left : I.right) + '</a>';
  }
  var themeItems = THEMES.map(function (t) {
    return '<li role="none"><button role="menuitem" class="theme" data-theme="' + t[0] + '">' + t[1] + '</button></li>';
  }).join('');

  var shell = document.createElement('div');
  shell.id = 'mdbook-body-container';
  shell.innerHTML =
    '<input type="checkbox" id="mdbook-sidebar-toggle-anchor" class="hidden">' +
    '<nav id="mdbook-sidebar" class="sidebar" aria-label="Table of contents"><mdbook-sidebar-scrollbox class="sidebar-scrollbox">' + tocHtml() + '</mdbook-sidebar-scrollbox>' +
    '<div id="mdbook-sidebar-resize-handle" class="sidebar-resize-handle"><div class="sidebar-resize-indicator"></div></div></nav>' +
    '<div id="mdbook-page-wrapper" class="page-wrapper"><div class="page">' +
    '<div id="mdbook-menu-bar-hover-placeholder"></div>' +
    '<div id="mdbook-menu-bar" class="menu-bar sticky"><div class="left-buttons">' +
    '<label id="mdbook-sidebar-toggle" class="icon-button" for="mdbook-sidebar-toggle-anchor" title="Toggle table of contents" aria-label="Toggle table of contents" aria-controls="mdbook-sidebar">' + I.bars + '</label>' +
    '<button id="mdbook-theme-toggle" class="icon-button" type="button" title="Change theme" aria-label="Change theme" aria-haspopup="true" aria-expanded="false" aria-controls="mdbook-theme-list">' + I.brush + '</button>' +
    '<ul id="mdbook-theme-list" class="theme-popup" aria-label="Themes" role="menu">' + themeItems + '</ul>' +
    '<button id="mdbook-search-toggle" class="icon-button" type="button" title="Search (/)" aria-label="Search" aria-expanded="false" aria-keyshortcuts="/ s" aria-controls="mdbook-searchbar">' + I.search + '</button></div>' +
    '<h1 class="menu-title">' + esc(BOOK_TITLE) + '</h1>' +
    '<div class="right-buttons"><a href="#" id="mdbook-print" title="Print this page" aria-label="Print this page">' + I.print + '</a>' +
    '<a href="' + REPO + '" title="Source code" aria-label="Source code on GitHub">' + I.git + '</a></div></div>' +
    '<div id="mdbook-search-wrapper" class="hidden"><form id="mdbook-searchbar-outer" class="searchbar-outer"><div class="search-wrapper">' +
    '<input type="search" id="mdbook-searchbar" name="searchbar" placeholder="Search the book …" aria-controls="mdbook-searchresults-outer" autocomplete="off">' +
    '<div class="spinner-wrapper">' + I.spin.replace('<span class="fa-svg">', '<span class="fa-svg" id="fa-spin">') + '</div></div></form>' +
    '<div id="mdbook-searchresults-outer" class="searchresults-outer hidden"><div id="mdbook-searchresults-header" class="searchresults-header"></div><ul id="mdbook-searchresults"></ul></div></div>' +
    '<div id="mdbook-content" class="content"></div></div>' +
    '<nav class="nav-wide-wrapper" aria-label="Chapter navigation">' + navLink(prev, 'prev', 'nav-chapters') + navLink(next, 'next', 'nav-chapters') + '</nav></div>';

  var help = document.createElement('div');
  help.id = 'mdbook-help-container';
  help.innerHTML = '<div id="mdbook-help-popup"><h2 class="mdbook-help-title">Keyboard shortcuts</h2><div>' +
    '<p>Press <kbd>←</kbd> or <kbd>→</kbd> to navigate between chapters</p>' +
    '<p>Press <kbd>S</kbd> or <kbd>/</kbd> to search</p>' +
    '<p>Press <kbd>?</kbd> to show this help, <kbd>Esc</kbd> to close it</p></div></div>';

  body.appendChild(help);
  body.appendChild(shell);
  var content = document.getElementById('mdbook-content');
  content.appendChild(main);
  var mob = document.createElement('nav');
  mob.className = 'nav-wrapper'; mob.setAttribute('aria-label', 'Chapter navigation');
  mob.innerHTML = navLink(prev, 'prev', 'mobile-nav-chapters') + navLink(next, 'next', 'mobile-nav-chapters') + '<div style="clear:both"></div>';
  content.appendChild(mob);

  /* ---------- headings: anchors, title ---------- */
  function slug(s) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'muc';
  }
  var used = {};
  main.querySelectorAll('h1,h2,h3,h4').forEach(function (h) {
    if (h.classList.contains('note-title')) return;
    var id = h.id || slug(h.textContent);
    var base = id, k = 2;
    while (used[id]) id = base + '-' + (k++);
    used[id] = 1; h.id = id;
    var a = document.createElement('a');
    a.className = 'header'; a.href = '#' + id;
    while (h.firstChild) a.appendChild(h.firstChild);
    h.appendChild(a);
  });
  var h1 = main.querySelector('h1');
  if (h1) document.title = h1.textContent.replace(/\s+/g, ' ').trim() + ' - ' + BOOK_TITLE;

  /* ---------- sidebar ---------- */
  var anchor = document.getElementById('mdbook-sidebar-toggle-anchor');
  var sidebar = document.getElementById('mdbook-sidebar'), sbToggle = document.getElementById('mdbook-sidebar-toggle');
  function reflect() {
    var open = anchor.checked;
    html.classList.toggle('sidebar-visible', open);
    html.classList.toggle('sidebar-hidden', !open);
    sbToggle.setAttribute('aria-expanded', open);
    sidebar.setAttribute('aria-hidden', !open);
    sidebar.style.display = '';
  }
  var stored = null; try { stored = localStorage.getItem(KEY_SIDEBAR); } catch (e) { }
  anchor.checked = body.clientWidth >= 1080 ? stored !== 'hidden' : false;
  reflect();
  anchor.addEventListener('change', function () {
    reflect();
    if (body.clientWidth >= 1080) { try { localStorage.setItem(KEY_SIDEBAR, anchor.checked ? 'visible' : 'hidden'); } catch (e) { } }
  });
  var act = sidebar.querySelector('a.active');
  var box = sidebar.querySelector('.sidebar-scrollbox');
  if (act) box.scrollTop = Math.max(0, act.offsetTop - box.clientHeight / 3);
  /* on narrow screens, following a link closes the sidebar */
  sidebar.addEventListener('click', function (e) { if (e.target.closest('a') && body.clientWidth < 1080) { anchor.checked = false; reflect(); } });

  /* resizable sidebar (drag the handle) */
  (function () {
    var handle = document.getElementById('mdbook-sidebar-resize-handle'), w0 = null;
    try { w0 = parseInt(localStorage.getItem(KEY_WIDTH), 10); } catch (e) { }
    if (w0) html.style.setProperty('--sidebar-target-width', w0 + 'px');
    function move(e) {
      var x = Math.max(200, Math.min(e.clientX, Math.floor(window.innerWidth * 0.6)));
      html.style.setProperty('--sidebar-target-width', x + 'px');
    }
    function stop() {
      html.classList.remove('sidebar-resizing');
      document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', stop);
      try { localStorage.setItem(KEY_WIDTH, parseInt(getComputedStyle(sidebar).width, 10)); } catch (e) { }
    }
    handle.addEventListener('mousedown', function (e) {
      e.preventDefault(); html.classList.add('sidebar-resizing');
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', stop);
    });
  })();

  /* ---------- theme menu ---------- */
  var tlist = document.getElementById('mdbook-theme-list'), ttog = document.getElementById('mdbook-theme-toggle');
  function markTheme() {
    var s = savedTheme();
    tlist.querySelectorAll('.theme').forEach(function (b) { b.classList.toggle('theme-selected', b.dataset.theme === s); });
  }
  function showThemes(on) { tlist.style.display = on ? 'block' : 'none'; ttog.setAttribute('aria-expanded', on); }
  markTheme();
  ttog.addEventListener('click', function (e) { e.stopPropagation(); showThemes(tlist.style.display !== 'block'); });
  tlist.addEventListener('click', function (e) {
    var b = e.target.closest('.theme'); if (!b) return;
    try { localStorage.setItem(KEY_THEME, b.dataset.theme); } catch (x) { }
    applyTheme(b.dataset.theme); markTheme(); showThemes(false);
  });
  document.addEventListener('click', function () { showThemes(false); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (savedTheme() === 'default_theme') applyTheme('default_theme'); });
  document.getElementById('mdbook-print').addEventListener('click', function (e) { e.preventDefault(); window.print(); });

  var mbar = document.getElementById('mdbook-menu-bar');
  function onScroll() { mbar.classList.toggle('bordered', window.scrollY > 0); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- search ---------- */
  var sw = document.getElementById('mdbook-search-wrapper'), sb = document.getElementById('mdbook-searchbar');
  var sres = document.getElementById('mdbook-searchresults'), shead = document.getElementById('mdbook-searchresults-header');
  var sout = document.getElementById('mdbook-searchresults-outer'), sform = document.getElementById('mdbook-searchbar-outer');
  var index = null, loading = false;
  function norm(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function loadIndex() {
    if (index || loading) return; loading = true;
    sform.classList.add('searching');
    shead.textContent = 'Indexing …'; sout.classList.remove('hidden');
    var recs = [];
    Promise.all(flat.map(function (it) {
      return fetch(href(it.p)).then(function (r) { return r.text(); }).then(function (t) {
        var d = new DOMParser().parseFromString(t, 'text/html'), m = d.querySelector('main'); if (!m) return;
        var title = (m.querySelector('h1') || {}).textContent || it.t, headEl = null, text = '', anchorId = '';
        function flush() { if (headEl || text.trim()) recs.push({ p: it.p, title: title, head: headEl, anchor: anchorId, text: text.replace(/\s+/g, ' ').replace(/[$\\]/g, '') }); }
        var counter = {};
        m.childNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (/^H[123]$/.test(n.tagName)) {
            flush(); headEl = n.textContent.trim(); text = '';
            var base = slug(headEl), id = base, k = 2; while (counter[id]) id = base + '-' + (k++); counter[id] = 1; anchorId = id;
          } else if (n.tagName !== 'SCRIPT' && n.tagName !== 'STYLE') { text += ' ' + n.textContent; }
        });
        flush();
      }).catch(function () { });
    })).then(function () { index = recs; loading = false; sform.classList.remove('searching'); runSearch(); });
  }
  function runSearch() {
    var q = sb.value.trim();
    if (!q) { sout.classList.add('hidden'); sres.innerHTML = ''; return; }
    if (!index) { loadIndex(); return; }
    var terms = norm(q).split(/\s+/).filter(Boolean), hits = [];
    index.forEach(function (r) {
      var nh = norm((r.head || '') + ' ' + r.title), nt = norm(r.text), score = 0, ok = true;
      terms.forEach(function (t) {
        var a = nh.split(t).length - 1, b = nt.split(t).length - 1;
        if (!a && !b) ok = false; score += a * 8 + Math.min(b, 6);
      });
      if (ok) hits.push({ r: r, s: score, nt: nt });
    });
    hits.sort(function (a, b) { return b.s - a.s; });
    sout.classList.remove('hidden');
    shead.textContent = hits.length ? hits.length + (hits.length === 1 ? ' result' : ' results') : 'No results for "' + q + '"';
    sres.innerHTML = hits.slice(0, 30).map(function (h) {
      var r = h.r, pos = h.nt.indexOf(terms[0]), tz = '';
      if (r.text) {
        var from = Math.max(0, pos < 0 ? 0 : pos - 40), seg = r.text.slice(from, from + 150), ns = norm(seg);
        var out = esc(seg);
        if (ns.length === seg.length) {
          var mk = []; terms.forEach(function (t) { var i = ns.indexOf(t); while (i >= 0) { mk.push([i, i + t.length]); i = ns.indexOf(t, i + t.length); } });
          mk.sort(function (a, b) { return a[0] - b[0]; });
          var o = '', last = 0; mk.forEach(function (m) { if (m[0] < last) return; o += esc(seg.slice(last, m[0])) + '<em>' + esc(seg.slice(m[0], m[1])) + '</em>'; last = m[1]; });
          out = o + esc(seg.slice(last));
        }
        tz = (from > 0 ? '… ' : '') + out + ' …';
      }
      return '<li><a href="' + href(r.p) + (r.anchor ? '#' + r.anchor : '') + '">' + esc(r.head || r.title) +
        '</a><span class="breadcrumbs"> ' + esc(r.title) + '</span><span class="teaser">' + tz + '</span></li>';
    }).join('');
  }
  function openSearch(show) {
    sw.classList.toggle('hidden', !show);
    document.getElementById('mdbook-search-toggle').setAttribute('aria-expanded', show);
    if (show) { sb.focus(); sb.select(); loadIndex(); } else { sb.blur(); }
  }
  document.getElementById('mdbook-search-toggle').addEventListener('click', function () { openSearch(sw.classList.contains('hidden')); });
  sform.addEventListener('submit', function (e) { e.preventDefault(); var a = sres.querySelector('a'); if (a) location.href = a.href; });
  sb.addEventListener('input', runSearch);

  /* ---------- keyboard ---------- */
  function helpShow(on) { help.style.display = on ? 'flex' : 'none'; }
  help.addEventListener('click', function () { helpShow(false); });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey && e.key !== '?') return;
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    if (e.key === 'Escape') { helpShow(false); showThemes(false); if (!sw.classList.contains('hidden')) openSearch(false); return; }
    if (typing) return;
    if (e.key === 'ArrowLeft' && prev) location.href = href(prev.p);
    else if (e.key === 'ArrowRight' && next) location.href = href(next.p);
    else if (e.key === 's' || e.key === '/') { e.preventDefault(); openSearch(true); }
    else if (e.key === '?') { e.preventDefault(); helpShow(true); }
  });

  window.BOOK = { toc: TOC, flat: flat, href: href, current: cur, icons: I };
})();
