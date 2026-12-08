/* prrp.js v1: draws the locked prrp layout from one data object. No data lives here.

  Use (order of the two scripts does not matter):
    <div id="prrp"></div>
    <script>window.PRRP={...};window.renderPrrp&&renderPrrp()</script>
    <script src="https://cdn.jsdelivr.net/gh/4232206-cloud/prrp-render@<commit>/prrp.js"></script>

  renderPrrp(el?, data?, opts?)  el: element or id (default "prrp"); data (default window.PRRP);
  opts.page: true uses the page's own palette (light/dark) instead of the chat app's variables.
  prrpHTML(data, opts?) returns the markup as a string.

  Data shape (all values are plain text or numbers; text is escaped):
  {
    "date": "Dec 7 2026", "time": "11:02 PM",
    "todos":    {"done": 292, "all": 512},             // tile 1, % is worked out
    "projects": {"done": 6, "all": 33},                // tile 2
    "missions": {"live": 90, "all": 96},               // tile 3
    "cash": "0.00",                                    // tile 4, shown as $<cash>
    "week": {"from": "Dec 1", "to": "7", "added": [7 numbers], "closed": [7 numbers]},
    "bars": [["Context library", 11, 11], [name, done, total], ...],  // sorted here, high to low; Finances last at 0
    "moving": [[182, "relay_health v2", "running, cloud"], [n, title, "queued"], ...],
    "money": [["Mercury Checking", "$0"], [label, value], ...],
    "changes": [["lv", "prrp in 20 s", "#1171", "One sentence."], [dot, name, tag, sentence], ...]
                // dot: "lv" live, "mv" moving, "qd" queued
  }
  An empty list keeps its heading with one row "none right now".
*/
(function () {
  var CSS = '.prrp{--s1:var(--surface-1);--s2:var(--surface-2,var(--border));--t:var(--text-primary);--t2:var(--text-secondary);--b:var(--border);--acc:var(--text-accent);--warn:var(--text-warning);--ok:var(--text-success);background:transparent;color:var(--t);font:13px/1.35 -apple-system,system-ui,sans-serif;margin:0;padding:44px 0 0}' +
    '.prrp.pg{--s1:#f4f4f2;--s2:#e6e6e2;--t:#1a1a1a;--t2:#5f5f5a;--b:#ddd;--acc:#3b6fd8;--warn:#c98a12;--ok:#2f8f4e;max-width:560px;margin:0 auto;padding:24px 14px}' +
    '@media(prefers-color-scheme:dark){.prrp.pg{--s1:#222;--s2:#333;--t:#eee;--t2:#aaa;--b:#3a3a3a}}' +
    '.prrp .t{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px}.prrp .tile{background:var(--s1);border-radius:10px;padding:9px 10px}.prrp .v{font-size:20px;font-weight:500}.prrp .l{font-size:11.5px;color:var(--t2)}.prrp .h{font-weight:500;margin:16px 0 6px}.prrp .bar{display:flex;align-items:center;gap:6px;margin:3px 0;font-size:12px}.prrp .n{width:110px;color:var(--t2)}.prrp .tr{flex:1;height:8px;background:var(--s2);border-radius:4px;overflow:hidden}.prrp .f{height:100%;background:var(--acc)}.prrp .p{width:70px;text-align:right;font-variant-numeric:tabular-nums}.prrp .row{display:flex;justify-content:space-between;padding:4px 0;border-bottom:.5px solid var(--b);font-size:12.5px}.prrp .row span:last-child{color:var(--t2)}.prrp .card{background:var(--s1);border-radius:10px;padding:8px 10px;margin:6px 0;font-size:12.5px}.prrp .top{display:flex;justify-content:space-between;font-weight:500}.prrp .dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}.prrp .lv{background:var(--ok)}.prrp .mv{background:var(--warn)}.prrp .qd{border:1.5px solid var(--t2);box-sizing:border-box}';

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function pct(d, a) { return a ? Math.round(100 * d / a) : 0; }
  function row(a, b) { return '<div class="row"><span>' + e(a) + '</span><span>' + e(b) + '</span></div>'; }
  function none() { return row('none right now', ''); }
  function list(xs, f) { return xs && xs.length ? xs.map(f).join('') : none(); }
  function tile(v, l) { return '<div class="tile"><div class="v">' + e(v) + '</div><div class="l">' + e(l) + '</div></div>'; }
  function h(t) { return '<div class="h">' + e(t) + '</div>'; }
  function sum(a) { return (a || []).reduce(function (s, x) { return s + (+x || 0); }, 0); }

  function prrpHTML(d, o) {
    d = d || {}; o = o || {};
    var td = d.todos || {}, pj = d.projects || {}, ms = d.missions || {}, wk = d.week || {};
    var bars = (d.bars || []).slice().sort(function (a, b) {
      var pa = pct(a[1], a[2]), pb = pct(b[1], b[2]);
      if (pb !== pa) return pb - pa;
      return (a[0] === 'Finances') - (b[0] === 'Finances');
    });
    return '<div class="prrp' + (o.page ? ' pg' : '') + '"><style>' + CSS + '</style>' +
      '<div class="l">prrp, ' + e(d.date) + ', ' + e(d.time) + ' ET</div>' +
      '<div class="t" style="margin-top:8px">' +
        tile(pct(td.done, td.all) + '%', 'To-dos done (' + td.done + ' of ' + td.all + ')') +
        tile(pj.done + ' of ' + pj.all, 'Projects finished') +
        tile(ms.live + ' of ' + ms.all, 'Missions live') +
        tile('$' + d.cash, 'Company cash (Mercury)') + '</div>' +
      h('To-dos, last 7 days (' + (wk.from || '') + ' to ' + (wk.to || '') + ')') +
      row('Added', (wk.added || []).join(' ') + ' = ' + sum(wk.added)) +
      row('Closed', (wk.closed || []).join(' ') + ' = ' + sum(wk.closed)) +
      h('Projects, to-dos done') +
      list(bars, function (b) { var p = pct(b[1], b[2]); return '<div class="bar"><span class="n">' + e(b[0]) + '</span><span class="tr"><div class="f" style="width:' + p + '%"></div></span><span class="p">' + p + '% ' + e(b[1]) + '/' + e(b[2]) + '</span></div>'; }) +
      h('Missions in motion') +
      list(d.moving, function (m) { return row(m[0] + ' ' + m[1], m[2]); }) +
      h('Money (company only)') +
      list(d.money, function (m) { return row(m[0], m[1]); }) +
      h('Workflow changes') +
      list(d.changes, function (c) { var k = /^(lv|mv|qd)$/.test(c[0]) ? c[0] : 'qd'; return '<div class="card"><div class="top"><span><span class="dot ' + k + '"></span>' + e(c[1]) + '</span><span>' + e(c[2]) + '</span></div>' + e(c[3]) + '</div>'; }) +
      '</div>';
  }

  function renderPrrp(el, d, o) {
    el = typeof el === 'string' ? document.getElementById(el) : el || document.getElementById('prrp');
    d = d || window.PRRP;
    if (el && d) el.innerHTML = prrpHTML(d, o || window.PRRP_OPTS);
    return el;
  }

  window.prrpHTML = prrpHTML;
  window.renderPrrp = renderPrrp;
  if (window.PRRP) renderPrrp();
})();
