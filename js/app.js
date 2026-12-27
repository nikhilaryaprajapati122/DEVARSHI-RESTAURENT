(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var D = window.AU_DATA, DB = window.DB, BASE = D.MENU, M = [];
  var S = { table: null, name: '', guests: 2, veg: false, cart: {}, notes: {}, spice: {}, fav: {}, coupon: '', tip: 0, tipP: 0, svc: true, orders: [], paid: false, cat: 0, q: '', vegOnly: false, offOnly: false, billSeen: false, view: 'home', sid: 'g' + Math.random().toString(36).slice(2, 8), prize: null, spun: false, billCalled: false };
  window.AU = { S: S, $: $, $$: $$, DB: DB }; var A = window.AU;
  DB.init(function () { A.applyMenu(); A.sync(); if (S.view === 'home') A.render_home(); });
  A.money = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  A.price = function (it) { return Math.round(it.p * (1 - (it.off || 0) / 100)); };
  A.item = function (id) { return M.filter(function (m) { return m.id === id; })[0]; };
  A.toast = function (m) { var d = document.createElement('div'); d.className = 'ts'; d.textContent = m; $('#toast').appendChild(d); setTimeout(function () { d.remove(); }, 3200); };
  A.settings = function () { return DB.get().settings; };
  // ===== live data =====
  A.applyMenu = function () {
    var db = DB.get(), ov = db.menu.ov || {}; M.length = 0;
    BASE.forEach(function (b) { var o = ov[b.id] || {}; M.push(Object.assign({}, b, { p: o.p != null ? o.p : b.p, off: o.off != null ? o.off : b.off, out: !!o.out })); });
    (db.menu.custom || []).forEach(function (c) { M.push(Object.assign({ sp: 0, t: 10, k: 0, al: '', off: 0, out: false, v: 1 }, c)); });
  };
  A.sync = function () { S.orders = DB.get().orders.filter(function (o) { return o.sid === S.sid && !o.cancel; }); };
  A.applyMenu(); A.sync();
  A.cartLines = function () { return Object.keys(S.cart).map(function (id) { return { it: A.item(+id), q: S.cart[id] }; }).filter(function (l) { return l.it && l.q > 0; }); };
  A.tabLines = function () { var m = {}, out = []; S.orders.filter(function (o) { return !o.paid; }).forEach(function (o) { o.items.forEach(function (i) { var k = i.id + '|' + i.p + '|' + (i.off || 0); if (!m[k]) { m[k] = { it: i, q: 0 }; out.push(m[k]); } m[k].q += i.q; }); }); return out; };
  A.couponDisc = function (code, sub) {
    code = (code || '').toUpperCase(); if (!code) return 0;
    if (S.prize && S.prize.code === code) return Math.min(sub * S.prize.pct / 100, S.prize.max);
    var c = DB.get().coupons.filter(function (x) { return x.code === code && x.on; })[0]; return c && sub >= c.min ? Math.min(sub * c.pct / 100, c.max) : 0;
  };
  A.calc = function (lines, o) {
    o = o || {}; var st = A.settings(), sub = 0, save = 0; lines.forEach(function (l) { sub += A.price(l.it) * l.q; save += (l.it.p - A.price(l.it)) * l.q; });
    var cd = A.couponDisc(o.coupon, sub), net = sub - cd, svc = o.svc ? net * st.svc / 100 : 0, gst = (net + svc) * st.gst / 100, tip = o.tip || 0;
    return { sub: sub, save: save, cd: cd, svc: svc, gst: gst, tip: tip, total: net + svc + gst + tip };
  };
  // ===== navigation =====
  A.go = function (v) {
    S.view = v; $$('.view').forEach(function (e) { e.classList.toggle('on', e.id === 'v-' + v); }); $('#main').dataset.v = v;
    $$('.dnav button').forEach(function (b) { b.classList.toggle('on', b.dataset.go === v); });
    if (v === 'bill' || v === 'pay') { S.billSeen = true; if (!S.billCalled && S.orders.length) { S.billCalled = true; call('Bill requested'); } }
    $('#views').scrollTop = 0; var f = A['render_' + v]; if (f) f(); closeDock(); A.cartBadge();
  };
  document.addEventListener('click', function (e) { var g = e.target.closest('[data-go]'); if (g) A.go(g.dataset.go); });
  A.cartBadge = function () { var n = 0; Object.keys(S.cart).forEach(function (k) { n += S.cart[k]; }); $('#cartN').textContent = n; $('#cartN').style.display = n ? 'grid' : 'none'; };
  var DOCK = [['menu', '🍴', 'Menu'], ['track', '📦', 'Orders'], ['play', '🎮', 'Play'], ['bill', '🧾', 'Bill'], ['waiter', '🔔', 'Waiter']];
  $('#radial').innerHTML = DOCK.map(function (d, i) { var a = (180 + (i + 1) * 180 / (DOCK.length + 1)) * Math.PI / 180; return '<button class="rb" data-d="' + d[0] + '" style="--x:' + (Math.cos(a) * 132).toFixed(0) + 'px;--y:' + (Math.sin(a) * 132).toFixed(0) + 'px;--i:' + i + '" type="button"><span>' + d[1] + '</span><small>' + d[2] + '</small></button>'; }).join('');
  function closeDock() { $('#dock').classList.remove('open'); $('#plate').setAttribute('aria-expanded', 'false'); }
  $('#plate').addEventListener('click', function () { var o = $('#dock').classList.toggle('open'); this.setAttribute('aria-expanded', o); });
  $('#radial').addEventListener('click', function (e) { var b = e.target.closest('.rb'); if (!b) return; var d = b.dataset.d; if (d === 'waiter') { closeDock(); A.waiter(); } else A.go(d); });
  A.sheet = function (html) { $('#sbody').innerHTML = html; $('#sheet').classList.add('on'); };
  A.closeSheet = function () { $('#sheet').classList.remove('on'); };
  $('#sheet').addEventListener('click', function (e) { if (e.target === this || e.target.closest('[data-close]')) A.closeSheet(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { A.closeSheet(); closeDock(); } });
  function call(type) { DB.update(function (db) { db.calls.push({ id: db.seq++, table: S.table, type: type, t: Date.now(), done: false }); }); }
  A.waiter = function () {
    A.sheet('<h3 class="serif">Call your server</h3><p class="mu">Tap what you need — it appears instantly on the staff screen for Table ' + S.table + '.</p><div class="chips big">' + [['💧', 'Water'], ['🍴', 'Cutlery'], ['🧻', 'Napkins'], ['🧹', 'Clean table'], ['👨‍🍳', 'Speak to chef'], ['🧾', 'Bill, please']].map(function (r) { return '<button class="chip" data-w="' + r[1] + '" type="button">' + r[0] + ' ' + r[1] + '</button>'; }).join('') + '</div><button class="link" data-close type="button">Close</button>');
    $('#sbody').addEventListener('click', function h(e) { var b = e.target.closest('[data-w]'); if (!b) return; call(b.dataset.w); A.toast('🔔 ' + b.dataset.w + ' requested — your server is on the way'); A.closeSheet(); $('#sbody').removeEventListener('click', h); });
  };
  // ===== order status comes from the live database (kitchen / auto-chef) =====
  A.STAGES = [['Order received', 'Your order reached the kitchen'], ['Chef confirmed', 'The head chef accepted your tickets'], ['Cooking', 'On the flame — each dish is timed separately'], ['Plating', 'Final touches at the pass'], ['On the way', 'Your server is bringing it over'], ['Served', 'Enjoy your meal']];
  A.stageOf = function (o) { return DB.stage(o); }; A.eta = function (o) { return DB.eta(o); };
  A.active = function () { return S.orders.filter(function (o) { return DB.stage(o) < 5; })[0]; };
  A.journey = function () { if (S.paid) return 5; var sv = S.orders.some(function (o) { return DB.stage(o) >= 5; }); if (sv && S.billSeen) return 4; if (sv) return 3; if (S.orders.some(function (o) { return DB.stage(o) >= 2; })) return 2; return S.orders.length ? 1 : 0; };
  A.placeOrder = function () {
    var ls = A.cartLines().filter(function (l) { return !l.it.out; }); if (!ls.length) { A.toast('Your order is empty'); return; } var id;
    DB.update(function (db) { db.seq++; id = 'AUR-' + db.seq; db.orders.push({ id: id, table: S.table, sid: S.sid, name: S.name, guests: S.guests, t0: Date.now(), items: ls.map(function (l) { var it = l.it; return { id: it.id, n: it.n, e: it.e, p: it.p, off: it.off || 0, t: it.t, q: l.q, note: S.notes[it.id] || '', spice: S.spice[it.id] || 0, cat: it.cat, v: it.v, st: 'queued' }; }) }); });
    S.cart = {}; A.sync(); A.cartBadge(); A.toast('✅ Order ' + id + ' sent to the kitchen'); A.go('track');
  };
  var told = {}, served = {};
  setInterval(function () {
    A.sync(); S.orders.forEach(function (o) { var st = DB.stage(o); if (!told[o.id] && DB.kmin(o) > 2 && st >= 2 && st < 5) { told[o.id] = 1; A.toast('🥂 A complimentary amuse‑bouche is on its way'); } if (st >= 5 && !served[o.id]) { served[o.id] = 1; A.toast('🍽 Served — bon appétit!'); if (A.confetti) A.confetti(); } });
    if (S.view === 'track' && A.render_track_live) A.render_track_live(); if (S.view === 'home' && A.render_home_live) A.render_home_live();
    $('#plate').classList.toggle('busy', !!A.active());
  }, 700);
  DB.on(function () {
    A.applyMenu(); A.sync();
    if (S.view === 'menu') A.draw_dishes(); else if (S.view === 'home') A.render_home(); else if (S.view === 'track') A.render_track_live();
  });
  // ===== HOME =====
  A.render_home = function () {
    var j = A.journey(), names = ['Arrived', 'Ordered', 'Cooking', 'Served', 'Billing', 'Paid'], R = 70, C = 2 * Math.PI * R, h = new Date().getHours(), g = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening', db = DB.get();
    var nodes = names.map(function (n, i) { var a = (i / 6) * 2 * Math.PI - Math.PI / 2; return '<circle class="nd' + (i <= j ? ' on' : '') + (i === j ? ' cur' : '') + '" cx="' + (90 + Math.cos(a) * R).toFixed(1) + '" cy="' + (90 + Math.sin(a) * R).toFixed(1) + '" r="6"/>'; }).join('');
    var grads = ['linear-gradient(135deg,#8a6d1d,#d4af37)', 'linear-gradient(135deg,#1d4e5f,#2a8aa5)', 'linear-gradient(135deg,#4a2a6a,#8a5ac0)'];
    var offers = '<div class="offer" style="background:linear-gradient(135deg,#7a1f2b,#c0504d)"><b>Sweet Hour — up to 20% off desserts</b><p>Applied automatically on selected items today.</p><button class="chip" data-go="menu" type="button">Browse offers</button></div>' + db.coupons.filter(function (c) { return c.on; }).map(function (c, i) { return '<div class="offer" style="background:' + grads[i % 3] + '"><b>' + c.code + ' — ' + c.pct + '% off</b><p>Max saving ₹' + c.max + (c.min ? ' · on bills of ₹' + c.min + '+' : '') + '. Apply at the bill.</p><button class="chip" data-code="' + c.code + '" type="button">Copy ' + c.code + '</button></div>'; }).join('');
    var picks = [6, 12, 17, 26, 3].map(function (id) { var it = A.item(id); return it ? '<button class="pick" data-open="' + id + '" type="button"><span>' + it.e + '</span><b>' + it.n + '</b><small>' + A.money(A.price(it)) + '</small></button>' : ''; }).join('');
    $('#v-home').innerHTML = '<div class="hgrid"><div class="hcol"><div class="hero card"><canvas id="dust" aria-hidden="true"></canvas><div class="dial"><svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="' + R + '" class="trk"/><circle cx="90" cy="90" r="' + R + '" class="arc" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - j / 5)).toFixed(1) + '" transform="rotate(-90 90 90)"/>' + nodes + '</svg><div class="dc"><small>TABLE</small><b>' + (S.table || '—') + '</b><span>' + names[j] + '</span></div></div>' +
      '<div class="hi"><p class="eb">' + g.toUpperCase() + '</p><h2 class="serif">' + (S.name ? 'Welcome, ' + S.name : 'Welcome') + ' <button class="link" data-name type="button" aria-label="Edit your name">✎</button></h2><p class="mu" id="hnext"></p><div class="row"><button class="gbtn" data-go="menu" type="button">Order now</button><button class="gbtn ghost" data-go="track" type="button">Track</button></div></div></div>' +
      '<div id="hwait"></div>' + (db.settings.announce ? '<div class="card ann">📣 ' + db.settings.announce.replace(/</g, '&lt;') + '</div>' : '') +
      '<h3 class="sec">Today’s offers <small id="cd"></small></h3><div class="hs">' + offers + '</div><h3 class="sec">Chef’s picks</h3><div class="hs">' + picks + '</div></div>' +
      '<div class="hcol"><div class="card ld"><div class="ring"><canvas class="tank" id="ldk" data-k="load" data-p="0"></canvas><b id="ldp">0%</b></div><div><b class="serif">Kitchen load</b><p class="mu" id="ldt"></p></div></div><h3 class="sec">Do more</h3><div class="grid2"><button class="tile" data-go="menu" type="button"><span>🍴</span>Menu &amp; prices</button><button class="tile" data-go="track" type="button"><span>📦</span>Order tracker</button><button class="tile" data-go="play" type="button"><span>🎮</span>Play &amp; unwind</button><button class="tile" data-go="bill" type="button"><span>🧾</span>Bill &amp; pay</button></div>' +
      '<div class="card info"><h3 class="serif">' + db.settings.name + ' · The Grand Meridian</h3><p>🕐 Lunch 12:30–15:30 · Dinner 19:00–23:30</p><p>📶 Wi‑Fi: <b>Meridian_Guest</b> · Password: <b>devarshi2026</b> <button class="link" data-wifi type="button">Copy</button></p><p>🌿 Veg &amp; non‑veg kitchens are separate · Please tell us about allergies.</p><p>⭐ 5‑star hotel dining · All prices in ₹, taxes extra.</p></div><div class="card host"><div class="hrow"><div class="blobw sm"><i class="blob"></i><img src="assets/owner.webp" alt="Your host"></div><div><p class="eb">YOUR HOST</p><h3 class="serif">Nikhil Arya Prajapati</h3><p class="mu">Founder &amp; Host · Java developer · boxer · yogi. “Food should be pure, simple and served with discipline.”</p></div></div><div class="olinks"><a href="mailto:nikhilaryaprajapati122@gmail.com">✉ Email</a><a target="_blank" rel="noopener" href="https://www.linkedin.com/in/nikhil-arya-prajapati-45a154433/">LinkedIn</a><a target="_blank" rel="noopener" href="https://github.com/nikhilaryaprajapati122">GitHub</a><a target="_blank" rel="noopener" href="https://instagram.com/remover12_34">Instagram</a></div></div></div></div>';
    A.render_home_live(); A.dust();
  };
  A.dust = function () {
    var c = $('#dust'); if (!c) return; var x = c.getContext('2d'), w = c.width = c.offsetWidth, h = c.height = c.offsetHeight, P = [], i; for (i = 0; i < 26; i++) P.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + .4, v: Math.random() * .3 + .1, a: Math.random() * 6 });
    (function f(t) { if (!document.body.contains(c)) return; x.clearRect(0, 0, w, h); P.forEach(function (p) { p.y -= p.v; if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; } x.globalAlpha = .25 + .5 * Math.abs(Math.sin(t / 1400 + p.a)); x.fillStyle = '#f3d98b'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.3); x.fill(); }); requestAnimationFrame(f); })(0);
  };
  A.render_home_live = function () {
    var ac = A.active(), el = $('#hnext'), w = $('#hwait'); if (!el) return;
    if (ac) { el.textContent = 'Your food will be ready in about ' + A.eta(ac) + ' min.'; w.innerHTML = '<button class="card wait" data-go="play" type="button"><span>⏳</span><div><b>Your food is being prepared</b><p>Play a game, read chef stories or enjoy some music while you wait.</p></div><i>→</i></button>'; }
    else { el.textContent = S.orders.length ? 'All served. Whenever you’re ready, the bill is one tap away.' : 'Browse the menu and place your first order.'; w.innerHTML = ''; }
    var li = A.loadInfo(), lk = $('#ldk'); if (lk) { lk.dataset.p = Math.max(.08, li.l).toFixed(2); $('#ldp').textContent = Math.round(li.l * 100) + '%'; $('#ldt').textContent = li.txt + ' · new orders take about ' + li.wait + ' min'; }
    var end = new Date(); end.setHours(23, 0, 0, 0); var ms = end - Date.now(); if (ms < 0) ms = 3 * 3600e3; var c = $('#cd'); if (c) c.textContent = 'ends in ' + Math.floor(ms / 3600e3) + 'h ' + ('0' + Math.floor(ms % 3600e3 / 60e3)).slice(-2) + 'm';
  };
  document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-code]'); if (c) { S.coupon = c.dataset.code; if (navigator.clipboard) navigator.clipboard.writeText(S.coupon).catch(function () {}); A.toast('Coupon ' + S.coupon + ' saved — it applies at the bill'); }
    if (e.target.closest('[data-wifi]')) { if (navigator.clipboard) navigator.clipboard.writeText('devarshi2026').catch(function () {}); A.toast('Wi‑Fi password copied'); }
    var o = e.target.closest('[data-open]'); if (o && !e.target.closest('.dish')) A.openItem(+o.dataset.open);
  });
  // ===== MENU =====
  function spiceStr(n) { return n ? '🌶'.repeat(n) : ''; }
  A.render_menu = function () {
    var cats = D.CATS.map(function (c, i) { return '<button class="cat' + (i === S.cat ? ' on' : '') + '" data-cat="' + i + '" type="button">' + c + '</button>'; }).join('');
    $('#v-menu').innerHTML = '<div class="mtop"><input id="q" type="search" placeholder="Search dishes, ingredients…" value="' + S.q.replace(/"/g, '') + '" aria-label="Search menu"><div class="chips"><span class="chip on">🌱 100% Pure Veg</span><button class="chip' + (S.offOnly ? ' on' : '') + '" id="fo" type="button">🏷 Offers</button></div><div class="cats">' + cats + '</div></div><div id="dishes"></div>';
    A.draw_dishes();
    $('#q').addEventListener('input', function () { S.q = this.value; A.draw_dishes(); });
    $('#fo').addEventListener('click', function () { S.offOnly = !S.offOnly; this.classList.toggle('on'); A.draw_dishes(); });
    $('.cats').addEventListener('click', function (e) { var b = e.target.closest('.cat'); if (!b) return; S.cat = +b.dataset.cat; $$('.cat').forEach(function (x) { x.classList.toggle('on', x === b); }); A.draw_dishes(); });
  };
  A.draw_dishes = function () {
    var box = $('#dishes'); if (!box) return; var q = S.q.toLowerCase(), list = M.filter(function (m) { return (q ? (m.n + ' ' + m.d).toLowerCase().indexOf(q) > -1 : m.cat === S.cat) && (!S.vegOnly && !S.veg || m.v) && (!S.offOnly || m.off); });
    box.innerHTML = list.length ? list.map(dish).join('') : '<p class="mu center">No dishes match. Try clearing a filter.</p>';
  };
  function qtyCtl(it) { if (it.out) return '<span class="sold">Sold out</span>'; var q = S.cart[it.id] || 0; return q ? '<div class="stp sm"><button data-sub="' + it.id + '" type="button" aria-label="Remove one">−</button><b>' + q + '</b><button data-add="' + it.id + '" type="button" aria-label="Add one">+</button></div>' : '<button class="add" data-add="' + it.id + '" type="button">Add</button>'; }
  function dish(it) {
    return '<article class="dish' + (it.out ? ' out' : '') + '" data-open="' + it.id + '"><div class="pl"><span>' + it.e + '</span><i class="steam"></i>' + (it.off ? '<em class="ribbon">' + it.off + '% OFF</em>' : '') + '</div><div class="di"><div class="dn"><i class="vd ' + (it.v ? 'v1' : 'v0') + '" title="' + (it.v ? 'Vegetarian' : 'Non-vegetarian') + '"></i>' + it.n + '</div><p>' + it.d + '</p><div class="dm">' + spiceStr(it.sp) + (it.sp ? ' · ' : '') + it.t + ' min · ' + it.k + ' kcal</div><div class="dp">' + (it.off ? '<s>' + A.money(it.p) + '</s> ' : '') + '<b>' + A.money(A.price(it)) + '</b></div></div><div class="dctl" data-stop>' + qtyCtl(it) + '<button class="fav' + (S.fav[it.id] ? ' on' : '') + '" data-f="' + it.id + '" type="button" aria-label="Favourite">♥</button></div></article>';
  }
  A.setQty = function (id, d) { S.cart[id] = Math.max(0, (S.cart[id] || 0) + d); if (!S.cart[id]) delete S.cart[id]; A.cartBadge(); };
  document.addEventListener('click', function (e) {
    var p = e.target.closest('[data-add]'), m = e.target.closest('[data-sub]'), f = e.target.closest('[data-f]');
    if (p) { A.setQty(+p.dataset.add, 1); A.refresh(); e.stopPropagation(); return; } if (m) { A.setQty(+m.dataset.sub, -1); A.refresh(); e.stopPropagation(); return; }
    if (f) { S.fav[f.dataset.f] = !S.fav[f.dataset.f]; f.classList.toggle('on'); e.stopPropagation(); return; }
    var d = e.target.closest('.dish'); if (d && !e.target.closest('[data-stop]')) A.openItem(+d.dataset.open);
  }, true);
  A.refresh = function () { if (S.view === 'menu') A.draw_dishes(); if (S.view === 'cart') A.render_cart(); };
  A.openItem = function (id) {
    var it = A.item(id); if (!it) return; var q = S.cart[id] || 0, sp = S.spice[id] || 1;
    A.sheet('<div class="big-pl"><span>' + it.e + '</span><i class="steam"></i></div><h3 class="serif"><i class="vd ' + (it.v ? 'v1' : 'v0') + '"></i> ' + it.n + '</h3><p class="mu">' + it.d + '</p><div class="facts"><span>⏱ ' + it.t + ' min</span><span>🔥 ' + it.k + ' kcal</span>' + (it.sp ? '<span>' + spiceStr(it.sp) + '</span>' : '') + '<span>' + (it.v ? '🌱 Vegetarian' : '🍖 Non‑veg') + '</span></div>' + (it.al ? '<p class="warn">⚠ Contains: ' + it.al + '</p>' : '') + '<p class="story">“' + (D.STORY[id] || D.CSTORY[it.cat] || 'Made fresh to order.') + '”</p>' +
      (it.sp ? '<div class="fl">Spice level<div class="chips" id="sp">' + ['Mild', 'Medium', 'Hot'].map(function (s, i) { return '<button class="chip' + (sp === i + 1 ? ' on' : '') + '" data-sp="' + (i + 1) + '" type="button">' + s + '</button>'; }).join('') + '</div></div>' : '') +
      '<label class="fl">Note for the chef<input id="nt" placeholder="e.g. no onion, nut allergy" value="' + (S.notes[id] || '').replace(/"/g, '') + '"></label><div class="srow"><div class="dp">' + (it.off ? '<s>' + A.money(it.p) + '</s> ' : '') + '<b>' + A.money(A.price(it)) + '</b></div>' + (it.out ? '<span class="sold">Sold out</span>' : '<div class="stp"><button id="sm" type="button">−</button><b id="sq">' + Math.max(q, 1) + '</b><button id="spp" type="button">+</button></div>') + '</div>' + (it.out ? '' : '<button class="gbtn big" id="sadd" type="button">' + (q ? 'Update order' : 'Add to order') + '</button>'));
    if (it.out) return; var n = Math.max(q, 1); $('#sm').onclick = function () { n = Math.max(1, n - 1); $('#sq').textContent = n; }; $('#spp').onclick = function () { n++; $('#sq').textContent = n; };
    var sps = $('#sp'); if (sps) sps.onclick = function (e) { var b = e.target.closest('[data-sp]'); if (!b) return; sp = +b.dataset.sp; S.spice[id] = sp; $$('[data-sp]').forEach(function (x) { x.classList.toggle('on', x === b); }); };
    $('#sadd').onclick = function () { S.cart[id] = n; S.notes[id] = $('#nt').value.trim(); A.cartBadge(); A.closeSheet(); A.toast('Added ' + n + ' × ' + it.n); A.refresh(); };
  };
  // ===== CART =====
  A.render_cart = function () {
    var ls = A.cartLines(), c = A.calc(ls, {}), bad = ls.filter(function (l) { return l.it.out; });
    $('#v-cart').innerHTML = ls.length ? (bad.length ? '<div class="card note">⚠ ' + bad.map(function (l) { return l.it.n; }).join(', ') + ' just sold out — it will be skipped.</div>' : '') + '<div class="card">' + ls.map(function (l) { return '<div class="line"><span class="le">' + l.it.e + '</span><div class="lt"><b>' + l.it.n + '</b><small>' + A.money(A.price(l.it)) + ' each' + (S.notes[l.it.id] ? ' · “' + S.notes[l.it.id] + '”' : '') + '</small></div><div class="stp sm"><button data-sub="' + l.it.id + '" type="button" aria-label="Remove one">−</button><b>' + l.q + '</b><button data-add="' + l.it.id + '" type="button" aria-label="Add one">+</button></div><b class="lp">' + A.money(A.price(l.it) * l.q) + '</b></div>'; }).join('') + '</div>' +
      '<div class="card sum"><div><span>Subtotal</span><b>' + A.money(c.sub) + '</b></div>' + (c.save ? '<div class="ok"><span>You save with offers</span><b>− ' + A.money(c.save) + '</b></div>' : '') + '<small class="mu">Service charge, taxes, coupons and tip are added on the bill.</small></div>' +
      '<div class="card up"><b>Add a drink while you wait?</b><div class="hs">' + [22, 21, 23].map(function (id) { var it = A.item(id); return it ? '<button class="pick" data-add="' + id + '" type="button"><span>' + it.e + '</span><b>' + it.n + '</b><small>' + A.money(A.price(it)) + '</small></button>' : ''; }).join('') + '</div></div><button class="gbtn big" id="place" type="button">Place order · ' + A.money(c.sub) + '</button>' : '<div class="empty"><span>🛒</span><p>Your order is empty.</p><button class="gbtn" data-go="menu" type="button">Browse the menu</button></div>';
    var pb = $('#place'); if (pb) pb.onclick = A.placeOrder;
  };
  // ===== TRACKER =====
  A.render_track = function () {
    if (!S.orders.length) { $('#v-track').innerHTML = '<div class="empty"><span>📦</span><p>No orders yet.</p><button class="gbtn" data-go="menu" type="button">Order something delicious</button></div>'; return; }
    $('#v-track').innerHTML = '<div class="row wrap" style="margin:0 0 14px"><button class="gbtn" data-go="play" type="button">🎮 While you wait</button><button class="gbtn ghost" data-go="menu" type="button">＋ Add more</button><span class="live2" id="lv"></span></div><div id="trk"></div>';
    $('#lv').textContent = DB.get().settings.auto ? 'Auto‑chef demo is running' : 'Live from the kitchen'; A.render_track_live();
  };
  A.render_track_live = function () {
    var box = $('#trk'); if (!box) return;
    box.innerHTML = S.orders.slice().reverse().map(function (o) {
      var st = DB.stage(o), C = 2 * Math.PI * 34, pct = st >= 5 ? 1 : Math.min((st + .5) / 5.5, .97);
      var items = o.items.map(function (i) { var p = DB.prog(o, i); return '<div class="ip"><span>' + i.e + ' ' + i.q + '× ' + i.n + '</span><div class="bar"><i style="width:' + (p * 100).toFixed(0) + '%"></i></div><small>' + (i.st === 'ready' ? 'Ready ✓' : i.st === 'cooking' ? 'Cooking ' + (p * 100).toFixed(0) + '%' : 'Queued') + '</small></div>'; }).join('');
      var stages = A.STAGES.map(function (s, i) { return '<li class="' + (i < st ? 'done' : i === st ? 'cur' : '') + '"><i></i><div><b>' + s[0] + '</b><small>' + s[1] + '</small></div></li>'; }).join('');
      return '<div class="card ord"><div class="oh"><div><b class="serif">' + o.id + '</b><small>' + o.items.reduce(function (a, l) { return a + l.q; }, 0) + ' items · Table ' + S.table + '</small></div><div class="ring"><canvas class="tank" data-k="' + o.id + '" data-p="' + pct.toFixed(2) + '"></canvas><b>' + (st >= 5 ? '✓' : A.eta(o) + '<small>min</small>') + '</b></div></div><ol class="stg">' + stages + '</ol><div class="ips">' + items + '</div>' + (told[o.id] ? '<p class="amuse">🥂 Complimentary amuse‑bouche — on the house</p>' : '') + '</div>';
    }).join('');
  };
  A.render_bill = A.render_bill || function () {}; A.render_pay = A.render_pay || function () {};
  A.nameSheet = function () {
    A.sheet('<h3 class="serif">What should we call you?</h3><label class="fl">Your name<input id="nm" maxlength="24" value="' + S.name.replace(/"/g, '') + '" autocomplete="given-name"></label><button class="gbtn big" id="nsv" type="button">Save</button>');
    $('#nsv').onclick = function () { S.name = $('#nm').value.replace(/[<>&"]/g, '').trim().slice(0, 24); try { localStorage.setItem('devarshi_name', S.name); } catch (e) {} DB.update(function (db) { if (db.seated[S.table]) db.seated[S.table].name = S.name; }); A.closeSheet(); A.render_home(); };
  };
  document.addEventListener('click', function (e) { if (e.target.closest('[data-name]')) A.nameSheet(); });
  // ===== computed kitchen load (live, from every open order in the shared database) =====
  A.loadInfo = function () { var n = 0; DB.get().orders.forEach(function (o) { if (o.cancel || o.paid || o.srv) return; o.items.forEach(function (i) { if (i.st !== 'ready') n += i.q; }); }); var l = Math.min(1, n / 16); return { l: l, n: n, txt: l < .25 ? 'Calm' : l < .6 ? 'Busy' : 'Very busy', wait: Math.round(10 + l * 20) }; };
  // ===== liquid wave tanks (order progress + kitchen load) =====
  var TV = {};
  (function tankLoop(t) {
    $$('.tank').forEach(function (c) {
      if (!c._i) { var s = c.clientWidth; if (!s) return; c.width = c.height = s * 2; c._i = 1; }
      var k = c.dataset.k, tg = +c.dataset.p || 0; TV[k] = (TV[k] == null ? 0 : TV[k]); TV[k] += (tg - TV[k]) * .05;
      var w = c.width, h = c.height, x = c.getContext('2d'), y = h * (1 - Math.max(TV[k], .06)); x.clearRect(0, 0, w, h); x.save(); x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 3, 0, 6.3); x.clip(); x.fillStyle = '#120e0b'; x.fillRect(0, 0, w, h);
      [['rgba(122,31,43,.7)', 0, 1.2], ['rgba(212,175,55,.6)', 1.4, 1.5], ['rgba(243,217,139,.92)', 3, 1]].forEach(function (L) { x.beginPath(); x.moveTo(0, h); for (var i = 0; i <= w; i += 4) x.lineTo(i, y + Math.sin(i / w * 9.4 + t / 650 * L[2] + L[1]) * h * .035); x.lineTo(w, h); x.closePath(); x.fillStyle = L[0]; x.fill(); }); x.restore();
    });
    requestAnimationFrame(tankLoop);
  })(0);
  // ===== gooey "add to cart" blob + liquid tap ripple =====
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b || !b.animate) return; var f = b.getBoundingClientRect(), to = $('#cartBtn').getBoundingClientRect(), d = document.createElement('i'); d.className = 'fly'; d.style.left = (f.left + f.width / 2 - 9) + 'px'; d.style.top = (f.top + f.height / 2 - 9) + 'px'; document.body.appendChild(d);
    var dx = to.left + to.width / 2 - f.left - f.width / 2, dy = to.top + to.height / 2 - f.top - f.height / 2; d.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + dx * .4 + 'px,' + (dy * .4 - 70) + 'px) scale(1.5,.8)', offset: .45 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.4)' }], { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = function () { d.remove(); $('#cartBtn').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3,.8)' }, { transform: 'scale(.95,1.12)' }, { transform: 'scale(1)' }], { duration: 380 }); };
  }, true);
  addEventListener('pointerdown', function (e) { var r = document.createElement('i'); r.className = 'rip'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px'; document.body.appendChild(r); setTimeout(function () { r.remove(); }, 700); }, { passive: true });
  A.go('home');
})();
