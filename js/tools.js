/* TaxCalc interactive tools — depends on js/tax-rates.js */
(function () {
  'use strict';
  var D = window.TaxData;
  if (!D) return;

  function money(n) {
    return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function pct(n) { return (Number(n) * 100).toFixed(2) + '%'; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function fillSelect(sel, items, selected, placeholder) {
    if (!sel) return;
    sel.innerHTML = '';
    if (placeholder) {
      var o = document.createElement('option'); o.value = ''; o.textContent = placeholder; sel.appendChild(o);
    }
    items.forEach(function (it) {
      var o = document.createElement('option'); o.value = it.id; o.textContent = it.label;
      if (it.id === selected) o.selected = true;
      sel.appendChild(o);
    });
  }
  function fillStates(sel, selected) {
    fillSelect(sel, D.STATES.map(function (s) { return { id: s.code, label: s.name + ' (' + s.code + ')' }; }),
      selected, 'Select a state\u2026');
  }
  function fillCategories(sel, selected) {
    fillSelect(sel, D.CATEGORIES, selected || 'general', null);
  }
  function readForm(scope) {
    var state = scope.querySelector('[data-field="state"]');
    var cat = scope.querySelector('[data-field="cat"]');
    var mode = scope.querySelector('[data-field="rate-mode"]');
    var price = scope.querySelector('[data-field="price"]');
    var dir = scope.querySelector('[data-field="direction"]');
    return {
      state: state ? state.value : (scope.dataset.state || ''),
      cat: cat ? cat.value : 'general',
      rateMode: mode ? mode.value : 'combined',
      price: price ? price.value : '',
      direction: dir ? dir.value : 'add'
    };
  }
  function showCalcError(result, msg) {
    result.innerHTML = '';
    var box = el('div', 'rounded-lg bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-200 p-4 text-sm', msg);
    result.appendChild(box);
    result.hidden = false;
  }
  function renderCalc(result, r) {
    result.innerHTML = '';
    var grid = el('div', 'grid grid-cols-2 lg:grid-cols-4 gap-3');
    var items = [
      ['Effective rate', pct(r.rate), 'text-sky-700 dark:text-sky-300'],
      ['Taxable amount', money(r.subtotal), 'text-slate-900 dark:text-white'],
      ['Sales tax', money(r.tax), 'text-rose-600 dark:text-rose-400'],
      ['Total', money(r.total), 'text-sky-700 dark:text-sky-300']
    ];
    items.forEach(function (it) {
      var card = el('div', 'rounded-xl bg-slate-50 dark:bg-slate-700/60 p-4 text-center');
      card.appendChild(el('div', 'text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1', it[0]));
      card.appendChild(el('div', 'text-xl md:text-2xl font-bold ' + it[2], it[1]));
      grid.appendChild(card);
    });
    result.appendChild(grid);
    var note = el('p', 'text-xs text-slate-500 dark:text-slate-400 mt-4',
      r.stateName + ' \u2022 ' + r.category.replace('-', ' ') +
      (r.exempt ? ' \u2022 this category is exempt in this jurisdiction' : '') +
      ' \u2022 local rates are estimates, not tax advice.');
    result.appendChild(note);
    result.hidden = false;
  }
  function initCalc() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-calc]'), function (scope) {
      var result = scope.querySelector('[data-calc-result]') ||
        (scope.nextElementSibling && scope.nextElementSibling.hasAttribute('data-calc-result') ? scope.nextElementSibling : null) ||
        document.querySelector('[data-calc-result]');
      if (!result) return;
      var fromUrl = new URLSearchParams(location.search).get('state');
      var preset = scope.dataset.state || fromUrl || '';
      fillStates(scope.querySelector('[data-field="state"]'), preset && D.getState(preset) ? D.getState(preset).code : '');
      fillCategories(scope.querySelector('[data-field="cat"]'), scope.dataset.cat || 'general');
      function update() {
        var f = readForm(scope);
        if (!f.state) { showCalcError(result, 'Choose a state to calculate sales tax.'); return; }
        if (f.price === '' || isNaN(Number(f.price)) || Number(f.price) < 0) {
          showCalcError(result, 'Enter a valid price of zero or more.'); return;
        }
        try { renderCalc(result, D.calculate(f.price, f.state, f.cat, f.rateMode, f.direction)); }
        catch (e) { showCalcError(result, e.message); }
      }
      scope.addEventListener('input', update);
      scope.addEventListener('change', update);
      scope.addEventListener('submit', function (e) { e.preventDefault(); update(); });
      update();
    });
  }
  function csvButton(target, rows, headers) {
    var btn = document.querySelector('[data-csv]');
    if (!btn) return;
    btn._tcRows = rows; btn._tcHeaders = headers;
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', function () {
      rows = btn._tcRows; headers = btn._tcHeaders;
      var lines = [headers.join(',')].concat(rows.map(function (row) {
        return row.map(function (v) {
          var s = String(v);
          return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        }).join(',');
      }));
      var blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = target;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
  }
  function compareRows() {
    var f = {
      price: (document.querySelector('[data-field="price"]') || {}).value || '100',
      cat: (document.querySelector('[data-field="cat"]') || {}).value || 'general',
      rateMode: (document.querySelector('[data-field="rate-mode"]') || {}).value || 'combined'
    };
    var p = Number(f.price);
    if (!isFinite(p) || p < 0) return [];
    return D.allStates(p, f.cat, f.rateMode);
  }
  function initCompare() {
    var wrap = document.querySelector('[data-compare]');
    if (!wrap) return;
    fillCategories(wrap.querySelector('[data-field="cat"]'), 'general');
    var tbody = wrap.querySelector('[data-compare-body]');
    var search = wrap.querySelector('[data-search]');
    var sort = wrap.querySelector('[data-sort]');
    var n = wrap.querySelector('[data-count]');
    function render() {
      var rows = compareRows();
      if (search && search.value.trim()) {
        var q = search.value.trim().toLowerCase();
        rows = rows.filter(function (r) { return r.name.toLowerCase().indexOf(q) === 0 || r.code.toLowerCase() === q; });
      }
      if (sort) {
        if (sort.value === 'rate-desc') rows.sort(function (a, b) { return b.rate - a.rate; });
        else if (sort.value === 'name') rows.sort(function (a, b) { return a.name.localeCompare(b.name); });
        else rows.sort(function (a, b) { return a.total - b.total; });
      }
      tbody.innerHTML = '';
      rows.forEach(function (r, i) {
        var tr = document.createElement('tr');
        tr.className = 'border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
        tr.innerHTML = '<td class="py-2.5 px-2 text-slate-500">' + (i + 1) + '</td>' +
          '<td class="py-2.5 px-2"><a class="font-semibold text-sky-700 dark:text-sky-300 hover:underline" href="' +
          stateHref(r.code) + '">' + r.name + ' (' + r.code + ')</a></td>' +
          '<td class="py-2.5 px-2 text-right">' + pct(r.rate) + '</td>' +
          '<td class="py-2.5 px-2 text-right">' + money(r.tax) + '</td>' +
          '<td class="py-2.5 px-2 text-right font-bold">' + money(r.total) + '</td>' +
          '<td class="py-2.5 px-2 text-right text-xs text-slate-500">' + (r.exempt ? 'Exempt' : '\u2014') + '</td>';
        tbody.appendChild(tr);
      });
      if (n) n.textContent = rows.length + ' jurisdictions';
      csvButton('sales-tax-comparison.csv', rows.map(function (r) {
        return [r.code, r.name, (r.rate * 100).toFixed(2) + '%', r.tax.toFixed(2), r.total.toFixed(2), r.exempt ? 'Exempt' : 'Taxable'];
      }), ['Code', 'State', 'Rate', 'Tax', 'Total', 'Category status']);
    }
    wrap.addEventListener('input', render);
    wrap.addEventListener('change', render);
    render();
  }
  function stateHref(code) {
    if (location.pathname.indexOf('/states/') !== -1) return code === 'AL' ? 'alabama.html' : code.toLowerCase() + '.html';
    return 'states/' + (code === 'AL' ? 'alabama.html' : code.toLowerCase() + '.html');
  }
  function initStatesTable() {
    var wrap = document.querySelector('[data-states-table]');
    if (!wrap) return;
    var tbody = wrap.querySelector('[data-states-body]');
    var search = wrap.querySelector('[data-search]');
    var sort = wrap.querySelector('[data-sort]');
    var n = wrap.querySelector('[data-count]');
    function render() {
      var rows = D.STATES.slice();
      if (search && search.value.trim()) {
        var q = search.value.trim().toLowerCase();
        rows = rows.filter(function (s) { return s.name.toLowerCase().indexOf(q) >= 0 || s.code.toLowerCase() === q; });
      }
      if (sort) {
        if (sort.value === 'rate-desc') rows.sort(function (a, b) { return b.base - a.base; });
        else if (sort.value === 'name') rows.sort(function (a, b) { return a.name.localeCompare(b.name); });
        else rows.sort(function (a, b) { return a.base - b.base; });
      }
      tbody.innerHTML = '';
      rows.forEach(function (s) {
        var tr = document.createElement('tr');
        tr.className = 'border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
        tr.innerHTML = '<td class="py-2.5 px-2 font-bold">' + s.code + '</td>' +
          '<td class="py-2.5 px-2"><a class="text-sky-700 dark:text-sky-300 hover:underline" href="' + stateHref(s.code) + '">' + s.name + '</a></td>' +
          '<td class="py-2.5 px-2 text-right">' + pct(s.base) + '</td>' +
          '<td class="py-2.5 px-2 text-right">' + pct(s.localMin) + ' \u2013 ' + pct(s.localMax) + '</td>' +
          '<td class="py-2.5 px-2 text-xs">' + s.exemptText + '</td>' +
          '<td class="py-2.5 px-2 text-xs">' + s.deadline + '</td>';
        tbody.appendChild(tr);
      });
      if (n) n.textContent = rows.length + ' jurisdictions';
      csvButton('us-sales-tax-rates.csv', rows.map(function (s) {
        return [s.code, s.name, (s.base * 100).toFixed(2), (s.localMin * 100).toFixed(2), (s.localMax * 100).toFixed(2), s.exemptText, s.deadline];
      }), ['Code', 'State', 'Base rate %', 'Min local %', 'Max local %', 'Exemptions', 'Filing deadline']);
    }
    if (search) search.addEventListener('input', render);
    if (sort) sort.addEventListener('change', render);
    render();
  }
  function init() {
    fillCategories(document.querySelector('[data-global-cat]'), 'general');
    initCalc(); initCompare(); initStatesTable();
    document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
