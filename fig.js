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

  // 발광 붓. 모든 그림은 조작 장치 없이 저절로 돈다
  var P1 = { re:'#ff4a3a', go:'#ffc766', iv:'#fff1da', am:'#e08a3c' }, P2 = { vi:'#8f6dff', or:'#ff9a3c', re:'#ff5548', go:'#ffd166', la:'#d9ccff' }, P3 = { te:'#2fd0bb', re:'#ff4b3e', fi:'#ff9b3d', go:'#ffd27a', mi:'#d8fff4' }, P4 = { cy:'#49d0f0', ice:'#dff4ff', bl:'#2f7fe0', vi:'#8a6bff', go:'#ffc24a' }, P5 = { re:'#ff4a3d', ye:'#ffcf3a', bl:'#3f8dff', gr:'#37c98b', iv:'#fff3dc' }, SP = {};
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

  // 01_0 확보점이 있을 때와 없을 때의 등반
  S.climb = function(a){
    var x = lux(a), TOP = 120, GAP = 9, R = rng(20), ST = starry(60, 3), h, s, anc, pts, fall, acc, end, fl;
    function reset(){ h = [0, 0]; s = [0, 0]; anc = 0; pts = []; fall = []; acc = 0; end = 0; fl = 0; }
    reset();
    function tick(){
      var slip = R() < .05 && h[1] > 4;
      if (slip) { fl = 1; [0, 1].forEach(function(k){ var to = k ? anc : 0; if (h[k] > to) fall.push([k, h[k], to, 0]); h[k] = to; }); }
      else { h[0] = Math.min(TOP, h[0] + 1); h[1] = Math.min(TOP, h[1] + 1); }
      if (h[1] - anc >= GAP && h[1] < TOP) { anc = h[1]; pts.push([anc, 0]); }
    }
    return { warm: 7.5, step: function(dt){
      if (h[1] >= TOP) { end += dt; if (end > 3.6) reset(); } else { acc += dt * 13; while (acc > 1) { acc--; tick(); } }
      fl *= Math.exp(-dt * 3); var q = 1 - Math.exp(-dt * 8); [0, 1].forEach(function(k){ s[k] += (h[k] - s[k]) * q; }); pts.forEach(function(p){ p[1] += dt; }); fall.forEach(function(f){ f[3] += dt; }); fall = fall.filter(function(f){ return f[3] < 1.3; });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, cw = W / 2, y0 = H - 16, y1 = 52, fade = clamp((3.6 - end) / .6, 0, 1);
      x.sky(P1.am, W * .5, H * 1.05, W * .62, '#0d0f18'); x.on(); ST.forEach(function(q){ x.spark(((q[0] + a.t * .006 * q[3]) % 1) * W, ((q[1] + a.t * .02 * q[3]) % 1) * H, 2.4 * q[3], P1.iv, .3 + .2 * Math.sin(a.t + q[2])); }); x.off();
      [0, 1].forEach(function(k){
        var cx = cw * (k + .5), hw = cw * .47, i;
        function P(v){ var u = v / TOP; return [cx + cw * .27 * (1 - u) * Math.sin(u * 15 + .5), y0 - (y0 - y1) * u]; }
        function path(p, q){ var L = [], n = Math.max(1, Math.ceil(Math.abs(q - p) / 1.5)); for (var j = 0; j <= n; j++) { var o = P(mix(p, q, j / n)); L.push(o[0], o[1]); } return L; }
        var J = [0, .1, -.05, .07, -.03, .04, 0], LF = [cx, y1 - 5], RT = [cx, y1 - 5], MD = [cx, y1 - 5];
        for (i = 1; i < 7; i++) { var u = i / 6, y = mix(y1 - 5, y0 + 16, u); LF.push(cx - hw * (u + J[i]), y); RT.push(cx + hw * (u - J[7 - i]), y); MD.push(cx + hw * (.1 * u + J[i] * 1.3), y); }
        function face(A, B, c0, c1){ g.beginPath(); for (var j = 0; j < A.length; j += 2) g.lineTo(A[j], A[j + 1]); for (j = B.length - 2; j >= 0; j -= 2) g.lineTo(B[j], B[j + 1]); var q = g.createLinearGradient(0, y1, 0, y0); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.fill(); }
        face(LF, MD, '#8a6a4c', '#241f27'); face(MD, RT, '#4a4048', '#15151d'); d.line(LF, rgba(P1.go, .4), 1.2);
        d.line(path(0, TOP), rgba(P1.iv, .16), 1.4, [2, 5]);
        x.on(); if (s[k] > .4) x.neon(path(0, s[k]), k ? P1.go : P1.am, 1.8, (k ? .9 : .5) * fade);
        if (k) pts.forEach(function(p){ var o = P(p[0]), b = Math.max(0, 1 - p[1] * 1.4); x.spark(o[0], o[1], 9 + 16 * b, P1.go, fade); x.spark(o[0], o[1], 4, '#ffffff', fade); if (b > 0) d.ring(o[0], o[1], 24 * (1 - b), rgba(P1.go, b), 1.6); });
        fall.forEach(function(f){ if (f[0] !== k) return; var b = 1 - f[3] / 1.3, A = P(f[1]), B = P(f[2]); x.neon(path(f[2], f[1]), P1.re, 2.4, b); x.spark(A[0], A[1], 34 * b, P1.re, b); x.spark(B[0], B[1], 26 + 26 * (1 - b), k ? P1.go : P1.re, b); d.ring(B[0], B[1], 44 * (1 - b), rgba(k ? P1.go : P1.re, b), 2); });
        var c = P(s[k]), w = Math.sin(s[k] * 1.6) * 3; x.spark(c[0], c[1] - 9, 30, P1.re, .75); x.off();
        d.line([c[0], c[1] - 7, c[0] - 4, c[1] + w * .5], '#5b4a45', 3); d.line([c[0], c[1] - 7, c[0] + 4, c[1] - w * .5], '#5b4a45', 3); d.line([c[0], c[1] - 14, c[0], c[1] - 7], P1.re, 6.5); d.line([c[0], c[1] - 14, c[0] - 6, c[1] - 18 - w], P1.re, 2.8); d.line([c[0], c[1] - 14, c[0] + 6, c[1] - 18 + w], P1.re, 2.8); d.dot(c[0], c[1] - 20.5, 3.8, P1.iv);
        if (h[1] >= TOP && k) { x.on(); var e = Math.min(1, end * 1.2); for (i = 0; i < 16; i++) { var th = i * .3927 + end * .3; d.line([c[0] + Math.cos(th) * 16, c[1] - 12 + Math.sin(th) * 16, c[0] + Math.cos(th) * (18 + 26 * e), c[1] - 12 + Math.sin(th) * (18 + 26 * e)], rgba(P1.go, .7 * fade), 1.6); } x.off(); }
        d.txt(k ? a.L('확보 있음', 'Anchored') : a.L('확보 없음', 'No anchors'), cw * k + 14, 19, { c: '#ffffff', b: 1, s: 14.5 });
      });
      d.line([cw, 10, cw, H - 10], rgba(P1.iv, .12), 1);
    } };
  };

  // 02_1 콩자루로 가르는 연역·귀납·가추
  S.beans = function(a){
    var x = lux(a), LEN = 7.4, r = rng(5), bag = [], pile = [], i, NM = a.L('연역|귀납|가추', 'Deduction|Induction|Abduction').split('|'), KD = a.L('규칙|사례|결과', 'Rule|Case|Result').split('|'), SAY = a.L('자루의 콩은 희다|자루에서 나왔다|이 콩들은 희다', 'The bag is all white|From this bag|These are white').split('|'), GET = [2, 0, 1], ST = starry(50, 12);
    for (i = 0; i < 120; i++) bag.push([(r() - .5) * 1.75, r() * .82, r() * 3]); for (i = 0; i < 15; i++) pile.push([(r() - .5) * 2, r() * r(), r() * 3]);
    return { warm: 19.6, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, mode = Math.floor(a.t / LEN) % 3, t = a.t % LEN, al = Math.min(ease(t / .5), ease((LEN - t) / .5)), bx = W * .24, by = H * .64, tx = W * .77, u = ease((t - .9) / 2), done = ease((t - 3.3) / .7), hy = H * .22;
      function bean(px, py, q, st, gl){ if (gl) { x.on(); x.spark(px, py, 13, P2.go, .4 * gl * al); x.off(); } g.save(); g.globalAlpha = al; g.translate(px, py); g.rotate(q); g.beginPath(); g.ellipse(0, 0, 6.4, 4.4, 0, 0, 6.2832); g.fillStyle = st ? '#fff8ec' : 'rgba(150,125,215,.35)'; g.fill(); if (st) { g.beginPath(); g.ellipse(0, 1.6, 4.6, 2, 0, 0, 6.2832); g.fillStyle = 'rgba(214,180,150,.5)'; g.fill(); } else { g.strokeStyle = rgba(P2.la, .6); g.lineWidth = 1; g.stroke(); } g.restore(); }
      x.sky(P2.vi, W * .55, H * .3, W * .6, '#120c26'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, q[1] * H * .7, 2.4 * q[3], P2.la, .3 + .3 * Math.sin(a.t * 1.3 + q[2])); }); x.off();
      g.fillStyle = '#2b1a3a'; g.fillRect(0, by + 9, W, H); d.line([0, by + 9, W, by + 9], rgba(P2.or, .5), 1.4);
      var bk = mode !== 1 || done > .2, pk = mode !== 0 || done > .2;
      x.on(); x.spark(bx, by - H * .15, H * .42, P2.or, .42 + .08 * Math.sin(a.t * 2)); x.spark(tx, by - 6, H * .26, mode === 2 ? P2.go : P2.vi, .4); x.off();
      g.beginPath(); g.moveTo(bx - 34, hy); g.bezierCurveTo(bx - 40, H * .3, bx - 82, H * .34, bx - 66, by + 9); g.lineTo(bx + 66, by + 9); g.bezierCurveTo(bx + 82, H * .34, bx + 40, H * .3, bx + 34, hy); var q = g.createLinearGradient(bx - 70, 0, bx + 70, 0); q.addColorStop(0, 'rgba(255,164,84,.42)'); q.addColorStop(.5, 'rgba(160,84,52,.22)'); q.addColorStop(1, 'rgba(196,92,70,.4)'); g.fillStyle = q; g.fill(); g.strokeStyle = P2.or; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(bx - 34, hy); for (var i = 0; i <= 8; i++) g.quadraticCurveTo(bx - 50 + i * 12.5 - 7, hy - 25, bx - 50 + i * 12.5, hy - 15 - (i % 2) * 4); g.lineTo(bx + 34, hy); g.closePath(); g.fillStyle = 'rgba(206,120,66,.75)'; g.fill(); g.strokeStyle = P2.or; g.lineWidth = 1.5; g.stroke(); for (i = -2; i < 3; i++) d.line([bx + i * 12, hy + 5, bx + i * 17, hy + H * .09], 'rgba(255,190,120,.35)', 1.3); d.line([bx - 35, hy, bx + 35, hy], P2.re, 4.5); d.line([bx + 20, hy, bx + 27, hy + 15], P2.re, 2.5); d.line([bx + 20, hy, bx + 14, hy + 17], P2.re, 2.5);
      bag.forEach(function(b){ var y = b[1], w = mix(56, 38, y); bean(bx + b[0] * w * 1.12, by + 1 - y * H * .27, b[2], bk, mode === 1 ? done * .5 : 0); });
      pile.forEach(function(b, i){
        var px = tx + b[0] * 38, py = by + 3 - b[1] * 28 * (1 - Math.abs(b[0]) * .5), k = i / 15, v = mode === 2 ? 1 : mode === 0 ? ease((t - .6 - k * 1.1) / 1.2) : ease((t - .4 - k * 2.2) / 1);
        if (v <= 0) return; var fly = Math.sin(v * Math.PI); bean(mix(bx, px, v), mix(hy - 14, py, v) - fly * H * .1, b[2] + v * 6, mode === 1 || pk, mode === 2 ? .6 : fly * 1.6);
      });
      if (mode === 2) {
        x.on(); var N = 44, Q = []; for (var i = 0; i <= N * u; i++) { var z = 1 - i / N, m = 1 - z; Q.push(z * z * z * tx + 3 * z * z * m * W * .66 + 3 * z * m * m * W * .4 + m * m * m * bx, z * z * z * (by - 34) + 3 * z * z * m * H * .02 + 3 * z * m * m * H * .0 + m * m * m * (hy - 6)); }
        if (Q.length > 3) { x.neon(Q, P2.go, 2, .8 * al); for (i = 0; i < 9; i++) { var o = Math.floor(((i / 9 + 1 - (a.t * .22) % 1) % 1) * (Q.length / 2 - 1)) * 2; x.spark(Q[o], Q[o + 1], 12, P2.re, al); x.spark(Q[o], Q[o + 1], 5, '#ffffff', al); } var e = Q.length - 2; x.spark(Q[e], Q[e + 1], 26, P2.go, al); }
        x.off();
      }
      if (done < .5 && t > .8) { var qx = mode === 0 ? tx : mode === 1 ? bx : W * .5, qy = mode === 0 ? by - 50 : mode === 1 ? H * .44 : H * .36; x.on(); x.spark(qx, qy, 34, P2.vi, .8 * al); x.off(); g.globalAlpha = al; d.txt('?', qx, qy, { a: 'center', s: 27, b: 1, c: '#ffffff' }); g.globalAlpha = 1; }
      g.globalAlpha = al; d.txt(NM[mode], 16, 21, { c: '#ffffff', b: 1, s: 17 }); g.globalAlpha = 1;
      var cw = (W - 44) / 3, cy = H - 56;
      for (var k = 0; k < 3; k++) { var X = 14 + k * (cw + 8), got = k === GET[mode], on = !got || done > .1, c = got ? P2.go : P2.vi; if (got && done > 0) { x.on(); x.spark(X + cw / 2, cy + 23, cw * .62, P2.go, .4 * done * al); x.off(); } d.box(X, cy, cw, 46, 8, got ? rgba(P2.or, .12 + .4 * done * al) : 'rgba(130,104,220,.28)', rgba(c, got ? .95 : .55), got ? 1.8 : 1, got && done < .5 ? [3, 3] : null); d.txt(KD[k], X + cw / 2, cy + 14, { a: 'center', s: 12, c: P2.la }); g.globalAlpha = got ? al : 1; d.txt(on ? SAY[k] : '?', X + cw / 2, cy + 31, { a: 'center', c: '#ffffff', b: got, s: W < 420 ? (a.lang === 'en' ? 10 : 11.5) : a.lang === 'en' && W < 520 ? 11 : 13 }); g.globalAlpha = 1; }
    } };
  };

  // 02_2 동전의 기울기와 정보량
  S.entropy = function(a){
    var x = lux(a), R = rng(11), T = [], acc = 0, p = .5;
    function H2(p){ return p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)); }
    return { warm: 27.2, step: function(dt){
      p = .5 + .475 * Math.sin(a.t * .28) * (1 - .12 * Math.cos(a.t * .56)); p = clamp(p, .025, .975); acc += dt * 7;
      while (acc > 1) { acc--; var hd = R() < p; T.push({ h: hd, s: -Math.log2(hd ? p : 1 - p), p: p, y: H2(p), o: (R() - .5) * .16, t: 0 }); } T.forEach(function(q){ q.t += dt; }); T = T.filter(function(q){ return q.t < 3; });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, x0 = 26, x1 = W - 26, y0 = H - 40, y1 = 56, q = [], i, X = function(v){ return x0 + (x1 - x0) * v; }, Y = function(v){ return y0 - (y0 - y1) * v; }, h = H2(p), cx = X(p), cy = Y(h);
      x.sky(P2.vi, W / 2, H * .8, W * .55, '#120b28');
      for (i = 0; i <= 90; i++) q.push(X(i / 90), Y(H2(i / 90)));
      x.on(); for (var k = 9; k > 0; k--) { var z = []; for (i = 0; i <= 90; i++) z.push(X(i / 90), Y(H2(i / 90) * k / 10 * (1 + .025 * Math.sin(a.t * 2 + i * .13 + k)))); d.line(z, rgba([P2.vi, P2.re, P2.or][k % 3], .1 + .03 * k), 1.2); }
      g.beginPath(); for (i = 0; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); var gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(122,86,255,.05)'); gr.addColorStop(.5, 'rgba(255,122,80,.3)'); gr.addColorStop(1, 'rgba(122,86,255,.05)'); g.fillStyle = gr; g.fill();
      x.neon(q, P2.or, 2.2, .95); d.line([x0, y0, x1, y0], rgba(P2.la, .5), 1.2);
      T.forEach(function(o){
        var c = o.h ? P2.go : P2.vi, X0 = X(o.p), Y0 = Y(o.y), lx = clamp(X0 + o.o * W, x0, x1), f = clamp(o.t / .9, 0, 1), px = mix(X0, lx, f), py = mix(Y0, y0, f * f), b = 1 - (o.t - .9) / 2.1, sz = Math.min(5.4, o.s);
        if (f < 1) { d.line([px, py - 12 * f, px, py], rgba(c, .7), 1.6); x.spark(px, py, 8, c, 1); }
        else { x.spark(lx, y0, 5 + sz * 17 * Math.sqrt(b), c, b); d.ring(lx, y0, (1 - b) * sz * 22 + 1, rgba(c, b * Math.min(1, sz * .8)), 1.4); if (sz > 1.8) for (var m = 0; m < 9; m++) { var th = Math.PI + m * .3927, l = (1 - b) * sz * 20; x.spark(lx + Math.cos(th) * l, y0 + Math.sin(th) * l, 6, P2.la, b); } }
      });
      x.spark(cx, cy, 34 + 60 * h, P2.or, .35 + .5 * h); x.off();
      var sp = Math.cos(a.t * 5), rx = Math.max(2, Math.abs(sp) * 17), hd = sp > 0; g.beginPath(); g.ellipse(cx + 2.5 * (hd ? 1 : -1), cy, rx, 17, 0, 0, 6.2832); g.fillStyle = '#9a5a1e'; g.fill(); g.beginPath(); g.ellipse(cx, cy, rx, 17, 0, 0, 6.2832); g.fillStyle = hd ? P2.go : '#a58cff'; g.fill(); g.strokeStyle = '#fff3d6'; g.lineWidth = 1.6; g.stroke();
      if (rx > 5) { g.save(); g.translate(cx, cy); g.scale(rx / 17, 1); if (hd) { g.beginPath(); for (i = 0; i < 10; i++) { var th = i * .6283 - 1.5708, l = i % 2 ? 4 : 9; g.lineTo(Math.cos(th) * l, Math.sin(th) * l); } g.closePath(); g.fillStyle = '#a4551a'; g.fill(); } else d.ring(0, 0, 8, '#4a35a0', 2.6); g.restore(); }
      d.txt(a.L('들어서 얻는 것 ', 'Gained by hearing it: ') + h.toFixed(2) + a.L('비트', ' bits'), 16, 20, { c: '#ffffff', b: 1, s: 15 });
      d.txt(a.L('늘 뒷면', 'Always tails'), x0 - 8, H - 16, { s: 12, c: '#b9a6ff' }); d.txt(a.L('반반', 'Even'), W / 2, H - 16, { a: 'center', s: 12, c: P2.la }); d.txt(a.L('늘 앞면', 'Always heads'), x1 + 8, H - 16, { a: 'right', s: 12, c: P2.go });
    } };
  };

  // 02_3 선별이 약하면 창고가 썩는다
  S.store = function(a){
    var x = lux(a), COL = 14, ROW = 6, N = COL * ROW, SI = [.06, .92], R = rng(3), K, acc, T;
    function reset(){ var s0 = []; for (var i = 0; i < N; i++) s0.push(R() < .13 ? 2 : 1); K = [0, 1].map(function(){ return { st: s0.slice(), fly: [], sp: 0 }; }); acc = 0; T = 0; }
    function frac(s){ var b = 0, n = 0; s.forEach(function(v){ if (v) n++; if (v === 2) b++; }); return n ? b / n : 0; }
    reset();
    function tick(o, k){ var bad = 0, any = 0; for (var j = 0; j < 3; j++) { var i = Math.floor(R() * N), v = o.st[i]; if (!v) continue; if (v === 2 && R() < SI[k]) { o.st[i] = 0; o.fly.push([i, 2, -j * .1, 1, R()]); continue; } any = 1; if (v === 2) bad = 1; o.fly.push([i, v, -j * .1, 0, R()]); } if (any) for (var m = 0; m < 2; m++) { var e = o.st.indexOf(0); if (e < 0 || R() < .4) e = Math.floor(R() * N); o.fly.push([e, bad ? 2 : 1, -1, 2, R()]); } }
    return { h: 270, warm: 15, step: function(dt){
      T += dt; if (T > 25) reset(); acc += dt * 11; while (acc > 1) { acc--; tick(K[0], 0); tick(K[1], 1); }
      K.forEach(function(o){ o.fly.forEach(function(f){ f[2] += dt * .85; if (f[2] >= 1 && f[3] === 2) o.st[f[0]] = f[1]; }); o.fly = o.fly.filter(function(f){ return f[2] < 1; }); });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, cw = (W - 48) / 2, CL = [null, P2.go, P2.re], fade = Math.min(clamp(T / .6, 0, 1), clamp((25 - T) / .6, 0, 1));
      x.sky(P2.vi, W / 2, H * .3, W * .5, '#120b24');
      K.forEach(function(o, k){
        var x0 = 16 + k * (cw + 16), sy = H * .66, sh = H - 14 - sy, cwd = cw / COL, ch = sh / ROW, fx = x0 + cw * .24, cx = x0 + cw * .58, cy = H * .33, bf = frac(o.st), i;
        function cell(i){ return [x0 + (i % COL + .5) * cwd, sy + (Math.floor(i / COL) + .5) * ch]; }
        function B(p, q, r, s, u){ var z = 1 - u; return z * z * z * p + 3 * z * z * u * q + 3 * z * u * u * r + u * u * u * s; }
        x.on(); x.spark(x0 + cw / 2, sy + sh / 2, cw * .7, bf > .5 ? P2.re : P2.go, .3);
        x.off(); d.box(x0 - 4, sy - 4, cw + 8, sh + 8, 7, 'rgba(20,10,34,.6)', rgba(bf > .5 ? P2.re : P2.go, .6), 1.4);
        o.st.forEach(function(v, i){ if (!v) return; var q = cell(i), w = .8 + .2 * Math.sin(a.t * 2.4 + i * 1.7); d.box(q[0] - cwd * .41, q[1] - ch * .4, cwd * .82, ch * .8, 2.5, rgba(CL[v], fade * w * (v === 2 ? .95 : .85))); });
        x.on(); var gy0 = cy - H * .13, gy1 = cy + H * .13; for (i = 0; i <= 10; i++) { var y = mix(gy0, gy1, i / 10); if (k) x.neon([fx, y, fx, y + H * .012], P2.la, 2.6, .95); else if (i % 3 === 0) x.neon([fx, y, fx, y + H * .012], P2.la, 2.2, .6); }
        o.fly.forEach(function(f){
          var u = f[2]; if (u < 0) return; var q = cell(f[0]), c = CL[f[1]], gy = cy + (f[4] - .5) * H * .2, px, py;
          if (f[3] === 2) { px = B(cx, x0 + cw * .95, x0 + cw * 1.02, q[0], u); py = B(cy, cy - H * .1, H * .5, q[1], u); }
          else { var m = f[3] === 1 ? Math.min(u, .55) / .55 : u / .55; if (u < .55 || f[3] === 1) { px = B(q[0], q[0], x0 - cw * .06, fx, m); py = B(q[1], H * .55, gy + H * .06, gy, m); } else { m = (u - .55) / .45; px = mix(fx, cx, m); py = mix(gy, cy, m * m); } if (f[3] === 1 && u > .55) { m = (u - .55) / .45; x.spark(fx - 26 * m, gy + 60 * m * m, 8, P2.re, 1 - m); d.ring(fx, gy, 18 * m, rgba(P2.la, 1 - m), 1.6); return; } }
          x.spark(px, py, 9, c, fade); x.spark(px, py, 3.4, '#ffffff', .9 * fade);
        });
        var cc = bf > .5 ? P2.re : P2.go; x.spark(cx, cy, H * .16, cc, .9); x.spark(cx, cy, 15, '#ffffff', 1); for (i = 0; i < 12; i++) { var th = i * .5236 + a.t * 1.4, l = H * (.075 + .02 * Math.sin(a.t * 5 + i * 2)); d.line([cx + Math.cos(th) * 11, cy + Math.sin(th) * 11, cx + Math.cos(th + .35) * l, cy + Math.sin(th + .35) * l], rgba(cc, .85), 1.8); } x.off();
        d.txt(k ? a.L('선별지력 높음', 'High SI') : a.L('선별지력 낮음', 'Low SI'), x0 - 2, 18, { c: '#ffffff', b: 1, s: 14.5 });
        d.txt(a.L('체 SI', 'Sieve SI'), fx, gy0 - 9, { a: 'center', s: 11, c: P2.la }); d.txt(a.L('부림 PI', 'Use PI'), cx + H * .09, cy - H * .12, { s: 11, c: P2.la });
        d.txt(a.L('창고 HI', 'Store HI'), x0 - 2, sy - 15, { s: 11.5, c: P2.la }); d.txt(a.L('못 쓸 재료 ', 'Unusable ') + Math.round(bf * 100) + '%', x0 + cw + 2, sy - 15, { a: 'right', b: 1, s: 12, c: '#ff8a7e' });
      });
    } };
  };

  // 03_1 세 가지 끌개
  S.attractor = function(a){
    var x = lux(a), h = .008, ST = starry(80, 9), G, age = [0, 0, 0], END = [11, 14, 27];
    var F = [function(p){ return [-.32 * p[0] - 1.5 * p[1], 1.5 * p[0] - .32 * p[1], 0]; }, function(p){ return [p[1], 1.1 * (1 - p[0] * p[0]) * p[1] - p[0], 0]; }, function(p){ return [10 * (p[1] - p[0]), p[0] * (28 - p[2]) - p[1], p[0] * p[1] - 8 / 3 * p[2]]; }];
    function init(m){ age[m] = 0; if (m === 2) return [[[-6, -7, 22]], [[-6.004, -7, 22]]]; var L = []; for (var i = 0; i < 6; i++) { var q = i * 1.047 + .2, r = m && i % 2 ? .3 : 3.2; L.push([[Math.cos(q) * r, Math.sin(q) * r, 0]]); } return L; }
    G = [init(0), init(1), init(2)];
    function rk(f, p){ function s(k, w){ return [p[0] + w * k[0], p[1] + w * k[1], p[2] + w * k[2]]; } var a1 = f(p), a2 = f(s(a1, h / 2)), a3 = f(s(a2, h / 2)), a4 = f(s(a3, h)); return [0, 1, 2].map(function(i){ return p[i] + h / 6 * (a1[i] + 2 * a2[i] + 2 * a3[i] + a4[i]); }); }
    return { warm: 21, step: function(dt){
      [0, 1, 2].forEach(function(m){ age[m] += dt; if (age[m] > END[m]) G[m] = init(m); var n = Math.max(1, Math.round(dt * (m === 2 ? 1 : 1.1) / h)); G[m].forEach(function(T){ for (var i = 0; i < n; i++) T.push(rk(F[m], T[T.length - 1])); var mx = m === 2 ? 1500 : 330; if (T.length > mx) T.splice(0, T.length - mx); }); });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, yw = .5 + .35 * Math.sin(a.t * .22), cy = Math.cos(yw), sy = Math.sin(yw), sw = W * .3, C3 = [[sw * .52, H * .28, H * .058], [sw * .52, H * .76, H * .058], [W * .655, 0, 0]];
      x.sky(P3.te, W * .66, H * .5, W * .45, '#04100f'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H, 2.2 * s[3], P3.mi, .25 + .25 * Math.sin(a.t * 1.4 + s[2])); });
      function P(m, p){ var c = C3[m]; return m < 2 ? [c[0] + p[0] * c[2], c[1] - p[1] * c[2]] : [c[0] + (p[0] * cy + p[1] * sy) * Math.min(H * .0215, W * .0165), H * .97 - p[2] * H * .0193]; }
      G.forEach(function(L, m){ var fade = Math.min(1, (END[m] - age[m]) / .8, age[m] / .4); L.forEach(function(T, j){
        var n = T.length, B = m === 2 ? 22 : 8, c = m === 2 ? (j ? P3.re : P3.te) : m ? (j % 2 ? P3.go : P3.fi) : (j % 2 ? P3.te : P3.mi), st = m === 2 ? 1 : 3;
        for (var b = 0; b < B; b++) { var i0 = Math.floor(n * b / B), i1 = Math.min(n - 1, Math.floor(n * (b + 1) / B)), q = [], u = (b + 1) / B; for (var i = i0; i <= i1; i += st) { var s = P(m, T[i]); q.push(s[0], s[1]); } var s1 = P(m, T[i1]); q.push(s1[0], s1[1]); if (u > .85) x.neon(q, c, 1.8, fade * u); else d.line(q, rgba(c, fade * (.08 + .7 * u * u)), 1.3); }
        var e = P(m, T[n - 1]); x.spark(e[0], e[1], m === 2 ? 22 : 11, c, fade); x.spark(e[0], e[1], m === 2 ? 8 : 4, '#ffffff', fade);
      }); });
      var pu = 1 + .2 * Math.sin(a.t * 3); x.spark(C3[0][0], C3[0][1], 24 * pu, P3.go, .9); x.off();
      d.line([sw + 6, 18, sw + 6, H - 18], rgba(P3.te, .25), 1); d.line([14, H * .5, sw - 6, H * .5], rgba(P3.te, .25), 1);
      d.txt(a.L('한 점', 'Point'), 14, 18, { c: '#ffffff', b: 1, s: 13 }); d.txt(a.L('고리', 'Loop'), 14, H * .5 + 16, { c: '#ffffff', b: 1, s: 13 }); d.txt(a.L('이상한 끌개', 'Strange attractor'), sw + 20, 18, { c: '#ffffff', b: 1, s: 13 });
    } };
  };

  // 03_1 데운 접시의 벌집 대류
  S.benard = function(a){
    var x = lux(a), A = .05, r = .5, P = [], R = rng(9), cv = document.createElement('canvas'), GW = 200, GH = 84, cg = cv.getContext('2d'), im, K = 6.2832 * 6 / GW, RP = [];
    cv.width = GW; cv.height = GH; im = cg.createImageData(GW, GH);
    var ST = [[0, 4, 22, 28], [.3, 12, 74, 78], [.5, 96, 34, 32], [.68, 232, 66, 34], [.85, 255, 158, 56], [1, 255, 238, 176]];
    for (var i = 0; i < 256; i++) { var v = i / 255, k = 0; while (k < 4 && v > ST[k + 1][0]) k++; var f = (v - ST[k][0]) / (ST[k + 1][0] - ST[k][0]); RP.push([1, 2, 3].map(function(j){ return Math.round(mix(ST[k][j], ST[k + 1][j], f)); })); }
    for (i = 0; i < 260; i++) P.push([R(), R()]);
    return { warm: 11, step: function(dt){
      r = 1.35 - 1.1 * Math.cos(a.t * .36); for (var k = 0; k < 4; k++) A += dt / 4 * 1.9 * ((r - 1) * A - A * A * A); A = Math.max(A, .03);
      P.forEach(function(p){ var kx = 6.2832 * 3 * p[0], u = -A * .115 * Math.sin(kx) * Math.cos(Math.PI * p[1]), w = A * .75 * Math.cos(kx) * Math.sin(Math.PI * p[1]); p[0] += (u + (R() - .5) * .02) * dt; p[1] += (w + (R() - .5) * .12) * dt; if (p[0] < 0) p[0] += 1; if (p[0] > 1) p[0] -= 1; p[1] = clamp(p[1], .03, .97); });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, s = clamp(A / 1.1, 0, 1), ht = clamp((r - .25) / 2.2, 0, 1), D = im.data, i = 0, yt = H * .13, ym = H * .6, yb = H * .85, bw = W * .93, X0 = (W - bw) / 2;
      x.sky(P3.fi, W / 2, H, W * .55, '#050d10');
      for (var y = 0; y < GH; y++) for (var q = 0; q < GW; q++) { var X = q * K, Y = (GH - 1 - y) * K * 1.25, v = (Math.cos(X) + 2 * Math.cos(X / 2) * Math.cos(Y * .866)) / 3, sh = v > 0 ? Math.pow(v, .75) : v * .9, c = RP[clamp(Math.round(255 * (.27 + .1 * ht + s * sh * .62 + .02 * Math.sin(a.t * 3 + X + Y))), 0, 255)]; D[i++] = c[0]; D[i++] = c[1]; D[i++] = c[2]; D[i++] = 255; }
      cg.putImageData(im, 0, 0); var n = Math.round((ym - yt) / 1.5), M = 1 / .66; g.imageSmoothingEnabled = true;
      for (i = 0; i < n; i++) { var u = i / n, w = mix(.66, 1, u), dv = (M - 1 / w) / (M - 1), wd = bw * w; g.drawImage(cv, 0, Math.min(GH - 1.5, dv * (GH - 1)), GW, 1, (W - wd) / 2, yt + i * 1.5, wd, 2.2); }
      x.on(); for (i = 0; i < 4; i++) { x.spark(X0 + i / 3 * bw, ym, H * .2, P3.fi, .55 * s); } x.off();
      var gr = g.createLinearGradient(0, ym, 0, yb); gr.addColorStop(0, '#0a3438'); gr.addColorStop(1, 'rgba(' + Math.round(mix(20, 190, ht)) + ',' + Math.round(mix(40, 56, ht)) + ',30,1)'); g.fillStyle = gr; g.fillRect(X0, ym, bw, yb - ym);
      x.on(); P.forEach(function(p){ var up = Math.cos(6.2832 * 3 * p[0]) * s, T = clamp(1 - p[1] + up * .5, 0, 1), c = T > .62 ? P3.go : T > .36 ? P3.fi : P3.te; x.spark(X0 + p[0] * bw, yb - p[1] * (yb - ym), 7, c, .9); }); x.neon([X0, ym, X0 + bw, ym], P3.go, 1.2, .35 + .4 * s);
      for (i = 0; i < 34; i++) { var fx = X0 + (i + .5) / 34 * bw, fh = (.35 + .65 * Math.abs(Math.sin(a.t * 5 + i * 2.1) * Math.sin(a.t * 3.1 + i))) * H * .2 * ht; for (var k = 0; k < 3; k++) x.spark(fx + Math.sin(a.t * 6 + i + k) * 2, H - 3 - fh * k * .42, (13 - k * 3.4) * (.5 + ht * .7), k ? P3.fi : P3.re, .8 * ht); } x.off();
      d.txt(r > 1 && s > .3 ? a.L('문턱을 넘자 칸이 갈린다', 'Past the threshold, cells form') : a.L('바닥을 데운다', 'Heating from below'), 16, 18, { c: '#ffffff', b: 1, s: 14 });
    } };
  };

  // 03_1 물속에서 저절로 닫히는 이중막
  S.vesicle = function(a){
    var x = lux(a), R = rng(4), L = [], I = [], t = 0, No = 58, Ni = 40, BB = starry(46, 6), i;
    for (i = 0; i < No + Ni; i++) { var o = i < No, q = (o ? i / No : (i - No) / Ni) * 6.2832; L.push({ o: o, q: q, x: (R() - .5) * 3.6, y: (R() - .5) * 1.9, a: R() * 6.28, d: .8 + 3.6 * Math.abs(Math.sin(q * 1.5 + .4)) + R(), w: .1 + R() * 1.1 }); }
    for (i = 0; i < 38; i++) I.push([R() * 6.28, Math.sqrt(R()) * .47, .3 + R() * .8, R()]);
    function rad(q){ return .74 + .025 * Math.sin(3 * q + a.t * 1.3) + .018 * Math.sin(2 * q - a.t * .9); }
    return { warm: 10, step: function(dt){
      t += dt; if (t > 16) { t = 0; }
      L.forEach(function(l){
        if (t > 13.4) { var b = Math.max(0, 1 - (t - 13.4) / 2.2), sp = l.w * 1.3 * b; l.x = clamp(l.x + Math.cos(l.q) * sp * dt * 1.25, -2, 2); l.y = clamp(l.y + Math.sin(l.q) * sp * dt * .55 + (R() - .5) * .5 * dt, -1.05, 1.05); l.a += (R() - .5) * 9 * dt; return; }
        var u = ease((t - l.d) / 2), r0 = rad(l.q) + (l.o ? .062 : -.062), tx = Math.cos(l.q) * r0, ty = Math.sin(l.q) * r0, ta = l.o ? l.q : l.q + Math.PI, s = 1 - Math.exp(-dt * 5 * u), da = Math.atan2(Math.sin(ta - l.a), Math.cos(ta - l.a)); l.x += (tx - l.x) * s + (R() - .5) * .9 * dt * (1 - u * .85); l.y += (ty - l.y) * s + (R() - .5) * .9 * dt * (1 - u * .85); l.a += da * s + (R() - .5) * 5 * dt * (1 - u * .9);
      });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, s = H * .44, X = W / 2, Y = H / 2, shut = ease((t - 6) / 1.4) * (1 - ease((t - 13.2) / .7)), bst = t > 13.2 ? 1 - ease((t - 13.2) / 1.6) : 0, fl = t > 6.6 ? Math.exp(-(t - 6.6) * 1.6) : 0;
      x.sky(P3.te, W * .5, -H * .1, W * .7, '#031214'); x.on();
      for (var i = 0; i < 5; i++) { var bx = W * (i * .24 + .03 * Math.sin(a.t * .4 + i)), k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, rgba(P3.te, .13)); k.addColorStop(1, rgba(P3.te, 0)); g.fillStyle = k; g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx + W * .07, 0); g.lineTo(bx + W * .02, H); g.lineTo(bx - W * .12, H); g.fill(); }
      BB.forEach(function(b){ var y = 1 - (b[1] + a.t * .04 * b[3]) % 1, px = b[0] * W + Math.sin(a.t + b[2]) * 6; if (Math.hypot(px - X, y * H - Y) < s * .92 && shut > .1) return; d.ring(px, y * H, 2 + b[3] * 1.8, rgba(P3.mi, .35), 1); x.spark(px, y * H, 5, P3.te, .4); });
      if (shut > 0) { x.spark(X, Y, s * 1.15, P3.fi, .55 * shut); x.spark(X, Y, s * .6, P3.go, .4 * shut * (1 + .2 * Math.sin(a.t * 2.4))); I.forEach(function(p){ var q = p[0] + a.t * p[2] * .5, r = p[1] * (.85 + .15 * Math.sin(a.t * p[2] * 2 + p[0])); x.spark(X + Math.cos(q) * r * s, Y + Math.sin(q) * r * s, 6 + 5 * p[3], p[3] > .5 ? P3.go : P3.re, shut); }); }
      if (fl > .02) d.ring(X, Y, s * (.8 + (1 - fl) * .6), rgba(P3.go, fl), 3); if (bst > 0) x.spark(X, Y, s * (1.4 - bst * .4), P3.mi, bst * .5);
      L.forEach(function(l, j){ var px = X + l.x * s, py = Y + l.y * s, c = Math.cos(l.a), n = Math.sin(l.a), hx = px + c * s * .05, hy = py + n * s * .05, wx = -n * 2.2, wy = c * 2.2, w = Math.sin(a.t * 5 + j) * 1.5; d.line([hx + wx, hy + wy, px + wx * 1.3 - c * s * .05, py + wy * 1.3 - n * s * .05 + w], rgba(P3.go, .6), 1.3); d.line([hx - wx, hy - wy, px - wx * 1.3 - c * s * .05, py - wy * 1.3 - n * s * .05 - w], rgba(P3.go, .6), 1.3); x.spark(hx, hy, 11, P3.te, .9); x.spark(hx, hy, 4.6, P3.mi, 1); });
      x.off(); if (shut > 0) d.glow(X, Y, 30, '#2a1206', .9 * shut); g.globalAlpha = shut; d.txt(a.L('안', 'In'), X, Y, { a: 'center', c: '#ffffff', s: 17, b: 1 }); d.txt(a.L('밖', 'Out'), X + Math.min(s * 1.4, W * .43), Y, { a: 'center', c: '#ffffff', s: 17, b: 1 }); g.globalAlpha = 1;
      d.box(6, H - 46, a.lang === 'en' ? 126 : 132, 42, 6, 'rgba(3,18,20,.72)'); x.on(); x.spark(18, H - 34, 9, P3.te, 1); x.off(); d.txt(a.L('물과 어울리는 머리', 'Water-loving head'), 29, H - 34, { s: 11.5 }); d.line([13, H - 15, 23, H - 15], P3.go, 1.6); d.txt(a.L('물을 꺼리는 꼬리', 'Water-shy tail'), 29, H - 15, { s: 11.5 });
    } };
  };

  // 03_1 맨땅과 숲이 햇빛을 흩뜨리는 길
  S.forest = function(a){
    var x = lux(a), R = rng(52), TR = [], ST = starry(60, 17), i;
    function grow(cx, h, dep){
      var T = { s: [], tip: [], root: [] };
      function go(px, py, an, len, k, max, path, dn){
        var ex = px + Math.cos(an) * len * .82, ey = py + Math.sin(an) * len, p = path.concat([[ex, ey]]); T.s.push([px, py, ex, ey, (max - k + 1) / max, dn]);
        if (k >= max) { (dn ? T.root : T.tip).push(p); return; }
        var n = k > 1 && R() < .3 ? 3 : 2; for (var j = 0; j < n; j++) { var sp = dn ? .62 : .5, na = an + (n === 3 ? j - 1 : j * 2 - 1) * sp * (.7 + R() * .6), up = dn ? 1.57 : -1.57; na += (up - na) * (dn ? .1 : .08); go(ex, ey, na, len * (dn ? .74 : .78) * (.85 + R() * .3), k + 1, max, p, dn); }
      }
      go(cx, 0, -1.57 + (R() - .5) * .1, h * .3, 1, dep, [[cx, 0]], 0); [-1, 0, 1].forEach(function(o){ go(cx, 0, 1.57 + o * .75, h * .12, 1, 4, [[cx, 0]], 1); }); return T;
    }
    TR = [grow(.46, .33, 6), grow(.87, .35, 6), grow(.67, .43, 6)];
    return { warm: 9, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t, gy = H * .72, sx = W * .25, sy = H * .16, xb = W * .33, WA = '#62c4ff', k, m;
      function pt(p){ var sw = p[1] < 0 ? Math.sin(t * 1.1 + p[0] * 9) * p[1] * p[1] * 14 : 0; return [p[0] * W + sw, gy + p[1] * H]; }
      function along(L, u){ var f = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), p = pt(L[i]), q = pt(L[i + 1]); return [mix(p[0], q[0], f - i), mix(p[1], q[1], f - i)]; }
      x.leaf = function(px, py, r){ x.spark(px, py, r * 1.25, '#0f5a3c', .9); }; x.sky(P3.fi, sx, sy, W * .62, '#041214'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H * .6, 2 * s[3], P3.mi, .2 + .2 * Math.sin(t * 1.4 + s[2])); }); x.off();
      var q = g.createLinearGradient(0, gy, 0, H); q.addColorStop(0, '#3a2016'); q.addColorStop(1, '#120d0f'); g.fillStyle = q; g.fillRect(0, gy, W, H - gy); q = g.createLinearGradient(xb - W * .05, 0, xb + W * .08, 0); q.addColorStop(0, 'rgba(8,40,38,0)'); q.addColorStop(1, 'rgba(8,40,38,.9)'); g.fillStyle = q; g.fillRect(xb - W * .05, gy, W, H - gy);
      for (k = 0; k < 7; k++) { var cx = W * (.03 + k * .042); d.line([cx, gy, cx + 5, gy + 9, cx - 2, gy + 17 + (k % 3) * 5], 'rgba(10,5,4,.75)', 1.5); }
      x.on(); for (k = 0; k < 3; k++) { var L = []; for (m = 0; m <= 40; m++) L.push(W * m / 40, H - 7 - k * 4 + Math.sin(m * .5 + t * (1 + k * .3) + k) * 2.4); d.line(L, rgba(WA, .5 - k * .13), 2); }
      var pu = 1 + .05 * Math.sin(t * 2.4); x.spark(sx, sy, H * .42 * pu, P3.fi, .65); x.spark(sx, sy, H * .2 * pu, P3.go, 1); x.spark(sx, sy, H * .1, '#ffffff', 1);
      for (k = 0; k < 15; k++) { var bx = W * (.02 + k * .0205), B = [], hh = H * (.2 + .08 * Math.sin(k * 2.3)); for (m = 0; m <= 14; m++) B.push(bx + Math.sin(m * .75 - t * 4 + k) * 3.6, gy - 2 - hh * m / 14); for (m = 0; m < 14; m += 2) d.line(B.slice(m * 2, m * 2 + 6), rgba(m < 6 ? P3.re : P3.fi, .75 * (1 - m / 14)), 2.2); }
      x.spark(W * .16, gy, W * .2, P3.re, .45); x.off();
      TR.forEach(function(T){ T.s.forEach(function(s){ var p = pt([s[0], s[1]]), e = pt([s[2], s[3]]); if (!s[5] && s[4] < .55) x.leaf(e[0], e[1], H * .04); d.line([p[0], p[1], e[0], e[1]], s[5] ? '#7a5138' : '#6b4630', (s[5] ? 3.4 : 8) * s[4] * s[4] * H / 300 + .9); }); });
      x.on(); TR.forEach(function(T, j){
        T.tip.forEach(function(L, i){ var p = pt(L[L.length - 1]), w = .6 + .4 * Math.sin(t * 2.2 + i * 2.4 + j); x.spark(p[0], p[1], H * (.034 + .012 * w), i % 5 === 0 ? P3.go : i % 3 ? '#27b36f' : P3.te, .5 + .3 * w); });
        var N = j === 2 ? 34 : 18; for (k = 0; k < N; k++) { var u = (t * .17 + k * .618) % 1, rt = T.root[(k * 5) % T.root.length], tp = T.tip[(k * 7) % T.tip.length], o = u < .3 ? along(rt, 1 - u / .3) : along(tp, (u - .3) / .7); x.spark(o[0], o[1], 7.5, WA, 1); x.spark(o[0], o[1], 3, '#ffffff', 1); }
        N = j === 2 ? 46 : 26; for (k = 0; k < N; k++) { var u = (t * .13 + k * .618) % 1, L = T.tip[(k * 11) % T.tip.length], p = pt(L[L.length - 1]), al = Math.sin(u * 3.1416); x.spark(p[0] + Math.sin(u * 5 + k) * W * .018 + u * W * .02, p[1] - u * H * .42, H * (.018 + .05 * u), k % 3 ? '#a9e4ff' : WA, .6 * al); if (k % 2) { var V = []; for (m = 0; m < 7; m++) V.push(p[0] + Math.sin((u + m * .03) * 9 + k) * W * .008 + u * W * .02, p[1] - (u + m * .03) * H * .42); d.line(V, rgba(WA, .55 * al), 1.4); } }
      });
      for (k = 0; k < 54; k++) { var u = (t * .42 + k * .618) % 1, tx, ty, b = k % 3 === 0; if (b) { tx = W * (.02 + .3 * ((k * .377) % 1)); ty = gy; } else { var T = TR[k % 3 === 1 ? 2 : k % 2], L = T.tip[(k * 13) % T.tip.length], p = pt(L[L.length - 1]); tx = p[0]; ty = p[1]; } var f = Math.min(1, u / .8), px = mix(sx, tx, f), py = mix(sy, ty, f), dx = tx - sx, dy = ty - sy, l = Math.hypot(dx, dy) || 1; if (u < .8) { d.line([px - dx / l * 13, py - dy / l * 13, px, py], rgba(P3.go, .8), 1.6); x.spark(px, py, 6, P3.go, 1); } else { var z = (u - .8) / .2; x.spark(tx, ty, 9 + 14 * z, b ? P3.re : P3.go, 1 - z); } }
      x.off(); d.txt(a.L('맨땅', 'Bare ground'), 16, H - 30, { c: '#ffffff', b: 1, s: 14.5 }); d.txt(a.L('숲', 'Forest'), W - 16, H - 30, { a: 'right', c: '#ffffff', b: 1, s: 14.5 });
    } };
  };

  // 03_2 이름표가 붙은 채일 때와 떼어 볼 때
  S.tag = function(a){
    var x = lux(a), R = rng(8), B = [], ST = starry(90, 14), FF = starry(22, 31), i, W3 = a.L('위험|바람?|먹이?', 'Danger|Wind?|Food?').split('|'), CO = [P3.re, P3.te, P3.go];
    for (i = 0; i < 120; i++) B.push([(R() - .5) * 2, .45 + R() * .55, R() * 6.28, R() * .5 - .25]); B.sort(function(p, q){ return q[1] - p[1]; });
    return { warm: 11.8, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, T = a.t % 16.5, man = T > 6.5, t = man ? T - 6.5 : T, len = man ? 10 : 6.5, al = Math.min(ease(t / .5), ease((len - t) / .5)), by = H - 26, bx = W * .69, z = H / 250, shake = ease((t - .5) / .4) * (1 - ease((t - len + 1.6) / 1)), k;
      x.sky(P3.te, W * .16, H * .22, W * .6, '#04100f'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H * .7, 2.3 * s[3], P3.mi, .35 + .3 * Math.sin(a.t * 1.5 + s[2])); }); x.spark(W * .1, H * .3, 58 * z, P3.mi, .5); x.off(); d.dot(W * .1, H * .3, 13 * z, '#e6fff6');
      function hill(c, h, f, p){ g.beginPath(); g.moveTo(0, H); for (var j = 0; j <= 40; j++) g.lineTo(W * j / 40, by - h * (1 + .6 * Math.sin(j * f + p) + .25 * Math.sin(j * f * 2.3 + p))); g.lineTo(W, H); g.fillStyle = c; g.fill(); }
      hill('#0a2c2d', H * .16, .17, 1); hill('#082021', H * .08, .23, 3); g.fillStyle = '#06181a'; g.fillRect(0, by, W, H);
      x.on(); x.spark(bx, by - H * .16, H * .5, man && t > 2 ? P3.te : P3.re, .4 * shake * al + .12); x.off();
      B.forEach(function(b){ var px = bx + b[0] * W * .17, h = b[1] * H * .47 * (1 - Math.abs(b[0]) * .4), s = Math.sin(a.t * 9 + b[2] + b[0] * 3) * 10 * shake + Math.sin(a.t * 1.3 + b[2]) * 3 + b[3] * 44; g.beginPath(); g.moveTo(px - 2, by + 3); g.quadraticCurveTo(px + s * .2, by - h * .6, px + s, by - h); g.quadraticCurveTo(px + s * .2 + 3, by - h * .55, px + 3, by + 3); g.fillStyle = b[1] > .82 ? '#125a52' : b[1] > .64 ? '#1e8a77' : '#3cc3a0'; g.fill(); });
      x.on(); FF.forEach(function(f){ x.spark((f[0] + .03 * Math.sin(a.t * .7 + f[2])) * W, by - f[1] * H * .5 + 8 * Math.sin(a.t + f[2]), 6, P3.go, .5 + .5 * Math.sin(a.t * 2.2 * f[3] + f[2])); }); x.off();
      g.save(); g.globalAlpha = al;
      if (man) {
        var ax = W * .27, sw = Math.sin(a.t * 1.6) * 2; x.on(); x.spark(ax + 30 * z, by - 40 * z, 74 * z * (1 + .05 * Math.sin(a.t * 7)), P3.fi, .75 * al); x.off(); g.globalAlpha = al; g.translate(ax, by); g.scale(z * 1.12, z * 1.12);
        d.line([-5, -24, -6, 0], '#1b2a2e', 6); d.line([5, -24, 6, 0], '#1b2a2e', 6);
        g.beginPath(); g.moveTo(-6, -72); g.bezierCurveTo(-17, -68, -15, -40, -17 - sw * .5, -15); g.quadraticCurveTo(0, -10, 15, -15); g.bezierCurveTo(13, -40, 14, -66, 6, -72); g.closePath(); var q = g.createLinearGradient(-16, 0, 16, 0); q.addColorStop(0, '#7d1418'); q.addColorStop(1, '#ff4b3e'); g.fillStyle = q; g.fill();
        d.line([7, -65, 16, -53, 27, -56], '#ff4b3e', 7); d.dot(28, -56, 3, '#f3c9a0'); d.dot(1, -81, 8, '#f0c49b'); g.beginPath(); g.arc(-.5, -82.5, 9, 2.3, 5.8); g.closePath(); g.fillStyle = '#17191c'; g.fill();
        d.line([28, -55, 28 + sw * .3, -47], '#caa25e', 1.4); d.box(23 + sw * .3, -47, 10, 15, 3, '#ffe6a6', '#8a5a24', 1.6);
      } else {
        var run = ease((t - 1.9) / 1.7), dx = W * .3 - run * W * .55, go = run > .01, ph = t * 15, hop = go ? Math.abs(Math.sin(ph / 2)) * 12 : 0; x.on(); x.spark(dx, by - 34 * z, 60 * z, P3.fi, .5 * al); if (go) for (k = 0; k < 7; k++) x.spark(dx + (24 + k * 13) * z, by - (8 + 6 * Math.sin(k * 2 + ph)) * z, 11 - k, P3.go, .55 * al); x.off(); g.globalAlpha = al; g.translate(dx, by - hop); g.scale((go ? -1 : 1) * z * 1.15, z * 1.15);
        var f = '#e2a066', e = '#9c5f38', lg = function(px, o, c){ var s = go ? Math.sin(ph + o) * 11 : 0; d.line([px, -28, px + s * .4 - 1, -14, px + s, -1], c, 3.4); }; lg(-13, 2, e); lg(13, 3.6, e);
        g.beginPath(); g.moveTo(-21, -36); g.bezierCurveTo(-18, -46, 2, -42, 13, -45); g.lineTo(21, -63); g.lineTo(29, -58); g.bezierCurveTo(26, -44, 23, -30, 14, -27); g.bezierCurveTo(2, -23, -8, -24, -16, -25); g.closePath(); g.fillStyle = f; g.fill(); lg(-16, 0, f); lg(16, 1.8, f);
        g.beginPath(); g.ellipse(29, -63, 9, 5, .35, 0, 6.2832); g.fill(); g.beginPath(); g.ellipse(18, -68, 6, 2.6, .6, 0, 6.2832); g.fill(); d.dot(30, -64.5, 1.3, '#221510'); d.dot(37, -60, 1.6, '#221510'); d.line([24, -67, 22, -78, 28, -86], '#f2d3a4', 2); d.line([22, -78, 16, -84], '#f2d3a4', 2); d.line([-21, -36, -25, -41], '#fff1da', 4);
      }
      g.restore(); g.globalAlpha = 1;
      function tag(s, px, py, c, o){ if (o <= .01) return; g.font = '600 14px ' + FONT; var w = g.measureText(s).width + 28; x.on(); x.spark(px, py, w * .75, c, .75 * o); x.off(); g.globalAlpha = o; d.box(px - w / 2, py - 14, w, 28, 7, '#0a2426', c, 1.8); d.dot(px - w / 2 + 10, py, 2.8, c); d.txt(s, px + 5, py + 1, { a: 'center', c: '#ffffff', s: 14, b: 1 }); g.globalAlpha = 1; }
      var on = ease((t - .8) / .4) * al, top = by - H * .47, off = Math.min(W * .2, W - bx - 44);
      if (!man) { d.line([bx, top + 14, bx, by - H * .3], rgba(P3.re, on), 2); tag(W3[0], bx + Math.sin(a.t * 9) * 2 * shake, top, P3.re, on); }
      else for (k = 0; k < 3; k++) {
        var u = ease((t - 2 - k * .8) / .9), o = k ? u * al : on, px = bx + (k === 0 ? -off * u : k === 1 ? 0 : off), py = mix(top, H * .2 + (k === 1 ? -7 : 12), u) + Math.sin(a.t * 1.6 + k) * 4 * u, b = clamp(1 - (t - 2 - k * .8) / 1.2, 0, 1) * (t > 2 + k * .8 ? 1 : 0);
        x.on(); if (o > .01) for (var j = 0; j < 8; j++) { var m = (j / 8 + a.t * .25) % 1; x.spark(mix(bx, px, m) + Math.sin(m * 6 + k) * 4, mix(by - H * .34, py + 14, m), 4.5, CO[k], o * (1 - m * .4)); } if (b > 0) { d.ring(k ? px : bx, k ? py : top, 60 * (1 - b), rgba(CO[k], b * al), 2.4); for (j = 0; j < 10; j++) x.spark((k ? px : bx) + Math.cos(j * .628) * 55 * (1 - b), (k ? py : top) + Math.sin(j * .628) * 55 * (1 - b), 6, P3.go, b * al); } x.off(); tag(W3[k], px, py, CO[k], o);
      }
      g.globalAlpha = al; d.txt(man ? a.L('태그를 떼어 볼 때', 'The tag comes loose') : a.L('태그가 붙은 채일 때', 'The tag is stuck on'), 16, 20, { c: '#ffffff', b: 1, s: 14.5 }); g.globalAlpha = 1;
    } };
  };

  // 03_3 범위 밖으로 밀려나는 안정화 변수
  S.homeo = function(a){
    var x = lux(a), R = rng(31), act = -1, acc = 0, NM = a.L('체온|에너지|연결|위험과의 거리', 'Body heat|Energy|Connection|Safe distance').split('|'), DR = [.021, .031, .017, .025], CO = [P3.fi, P3.go, P3.te, '#6fb7ff'], LO = .42, HI = .8;
    var V = [.62, .5, .74, .56].map(function(v, i){ return { v: v, s: 0, b: starry(9, 40 + i) }; });
    return { warm: 12, step: function(dt){
      acc += dt * 24; while (acc > 1) { acc--; V.forEach(function(q, i){ q.v = clamp(q.v - DR[i] * .13 + (R() - .5) * .007, .12, .95); }); if (act < 0) { var w = LO - .07; V.forEach(function(q, i){ if (q.v < w) { w = q.v; act = i; } }); } if (act >= 0) { V[act].v += .0135; if (V[act].v > HI - .05) act = -1; } }
      V.forEach(function(q, i){ q.s += ((act === i ? 1 : 0) - q.s) * (1 - Math.exp(-dt * 6)); });
    }, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, cw = (W - 20) / 4, tw = Math.min(cw * .56, 78), y0 = 50, y1 = H - 36, hh = y1 - y0;
      x.sky(P3.te, W / 2, H * .5, W * .6, '#04100f');
      V.forEach(function(q, i){
        var cx = 10 + cw * (i + .5), l = cx - tw / 2, out = q.v < LO, c = out ? P3.re : CO[i], ly = y1 - hh * q.v, bl = .5 + .5 * Math.sin(a.t * 8), k, X, amp = 2.5 + 5 * q.s;
        x.on(); x.spark(cx, ly + (y1 - ly) / 2, tw * 1.5, c, out ? .5 + .35 * bl : .45); x.off();
        g.save(); g.beginPath(); g.roundRect(l, y0, tw, hh, tw * .42); g.fillStyle = 'rgba(10,34,36,.75)'; g.fill(); g.clip();
        g.fillStyle = rgba(P3.mi, .08); g.fillRect(l, y1 - hh * HI, tw, hh * (HI - LO));
        [0, 1].forEach(function(m){ g.beginPath(); g.moveTo(l, y1); for (X = 0; X <= tw; X += 3) g.lineTo(l + X, ly + (m ? 0 : -4) + Math.sin(X * .11 + a.t * (m ? 3.2 : -2.4) + i) * amp); g.lineTo(l + tw, y1); var z = g.createLinearGradient(0, ly, 0, y1); z.addColorStop(0, rgba(c, m ? .95 : .4)); z.addColorStop(1, rgba(c, m ? .3 : .1)); g.fillStyle = z; g.fill(); });
        x.on(); q.b.forEach(function(b){ var u = (b[1] + a.t * .16 * b[3]) % 1; x.spark(l + tw * (.15 + .7 * b[0]) + Math.sin(a.t * 2 + b[2]) * 3, mix(y1, ly + 4, u), 4 + 3 * b[3], P3.mi, .7 * (1 - u * .5)); });
        if (q.s > .02) { x.neon([cx, y0 - 6, cx, ly], CO[i], 4, q.s * .9); for (k = 0; k < 7; k++) { var u = (k / 7 + a.t * 1.3) % 1; x.spark(cx + Math.sin(k * 3 + a.t * 6) * 3, mix(y0, ly, u), 9, P3.mi, q.s); } for (k = 0; k < 8; k++) { var u = (k / 8 + a.t * 1.1) % 1, dr = k % 2 ? 1 : -1; x.spark(cx + dr * u * tw * .45, ly - Math.sin(u * 3.14) * 20 - 2, 6, CO[i], q.s * (1 - u)); } }
        x.off(); g.restore(); d.box(l, y0, tw, hh, tw * .42, null, rgba(out ? P3.re : P3.mi, out ? .6 + .4 * bl : .5), 1.6);
        [LO, HI].forEach(function(v){ d.line([l - 6, y1 - hh * v, l + tw + 6, y1 - hh * v], rgba(P3.mi, .75), 1.4, [2, 3]); });
        x.on(); d.line([l + 7, y0 + hh * .16, l + 7, y1 - hh * .2], 'rgba(255,255,255,.22)', 2.5); if (out) { x.spark(cx, 25, 26 + 14 * bl, P3.re, 1); x.spark(cx, 25, 10, '#ffffff', .9); for (k = 0; k < 2; k++) { var u = (a.t * 1.1 + k * .5) % 1; d.ring(cx, 25, 6 + 20 * u, rgba(P3.re, 1 - u), 1.8); } } else d.ring(cx, 25, 5, rgba(P3.mi, .4), 1.5); x.off();
        d.txt(NM[i], cx, H - 15, { a: 'center', c: '#ffffff', s: W < 480 ? 11.5 : 13 });
      });
    } };
  };

  // 04_1 눈금이 성겨질수록 한 점으로 겹치는 방
  S.rooms = function(a){
    var x = lux(a), D = [[45, 7, 5], [47, 8, 5], [52, 4, 3], [38, 16, 6], [41, 13, 6], [55, 3, 2]], LO = [30, 0, 0], SZ = [30, 20, 8], U = [[1, 1, 1], [5, 5, 2], [15, 10, 8]], CO = [P4.go, P4.cy, P4.vi, P4.ice, P4.bl, P4.cy];
    var cur = D.map(function(r){ return r.slice(); }), lv = 0, was = 0, f = 1, fl = 0, NM = a.L('촘촘한 눈금|보통 눈금|성긴 눈금', 'Fine ticks|Medium ticks|Coarse ticks').split('|'), AX = a.L('월세|역까지|햇빛', 'Rent|To station|Sunlight').split('|');
    function snap(v, k){ return Math.round(v / U[lv][k]) * U[lv][k]; }
    return { warm: 3, step: function(dt){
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
    return { warm: 24, step: function(dt){ var k = Math.floor(a.t * SPD / TK); if (k !== seen) { seen = k; fl = 1; } fl *= Math.exp(-dt * 1.8); }, draw: function(){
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
    return { warm: 8.6, step: function(dt){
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
    return { warm: 12.2, step: function(dt){ var q = SQ[Math.floor(a.t / 2.1) % SQ.length]; if (q[0] !== rk || q[1] !== n) { rk = q[0]; n = q[1]; fl = 1; } fl *= Math.exp(-dt * 2); var T = [rk > 0 ? n : 1, rk > 1 ? 4 : 1, rk > 2 ? 3 : 1], s = 1 - Math.exp(-dt * 5); T.forEach(function(v, i){ cur[i] += (v - cur[i]) * s; }); }, draw: function(){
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
    return { warm: 24, step: function(dt){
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
    return { warm: 4, step: function(){}, draw: function(){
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
    return { warm: 8.5, step: function(){}, draw: function(){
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
    return { warm: 5.6, step: function(){}, draw: function(){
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
    return { warm: 14, step: function(){}, draw: function(){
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
    return { warm: 5, step: function(dt){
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
    return { warm: 16, step: function(dt){ acc += dt * 40; while (acc > 1) { acc--; tick(); } E.forEach(function(e){ e[4] += dt; }); E = E.filter(function(e){ return e[4] < e[5]; }); }, draw: function(){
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
    return { warm: 6.2, step: function(dt){ t += dt * 13; if (t > 165) make(); }, draw: function(){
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
    var lang = fig.getAttribute('data-lang') === 'en' ? 'en' : 'ko', plate = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d');
    plate.className = 'fig-plate'; cv.setAttribute('role', 'img'); if (img) cv.setAttribute('aria-label', img.alt);
    plate.appendChild(cv);
    var a = { t: 0, W: 0, H: 0, g: g, d: pen(g), lang: lang,
      L: function(k, e){ return lang === 'en' ? e : k; }
    };
    var run = !still, seen = false, raf = 0, last = 0, sc = make(a);
    function size(){ var w = plate.clientWidth; if (!w || w === a.W) return; var r = Math.min(3, window.devicePixelRatio || 1); a.W = w; a.H = Math.round(Math.max(sc.h || 250, w * .5)); cv.width = Math.round(w * r); cv.height = Math.round(a.H * r); cv.style.height = a.H + 'px'; g.setTransform(r, 0, 0, r, 0, 0); draw(); }
    function draw(){ if (!a.W) return; g.fillStyle = C.bg; g.fillRect(0, 0, a.W, a.H); sc.draw(); }
    function adv(s){ for (var i = 0, n = Math.round(s / .033); i < n; i++) { a.t += .033; sc.step(.033); } }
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
