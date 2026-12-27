/* Bill, payment methods, receipt, feedback */
(function () {
  "use strict";
  var A = window.AU, $ = A.$, $$ = A.$$, S = A.S, M = 'upi', R = null;
  function opts() { return { coupon: S.coupon, svc: S.svc, tip: S.tip }; }
  function billCalc() { return A.calc(A.tabLines(), opts()); }
  // ===== BILL =====
  A.render_bill = function () {
    var ls = A.tabLines(), v = $('#v-bill');
    if (!ls.length) { v.innerHTML = '<div class="empty"><span>🧾</span><p>Nothing to bill yet.</p><button class="gbtn" data-go="menu" type="button">Browse the menu</button></div>'; return; }
    var c = billCalc(), pend = S.orders.filter(function (o) { return A.stageOf(o) < 5; }).length, sub = A.calc(ls, {}).sub;
    v.innerHTML = (pend ? '<div class="card note">⏳ ' + pend + ' order' + (pend > 1 ? 's are' : ' is') + ' still being prepared. You can pay now or after your meal.</div>' : '') +
      '<div class="card"><h3 class="sec2">Your bill · Table ' + S.table + '</h3>' + ls.map(function (l) { return '<div class="bl"><span>' + l.q + ' × ' + l.it.n + (l.it.off ? ' <em class="off">' + l.it.off + '% off</em>' : '') + '</span><b>' + A.money(A.price(l.it) * l.q) + '</b></div>'; }).join('') + '</div>' +
      '<div class="card"><div class="fl">Coupon<div class="cpn"><input id="cp" placeholder="DEV10 or WELCOME15" value="' + S.coupon + '" autocapitalize="characters"><button class="gbtn sm" id="ca" type="button">Apply</button></div><small id="cm" class="mu">' + (c.cd ? '✓ Saved ' + A.money(c.cd) : 'Have a code? Enter it here.') + '</small></div>' +
      '<div class="fl">Tip your team<div class="chips" id="tp">' + [0, 5, 10, 15].map(function (p) { var amt = Math.round(sub * p / 100); return '<button class="chip' + (S.tipP === p ? ' on' : '') + '" data-p="' + p + '" type="button">' + (p ? p + '% · ' + A.money(amt) : 'No tip') + '</button>'; }).join('') + '</div></div>' +
      '<label class="tg"><span>Service charge (10%)</span><input type="checkbox" id="sv" ' + (S.svc ? 'checked' : '') + '><i></i></label></div>' +
      '<div class="card sum" id="sumb">' + sumHtml(c) + '</div>' +
      '<div class="card"><div class="fl">Split the bill<div class="stp"><button id="sgm" type="button">−</button><b id="sgn">' + S.guests + '</b><button id="sgp" type="button">+</button></div><small class="mu" id="sgv"></small></div></div>' +
      '<button class="gbtn big" id="payNow" type="button">Pay ' + A.money(c.total) + '</button><small class="mu center">Demo — no real payment is processed.</small>';
    function upd() { var c2 = billCalc(); $('#sumb').innerHTML = sumHtml(c2); $('#payNow').textContent = 'Pay ' + A.money(c2.total); $('#sgv').textContent = S.guests > 1 ? 'Each pays about ' + A.money(c2.total / S.guests) : ''; }
    $('#ca').onclick = function () { var code = $('#cp').value.trim().toUpperCase(), d = A.couponDisc(code, sub); if (d > 0) { S.coupon = code; $('#cm').textContent = '✓ ' + code + ' applied — you save ' + A.money(d); } else { S.coupon = ''; $('#cm').textContent = code ? 'Code not valid for this bill (WELCOME15 needs ₹2,000+).' : 'Enter a code.'; } upd(); };
    $('#tp').onclick = function (e) { var b = e.target.closest('.chip'); if (!b) return; S.tipP = +b.dataset.p; S.tip = Math.round(sub * S.tipP / 100); $$('#tp .chip').forEach(function (x) { x.classList.toggle('on', x === b); }); upd(); };
    $('#sv').onchange = function () { S.svc = this.checked; upd(); };
    $('#sgm').onclick = function () { S.guests = Math.max(1, S.guests - 1); $('#sgn').textContent = S.guests; upd(); }; $('#sgp').onclick = function () { S.guests = Math.min(12, S.guests + 1); $('#sgn').textContent = S.guests; upd(); };
    $('#payNow').onclick = function () { A.go('pay'); }; upd();
  };
  function sumHtml(c) { return '<div><span>Subtotal</span><b>' + A.money(c.sub) + '</b></div>' + (c.cd ? '<div class="ok"><span>Coupon</span><b>− ' + A.money(c.cd) + '</b></div>' : '') + (c.svc ? '<div><span>Service charge 10%</span><b>' + A.money(c.svc) + '</b></div>' : '') + '<div><span>GST 5%</span><b>' + A.money(c.gst) + '</b></div>' + (c.tip ? '<div><span>Tip</span><b>' + A.money(c.tip) + '</b></div>' : '') + '<div class="tot"><span>Total</span><b>' + A.money(c.total) + '</b></div>'; }
  // ===== PAYMENT =====
  var METHODS = [['upi', '📲', 'UPI — scan & pay', 'GPay · PhonePe · Paytm · BHIM — confirmed by the restaurant'], ['table', '🧑‍🍳', 'Pay at table', 'Cash or card machine'], ['room', '🛎', 'Charge to room', 'Hotel guests'], ['card', '💳', 'Credit / Debit card', 'Visa · Mastercard · RuPay · Amex (demo gateway)'], ['net', '🏦', 'Net banking', 'All major banks (demo gateway)'], ['wallet', '👛', 'Wallets', 'Paytm · Amazon Pay (demo gateway)'], ['voucher', '🎁', 'Gift voucher', 'DEV-GIFT code']];
  A.render_pay = function () {
    var ls = A.tabLines(); if (!ls.length) { A.go('bill'); return; } var c = billCalc();
    $('#v-pay').innerHTML = '<div class="card paytot"><small>AMOUNT PAYABLE</small><b class="serif">' + A.money(c.total) + '</b><span>🔒 Secure checkout · Demo</span></div><div id="pm">' + METHODS.map(function (m) { return '<div class="pmeth' + (m[0] === M ? ' open' : '') + '" data-m="' + m[0] + '"><button class="ph" type="button"><span>' + m[1] + '</span><div><b>' + m[2] + '</b><small>' + m[3] + '</small></div><i>›</i></button><div class="pb" id="pb-' + m[0] + '"></div></div>'; }).join('') + '</div>';
    $('#pm').onclick = function (e) { var h = e.target.closest('.ph'); if (!h) return; M = h.parentNode.dataset.m; $$('.pmeth').forEach(function (x) { x.classList.toggle('open', x.dataset.m === M); }); body(M, c); };
    body(M, c);
  };
  function payBtn(c, label) { return '<button class="gbtn big gobtn" type="button">' + (label || 'Pay') + ' ' + A.money(c.total) + '</button>'; }
  function body(m, c) {
    var b = $('#pb-' + m); if (!b) return;
    if (m === 'upi') upiBody(b, c);
    if (m === 'card') { b.innerHTML = '<label class="fl">Card number<input id="cn" inputmode="numeric" placeholder="1234 5678 9012 3456" maxlength="23" autocomplete="cc-number"><small id="cb" class="mu"></small></label><div class="g2"><label class="fl">Expiry<input id="ce" placeholder="MM/YY" maxlength="5" inputmode="numeric" autocomplete="cc-exp"></label><label class="fl">CVV<input id="cv" placeholder="•••" maxlength="4" type="password" inputmode="numeric" autocomplete="cc-csc"></label></div><label class="fl">Name on card<input id="cm" placeholder="As printed on card" autocomplete="cc-name"></label>' + payBtn(c);
      $('#cn').oninput = function () { var d = this.value.replace(/\D/g, '').slice(0, 19); this.value = d.replace(/(.{4})/g, '$1 ').trim(); $('#cb').textContent = brand(d) || ''; }; $('#ce').oninput = function () { var d = this.value.replace(/\D/g, '').slice(0, 4); this.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; };
      $('.gobtn', b).onclick = function () { var d = $('#cn').value.replace(/\D/g, ''), e = $('#ce').value, cv = $('#cv').value; if (!luhn(d) || d.length < 13) return A.toast('Card number looks invalid'); var mm = +e.slice(0, 2), yy = +e.slice(3); if (!(mm >= 1 && mm <= 12) || e.length < 5 || yy < 26) return A.toast('Enter a valid expiry (MM/YY)'); if (cv.length < 3) return A.toast('Enter the CVV'); start((brand(d) || 'Card') + ' •••• ' + d.slice(-4), c); }; }
    if (m === 'net') { b.innerHTML = '<div class="chips">' + ['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB'].map(function (x) { return '<button class="chip" data-bk="' + x + '" type="button">' + x + '</button>'; }).join('') + '</div><p class="mu">Pick your bank to continue.</p>'; $$('[data-bk]', b).forEach(function (x) { x.onclick = function () { start('Net banking · ' + x.dataset.bk, c); }; }); }
    if (m === 'wallet') { b.innerHTML = '<div class="chips">' + ['Paytm', 'Amazon Pay', 'Mobikwik', 'PhonePe'].map(function (x) { return '<button class="chip" data-wl="' + x + '" type="button">' + x + '</button>'; }).join('') + '</div>'; $$('[data-wl]', b).forEach(function (x) { x.onclick = function () { start('Wallet · ' + x.dataset.wl, c); }; }); }
    if (m === 'room') { b.innerHTML = '<label class="fl">Room number<input id="rn" inputmode="numeric" placeholder="e.g. 1204"></label><label class="fl">Last name<input id="rl" placeholder="As on the booking"></label>' + payBtn(c, 'Charge'); $('.gobtn', b).onclick = function () { var r = $('#rn').value.trim(), l = $('#rl').value.trim(); if (!/^\d{3,4}$/.test(r) || l.length < 2) return A.toast('Enter a valid room number and last name'); request('Room charge · ' + r + ' · ' + l, c); }; }
    if (m === 'table') { b.innerHTML = '<p class="mu">Your server will come to Table ' + S.table + ' to collect the payment.</p><div class="chips"><button class="chip" data-tb="Cash at table" type="button">💵 Cash</button><button class="chip" data-tb="Card machine at table" type="button">💳 Card machine</button></div>'; $$('[data-tb]', b).forEach(function (x) { x.onclick = function () { request(x.dataset.tb, c); }; }); }
    if (m === 'voucher') { b.innerHTML = '<label class="fl">Gift voucher code<input id="vc" placeholder="DEV-GIFT-1234" autocapitalize="characters"></label>' + payBtn(c, 'Redeem'); $('.gobtn', b).onclick = function () { if (!/^DEV-GIFT-\d{4}$/i.test($('#vc').value.trim())) return A.toast('Try the demo code DEV-GIFT-1234'); start('Gift voucher', c); }; }
  }
  function brand(d) { return /^4/.test(d) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(d) ? 'Mastercard' : /^3[47]/.test(d) ? 'Amex' : /^(60|65|81|82|508)/.test(d) ? 'RuPay' : ''; }
  function luhn(n) { var s = 0, a = false; for (var i = n.length - 1; i >= 0; i--) { var d = +n[i]; if (a) { d *= 2; if (d > 9) d -= 9; } s += d; a = !a; } return n.length > 0 && s % 10 === 0; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  A.wishUrl = function (inv) { if (window.DEV_BASE) return String(window.DEV_BASE).split('#')[0] + '#wish'; try { return new URL('wish.html?inv=' + encodeURIComponent(inv || ''), location.href).href; } catch (e) { return 'wish.html'; } };
  function snap() { return A.tabLines().map(function (l) { return { id: l.it.id, n: l.it.n, cat: l.it.cat, q: l.q, amt: A.price(l.it) * l.q }; }); }
  function unpaidIds() { return S.orders.filter(function (o) { return !o.paid; }).map(function (o) { return o.id; }); }
  function mkR(method, c, items, id, txn) { R = { id: id, txn: txn, method: method, c: c, at: new Date(), pts: Math.round(c.total / 100), lines: items.map(function (i) { return { it: { n: i.n, p: i.amt / i.q, off: 0 }, q: i.q }; }) }; }
  function fin() { S.paid = true; A.closeSheet(); A.go('done'); if (A.confetti) A.confetti(); }
  // auto-confirmed methods (demo gateway, voucher)
  function start(method, c) {
    A.sheet('<div class="proc"><div class="spin"></div><h3 class="serif">Processing payment…</h3><p class="mu">' + esc(method) + ' · ' + A.money(c.total) + '</p><small class="mu">🔒 Please don’t close this page</small></div>');
    setTimeout(function () {
      var items = snap(), ids = unpaidIds(), pid = 'INV' + Date.now().toString().slice(-8), txn = 'TXN' + Math.random().toString(36).slice(2, 10).toUpperCase();
      window.DB.update(function (db) { db.orders.forEach(function (o) { if (ids.indexOf(o.id) > -1) { o.paid = true; o.paidAt = Date.now(); } }); db.payments.push({ id: pid, table: S.table, name: S.name, method: method, total: c.total, sub: c.sub, t: Date.now(), pts: Math.round(c.total / 100), lines: items }); delete db.seated[S.table]; });
      mkR(method, c, items, pid, txn); fin();
    }, 2200);
  }
  // methods the restaurant must confirm (UPI to the owner's QR, cash/card at table, room charge)
  function request(method, c) {
    var items = snap(), ids = unpaidIds(), id;
    if (!items.length) return A.toast('Nothing to pay yet');
    window.DB.update(function (db) { db.seq++; id = 'Q' + db.seq; db.payreqs.push({ id: id, sid: S.sid, table: S.table, name: S.name, method: method, c: c, total: c.total, sub: c.sub, items: items, oids: ids, t: Date.now(), st: 'pending' }); });
    S.reqId = id;
    A.sheet('<div class="proc"><div class="spin"></div><h3 class="serif">Waiting for confirmation…</h3><p class="mu">' + esc(method) + ' · ' + A.money(c.total) + '</p><p class="mu" style="font-size:13px">Your server has been notified and will confirm the payment in a moment.</p><button class="link" id="cnr" type="button">Cancel</button></div>');
    $('#cnr').onclick = function () { var rid = S.reqId; S.reqId = null; window.DB.update(function (db) { var q = db.payreqs.filter(function (x) { return x.id === rid; })[0]; if (q && q.st === 'pending') q.st = 'cancel'; }); A.closeSheet(); };
  }
  window.DB.on(function (db) {
    if (!S.reqId) return; var q = db.payreqs.filter(function (x) { return x.id === S.reqId; })[0]; if (!q || q.st === 'pending') return; S.reqId = null;
    if (q.st === 'ok') { mkR(q.method, q.c, q.items, q.pid, q.txn); fin(); } else { A.closeSheet(); A.toast('Payment not confirmed yet — please try again or ask your server'); }
  });
  function upiBody(b, c) {
    var st = A.settings(), useImg = st.qrImg && (st.qrMode === 'image' || !st.upiId);
    if (!st.qrImg && !st.upiId) { b.innerHTML = '<p class="mu">UPI is not set up yet. Please choose “Pay at table”.</p>'; return; }
    b.innerHTML = '<div class="upi"><div id="uq" class="uq"></div><div><b>Scan &amp; pay ' + A.money(c.total) + '</b><p class="mu">Pay to <b>' + esc(st.payee) + '</b>' + (st.upiId ? '<br>UPI ID: <b>' + esc(st.upiId) + '</b>' : '') + (st.upiName ? '<br><span style="font-size:12px">Shown in your UPI app as “' + esc(st.upiName) + '”</span>' : '') + '</p><p class="mu" style="font-size:12px">Open GPay, PhonePe, Paytm or any UPI app and scan this QR.' + (useImg ? ' Enter the amount <b>' + A.money(c.total) + '</b>.' : ' The amount is filled in for you.') + '</p></div></div><button class="gbtn big gobtn" type="button">✓ I have paid ' + A.money(c.total) + '</button><p class="mu" style="font-size:12px;margin-top:8px">Your server confirms the payment and your receipt appears here.</p>';
    if (useImg) { $('#uq').classList.add('has'); $('#uq').innerHTML = '<img src="' + st.qrImg + '" alt="Restaurant UPI QR">'; }
    else window.AUQR($('#uq'), 'upi://pay?pa=' + st.upiId + '&pn=' + encodeURIComponent(st.upiName || st.payee) + '&am=' + Math.round(c.total) + '&cu=INR&tn=' + encodeURIComponent('Table ' + S.table), 132);
    $('.gobtn', b).onclick = function () { request('UPI', c); };
  }

  // ===== RECEIPT =====
  A.render_done = function () {
    if (!R) { A.go('bill'); return; }
    var c = R.c, d = R.at, rows = R.lines.map(function (l) { return '<tr><td>' + l.q + ' × ' + l.it.n + '</td><td>' + A.money(A.price(l.it) * l.q) + '</td></tr>'; }).join('');
    $('#v-done').innerHTML = '<div class="okp"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M14 27l8 8 16-17" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg><h2 class="serif">Payment successful</h2><p class="mu">Thank you' + (S.name ? ', ' + S.name : '') + '. You earned <b>' + R.pts + ' DEVARSHI points</b>.</p></div>' +
      '<div class="receipt" id="rcpt"><div class="rh"><div class="serif">DEVARSHI</div><small>The Grand Meridian Hotel · Level 2<br>GSTIN 00AAAAA0000A1Z5 (sample)</small></div><div class="paid">PAID</div><div class="rm"><span>Invoice</span><b>' + R.id + '</b><span>Date</span><b>' + d.toLocaleDateString('en-IN') + ' ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + '</b><span>Table</span><b>' + S.table + ' · ' + S.guests + ' guest' + (S.guests > 1 ? 's' : '') + '</b><span>Server</span><b>Rohan (demo)</b></div><table>' + rows + '</table><div class="rs"><div><span>Subtotal</span><b>' + A.money(c.sub) + '</b></div>' + (c.cd ? '<div><span>Coupon</span><b>− ' + A.money(c.cd) + '</b></div>' : '') + (c.svc ? '<div><span>Service charge 10%</span><b>' + A.money(c.svc) + '</b></div>' : '') + '<div><span>GST 5%</span><b>' + A.money(c.gst) + '</b></div>' + (c.tip ? '<div><span>Tip</span><b>' + A.money(c.tip) + '</b></div>' : '') + '<div class="tot"><span>Total paid</span><b>' + A.money(c.total) + '</b></div></div><div class="rm"><span>Paid by</span><b>' + R.method + '</b><span>Transaction</span><b>' + R.txn + '</b></div><div class="rq" id="rq"></div><small class="center">🙏 Scan the QR for a message from your host</small><small class="center">Thank you for dining with us · Demo receipt, sample taxes</small></div>' +
      '<div class="row wrap"><button class="gbtn" id="prt" type="button">🖨 Print / Save PDF</button><button class="gbtn ghost" id="dl" type="button">⬇ Download</button><button class="gbtn ghost" id="shr" type="button">↗ Share</button></div>' +
      '<div class="card fb"><h3 class="serif">How was your evening?</h3><div class="stars" id="st">' + [1, 2, 3, 4, 5].map(function (i) { return '<button data-s="' + i + '" type="button" aria-label="' + i + ' stars">★</button>'; }).join('') + '</div><div class="chips" id="ft">' + ['Food', 'Service', 'Ambience', 'Value', 'Speed'].map(function (t) { return '<button class="chip" type="button">' + t + '</button>'; }).join('') + '</div><textarea class="in" id="fc" rows="2" placeholder="Anything we can do better? (optional)"></textarea><button class="gbtn" id="fs" type="button">Send feedback</button></div>';
    window.AUQR($('#rq'), A.wishUrl(R.id), 90);
    $('#prt').onclick = function () { window.print(); };
    $('#dl').onclick = function () { var t = 'DEVARSHI — Invoice ' + R.id + '\n' + d.toLocaleString('en-IN') + '\nTable ' + S.table + '\n\n' + R.lines.map(function (l) { return l.q + ' x ' + l.it.n + '  ' + A.money(A.price(l.it) * l.q); }).join('\n') + '\n\nSubtotal ' + A.money(c.sub) + '\nCoupon -' + A.money(c.cd) + '\nService ' + A.money(c.svc) + '\nGST ' + A.money(c.gst) + '\nTip ' + A.money(c.tip) + '\nTOTAL ' + A.money(c.total) + '\nPaid by ' + R.method + ' (' + R.txn + ')\n'; var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain' })); a.download = R.id + '.txt'; a.click(); };
    $('#shr').onclick = function () { var t = 'DEVARSHI receipt ' + R.id + ' — ' + A.money(c.total) + ' paid'; if (navigator.share) navigator.share({ title: 'DEVARSHI receipt', text: t }).catch(function () {}); else { if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function () {}); A.toast('Receipt summary copied'); } };
    var rate = 0; $('#st').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; rate = +b.dataset.s; $$('#st button').forEach(function (x) { x.classList.toggle('on', +x.dataset.s <= rate); }); };
    $('#ft').onclick = function (e) { var b = e.target.closest('.chip'); if (b) b.classList.toggle('on'); };
    $('#fs').onclick = function () { if (!rate) return A.toast('Please pick a star rating'); var tg = $$('#ft .chip.on').map(function (c) { return c.textContent; }), cm = $('#fc').value.trim(); window.DB.update(function (db) { db.feedback.push({ table: S.table, name: S.name, rating: rate, tags: tg, comment: cm, t: Date.now() }); }); $('.fb').innerHTML = '<h3 class="serif">Thank you! 💛</h3><p class="mu">Your ' + rate + '-star feedback helps us serve you better. See you again soon at DEVARSHI.</p>'; };
  };
})();
