/* Extra waiting-time games: Tic-Tac-Toe (vs bot), Dish Catcher (arcade), Lucky Spin (wins a real discount code) */
(function () {
  "use strict";
  var A = window.AU, $ = A.$, S = A.S; A.games = {};
  // ----- Tic-Tac-Toe -----
  var L = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function win(b) { for (var i = 0; i < 8; i++) { var l = L[i]; if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]]) return b[l[0]]; } return b.every(Boolean) ? 'd' : ''; }
  function mm(b, p) { var w = win(b); if (w === 'O') return 1; if (w === 'X') return -1; if (w === 'd') return 0; var best = p === 'O' ? -2 : 2; for (var i = 0; i < 9; i++) if (!b[i]) { b[i] = p; var s = mm(b, p === 'O' ? 'X' : 'O'); b[i] = ''; best = p === 'O' ? Math.max(best, s) : Math.min(best, s); } return best; }
  A.games.ttt = function (box) {
    var b = ['', '', '', '', '', '', '', '', ''], over = false, sc = S.ttt = S.ttt || { w: 0, l: 0, d: 0 };
    function draw(msg) { box.innerHTML = '<div class="card"><div class="gh"><b>Tic‑Tac‑Toe</b><span>You ' + sc.w + ' · Chef ' + sc.l + ' · Draw ' + sc.d + '</span></div><div class="ttt">' + b.map(function (c, i) { return '<button class="tc ' + c + '" data-i="' + i + '" type="button" aria-label="Cell ' + (i + 1) + '">' + (c === 'X' ? '✕' : c === 'O' ? '◯' : '') + '</button>'; }).join('') + '</div><p class="center mu" id="tm">' + (msg || 'You are ✕ — your move.') + '</p>' + (over ? '<button class="gbtn" id="tr" type="button">Play again</button>' : '') + '</div>'; }
    function end(w) { over = true; if (w === 'X') { sc.w++; draw('🎉 You win!'); if (A.confetti) A.confetti(); } else if (w === 'O') { sc.l++; draw('The chef wins this round 👨‍🍳'); } else { sc.d++; draw('A draw — well played.'); } var r = $('#tr'); if (r) r.onclick = function () { b = ['', '', '', '', '', '', '', '', '']; over = false; draw(); bind(); }; }
    function bot() { var w = win(b); if (w) return end(w); var m = -1, best = -3, e = []; for (var i = 0; i < 9; i++) if (!b[i]) e.push(i); if (Math.random() < .25) m = e[(Math.random() * e.length) | 0]; else e.forEach(function (i) { b[i] = 'O'; var s = mm(b, 'X'); b[i] = ''; if (s > best) { best = s; m = i; } }); b[m] = 'O'; w = win(b); if (w) return end(w); draw(); bind(); }
    function bind() { box.querySelector('.ttt').onclick = function (e) { var c = e.target.closest('.tc'); if (!c || over || b[+c.dataset.i]) return; b[+c.dataset.i] = 'X'; draw('Chef is thinking…'); var w = win(b); if (w) return end(w); setTimeout(bot, 450); }; }
    draw(); bind();
  };
  // ----- Dish Catcher -----
  A.games.catch = function (box) {
    var best = +(localStorage.getItem('devarshi_best') || 0);
    box.innerHTML = '<div class="card"><div class="gh"><b>Dish Catcher</b><span>Best: <b id="cb2">' + best + '</b></span></div><canvas id="cc" class="cc" aria-label="Catch the falling dishes"></canvas><p class="center mu" id="cm2">Move to catch dishes 🍛 — dodge the cockroaches 🪳. Tap to start.</p></div>';
    var c = $('#cc'), x = c.getContext('2d'), W = c.width = Math.min(c.parentNode.clientWidth - 32, 560), H = c.height = 320, bx = W / 2, items = [], score = 0, lives = 3, run = false, t0 = 0, last = 0, tl = 30;
    c.style.width = W + 'px'; c.style.height = H + 'px';
    function pos(e) { var r = c.getBoundingClientRect(); bx = Math.max(24, Math.min(W - 24, (e.clientX - r.left) * (W / r.width))); }
    c.onpointermove = pos; c.onpointerdown = function (e) { pos(e); if (!run) start(); };
    function start() { items = []; score = 0; lives = 3; tl = 30; run = true; t0 = performance.now(); last = t0; requestAnimationFrame(loop); }
    function loop(now) {
      if (!document.body.contains(c)) return; var dt = Math.min((now - last) / 1000, .05); last = now;
      if (run) { tl = 30 - (now - t0) / 1000; if (Math.random() < dt * (1.6 + (30 - tl) / 14)) items.push({ x: 20 + Math.random() * (W - 40), y: -20, v: 110 + Math.random() * 90 + (30 - tl) * 4, e: Math.random() < .22 ? '🪳' : ['🍛', '🍰', '🍹', '🍤', '🥭', '🍕'][(Math.random() * 6) | 0] });
        items.forEach(function (i) { i.y += i.v * dt; }); items = items.filter(function (i) { if (i.y > H - 46 && i.y < H - 12 && Math.abs(i.x - bx) < 34) { if (i.e === '🪳') lives--; else score++; return false; } if (i.y > H + 20) return false; return true; }); if (lives <= 0 || tl <= 0) { run = false; if (score > best) { best = score; localStorage.setItem('devarshi_best', best); $('#cb2').textContent = best; } $('#cm2').textContent = 'Game over — you caught ' + score + ' dishes. Tap to play again.'; if (score > 15 && A.confetti) A.confetti(); } }
      x.clearRect(0, 0, W, H); x.fillStyle = '#0d0a08'; x.fillRect(0, 0, W, H); x.font = '26px serif'; x.textAlign = 'center'; items.forEach(function (i) { x.fillText(i.e, i.x, i.y); }); x.font = '38px serif'; x.fillText('🧺', bx, H - 12);
      x.font = '600 14px Inter'; x.fillStyle = '#f3d98b'; x.textAlign = 'left'; x.fillText('Score ' + score + '   ' + '❤'.repeat(Math.max(lives, 0)), 10, 20); x.textAlign = 'right'; x.fillText(run ? Math.ceil(tl) + 's' : '', W - 10, 20);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  };
  // ----- Lucky Spin -----
  var SEG = [['5% OFF', 'LUCKY5', 5, 300], ['Try again'], ['8% OFF', 'LUCKY8', 8, 400], ['Try again'], ['5% OFF', 'LUCKY5', 5, 300], ['Sweet luck!']];
  A.games.spin = function (box) {
    box.innerHTML = '<div class="card center"><div class="gh"><b>Lucky Spin</b><span>One spin per visit</span></div><div class="wheel"><i class="ptr"></i><canvas id="wc" width="300" height="300" aria-label="Prize wheel"></canvas></div><button class="gbtn" id="sb" type="button">' + (S.spun ? 'Already spun' : '🎡 Spin the wheel') + '</button><p class="mu" id="sm2">' + (S.prize ? 'Your prize: ' + S.prize.code + ' (' + S.prize.pct + '% off) — applies at the bill.' : 'Win a discount code for your bill.') + '</p></div>';
    var c = $('#wc'), x = c.getContext('2d'), ang = 0; function draw() { x.clearRect(0, 0, 300, 300); x.save(); x.translate(150, 150); x.rotate(ang); var n = SEG.length, a = 2 * Math.PI / n; for (var i = 0; i < n; i++) { x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 146, i * a, (i + 1) * a); x.fillStyle = ['#7a1f2b', '#1e1814', '#8a6d1d', '#1e1814', '#7a1f2b', '#2a1d0b'][i]; x.fill(); x.strokeStyle = '#d4af37'; x.lineWidth = 2; x.stroke(); x.save(); x.rotate(i * a + a / 2); x.fillStyle = '#f6efe4'; x.font = '600 14px Inter'; x.textAlign = 'right'; x.fillText(SEG[i][0], 128, 5); x.restore(); } x.restore(); x.beginPath(); x.arc(150, 150, 20, 0, 6.3); x.fillStyle = '#d4af37'; x.fill(); }
    draw();
    $('#sb').onclick = function () {
      if (S.spun) return; S.spun = true; this.textContent = 'Spinning…'; var idx = (Math.random() * SEG.length) | 0, n = SEG.length, a = 2 * Math.PI / n, target = 2 * Math.PI * 5 + (1.5 * Math.PI - (idx * a + a / 2)), t0 = performance.now(), from = ang, d = 4200;
      (function f(t) { var p = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - p, 3); ang = from + (target - from) * e; draw(); if (p < 1) return requestAnimationFrame(f); var w = SEG[idx]; $('#sb').textContent = 'Already spun'; if (w[1]) { S.prize = { code: w[1], pct: w[2], max: w[3] }; S.coupon = w[1]; $('#sm2').textContent = '🎉 You won ' + w[0] + '! Code ' + w[1] + ' is ready — it applies at the bill.'; A.toast('🎉 ' + w[0] + ' — code ' + w[1] + ' saved'); if (A.confetti) A.confetti(); } else $('#sm2').textContent = 'So close! Better luck at the dessert menu 🍮'; })(t0);
    };
  };
})();
