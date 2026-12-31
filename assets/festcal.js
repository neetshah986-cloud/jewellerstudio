(function () {
  'use strict';
  var D = window.FESTCAL;
  if (!D) return;
  var Y = D.year;
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var TY = {
    a: 'Gold-buying day', f: 'Festival', g: 'Gifting and shopping', e: 'Eclipse',
    n: 'National day', s: 'State day', w: 'World day', m: 'Ekadashi, Purnima, Amavasya'
  };
  var ORDER = ['a', 'f', 'g', 'e', 'm', 'n', 's', 'w'];
  var LAYER_LABEL = { a: 'Gold-buying days', f: 'Festivals', g: 'Gifting and shopping', e: 'Eclipse', m: 'Ekadashi, Purnima, Amavasya', n: 'National days', s: 'State days', w: 'World days' };
  var PICKS = { a: 1, f: 1, g: 1, e: 1 };
  var SERV = D.serv;
  var LITE = { n: 1, s: 1, w: 1, m: 1 };

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pd(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dshort(i) { var d = pd(i); return d.getDate() + ' ' + MON[d.getMonth()].slice(0, 3); }
  function dlong(i) { var d = pd(i); return WD[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
  function short(n) { return n.split(/,| \(/)[0]; }
  function addDays(i, k) { var d = pd(i); d.setDate(d.getDate() + k); return iso(d); }

  var EV = D.ev, byDate = {}, ideasBy = {};
  EV.forEach(function (e) { (byDate[e.d] = byDate[e.d] || []).push(e); });
  D.ideas.forEach(function (x) { (ideasBy[x.d] = ideasBy[x.d] || []).push(x); });
  var RANK = {}; ORDER.forEach(function (t, i) { RANK[t] = i; });
  function sortEv(a, b) {
    var pa = a.p === 1 ? 0 : 1, pb = b.p === 1 ? 0 : 1;
    if (pa !== pb) return pa - pb;
    if (RANK[a.t] !== RANK[b.t]) return RANK[a.t] - RANK[b.t];
    return 0;
  }

  var S = { m: 0, sel: null, layers: { a: 1, f: 1, g: 1, e: 1, n: 1, s: 1, w: 1 }, reg: '', pf: 'all' };
  var today = new Date(), todayIso = iso(today);

  /* ---------- region matching ---------- */
  var regDef = null;
  function regionOk(e) {
    if (!S.reg) return true;
    if (e.p === 1) return true;
    var w = e.w;
    if (!w) return true;
    var w2 = w.replace(/West Bengal/g, 'WB').replace(/Uttar Pradesh/g, 'UPX');
    var geo = /\b(UPX|WB)\b/.test(w2), i;
    for (i = 0; !geo && i < D.geo.length; i++) { if (new RegExp('\\b' + D.geo[i].replace(/ /g, '\\s') + '\\b').test(w2)) { geo = true; } }
    var grp = /\b(North|South|East|West)\b/.test(w2);
    if (!geo && !grp) return true;
    var r = regDef;
    for (i = 0; i < r[1].length; i++) {
      var nm = r[1][i] === 'Uttar Pradesh' ? 'UPX' : (r[1][i] === 'West Bengal' ? 'WB' : r[1][i]);
      if (new RegExp('\\b' + nm.replace(/ /g, '\\s') + '\\b').test(w2)) return true;
    }
    for (i = 0; i < r[2].length; i++) { if (new RegExp('\\b' + r[2][i] + '\\b').test(w2)) return true; }
    return false;
  }
  function visible(e) { return (e.p === 1 || S.layers[e.t]) && regionOk(e); }
  function visOn(i) { return (byDate[i] || []).filter(visible).sort(sortEv); }
  function allVisible() { return EV.filter(visible); }

  /* ---------- stats and hero ---------- */
  function counts(t) { return EV.filter(function (e) { return e.t === t; }).length; }
  function renderStats() {
    var items = [
      [counts('a'), 'Pushya gold-buying days'], [counts('g'), 'Gifting and shopping dates'],
      [counts('f'), 'Festivals'], [EV.filter(function (e) { return e.t !== 'm'; }).length, 'Dates in total']
    ];
    $('fc-stats').innerHTML = items.map(function (x) { return '<div><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('');
  }
  function renderNext() {
    var peaks = EV.filter(function (e) { return e.p === 1; });
    var upcoming = peaks.filter(function (e) { return e.d >= todayIso; })[0];
    var cd = $('fc-cd');
    if (upcoming && todayIso.slice(0, 4) <= String(Y)) {
      var days = Math.round((pd(upcoming.d) - pd(todayIso)) / 86400000);
      cd.innerHTML = days === 0 ? '<b>Today</b> is ' + esc(short(upcoming.n)) + '.' : '<b>' + days + ' day' + (days === 1 ? '' : 's') + '</b> to go for ' + esc(short(upcoming.n)) + '.';
    }
  }

  /* ---------- year map ---------- */
  function renderMap() {
    var W = 1200, H = 336, X0 = 28, X1 = 1172, J1 = new Date(Y, 0, 1, 12);
    function X(i) { return X0 + (X1 - X0) * ((pd(i) - J1) / 86400000 + 0.5) / 365; }
    var NS = 'http://www.w3.org/2000/svg', out = [];
    var base = 152;
    out.push('<defs><linearGradient id="fcg" x1="0" x2="1"><stop offset="0" stop-color="#E0C27A" stop-opacity=".1"/><stop offset=".5" stop-color="#E0C27A"/><stop offset="1" stop-color="#E0C27A" stop-opacity=".1"/></linearGradient>' +
      '<linearGradient id="fcgem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1C9"/><stop offset=".5" stop-color="#E0C27A"/><stop offset="1" stop-color="#B48A3C"/></linearGradient></defs>');
    // month columns
    for (var m = 0; m < 12; m++) {
      var s = Y + '-' + ('0' + (m + 1)).slice(-2) + '-01';
      var x1 = X(s) - 1.6, nxt = m < 11 ? X(Y + '-' + ('0' + (m + 2)).slice(-2) + '-01') - 1.6 : X1 + 1.6;
      out.push('<rect class="mc' + (m % 2 ? ' alt' : '') + '" x="' + x1.toFixed(1) + '" y="118" width="' + (nxt - x1).toFixed(1) + '" height="184"/>');
      out.push('<text class="mn" x="' + ((x1 + nxt) / 2).toFixed(1) + '" y="322" text-anchor="middle">' + MON[m].slice(0, 3).toUpperCase() + '</text>');
    }
    out.push('<line class="yl" x1="' + X0 + '" x2="' + X1 + '" y1="' + base + '" y2="' + base + '"/>');
    // festival dots (density texture)
    EV.forEach(function (e) {
      if (e.t === 'f' && !e.p) { out.push('<circle class="fd" cx="' + X(e.d).toFixed(1) + '" cy="' + (base + 22) + '" r="2.6"/>'); }
    });
    // gifting
    EV.forEach(function (e) {
      if (e.t === 'g') { var x = X(e.d); out.push('<g class="mk mk-g" tabindex="0" role="button" data-d="' + e.d + '" aria-label="' + esc(short(e.n) + ', ' + dshort(e.d)) + '"><title>' + esc(short(e.n) + ', ' + dshort(e.d)) + '</title><rect x="' + (x - 4.5).toFixed(1) + '" y="' + (base + 36) + '" width="9" height="9" rx="2"/></g>'); }
    });
    // bands
    var rowY = { 1: 202, 2: 226, 3: 250 };
    D.bands.forEach(function (b) {
      var x1 = X(b.s) - 1.5, x2 = X(b.e) + 1.5, w = x2 - x1, y = rowY[b.r];
      out.push('<rect class="bd bd-' + b.k + '" x="' + x1.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="18" rx="9"/>');
      var tw = b.n.length * 5.6 + 16;
      if (w > tw) out.push('<text class="bt" x="' + ((x1 + x2) / 2).toFixed(1) + '" y="' + (y + 12.5) + '" text-anchor="middle">' + esc(b.n) + '</text>');
      else if (b.n === 'Pitru Paksha' || b.n === 'Sharad Navratri') out.push('<text class="bt out" x="' + (x1 - 6).toFixed(1) + '" y="' + (y + 12.5) + '" text-anchor="end">' + esc(b.n) + '</text>');
      else out.push('<text class="bt out" x="' + (x2 + 6).toFixed(1) + '" y="' + (y + 12.5) + '">' + esc(b.n) + '</text>');
    });
    // labels with leader lines
    var LY = { 1: 40, 2: 66, 3: 92 };
    D.map.forEach(function (L) {
      var x = X(L[0]), y = LY[L[3]], peak = L[5];
      out.push('<line class="ll' + (peak ? ' fpk' : '') + '" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + (y + 6) + '" y2="' + (base - (peak ? 14 : 8)) + '"/>');
      out.push('<text class="lt' + (peak ? ' fpk' : '') + '" x="' + x.toFixed(1) + '" y="' + y + '" text-anchor="' + L[4] + '">' + esc(L[2]) + '</text>');
    });
    // gold days (diamonds) and peak gems
    EV.forEach(function (e) {
      if (e.t !== 'a' && e.p !== 1 && e.p !== 2) return;
      var x = X(e.d), r = e.p === 1 ? 15 : (e.t === 'a' ? 8 : 6);
      var pts = x + ',' + (base - r) + ' ' + (x + r) + ',' + base + ' ' + x + ',' + (base + r) + ' ' + (x - r) + ',' + base;
      var cls = e.p === 1 ? 'mk mk-p' : (e.t === 'a' ? 'mk mk-a' : 'mk mk-t');
      var nm = short(e.n) + ', ' + dshort(e.d);
      out.push('<g class="' + cls + '" tabindex="0" role="button" data-d="' + e.d + '" aria-label="' + esc(nm) + '"><title>' + esc(nm) + '</title><polygon points="' + pts + '"/>' +
        (e.p === 1 ? '<polyline class="fc" points="' + (x - r) + ',' + base + ' ' + (x + r) + ',' + base + '"/><polyline class="fc" points="' + x + ',' + (base - r) + ' ' + x + ',' + (base + r) + '"/>' : '') + '</g>');
    });
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" xmlns="' + NS + '" focusable="false">' + out.join('') + '</svg>';
    $('fc-map').innerHTML = svg;
    $('fc-map').addEventListener('click', mapPick);
    $('fc-map').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { mapPick(ev); ev.preventDefault(); } });
    $('fc-legend').innerHTML =
      '<li><i class="lg lg-p"></i>Biggest gold days</li><li><i class="lg lg-a"></i>Pushya gold-buying day</li><li><i class="lg lg-t"></i>Traditional buying day</li>' +
      '<li><i class="lg lg-g"></i>Gifting date</li><li><i class="lg lg-f"></i>Festival</li><li><i class="lg lg-q"></i>Quiet buying stretch</li><li><i class="lg lg-r"></i>Festival season</li>';
  }
  function mapPick(ev) {
    var t = ev.target; while (t && t !== document && !(t.getAttribute && t.getAttribute('data-d'))) t = t.parentNode;
    if (t && t.getAttribute) { select(t.getAttribute('data-d'), true); }
  }

  /* ---------- controls ---------- */
  function renderLayers() {
    var h = '';
    ORDER.forEach(function (t) {
      var n = EV.filter(function (e) { return e.t === t && regionOk(e); }).length;
      h += '<button type="button" class="fc-l t-' + t + '" data-t="' + t + '" aria-pressed="' + (S.layers[t] ? 'true' : 'false') + '"><i class="sh"></i>' + esc(LAYER_LABEL[t]) + '<em>' + n + '</em></button>';
    });
    $('fc-layers').innerHTML = h;
  }
  function renderRegions() {
    var sel = $('fc-reg');
    D.regions.forEach(function (r) { var o = document.createElement('option'); o.value = r[0]; o.textContent = r[0]; sel.appendChild(o); });
  }

  /* ---------- month tabs ---------- */
  function renderTabs() {
    var h = '';
    for (var m = 0; m < 12; m++) {
      var pre = Y + '-' + ('0' + (m + 1)).slice(-2);
      var gold = EV.filter(function (e) { return e.d.indexOf(pre) === 0 && (e.t === 'a' || e.p === 1) && visible(e); }).length;
      h += '<button type="button" role="tab" class="fc-mt-b' + (m === S.m ? ' on' : '') + '" data-m="' + m + '" aria-selected="' + (m === S.m) + '">' + MON[m].slice(0, 3) + (gold ? '<i class="gd">' + gold + '</i>' : '') + '</button>';
    }
    $('fc-months').innerHTML = h;
  }

  /* ---------- calendar grid ---------- */
  function renderGrid() {
    var m = S.m, first = new Date(Y, m, 1, 12), nd = new Date(Y, m + 1, 0).getDate(), lead = first.getDay();
    var h = '', i, k;
    for (i = 0; i < lead; i++) h += '<span class="fc-d pad" aria-hidden="true"></span>';
    for (i = 1; i <= nd; i++) {
      var d = Y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + i).slice(-2), list = visOn(d), dow = (lead + i - 1) % 7;
      var cls = 'fc-d' + (dow === 0 ? ' sun' : '') + (d === todayIso ? ' today' : '') + (d === S.sel ? ' sel' : '');
      var hol = list.some(function (e) { return e.g === 'G'; });
      var hasPeak = list.some(function (e) { return e.p === 1; }), hasGold = list.some(function (e) { return e.t === 'a'; });
      var quiet = list.some(function (e) { return e.q; });
      if (hasPeak) cls += ' peak'; else if (hasGold) cls += ' gold'; else if (quiet) cls += ' quiet';
      if (list.length) cls += ' has';
      var chips = '', max = 3;
      for (k = 0; k < list.length && k < max; k++) {
        var e = list[k];
        chips += '<span class="fch t-' + e.t + (e.p === 1 ? ' fpk' : '') + (LITE[e.t] ? ' lite' : '') + '"><i class="sh"></i><b>' + esc(short(e.n)) + '</b></span>';
      }
      if (list.length > max) chips += '<span class="fmore">+' + (list.length - max) + ' more</span>';
      var lab = dlong(d) + (list.length ? ': ' + list.map(function (e) { return short(e.n); }).join(', ') : '');
      h += '<button type="button" class="' + cls + '" data-d="' + d + '" aria-label="' + esc(lab) + '"' + (d === S.sel ? ' aria-pressed="true"' : '') + '><span class="n">' + i + (hol ? '<small class="hol">Holiday</small>' : '') + '</span><span class="chs">' + chips + '</span></button>';
    }
    $('fc-grid').innerHTML = h;
    $('fc-mtitle').textContent = MON[m] + ' ' + Y;
    var inM = allVisible().filter(function (e) { return e.d.slice(5, 7) === ('0' + (m + 1)).slice(-2); });
    var g = inM.filter(function (e) { return e.t === 'a' || e.p === 1; }).length, f = inM.filter(function (e) { return e.t === 'f'; }).length, gi = inM.filter(function (e) { return e.t === 'g'; }).length;
    var bits = []; if (g) bits.push(g + ' gold day' + (g > 1 ? 's' : '')); if (f) bits.push(f + ' festival' + (f > 1 ? 's' : '')); if (gi) bits.push(gi + ' gifting date' + (gi > 1 ? 's' : ''));
    $('fc-msum').textContent = bits.length ? bits.join(' · ') : 'Nothing on the selected layers this month';
    $('fc-prev').disabled = m === 0; $('fc-next').disabled = m === 11;
  }

  /* ---------- day panel ---------- */
  function badges(e) {
    var b = '';
    if (e.g === 'G') b += '<span class="bg g1">Central govt holiday</span>';
    if (e.g === 'R') b += '<span class="bg g2">Restricted holiday</span>';
    if (e.c === 'Dates differ') b += '<span class="bg w">Date differs by region</span>';
    if (e.c === 'Moon sighting') b += '<span class="bg w">Depends on moon sighting</span>';
    if (e.c === 'Confirm date') b += '<span class="bg w">Confirm the date</span>';
    if (e.q) b += '<span class="bg q">Quiet day, no festive greeting</span>';
    return b;
  }
  function evCard(e) {
    return '<li class="fc-ev t-' + e.t + (e.p === 1 ? ' fpk' : '') + '"><div class="eh"><span class="tg"><i class="sh"></i>' + esc(e.p === 1 ? 'Biggest gold day' : (e.p === 2 ? 'Traditional buying day' : TY[e.t])) + '</span></div>' +
      '<h4>' + esc(e.n) + '</h4>' + (badges(e) ? '<div class="bgs">' + badges(e) + '</div>' : '') +
      (e.w ? '<p class="wh"><b>Where:</b> ' + esc(e.w) + '</p>' : '') + (e.o ? '<p class="nt">' + esc(e.o) + '</p>' : '') + '</li>';
  }
  function ideaCard(x) {
    var s = (x.s || []).map(function (k) { return '<a href="' + SERV[k][1] + '">' + esc(SERV[k][0]) + '</a>'; }).join('');
    return '<div class="fc-idea"><p class="ik">Campaign idea · start by ' + esc(dshort(addDays(x.d, -x.l))) + '</p><p>' + esc(x.x) + '</p>' + (s ? '<p class="sv">Need help? ' + s + '</p>' : '') + '</div>';
  }
  function renderPanel() {
    var P = $('fc-panel');
    if (S.sel) {
      var list = visOn(S.sel), hidden = (byDate[S.sel] || []).length - list.length, h = '<p class="fpk-d">' + esc(dlong(S.sel)) + '</p>';
      if (!list.length) h += '<p class="empty">No dates on the selected layers' + (hidden ? ', but ' + hidden + ' hidden by your filters.' : '.') + '</p>';
      else h += '<ul class="evs">' + list.map(evCard).join('') + '</ul>';
      if (hidden && list.length) h += '<p class="hid">' + hidden + ' more hidden by your filters.</p>';
      if (hidden) h += '<button type="button" class="lnk" id="fc-showall">Show everything</button>';
      (ideasBy[S.sel] || []).forEach(function (x) { h += ideaCard(x); });
      h += '<button type="button" class="lnk" id="fc-clear">Back to month highlights</button>';
      P.innerHTML = h;
      var sa = $('fc-showall'); if (sa) sa.onclick = function () { ORDER.forEach(function (t) { S.layers[t] = 1; }); S.reg = ''; $('fc-reg').value = ''; redraw(); };
      $('fc-clear').onclick = function () { S.sel = null; syncHash(); redraw(); };
    } else {
      var pre = Y + '-' + ('0' + (S.m + 1)).slice(-2);
      var key = allVisible().filter(function (e) { return e.d.indexOf(pre) === 0 && (e.p === 1 || e.t === 'a' || e.t === 'g'); });
      var have = {}; key.forEach(function (e) { have[e.d] = 1; });
      var MAPT = { gold: 'a', gift: 'g', fest: 'f', season: 'f' };
      D.ideas.forEach(function (x) { if (x.d.indexOf(pre) === 0 && !have[x.d]) { have[x.d] = 1; key.push({ d: x.d, n: x.t, t: MAPT[x.c] }); } });
      key.sort(function (p, q) { return p.d < q.d ? -1 : (p.d > q.d ? 1 : 0); });
      var seen = {}, h2 = '<p class="fpk-d">' + MON[S.m] + ' highlights</p>';
      key = key.filter(function (e) { var k = e.d + e.n; if (seen[k]) return false; seen[k] = 1; return true; });
      if (!key.length) h2 += '<p class="empty">No gold or gifting dates this month. Pick a day to see what else is on.</p>';
      else h2 += '<ul class="hl">' + key.map(function (e) {
        return '<li><button type="button" data-d="' + e.d + '" class="t-' + e.t + (e.p === 1 ? ' fpk' : '') + '"><span class="fdd">' + esc(dshort(e.d)) + '</span><span class="nm"><i class="sh"></i>' + esc(short(e.n)) + '</span></button></li>';
      }).join('') + '</ul>';
      h2 += '<p class="hint">Click any day on the calendar for details, regional dates and a campaign idea.</p>';
      P.innerHTML = h2;
    }
  }

  /* ---------- plan ahead ---------- */
  var PF = [['all', 'All'], ['gold', 'Gold days'], ['gift', 'Gifting'], ['fest', 'Festival greetings'], ['season', 'Seasons']];
  function renderPlan() {
    $('fc-pf').innerHTML = PF.map(function (p) { return '<button type="button" class="fc-l pf" data-pf="' + p[0] + '" aria-pressed="' + (S.pf === p[0]) + '">' + p[1] + '</button>'; }).join('');
    var h = '';
    D.ideas.forEach(function (x) {
      if (S.pf !== 'all' && x.c !== S.pf) return;
      var st = addDays(x.d, -x.l), d = pd(x.d), past = todayIso.slice(0, 4) === String(Y) && st < todayIso;
      var s = (x.s || []).map(function (k) { return '<a href="' + SERV[k][1] + '">' + esc(SERV[k][0]) + '</a>'; }).join('');
      var lbl = { gold: 'Gold day', gift: 'Gifting', fest: 'Festival', season: 'Season' }[x.c];
      h += '<article class="fc-pc c-' + x.c + (past ? ' past' : '') + '"><button type="button" class="dt" data-d="' + x.d + '" aria-label="Open ' + esc(dshort(x.d)) + ' in the calendar"><b>' + d.getDate() + '</b><span>' + MON[d.getMonth()].slice(0, 3) + '</span></button>' +
        '<div class="bd"><p class="fct">' + lbl + '</p><h3>' + esc(x.t) + '</h3><p>' + esc(x.x) + '</p><p class="by"><b>Start by ' + esc(dshort(st)) + '</b> <span>(' + x.l + ' days before)</span></p>' + (s ? '<p class="sv">' + s + '</p>' : '') + '</div></article>';
    });
    $('fc-pl').innerHTML = h;
  }

  /* ---------- actions ---------- */
  function syncHash() {
    try { if (S.sel) history.replaceState(null, '', '#' + S.sel); else history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  }
  function select(d, scroll) {
    if (d.slice(0, 4) !== String(Y)) return;
    S.sel = d; S.m = +d.slice(5, 7) - 1; syncHash(); redraw();
    if (scroll) {
      var c = $('fc-cal'); if (c && c.scrollIntoView) c.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  function redraw() { renderLayers(); renderTabs(); renderGrid(); renderPanel(); }

  function download(name, mime, text) {
    var b = new Blob([text], { type: mime }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 500);
  }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function fold(l) { var o = []; while (l.length > 74) { o.push(l.slice(0, 74)); l = ' ' + l.slice(74); } o.push(l); return o.join('\r\n'); }
  function makeIcs() {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jeweller Studio//Festival Calendar ' + Y + '//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Jewellery festival calendar ' + Y];
    var stamp = '20261231T000000Z';
    allVisible().forEach(function (e, i) {
      var d = e.d.replace(/-/g, ''), nx = addDays(e.d, 1).replace(/-/g, '');
      var desc = [TY[e.t], e.w ? 'Where: ' + e.w : '', e.o || ''].filter(Boolean).join('. ');
      L.push('BEGIN:VEVENT', 'UID:' + d + '-' + i + '@jewellerstudio.com', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + nx,
        fold('SUMMARY:' + icsEsc(e.n)), fold('DESCRIPTION:' + icsEsc(desc)), 'TRANSP:TRANSPARENT', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n');
  }
  function csvq(s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function makeCsv() {
    var rows = [['Date', 'Day', 'Event', 'Type', 'Where', 'Note']];
    allVisible().forEach(function (e) { rows.push([e.d, WD[pd(e.d).getDay()], e.n, TY[e.t], e.w || 'All India', e.o || '']); });
    return '\ufeff' + rows.map(function (r) { return r.map(csvq).join(','); }).join('\r\n');
  }
  function track(n) { try { if (window.gtag) window.gtag('event', n); } catch (e) { } }

  /* ---------- search ---------- */
  function doSearch() {
    var q = $('fc-q').value.trim().toLowerCase(), box = $('fc-sr');
    if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
    var res = EV.filter(function (e) { return e.n.toLowerCase().indexOf(q) > -1; }).slice(0, 8);
    box.innerHTML = res.length ? res.map(function (e) { return '<li><button type="button" data-d="' + e.d + '"><b>' + esc(dshort(e.d)) + '</b> ' + esc(short(e.n)) + '</button></li>'; }).join('') : '<li class="none">No match. Try a shorter word.</li>';
    box.hidden = false;
  }

  /* ---------- wire up ---------- */
  function init() {
    renderStats(); renderNext(); renderMap(); renderRegions(); renderPlan();
    var h = location.hash.replace('#', '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(h) && h.slice(0, 4) === String(Y)) { S.sel = h; S.m = +h.slice(5, 7) - 1; }
    else if (todayIso.slice(0, 4) === String(Y)) S.m = today.getMonth();
    redraw();
    $('fc-layers').addEventListener('click', function (ev) {
      var b = ev.target.closest('.fc-l'); if (!b) return; var t = b.getAttribute('data-t');
      S.layers[t] = S.layers[t] ? 0 : 1; redraw();
    });
    $('fc-p0').onclick = function () { S.layers = { a: 1, f: 1, g: 1, e: 1, n: 1, s: 1, w: 1 }; redraw(); };
    $('fc-p1').onclick = function () { S.layers = { a: 1, f: 1, g: 1, e: 1 }; redraw(); };
    $('fc-p2').onclick = function () { ORDER.forEach(function (t) { S.layers[t] = 1; }); redraw(); };
    $('fc-reg').onchange = function () {
      S.reg = this.value; regDef = null;
      D.regions.forEach(function (r) { if (r[0] === S.reg) regDef = r; });
      if (!regDef) S.reg = ''; redraw();
    };
    $('fc-months').addEventListener('click', function (ev) { var b = ev.target.closest('.fc-mt-b'); if (!b) return; S.m = +b.getAttribute('data-m'); S.sel = null; syncHash(); redraw(); });
    $('fc-prev').onclick = function () { if (S.m > 0) { S.m--; S.sel = null; syncHash(); redraw(); } };
    $('fc-next').onclick = function () { if (S.m < 11) { S.m++; S.sel = null; syncHash(); redraw(); } };
    $('fc-grid').addEventListener('click', function (ev) {
      var b = ev.target.closest('.fc-d'); if (!b || !b.getAttribute('data-d')) return;
      S.sel = b.getAttribute('data-d'); syncHash(); redraw();
      if (window.matchMedia && window.matchMedia('(max-width:900px)').matches) { var p = $('fc-panel'); if (p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    });
    $('fc-panel').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-d]'); if (b) select(b.getAttribute('data-d'), false); });
    $('fc-pf').addEventListener('click', function (ev) { var b = ev.target.closest('.pf'); if (!b) return; S.pf = b.getAttribute('data-pf'); renderPlan(); });
    $('fc-pl').addEventListener('click', function (ev) { var b = ev.target.closest('button.dt'); if (b) select(b.getAttribute('data-d'), true); });
    $('fc-q').addEventListener('input', doSearch);
    $('fc-q').addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { $('fc-sr').hidden = true; } });
    $('fc-sr').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-d]'); if (!b) return; $('fc-sr').hidden = true; $('fc-q').value = ''; select(b.getAttribute('data-d'), true); });
    document.addEventListener('click', function (ev) { if (!ev.target.closest('.fc-f')) $('fc-sr').hidden = true; });
    $('fc-ics').onclick = function () { download('jewellery-festival-calendar-' + Y + '.ics', 'text/calendar;charset=utf-8', makeIcs()); track('festival_calendar_ics'); };
    $('fc-csv').onclick = function () { download('jewellery-festival-calendar-' + Y + '.csv', 'text/csv;charset=utf-8', makeCsv()); track('festival_calendar_csv'); };
    window.addEventListener('hashchange', function () {
      var x = location.hash.replace('#', '');
      if (/^\d{4}-\d{2}-\d{2}$/.test(x) && x !== S.sel && x.slice(0, 4) === String(Y)) { S.sel = x; S.m = +x.slice(5, 7) - 1; redraw(); }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
