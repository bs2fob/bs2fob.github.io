// fig.js
var Fig = (function(){
  var C = { bg:'#0a1520', ink:'#e2ebf0', dim:'#93a7b2', faint:'rgba(150,185,205,.16)', line:'rgba(150,185,205,.38)', teal:'#3aa9c4', amber:'#cf822f' };
  var FONT = "'Noto Sans KR',-apple-system,'Segoe UI',sans-serif";
  var S = {};
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 그리기 도구
  function rng(s){ return function(){ s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r){ return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185 * r()); }
  function mix(a, b, t){ return a + (b - a) * t; }
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function rgba(hex, a){ var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function pen(g){
    return {
      txt: function(s, x, y, o){ o = o || {}; g.font = (o.b ? '600 ' : '') + (o.s || 13) + 'px ' + FONT; g.textAlign = o.a || 'left'; g.textBaseline = o.v || 'middle'; g.fillStyle = o.c || C.dim; g.fillText(s, x, y); },
      line: function(p, c, w, dash){ g.beginPath(); for (var i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[i], p[i + 1]); g.setLineDash(dash || []); g.strokeStyle = c; g.lineWidth = w || 1; g.lineJoin = 'round'; g.lineCap = dash ? 'butt' : 'round'; g.stroke(); g.setLineDash([]); },
      dot: function(x, y, r, c){ g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fillStyle = c; g.fill(); },
      ring: function(x, y, r, c, w){ g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.strokeStyle = c; g.lineWidth = w || 1; g.stroke(); },
      glow: function(x, y, r, c, a){ var k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, rgba(c, a || .5)); k.addColorStop(1, rgba(c, 0)); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); },
      box: function(x, y, w, h, r, fill, stroke, lw, dash){ g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.setLineDash(dash || []); g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); g.setLineDash([]); } },
      arrow: function(x1, y1, x2, y2, c, w){ var a = Math.atan2(y2 - y1, x2 - x1), h = 5 + (w || 1) * 1.6; this.line([x1, y1, x2 - Math.cos(a) * h * .7, y2 - Math.sin(a) * h * .7], c, w); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - h * Math.cos(a - .45), y2 - h * Math.sin(a - .45)); g.lineTo(x2 - h * Math.cos(a + .45), y2 - h * Math.sin(a + .45)); g.fillStyle = c; g.fill(); }
    };
  }

  // 01_0 확보점이 있을 때와 없을 때의 등반
  S.climb = function(a){
    var N = 210, TOP = 120, gap = 8, p = .05, r, seed = 7, n, h, anc, A, B, wait, acc = 0;
    function reset(){ r = rng(seed += 13); n = 0; h = [0, 0]; anc = 0; A = [0]; B = [0]; wait = 0; }
    reset();
    a.slider(a.L('확보 간격', 'Anchor spacing'), 4, 30, 1, gap, function(v){ gap = v; seed -= 13; reset(); });
    a.slider(a.L('미끄러질 확률', 'Slip chance'), 1, 12, 1, 5, function(v){ p = v / 100; seed -= 13; reset(); }, function(v){ return v + '%'; });
    function tick(){
      if (n >= N) { if (++wait > 60) reset(); return; }
      n++;
      var slip = r() < p;
      h[0] = h[0] >= TOP ? TOP : slip ? 0 : h[0] + 1;
      h[1] = h[1] >= TOP ? TOP : slip ? anc : h[1] + 1;
      if (h[1] - anc >= gap) anc = h[1];
      A.push(h[0]); B.push(h[1]);
    }
    return { warm: 7, step: function(dt){ acc += dt * 20; while (acc > 1) { acc--; tick(); } }, draw: function(){
      var W = a.W, H = a.H, d = a.d, x0 = 26, x1 = W - 86, y0 = H - 34, y1 = 34;
      var X = function(i){ return x0 + (x1 - x0) * i / N; }, Y = function(v){ return y0 - (y0 - y1) * v / TOP; };
      d.line([x0, y1, W - 16, y1], C.line, 1, [2, 4]); d.txt(a.L('정상', 'Summit'), x0, y1 - 12);
      d.line([x0, y0, W - 16, y0], C.line, 1); d.txt(a.L('바닥', 'Ground'), x0, y0 + 14); d.txt(a.L('시간 →', 'Time →'), x1, y0 + 14, { a: 'right' });
      for (var k = gap; k <= anc; k += gap) { var i = B.indexOf(k); if (i > 0) { d.line([X(i), Y(k), X(n), Y(k)], rgba(C.teal, .18), 1); d.dot(X(i), Y(k), 2.6, C.teal); } }
      function tr(T, c){ var q = []; T.forEach(function(v, i){ q.push(X(i), Y(v)); }); d.line(q, c, 2); }
      tr(A, C.amber); tr(B, C.teal);
      d.glow(X(n), Y(h[0]), 14, C.amber); d.dot(X(n), Y(h[0]), 4.5, C.amber); d.glow(X(n), Y(h[1]), 14, C.teal); d.dot(X(n), Y(h[1]), 4.5, C.teal);
      var ya = Y(h[0]), yb = Y(h[1]); if (Math.abs(ya - yb) < 18) { var m = (ya + yb) / 2; yb = m - 9; ya = m + 9; }
      d.txt(a.L('확보 있음', 'Anchored'), X(n) + 10, yb, { c: C.ink }); d.txt(a.L('확보 없음', 'No anchors'), X(n) + 10, clamp(ya, 0, y0 - 6), { c: C.ink });
      a.read(a.L('같은 순간에 미끄러져도 확보가 있으면 높이 ' + h[1] + '.. 없으면 ' + h[0], 'Slipping at the same moments: height ' + h[1] + ' with anchors, ' + h[0] + ' without'));
    } };
  };

  // 02_1 콩자루로 가르는 연역·귀납·가추
  S.beans = function(a){
    var mode = 2, t = 0, r = rng(5), bag = [], pile = [], i;
    for (i = 0; i < 60; i++) bag.push([(r() - .5) * 1.7, r(), r() * 3]);
    for (i = 0; i < 13; i++) pile.push([(r() - .5) * 2, r() * r(), r() * 3]);
    a.seg([a.L('연역', 'Deduction'), a.L('귀납', 'Induction'), a.L('가추', 'Abduction')], mode, function(v){ mode = v; t = 0; });
    function bean(g, x, y, q, st){ g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.ellipse(0, 0, 6.2, 4.2, 0, 0, 6.2832); if (st) { g.fillStyle = '#eef3f2'; g.fill(); } else { g.fillStyle = 'rgba(120,145,160,.28)'; g.fill(); g.strokeStyle = C.dim; g.lineWidth = 1; g.stroke(); } g.restore(); }
    var NAMES = [a.L('규칙', 'Rule'), a.L('사례', 'Case'), a.L('결과', 'Result')], SAY = [a.L('자루의 콩은 희다', 'The bag is all white'), a.L('자루에서 나왔다', 'From this bag'), a.L('이 콩들은 희다', 'These are white')];
    var GET = [2, 0, 1];
    return { warm: 4.6, step: function(dt){ t += dt; if (t > 8) t = 0; }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, bx = W * .24, by = H * .6, tx = W * .76, u = ease((t - .8) / 2.4), done = ease((t - 3.2) / .8);
      var bagKnown = mode !== 1, pileKnown = mode !== 0 || done > .5;
      d.line([W * .06, by + 12, W * .94, by + 12], C.line, 1);
      g.beginPath(); g.moveTo(bx - 34, H * .16); g.bezierCurveTo(bx - 40, H * .25, bx - 80, H * .3, bx - 66, by + 10); g.lineTo(bx + 66, by + 10); g.bezierCurveTo(bx + 80, H * .3, bx + 40, H * .25, bx + 34, H * .16); g.fillStyle = 'rgba(217,138,53,.10)'; g.fill(); g.strokeStyle = C.amber; g.lineWidth = 1.6; g.stroke();
      d.line([bx - 34, H * .165, bx + 34, H * .165], C.amber, 1.6);
      bag.forEach(function(b){ var y = b[1], w = mix(56, 40, y); bean(g, bx + b[0] * w * 1.12, by + 2 - y * H * .27, b[2], bagKnown); });
      pile.forEach(function(b, i){
        var x = tx + b[0] * 34, y = by + 5 - b[1] * 26 * (1 - Math.abs(b[0]) * .5), k = i / 13;
        if (mode === 2) { bean(g, x, y, b[2], true); return; }
        var v = mode === 0 ? ease((t - .6 - k * 1.2) / 1.4) : ease((t - .4 - k * 4) / 1.1);
        if (v <= 0) return;
        bean(g, mix(bx, x, v), mix(H * .16, y, v) - Math.sin(v * Math.PI) * H * .12, b[2] + v * 4, mode === 1 || pileKnown);
      });
      if (mode === 2) { g.save(); g.beginPath(); g.rect(0, 0, mix(bx, tx, u) + 2, H); g.clip(); g.beginPath(); g.moveTo(bx, H * .14); g.bezierCurveTo(W * .4, -H * .04, W * .62, H * .02, tx, by - 34); g.setLineDash([3, 6]); g.lineDashOffset = -t * 18; g.strokeStyle = C.teal; g.lineWidth = 2.4; g.stroke(); g.restore(); g.setLineDash([]); if (u > .6) { d.glow(W * .5, H * .25, 40, C.teal, .3 * done); d.txt('?', W * .5, H * .26, { a: 'center', s: 30, b: 1, c: C.ink }); } }
      if (mode === 0 && !pileKnown && t > 2) d.txt('?', tx, by - 42, { a: 'center', s: 24, b: 1, c: C.ink });
      if (mode === 1 && t > 4.6) d.txt('?', bx, H * .1, { a: 'center', s: 24, b: 1, c: C.ink });
      var cw = (W - 48) / 3, cy = H - 62;
      for (var k = 0; k < 3; k++) { var x = 16 + k * (cw + 8), got = k === GET[mode], on = !got || done > .1; d.box(x, cy, cw, 48, 8, got ? rgba(C.teal, .28 * done) : 'rgba(255,255,255,.04)', got ? C.teal : C.line, got ? 1.6 : 1, got ? [3, 3] : null); d.txt(NAMES[k], x + cw / 2, cy + 15, { a: 'center', s: 12 }); d.txt(on ? SAY[k] : '?', x + cw / 2, cy + 33, { a: 'center', c: C.ink, s: a.lang === 'en' && W < 520 ? 11 : 13 }); }
      a.read([a.L('규칙과 사례를 쥐고 결과를 끌어낸다. 전제가 맞으면 틀릴 수 없다.', 'From rule and case to the result. If the premises hold, it cannot fail.'), a.L('사례와 결과를 쥐고 규칙 쪽으로 간다. 자루를 다 비우기 전까지는 확률이다.', 'From case and result toward the rule. Only probable until the bag is empty.'), a.L('규칙과 결과를 쥐고 사례를 세운다. 보지 못한 사건을 내놓는다.', 'From rule and result to the case. It proposes an event nobody saw.')][mode]);
    } };
  };

  // 02_2 동전의 불확실성
  S.entropy = function(a){
    var p = .85, r = rng(11), L = [], acc = 0, off = 0;
    function H2(p){ return p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)); }
    a.slider(a.L('앞면이 나올 확률', 'Chance of heads'), 2, 98, 1, 85, function(v){ p = v / 100; L = []; }, function(v){ return (v / 100).toFixed(2); });
    function flip(){ var h = r() < p; L.push([h, -Math.log2(h ? p : 1 - p)]); if (L.length > 400) L.shift(); }
    return { warm: 24, step: function(dt){ acc += dt * 6; while (acc > 1) { acc--; flip(); } off = acc; }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = 34, x1 = W * .44, y0 = H - 34, y1 = 40, q = [], i;
      var X = function(v){ return x0 + (x1 - x0) * v; }, Y = function(v){ return y0 - (y0 - y1) * v; };
      d.txt(a.L('불확실성 H (비트)', 'Uncertainty H (bits)'), x0 - 18, 18);
      [0, .5, 1].forEach(function(v){ d.line([x0, Y(v), x1, Y(v)], C.faint); d.txt(String(v), x0 - 7, Y(v), { a: 'right', s: 12 }); d.txt(String(v), X(v), y0 + 14, { a: 'center', s: 12 }); });
      g.beginPath(); for (i = 0; i <= 80; i++) g.lineTo(X(i / 80), Y(H2(i / 80))); g.lineTo(x1, y0); g.lineTo(x0, y0); g.fillStyle = rgba(C.teal, .12); g.fill();
      for (i = 0; i <= 80; i++) q.push(X(i / 80), Y(H2(i / 80))); d.line(q, C.teal, 2);
      d.line([X(p), y0, X(p), Y(H2(p))], C.line, 1, [2, 3]); d.glow(X(p), Y(H2(p)), 20, C.amber); d.dot(X(p), Y(H2(p)), 5.5, C.amber);
      var a0 = W * .52, a1 = W - 18, bw = 12, n = Math.floor((a1 - a0) / bw), K = L.slice(-n), MX = 5.7, base = H - 58;
      var YB = function(v){ return base - (base - y1) * v / MX; };
      d.txt(a.L('들을 때마다의 놀라움 (비트)', 'Surprise at each toss (bits)'), a0, 18);
      d.line([a0, base, a1, base], C.line);
      K.forEach(function(k, i){ var x = a1 - (K.length - i) * bw, y = YB(k[1]); d.box(x + 1, y, bw - 3, Math.max(base - y, 1), [3, 3, 0, 0], k[0] ? C.teal : C.amber); if (k[0]) d.dot(x + bw / 2, base + 13, 4, C.teal); else d.ring(x + bw / 2, base + 13, 3.5, C.amber, 1.5); });
      var m = L.reduce(function(s, k){ return s + k[1]; }, 0) / (L.length || 1);
      d.line([a0, YB(H2(p)), a1, YB(H2(p))], C.ink, 1, [2, 3]); d.txt('H', a1 + 4, YB(H2(p)), { c: C.ink, s: 12 });
      d.dot(a0 + 5, H - 16, 4, C.teal); d.txt(a.L('앞', 'Heads'), a0 + 14, H - 15, { s: 12 }); d.ring(a0 + 62, H - 16, 3.5, C.amber, 1.5); d.txt(a.L('뒤', 'Tails'), a0 + 71, H - 15, { s: 12 });
      a.read(a.L('H = ' + H2(p).toFixed(2) + '비트.. 던진 ' + L.length + '번의 놀라움 평균 ' + m.toFixed(2) + '비트', 'H = ' + H2(p).toFixed(2) + ' bits; average surprise over ' + L.length + ' tosses: ' + m.toFixed(2) + ' bits'));
    } };
  };

  // 02_3 선별이 약하면 창고가 썩는다
  S.store = function(a){
    var N = 140, si = .2, st, hist, fly, r = rng(3), acc = 0, T = 0;
    function reset(){ st = []; for (var i = 0; i < N; i++) st.push(r() < .12 ? 2 : 1); hist = [frac()]; fly = []; T = 0; }
    function frac(){ var b = 0, n = 0; st.forEach(function(v){ if (v) n++; if (v === 2) b++; }); return n ? b / n : 0; }
    reset();
    a.slider(a.L('선별지력 SI', 'Soft Intelligence SI'), 0, 100, 5, 20, function(v){ si = v / 100; }, function(v){ return v + '%'; });
    a.button(a.L('처음부터', 'Restart'), reset);
    function tick(){
      var bad = false, any = false, i, k, v;
      for (k = 0; k < 3; k++) { i = Math.floor(r() * N); v = st[i]; if (!v) continue; if (v === 2 && r() < si) { st[i] = 0; fly.push([i, 2, 0, 1]); continue; } any = true; if (v === 2) bad = true; fly.push([i, v, 0, 0]); }
      if (any) { var e = st.indexOf(0); if (e < 0 || r() < .5) e = Math.floor(r() * N); st[e] = bad ? 2 : 1; fly.push([e, bad ? 2 : 1, 0, 2]); }
      if (++T % 4 === 0) { hist.push(frac()); if (hist.length > 220) hist.shift(); }
    }
    return { h: 310, warm: 26, step: function(dt){ acc += dt * 14; while (acc > 1) { acc--; tick(); } fly.forEach(function(f){ f[2] += dt * .9; }); fly = fly.filter(function(f){ return f[2] < 1; }); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, cols = 14, s = Math.min(13, W * .4 / cols), bx = 18, by = 36, col = [null, C.teal, C.amber], sx = W * .56, px = W * .82, my = by + s * 5;
      d.txt(a.L('창고 HI', 'Store HI'), bx, 18, { c: C.ink }); d.box(bx - 5, by - 5, cols * s + 10, 10 * s + 10, 8, 'rgba(255,255,255,.03)', C.line);
      function P(i){ return [bx + (i % cols + .5) * s, by + (Math.floor(i / cols) + .5) * s]; }
      st.forEach(function(v, i){ if (!v) return; var q = P(i); d.box(q[0] - s * .38, q[1] - s * .38, s * .76, s * .76, 2, col[v]); });
      d.txt(a.L('체 SI', 'Sieve SI'), sx, 18, { a: 'center', c: C.ink }); for (var y = by; y < by + s * 10; y += 9) d.line([sx, y, sx, y + mix(1.5, 7.5, si)], C.ink, 2);
      d.txt(a.L('부림 PI', 'Use PI'), px, 18, { a: 'center', c: C.ink }); d.ring(px, my, 20, C.line, 1.5); for (var k = 0; k < 6; k++) { var an = a.t * 1.4 + k * 1.047; d.line([px + Math.cos(an) * 9, my + Math.sin(an) * 9, px + Math.cos(an) * 16, my + Math.sin(an) * 16], C.ink, 2); }
      fly.forEach(function(f){ var q = P(f[0]), u = f[2], x, y;
        if (f[3] === 2) { x = mix(px, q[0], ease(u)); y = mix(my, q[1], ease(u)) + Math.sin(u * Math.PI) * s * 4.4; }
        else if (f[3] === 1) { if (u < .5) { x = mix(q[0], sx - 6, u * 2); y = mix(q[1], my, u); } else { x = sx - 6 - (u - .5) * 16; y = mix(mix(q[1], my, .5), by + s * 10 + 6, (u - .5) * 2); } }
        else { x = mix(q[0], px, ease(u)); y = mix(q[1], my, ease(u)); }
        d.glow(x, y, 9, col[f[1]], .5); d.dot(x, y, 3.2, col[f[1]]); });
      var gy = H - 16, gt = by + 10 * s + 42, gx = 18, gw = W - 36, Y = function(v){ return gy - (gy - gt) * v; }, q = [];
      d.txt(a.L('창고에서 못 쓸 재료의 비율', 'Share of unusable material in the store'), gx, gt - 12); d.line([gx + 34, gy, gx + gw, gy], C.line); d.line([gx + 34, gt, gx + gw, gt], C.faint); d.txt('0', gx + 27, gy, { a: 'right', s: 12 }); d.txt('100%', gx + 31, gt + 4, { a: 'right', s: 11 }); gx += 34; gw -= 34;
      hist.forEach(function(v, i){ q.push(gx + gw * i / 219, Y(v)); }); d.line(q, C.amber, 2); var e = hist.length - 1; d.dot(gx + gw * e / 219, Y(hist[e]), 4, C.amber);
      d.box(W - 196 > W * .5 ? W - 178 : W * .55, gt - 18, 10, 10, 2, C.teal); d.txt(a.L('쓸 재료', 'Usable'), (W - 196 > W * .5 ? W - 178 : W * .55) + 15, gt - 12, { s: 12 }); d.box(W - 92, gt - 18, 10, 10, 2, C.amber); d.txt(a.L('못 쓸 재료', 'Unusable'), W - 77, gt - 12, { s: 12 });
      a.read(a.L('SI ' + Math.round(si * 100) + '%.. 못 쓸 재료 ' + Math.round(frac() * 100) + '%', 'SI ' + Math.round(si * 100) + '%; unusable material ' + Math.round(frac() * 100) + '%'));
    } };
  };

  // 03_1 세 가지 끌개
  S.attractor = function(a){
    var mode = 2, tr, yaw = .6, r = rng(21), age, sep;
    var F = [function(x, y, z){ return [-.35 * x, -.8 * y, 0]; }, function(x, y, z){ return [y, 1.1 * (1 - x * x) * y - x, 0]; }, function(x, y, z){ return [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z]; }];
    function reset(){ tr = []; age = 0; sep = []; if (mode === 2) { tr = [[[-6, -7, 22]], [[-6.0001, -7, 22]]]; } else for (var i = 0; i < 9; i++) { var q = i * .698 + .2, m = mode ? (i % 3 ? 3.2 : .25) : 3.4; tr.push([[Math.cos(q) * m, Math.sin(q) * m, 0]]); } }
    reset();
    a.seg([a.L('한 점', 'Point'), a.L('고리', 'Loop'), a.L('이상한 끌개', 'Strange attractor')], mode, function(v){ mode = v; reset(); });
    a.button(a.L('다시 출발', 'Start again'), reset);
    a.drag(function(dx){ yaw += dx * .01; });
    function rk(p, h){ var f = F[mode], k1 = f(p[0], p[1], p[2]), k2 = f(p[0] + h / 2 * k1[0], p[1] + h / 2 * k1[1], p[2] + h / 2 * k1[2]), k3 = f(p[0] + h / 2 * k2[0], p[1] + h / 2 * k2[1], p[2] + h / 2 * k2[2]), k4 = f(p[0] + h * k3[0], p[1] + h * k3[1], p[2] + h * k3[2]); return [0, 1, 2].map(function(i){ return p[i] + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); }); }
    return { warm: 24, step: function(dt){
      var h = .008, n = Math.max(1, Math.round(dt * (mode === 2 ? 1 : 1.6) / h)); yaw += dt * .12;
      for (var i = 0; i < n; i++) { age += h; tr.forEach(function(T){ T.push(rk(T[T.length - 1], h)); if (T.length > (mode === 2 ? 2600 : 900)) T.shift(); }); }
      if (mode === 2) { var p = tr[0][tr[0].length - 1], q = tr[1][tr[1].length - 1]; sep = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
      if (mode === 0 && age > 16 || mode === 1 && age > 40) reset();
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, cy = Math.cos(yaw), sy = Math.sin(yaw);
      function P(p){ if (mode < 2) return [W / 2 + p[0] * H * .135, H / 2 - p[1] * H * .125]; return [W / 2 + (p[0] * cy + p[1] * sy) * H * .0205, H * .95 - p[2] * H * .0188]; }
      g.globalCompositeOperation = 'lighter';
      tr.forEach(function(T, j){ var c = mode === 2 ? (j ? C.amber : C.teal) : C.teal, n = T.length, B = 14; for (var b = 0; b < B; b++) { var i0 = Math.floor(n * b / B), i1 = Math.min(n - 1, Math.floor(n * (b + 1) / B)), q = []; for (var i = i0; i <= i1; i++) { var s = P(T[i]); q.push(s[0], s[1]); } if (q.length > 2) d.line(q, rgba(c, .1 + .75 * (b + 1) / B), 1.3); } });
      tr.forEach(function(T, j){ var s = P(T[T.length - 1]), c = mode === 2 && j ? C.amber : C.teal; d.glow(s[0], s[1], 16, c, .8); d.dot(s[0], s[1], 3.4, C.ink); });
      g.globalCompositeOperation = 'source-over';
      if (mode === 0) { d.ring(W / 2, H / 2, 7, C.amber, 2); d.txt(a.L('끌개', 'Attractor'), W / 2 + 14, H / 2 - 14, { c: C.ink }); }
      if (mode === 2) { d.dot(20, 20, 4, C.teal); d.txt(a.L('궤적 1', 'Path 1'), 30, 21); d.dot(20, 40, 4, C.amber); d.txt(a.L('궤적 2', 'Path 2'), 30, 41); }
      a.read([a.L('어디서 출발해도 한 점에서 멈춘다. 식는 커피가 이렇다.', 'Wherever it starts, it stops at one point. Cooling coffee does this.'), a.L('안에서 출발하든 밖에서 출발하든 같은 고리를 돈다.', 'Starting inside or outside, it ends up circling the same loop.'), a.L('처음 차이 0.0001.. 지금 차이 ' + (typeof sep === 'number' ? sep.toFixed(sep < .1 ? 4 : 1) : '0.0001') + '. 그래도 둘 다 끌개를 벗어나지 않는다.', 'Initial gap 0.0001, gap now ' + (typeof sep === 'number' ? sep.toFixed(sep < .1 ? 4 : 1) : '0.0001') + '. Neither ever leaves the attractor.')][mode]);
    } };
  };

  // 03_1 데운 접시의 벌집 대류
  S.benard = function(a){
    var r = 1.9, A = .02, R = rng(9), P = [], i, cv = document.createElement('canvas'), GW = 210, GH = 62, im; cv.width = GW;
    var cg = cv.getContext('2d'), K = 6.2832 * 6.5 / GW;
    for (i = 0; i < 300; i++) P.push([R(), R(), R()]);
    a.slider(a.L('바닥 데우기', 'Heat from below'), 40, 300, 5, 190, function(v){ r = v / 100; }, function(v){ return (v / 100).toFixed(2); });
    function amp(){ return r > 1 ? A * A / (r - 1) : 0; }
    return { warm: 12, step: function(dt){
      for (var k = 0; k < 4; k++) A += dt / 4 * 1.6 * ((r - 1) * A - A * A * A); A = Math.max(A, .02);
      P.forEach(function(p){ var kx = 6.2832 * 3.25 * p[0], u = -A * .115 * Math.sin(kx) * Math.cos(Math.PI * p[1]), w = A * .75 * Math.cos(kx) * Math.sin(Math.PI * p[1]); p[0] += (u + (R() - .5) * .02) * dt; p[1] += (w + (R() - .5) * .12) * dt; if (p[0] < 0) p[0] += 1; if (p[0] > 1) p[0] -= 1; p[1] = clamp(p[1], .02, .98); });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = 18, w = W - 36, th = H * .46, gh = Math.round(GW * th / w), s = clamp(A / 1.2, 0, 1), i = 0, D;
      if (!im || gh !== GH) { GH = cv.height = gh; im = cg.createImageData(GW, GH); } D = im.data;
      for (var y = 0; y < GH; y++) for (var x = 0; x < GW; x++) { var X = x * K, Y = y * K, v = (Math.cos(X) + 2 * Math.cos(X / 2) * Math.cos(Y * .866)) / 3 * s, m = v > 0 ? v : 0, c = v < 0 ? -v * 2 : 0; D[i++] = 24 + 193 * m + 10 * c; D[i++] = 52 + 96 * m + 128 * c; D[i++] = 68 + 6 * m + 150 * c; D[i++] = 255; }
      cg.putImageData(im, 0, 0); g.save(); g.beginPath(); g.roundRect(x0, 30, w, th, 8); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(cv, x0, 30, w, th); g.restore(); d.box(x0, 30, w, th, 8, null, C.line);
      d.txt(a.L('위에서 본 접시', 'The dish from above'), x0, 15); 
      var y0 = 30 + th + 28, h = H - y0 - 14; d.txt(a.L('옆에서 본 기름', 'The oil from the side'), x0, y0 - 13); d.box(x0, y0, w, h, 6, 'rgba(255,255,255,.03)', C.line);
      var gr = g.createLinearGradient(0, y0 + h, 0, y0 + h - 16); gr.addColorStop(0, rgba(C.amber, clamp(r / 3, .1, .8))); gr.addColorStop(1, rgba(C.amber, 0)); g.fillStyle = gr; g.fillRect(x0 + 1, y0 + h - 16, w - 2, 15);
      P.forEach(function(p){ var up = Math.cos(6.2832 * 3.25 * p[0]) * s, T = clamp(1 - p[1] + up * .45, 0, 1); d.dot(x0 + p[0] * w, y0 + h - p[1] * h, 2.3, 'rgb(' + Math.round(mix(58, 230, T)) + ',' + Math.round(mix(169, 145, T)) + ',' + Math.round(mix(196, 55, T)) + ')'); });
      var nu = 1 + 2 * (r > 1 ? 1 - 1 / r : 0) * clamp(amp(), 0, 1);
      a.read(r <= 1 ? a.L('문턱 아래.. 기름은 가만히 있고 열만 위로 지나간다. 열 흐름 1.0배', 'Below the threshold: the oil stays still and heat just conducts. Heat flow ×1.0') : a.L('문턱을 넘었다. 칸이 생기고 열 흐름은 가만히 있을 때의 ' + nu.toFixed(1) + '배', 'Past the threshold: cells form and heat flows ×' + nu.toFixed(1) + ' of the still case'));
    } };
  };

  // 03_1 물속에서 저절로 닫히는 이중막
  S.vesicle = function(a){
    var R = rng(4), L, I, t, No = 58, Ni = 40, cc;
    function reset(){ L = []; I = []; t = 0; for (var i = 0; i < No + Ni; i++) { var o = i < No, q = (o ? i / No : (i - No) / Ni) * 6.2832; L.push({ o: o, q: q, x: (R() - .5) * 3.6, y: (R() - .5) * 1.9, a: R() * 6.28, d: 1.2 + 4.2 * Math.abs(Math.sin(q * 1.5 + .4)) + R() * 1.2 }); } for (i = 0; i < 70; i++) { var n = i < 34, rr = Math.sqrt(R()) * .44, th = R() * 6.28; I.push({ n: n, x: n ? Math.cos(th) * rr : (R() - .5) * 3.8, y: n ? Math.sin(th) * rr : (R() - .5) * 2 , vx: 0, vy: 0 }); } }
    reset(); a.button(a.L('다시 흩기', 'Scatter again'), reset);
    function rad(q){ return .72 + .02 * Math.sin(3 * q + a.t * 1.3) + .015 * Math.sin(2 * q - a.t * .9); }
    return { warm: 13, step: function(dt){
      t += dt; cc = 0;
      L.forEach(function(l){ var u = ease((t - l.d) / 2.2), R0 = rad(l.q) + (l.o ? .06 : -.06), tx = Math.cos(l.q) * R0, ty = Math.sin(l.q) * R0, ta = l.o ? l.q : l.q + Math.PI, s = 1 - Math.exp(-dt * 5 * u); if (u > .95) cc++; var da = Math.atan2(Math.sin(ta - l.a), Math.cos(ta - l.a)); l.x += (tx - l.x) * s + (R() - .5) * .9 * dt * (1 - u * .85); l.y += (ty - l.y) * s + (R() - .5) * .9 * dt * (1 - u * .85); l.a += da * s + (R() - .5) * 5 * dt * (1 - u * .9); });
      var shut = t > 8.8; I.forEach(function(p){ p.vx = p.vx * .92 + (R() - .5) * .09; p.vy = p.vy * .92 + (R() - .5) * .09; var x = p.x + p.vx * dt * 6, y = p.y + p.vy * dt * 6, r0 = Math.hypot(p.x, p.y), r1 = Math.hypot(x, y); if (p.n && r1 > .5) { x = p.x * .985; y = p.y * .985; } if (!p.n && r1 < .95 && r1 < r0) { x = p.x * 1.02; y = p.y * 1.02; } p.x = clamp(x, -2.1, 2.1); p.y = clamp(y, -1.08, 1.08); });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, s = H * .43, X = W / 2, Y = H / 2, shut = ease((t - 7.5) / 1.5);
      if (shut > 0) d.glow(X, Y, s * .72, C.amber, .16 * shut);
      I.forEach(function(p){ if (p.n) { if (shut > 0) d.dot(X + p.x * s, Y + p.y * s, 2.6, rgba(C.amber, shut)); } else d.dot(X + p.x * s, Y + p.y * s, 1.8, 'rgba(147,167,178,.5)'); });
      L.forEach(function(l){ var x = X + l.x * s, y = Y + l.y * s, c = Math.cos(l.a), n = Math.sin(l.a), hx = x + c * s * .055, hy = y + n * s * .055, px = -n * 2.2, py = c * 2.2; d.line([hx + px, hy + py, x + px * 1.3 - c * s * .045, y + py * 1.3 - n * s * .045], 'rgba(226,235,240,.5)', 1.3); d.line([hx - px, hy - py, x - px * 1.3 - c * s * .045, y - py * 1.3 - n * s * .045], 'rgba(226,235,240,.5)', 1.3); d.dot(hx, hy, 4, C.teal); });
      if (shut > .5) { d.dot(X, Y, 20, 'rgba(18,30,40,.85)'); d.txt(a.L('안', 'In'), X, Y, { a: 'center', c: C.ink, s: 15, b: 1 }); d.txt(a.L('밖', 'Out'), X + s * 1.35, Y, { a: 'center', c: C.ink, s: 15, b: 1 }); }
      d.dot(20, H - 38, 4, C.teal); d.txt(a.L('물과 어울리는 머리', 'Water-loving head'), 30, H - 37, { s: 12 }); d.line([15, H - 18, 26, H - 18], C.ink, 1.3); d.txt(a.L('물을 꺼리는 꼬리', 'Water-shy tail'), 30, H - 17, { s: 12 });
      a.read(t < 2 ? a.L('물속에 흩어진 지질 분자', 'Lipid molecules scattered in water') : shut < .9 ? a.L('꼬리끼리 안쪽으로 모여 이중막 조각이 된다', 'Tails tuck inward and patches of double layer form') : a.L('주머니가 닫혔다. 안쪽에 바깥과 다른 농도가 자리를 잡는다.', 'The pouch has closed. Inside, a concentration of its own settles in.'));
    } };
  };

  // 03_2 이름표가 붙은 채일 때와 떼어 볼 때
  S.tag = function(a){
    var mode = 1, t = 0, R = rng(8), B = [], i; for (i = 0; i < 90; i++) B.push([(R() - .5) * 2, .5 + R() * .5, R() * 6.28, R() * .5 - .25]);
    a.seg([a.L('1차 표상', 'First-order'), a.L('태그 인식', 'Tag recognition')], mode, function(v){ mode = v; t = 0; });
    var W3 = [a.L('위험', 'Danger'), a.L('바람?', 'Wind?'), a.L('먹이?', 'Food?')];
    return { warm: 4.8, step: function(dt){ t += dt; if (t > (mode ? 9 : 6)) t = 0; }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, by = H - 44, bx = W * .68, shake = ease((t - .5) / .4) * (1 - ease((t - 7.5) / 1)), k;
      d.line([14, by, W - 14, by], C.line);
      B.forEach(function(b){ var x = bx + b[0] * W * .15, h = b[1] * H * .5 * (1 - Math.abs(b[0]) * .35), s = Math.sin(a.t * 9 + b[2]) * 9 * shake + Math.sin(a.t * 1.3 + b[2]) * 2 + b[3] * 40; g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(x + s * .2, by - h * .6, x + s, by - h); g.strokeStyle = b[1] > .75 ? '#4fb4a0' : '#2f7f78'; g.lineWidth = 2; g.stroke(); });
      var run = mode ? 0 : ease((t - 1.7) / 1.8), ax = W * .3 - run * W * .42, hop = Math.abs(Math.sin(t * 11)) * 9 * (run > 0 && run < 1 ? 1 : 0), ay = by - hop;
      g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineCap = 'round'; g.save(); g.translate(ax, by); g.scale(1.45, 1.45); g.translate(-ax, -by);
      if (mode) { d.dot(ax, ay - 56, 9, C.ink); d.line([ax, ay - 46, ax, ay - 22], C.ink, 5); d.line([ax, ay - 22, ax - 7, ay - 2], C.ink, 4); d.line([ax, ay - 22, ax + 7, ay - 2], C.ink, 4); d.line([ax, ay - 40, ax + 12, ay - 30], C.ink, 3.5); }
      else { var f = run > .02 ? -1 : 1; g.save(); g.translate(ax, ay); g.scale(f, 1); g.beginPath(); g.ellipse(0, -16, 17, 9, 0, 0, 6.2832); g.fill(); g.beginPath(); g.ellipse(18, -25, 7, 5.5, .2, 0, 6.2832); g.fill(); d.line([15, -30, 11, -40], C.ink, 3.5); d.line([-10, -10, -12, -1], C.ink, 3); d.line([9, -10, 10, -1], C.ink, 3); g.restore(); }
      g.restore();
      function tag(s, x, y, c, al){ g.globalAlpha = al; g.font = '600 14px ' + FONT; var w = g.measureText(s).width + 26; d.box(x - w / 2, y - 14, w, 28, 6, '#10222f', c, 1.6); d.dot(x - w / 2 + 9, y, 2.4, c); d.txt(s, x + 5, y + 1, { a: 'center', c: C.ink, s: 14, b: 1 }); g.globalAlpha = 1; }
      var on = ease((t - .9) / .4), top = by - H * .42;
      if (!mode) tag(W3[0], bx, top + 26, C.amber, on);
      else for (k = 0; k < 3; k++) { var u = ease((t - 1.8 - k * .55) / .9), al = k ? u : on, x = bx + (k === 0 ? -1 : k === 1 ? 0 : 1) * Math.max(W * .15, 88) * (k ? 1 : u), y = mix(top + 26, H * .13 + (k === 1 ? -8 : 8), u) + Math.sin(a.t * 1.6 + k) * 3 * u; if (al > .01) { d.line([bx, top + 30, x, y + 14], rgba(C.dim, .5 * al * u), 1, [2, 4]); tag(W3[k], x, y, k ? C.teal : C.amber, al); } }
      a.read(mode ? (t < 1.8 ? a.L('풀숲이 흔들린다. 위험이라는 태그가 떠오른다.', 'The grass stirs. The tag “danger” comes up.') : a.L('태그를 떼어 보자 다른 태그가 들어선다. 아직 정해지지 않은 시간이 생긴다.', 'Once the tag comes loose, others can be tried. A stretch of not-yet-decided time opens.')) : a.L('흔들림이 곧 위험이다. 태그가 붙은 채여서 다른 태그가 들어설 틈이 없다.', 'The stirring simply is danger. The tag is stuck on, so nothing else can fit.'));
    } };
  };

  // 03_3 범위 밖으로 밀려나는 안정화 변수
  S.homeo = function(a){
    var N = 260, V, R = rng(31), on = 0, act, acc = 0, dead, NM = a.L('체온|에너지|연결|위험과의 거리', 'Body heat|Energy|Connection|Distance from danger').split('|'), DR = [-.5, -.75, -.4, -.6];
    function reset(){ V = [0, 1, 2, 3].map(function(i){ return { v: (R() - .5) * .8, h: [], ph: R() * 6 }; }); act = -1; dead = 0; }
    reset();
    a.seg([a.L('되돌림 켬', 'Correction on'), a.L('되돌림 끔', 'Correction off')], 0, function(v){ on = v; reset(); });
    function tick(){
      if (dead) { V.forEach(function(v){ v.h.push(null); if (v.h.length > N) v.h.shift(); }); if (++dead > 90) reset(); return; }
      var T = a.t; V.forEach(function(v, i){ v.v += DR[i] * .032 + (R() - .5) * .11 + Math.sin(T * .7 + v.ph) * .008; });
      if (on === 0) { if (act < 0) { var m = -1, w = .85; V.forEach(function(v, i){ if (Math.abs(v.v) > w) { w = Math.abs(v.v); m = i; } }); act = m; } if (act >= 0) { V[act].v += (.7 - V[act].v) * .085; if (V[act].v > .3) act = -1; } }
      V.forEach(function(v){ v.v = clamp(v.v, -2, 2); v.h.push(v.v); if (v.h.length > N) v.h.shift(); });
      if (on === 1 && V.every(function(v){ return v.v <= -1.9; })) dead = 1;
    }
    return { warm: 11, step: function(dt){ acc += dt * 24; while (acc > 1) { acc--; tick(); } }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = a.lang === 'en' ? 182 : 122, x1 = W - 20, rh = (H - 16) / 4, k = 0;
      V.forEach(function(v, i){
        var cy = 8 + rh * (i + .5), s = rh * .2, Y = function(q){ return cy - q * s; }, n = v.h.length, last = v.h[n - 1], out = last === null || Math.abs(last) > .85;
        if (out && last !== null) k++;
        d.box(x0, Y(1), x1 - x0, s * 2, 4, rgba(C.teal, .1)); d.txt(NM[i], x0 - 30, cy, { a: 'right', c: C.ink, s: a.lang === 'en' ? 12 : 13 });
        if (out && last !== null) { d.glow(x0 - 14, cy, 15, C.amber, .4 + .4 * Math.sin(a.t * 7)); d.dot(x0 - 14, cy, 5, C.amber); } else d.ring(x0 - 14, cy, 4.5, C.line, 1.4);
        var q = [], hot = null; function flush(){ if (q.length > 2) d.line(q, hot ? C.amber : C.teal, 2); }
        v.h.forEach(function(z, j){ var x = x1 - (n - j) * (x1 - x0) / N, h = z === null ? null : Math.abs(z) > .85; if (h !== hot) { flush(); q = hot === null || z === null ? [] : q.slice(-2); hot = h; } if (z !== null) q.push(x, Y(z)); }); flush();
        if (act === i) d.arrow(x1 + 8, cy + 14, x1 + 8, cy - 14, C.ink, 2);
      });
      a.read(dead ? a.L('신호가 모두 사라졌다. 정지이다.', 'Every signal is gone. This is a halt.') : on ? a.L('되돌리지 않으면 변수가 하나씩 범위 밖으로 밀려난다. 켜진 신호 ' + k + '개', 'With no correction, the variables slide out of range one by one. Signals on: ' + k) : a.L('하나를 되돌리는 동안 다른 하나가 흔들린다. 켜진 신호 ' + k + '개', 'While one is pulled back, another wavers. Signals on: ' + k));
    } };
  };

  // 04_1 눈금에 따라 갈리고 합쳐지는 방
  S.rooms = function(a){
    var D = [[45, 7, 5], [47, 8, 5], [52, 4, 3], [38, 16, 6], [41, 13, 6], [55, 3, 2]], RG = [[30, 60], [0, 20], [0, 8]], U = [[1, 1, 1], [5, 5, 2], [10, 10, 4]], lv = 0, cur = D.map(function(r){ return r.slice(); }), hov = -1;
    var AX = a.L('월세|역까지|햇빛', 'Rent|To station|Sunlight').split('|'), UN = a.L('만 원|분|시간', '0k won|min|h').split('|');
    a.seg([a.L('촘촘한 눈금', 'Fine ticks'), a.L('보통', 'Medium'), a.L('성긴 눈금', 'Coarse ticks')], 0, function(v){ lv = v; });
    function snap(v, k){ return Math.round(v / U[lv][k]) * U[lv][k]; }
    return { warm: 1, step: function(dt){ var s = 1 - Math.exp(-dt * 5); cur.forEach(function(c, i){ for (var k = 0; k < 3; k++) c[k] += (snap(D[i][k], k) - c[k]) * s; }); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, X = [W * .14, W * .5, W * .86], y0 = H - 30, y1 = 58, Y = function(v, k){ return y0 - (y0 - y1) * (v - RG[k][0]) / (RG[k][1] - RG[k][0]); };
      hov = -1; if (a.mx !== null) { var best = 16; cur.forEach(function(c, i){ for (var k = 0; k < 2; k++) if (a.mx >= X[k] && a.mx <= X[k + 1]) { var u = (a.mx - X[k]) / (X[k + 1] - X[k]), e = Math.abs(mix(Y(c[k], k), Y(c[k + 1], k + 1), u) - a.my); if (e < best) { best = e; hov = i; } } }); }
      X.forEach(function(x, k){ d.txt(AX[k], x, 17, { a: 'center', c: C.ink, b: 1 }); d.txt(a.L('단위 ', 'unit ') + (a.lang === 'en' && k === 0 ? U[lv][k] * 10 + 'k won' : U[lv][k] + (a.lang === 'en' ? ' ' : '') + UN[k]), x, 36, { a: 'center', s: 12 }); d.line([x, y0, x, y1], C.line, 1.5); for (var v = RG[k][0]; v <= RG[k][1] + .01; v += U[lv][k]) d.line([x - 6, Y(v, k), x + 6, Y(v, k)], C.dim, 1); [RG[k][0], RG[k][1]].forEach(function(v){ d.txt(String(a.lang === 'en' && k === 0 ? v * 10 : v), x - 11, Y(v, k), { a: 'right', s: 12 }); }); });
      var key = {}; D.forEach(function(r, i){ var s = r.map(snap).join(); (key[s] = key[s] || []).push(i); });
      cur.forEach(function(c, i){ var h = hov === i, q = []; for (var k = 0; k < 3; k++) q.push(X[k], Y(c[k], k)); d.line(q, h ? C.amber : rgba(C.teal, hov < 0 ? .85 : .3), h ? 3 : 2); });
      cur.forEach(function(c, i){ for (var k = 0; k < 3; k++) { d.dot(X[k], Y(c[k], k), 6, C.bg); d.dot(X[k], Y(c[k], k), 4.5, hov === i ? C.amber : C.teal); } });
      var n = Object.keys(key).length;
      if (hov >= 0) { var s = D[hov]; a.read(a.L('방 ' + (hov + 1) + '.. 월세 ' + snap(s[0], 0) + '만 원.. 역까지 ' + snap(s[1], 1) + '분.. 햇빛 ' + snap(s[2], 2) + '시간으로 읽힌다', 'Room ' + (hov + 1) + ' reads as rent ' + snap(s[0], 0) * 10 + 'k won, ' + snap(s[1], 1) + ' min, ' + snap(s[2], 2) + ' h of sun')); }
      else a.read(a.L('방 6개 가운데 이 눈금으로 구별되는 것은 ' + n + '개', 'Of 6 rooms, these ticks can tell ' + n + ' apart'));
    } };
  };

  // 04_3 쌓이는 세차와 관측의 눈금
  S.mercury = function(a){
    var yr = 0, TK = [1, 5, 10, 20, 50, 100, 200], ti = 5, MX = 500, hold = 0;
    a.slider(a.L('관측의 눈금', 'Observing tick'), 0, 6, 1, 5, function(v){ ti = v; }, function(v){ return TK[v] + '″'; });
    return { warm: 10, step: function(dt){ if (yr >= MX) { hold += dt; if (hold > 3) { yr = 0; hold = 0; } } else yr = Math.min(MX, yr + dt * 30); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, dev = 43 * yr / 100, tk = TK[ti], seen = Math.floor(dev / tk) * tk, cx = W * .3, cy = H * .5, A = Math.min(W * .155, H * .33), e = .36, ph = a.t * 2;
      function orb(w, c, dash, off){ var q = []; for (var i = 0; i <= 90; i++) { var f = i / 90 * 6.2832, r = A * (1 - e * e) / (1 + e * Math.cos(f)); q.push(cx + r * Math.cos(f + w), cy - r * Math.sin(f + w)); } d.line(q, c, 1.8, dash); var f2 = ph + .6 * Math.sin(ph), r2 = A * (1 - e * e) / (1 + e * Math.cos(f2)); d.dot(cx + r2 * Math.cos(f2 + w), cy - r2 * Math.sin(f2 + w), off, c); }
      d.glow(cx, cy, 34, C.amber, .55); d.dot(cx, cy, 7, '#ffd9a0');
      orb(.5, C.dim, [3, 4], 3.4); orb(.5 + dev / 215 * .7, C.teal, null, 5);
      d.txt(a.L('궤도 (어긋남은 크게 과장)', 'Orbit (offset greatly exaggerated)'), 16, 16, { s: 12 });
      var x0 = W * .56, x1 = W - 22, y0 = H - 34, y1 = 44, X = function(v){ return x0 + (x1 - x0) * v / MX; }, Y = function(v){ return y0 - (y0 - y1) * v / 215; };
      d.txt(a.L('쌓인 어긋남 (″)', 'Accumulated gap (″)'), x0 - 28, 16, { s: 12 });
      if (tk >= 10) for (var v = tk; v <= 215; v += tk) d.line([x0, Y(v), x1, Y(v)], C.faint);
      d.line([x0, y0, x1, y0], C.line); d.line([x0, y0, x0, y1], C.line); [0, 100, 200].forEach(function(v){ d.txt(String(v), x0 - 6, Y(v), { a: 'right', s: 12 }); }); [0, 250, 500].forEach(function(v){ d.txt(v + (v === 500 ? a.L('년', ' yr') : ''), X(v), y0 + 14, { a: v === 500 ? 'right' : 'center', s: 12 }); });
      d.line([X(0), Y(0), X(yr), Y(dev)], C.dim, 1.5, [3, 4]);
      var q = [X(0), Y(0)]; for (var s = tk; s <= dev; s += tk) { var x = X(s / 43 * 100); q.push(x, Y(s - tk), x, Y(s)); } q.push(X(yr), Y(seen)); d.line(q, C.teal, 2.2); d.dot(X(yr), Y(dev), 3.5, C.dim); d.dot(X(yr), Y(seen), 4.5, C.teal);
      d.line([x0 + 12, y1 + 2, x0 + 30, y1 + 2], C.dim, 1.5, [3, 4]); d.txt(a.L('실제 어긋남', 'Actual gap'), x0 + 36, y1 + 2, { s: 12 }); d.line([x0 + 12, y1 + 20, x0 + 30, y1 + 20], C.teal, 2.2); d.txt(a.L('눈금으로 읽은 값', 'As read on the tick'), x0 + 36, y1 + 20, { s: 12 });
      a.read(a.L(Math.round(yr) + '년.. 어긋남 ' + dev.toFixed(0) + '″.. 눈금 ' + tk + '″로는 ' + (seen ? seen + '″로 읽힌다' : '0으로 읽힌다'), Math.round(yr) + ' years, gap ' + dev.toFixed(0) + '″, read as ' + (seen ? seen + '″' : '0') + ' on a ' + tk + '″ tick'));
    } };
  };

  // 04_3 공차 안의 나사
  S.toler = function(a){
    var R = rng(17), B, n, inn, tol = 4, drop, acc = 0, BN = 41, all;
    function reset(){ B = []; for (var i = 0; i < BN; i++) B.push(0); n = 0; drop = []; all = []; }
    reset(); a.slider(a.L('공차', 'Tolerance'), 1, 8, 1, 4, function(v){ tol = v; }, function(v){ return '±0.0' + v + 'mm'; });
    return { warm: 22, step: function(dt){ acc += dt * 16; while (acc > 1) { acc--; if (n < 700) { var z = gauss(R) * .021; n++; all.push(z); drop.push([z, 0]); } else if (drop.length === 0 && R() < .004) reset(); } drop.forEach(function(p){ p[1] += dt * 1.7; if (p[1] >= 1) { var i = Math.round(p[0] / .005) + 20; if (i >= 0 && i < BN) B[i]++; } }); drop = drop.filter(function(p){ return p[1] < 1; }); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, x0 = 24, x1 = W - 24, y0 = H - 34, w = (x1 - x0) / BN, X = function(z){ return (x0 + x1) / 2 + z / .005 * w; }, m = Math.max(22, Math.max.apply(null, B) * 1.12), T = tol / 100;
      d.box(X(-T), 30, X(T) - X(-T), y0 - 30, 0, rgba(C.teal, .09)); [-1, 1].forEach(function(s){ d.line([X(s * T), 30, X(s * T), y0], C.ink, 1, [2, 3]); });
      d.txt(a.L('같은 나사로 치는 폭', 'Counted as the same screw'), X(0), 16, { a: 'center', c: C.ink });
      B.forEach(function(b, i){ if (!b) return; var z = (i - 20) * .005, h = b / m * (y0 - 44); d.box(X(z) - w / 2 + 1, y0 - h, w - 2, h, [4, 4, 0, 0], Math.abs(z) <= T + 1e-9 ? C.teal : C.amber); });
      drop.forEach(function(p){ d.dot(X(p[0]), mix(34, y0, p[1] * p[1]), 3, Math.abs(p[0]) <= T ? C.teal : C.amber); });
      d.line([x0, y0, x1, y0], C.line); [-.08, -.04, 0, .04, .08].forEach(function(z){ d.txt((5 + z).toFixed(2), X(z), y0 + 14, { a: 'center', s: 12 }); }); d.txt('mm', x1, y0 + 14, { a: 'right', s: 12 });
      inn = all.filter(function(z){ return Math.abs(z) <= T; }).length;
      a.read(a.L('나사 ' + n + '개를 재었다. ±0.0' + tol + 'mm 안에 든 ' + inn + '개를 같은 것으로 친다.', n + ' screws measured; the ' + inn + ' within ±0.0' + tol + ' mm count as the same.'));
    } };
  };

  // 04_4 겹쳐 늘어놓는 횟수와 한 벌의 길이
  S.rank = function(a){
    var rk = 3, n = 4, cur = [4, 4, 3], AL = [];
    a.seg(['0', '1', '2', '3'].map(function(s){ return a.L('랭크 ', 'Rank ') + s; }), 3, function(v){ rk = v; });
    a.slider(a.L('축수', 'Axis count'), 2, 8, 1, 4, function(v){ n = v; });
    return { warm: 2, step: function(dt){ var T = [rk > 0 ? n : 1, rk > 1 ? 4 : 1, rk > 2 ? 3 : 1], s = 1 - Math.exp(-dt * 6); T.forEach(function(v, i){ cur[i] += (v - cur[i]) * s; }); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, yaw = .62 + Math.sin(a.t * .4) * .16, c = Math.cos(yaw), s = Math.sin(yaw), u = Math.min(H * .15, W * .058), pi = .42;
      function P(x, y, z){ var X = x * c - z * s, Z = x * s + z * c; return [W / 2 + X * u, H * .5 + 6 + (y * .92 + Z * pi) * u]; }
      var nx = Math.ceil(cur[0] - .02), ny = Math.ceil(cur[1] - .02), nz = Math.ceil(cur[2] - .02), gz = 1.9;
      for (var k = 0; k < nz; k++) for (var j = ny - 1; j >= 0; j--) for (var i = 0; i < nx; i++) {
        var al = Math.min(1, cur[0] - i, cur[1] - j, cur[2] - k); if (al <= .02) continue;
        var x = (i - (cur[0] - 1) / 2) * 1.12, y = (j - (cur[1] - 1) / 2) * 1.08, z = (k - (cur[2] - 1) / 2) * gz, h = .42 * al, sh = .5 + .5 * ((i * 7 + j * 5 + k * 3) % 8) / 8;
        g.globalAlpha = al;
        [[[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], 1.15], [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h], .85], [[h, -h, h], [h, -h, -h], [h, h, -h], [h, h, h], .6]].forEach(function(f){ g.beginPath(); for (var q = 0; q < 4; q++) { var p = P(x + f[q][0], y + f[q][1], z + f[q][2]); q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); var b = f[4] * sh; g.fillStyle = 'rgb(' + Math.round(58 * b + 14) + ',' + Math.round(169 * b + 20) + ',' + Math.round(196 * b + 28) + ')'; g.fill(); g.strokeStyle = 'rgba(10,21,32,.8)'; g.lineWidth = 1; g.stroke(); });
      }
      g.globalAlpha = 1;
      var NM = [a.L('스칼라', 'Scalar'), a.L('벡터', 'Vector'), a.L('행렬', 'Matrix'), a.L('행렬을 겹친 묶음', 'A stack of matrices')]; d.txt(NM[rk], 18, 20, { c: C.ink, s: 15, b: 1 });
      a.read(rk ? a.L('늘어놓기를 겹친 횟수 ' + rk + '.. 한 벌에 든 값 ' + n + '개.. 모두 ' + [0, n, n * 4, n * 12][rk] + '개. 축수를 바꿔도 랭크는 그대로이다.', 'Nested ' + rk + (rk > 1 ? ' times' : ' time') + ', ' + n + ' values per set, ' + [0, n, n * 4, n * 12][rk] + ' in all. Changing the axis count leaves the rank alone.') : a.L('숫자 하나. 한 벌로 늘어놓을 것이 없다.', 'One number. There is no set to line up.'));
    } };
  };

  // 04_4 축을 돌리면 함께 바뀌는 응력 성분
  S.stress = function(a){
    var th = 0, auto = true, P0 = -80, sl;
    sl = a.slider(a.L('축을 돌린 각도', 'Axis rotation'), 0, 180, 1, 0, function(v){ auto = false; th = v; }, function(v){ return v + '°'; });
    return { warm: 4, step: function(dt){ if (auto) { th = (th + dt * 9) % 180; sl(Math.round(th)); } }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, q = th * Math.PI / 180, c = Math.cos(q), s = Math.sin(q), M = [[P0 * c * c, -P0 * c * s, 0], [-P0 * c * s, P0 * s * s, 0], [0, 0, 0]], cx = W * .27, cy = H * .47, bw = W * .17, bh = H * .15;
      var gr = g.createLinearGradient(0, cy - bh, 0, cy + bh); gr.addColorStop(0, '#5d7684'); gr.addColorStop(.35, '#8fa7b3'); gr.addColorStop(1, '#2d404c'); d.box(cx - bw, cy - bh, bw * 2, bh * 2, 5, gr);
      d.arrow(cx - bw - 40, cy, cx - bw - 4, cy, C.amber, 5); d.arrow(cx + bw + 40, cy, cx + bw + 4, cy, C.amber, 5);
      var L = Math.min(H * .36, W * .19); d.arrow(cx, cy, cx + c * L, cy - s * L, C.ink, 2.4); d.arrow(cx, cy, cx - s * L, cy - c * L, C.ink, 2.4);
      d.txt('x′', cx + c * (L + 12), cy - s * (L + 12), { a: 'center', c: C.ink, b: 1 }); d.txt('y′', cx - s * (L + 12), cy - c * (L + 12), { a: 'center', c: C.ink, b: 1 });
      d.txt(a.L('누르는 힘은 그대로', 'The push never changes'), cx, H - 18, { a: 'center' });
      var k = Math.min(52, W * .105), h = Math.min(k, H * .19), gx = W * .78 - k * 1.5, gy = Math.max(H * .16, 38), ax = ['x′', 'y′', 'z′'];
      for (var i = 0; i < 3; i++) { d.txt(ax[i], gx + k * (i + .5), gy - 11, { a: 'center', s: 12 }); d.txt(ax[i], gx - 11, gy + h * (i + .5), { a: 'center', s: 12 }); for (var j = 0; j < 3; j++) { var v = M[i][j], n = Math.abs(v) / 80, r = Math.round(v); d.box(gx + j * k + 1.5, gy + i * h + 1.5, k - 3, h - 3, 5, v < -.5 ? rgba(C.teal, .12 + .6 * n) : v > .5 ? rgba(C.amber, .12 + .6 * n) : 'rgba(255,255,255,.05)'); d.txt(String(r === 0 ? 0 : r).replace('-', '−'), gx + (j + .5) * k, gy + (i + .5) * h + 1, { a: 'center', c: C.ink, s: 14, b: 1 }); } }
      d.txt(a.L('적힌 값은 규칙대로 함께 바뀐다', 'Entries change by rule'), W - 14, gy + h * 3 + 18, { a: 'right' });
      a.read(a.L('축을 ' + Math.round(th) + '° 돌려도 대각선의 합은 −80.. 막대 안의 응력 상태는 하나이다.', 'Turned ' + Math.round(th) + '°, the diagonal still sums to −80. The state inside the bar is one and the same.'));
    } };
  };

  // 05_5 참일 때와 거짓일 때의 예상 통근 시간
  S.sieve = function(a){
    var mode = 0, u = 0, R = rng(23), dr = [], acc = 0, G = [[[24, 6], [46, 10]], [[37, 11], [37, 11]]];
    a.seg([a.L('역에서 가깝다', '“Near the station”'), a.L('기운이 좋다', '“Has good energy”')], 0, function(v){ mode = v; dr = []; });
    function pr(k){ return [mix(G[0][k][0], G[1][k][0], u), mix(G[0][k][1], G[1][k][1], u)]; }
    function N(x, p){ return Math.exp(-(x - p[0]) * (x - p[0]) / 2 / p[1] / p[1]) / p[1] / 2.5066; }
    function bits(){ var s = 0, A = pr(0), B = pr(1); for (var x = -20; x < 110; x += .5) { var f = N(x, A), h = N(x, B), m = (f + h) / 2; if (f > 1e-12) s += .25 * f * Math.log2(f / m); if (h > 1e-12) s += .25 * h * Math.log2(h / m); } return s; }
    return { warm: 5, step: function(dt){ u += (mode - u) * (1 - Math.exp(-dt * 4)); acc += dt * 9; while (acc > 1) { acc--; var k = R() < .5 ? 0 : 1, p = pr(k); dr.push([p[0] + gauss(R) * p[1], k, 0, R()]); } dr.forEach(function(q){ q[2] += dt * .7; }); dr = dr.filter(function(q){ return q[2] < 3; }); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = 24, x1 = W - 24, y0 = H - 40, X = function(v){ return x0 + (x1 - x0) * v / 80; }, Y = function(p){ return y0 - p * (y0 - 44) / .07; };
      d.line([x0, y0, x1, y0], C.line); [0, 20, 40, 60, 80].forEach(function(v){ d.txt(v + (v === 80 ? a.L('분', ' min') : ''), X(v), y0 + 28, { a: v === 80 ? 'right' : v ? 'center' : 'left', s: 12 }); });
      [1, 0].forEach(function(k){ var p = pr(k), c = k ? C.amber : C.teal, q = []; g.beginPath(); g.moveTo(x0, y0); for (var x = 0; x <= 80; x++) { var y = Y(N(x, p)); g.lineTo(X(x), y); q.push(X(x), y); } g.lineTo(x1, y0); g.fillStyle = rgba(c, .16); g.fill(); d.line(q, c, 2.2, k && u > .5 ? [6, 6] : null); });
      dr.forEach(function(q){ if (q[0] < 0 || q[0] > 80) return; d.dot(X(q[0]), y0 + 6 + q[3] * 9, 2.4, rgba(q[1] ? C.amber : C.teal, clamp(3 - q[2], 0, 1))); });
      d.txt(a.L('예상되는 통근 시간', 'Expected commute'), x0, 18, { c: C.ink });
      d.line([x1 - 150, 18, x1 - 132, 18], C.teal, 2.5); d.txt(a.L('참일 때', 'If true'), x1 - 126, 18, { s: 12 }); d.line([x1 - 70, 18, x1 - 52, 18], C.amber, 2.5); d.txt(a.L('거짓일 때', 'If false'), x1 - 46, 18, { s: 12 });
      var b = Math.abs(bits()); b = b < .005 ? 0 : b;
      a.read(mode ? a.L('어느 쪽이든 예상이 같다. 정보량 ' + b.toFixed(2) + '비트.. 체에서 빠진다.', 'The expectation is the same either way. ' + b.toFixed(2) + ' bits: it falls through the sieve.') : a.L('참이냐 거짓이냐에 따라 예상이 갈린다. 정보량 ' + b.toFixed(2) + '비트', 'The expectation splits on true or false. ' + b.toFixed(2) + ' bits of information'));
    } };
  };

  // 05_5 끊김과 약해짐이 내놓는 다른 예측
  S.cut = function(a){
    var N = 300, h = [[], []], T = 0, until = -1, next = 4, acc = 0, R = rng(6), gain = 1, mk = [], nz = 0;
    a.button(a.L('트리거 문장 떠올리기', 'Recall the trigger sentence'), function(){ fire(); });
    function fire(){ until = T + 4.5; next = T + 11; mk.push(0); }
    function tick(){ T += 1 / 40; if (T > next) fire(); var on = T < until; gain += ((on ? .38 : 1) - gain) * .06; nz = nz * .9 + (R() - .5) * .22; var w = .62 + .22 * Math.sin(T * 2.1) + .12 * Math.sin(T * 5.3) + nz; w = clamp(w, .08, 1); h[0].push([w * gain, on]); h[1].push([on ? 0 : w, on]); h.forEach(function(q){ if (q.length > N) q.shift(); }); mk = mk.map(function(m){ return m + 1; }).filter(function(m){ return m < N; }); }
    return { warm: 7.4, step: function(dt){ acc += dt * 40; while (acc > 1) { acc--; tick(); } }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = 18, x1 = W - 18, rh = (H - 34) / 2, NM = [a.L('시간 축이 서 있고 마음만 가라앉는다면', 'If the time axis stands and the mind just calms'), a.L('시간 축이 세워지지 않는다면', 'If no time axis is set up')], X = function(i, n){ return x1 - (n - 1 - i) * (x1 - x0) / (N - 1); };
      [0, 1].forEach(function(k){
        var b = 26 + rh * (k + 1) - 10, t = b - rh + 44, L = h[k], n = L.length, i, s = null; d.txt(NM[k], x0, t - 18, { c: C.ink });
        for (i = 0; i <= n; i++) { var on = i < n && L[i][1]; if (on && s === null) s = i; if (!on && s !== null) { g.fillStyle = rgba(C.teal, .12); g.fillRect(X(s, n), t - 4, X(Math.min(i, n - 1), n) - X(s, n), b - t + 4); s = null; } }
        g.beginPath(); g.moveTo(X(0, n), b); L.forEach(function(v, i){ g.lineTo(X(i, n), b - v[0] * (b - t)); }); g.lineTo(X(n - 1, n), b); g.fillStyle = rgba(C.amber, .3); g.fill();
        var q = []; L.forEach(function(v, i){ if (v[0] > 0) q.push(X(i, n), b - v[0] * (b - t)); else { if (q.length > 2) d.line(q, C.amber, 2); q = []; } }); if (q.length > 2) d.line(q, C.amber, 2);
        d.line([x0, b, x1, b], C.line);
      });
      mk.forEach(function(m){ var x = x1 - m * (x1 - x0) / (N - 1); [0, 1].forEach(function(k){ var b = 26 + rh * (k + 1) - 10; d.line([x, b, x, b - rh + 38], C.teal, 1.6, [3, 3]); }); });
      d.txt(a.L('세로축은 후회의 세기.. 점선은 트리거 문장', 'Height: strength of regret. Dotted line: trigger sentence'), x0, 10, { s: 12 });
      a.read(T < until ? a.L('위에서는 약해진 채로 이어지고.. 아래에서는 끊긴다.', 'Above, it goes on but weaker. Below, it is cut off.') : a.L('두 예측이 갈리므로 어느 쪽인지 가려 볼 수 있다.', 'The two predictions differ, so they can be told apart.'));
    } };
  };

  // 05_6 여러 판을 견주어야 보이는 거버닝
  S.govern = function(a){
    var many = 1, g0 = .7, R = rng(40), t = 0, runs, LN = 100;
    function make(){ var N = 26; runs = [0, 1].map(function(k){ var lam = 4.2 * (k ? 1 - g0 * .9 : 1), L = []; for (var i = 0; i < N; i++) { var e = [], x = 0; while (true) { x += -Math.log(1 - R()) / lam * LN; if (x > LN) break; e.push(x); } L.push(e); } return L; }); t = 0; }
    make();
    a.seg([a.L('한 판만', 'One match'), a.L('여러 판', 'Many matches')], 1, function(v){ many = v; make(); });
    a.slider(a.L('미리 막는 정도', 'Prevention'), 0, 100, 10, 70, function(v){ g0 = v / 100; make(); }, function(v){ return v + '%'; });
    return { warm: 5.5, step: function(dt){ t += dt * 20; if (t > 185) make(); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, cw = (W - 52) / 2, now = Math.min(t, LN), NM = [a.L('거버닝 없음', 'Without governing'), a.L('거버닝 있음', 'With governing')], av = [];
      [0, 1].forEach(function(k){
        var x0 = 18 + k * (cw + 16), y0 = 36, y1 = many ? H * .62 : H * .62, L = many ? runs[k] : runs[k].slice(0, 1), rh = (y1 - y0) / L.length, sum = 0, cnt = [0, 0, 0, 0, 0, 0, 0, 0, 0];
        d.txt(NM[k], x0, 16, { c: C.ink, b: 1 });
        L.forEach(function(e, i){ var y = y0 + rh * (i + .5), n = 0; d.line([x0, y, x0 + cw, y], C.faint, 1); d.line([x0, y, x0 + cw * now / LN, y], rgba(C.teal, .75), many ? 1.6 : 3); e.forEach(function(v){ if (v < now) { n++; d.dot(x0 + cw * v / LN, y, many ? 2.6 : 7, C.amber); } }); sum += n; cnt[Math.min(8, n)]++; });
        av.push(sum / L.length);
        var b = H - 26, tp = H * .62 + 26, bw = cw / 9, m = many ? 14 : 2; d.txt(a.L('한 판에 터진 사태의 수', 'Incidents per match'), x0, tp - 10, { s: 12 }); d.line([x0, b, x0 + cw, b], C.line);
        cnt.forEach(function(c, i){ if (c) { var h = Math.min(1, c / m) * (b - tp - 2); d.box(x0 + i * bw + 2, b - h, bw - 4, h, [4, 4, 0, 0], C.amber); } d.txt(i === 8 ? '8+' : String(i), x0 + (i + .5) * bw, b + 13, { a: 'center', s: 11 }); });
      });
      a.read(many && t < LN ? a.L('판이 진행되는 중이다. 주황 점이 터진 사태이다.', 'Matches in progress. Orange dots are incidents.') : many ? a.L('판마다 터진 사태는 평균 ' + av[0].toFixed(1) + '번과 ' + av[1].toFixed(1) + '번' + (g0 > .2 ? '. 분포가 다르다.' : '.. 미리 막지 않으면 분포도 갈리지 않는다.'), 'Incidents per match: ' + av[0].toFixed(1) + ' versus ' + av[1].toFixed(1) + ' on average. ' + (g0 > .2 ? 'The distributions differ.' : 'With no prevention they stay alike.')) : a.L('한 판만 보면 막아서 조용한지 원래 조용한 판이었는지 가릴 수 없다.', 'From one match you cannot tell whether it was kept quiet or was quiet anyway.'));
    } };
  };

  // 글의 그림 자리에 판을 붙이고 화면 밖에서는 멈춘다
  function mountOne(fig){
    var make = S[fig.getAttribute('data-fig')], img = fig.querySelector('img');
    if (!make || fig._fig || !CanvasRenderingContext2D.prototype.roundRect) return;
    var lang = fig.getAttribute('data-lang') === 'en' ? 'en' : 'ko', plate = document.createElement('div'), cv = document.createElement('canvas'), bar = document.createElement('div'), out = document.createElement('div'), g = cv.getContext('2d');
    plate.className = 'fig-plate'; bar.className = 'fig-bar'; out.className = 'fig-read'; cv.setAttribute('role', 'img'); if (img) cv.setAttribute('aria-label', img.alt);
    plate.appendChild(cv); plate.appendChild(out); plate.appendChild(bar);
    var said = '', a = { t: 0, W: 0, H: 0, g: g, d: pen(g), lang: lang, mx: null, my: null,
      L: function(k, e){ return lang === 'en' ? e : k; },
      read: function(s){ if (s !== said) out.textContent = said = s; },
      button: function(s, f){ var b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.addEventListener('click', function(){ f(); if (!run) draw(); }); bar.appendChild(b); return b; },
      seg: function(L, i, f){ var w = document.createElement('span'); w.className = 'fig-seg'; L.forEach(function(s, k){ var b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.setAttribute('aria-pressed', k === i); b.addEventListener('click', function(){ Array.prototype.forEach.call(w.children, function(c, j){ c.setAttribute('aria-pressed', j === k); }); f(k); if (!run) settle(); }); w.appendChild(b); }); bar.appendChild(w); },
      slider: function(s, lo, hi, st, v, f, fmt){ var l = document.createElement('label'), r = document.createElement('input'), o = document.createElement('output'), n = document.createElement('span'); fmt = fmt || String; n.textContent = s; r.type = 'range'; r.min = lo; r.max = hi; r.step = st; r.value = v; o.textContent = fmt(v); r.setAttribute('aria-label', s); r.addEventListener('input', function(){ o.textContent = fmt(+r.value); f(+r.value); if (!run) settle(); }); l.appendChild(n); l.appendChild(r); l.appendChild(o); bar.appendChild(l); return function(v){ r.value = v; o.textContent = fmt(v); }; },
      drag: function(f){ var p = null; cv.style.cursor = 'grab'; cv.style.touchAction = 'pan-y'; cv.addEventListener('pointerdown', function(e){ p = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', function(e){ if (p === null) return; f(e.clientX - p); p = e.clientX; if (!run) draw(); }); ['pointerup', 'pointercancel'].forEach(function(n){ cv.addEventListener(n, function(){ p = null; }); }); }
    };
    var run = !still, seen = false, raf = 0, last = 0, sc = make(a);
    var pb = a.button('', function(){ run = !run; label(); if (run) go(); });
    pb.className = 'fig-play'; function label(){ pb.textContent = run ? a.L('정지', 'Pause') : a.L('재생', 'Play'); } label();
    cv.addEventListener('pointermove', function(e){ var b = cv.getBoundingClientRect(); a.mx = (e.clientX - b.left) * a.W / b.width; a.my = (e.clientY - b.top) * a.H / b.height; if (!run) draw(); });
    cv.addEventListener('pointerleave', function(){ a.mx = null; if (!run) draw(); });
    function size(){ var w = plate.clientWidth; if (!w || w === a.W) return; var r = Math.min(3, window.devicePixelRatio || 1); a.W = w; a.H = Math.round(Math.max(sc.h || 250, w * .5)); cv.width = Math.round(w * r); cv.height = Math.round(a.H * r); cv.style.height = a.H + 'px'; g.setTransform(r, 0, 0, r, 0, 0); draw(); }
    function draw(){ if (!a.W) return; g.fillStyle = C.bg; g.fillRect(0, 0, a.W, a.H); sc.draw(); }
    function adv(s){ for (var i = 0, n = Math.round(s / .033); i < n; i++) { a.t += .033; sc.step(.033); } }
    function settle(){ adv(sc.warm); draw(); }
    function loop(ts){ raf = 0; if (!cv.isConnected) return; if (!run || !seen) return; var dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts; a.t += dt; sc.step(dt); draw(); raf = requestAnimationFrame(loop); }
    function go(){ if (!raf && run && seen) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    adv(sc.warm);
    if (img) fig.insertBefore(plate, img); else fig.insertBefore(plate, fig.firstChild);
    fig.classList.add('live'); size();
    var ro = new ResizeObserver(size); ro.observe(plate);
    var io = new IntersectionObserver(function(e){ seen = e[e.length - 1].isIntersecting; go(); }, { rootMargin: '80px' }); io.observe(cv);
    fig._fig = function(){ run = false; ro.disconnect(); io.disconnect(); plate.remove(); fig.classList.remove('live'); fig._fig = null; };
    if (location.hash === '#figtest') fig._adv = function(s){ run = false; adv(s); draw(); };
  }

  function mount(root){
    var L = (root || document).querySelectorAll('figure[data-fig]');
    if (!window.IntersectionObserver || !window.ResizeObserver) return;
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (!e.isIntersecting) return; io.unobserve(e.target); if (!e.target._off) mountOne(e.target); }); }, { rootMargin: '600px' });
    Array.prototype.forEach.call(L, function(f){ io.observe(f); });
  }
  function unmount(root){ Array.prototype.forEach.call(root.querySelectorAll('figure[data-fig]'), function(f){ f._off = true; if (f._fig) f._fig(); }); }

  return { mount: mount, unmount: unmount };
})();
if (document.querySelector('figure[data-fig]')) Fig.mount();
