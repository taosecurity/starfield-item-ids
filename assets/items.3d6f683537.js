(function () {
  var D = JSON.parse(document.getElementById('items-data').textContent);
  var files = D.files, groups = D.groups, items = D.items;
  var q = document.getElementById('q'), src = document.getElementById('src'), cnt = document.getElementById('qty');
  var KEY = 'sfid-prefixes';
  var prefix = {};
  function defaults() { files.forEach(function (f) { prefix[f.file] = f.def; }); }
  defaults();
  var byFile = {}; files.forEach(function (f) { byFile[f.file] = f; });
  // saved prefixes: keep only well-formed ones for files this page knows (anything else is ignored)
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (saved && typeof saved === 'object') Object.keys(saved).forEach(function (k) {
      var v = saved[k];
      if (byFile[k] && typeof v === 'string' && valid(byFile[k], v.toUpperCase())) prefix[k] = v.toUpperCase();
    });
  } catch (e) {}
  // store only the prefixes the reader changed, so a later build's new defaults still reach them
  function store() {
    var out = {}, any = false;
    files.forEach(function (f) { if (prefix[f.file] !== f.def) { out[f.file] = prefix[f.file]; any = true; } });
    try { if (any) localStorage.setItem(KEY, JSON.stringify(out)); else localStorage.removeItem(KEY); } catch (err) {}
  }
  function gameId(it) {
    var f = byFile[it[2]], p = (prefix[it[2]] || '').toUpperCase();
    var digits = f.kind === 'medium' ? 4 : f.kind === 'light' ? 3 : 6;
    var local = it[3].toString(16).toUpperCase();
    while (local.length < digits) local = '0' + local;
    return p + local;
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hl(text, terms) {
    var low = text.toLowerCase(), i = 0, out = '';
    // lowercasing can change a string's length (e.g. U+0130): then match positions don't fit, so skip highlighting
    if (!terms.length || low.length !== text.length) return esc(text);
    while (i < text.length) {
      var best = -1, len = 0;
      terms.forEach(function (t) { var j = low.indexOf(t, i); if (j >= 0 && (best < 0 || j < best || (j === best && t.length > len))) { best = j; len = t.length; } });
      if (best < 0) { out += esc(text.slice(i)); break; }
      out += esc(text.slice(i, best)) + '<mark>' + esc(text.slice(best, best + len)) + '</mark>';
      i = best + len;
    }
    return out;
  }
  // item: [name, edid, file, local, kind, groupIndex, popular]
  function render() {
    var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean), want = src.value, total = 0;
    var n = parseInt(cnt.value, 10); if (!(n > 0)) n = 1;
    // rows[group][source] = list of <tr>; each group is drawn as Main game, then each add-on
    var popular = [];
    var rows = {}; groups.forEach(function (g) { rows[g.id] = {}; D.srcs.forEach(function (s) { rows[g.id][s.id] = []; }); });
    items.forEach(function (it) {
      var f = byFile[it[2]];
      if (want && f.src !== want) return;
      var id = gameId(it);
      var hay = (it[0] + ' ' + it[1] + ' ' + id + ' ' + it[4] + ' ' + f.label).toLowerCase();
      for (var t = 0; t < terms.length; t++) if (hay.indexOf(terms[t]) < 0) return;
      var g = groups[it[5]];
      var cmd = g.cmd === 'amod' ? 'amod ' + id : 'player.additem ' + id + (n > 1 ? ' ' + n : '');
      var lo = f.kind !== 'full' || f.src !== 'base' ? ' <span class="tag lo" title="This ID depends on your load order: see Your load order">load order</span>' : '';
      var tr = '<tr><td>' + hl(it[0], terms) + '</td>' +
        '<td class="id"><button class="cp" data-c="' + esc(id) + '" title="Copy the ID">' + hl(id, terms) + '</button>' + lo + '</td>' +
        '<td class="cmd"><button class="cp" data-c="' + esc(cmd) + '" title="Copy the command">' + esc(cmd) + '</button></td>' +
        '<td>' + hl(it[4], terms) + '</td><td>' + esc(f.label) + '</td><td class="ed">' + hl(it[1], terms) + '</td></tr>';
      rows[g.id][f.src].push(tr);
      if (it[6]) popular.push([it[0].toLowerCase(), f.src, tr]);
      if (g.id !== 'popular') total++;
    });
    // Most popular collects rows from every group, so sort it by name here
    popular.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
    popular.forEach(function (p) { rows.popular[p[1]].push(p[2]); });
    groups.forEach(function (g) {
      var sec = document.getElementById(g.id), html = [], n = 0;
      D.srcs.forEach(function (s) {
        var list = rows[g.id][s.id];
        if (!list.length) return;
        n += list.length;
        html.push('<tr class="sub"><th colspan="6">' + esc(s.label) + ' <small>' + list.length.toLocaleString() + '</small></th></tr>');
        html.push(list.join(''));
      });
      sec.hidden = n === 0;
      sec.querySelector('tbody').innerHTML = html.join('');
      sec.querySelector('h2 small').textContent = n === g.n ? g.n.toLocaleString() + ' items' : n.toLocaleString() + ' of ' + g.n.toLocaleString() + ' items';
      var link = document.querySelector('.toc a[href="#' + g.id + '"]');
      link.querySelector('span').textContent = n.toLocaleString();
      link.classList.toggle('none', n === 0);
    });
    document.getElementById('count').textContent = total.toLocaleString() + (total === 1 ? ' item' : ' items');
    document.getElementById('nomatch').hidden = total > 0;
  }
  var timer;
  function later() { clearTimeout(timer); timer = setTimeout(render, 120); }
  q.addEventListener('input', later);
  document.getElementById('qclear').addEventListener('click', function () {   // the Clear button
    q.value = ''; q.dispatchEvent(new Event('input')); q.focus();
  });
  src.addEventListener('change', render);
  cnt.addEventListener('input', later);
  document.addEventListener('keydown', function (e) {
    var a = document.activeElement;
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (a && (a === q || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return;
    e.preventDefault(); q.focus();
  });
  // click to copy
  var toast = document.getElementById('toast'), tt;
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button.cp'); if (!b) return;
    var text = b.dataset.c;
    function say(msg) { toast.textContent = msg; toast.hidden = false; clearTimeout(tt); tt = setTimeout(function () { toast.hidden = true; }, 1600); }
    function done() { say('Copied: ' + text); }
    function fallback() {
      // off-screen, read-only box so selecting it doesn't scroll the page or open a keyboard
      var ta = document.createElement('textarea'), ok = false; ta.value = text; ta.readOnly = true;
      ta.className = 'offscreen';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      say(ok ? 'Copied: ' + text : 'Copy failed. Select and copy: ' + text);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  });
  // Your load order: one prefix box per add-on file
  var lo = document.getElementById('lo-rows');
  function drawLo() {
    lo.innerHTML = files.filter(function (f) { return f.n > 0 && !(f.src === 'base'); }).map(function (f) {
      var hint = f.kind === 'medium' ? 'FD + 2 hex digits' : f.kind === 'light' ? 'FE + 3 hex digits' : '2 hex digits';
      return '<tr><td><code>' + esc(f.file) + '</code></td><td>' + esc(f.label) + '</td><td>' + esc(f.kind) + '</td>' +
        '<td><span class="pfxcell"><input class="pfx' + (prefix[f.file] !== f.def ? ' changed' : '') + '" data-f="' + esc(f.file) + '" value="' + esc(prefix[f.file]) +
        '" maxlength="' + (f.kind === 'medium' ? 4 : f.kind === 'light' ? 5 : 2) +
        '" spellcheck="false" title="Type your prefix and press Enter" aria-label="Prefix for ' + esc(f.file) + ' (editable)"> <small>' + hint +
        (prefix[f.file] !== f.def ? ' &middot; changed (default ' + esc(f.def) + ')' : '') + '</small></span></td>' +
        '<td class="num">' + f.n.toLocaleString() + '</td></tr>';
    }).join('');
  }
  function valid(f, v) {
    return f.kind === 'medium' ? /^FD[0-9A-F]{2}$/.test(v) : f.kind === 'light' ? /^FE[0-9A-F]{3}$/.test(v) : /^[0-9A-F]{2}$/.test(v) && v !== 'FD' && v !== 'FE';
  }
  lo.addEventListener('change', function (e) {
    var i = e.target.closest('input.pfx'); if (!i) return;
    var f = byFile[i.dataset.f], v = i.value.trim().toUpperCase();
    if (!valid(f, v)) { i.classList.add('bad'); return; }
    i.classList.remove('bad'); prefix[f.file] = v;
    store();
    drawLo(); render();
  });
  document.getElementById('lo-reset').addEventListener('click', function () {
    defaults(); try { localStorage.removeItem(KEY); } catch (err) {} drawLo(); render();
  });
  drawLo();
  // fold-away boxes (the menu highlight is the house kit's script, below), remembered in this browser
  document.querySelectorAll('details.fold').forEach(function (d) {
    var hint = d.querySelector('.ovhint');
    function setHint() { hint.textContent = d.open ? 'click to hide' : 'click to show ' + d.dataset.what; }
    try { if (localStorage.getItem(d.dataset.key) === 'closed') d.open = false; } catch (e) {}
    setHint();
    d.addEventListener('toggle', function () {
      setHint();
      try { localStorage.setItem(d.dataset.key, d.open ? 'open' : 'closed'); } catch (e) {}
    });
    // any link to this section (menu or text) opens it
    document.querySelectorAll('a[href="#' + d.parentNode.id + '"]').forEach(function (link) {
      link.addEventListener('click', function () { d.open = true; });
    });
  });
  render();
})();
