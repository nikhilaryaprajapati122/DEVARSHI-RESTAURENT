/* Front page: welcome + table detection from the QR link (?t=12 or #t12) + confetti */
(function () {
  "use strict";
  var A = window.AU, $ = A.$, $$ = A.$$, S = A.S, TABLES = 16, sel = 0;
  function tableFromUrl() { var m = /[?&]t=(\d{1,3})/.exec(location.search) || /#t(?:able)?-?(\d{1,3})/i.exec(location.hash); return m ? +m[1] : 0; }
  var qt = +window.DEV_TABLE || tableFromUrl();
  if (qt >= 1 && qt <= 99) { $('#tbinfo').innerHTML = '<span class="okchip">✓</span> <b>Table ' + qt + '</b> detected from your QR code'; $('#tselw').style.display = 'none'; }
  else { qt = 0; $('#tbinfo').innerHTML = '<span class="mu">No table QR detected — please pick your table below.</span>'; }
  $('#tgrid').innerHTML = Array.apply(0, Array(TABLES)).map(function (_, i) { return '<button type="button" class="tbtn" data-t="' + (i + 1) + '" aria-label="Table ' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('');
  $('#tgrid').onclick = function (e) { var b = e.target.closest('.tbtn'); if (!b) return; sel = +b.dataset.t; $$('.tbtn').forEach(function (x) { x.classList.toggle('on', x === b); }); $('#tbinfo').innerHTML = '<span class="okchip">✓</span> <b>Table ' + sel + '</b> selected'; };
  $('#gm').onclick = function () { S.guests = Math.max(1, S.guests - 1); $('#gc').textContent = S.guests; };
  $('#gp').onclick = function () { S.guests = Math.min(12, S.guests + 1); $('#gc').textContent = S.guests; };
  function enter(auto) {
    S.table = qt || sel; if (!S.table) { A.toast('Please choose your table first'); return; } S.name = auto ? (function () { try { return localStorage.getItem('devarshi_name') || ''; } catch (e) { return ''; } })() : $('#wn').value.trim().slice(0, 24); $('#tblChip').textContent = 'Table ' + S.table;
    window.DB.update(function (db) { db.seated[S.table] = { name: S.name, guests: S.guests, t: Date.now(), sid: S.sid }; });
    $('#front').classList.remove('on'); $('#main').classList.add('on'); $('#splash').classList.remove('on'); A.go('home'); A.toast('Welcome to Devarshi' + (S.name ? ', ' + S.name : '') + ' 🙏');
  }
  $('#enter').onclick = function () { enter(false); };
  // a table QR opens the restaurant instantly — no form, no scanner screen
  if (qt) { $('#splash').classList.add('on'); $('#splt').textContent = 'Welcome — Table ' + qt; var tm = setTimeout(function () { enter(true); }, 1700); $('#splash').onclick = function () { clearTimeout(tm); enter(true); }; }
  // liquid blob that follows the pointer on the front page
  var mb = $('#mouseblob'), tx = innerWidth / 2, ty = innerHeight / 2, cx = tx, cy = ty;
  addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
  (function f() { cx += (tx - cx) * .08; cy += (ty - cy) * .08; if (mb && $('#front').classList.contains('on')) mb.style.transform = 'translate(' + (cx - 80).toFixed(0) + 'px,' + (cy - 80).toFixed(0) + 'px)'; requestAnimationFrame(f); })();
  // confetti
  var cf = $('#cf'), cx2 = cf.getContext('2d'), P = [], run = false;
  A.confetti = function () { cf.width = cf.offsetWidth; cf.height = cf.offsetHeight; for (var i = 0; i < 90; i++) P.push({ x: cf.width / 2, y: cf.height * .4, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 3, c: ['#d4af37', '#f3d98b', '#e0607e', '#fff'][i % 4], r: Math.random() * 5 + 3, l: 1 }); if (!run) { run = true; requestAnimationFrame(tick); } };
  function tick() { cx2.clearRect(0, 0, cf.width, cf.height); P.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.l -= .012; cx2.globalAlpha = Math.max(p.l, 0); cx2.fillStyle = p.c; cx2.fillRect(p.x, p.y, p.r, p.r * 1.6); }); P = P.filter(function (p) { return p.l > 0; }); if (P.length) requestAnimationFrame(tick); else { run = false; cx2.clearRect(0, 0, cf.width, cf.height); } }
})();
