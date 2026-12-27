/* While-you-wait zone: stories, memory, trivia, doodle, ambience, live kitchen */
(function () {
  "use strict";
  var A = window.AU, $ = A.$, $$ = A.$$, D = window.AU_DATA, S = A.S, tab = 'story', timers = [], actx = null, amb = null;
  var TABS = [['story', '📖', 'Stories'], ['catch', '🧺', 'Catcher'], ['ttt', '⭕', 'Tic‑Tac‑Toe'], ['spin', '🎡', 'Lucky Spin'], ['memory', '🧠', 'Memory'], ['trivia', '❓', 'Trivia'], ['doodle', '✏️', 'Doodle'], ['music', '🎵', 'Music'], ['kitchen', '🔥', 'Kitchen']];
  function clear() { timers.forEach(clearInterval); timers = []; }
  A.render_play = function () {
    var ac = A.active();
    $('#v-play').innerHTML = '<div class="card wh"><span>' + (ac ? '⏳' : '🎮') + '</span><div><b id="pw">' + (ac ? 'About ' + A.eta(ac) + ' min to go' : 'Unwind at your table') + '</b><p>' + (ac ? 'Your order is cooking. Time passes faster with a little play.' : 'Games, stories and music — for whenever you like.') + '</p></div></div><div class="tabs">' + TABS.map(function (t) { return '<button class="tab' + (t[0] === tab ? ' on' : '') + '" data-t="' + t[0] + '" type="button"><span>' + t[1] + '</span>' + t[2] + '</button>'; }).join('') + '</div><div id="pz"></div>';
    $('.tabs').onclick = function (e) { var b = e.target.closest('.tab'); if (!b) return; tab = b.dataset.t; $$('.tab').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(); };
    timers.push(setInterval(function () { var a = A.active(), w = $('#pw'); if (w && a) w.textContent = 'About ' + A.eta(a) + ' min to go'; if (S.view !== 'play') clear(); }, 1000));
    draw();
  };
  function draw() { var f = { story: story, memory: memory, trivia: trivia, doodle: doodle, music: music, kitchen: kitchen }[tab] || A.games[tab]; f($('#pz')); }
  // ----- stories (auto-advance) -----
  function story(box) {
    var ids = []; S.orders.forEach(function (o) { o.items.forEach(function (l) { if (ids.indexOf(l.id) < 0) ids.push(l.id); }); }); if (!ids.length) ids = [6, 12, 17, 26];
    var i = 0; function show() { var it = A.item(ids[i % ids.length]); box.innerHTML = '<div class="card stor"><div class="sp2">' + ids.map(function (_, k) { return '<i class="' + (k === i % ids.length ? 'on' : '') + '"></i>'; }).join('') + '</div><div class="se">' + it.e + '</div><h3 class="serif">' + it.n + '</h3><p>' + (D.STORY[it.id] || D.CSTORY[it.cat]) + '</p><small class="mu">' + (S.orders.length ? 'From your order' : 'Chef’s stories') + ' · auto-playing</small></div>'; }
    show(); timers.push(setInterval(function () { if (tab !== 'story') return; i++; show(); }, 5000));
  }
  // ----- memory match -----
  function memory(box) {
    var E = ['🍛', '🍰', '🍹', '🍤', '🥭', '🍋', '🍄', '🍫'], deck = E.concat(E).sort(function () { return Math.random() - .5; }), open = [], moves = 0, done = 0, lock = false;
    box.innerHTML = '<div class="card"><div class="gh"><b>Memory match</b><span>Moves: <b id="mv">0</b></span></div><div class="mem" id="mem">' + deck.map(function (e, i) { return '<button class="mc" data-i="' + i + '" type="button" aria-label="Card"><span class="f">' + e + '</span><span class="b">✦</span></button>'; }).join('') + '</div><p class="mu center" id="mm">Find all 8 pairs.</p></div>';
    $('#mem').onclick = function (e) {
      var b = e.target.closest('.mc'); if (!b || lock || b.classList.contains('up') || b.classList.contains('ok')) return; b.classList.add('up'); open.push(b);
      if (open.length === 2) { moves++; $('#mv').textContent = moves; var a = open[0], c = open[1]; if (deck[a.dataset.i] === deck[c.dataset.i]) { a.classList.add('ok'); c.classList.add('ok'); open = []; if (++done === 8) { $('#mm').textContent = '🎉 Done in ' + moves + ' moves!'; if (A.confetti) A.confetti(); } } else { lock = true; setTimeout(function () { a.classList.remove('up'); c.classList.remove('up'); open = []; lock = false; }, 800); } }
    };
  }
  // ----- trivia -----
  function trivia(box) {
    var q = 0, sc = 0;
    function show() {
      if (q >= D.TRIVIA.length) { box.innerHTML = '<div class="card center"><div class="se">🏆</div><h3 class="serif">You scored ' + sc + ' / ' + D.TRIVIA.length + '</h3><p class="mu">' + (sc > 4 ? 'A true food connoisseur!' : 'Good try — one more round?') + '</p><button class="gbtn" id="again" type="button">Play again</button></div>'; $('#again').onclick = function () { q = 0; sc = 0; show(); }; return; }
      var t = D.TRIVIA[q]; box.innerHTML = '<div class="card"><div class="gh"><b>Food trivia</b><span>' + (q + 1) + ' / ' + D.TRIVIA.length + '</span></div><h3 class="serif tq">' + t[0] + '</h3><div class="opts">' + t[1].map(function (o, i) { return '<button class="opt" data-i="' + i + '" type="button">' + o + '</button>'; }).join('') + '</div></div>';
      $$('.opt').forEach(function (b) { b.onclick = function () { var ok = +b.dataset.i === t[2]; if (ok) sc++; $$('.opt').forEach(function (x) { x.disabled = true; if (+x.dataset.i === t[2]) x.classList.add('ok'); }); if (!ok) b.classList.add('no'); setTimeout(function () { q++; show(); }, 1000); }; });
    }
    show();
  }
  // ----- doodle pad -----
  function doodle(box) {
    box.innerHTML = '<div class="card"><div class="gh"><b>Doodle on the table</b><button class="link" id="dc" type="button">Clear</button></div><canvas id="dd" class="dd" aria-label="Drawing pad"></canvas><div class="chips" id="dcol">' + ['#d4af37', '#f6efe4', '#e0607e', '#4fc3f7', '#7bd88f'].map(function (c, i) { return '<button class="sw' + (i ? '' : ' on') + '" data-c="' + c + '" style="background:' + c + '" type="button" aria-label="Colour"></button>'; }).join('') + '</div></div>';
    var c = $('#dd'), x = c.getContext('2d'), r = c.getBoundingClientRect(), col = '#d4af37', dn = false, px, py; c.width = r.width * 2; c.height = 260 * 2; x.scale(2, 2); x.lineCap = 'round'; x.lineWidth = 4;
    function pos(e) { var b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    c.onpointerdown = function (e) { dn = true; var p = pos(e); px = p[0]; py = p[1]; c.setPointerCapture(e.pointerId); }; c.onpointermove = function (e) { if (!dn) return; var p = pos(e); x.strokeStyle = col; x.beginPath(); x.moveTo(px, py); x.lineTo(p[0], p[1]); x.stroke(); px = p[0]; py = p[1]; }; c.onpointerup = function () { dn = false; };
    $('#dc').onclick = function () { x.clearRect(0, 0, c.width, c.height); }; $('#dcol').onclick = function (e) { var b = e.target.closest('.sw'); if (!b) return; col = b.dataset.c; $$('#dcol .sw').forEach(function (s) { s.classList.toggle('on', s === b); }); };
  }
  // ----- ambience (Web Audio synth, starts only on tap) -----
  function stopAmb() { if (amb) { amb.stop(); amb = null; } }
  function noise(ctx) { var b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; var s = ctx.createBufferSource(); s.buffer = b; s.loop = true; return s; }
  function startAmb(kind) {
    stopAmb(); actx = actx || new (window.AudioContext || window.webkitAudioContext)(); var ctx = actx, g = ctx.createGain(); g.gain.value = .0001; g.connect(ctx.destination); g.gain.exponentialRampToValueAtTime(.5, ctx.currentTime + 1.5); var nodes = [], iv = null;
    if (kind === 'lounge') { var ch = [[261.6, 329.6, 392, 493.9], [174.6, 220, 261.6, 329.6], [196, 246.9, 293.7, 392], [220, 261.6, 329.6, 392]], k = 0; iv = setInterval(function () { var c = ch[(k >> 2) % 4], f = c[k % 4], o = ctx.createOscillator(), e = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; e.gain.setValueAtTime(.0001, ctx.currentTime); e.gain.exponentialRampToValueAtTime(.18, ctx.currentTime + .05); e.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.8); o.connect(e); e.connect(g); o.start(); o.stop(ctx.currentTime + 2); k++; }, 520); }
    else { var n = noise(ctx), f = ctx.createBiquadFilter(), lf = ctx.createOscillator(), lg = ctx.createGain(); f.type = kind === 'rain' ? 'highpass' : 'lowpass'; f.frequency.value = kind === 'rain' ? 1800 : 420; n.connect(f); f.connect(g); if (kind === 'ocean') { lf.frequency.value = .12; lg.gain.value = 260; lf.connect(lg); lg.connect(f.frequency); lf.start(); nodes.push(lf); } n.start(); nodes.push(n); }
    amb = { stop: function () { if (iv) clearInterval(iv); try { g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .6); } catch (e) {} setTimeout(function () { nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); g.disconnect(); }, 700); } };
  }
  function music(box) {
    box.innerHTML = '<div class="card"><div class="gh"><b>Table ambience</b><span id="mstate">' + (amb ? 'Playing' : 'Off') + '</span></div><p class="mu">Soft sound for your table. Tap one to start, tap again to stop.</p><div class="grid2">' + [['lounge', '🎹', 'Lounge piano'], ['rain', '🌧', 'Soft rain'], ['ocean', '🌊', 'Ocean waves']].map(function (m) { return '<button class="tile" data-m="' + m[0] + '" type="button"><span>' + m[1] + '</span>' + m[2] + '</button>'; }).join('') + '<button class="tile" data-m="off" type="button"><span>⏹</span>Stop</button></div></div>';
    box.onclick = function (e) { var b = e.target.closest('[data-m]'); if (!b) return; if (b.dataset.m === 'off') { stopAmb(); $('#mstate').textContent = 'Off'; return; } try { startAmb(b.dataset.m); $('#mstate').textContent = 'Playing'; } catch (er) { A.toast('Audio is not available on this device'); } };
  }
  // ----- live kitchen scene -----
  function kitchen(box) {
    var lines = ['Searing on the tandoor…', 'Tempering whole spices…', 'Reducing the gravy…', 'Folding in fresh herbs…', 'Plating at the pass…'];
    box.innerHTML = '<div class="card kit"><div class="gh"><b>Live from the kitchen</b><span class="live">● LIVE</span></div><div class="scene"><div class="hat">👨‍🍳</div><div class="pan"><i></i><i></i><i></i></div><div class="flame"><span></span><span></span><span></span><span></span></div><div class="stm"><i></i><i></i><i></i></div></div><p class="center" id="kl">' + lines[0] + '</p><small class="mu center">Illustration — a calm look at how your meal is made.</small></div>';
    var k = 0; timers.push(setInterval(function () { var e = $('#kl'); if (e) e.textContent = lines[++k % lines.length]; }, 2200));
  }
})();
