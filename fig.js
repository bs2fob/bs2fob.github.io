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

  // 4·5부 그림의 발광 붓. 조작 장치 없이 저절로 도는 판이다
  var P4 = { cy:'#49d0f0', ice:'#dff4ff', bl:'#2f7fe0', vi:'#8a6bff', go:'#ffc24a' }, P5 = { re:'#ff4a3d', ye:'#ffcf3a', bl:'#3f8dff', gr:'#37c98b', iv:'#fff3dc' }, SP = {};
  function sprite(c){
    if (SP[c]) return SP[c];
    var k = document.createElement('canvas'); k.width = k.height = 64;
    var g = k.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, rgba(c, 1)); r.addColorStop(.22, rgba(c, .6)); r.addColorStop(.55, rgba(c, .16)); r.addColorStop(1, rgba(c, 0));
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return SP[c] = k;
  }
  function lux(a){
    var g = a.g, d = a.d;
    return {
      on: function(){ g.globalCompositeOperation = 'lighter'; }, off: function(){ g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; },
      spark: function(x, y, r, c, al){ if (al <= 0) return; g.globalAlpha = al > 1 ? 1 : al; g.drawImage(sprite(c), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; },
      neon: function(q, c, w, al){ al = al === undefined ? 1 : al; d.line(q, rgba(c, .12 * al), w * 6); d.line(q, rgba(c, .28 * al), w * 2.6); d.line(q, rgba(c, al), w); },
      sky: function(c, x, y, r, base){ g.fillStyle = base || '#050d1c'; g.fillRect(0, 0, a.W, a.H); var k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, rgba(c, .3)); k.addColorStop(1, rgba(c, 0)); g.fillStyle = k; g.fillRect(0, 0, a.W, a.H); }
    };
  }
  function starry(n, s){ var r = rng(s), L = []; for (var i = 0; i < n; i++) L.push([r(), r(), r() * 6.28, .5 + r()]); return L; }

  // 04_1 눈금이 성겨질수록 한 점으로 겹치는 방
  S.rooms = function(a){
    var x = lux(a), D = [[45, 7, 5], [47, 8, 5], [52, 4, 3], [38, 16, 6], [41, 13, 6], [55, 3, 2]], LO = [30, 0, 0], SZ = [30, 20, 8], U = [[1, 1, 1], [5, 5, 2], [15, 10, 8]], CO = [P4.go, P4.cy, P4.vi, P4.ice, P4.bl, P4.cy];
    var cur = D.map(function(r){ return r.slice(); }), lv = 0, was = 0, f = 1, fl = 0, NM = a.L('촘촘한 눈금|보통 눈금|성긴 눈금', 'Fine ticks|Medium ticks|Coarse ticks').split('|'), AX = a.L('월세|역까지|햇빛', 'Rent|To station|Sunlight').split('|');
    function snap(v, k){ return Math.round(v / U[lv][k]) * U[lv][k]; }
    return { bare: 1, warm: 3, step: function(dt){
      var l = [0, 1, 2, 1][Math.floor(a.t / 4) % 4]; if (l !== lv) { was = lv; lv = l; f = 0; fl = 1; }
      f = Math.min(1, f + dt * 1.6); fl *= Math.exp(-dt * 1.5); var s = 1 - Math.exp(-dt * 4.5); cur.forEach(function(c, i){ for (var k = 0; k < 3; k++) c[k] += (snap(D[i][k], k) - c[k]) * s; });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, R = Math.min(W * .44, H * .63), yw = .6 + a.t * .16, c = Math.cos(yw), s = Math.sin(yw), cx = W * .5, cy = H * .55;
      function Z(u, w){ return (u - .5) * s + (w - .5) * c; }
      function P(u, v, w){ return [cx + ((u - .5) * c - (w - .5) * s) * R, cy + Z(u, w) * .42 * R - (v - .42) * .74 * R]; }
      function seg(p, q, col, w){ d.line([p[0], p[1], q[0], q[1]], col, w); }
      x.sky(P4.bl, cx, cy, W * .6);
      var fu = s > 0 ? 0 : 1, fw = c > 0 ? 0 : 1;
      x.on();
      [[was, 1 - f], [lv, f]].forEach(function(o){
        if (o[1] < .02) return; var u = U[o[0]], al = o[1] * [.24, .5, .8][o[0]], col = rgba(P4.cy, al), i;
        for (i = 0; i <= SZ[0]; i += u[0]) { seg(P(i / SZ[0], 0, 0), P(i / SZ[0], 0, 1), col, 1); seg(P(i / SZ[0], 0, fw), P(i / SZ[0], 1, fw), rgba(P4.bl, al), 1); }
        for (i = 0; i <= SZ[1]; i += u[1]) { seg(P(0, 0, i / SZ[1]), P(1, 0, i / SZ[1]), col, 1); seg(P(fu, 0, i / SZ[1]), P(fu, 1, i / SZ[1]), rgba(P4.vi, al), 1); }
        for (i = 0; i <= SZ[2]; i += u[2]) { seg(P(0, i / SZ[2], fw), P(1, i / SZ[2], fw), rgba(P4.bl, al), 1); seg(P(fu, i / SZ[2], 0), P(fu, i / SZ[2], 1), rgba(P4.vi, al), 1); }
      });
      var key = {}; D.forEach(function(r, i){ var k = r.map(snap).join(); (key[k] = key[k] || []).push(i); });
      cur.forEach(function(q, i){
        var u = (q[0] - LO[0]) / SZ[0], v = q[2] / SZ[2], w = q[1] / SZ[1], p = P(u, v, w), b = P(u, 0, w), n = key[D[i].map(snap).join()].length, pu = 1 + .18 * Math.sin(a.t * 3 + i);
        d.line([b[0], b[1], p[0], p[1]], rgba(CO[i], .55), 1.5); g.save(); g.translate(b[0], b[1]); g.scale(1, .42); d.ring(0, 0, 9 + 5 * pu, rgba(CO[i], .6), 1.5); g.restore();
        x.spark(p[0], p[1], (26 + n * 8) * pu, CO[i], .85); x.spark(p[0], p[1], 9 + n * 2, P4.ice, 1);
        if (n > 1 && fl > .03) d.ring(p[0], p[1], (1 - fl) * 90, rgba(P4.go, fl), 2.5);
      });
      x.off();
      var nu = 1 - fu, nw = 1 - fw, p1 = P(.5, 0, nw), p2 = P(nu, 0, .5), cs = [[0, 0], [0, 1], [1, 0], [1, 1]].map(function(o){ return P(o[0], .5, o[1]); }).sort(function(m, n){ return m[0] - n[0]; })[0];
      d.txt(AX[0], p1[0], Math.min(H - 10, p1[1] + 16), { a: 'center', c: P4.ice, s: 12 }); d.txt(AX[1], p2[0], Math.min(H - 10, p2[1] + 16), { a: 'center', c: P4.ice, s: 12 }); d.txt(AX[2], cs[0] - 9, cs[1], { a: 'right', c: P4.ice, s: 12 });
      var n = Object.keys(key).length; d.txt(NM[lv], 16, 20, { c: C.ink, b: 1, s: 15 }); d.txt(a.L('방 여섯 개가 ' + '영한두세네다여'.charAt(n) + (n === 5 || n === 6 ? '섯' : '') + ' 개로 보인다', 'Six rooms read as ' + ['', 'one', 'two', 'three', 'four', 'five', 'six'][n]), 16, 40, { s: 12.5 });
    } };
  };

  // 04_3 조금씩 도는 궤도와 눈금마다 뛰는 바늘
  S.mercury = function(a){
    var x = lux(a), ST = starry(110, 5), e = .42, SPD = .13, TK = Math.PI / 6, seen = 0, fl = 0;
    return { bare: 1, warm: 24, step: function(dt){ var k = Math.floor(a.t * SPD / TK); if (k !== seen) { seen = k; fl = 1; } fl *= Math.exp(-dt * 1.8); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, cx = W * .5, cy = H * .5, A = H * .275, R = H * .425, w = a.t * SPD, r0 = seen * TK, i;
      function pos(t){ var m = t * 2.9, f = m + 2 * e * Math.sin(m) * .92, r = A * (1 - e * e) / (1 + e * Math.cos(f)), q = f + t * SPD; return [cx + r * Math.cos(q), cy - r * Math.sin(q)]; }
      x.sky(P4.vi, cx, cy, W * .55, '#050818'); x.on();
      ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H, 2.2 * s[3], P4.ice, .35 + .35 * Math.sin(a.t * 1.7 + s[2])); });
      for (i = 0; i < 90; i++) { var t0 = a.t - i * .27, q = [], p; for (var j = 0; j <= 6; j++) { p = pos(t0 - j * .045); q.push(p[0], p[1]); } var al = Math.pow(1 - i / 90, 1.3); d.line(q, rgba(i < 12 ? P4.ice : i < 45 ? P4.cy : P4.vi, .1 + .75 * al), 1 + 1.4 * al); }
      for (i = 0; i < 12; i++) { var c = Math.cos(i * TK), s = Math.sin(i * TK); d.line([cx + c * (R - 5), cy - s * (R - 5), cx + c * (R + 6), cy - s * (R + 6)], rgba(P4.ice, .7), 1.6); }
      d.ring(cx, cy, R, rgba(P4.cy, .35), 1);
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, -r0, -w, true); g.closePath(); g.fillStyle = rgba(P4.go, .17); g.fill();
      x.neon([cx, cy, cx + Math.cos(w) * R, cy - Math.sin(w) * R], P4.go, 1.6); x.neon([cx, cy, cx + Math.cos(r0) * R, cy - Math.sin(r0) * R], P4.cy, 2.2);
      var tx = cx + Math.cos(r0) * R, ty = cy - Math.sin(r0) * R; x.spark(tx, ty, 16 + 34 * fl, P4.cy, 1); if (fl > .03) d.ring(tx, ty, (1 - fl) * 46, rgba(P4.cy, fl), 2); x.spark(cx + Math.cos(w) * R, cy - Math.sin(w) * R, 14, P4.go, 1);
      var b = 1 + .08 * Math.sin(a.t * 5); x.spark(cx, cy, 58 * b, '#ff8a2b', .75); x.spark(cx, cy, 26 * b, P4.go, 1); x.spark(cx, cy, 13, '#ffffff', 1);
      var m = pos(a.t); x.spark(m[0], m[1], 22, P4.cy, 1); x.spark(m[0], m[1], 8, '#ffffff', 1); x.off();
      d.dot(20, 20, 4, P4.go); d.txt(a.L('실제 궤도의 방향', 'True direction'), 30, 20, { s: 12, c: C.ink }); d.dot(20, 39, 4, P4.cy); d.txt(a.L('눈금으로 읽은 방향', 'As read on the ticks'), 30, 39, { s: 12, c: C.ink });
      d.txt(a.L('어긋남은 크게 과장', 'Drift greatly exaggerated'), W - 14, H - 14, { a: 'right', s: 11 });
    } };
  };

  // 04_3 공차의 문을 지나 쌓이는 나사
  S.toler = function(a){
    var x = lux(a), R = rng(17), BN = 41, L, n, h, tt, acc;
    function reset(){ L = []; n = 0; tt = 0; acc = 0; h = []; for (var i = 0; i < BN; i++) h.push(0); }
    reset();
    return { bare: 1, warm: 8.6, step: function(dt){
      tt += dt; if (tt > 15) reset();
      if (tt < 9.5) { acc += dt * 27; while (acc > 1) { acc--; var i = Math.round(gauss(R) * .021 / .005) + 20; if (i < 0 || i >= BN || h[i] > 27) continue; L.push([i, h[i]++, 0, R() * 6.28, R()]); } }
      L.forEach(function(p){ p[2] += dt; });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = 20, w = (W - 40) / BN, y0 = H - 28, ch = (y0 - 62) / 28, X = function(i){ return W / 2 + (i - 20) * w; }, xl = X(12) - w / 2, xr = X(28) + w / 2, one = ease((tt - 11) / .8), out = ease((tt - 13.3) / 1.6);
      x.sky(P4.bl, W / 2, H, W * .6);
      var k = g.createLinearGradient(0, 30, 0, y0); k.addColorStop(0, rgba(P4.cy, .02)); k.addColorStop(1, rgba(P4.cy, .2 + .16 * one)); g.fillStyle = k; g.fillRect(xl, 30, xr - xl, y0 - 30);
      x.on(); [xl, xr].forEach(function(v, j){ x.neon([v, 30, v, y0], P4.ice, 1.3, .7 + .25 * Math.sin(a.t * 6 + j)); }); var sy = 34 + (y0 - 34) * (.5 + .5 * Math.sin(a.t * 1.5)); x.neon([xl, sy, xr, sy], P4.cy, 1, .35);
      L.forEach(function(p){
        var ok = Math.abs(p[0] - 20) <= 8, px = X(p[0]), ty = y0 - (p[1] + .5) * ch, y = 34 + 330 * p[2] * p[2], land = y >= ty, col = ok ? (one > .5 ? P4.cy : [P4.cy, P4.bl, P4.vi][Math.floor(Math.abs(p[0] - 20) / 3.1)]) : P4.go, al = 1;
        if (land) y = ty;
        if (!ok && tt > 10) { var q = Math.max(0, tt - 10 - p[4] * .5); y += 420 * q * q; al = 1 - q; }
        if (ok) { y -= out * 90 * p[4]; al = 1 - out; }
        if (al <= 0) return;
        if (!land) { d.line([px, Math.max(34, y - 34), px, y], rgba(col, .5), 2); x.spark(px, y, 15, col, .9); hex(px, y, Math.min(7, w * .62), p[3] + p[2] * 7, col, 1); return; }
        d.box(px - w * .43, y - ch * .4, w * .86, ch * .8, 2, rgba(col, al * (.62 + .25 * Math.sin(a.t * 2.2 + p[1] * .5 + p[0] * .4) + .2 * one)));
        var fr = p[2] - Math.sqrt((ty - 34) / 330); if (fr < .3) x.spark(px, y, 22 * (1 - fr / .3) + 4, col, 1 - fr / .3);
      });
      function hex(cx, cy, r, th, c, al){ g.beginPath(); for (var i = 0; i < 6; i++) { var t = th + i * 1.0472; i ? g.lineTo(cx + r * Math.cos(t), cy + r * Math.sin(t)) : g.moveTo(cx + r * Math.cos(t), cy + r * Math.sin(t)); } g.closePath(); g.fillStyle = rgba(c, al); g.fill(); g.strokeStyle = P4.ice; g.lineWidth = 1; g.stroke(); }
      if (one > 0 && one < 1) x.spark(W / 2, y0 - H * .3, W * .4, P4.cy, .5 * (1 - one));
      x.off(); d.line([x0, y0, W - x0, y0], rgba(P4.ice, .6), 1.4);
      d.txt(a.L('같은 나사로 치는 폭', 'Counted as the same screw'), W / 2, 15, { a: 'center', c: C.ink, b: 1 }); [4, 12, 20, 28, 36].forEach(function(i){ d.txt((5 + (i - 20) * .005).toFixed(2), X(i), y0 + 14, { a: 'center', s: 11.5 }); }); d.txt('mm', W - 12, y0 + 14, { a: 'right', s: 11.5 });
    } };
  };

  // 04_4 값 하나에서 겹친 판까지 자라는 텐서
  S.rank = function(a){
    var x = lux(a), SQ = [[0, 4], [1, 4], [1, 7], [2, 7], [2, 4], [3, 4], [3, 6], [3, 4]], cur = [1, 1, 1], rk = 0, n = 4, fl = 0, ST = starry(60, 9);
    return { bare: 1, warm: 12.2, step: function(dt){ var q = SQ[Math.floor(a.t / 2.1) % SQ.length]; if (q[0] !== rk || q[1] !== n) { rk = q[0]; n = q[1]; fl = 1; } fl *= Math.exp(-dt * 2); var T = [rk > 0 ? n : 1, rk > 1 ? 4 : 1, rk > 2 ? 3 : 1], s = 1 - Math.exp(-dt * 5); T.forEach(function(v, i){ cur[i] += (v - cur[i]) * s; }); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, yaw = .62 + Math.sin(a.t * .5) * .2, c = Math.cos(yaw), s = Math.sin(yaw), zoom = 1.45 - .45 * clamp((cur[1] + cur[2] - 2) / 4, 0, 1), u = Math.min(H * .135, W * .052) * zoom, pi = .42;
      function P(X0, y, z){ var X = X0 * c - z * s, Z = X0 * s + z * c; return [W / 2 + X * u, H * .54 + (y * .92 + Z * pi) * u]; }
      x.sky(P4.vi, W / 2, H * .55, W * .5, '#070a1e'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, ((q[1] - a.t * .012 * q[3]) % 1 + 1) % 1 * H, 3 * q[3], P4.cy, .35); }); x.spark(W / 2, H * .55, H * (.45 + .25 * fl), P4.bl, .45 + .4 * fl); x.off();
      var nx = Math.ceil(cur[0] - .02), ny = Math.ceil(cur[1] - .02), nz = Math.ceil(cur[2] - .02);
      for (var k = 0; k < nz; k++) for (var j = ny - 1; j >= 0; j--) for (var i = 0; i < nx; i++) {
        var al = Math.min(1, cur[0] - i, cur[1] - j, cur[2] - k); if (al <= .02) continue;
        var px = (i - (cur[0] - 1) / 2) * 1.12, y = (j - (cur[1] - 1) / 2) * 1.08, z = (k - (cur[2] - 1) / 2) * 1.9, wv = Math.pow(.5 + .5 * Math.sin(a.t * 3.2 - i * .7 - j * .55 - k * 1.1), 3), h = (.4 + .05 * wv) * al, hue = 192 + i * 11 + k * 34 - j * 5;
        g.globalAlpha = al;
        [[[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], 62], [[-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h], 45], [[h, -h, h], [h, -h, -h], [h, h, -h], [h, h, h], 30]].forEach(function(f){ g.beginPath(); for (var q = 0; q < 4; q++) { var p = P(px + f[q][0], y + f[q][1], z + f[q][2]); q ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); g.fillStyle = 'hsl(' + hue + ',82%,' + (f[4] + wv * 24) + '%)'; g.fill(); g.strokeStyle = 'rgba(5,10,30,.7)'; g.lineWidth = 1; g.stroke(); });
        if (wv > .6) { var m = P(px, y - h, z); x.on(); x.spark(m[0], m[1], u * .8, P4.ice, (wv - .6) * 1.1 * al); x.off(); }
      }
      g.globalAlpha = 1;
      d.txt(a.L('랭크 ', 'Rank ') + rk, 18, 24, { c: '#ffffff', s: 20, b: 1 }); d.txt([a.L('스칼라', 'Scalar'), a.L('벡터', 'Vector'), a.L('행렬', 'Matrix'), a.L('행렬을 겹친 묶음', 'A stack of matrices')][rk], 18, 47, { c: P4.ice, s: 13.5 }); if (rk) d.txt(a.L('축수 ', 'Axis count ') + n, W - 18, 24, { a: 'right', c: P4.go, s: 14, b: 1 });
    } };
  };

  // 04_4 상자 속 안개가 격자를 거쳐 눈금 하나의 점이 되는 측정
  S.quantum = function(a){
    var x = lux(a), R = rng(31), F = [], H0 = [], T = 0, lev = 1, PR = [.12, .46, .8, 1], cnt = [0, 0, 0, 0], CY = 1.35, done = true, old = [], fade = 0;
    for (var i = 0; i < 85; i++) F.push([R() * 6.28, .15 + .85 * Math.sqrt(R()), R() * 6.28, .5 + R(), R()]);
    return { bare: 1, warm: 24, step: function(dt){
      T += dt; if (T > CY) { T -= CY; done = false; var r = R(); lev = 0; while (r > PR[lev]) lev++; if (H0.length > 58) { old = H0; H0 = []; cnt = [0, 0, 0, 0]; fade = 1; } }
      if (!done && T > .95) { done = true; H0.push([lev, cnt[lev]++, 0]); } H0.forEach(function(h){ h[2] += dt; }); fade = Math.max(0, fade - dt * 1.2);
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, bx = W * .06, bw = W * .27, by = H * .2, bh = H * .6, o = W * .045, gx = W * .5, cy = H * .5, lx = W * .69, Y = function(k){ return H * (.2 + .2 * k); }, i;
      x.sky(P4.bl, W * .2, cy, W * .5); x.on();
      F.forEach(function(f, i){ var th = f[0] + a.t * .55 * f[3], r = f[1] * (1 + .18 * Math.sin(a.t * 1.3 + f[2])), px = bx + bw / 2 + Math.cos(th) * r * bw * .46 + Math.sin(a.t * .7 + f[2]) * 8, py = cy + Math.sin(th) * r * bh * .44 + Math.cos(a.t * .9 + f[0]) * 6; x.spark(px, py, H * (.06 + .09 * f[4]), [P4.vi, P4.cy, P4.bl, P4.ice][i % 4], i % 4 === 3 ? .16 : .3); });
      var e = rgba(P4.ice, .75); d.line([bx, by, bx + bw, by, bx + bw, by + bh, bx, by + bh, bx, by], e, 1.4); d.line([bx + o, by - o, bx + bw + o, by - o, bx + bw + o, by + bh - o], rgba(P4.ice, .4), 1); d.line([bx, by, bx + o, by - o], rgba(P4.ice, .4), 1); d.line([bx + bw, by, bx + bw + o, by - o], rgba(P4.ice, .4), 1); d.line([bx + bw, by + bh, bx + bw + o, by + bh - o], rgba(P4.ice, .4), 1);
      var hit = Math.max(0, 1 - Math.abs(T - .5) * 5), q = W * .035;
      for (i = 0; i <= 12; i++) { var v = i / 12; d.line([gx - q, H * (.1 + .8 * v) + q * .5, gx + q, H * (.1 + .8 * v) - q * .5], rgba(P4.cy, .3 + .6 * hit), 1); if (i <= 6) { var u = -q + 2 * q * i / 6; d.line([gx + u, H * .1 - u * .5, gx + u, H * .9 - u * .5], rgba(P4.cy, .3 + .6 * hit), 1); } }
      if (T < .55) { var p = T / .5, wx = mix(bx + bw + o, gx, p); for (i = 0; i < 6; i++) { var xx = wx - i * 9; if (xx > bx + bw) { var ww = H * .3 * (1 - i * .08), z = []; for (var j = -8; j <= 8; j++) z.push(xx - j * j * .25, cy + j / 8 * ww); d.line(z, rgba(i % 2 ? P4.vi : P4.cy, .85 - i * .13), 2); } } }
      else if (T < .98) { var p2 = (T - .5) / .45, hx = mix(gx, lx, p2), hy = mix(cy, Y(lev), p2); x.neon([mix(gx, hx, .35), mix(cy, hy, .35), hx, hy], P4.go, 2); x.spark(hx, hy, 24, P4.go, 1); x.spark(hx, hy, 9, '#ffffff', 1); }
      if (hit > 0) x.spark(gx, cy, H * .5 * hit, P4.cy, .55 * hit);
      for (i = 0; i < 4; i++) d.line([lx, Y(i), W - 16, Y(i)], rgba(P4.ice, .55), 1.4);
      var sp = Math.min(9.5, (W - 24 - lx) / 24);
      old.forEach(function(h){ x.spark(lx + 6 + h[1] * sp, Y(h[0]) - (1 - fade) * 14, 8, P4.go, fade); });
      H0.forEach(function(h){ var hx = lx + 6 + h[1] * sp, k = Math.max(0, 1 - h[2] * 1.8); x.spark(hx, Y(h[0]), 7 + 34 * k, P4.go, 1); x.spark(hx, Y(h[0]), 3.5, '#ffffff', .9); if (k > 0) d.ring(hx, Y(h[0]), 40 * (1 - k), rgba(P4.go, k), 2); });
      x.off();
    } };
  };

  // 04_4 축이 돌면 숫자는 바뀌고 막대 속 힘은 그대로인 응력
  S.stress = function(a){
    var x = lux(a), P0 = -80, PT = starry(70, 3);
    return { bare: 1, warm: 4, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, q = a.t * .42, c = Math.cos(q), s = Math.sin(q), M = [[P0 * c * c, -P0 * c * s, 0], [-P0 * c * s, P0 * s * s, 0], [0, 0, 0]], cx = W * .28, cy = H * .5, bw = W * .18, bh = H * .16, i, j;
      x.sky(P4.bl, cx, cy, W * .5); var gr = g.createLinearGradient(0, cy - bh, 0, cy + bh); gr.addColorStop(0, '#123a66'); gr.addColorStop(.35, '#2d74ad'); gr.addColorStop(1, '#0c2444'); d.box(cx - bw, cy - bh, bw * 2, bh * 2, 7, gr, rgba(P4.ice, .6), 1.3);
      g.save(); g.beginPath(); g.roundRect(cx - bw, cy - bh, bw * 2, bh * 2, 7); g.clip(); x.on();
      PT.forEach(function(p){ var side = p[2] > 3.14 ? 1 : -1, v = (p[0] + a.t * .22 * p[3]) % 1, px = cx + side * bw * (1 - v), py = cy + (p[1] - .5) * 2 * bh; d.line([px, py, px + side * 16, py], rgba(P4.go, .15 + .7 * v), 1.6); x.spark(px, py, 7, P4.go, .8 * v); });
      x.spark(cx, cy, bh * 1.5, P4.go, .42 + .12 * Math.sin(a.t * 3)); g.restore(); x.on();
      [-1, 1].forEach(function(k){ for (i = 0; i < 3; i++) { var u = ((a.t * .8 + i / 3) % 1), ex = cx + k * (bw + 38 - 30 * u), al = Math.sin(u * 3.14); x.neon([ex + k * 8, cy - 11, ex, cy, ex + k * 8, cy + 11], P4.go, 2.4, al); } });
      var L = Math.min(H * .4, W * .2); d.ring(cx, cy, L, rgba(P4.cy, .3), 1); for (i = 0; i < 24; i++) { var b = i * .2618; d.line([cx + Math.cos(b) * L, cy + Math.sin(b) * L, cx + Math.cos(b) * (L + (i % 6 ? 4 : 8)), cy + Math.sin(b) * (L + (i % 6 ? 4 : 8))], rgba(P4.ice, .5), 1); }
      [[0, P4.ice, 'x′'], [Math.PI / 2, P4.cy, 'y′']].forEach(function(A){ var t = q + A[0]; for (i = 0; i < 22; i++) { g.beginPath(); g.arc(cx, cy, L - 3, -(t - i * .045), -(t - (i + 1) * .045)); g.strokeStyle = rgba(A[1], .5 * (1 - i / 22)); g.lineWidth = 5; g.stroke(); } x.neon([cx, cy, cx + Math.cos(t) * L, cy - Math.sin(t) * L], A[1], 2.2); x.spark(cx + Math.cos(t) * L, cy - Math.sin(t) * L, 17, A[1], 1); });
      x.off(); [[0, 'x′'], [Math.PI / 2, 'y′']].forEach(function(A){ var t = q + A[0]; d.txt(A[1], cx + Math.cos(t) * (L + 17), cy - Math.sin(t) * (L + 15), { a: 'center', c: C.ink, b: 1 }); });
      var k = Math.min(54, W * .108), h = Math.min(k, H * .21), gx = W * .78 - k * 1.5, gy = cy - h * 1.5, ax = ['x′', 'y′', 'z′'];
      for (i = 0; i < 3; i++) { d.txt(ax[i], gx + k * (i + .5), gy - 13, { a: 'center', s: 12.5, c: P4.ice }); d.txt(ax[i], gx - 13, gy + h * (i + .5), { a: 'center', s: 12.5, c: P4.ice }); for (j = 0; j < 3; j++) { var v = M[i][j], n = Math.abs(v) / 80, r = Math.round(v), col = v < 0 ? P4.cy : P4.go; if (n > .02) { x.on(); x.spark(gx + (j + .5) * k, gy + (i + .5) * h, k * (.6 + .7 * n), col, .75 * n); x.off(); } d.box(gx + j * k + 2, gy + i * h + 2, k - 4, h - 4, 6, rgba(n > .02 ? col : P4.ice, .06 + .5 * n), rgba(n > .02 ? col : P4.ice, .2 + .7 * n), 1.2); d.txt(String(r === 0 ? 0 : r).replace('-', '−'), gx + (j + .5) * k, gy + (i + .5) * h + 1, { a: 'center', c: '#ffffff', s: 15, b: 1 }); } }
    } };
  };

  // 05_1 말 하나의 싸움에서 판 전체로 넓어지는 시야
  S.board = function(a){
    var x = lux(a), R = rng(12), PC = [], CY = 13, N = 10;
    for (var i = 0; i < N; i++) for (var j = 0; j < N; j++) if (R() < .36 && !(i === 6 && j === 5) && !(i === 7 && j === 5)) PC.push([i, j, R() < .5 ? P5.bl : P5.ye, R() * 6.28]);
    PC.push([6, 5, P5.bl, 0]); PC.push([7, 5, P5.ye, 0]); PC.sort(function(p, q){ return p[0] + p[1] - q[0] - q[1]; });
    return { bare: 1, warm: 8.5, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, v = ease((t - 3.6) / 2) - ease((t - 11) / 2), yw = .785 + Math.sin(a.t * .3) * .1, c = Math.cos(yw), s = Math.sin(yw), u = Math.min(W * .062, H * .118) * mix(2.5, 1, v), ox = mix(7 - 4.5, 0, v), oy = mix(5.5 - 4.5, 0, v);
      function P(i, j, z){ var X = i - 4.5 - ox, Y = j - 4.5 - oy; return [W / 2 + (X * c - Y * s) * u, H * .53 + (X * s + Y * c) * .52 * u - (z || 0) * u]; }
      x.sky(P5.bl, W / 2, H * .5, W * .6, '#070b1f'); var wave = (t - 5) * 3.4, i, j;
      for (i = 0; i < N; i++) for (j = 0; j < N; j++) { var q = [P(i - .5, j - .5), P(i + .5, j - .5), P(i + .5, j + .5), P(i - .5, j + .5)], ds = Math.hypot(i - 6.5, j - 5), li = mix(Math.exp(-ds * ds / 2.4), .62, v), rp = v * Math.exp(-Math.pow((ds - wave % 11), 2) * 1.6); g.beginPath(); q.forEach(function(p, k){ k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = (i + j) % 2 ? 'hsl(158,58%,' + (7 + 22 * li + 26 * rp) + '%)' : 'hsl(222,60%,' + (8 + 25 * li + 28 * rp) + '%)'; g.fill(); g.strokeStyle = rgba(P5.iv, .06 + .16 * li); g.lineWidth = 1; g.stroke(); }
      x.on();
      if (v > .05) PC.forEach(function(p, k){ for (var m = k + 1; m < PC.length; m++) { var o = PC[m], dd = Math.hypot(p[0] - o[0], p[1] - o[1]); if (o[2] !== p[2] || dd > 2.3) continue; var A = P(p[0], p[1], .3), B = P(o[0], o[1], .3), f = (a.t * .7 + p[3]) % 1; d.line([A[0], A[1], B[0], B[1]], rgba(p[2], .5 * v), 1.6); x.spark(mix(A[0], B[0], f), mix(A[1], B[1], f), 7, P5.iv, .9 * v); } });
      x.off();
      PC.forEach(function(p){
        var fight = p[1] === 5 && (p[0] === 6 || p[0] === 7), ds = Math.hypot(p[0] - 6.5, p[1] - 5), li = fight ? 1 : mix(Math.exp(-ds * ds / 2.4) * .8, .95, v), jit = fight ? (1 - v) * Math.sin(a.t * 17) * .05 : 0, m = P(p[0] + jit, p[1]), top = P(p[0] + jit, p[1], .3 + .05 * Math.sin(a.t * 2 + p[3]) * v), rx = u * .36, ry = rx * .54;
        g.globalAlpha = .15 + .85 * li; g.beginPath(); g.ellipse(m[0], m[1], rx, ry, 0, 0, 3.1416); g.lineTo(top[0] - rx, top[1]); g.ellipse(top[0], top[1], rx, ry, 0, 3.1416, 0, true); g.closePath(); g.fillStyle = p[2] === P5.bl ? '#1b4c9c' : '#b07a12'; g.fill(); g.beginPath(); g.ellipse(top[0], top[1], rx, ry, 0, 0, 6.2832); g.fillStyle = p[2]; g.fill(); g.strokeStyle = '#070b1f'; g.lineWidth = Math.max(1, u * .035); g.stroke(); g.globalAlpha = 1;
      });
      x.on(); var F = P(6.5, 5, .35), z = 1 - v; if (z > .02) { x.spark(F[0], F[1], u * (.8 + .25 * Math.sin(a.t * 9)), P5.re, z); for (i = 0; i < 9; i++) { var th = i * .698 + a.t * .8, l = u * (.35 + .5 * ((a.t * 1.6 + i * .37) % 1)); x.spark(F[0] + Math.cos(th) * l, F[1] + Math.sin(th) * l * .6, u * .1, P5.ye, z); } } x.off();
    } };
  };

  // 05_2 걷던 돌길에서 어긋난 돌 하나 앞에 멈추는 걸음
  S.step = function(a){
    var x = lux(a), CY = 8.5, GAP = 16, ST = 2.3;
    function hs(i, j){ var v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }
    return { bare: 1, warm: 5.6, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, n = Math.floor(a.t / CY), mv = t < 4.4 ? ease(t / 4.4) : 1, up = ease((t - 3.7) / .7) - ease((t - 7.9) / .5), go = t < 4.4 ? Math.sin(t / 4.4 * 3.1416) : 0, s = (n + mv) * GAP, bob = Math.sin(a.t * 7.5) * go * H * .011, hy = H * .36 + bob, F = H * .74, q = W * .2, cx = W * .5 + Math.sin(a.t * 3.75) * go * W * .006, i, j;
      function P(X, z, h){ return [cx + X * q / z, hy + (F - (h || 0) * F) / z]; }
      var sk = g.createLinearGradient(0, 0, 0, hy); sk.addColorStop(0, '#0d3fa8'); sk.addColorStop(1, '#8fc9ff'); g.fillStyle = sk; g.fillRect(0, 0, W, hy + 2);
      x.on(); x.spark(W * .8, H * .13, H * .5, P5.ye, .55); x.off(); d.dot(W * .8, H * .13, H * .055, P5.iv);
      for (i = 0; i < 5; i++) { var bx = ((i * .27 + a.t * .006) % 1.25 - .12) * W, by = H * (.08 + .05 * (i * 3 % 4)); g.fillStyle = 'rgba(255,248,230,.75)'; [[0, 0, 1], [-.7, .25, .7], [.75, .2, .75]].forEach(function(e){ g.beginPath(); g.ellipse(bx + e[0] * W * .05, by + e[1] * H * .05, W * .05 * e[2], H * .03 * e[2], 0, 0, 6.2832); g.fill(); }); }
      g.beginPath(); g.moveTo(0, hy); for (i = 0; i <= 40; i++) g.lineTo(i / 40 * W, hy - H * (.035 + .025 * Math.sin(i * .5) + .014 * Math.sin(i * 1.3))); g.lineTo(W, hy); g.closePath(); g.fillStyle = '#1b4fae'; g.fill(); g.strokeStyle = '#08123a'; g.lineWidth = 2; g.stroke();
      var base = Math.floor(s) + 26;
      g.fillStyle = '#e8b41f'; g.fillRect(0, hy, W, H - hy);
      for (j = base; j > s - 1; j--) { var z1 = (j - s) + 1.6, z0 = Math.max(.35, z1 - 1); if (z1 < .4) continue; var y0 = P(0, z0)[1], y1 = P(0, z1)[1], k = ((j % 4) + 4) % 4; g.fillStyle = ['#f3c52e', '#dba51a', '#3f9f56', '#f0b922'][k]; g.fillRect(0, y1, W, y0 - y1 + 1); }
      function quad(X0, X1, z0, z1, h, fill, st, lw){ var A = [P(X0, z0, h), P(X1, z0, h), P(X1, z1, h), P(X0, z1, h)]; g.beginPath(); g.moveTo((A[0][0] + A[1][0]) / 2, (A[0][1] + A[1][1]) / 2); for (var m = 1; m <= 4; m++) { var u = A[m % 4], v = A[(m + 1) % 4]; g.quadraticCurveTo(u[0], u[1], (u[0] + v[0]) / 2, (u[1] + v[1]) / 2); g.lineTo((u[0] + v[0]) / 2, (u[1] + v[1]) / 2); } g.closePath(); g.fillStyle = fill; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } }
      var R0 = P(-3.05, .5), R1 = P(3.05, .5), R2 = P(3.05, 28), R3 = P(-3.05, 28); g.beginPath(); g.moveTo(R0[0], R0[1]); g.lineTo(R1[0], R1[1]); g.lineTo(R2[0], R2[1]); g.lineTo(R3[0], R3[1]); g.closePath(); g.fillStyle = '#0a1436'; g.fill();
      for (j = base; j > s - 2; j--) for (i = -3; i < 3; i++) {
        var z = j - s + ST - 1, odd = i === 0 && ((j % GAP) + GAP) % GAP === 1; if (z < .75) continue; var r = hs(i, j), me = odd && Math.abs(z - ST) < 1.2, li = clamp(1.15 - z / 26, .35, 1), w = .43 + .04 * r;
        if (odd) { var h = .08 + (me ? .13 * up : 0), c = P(i + .5, z, h), gl = me ? up : 0; quad(i + .5 - .47, i + .5 + .47, z - .46, z + .46, 0, '#050a20');
          if (gl > .02) { x.on(); for (var m = 0; m < 3; m++) { var rr = ((a.t * .55 + m / 3) % 1), e = P(i + .5, z, 0); g.save(); g.translate(e[0], e[1]); g.scale(1, .42); d.ring(0, 0, rr * W * .3, rgba(P5.ye, (1 - rr) * gl), 3); g.restore(); } x.spark(c[0], c[1], W * .17, P5.ye, .6 * gl); x.off(); }
          for (var v = 0; v <= 12; v++) { var u = v / 12, k2 = Math.sqrt(1 - u * u * .8), sh = u * .07 * (me ? up : 0); quad(i + .5 - .47 * k2 + sh, i + .5 + .47 * k2 + sh, z - .45 * k2, z + .45 * k2, h * u, 'hsl(' + (36 + 10 * u) + ',' + (78 + 20 * u) + '%,' + (26 + 34 * u) + '%)', v ? null : '#08102e', 3); } quad(i + .5 - .17, i + .5 + .08, z + .02, z + .2, h, 'rgba(255,250,225,.8)'); continue; }
        var hue = 205 + r * 38, wet = .5 + .5 * Math.sin(a.t * .9 + i * 1.3 + j * .7); quad(i + .5 - w, i + .5 + w, z - .42, z + .42, 0, 'hsl(' + hue + ',' + (38 + 24 * r) + '%,' + (24 + 26 * r) * li + '%)'); if (z < 9) quad(i + .5 - w * .55, i + .5 + w * .35, z + .02, z + .27, 0, 'hsla(' + hue + ',60%,78%,' + (.12 + .22 * r * wet) + ')');
      }
    } };
  };

  // 05_3 한 산을 오르는 여러 길
  S.peak = function(a){
    var x = lux(a), ST = starry(120, 21), CO = [P5.ye, P5.gr, P5.bl, P5.re, P5.iv], N = 5;
    function way(i, u){ var b = (i - 2) * .2, k = Math.pow(1 - u, 1.15); return [.5 + b * k + Math.sin(u * (9 + i * 1.7) + i * 2.1) * .034 * k * (1 + .4 * (i % 2)), .97 - .8 * Math.pow(u, .92)]; }
    return { bare: 1, warm: 14, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, i, j, sx = W * .5, sy = H * .17, fl = 0;
      function ridge(y0, amp, f, s, col, line){ g.beginPath(); g.moveTo(0, H); for (var q = 0; q <= 60; q++) { var v = q / 60; g.lineTo(v * W, y0 - amp * (Math.sin(v * f + s) + .5 * Math.sin(v * f * 2.3 + s * 2))); } g.lineTo(W, H); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = line; g.lineWidth = 2; g.stroke(); }
      var sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#060a24'); sk.addColorStop(.6, '#17357e'); sk.addColorStop(1, '#3f6fc0'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H * .7, 2.4 * s[3], P5.iv, .3 + .4 * Math.sin(a.t * 1.6 + s[2])); });
      for (i = 0; i < 5; i++) { var q = []; for (j = 0; j <= 40; j++) q.push(j / 40 * W, H * (.16 + i * .035) + Math.sin(j * .16 + a.t * .5 + i * .5) * H * .055); d.line(q, rgba(i % 2 ? P5.gr : P5.bl, .13), 12); }
      x.off(); ridge(H * .72, H * .05, 9, 1, '#12295f', '#0a1536');
      var L = [0, .98, .1, .8, .19, .69, .27, .52, .345, .42, .41, .28, .455, .215, .5, .17, .54, .235, .6, .33, .66, .4, .73, .56, .82, .68, .9, .82, 1, .97];
      g.beginPath(); g.moveTo(0, H); for (i = 0; i < L.length; i += 2) g.lineTo(L[i] * W, L[i + 1] * H); g.lineTo(W, H); g.closePath(); var mg = g.createLinearGradient(0, sy, 0, H); mg.addColorStop(0, '#2c5fd0'); mg.addColorStop(.45, '#17409c'); mg.addColorStop(1, '#0c4a3c'); g.fillStyle = mg; g.fill(); g.strokeStyle = '#070d24'; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke();
      g.beginPath(); [.5, .17, .54, .235, .6, .33, .66, .4, .73, .56, .82, .68, .9, .82, 1, .97, .7, 1, .6, .72, .55, .5, .515, .32].forEach(function(v, k, A){ if (k % 2) return; k ? g.lineTo(v * W, A[k + 1] * H) : g.moveTo(v * W, A[k + 1] * H); }); g.closePath(); g.fillStyle = 'rgba(5,10,40,.34)'; g.fill();
      x.on();
      for (i = 0; i < N; i++) {
        var q = [], p; for (j = 0; j <= 70; j++) { p = way(i, j / 70); q.push(p[0] * W, p[1] * H); } d.line(q, rgba(CO[i], .16), 7); d.line(q, rgba(CO[i], .55), 1.8);
        for (var m = 0; m < 3; m++) { var u = ((a.t * (.075 + .012 * ((i * 3) % 5)) + m / 3 + i * .13) % 1); for (j = 0; j < 12; j++) { var v = u - j * .016; if (v < .016) break; var o = way(i, v - .016); p = way(i, v); d.line([p[0] * W, p[1] * H, o[0] * W, o[1] * H], rgba(j < 3 ? '#ffffff' : CO[i], Math.pow(1 - j / 12, 1.4)), 3.2 - j * .16); } p = way(i, u); x.spark(p[0] * W, p[1] * H, 9, CO[i], .8); if (u > .94) fl = Math.max(fl, (u - .94) / .06); if (u < .06) fl = Math.max(fl, 1 - u / .06); }
      }
      x.spark(sx, sy, 34 + 52 * fl, P5.ye, .75); x.spark(sx, sy, 15 + 10 * fl, '#ffffff', 1); for (i = 0; i < 10; i++) { var th = i * .6283 + a.t * .15, r = 26 + 46 * fl; d.line([sx + Math.cos(th) * 16, sy + Math.sin(th) * 16, sx + Math.cos(th) * r, sy + Math.sin(th) * r], rgba(P5.ye, .25 + .5 * fl), 1.6); }
      x.off();
    } };
  };

  // 05_5 예상이 갈리면 체에 남고 같으면 빠지는 말
  S.sieve = function(a){
    var x = lux(a), R = rng(23), u = 0, dr = [], acc = 0, G = [[[24, 6], [46, 10]], [[36, 10], [36, 10]]];
    function pr(k){ return [mix(G[0][k][0], G[1][k][0], u), mix(G[0][k][1], G[1][k][1], u)]; }
    function N(v, p){ return Math.exp(-(v - p[0]) * (v - p[0]) / 2 / p[1] / p[1]) / p[1] / 2.5066; }
    function bits(){ var s = 0, A = pr(0), B = pr(1); for (var v = -20; v < 110; v += .5) { var f = N(v, A), h = N(v, B), m = (f + h) / 2; if (f > 1e-12) s += .25 * f * Math.log2(f / m); if (h > 1e-12) s += .25 * h * Math.log2(h / m); } return Math.abs(s); }
    return { bare: 1, warm: 5, step: function(dt){
      var t = a.t % 14; u = ease((t - 6) / 1.4) - ease((t - 12.6) / 1.4); acc += dt * 26; while (acc > 1) { acc--; var k = R() < .5 ? 0 : 1, p = pr(k); dr.push([p[0] + gauss(R) * p[1], k, 0, R(), u > .5]); } dr.forEach(function(q){ q[2] += dt; }); dr = dr.filter(function(q){ return q[2] < 3; });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = 16, x1 = W - 16, y0 = H - 58, X = function(v){ return x0 + (x1 - x0) * v / 80; }, Y = function(p){ return y0 - p * (y0 - 62) / .068; }, v, j;
      x.sky(P5.bl, W * .5, H, W * .6, '#070a1c'); x.on();
      [[1, P5.re, P5.ye], [0, P5.bl, P5.gr]].forEach(function(o){ var p = pr(o[0]); for (j = 0; j < 11; j++) { var q = [], m = (j + 1) / 11; for (v = 0; v <= 80; v += 1.25) q.push(X(v), Y(N(v, p) * m * (1 + .07 * Math.sin(v * .22 + a.t * 2.1 + j * .5)))); if (j === 10) { g.beginPath(); g.moveTo(x0, y0); for (var i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.lineTo(x1, y0); var k = g.createLinearGradient(0, 62, 0, y0); k.addColorStop(0, rgba(o[1], .5)); k.addColorStop(1, rgba(o[1], .04)); g.fillStyle = k; g.fill(); x.neon(q, o[1], 2.2); } else d.line(q, rgba(j % 3 === 1 ? o[2] : o[1], .1 + .035 * j), 1.2); } });
      dr.forEach(function(q){ if (q[0] < 0 || q[0] > 80) return; var c = q[1] ? P5.re : P5.bl, y = 58 + 210 * q[2] * q[2], px = X(q[0]), al = 1; if (y > y0) { var o = q[2] - Math.sqrt((y0 - 58) / 210); if (q[4]) { al = 1 - o * 1.3; y = y0 + 90 * o; } else { y = y0 - 5 - Math.abs(Math.sin(o * 7)) * 22 * Math.exp(-o * 2.4); al = 1 - o / 1.7; } } if (al <= 0) return; if (y < y0 - 30) d.line([px, y - 12, px, y], rgba(c, .5), 1.4); x.spark(px, y, 8, c, al); x.spark(px, y, 3, P5.iv, al); });
      x.off(); for (v = 0; v < (x1 - x0) / 9; v++) d.line([x0 + v * 9, y0, x0 + v * 9 + 5.5, y0], rgba(P5.iv, .85), 2);
      [0, 20, 40, 60, 80].forEach(function(m){ d.txt(m + (m === 80 ? a.L('분', ' min') : ''), X(m), H - 13, { a: m === 80 ? 'right' : m ? 'center' : 'left', s: 12 }); }); d.txt(a.L('예상되는 통근 시간', 'Expected commute'), W / 2, H - 32, { a: 'center', s: 11.5 });
      var b = bits(); if (b < .005) b = 0; g.globalAlpha = Math.abs(u - .5) * 2; d.txt(u < .5 ? a.L('이 방은 역에서 가깝다', 'This room is near the station') : a.L('이 방은 기운이 좋다', 'This room has good energy'), 16, 20, { c: '#ffffff', s: 15.5, b: 1 }); g.globalAlpha = 1; d.txt(a.L('정보량 ' + b.toFixed(2) + '비트', b.toFixed(2) + ' bits of information'), 16, 42, { c: P5.ye, s: 13 });
      d.dot(W - (a.lang === 'en' ? 66 : 72), 20, 4, P5.bl); d.txt(a.L('참일 때', 'If true'), W - 14, 20, { a: 'right', s: 12, c: C.ink }); d.dot(W - (a.lang === 'en' ? 66 : 72), 40, 4, P5.re); d.txt(a.L('거짓일 때', 'If false'), W - 14, 40, { a: 'right', s: 12, c: C.ink });
    } };
  };

  // 05_5 약해지는 불길과 끊기는 불길
  S.cut = function(a){
    var x = lux(a), N = 300, h = [[], []], T = 0, until = -1, next = 4, acc = 0, R = rng(6), gain = 1, mk = [], nz = 0, E = [];
    function fire(){ until = T + 4; next = T + 9; mk.push(0); for (var i = 0; i < 110; i++) E.push([R() * .13, R(), .05 + R() * .3, (R() - .35) * .5, 0, .8 + R() * 1.6, i % 3]); }
    function tick(){ T += 1 / 40; if (T > next) fire(); var on = T < until; gain += ((on ? .34 : 1) - gain) * .07; nz = nz * .9 + (R() - .5) * .2; var w = clamp(.66 + .2 * Math.sin(T * 2.1) + .1 * Math.sin(T * 5.3) + nz, .1, 1); h[0].push([w * gain, on]); h[1].push([on ? 0 : w, on]); h.forEach(function(q){ if (q.length > N) q.shift(); }); mk = mk.map(function(m){ return m + 1; }).filter(function(m){ return m < N; }); }
    return { bare: 1, warm: 16, step: function(dt){ acc += dt * 40; while (acc > 1) { acc--; tick(); } E.forEach(function(e){ e[4] += dt; }); E = E.filter(function(e){ return e[4] < e[5]; }); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = 0, x1 = W, rh = (H - 22) / 2, NM = [a.L('시간 축이 서 있고 마음만 가라앉는다면', 'If the time axis stands and the mind just calms'), a.L('시간 축이 세워지지 않는다면', 'If no time axis is set up')], X = function(i, n){ return x1 - (n - 1 - i) * (x1 - x0) / (N - 1); };
      x.sky(P5.re, W * .3, H, W * .6, '#0c0716');
      [0, 1].forEach(function(k){
        var b = rh * (k + 1) - 6, t = b - rh + 36, L = h[k], n = L.length, i, m; x.on();
        for (m = 0; m < 6; m++) {
          var sc = 1 - m * .15, run = [];
          function flush(){ if (run.length > 4) { g.beginPath(); g.moveTo(run[0], b); for (var q = 0; q < run.length; q += 2) g.lineTo(run[q], run[q + 1]); g.lineTo(run[run.length - 2], b); g.closePath(); g.fillStyle = rgba([P5.re, P5.re, '#ff7a2d', '#ff7a2d', P5.ye, P5.iv][m], .2); g.fill(); if (m === 0) x.neon(run, '#ff7a2d', 1.8); } run = []; }
          for (i = 0; i < n; i += 2) { var y = L[i][0]; if (y > 0) { var fk = 1 + .13 * Math.sin(i * .21 + a.t * (5 + m) + m * 1.7) + .08 * Math.sin(i * .53 - a.t * 9 + m); run.push(X(i, n), b - y * sc * fk * (b - t) * .92); } else flush(); }
          flush();
        }
        if (k) { var s = null; for (i = 0; i <= n; i++) { var off = i < n && L[i][1]; if (off && s === null) s = i; if (!off && s !== null) { var q2 = []; for (m = s; m < i; m += 3) q2.push(X(m, n), b - 5 - 2 * Math.sin(m * .12 + a.t * 3)); if (q2.length > 2) x.neon(q2, P5.bl, 1.8); s = null; } } }
        x.off(); d.txt(NM[k], 16, t - 17, { c: '#ffffff', b: 1, s: 13.5 }); d.line([x0, b, x1, b], rgba(P5.iv, .3), 1);
      });
      x.on(); E.forEach(function(e){ var b = rh * 2 - 6, age = e[4] / e[5], px = W * (1 - e[0] - e[4] * .1333 - e[3] * e[4] * .25), py = b - (e[1] * .8 + e[2] * e[4]) * (rh - 36); x.spark(px, py, 9 * (1 - age * .6), [P5.ye, P5.re, P5.iv][e[6]], 1 - age); });
      mk.forEach(function(m){ var px = x1 - m * (x1 - x0) / (N - 1), k = Math.max(0, 1 - m / 34); x.neon([px, 8, px, H - 28], P5.bl, 1.5 + 2 * k, .75 + .25 * k); if (k) x.spark(px, H * .5, H * .6 * k, P5.bl, k); }); x.off();
      d.txt(a.L('불길의 높이는 후회의 세기.. 푸른 선은 트리거 문장', 'Flame height: strength of regret. Blue line: trigger sentence'), 16, H - 11, { s: 11.5 });
    } };
  };

  // 05_6 여러 판의 분포에서 드러나는 거버닝
  S.govern = function(a){
    var x = lux(a), R = rng(40), t = 0, runs, LN = 100, N = 22, NM = [a.L('거버닝 없음', 'Without governing'), a.L('거버닝 있음', 'With governing')];
    function make(){ runs = [0, 1].map(function(k){ var lam = k ? 1.55 : 4.2, L = []; for (var i = 0; i < N; i++) { var e = [], v = 0; while (true) { v += -Math.log(1 - R()) / lam * LN; if (v > LN) break; e.push(v); } L.push(e); } return L; }); t = 0; }
    make();
    return { bare: 1, warm: 6.2, step: function(dt){ t += dt * 13; if (t > 165) make(); }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, cw = (W - 48) / 2, fade = clamp((165 - t) / 10, 0, 1) * clamp(t / 4, 0, 1), y0 = 36, y1 = H * .62;
      x.sky(P5.bl, W * .75, H * .3, W * .5, '#070a1c');
      [0, 1].forEach(function(k){
        var x0 = 16 + k * (cw + 16), rh = (y1 - y0) / N, cnt = [0, 0, 0, 0, 0, 0, 0, 0, 0], c = k ? P5.gr : P5.bl; d.txt(NM[k], x0, 17, { c: '#ffffff', b: 1, s: 14.5 }); g.globalAlpha = 1; x.on();
        runs[k].forEach(function(e, i){
          var y = y0 + rh * (i + .5), hd = t * (.88 + .12 * Math.sin(i * 7.3)) , hx = Math.min(LN, hd), n = 0, px = x0 + cw * hx / LN; d.line([x0, y, x0 + cw, y], rgba(P5.iv, .06), 1); d.line([x0, y, px, y], rgba(c, .45 * fade), 1.6); d.line([x0 + cw * Math.max(0, hx - 14) / LN, y, px, y], rgba(c, .9 * fade), 2); if (hd < LN) { x.spark(px, y, 9, c, 1); x.spark(px, y, 3.5, P5.iv, 1); }
          e.forEach(function(v, j){ if (v > hx) return; n++; var ag = (hd - v) / 13, ex = x0 + cw * v / LN, b = Math.max(0, 1 - ag * 1.25); x.spark(ex, y, 6, '#ff7a2d', fade); if (b > 0) { x.spark(ex, y, 12 + 24 * b, P5.re, b); x.spark(ex, y, 10 * b, P5.ye, b); d.ring(ex, y, 26 * (1 - b), rgba(P5.ye, b * .8), 1.4); for (var m = 0; m < 6; m++) { var th = m * 1.047 + v; x.spark(ex + Math.cos(th) * 24 * (1 - b), y + Math.sin(th) * 24 * (1 - b), 4, P5.ye, b); } } });
          cnt[Math.min(8, n)]++;
        });
        var b = H - 24, tp = y1 + 24, bw = cw / 9, bh = (b - tp) / 11; x.off(); d.txt(a.L('한 판에 터진 사태의 수', 'Incidents per match'), x0, tp - 10, { s: 11.5 }); d.line([x0, b, x0 + cw, b], rgba(P5.iv, .5), 1); x.on();
        cnt.forEach(function(q, i){ for (var m = 0; m < Math.min(q, 11); m++) d.box(x0 + i * bw + 2, b - (m + 1) * bh + 1, bw - 4, bh - 1.6, 2, rgba(i < 2 ? P5.gr : i < 4 ? P5.ye : P5.re, fade * (.72 + .22 * Math.sin(a.t * 3 + m * .6 + i)))); }); x.off();
        for (var i = 0; i < 9; i++) d.txt(i === 8 ? '8+' : String(i), x0 + (i + .5) * bw, b + 12, { a: 'center', s: 11 });
      });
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
    if (sc.bare) { out.remove(); bar.remove(); }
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
