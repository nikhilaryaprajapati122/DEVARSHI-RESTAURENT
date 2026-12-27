/* DEVARSHI shared live database. Guest app and staff panel both use this.
   • Same browser: localStorage + BroadcastChannel (works offline, across tabs/windows)
   • Multi-device: run `node server.js` — state syncs over HTTP + Server-Sent Events */
(function () {
  "use strict";
  var CFG = window.DEV_CONFIG || {}, KEY = 'devarshi_db_v2', ch = null, subs = [], S = null, srv = false;
  try { ch = new BroadcastChannel('devarshi_ch'); } catch (e) {}
  function seed() {
    return { v: 2, seq: 2400, orders: [], seated: {}, calls: [], payments: [], feedback: [], menu: { ov: {}, custom: [] },
      coupons: [{ code: 'DEV10', pct: 10, max: 500, min: 0, on: true }, { code: 'WELCOME15', pct: 15, max: 800, min: 2000, on: true }, { code: 'LUCKY5', pct: 5, max: 300, min: 0, on: false }],
      payreqs: [], settings: { auto: true, speed: 60, sample: true, upiId: CFG.upiId || '', upiName: CFG.upiName || '', payee: CFG.payee || 'Devarshi Restaurant', qrImg: CFG.qrImg || '', qrMode: CFG.qrMode || 'dynamic', svc: 10, gst: 5, name: 'DEVARSHI', announce: '🎷 Live jazz tonight from 8 PM — a complimentary welcome mocktail for every table.' } };
  }
  function load() { try { var j = localStorage.getItem(KEY); S = j ? JSON.parse(j) : seed(); } catch (e) { S = seed(); } if (!S || !S.settings) S = seed(); S.payreqs = S.payreqs || []; S.settings = Object.assign({ sample: true, upiId: CFG.upiId || '', upiName: CFG.upiName || '', payee: CFG.payee || 'Devarshi Restaurant', qrImg: CFG.qrImg || '', qrMode: CFG.qrMode || 'dynamic' }, S.settings); if ((S.settings.upiId === 'devarshi.demo@upi' || !S.settings.upiId) && CFG.upiId) { S.settings.upiId = CFG.upiId; S.settings.upiName = CFG.upiName; S.settings.qrMode = 'dynamic'; if (!S.settings.qrImg) S.settings.qrImg = CFG.qrImg; } }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (ch) try { ch.postMessage(1); } catch (e) {}
    if (srv) fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(S) }).catch(function () {});
  }
  function emit() { subs.forEach(function (f) { try { f(S); } catch (e) { console.error(e); } }); }
  function kmin(o, now) { var base = o.manual && o.acc ? o.acc : o.t0; return ((now || Date.now()) - base) / 1000 * S.settings.speed / 60; }
  var DB = {
    get: function () { return S; }, on: function (f) { subs.push(f); },
    update: function (fn, silent) { fn(S); persist(); if (!silent) emit(); },
    nextId: function () { S.seq++; return S.seq; }, reset: function () { S = seed(); persist(); emit(); },
    kmin: function (o) { return kmin(o); },
    stage: function (o) { return o.srv ? 5 : o.out ? 4 : o.rdy ? 3 : o.items.some(function (i) { return i.st !== 'queued'; }) ? 2 : o.acc ? 1 : 0; },
    prog: function (o, i) { if (i.st === 'ready') return 1; if (i.st === 'queued') return 0; var e = kmin(o) - (o.manual ? 0 : .5); return Math.max(.04, Math.min(e / Math.max(i.t * .9, 1), .98)); },
    eta: function (o) { if (o.srv) return 0; var e = kmin(o), rem = 0; o.items.forEach(function (i) { if (i.st !== 'ready') rem = Math.max(rem, (o.manual ? 0 : .5) + i.t * .9 - e); }); return Math.max(1, Math.ceil(rem + (o.out ? 1 : 3.5))); },
    tick: function () {
      if (!S.settings.auto) return; var now = Date.now(), ch2 = false;
      S.orders.forEach(function (o) {
        if (o.manual || o.srv || o.cancel) return; var e = kmin(o, now), allR = true, mx = 0;
        if (e >= .15 && !o.acc) { o.acc = now; ch2 = true; }
        o.items.forEach(function (i) { var rd = .5 + i.t * .9; mx = Math.max(mx, rd); var st = e >= rd ? 'ready' : e >= .5 ? 'cooking' : 'queued'; if (i.st !== st) { i.st = st; ch2 = true; } if (st !== 'ready') allR = false; });
        if (allR && !o.rdy) { o.rdy = now; ch2 = true; } if (o.rdy && e >= mx + 1.5 && !o.out) { o.out = now; ch2 = true; } if (o.out && e >= mx + 3.5 && !o.srv) { o.srv = now; ch2 = true; }
      });
      if (ch2) { persist(); emit(); }
    },
    init: function (cb) {
      load();
      addEventListener('storage', function (e) { if (e.key === KEY) { load(); emit(); } }); if (ch) ch.onmessage = function () { load(); emit(); };
      setInterval(DB.tick, 1000);
      if (location.protocol.indexOf('http') !== 0 || !window.fetch) return setTimeout(cb, 0);
      var done = false, t = setTimeout(function () { if (!done) { done = true; cb(); } }, 900);
      fetch('/api/state', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
        if (done) return; done = true; clearTimeout(t); srv = true; if (j && j.v) { S = j; } else persist();
        try { var es = new EventSource('/api/events'); es.onmessage = function (e) { try { S = JSON.parse(e.data); emit(); } catch (er) {} }; } catch (e) {} cb();
      }).catch(function () { if (!done) { done = true; clearTimeout(t); cb(); } });
    },
    mode: function () { return srv ? 'server' : 'local'; }
  };
  window.DB = DB;
})();
