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

  // 05_1 화낼 이유를 모으던 연산이 알아차리는 순간 끊기는 장면
  S.notice = function(a){
    var x = lux(a), CY = 10.6, DK = '#070b1f', ST = starry(60, 31);
    var B = [[.31, .425, '말투', 'that tone'], [.69, .415, '표정', 'that look'], [.28, .69, '한숨', 'the sigh'], [.72, .69, '그때도', 'last time'], [.175, .55, '비웃음', 'the smirk'], [.825, .55, '또 늦었다', 'late again'], [.31, .27, '늘 그랬다', 'as always'], [.69, .27, '무시했다', 'ignored me'], [.5, .13, '일부러', 'on purpose']];
    var K = [[-1, 0], [-1, 1], [-1, 2], [-1, 3], [0, 4], [2, 4], [1, 5], [3, 5], [0, 6], [4, 6], [1, 7], [5, 7], [0, 8], [1, 8], [6, 8], [7, 8]];
    function born(i){ return i < 0 ? 0 : .05 + i * .52; }
    return { warm: 7.4, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, v = ease((t - 5.4) / .6) - ease((t - 9.7) / .7), sn = ease((t - 5.8) / .55), gone = ease((t - 9.6) / 1), ang = ease(t / 3.6) * (1 - ease((t - 5.8) / .9)), cx = W * .5, hr = H * .115, hy = H * .54 + Math.sin(a.t * 41) * ang * 1.2, fs = W < 500 ? 11 : 14.5, i, j;
      x.sky(P5.bl, cx, H * .5, W * .55, '#070a1c'); x.on(); x.spark(cx, hy, H * .62, P5.re, .6 * ang); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H, 2.2 * s[3], P5.iv, .3 + .25 * Math.sin(a.t * 1.6 + s[2])); }); x.off();
      function lens(o){ var h = H * .94 * o; g.moveTo(5, H / 2); g.quadraticCurveTo(cx, H / 2 - h, W - 5, H / 2); g.quadraticCurveTo(cx, H / 2 + h, 5, H / 2); }
      if (v > .01) {
        g.save(); g.beginPath(); lens(v); g.fillStyle = 'rgba(38,86,190,' + .5 * v + ')'; g.fill(); g.clip(); x.on();
        var ir = H * .47; for (i = 0; i < 72; i++) { var th = i * .08727 + a.t * .05, r0 = ir * (.62 + .1 * Math.sin(i * 2.4)), r1 = ir * (.96 - .06 * Math.sin(i * 1.7)); d.line([cx + Math.cos(th) * r0, H / 2 + Math.sin(th) * r0, cx + Math.cos(th) * r1, H / 2 + Math.sin(th) * r1], rgba(i % 3 ? P5.bl : P5.gr, .3 * v), 2); }
        d.ring(cx, H / 2, ir, rgba(P5.bl, .75 * v), 3); x.off(); g.restore();
        g.beginPath(); g.rect(0, 0, W, H); lens(v); g.fillStyle = 'rgba(3,5,16,' + .72 * v + ')'; g.fill('evenodd');
      }
      function at(i){ if (i < 0) return [cx, hy]; var b = B[i], q = ease((t - born(i)) / .45), k = ang * 1.6; return [mix(cx, b[0] * W, q) + Math.sin(a.t * 23 + i * 2) * k, mix(hy, b[1] * H, q) + Math.cos(a.t * 27 + i * 3) * k + Math.sin(a.t * 1.4 + i) * 2.5 * sn]; }
      x.on();
      K.forEach(function(k, m){
        var A = at(k[0]), Z = at(k[1]), gr = ease((t - born(k[1]) - .1) / .45), al = 1 - gone, c = m % 3 === 1 ? P5.ye : P5.re, bow = (m % 2 ? 1 : -1) * 9; if (gr < .01 || al < .01) return;
        function pt(u, s){ var w = Math.sin(u * 3.1416) * bow; return [mix(A[0], Z[0], u) + w * .5 + Math.sin(a.t * 2 + m) * 3 * s, mix(A[1], Z[1], u) + w + s * s * 9]; }
        function part(u0, u1){ var q = [], n = 9; for (j = 0; j <= n; j++) { var f = j / n, p = pt(mix(u0, u1, f), sn * f); q.push(p[0], p[1]); } x.neon(q, c, 2, al * mix(.95, .9, sn)); if (sn > .02) x.spark(q[2 * n], q[2 * n + 1], 7, P5.ye, al * (1 - .5 * sn)); }
        if (sn < .01) { part(0, gr); var f = (a.t * .9 + m * .23) % 1; if (gr > .98) { var p = pt(f, 0); x.spark(p[0], p[1], 9, P5.iv, .95); } }
        else { var cut = .5 - .15 * sn; part(0, cut); part(1, 1 - cut); var o = pt(.5, 0), fl = Math.sin(clamp((t - 5.75) / 1.1, 0, 1) * 3.1416), bs = W < 500 ? .6 : 1; if (fl > .01) { x.spark(o[0], o[1], 20 * bs * fl, P5.iv, fl); for (j = 0; j < 6; j++) { var h2 = j * 1.05 + m, l = 26 * bs * clamp((t - 5.75) / 1.1, 0, 1); x.spark(o[0] + Math.cos(h2) * l, o[1] + Math.sin(h2) * l, 5 * bs, P5.ye, fl); } } }
      });
      x.off();
      B.forEach(function(b, i){
        var q = ease((t - born(i)) / .45), al = q * (1 - gone); if (al < .01) return; var p = at(i), s = a.L(b[2], b[3]); g.font = '600 ' + fs + 'px ' + FONT; var w = g.measureText(s).width + fs * 1.3, h = fs * 2, ye = i % 3 === 1; g.save(); g.globalAlpha = al; g.translate(p[0], p[1]); g.scale(mix(.3, 1, q), mix(.3, 1, q));
        d.box(-w / 2, -h / 2, w, h, h * .42, DK, DK, 6); g.globalAlpha = al * (1 - .9 * sn); d.box(-w / 2, -h / 2, w, h, h * .42, ye ? P5.ye : '#d9301f', DK, 2.5); g.globalAlpha = al * sn; d.box(-w / 2, -h / 2, w, h, h * .42, 'rgba(36,58,120,.85)', rgba(P5.iv, .75), 1.5); g.globalAlpha = al; d.txt(s, 0, 1, { a: 'center', b: 1, s: fs, c: ye && sn < .15 ? '#1a1030' : '#ffffff' }); g.restore();
      });
      var lw = Math.max(2.5, H * .011), sw = hr * 2.15;
      if (ang > .05) for (i = 0; i < 6; i++) { var f = (a.t * 1.1 + i / 3) % 1, sd = i % 2 ? 1 : -1; g.globalAlpha = (1 - f) * ang; d.dot(cx + sd * (hr * 1.15 + f * hr * .8), hy - hr * .2 - f * hr * .5, hr * (.12 + .2 * f), P5.iv); g.globalAlpha = 1; }
      g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - sw, H + 6); g.bezierCurveTo(cx - sw, hy + hr * 1.5, cx - hr, hy + hr * 1.35, cx, hy + hr * 1.35); g.bezierCurveTo(cx + hr, hy + hr * 1.35, cx + sw, hy + hr * 1.5, cx + sw, H + 6); g.closePath(); g.fillStyle = P5.gr; g.fill(); g.strokeStyle = DK; g.lineWidth = lw * 1.5; g.stroke();
      var skin = 'hsl(' + mix(38, 5, ang) + ',' + mix(92, 95, ang) + '%,' + mix(74, 58, ang) + '%)'; d.box(cx - hr * .36, hy + hr * .7, hr * .72, hr * .95, hr * .3, skin, DK, lw);
      d.dot(cx - hr, hy + hr * .08, hr * .24 + lw * .5, DK); d.dot(cx + hr, hy + hr * .08, hr * .24 + lw * .5, DK); d.dot(cx - hr, hy + hr * .08, hr * .2, skin); d.dot(cx + hr, hy + hr * .08, hr * .2, skin);
      d.dot(cx, hy, hr + lw * .6, DK); d.dot(cx, hy, hr - lw * .4, skin);
      g.beginPath(); g.moveTo(cx - hr * 1.04, hy - hr * .1); for (i = 0; i <= 8; i++) { var th = 3.25 + i / 8 * 2.92, r = hr * (i % 2 ? 1.28 + .18 * ang : 1.02); g.lineTo(cx + Math.cos(th) * r, hy + Math.sin(th) * r); } g.lineTo(cx + hr * .7, hy - hr * .5); g.lineTo(cx + hr * .2, hy - hr * .62); g.lineTo(cx - hr * .3, hy - hr * .5); g.lineTo(cx - hr * .75, hy - hr * .56); g.closePath(); g.fillStyle = '#16245c'; g.fill(); g.strokeStyle = DK; g.lineWidth = lw; g.stroke();
      [-1, 1].forEach(function(s){ var ex = cx + s * hr * .4, ey = hy + hr * .02; d.dot(ex, ey, hr * .17, '#ffffff'); d.ring(ex, ey, hr * .17, DK, lw * .6); d.dot(ex - s * hr * .04 * ang, ey - hr * .05 * sn, hr * .085, DK); d.line([cx + s * hr * .66, hy - hr * mix(.27, .42, ang), cx + s * hr * .16, hy - hr * mix(.29, .08, ang)], DK, lw * 1.5); });
      var mw = hr * mix(.22, .42, ang), my = hy + hr * .52; if (ang > .3) { d.box(cx - mw, my - hr * .13, mw * 2, hr * .28, hr * .08, '#ffffff', DK, lw * .8); for (i = 1; i < 5; i++) d.line([cx - mw + i * mw * .4, my - hr * .13, cx - mw + i * mw * .4, my + hr * .15], DK, lw * .5); d.line([cx - mw, my, cx + mw, my], DK, lw * .5); } else d.line([cx - mw, my, cx + mw, my], DK, lw);
      d.txt(a.L('핸들러', 'Handler'), cx, H * .885, { a: 'center', b: 1, s: fs + .5, c: DK });
      if (v > .01) { var up = [], dn = []; for (i = 0; i <= 50; i++) { var u = i / 50, px = 5 + (W - 10) * u, h = H * .94 * v * 2 * u * (1 - u); up.push(px, H / 2 - h); dn.push(px, H / 2 + h); } d.line(up, 'rgba(7,11,31,' + v + ')', 9); d.line(dn, 'rgba(7,11,31,' + v + ')', 9); x.on(); x.neon(up, '#7db4ff', 4, v); x.neon(dn, '#7db4ff', 2.6, v); x.off(); d.txt(a.L('거버너', 'Governor'), 12, 18, { b: 1, s: fs + 1.5, c: 'rgba(190,218,255,' + v + ')' }); }
    } };
  };

  // 05_1 같은 핸들러가 제 몸을 움직이다가 막 없는 챔피언을 움직이는 장면
  S.avatar = function(a){
    var x = lux(a), CY = 12, DK = '#060a1e', ST = starry(50, 44);
    function hs(i, j){ var v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }
    function pose(ph, sit){
      function leg(p){ var A = mix(.55 * Math.sin(p), 1.5, sit), S2 = mix(.55 * Math.sin(p) - .12 - .85 * Math.max(0, Math.cos(p)), .05, sit); return [Math.sin(A) * .24, Math.cos(A) * .24, Math.sin(A) * .24 + Math.sin(S2) * .24, Math.cos(A) * .24 + Math.cos(S2) * .24]; }
      function arm(p, k){ var A = mix(-.7 * Math.sin(p), .45, sit), F = mix(A + .75, 1.45 + .06 * Math.sin(a.t * 11 + k), sit); return [Math.sin(A) * .17, Math.cos(A) * .17, Math.sin(A) * .17 + Math.sin(F) * .17, Math.cos(A) * .17 + Math.cos(F) * .17]; }
      var l = leg(ph), r = leg(ph + 3.1416), y = Math.max(l[3], r[3]) + .05, sx = mix(.03, .02, sit), sy = y + .29;
      function lim(o, bx, by){ return [bx, by, bx + o[0], by - o[1], bx + o[2], by - o[3]]; }
      return { l: lim(l, 0, y), r: lim(r, 0, y), al: lim(arm(ph, 0), sx, sy - .02), ar: lim(arm(ph + 3.1416, 2), sx, sy - .02), hip: [0, y], sh: [sx, sy], hd: [sx + .03, sy + .155] };
    }
    return { warm: 8.8, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, v = ease((t - 4.8) / 1.2) - ease((t - 10.8) / 1.2), ph = a.t * 2 * Math.PI / 1.2, sm = W < 500, fs = sm ? 12 : 14.5, fl = H * .85, bh = H * (sm ? .55 : .6), bx = W * (sm ? .18 : .18), hx = W * (sm ? .457 : .43), hy = H * .46, hr = H * .1, ey = H * .13, i, j;
      x.sky(P5.bl, hx, H * .3, W * .6, '#070a1c'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H * .8, 2.2 * s[3], P5.iv, .3 + .25 * Math.sin(a.t * 1.6 + s[2])); }); x.off();
      g.fillStyle = '#0d1d4c'; g.fillRect(0, fl, W, H - fl); d.line([0, fl, W, fl], DK, 4); d.line([0, fl + 2, W, fl + 2], rgba(P5.bl, .7), 1.5);
      var P = pose(ph, v); function X(u){ return bx + u * bh - v * bh * .1; } function Y(u){ return fl - bh * .035 - u * bh; }
      if (v < .99) for (i = 0; i < 5; i++) { var q = ((i / 5 - a.t * .42) % 1 + 1) % 1, px = bx + (q - .5) * bh * .95; d.line([px, fl + 7, px + bh * .09, fl + 7], rgba(P5.ye, (1 - v) * Math.sin(q * 3.1416)), 3); }
      if (v > .01) { g.globalAlpha = v; var cx = X(-.02), cy = Y(.17); d.line([cx, cy, cx, fl - 5], DK, 9); d.line([cx, cy, cx, fl - 5], '#8290b8', 4); d.line([cx - bh * .14, fl - 4, cx + bh * .14, fl - 4], DK, 8); d.line([cx - bh * .14, fl - 4, cx + bh * .14, fl - 4], '#8290b8', 3); d.box(cx - bh * .15, cy - bh * .03, bh * .32, bh * .07, bh * .03, P5.bl, DK, 3); d.box(cx - bh * .21, cy - bh * .43, bh * .08, bh * .43, bh * .035, P5.bl, DK, 3); g.globalAlpha = 1; }
      var sk = '#ffd9a0', w = bh * .052, seg = [[P.ar, w * .85, sk, P5.re], [P.r, w, '#1c4aa8', '#1c4aa8'], [null], [P.l, w, '#2f6fe0', '#2f6fe0'], [P.al, w * .85, sk, P5.re]];
      function full(p){ var o = []; for (var m = 0; m < p.length; m += 2) o.push(X(p[m]), Y(p[m + 1])); return o; }
      var torso = full([P.hip[0], P.hip[1] + .02, P.sh[0], P.sh[1] - .03]), HD = [X(P.hd[0]), Y(P.hd[1])], hR = bh * .098;
      function skin(pad, c){ [P.l, P.r, P.al, P.ar].forEach(function(p, k){ d.line(full(p), c, (w + pad + 1.2 * Math.sin(a.t * 3 + k * 2)) * 2); }); d.line(torso, c, (w * 1.7 + pad) * 2); d.dot(HD[0], HD[1], hR + pad + 1.2 * Math.sin(a.t * 2.6), c); }
      var pad = bh * .055; x.on(); x.spark(torso[0], (torso[1] + torso[3]) / 2, bh * .62, P5.gr, .55); x.off(); skin(pad + 4, 'rgba(55,201,139,.22)'); skin(pad, '#5df0b4'); skin(pad - 2.6, '#0f4a44');
      seg.forEach(function(s){ if (!s[0]) { d.line(torso, DK, w * 3.4 + 5); d.line(torso, P5.re, w * 3.4); return; } var q = full(s[0]); d.line(q, DK, s[1] * 2 + 5); d.line(q, s[2], s[1] * 2); d.line(q.slice(0, 4), s[3], s[1] * 2); });
      d.dot(HD[0], HD[1], hR + 2.5, DK); d.dot(HD[0], HD[1], hR, sk); g.beginPath(); g.arc(HD[0], HD[1], hR * 1.06, 2.2, 5.75); g.lineTo(HD[0] + hR * .2, HD[1] - hR * .42); g.lineTo(HD[0] - hR * .05, HD[1] - hR * .05); g.lineTo(HD[0] - hR * .3, HD[1] + hR * .1); g.closePath(); g.fillStyle = '#2b3f94'; g.fill(); g.strokeStyle = DK; g.lineWidth = 1.5; g.stroke(); d.line([HD[0] + hR * .55, HD[1] + hR * .5, HD[0] + hR * .85, HD[1] + hR * .46], DK, 1.8); d.dot(HD[0] + hR * .55, HD[1] + hR * .02, hR * .14, DK);
      if (v > .01) { g.globalAlpha = v; var kx = X(.43), ky = Y(.4); d.line([kx + bh * .06, ky + 6, kx + bh * .06, fl], DK, 8); d.line([kx + bh * .06, ky + 6, kx + bh * .06, fl], '#8290b8', 3); d.box(kx - bh * .12, ky + 2, bh * .23, bh * .045, 3, '#8290b8', DK, 2.5); d.box(kx - bh * .09, ky - 3, bh * .17, 5, 2, P5.iv, DK, 1.5); g.globalAlpha = 1; }
      var mx = W * (sm ? .615 : .585), mw = W * (sm ? .355 : .385), my = H * .23, mh = H * .52, cs = mh / 34, nx = Math.floor(mw / cs), ox = mx + (mw - nx * cs) / 2;
      d.box(mx + mw * .42, my + mh, mw * .16, fl - my - mh, 2, '#5a688f', DK, 3); d.box(mx + mw * .28, fl - 7, mw * .44, 8, 3, '#8290b8', DK, 3); d.box(mx - 7, my - 7, mw + 14, mh + 14, 8, '#8290b8', DK, 3.5); d.box(mx - 1, my - 1, mw + 2, mh + 2, 3, '#081026');
      var Q = pose(ph, 0), gy = 28, cX = nx * .47, sc = 25, cap = [], tr = a.t * 9;
      function C2(p, r, c, c2){ cap.push([cX + p[0] * sc, gy - p[1] * sc, cX + p[2] * sc, gy - p[3] * sc, r, c2 || c]); if (p.length > 4) cap.push([cX + p[2] * sc, gy - p[3] * sc, cX + p[4] * sc, gy - p[5] * sc, r, c]); }
      if (v > .01) {
        C2([Q.sh[0] - .05, Q.sh[1], -.24 + .03 * Math.sin(ph), Q.hip[1] - .08], 1.7, '#1f8f63'); C2(Q.ar, 1.3, '#b8891c'); C2(Q.r, 1.4, '#6d78a6'); C2([Q.hip[0], Q.hip[1], Q.sh[0], Q.sh[1] - .02], 2.6, P5.ye); C2(Q.l, 1.5, '#aab6de'); var ax = Q.al[4], ay = Q.al[5]; C2([ax, ay, ax + .3, ay + .36], .75, '#ffffff'); C2([ax - .07, ay + .1, ax + .1, ay - .05], .7, P5.bl); C2(Q.al, 1.35, P5.ye); C2([Q.hd[0], Q.hd[1], Q.hd[0] + .01, Q.hd[1]], 2.7, '#aab6de'); C2([Q.hd[0] + .04, Q.hd[1] - .01, Q.hd[0] + .1, Q.hd[1] - .01], .6, DK); C2([Q.hd[0] - .02, Q.hd[1] + .13, Q.hd[0] - .16, Q.hd[1] + .1], 1, P5.bl);
        for (i = 0; i < nx; i++) for (j = 0; j < 34; j++) {
          if (hs(i, j) > v * 1.02) continue; var c = null, ln = false, m, X0 = i + .5, Y0 = j + .5;
          if (X0 > cX - 13 && X0 < cX + 15) for (m = cap.length - 1; m >= 0; m--) { var k = cap[m], ux = k[2] - k[0], uy = k[3] - k[1], f = clamp(((X0 - k[0]) * ux + (Y0 - k[1]) * uy) / (ux * ux + uy * uy + 1e-6), 0, 1), ds = Math.hypot(X0 - k[0] - f * ux, Y0 - k[1] - f * uy); if (ds < k[4]) { c = k[5]; break; } if (ds < k[4] + .95) ln = true; }
          if (!c) { var hl = 20 - Math.round(3 * Math.sin((i + Math.floor(tr * .25)) * .22) + 2 * Math.sin((i + Math.floor(tr * .25)) * .51)); c = ln ? DK : j >= 28 ? ((Math.floor((i + tr) / 4) + (j > 30 ? 1 : 0)) % 2 ? '#8a5f14' : '#b57f1a') : j >= hl ? '#1c6b4c' : j > 13 ? '#2f66cf' : '#1d469f'; }
          g.fillStyle = c; g.fillRect(ox + i * cs, my + j * cs, cs * .93, cs * .93);
        }
      } else for (j = 0; j < 9; j++) d.line([mx + 4, my + (j + .5) * mh / 9, mx + mw - 4, my + (j + .5) * mh / 9], rgba(P5.bl, .1 + .06 * Math.sin(a.t * 3 - j)), 1);
      function curve(p, u0, u1){ var q = []; for (var m = 0; m <= 24; m++) { var u = mix(u0, u1, m / 24), k = 1 - u; q.push(k * k * p[0] + 2 * k * u * p[2] + u * u * p[4], k * k * p[1] + 2 * k * u * p[3] + u * u * p[5]); } return q; }
      function run(p, c, al, w2, n, len){ if (al < .02 || len < .02) return; x.neon(curve(p, 0, len), c, w2, al); for (var m = 0; m < n; m++) { var u = (a.t * .8 + m / n) % 1; if (u > len) continue; var o = curve(p, u, u); x.spark(o[0], o[1], w2 * 4.6, P5.iv, al); } }
      g.beginPath(); g.moveTo(hx - 5, ey); g.lineTo(hx + 5, ey); g.lineTo(hx + hr * 1.25, hy); g.lineTo(hx - hr * 1.25, hy); g.closePath(); var cg = g.createLinearGradient(0, ey, 0, hy); cg.addColorStop(0, rgba(P5.bl, .75)); cg.addColorStop(1, rgba(P5.bl, .12)); g.fillStyle = cg; g.fill();
      x.on(); run([HD[0] + hR * .5, HD[1] - hR - pad, mix(HD[0], hx, .45), hy - hr * 2.1, hx - hr * .8, hy - hr * .8], P5.gr, .85, 1.8, 3, 1);
      var tx = ox + (cX - 3) * cs, ty = my + 15.5 * cs; run([hx - hr, hy + 2, mix(torso[2], hx, .5), hy + hr * .9, torso[2] + w * 2, torso[3] + w], P5.ye, 1, 3, 3, 1 - ease(v * 1.6)); run([hx + hr, hy + 2, mix(hx, tx, .5), hy + hr * .7, tx, ty], P5.ye, 1, 3, 4, ease(v * 1.6 - .6));
      x.spark(hx, hy, hr * 2.5, P5.ye, .6); x.off();
      g.save(); g.translate(hx, hy); g.rotate(a.t * 2 * Math.PI / 4); g.beginPath(); for (i = 0; i < 40; i++) { var th = i / 40 * 6.2832, r = hr * (i % 4 < 2 ? 1.12 : .88); g.lineTo(Math.cos(th) * r, Math.sin(th) * r); } g.closePath(); g.fillStyle = P5.ye; g.strokeStyle = DK; g.lineWidth = 3.5; g.lineJoin = 'round'; g.stroke(); g.fill(); d.dot(0, 0, hr * .6, DK); for (i = 0; i < 3; i++) { var th = i * 2.0944; g.beginPath(); g.arc(0, 0, hr * .38, th, th + 1.35); g.strokeStyle = i ? P5.ye : P5.iv; g.lineWidth = hr * .16; g.lineCap = 'round'; g.stroke(); } g.restore();
      var ew = hr * 1.25, eh = hr * .95; x.on(); x.spark(hx, ey, ew * 1.9, P5.bl, .8); x.off(); function lid(){ g.beginPath(); g.moveTo(hx - ew, ey); g.quadraticCurveTo(hx, ey - eh * 1.7, hx + ew, ey); g.quadraticCurveTo(hx, ey + eh * 1.7, hx - ew, ey); g.closePath(); } lid(); g.fillStyle = P5.iv; g.fill(); g.save(); g.clip(); d.dot(hx, ey + eh * .22, eh * .56, P5.bl); d.dot(hx, ey + eh * .26, eh * .28, DK); d.dot(hx - eh * .16, ey + eh * .05, eh * .11, '#ffffff'); g.restore(); lid(); g.strokeStyle = DK; g.lineWidth = 3.5; g.stroke();
      d.txt(a.L('거버너', 'Governor'), hx + ew + 7, ey, { b: 1, s: fs, c: '#bfd9ff' }); d.txt(a.L('핸들러', 'Handler'), hx, hy + hr * 1.12 + fs, { a: 'center', b: 1, s: fs, c: P5.ye });
      var ly = mix(fl + 7, H, .5) + 3; g.globalAlpha = Math.abs(v - .5) * 2; d.txt(v < .5 ? a.L('화신', 'Avatar') : a.L('플레이어의 몸', "Player's body"), Math.max(bx, sm ? 50 : 0), ly, { a: 'center', b: 1, s: fs, c: v < .5 ? '#ffffff' : '#7ef0c0' }); g.globalAlpha = v; d.txt(a.L('화신', 'Avatar'), mx + mw * .5, ly, { a: 'center', b: 1, s: fs, c: '#ffffff' }); g.globalAlpha = 1;
    } };
  };

  // 05_2 시간 축과 공간 축이 거두어지고 어제와 내일이 지금여기로 모이는 장면
  S.here = function(a){
    var x = lux(a), CY = 12.5, DK = '#060a1e', ST = starry(70, 52), TR = 5.6;
    function pic(g, d, k, r){
      var i; g.save(); g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.clip();
      if (k === 0) { g.fillStyle = '#c98a1e'; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = '#7c4d10'; g.fillRect(-r, r * .42, 2 * r, r); [-1, 1].forEach(function(s){ g.save(); g.translate(s * r * (.09 + .02 * Math.sin(a.t * 2)), -r * .02); g.rotate(s * .16); g.beginPath(); g.moveTo(0, -r * .3); g.bezierCurveTo(s * r * .16, -r * .66, s * r * .68, -r * .52, s * r * .6, -r * .06); g.bezierCurveTo(s * r * .54, r * .24, s * r * .2, r * .42, 0, r * .62); g.lineTo(r * .1, r * .3); g.lineTo(-r * .1, r * .12); g.lineTo(r * .1, -r * .08); g.closePath(); g.fillStyle = P5.re; g.fill(); g.strokeStyle = DK; g.lineWidth = r * .07; g.lineJoin = 'round'; g.stroke(); g.restore(); }); }
      if (k === 1) { g.fillStyle = '#2d55c4'; g.fillRect(-r, -r, 2 * r, 2 * r); g.fillStyle = '#122a6c'; g.fillRect(-r, r * .55, 2 * r, r); for (i = 0; i < 9; i++) { var f = (a.t * 1.3 + i * .37) % 1, rx = (-.75 + i * .19) * r; d.line([rx, (-.1 + f * .7) * r, rx - r * .05, (.05 + f * .7) * r], 'rgba(190,215,255,.75)', r * .035); } g.beginPath(); [.1, -.15, -.2, .3, .02, .3, -.12, .78, .32, .14, .1, .14, .28, -.15].forEach(function(v, m, A){ if (m % 2) return; m ? g.lineTo(v * r, A[m + 1] * r) : g.moveTo(v * r, A[m + 1] * r); }); g.closePath(); g.fillStyle = P5.ye; g.fill(); g.strokeStyle = DK; g.lineWidth = r * .06; g.lineJoin = 'round'; g.stroke(); [[r * .07, DK], [0, '#c6d3f5']].forEach(function(o){ [[-.38, -.3, .27], [0, -.45, .34], [.38, -.3, .27], [0, -.24, .26]].forEach(function(p){ d.dot(p[0] * r, p[1] * r, p[2] * r + o[0], o[1]); }); }); }
      if (k === 2) { g.fillStyle = '#7fc4ff'; g.fillRect(-r, -r, 2 * r, 2 * r); d.dot(.45 * r, -.5 * r, .17 * r, P5.iv); g.beginPath(); g.ellipse(-.5 * r, .85 * r, r * .95, r * .8, 0, 0, 6.2832); g.fillStyle = '#23895f'; g.fill(); g.strokeStyle = DK; g.lineWidth = r * .06; g.stroke(); g.beginPath(); g.ellipse(.45 * r, 1.05 * r, r * 1.05, r * .75, 0, 0, 6.2832); g.fillStyle = P5.gr; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-.14 * r, .4 * r); g.lineTo(-.14 * r, -.02 * r); g.lineTo(.14 * r, -.3 * r); g.lineTo(.42 * r, -.02 * r); g.lineTo(.42 * r, .4 * r); g.closePath(); g.fillStyle = P5.iv; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-.24 * r, .02 * r); g.lineTo(.14 * r, -.38 * r); g.lineTo(.52 * r, .02 * r); g.closePath(); g.fillStyle = P5.ye; g.fill(); g.stroke(); d.box(.05 * r, .12 * r, .18 * r, .28 * r, 1, P5.bl, DK, r * .05); }
      g.restore();
    }
    return { warm: 9, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, v = ease((t - TR) / 1.3) - ease((t - 11.3) / 1.2), k = 1 - v, sm = W < 500, fs = sm ? 12 : 14.5, cx = W * .5, cy = H * .72, R = Math.min(H * .135, W * .115), i, j;
      x.sky(P5.bl, cx, cy, W * .6, '#070a1c'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H, 2.2 * s[3], P5.iv, .3 + .25 * Math.sin(a.t * 1.6 + s[2])); }); x.off();
      var ux = W * .15, uy = -H * .42;
      function G(m, n){ return [cx + (m * W * .47 + n * ux) * k, cy + n * uy * k]; }
      if (k > .01) {
        for (i = -8; i <= 8; i++) { var p = G(i / 8, -.55), q = G(i / 8, 1); d.line([p[0], p[1], q[0], q[1]], rgba(P5.bl, .28 * k), 1.2); }
        for (i = -2; i <= 4; i++) { var p = G(-1, i * .25), q = G(1, i * .25); d.line([p[0], p[1], q[0], q[1]], rgba(P5.bl, .28 * k), 1.2); }
        var A = G(-1.02, 0), Z = G(1.02, 0), S0 = G(0, -.55), S1 = G(0, 1); d.arrow(cx, cy, S1[0], S1[1], DK, 8); d.line([S0[0], S0[1], cx, cy], DK, 8); d.line([A[0], A[1], Z[0], Z[1]], DK, 10);
        x.on(); x.neon([S0[0], S0[1], S1[0], S1[1]], P5.gr, 3, Math.min(1, k * 2)); x.neon([A[0], A[1], Z[0], Z[1]], P5.ye, 3.6, Math.min(1, k * 2)); x.off();
        for (i = -8; i <= 8; i++) if (i) { var p = G(i / 8, 0), l = i % 4 ? 5 : 9; d.line([p[0], p[1] - l, p[0], p[1] + l], rgba(P5.ye, k), 2.2); }
        [-1, 1].forEach(function(s){ var p = s < 0 ? A : Z; g.beginPath(); g.moveTo(p[0] + s * 4, p[1]); g.lineTo(p[0] - s * 11, p[1] - 9); g.lineTo(p[0] - s * 11, p[1] + 9); g.closePath(); g.fillStyle = rgba(P5.ye, Math.min(1, k * 2)); g.fill(); });
      }
      var pa = clamp(t / TR, 0, 1), sw = Math.sin(pa * 6.2832 * 1.5) * Math.min(1, 1.25 - .25 * Math.cos(pa * 6.2832)), at = [cx + W * .355 * clamp(sw, -1, 1) * k, cy];
      var PT = [[cx - W * .355, cy - H * .25], [cx + W * .355, cy - H * .25], [cx + ux, cy + uy - R * .25]], PV = [[cx - W * (sm ? .29 : .25), H * .42], [cx + W * (sm ? .29 : .25), H * .42], [cx, H * .265]], NM = [a.L('어제', 'Yesterday'), a.L('내일', 'Tomorrow'), a.L('저기', 'There')], CO = [P5.ye, '#7db4ff', P5.gr];
      var N = PT.map(function(p, m){ var o = Math.sin(v * 3.1416), bx = mix(p[0], PV[m][0], v), by = mix(p[1], PV[m][1], v); return [mix(bx, cx, o * .55), mix(by, cy, o * .55) + Math.sin(a.t * 1.6 + m * 2) * 3 * v]; });
      N.forEach(function(p, m){
        if (m < 2 && k > .02) d.line([mix(PT[m][0], cx, v), cy, p[0], p[1] + R], rgba(P5.iv, .65 * k), 2);
        if (v > .02) { x.on(); var q = [], bn = (p[0] - cx) * .5; for (j = 0; j <= 24; j++) { var u = j / 24, o = 1 - u; q.push(o * o * cx + 2 * o * u * (cx + bn * .35) + u * u * p[0], o * o * cy + 2 * o * u * mix(cy, p[1], .75) + u * u * (p[1] + R * .9)); } x.neon(q, CO[m], 2.4, v); for (i = 0; i < 3; i++) { j = Math.floor(((a.t * .55 + i / 3 + m * .11) % 1) * 24) * 2; var f = (a.t * .55 + i / 3 + m * .11) % 1 * 24 - j / 2; x.spark(mix(q[j], q[j + 2] || q[j], f), mix(q[j + 1], q[j + 3] || q[j + 1], f), 10, P5.iv, v); } x.off(); }
      });
      x.on(); x.neon([cx, cy, at[0], at[1] - 0], P5.re, 4.5 * k + .1, k); for (i = 0; i < 16; i++) { var pb = clamp((t - i * .035) / TR, 0, 1), s2 = Math.sin(pb * 6.2832 * 1.5) * Math.min(1, 1.25 - .25 * Math.cos(pb * 6.2832)); x.spark(cx + W * .355 * clamp(s2, -1, 1) * k, cy, H * .075 * (1 - i / 18), P5.re, k * (1 - i / 16)); }
      if (v > .01) { for (i = 0; i < 3; i++) { var f = (a.t * .4 + i / 3) % 1; g.save(); g.translate(cx, cy); g.scale(1, .4); d.ring(0, 0, f * W * .26, rgba('#7db4ff', (1 - f) * v), 3); g.restore(); } x.spark(cx, cy, H * .24, P5.ye, .6 * v); }
      x.spark(at[0], at[1], H * .11, P5.re, 1); x.off();
      d.dot(at[0], at[1], H * .027 + 2.5, DK); d.dot(at[0], at[1], H * .027, P5.re); d.dot(at[0], at[1], H * .012, '#ffffff');
      N.forEach(function(p, m){
        var near = m < 2 ? Math.max(0, (m ? 1 : -1) * sw) * k : 0, r = R * (1 - .35 * Math.sin(v * 3.1416)) * (1 + .1 * near); x.on(); x.spark(p[0], p[1], r * 2.1, near > .3 ? P5.re : CO[m], .5 + .4 * near); x.off(); d.dot(p[0], p[1], r + 6, DK); d.dot(p[0], p[1], r + 3, near > .55 ? P5.re : CO[m]); g.save(); g.translate(p[0], p[1]); pic(g, d, m, r); g.restore(); d.ring(p[0], p[1], r, DK, 2.5);
        g.globalAlpha = clamp(Math.abs(v * 2 - 1) * 3 - 2, 0, 1); if (m < 2) d.txt(NM[m], p[0], v < .5 ? cy + 23 : p[1] - r - 16, { a: 'center', b: 1, s: fs, c: '#ffffff' }); else if (v > .5) d.txt(NM[m], p[0], p[1] - r - 16, { a: 'center', b: 1, s: fs, c: '#ffffff' }); else d.txt(NM[m], p[0] + r + 12, p[1], { b: 1, s: fs, c: '#ffffff' }); g.globalAlpha = 1;
      });
      g.globalAlpha = clamp(k * 2 - 1, 0, 1); d.txt(a.L('여기', 'Here'), cx - ux * .55 + 14, cy - uy * .55 - 4, { b: 1, s: fs, c: '#ffffff' }); g.globalAlpha = clamp(v * 2 - 1, 0, 1); d.txt(a.L('지금여기', 'Here-now'), cx, cy + H * .13, { a: 'center', b: 1, s: fs * 1.35, c: P5.ye }); g.globalAlpha = 1;
      var ex = 34, ey = 26, ew = 20, eh = 20 * v; if (v > .02) { x.on(); x.spark(ex, ey, 44, P5.bl, v); x.off(); }
      function lid(){ g.beginPath(); g.moveTo(ex - ew, ey); g.quadraticCurveTo(ex, ey - eh * 1.15, ex + ew, ey); g.quadraticCurveTo(ex, ey + eh * 1.15, ex - ew, ey); g.closePath(); } lid(); g.fillStyle = P5.iv; g.fill(); g.save(); g.clip(); d.dot(ex, ey, 8, P5.bl); d.dot(ex, ey, 4, DK); g.restore(); lid(); g.strokeStyle = v > .5 ? '#7db4ff' : '#6f83b5'; g.lineWidth = 2.6; g.stroke(); d.txt(a.L('거버너', 'Governor'), ex + ew + 8, ey, { b: 1, s: fs, c: v > .5 ? '#bfd9ff' : '#8c9dc8' });
    } };
  };

  // 05_2 전투를 겨누던 가설이 한 층 위에서 핸들러를 겨누는 판
  S.above = function(a){
    var x = lux(a), CY = 14, HOP = 1.6, ST = starry(70, 52), SP5 = [[.66, .5], [.8, .3], [.72, .74], [.86, .52], [.7, .26]], AL = [[[.62, .8], [.8, .3], [.86, .6]], [[.66, .2], [.72, .74], [.9, .55]], [[.62, .42], [.86, .52], [.8, .86]], [[.7, .26], [.92, .24], [.78, .8]]], PK = [1, 1, 1, 0];
    return { warm: 8.2, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, i, j, all = ease(t / .7) - ease((t - 13.2) / .8), up = ease((t - 5) / .8) - ease((t - 12.6) / .8), off = ease((t - 9) / .5), go = ease((t - 9.2) / 2), k = Math.min(H / 340, W / 480);
      function P(u, v, top){ var w = (top ? .7 : .92) * W, s = .78 + .22 * v; return [W * .5 + (u - .5) * w * s, top ? H * (.13 + .17 * v) : H * (.52 + .4 * v)]; }
      function quad(u0, v0, u1, v1, top, fill, st, lw){ var A = [P(u0, v0, top), P(u1, v0, top), P(u1, v1, top), P(u0, v1, top)]; g.beginPath(); A.forEach(function(p, m){ m ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } }
      function pawn(p, s, c, dk){
        g.lineJoin = 'round'; g.strokeStyle = '#050a20'; g.lineWidth = 2.6; g.fillStyle = 'rgba(3,6,20,.45)'; g.beginPath(); g.ellipse(p[0] + s * .15, p[1] + s * .06, s * .62, s * .2, 0, 0, 6.2832); g.fill();
        g.beginPath(); g.moveTo(p[0] - s * .5, p[1]); g.quadraticCurveTo(p[0] - s * .2, p[1] - s * .4, p[0] - s * .16, p[1] - s); g.lineTo(p[0] + s * .16, p[1] - s); g.quadraticCurveTo(p[0] + s * .2, p[1] - s * .4, p[0] + s * .5, p[1]); g.quadraticCurveTo(p[0], p[1] + s * .28, p[0] - s * .5, p[1]); g.closePath(); g.fillStyle = c; g.fill(); g.save(); g.clip(); g.fillStyle = dk; g.fillRect(p[0] + s * .08, p[1] - s * 1.1, s, s * 1.5); g.restore(); g.stroke();
        g.beginPath(); g.arc(p[0], p[1] - s * 1.2, s * .34, 0, 6.2832); g.fillStyle = c; g.fill(); g.save(); g.clip(); g.fillStyle = dk; g.beginPath(); g.arc(p[0] + s * .3, p[1] - s * 1.08, s * .34, 0, 6.2832); g.fill(); g.restore(); d.ring(p[0], p[1] - s * 1.2, s * .34, '#050a20', 2.6); d.dot(p[0] - s * .12, p[1] - s * 1.32, s * .08, 'rgba(255,255,255,.85)');
      }
      function fan(p, T, pick, sel, gr, al, c, bend){
        al *= Math.min(1, gr * 3); if (al <= .01) return;
        T.forEach(function(q, m){
          var hot = m === pick ? 1 : 1 - .6 * sel, mx = (p[0] + q[0]) / 2 + bend[0] * (1.5 - m * .5), my = (p[1] + q[1]) / 2 + bend[1], L = [], e, u;
          for (j = 0; j <= 24; j++) { u = j / 24 * gr; L.push((1 - u) * (1 - u) * p[0] + 2 * u * (1 - u) * mx + u * u * q[0], (1 - u) * (1 - u) * p[1] + 2 * u * (1 - u) * my + u * u * q[1]); }
          e = L.length; var w = m === pick ? 2.2 + 1.2 * sel : 2.2, an = Math.atan2(L[e - 1] - L[e - 5], L[e - 2] - L[e - 6]), h = 9 + w;
          x.on(); d.line(L, rgba(c, .16 * al * hot), w * 4); x.off(); g.lineDashOffset = -a.t * 22; d.line(L.slice(0, e - 4), rgba(c, al * hot), w, [7, 5]); g.lineDashOffset = 0;
          g.beginPath(); g.moveTo(L[e - 2], L[e - 1]); g.lineTo(L[e - 2] - h * Math.cos(an - .45), L[e - 1] - h * Math.sin(an - .45)); g.lineTo(L[e - 2] - h * Math.cos(an + .45), L[e - 1] - h * Math.sin(an + .45)); g.fillStyle = rgba(c, al * hot); g.fill();
        });
      }
      function spot(p, r, c, al, w){ g.save(); g.translate(p[0], p[1]); g.scale(1, .42); d.ring(0, 0, r, rgba(c, al), w); g.restore(); }
      x.sky(P5.bl, W * .5, H * .15, W * .6, '#060b22'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H * .5, 2.2 * s[3], P5.iv, .25 + .3 * Math.sin(a.t * 1.5 + s[2])); }); x.off();
      g.save(); g.translate(0, H * .022); quad(0, 0, 1, 1, 0, '#04081c', '#04081c', 4); g.restore();
      for (i = 0; i < 10; i++) for (j = 0; j < 5; j++) quad(i / 10, j / 5, (i + 1) / 10, (j + 1) / 5, 0, (i + j) % 2 ? '#17489f' : '#14693f', null); quad(0, 0, 1, 1, 0, null, '#050a20', 3);
      var n = Math.min(3, Math.floor(t / HOP)), f = t < HOP * 4 ? t - n * HOP : t < 9 ? HOP * .5 : HOP * .5, mv = ease((f - 1.05) / .35), A = SP5[n], B = SP5[n + 1], ou = t < HOP * 4 ? [mix(A[0], B[0], mv), mix(A[1], B[1], mv)] : SP5[4], hop = Math.sin(clamp((f - 1.05) / .35, 0, 1) * 3.1416) * H * .05 * (t < HOP * 4 ? 1 : 0);
      if (t >= HOP * 4) ou = [mix(ou[0], .93, go), mix(ou[1], .3, go)];
      var hu = [mix(.4, .1, go), mix(.55, .62, go)], O = P(ou[0], ou[1]), Q = P(hu[0], hu[1]), G = P(.72, .55, 1), s = 32 * k + 3, hp = clamp(.95 - .16 * Math.min(4, Math.floor(t / HOP + .06)), .3, 1);
      g.globalAlpha = 1; var late = t >= HOP * 4, fa = all * (late ? ease((t - HOP * 4) / .4) * (1 - off) : 1 - ease((f - 1.35) / .25)), gr = late ? ease((t - HOP * 4) / .7) : ease(f / .55), sel = late ? 0 : ease((f - .65) / .3), T0 = (late ? [[.6, .62], [.86, .7], [.92, .3]] : AL[n]).map(function(v){ return P(v[0], v[1]); });
      T0.forEach(function(q, m){ spot(q, s * .62, P5.ye, fa * gr * (m === PK[n] ? 1 : 1 - .7 * sel), 2); });
      if (up > .01) { x.on(); [[G, Q]].forEach(function(o){ g.beginPath(); g.moveTo(G[0] - 4, G[1]); g.lineTo(Q[0] - s * 1.5, Q[1]); g.lineTo(Q[0] + s * 1.5, Q[1]); g.lineTo(G[0] + 4, G[1]); g.closePath(); g.fillStyle = rgba(P5.gr, .12 * up * (1 - go)); g.fill(); }); x.spark(Q[0], Q[1] - s * .5, s * 2.4, P5.gr, .5 * up); x.off(); for (i = 0; i < 2; i++) { var rr = (a.t * .6 + i / 2) % 1; spot(Q, s * (.7 + rr * 1.1), P5.gr, up * (1 - rr), 2.4); } }
      var F0 = [Q[0] + s * .3, Q[1] - s * .75], L2 = [[O, s, P5.bl, '#1d4fae', hop], [Q, s, P5.ye, '#b97f12', 0]]; if (O[1] > Q[1]) L2.reverse();
      g.globalAlpha = all; L2.forEach(function(o){ pawn([o[0][0], o[0][1] - o[4]], o[1], o[2], o[3]); }); g.globalAlpha = 1;
      fan(F0, T0, late ? -1 : PK[n], sel, gr, fa, P5.ye, [0, -H * .11]);
      [[O, hop, late ? .31 : hp, P5.bl], [Q, 0, .85, P5.ye]].forEach(function(o){ var bw = s * 1.5, bx = o[0][0] - bw / 2, by = o[0][1] - o[1] - s * 1.95; g.globalAlpha = all; d.box(bx - 2, by - 2, bw + 4, 8, 3, '#050a20'); d.box(bx, by, bw * o[2], 4, 2, o[3]); g.globalAlpha = 1; });
      if (!late && n >= 0) { var hit = 1 - clamp((t % HOP) / .4, 0, 1); if (t > HOP && hit > 0) { x.on(); x.spark(O[0], O[1] - s * .7, s * 1.9 * hit, P5.iv, hit); for (i = 0; i < 8; i++) { var th = i * .785 + n, r = s * (1.7 - hit); d.line([O[0] + Math.cos(th) * r * .6, O[1] - s * .6 + Math.sin(th) * r * .5, O[0] + Math.cos(th) * r, O[1] - s * .6 + Math.sin(th) * r * .85], rgba(P5.ye, hit), 2.4); } x.off(); } }
      quad(0, 0, 1, 1, 1, 'rgba(55,201,139,' + (.05 + .2 * up) + ')', null); for (i = 1; i < 10; i++) d.line(P(i / 10, 0, 1).concat(P(i / 10, 1, 1)), rgba(P5.gr, .12 + .35 * up), 1); for (i = 1; i < 4; i++) d.line(P(0, i / 4, 1).concat(P(1, i / 4, 1)), rgba(P5.gr, .12 + .35 * up), 1);
      quad(0, 0, 1, 1, 1, null, rgba(P5.gr, .3 + .7 * up), 2);
      if (up > .01) { x.on(); x.spark(G[0], G[1] - s * .6, s * 2.6, P5.gr, .7 * up); x.off(); } g.globalAlpha = .28 + .72 * up; pawn(G, s, up > .5 ? P5.gr : '#4b7f80', up > .5 ? '#137a50' : '#2b5058'); g.globalAlpha = 1;
      var gu = ease((t - 5.7) / .8), gs = ease((t - 7.6) / .5), T1 = [[Q[0] - s * 1.1, Q[1] - s * .5], [Q[0] - s * .05, Q[1] - s * 2.2], [Q[0] + s * 1.05, Q[1] - s * 1.25]];
      fan([G[0] - s * .3, G[1] - s * .75], T1, 1, gs, gu, up * (1 - ease((t - 9.6) / .6)), '#5dffb8', [-W * .13, -H * .03]);
      var sz = W < 480 ? 12 : 14; d.txt(a.L('거버너', 'Governor'), G[0] + s * .62, G[1] - s * 1.38, { b: 1, s: sz, c: rgba('#ffffff', .5 + .5 * up) });
      g.globalAlpha = all; d.txt(a.L('핸들러', 'Handler'), Q[0] - s * .5, Q[1] + s * .55, { a: 'center', b: 1, s: sz, c: '#ffffff' }); d.txt(a.L('상대', 'Opponent'), O[0], O[1] - hop - s * 2.35, { a: 'center', b: 1, s: sz, c: '#ffffff' }); g.globalAlpha = 1;
    } };
  };

  // 05_4 빨강을 보는 상태에 생각이 붙어 또렷해지는 빨강
  S.red = function(a){
    var x = lux(a), CY = 10, ST = starry(60, 77);
    return { warm: 5.6, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, i, j, nar = W < 480, u = Math.min(H, W * .72), hx = nar ? W * .66 : W * .63, on = ease((t - 3.3) / .7) - ease((t - 8.3) / .9), drop = ease((t - 1.3) / 2), gone = ease((t - 8.3) / 1.2), show = ease((t - .5) / 1) * (1 - gone), fl = Math.max(0, 1 - Math.abs(t - 3.7) / .7);
      function X(v){ return hx + v * u; } function Y(v){ return H * .5 + v * u; }
      function apple(cx, cy, r, m, al, soft){
        function body(){ g.beginPath(); g.moveTo(cx, cy - r * .72); g.bezierCurveTo(cx + r * .45, cy - r * 1.12, cx + r * 1.15, cy - r * .7, cx + r, cy + r * .08); g.bezierCurveTo(cx + r * .88, cy + r * .82, cx + r * .4, cy + r * 1.08, cx, cy + r * .9); g.bezierCurveTo(cx - r * .4, cy + r * 1.08, cx - r * .88, cy + r * .82, cx - r, cy + r * .08); g.bezierCurveTo(cx - r * 1.15, cy - r * .7, cx - r * .45, cy - r * 1.12, cx, cy - r * .72); g.closePath(); }
        g.globalAlpha = al; body(); g.fillStyle = m; g.fill(); if (soft) { g.globalAlpha = 1; return; } g.save(); g.clip(); g.fillStyle = 'rgba(70,0,20,.35)'; g.beginPath(); g.ellipse(cx + r * .75, cy + r * .3, r * .6, r * 1.1, .3, 0, 6.2832); g.fill(); g.fillStyle = 'rgba(255,240,225,.75)'; g.beginPath(); g.ellipse(cx - r * .5, cy - r * .35, r * .13, r * .28, .5, 0, 6.2832); g.fill(); g.restore();
        body(); g.strokeStyle = '#120616'; g.lineWidth = Math.max(2, r * .09); g.lineJoin = 'round'; g.stroke(); d.line([cx, cy - r * .7, cx + r * .08, cy - r * 1.2], '#120616', r * .13); g.beginPath(); g.moveTo(cx + r * .07, cy - r * .98); g.quadraticCurveTo(cx + r * .3, cy - r * 1.5, cx + r * .8, cy - r * 1.32); g.quadraticCurveTo(cx + r * .6, cy - r * .92, cx + r * .07, cy - r * .98); g.fillStyle = P5.gr; g.fill(); g.lineWidth = 2; g.stroke(); g.globalAlpha = 1;
      }
      x.sky(P5.bl, W * .2, H * .5, W * .6, '#060b22'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H, 2.2 * s[3], P5.iv, .2 + .25 * Math.sin(a.t * 1.4 + s[2])); }); x.off();
      var ox = nar ? W * .13 : W * .15, oy = Y(.03), or = u * (nar ? .1 : .13), ex = X(-.36), ey = Y(-.02), ax = X(.03), ay = Y(.14), ar = u * .145;
      function head(){ g.beginPath(); [[-.18, .62], [-.17, .47], [-.33, .46], [-.385, .4], [-.37, .32], [-.4, .285], [-.375, .245], [-.415, .2], [-.4, .15], [-.5, .1], [-.49, .06], [-.42, -.04], [-.42, -.12], [-.425, -.24]].forEach(function(p, m, A){ if (!m) g.moveTo(X(p[0]), Y(p[1])); else { var q = A[m + 1] || p; g.quadraticCurveTo(X(p[0]), Y(p[1]), X((p[0] + q[0]) / 2), Y((p[1] + q[1]) / 2)); } });
      g.bezierCurveTo(X(-.4), Y(-.52), X(.5), Y(-.6), X(.5), Y(-.1)); g.bezierCurveTo(X(.5), Y(.14), X(.33), Y(.24), X(.34), Y(.62)); g.closePath(); }
      head();
      var k = g.createLinearGradient(X(-.4), 0, X(.5), H); k.addColorStop(0, '#2a62d6'); k.addColorStop(1, '#123072'); g.fillStyle = k; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(5,10,40,.32)'; g.beginPath(); g.ellipse(X(.62), Y(.2), u * .42, u * .8, .1, 0, 6.2832); g.fill();
      var kk = g.createRadialGradient(ax, ay - u * .1, 0, ax, ay - u * .1, u * .44); kk.addColorStop(0, '#081133'); kk.addColorStop(.8, 'rgba(8,17,51,.85)'); kk.addColorStop(1, 'rgba(8,17,51,0)'); g.fillStyle = kk; g.fillRect(0, 0, W, H); g.restore(); head(); g.strokeStyle = '#040818'; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke(); g.strokeStyle = rgba(P5.iv, .55); g.lineWidth = 1.4; g.stroke();
      g.beginPath(); g.moveTo(ex - u * .045, ey); g.quadraticCurveTo(ex + u * .01, ey - u * .055, ex + u * .075, ey + u * .005); g.quadraticCurveTo(ex + u * .01, ey + u * .045, ex - u * .045, ey); g.fillStyle = P5.iv; g.fill(); g.strokeStyle = '#040818'; g.lineWidth = 2.4; g.stroke(); d.dot(ex - u * .008, ey - u * .003, u * .024, '#040818'); d.line([ex - u * .05, ey - u * .085, ex + u * .015, ey - u * .105, ex + u * .08, ey - u * .08], '#040818', 4);
      x.on(); for (i = 0; i < 5; i++) { var q = [], sp = (i - 2) / 2; for (j = 0; j <= 30; j++) { var v = j / 30; q.push(mix(ox + or * .9, ex - u * .05, v), mix(oy + sp * or * .75, ey, v) + Math.sin(v * 9 - a.t * 4 + i) * 2.5 * (1 - v)); } d.line(q, rgba(P5.re, .3), 2); for (j = 0; j < 2; j++) { var w = (a.t * .45 + i * .21 + j / 2) % 1, n = Math.floor(w * 30); x.spark(q[n * 2], q[n * 2 + 1], 7, P5.re, .9); x.spark(q[n * 2], q[n * 2 + 1], 3, P5.iv, .9); } }
      for (i = 0; i < 6; i++) { w = (a.t * .45 + i / 6) % 1; x.spark(mix(ex + u * .08, ax - ar * .8, w), mix(ey, ay, w * w), 7, P5.re, (.35 + .5 * on) * Math.sin(w * 3.14)); } x.off();
      apple(ox, oy, or, P5.re, 1);
      if (on > .01) { x.on(); x.spark(ax, ay, ar * (2.5 + .15 * Math.sin(a.t * 3)), P5.re, .95 * on); for (i = 0; i < 16; i++) { var th = i * .3927 + a.t * .12, r0 = ar * 1.32, r1 = ar * (1.55 + .16 * Math.sin(a.t * 3 + i * 2) + .5 * fl); d.line([ax + Math.cos(th) * r0, ay + Math.sin(th) * r0, ax + Math.cos(th) * r1, ay + Math.sin(th) * r1], rgba(P5.ye, .85 * on), 2.2); } x.off(); }
      if (on < .99) { for (i = 0; i < 9; i++) { apple(ax + Math.sin(a.t * 1.3) * 2, ay, ar * (1.22 - i * .075), '#a5525e', .13 * (1 - on), 1); } x.spark(ax + ar * .4, ay - ar * 1.2, ar * .5, P5.gr, .35 * (1 - on)); }
      if (on > .01) apple(ax, ay, ar * (1 + .08 * fl), P5.re, on);
      var fs = nar ? 11.5 : 14, tx = a.L('내가 빨강을 보고 있다', "I'm seeing red"); g.font = '600 ' + fs + 'px ' + FONT; var bw = g.measureText(tx).width + 20, bh = fs + 15, bx = X(.04), by = mix(Y(-.4), Y(-.27), drop) - gone * u * .1 + Math.sin(a.t * 1.7) * 1.5 * (1 - on);
      if (show > .01) {
        var tip = mix(by + bh / 2 + 4, ay - ar * 1.02, ease((t - 2.3) / 1.1)); g.globalAlpha = show; x.on(); x.neon([bx, by + bh / 2, bx, tip], P5.ye, 2.4); x.spark(bx, tip, 12 + 14 * fl, P5.ye, 1); if (on > .01) { g.globalAlpha = show; for (i = 0; i < 2; i++) { var s0 = i ? 1 : -1, arc = []; for (j = 0; j <= 20; j++) { th = -1.5708 + s0 * j / 20 * 2.6 * on; arc.push(ax + Math.cos(th) * ar * 1.2, ay + Math.sin(th) * ar * 1.2); } x.neon(arc, P5.ye, 2.2, show); } } x.off();
        g.globalAlpha = show; d.box(bx - bw / 2, by - bh / 2, bw, bh, bh / 2, P5.ye, '#040818', 3); d.txt(tx, bx, by + 1, { a: 'center', b: 1, s: fs, c: '#0a1030' }); g.globalAlpha = 1;
      }
    } };
  };

  // 05_4 겪는 나와 엮는 나를 뒤에서 함께 알아차리는 배경자아
  S.selves = function(a){
    var x = lux(a), ST = starry(110, 91), CO = [P5.ye, P5.bl, P5.gr, P5.iv], IN = starry(130, 14);
    return { warm: 8.2, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, i, j, m, p, v, id, nar = W < 480, s = Math.min(H * .135, W * .085), ex = W * .73, mx = W * .4, fy = H * .87, yL = fy - s * .55, R = H * .19, bx = W * .565, by = H * .25, wv = (a.t / 3.6) % 1, br = Math.exp(-Math.pow((wv - .52) / .17, 2)), sp = W * .092, ph = a.t * .32, n0 = Math.floor(ph), fr = ph - n0, sz = s * .92;
      function bust(cx, cy, r, wd){ g.beginPath(); g.moveTo(cx - wd, cy + r * 3.2); g.bezierCurveTo(cx - wd, cy + r * 1.7, cx - r * .55, cy + r * 1.75, cx - r * .42, cy + r * .85); g.bezierCurveTo(cx - r * 1.25, cy + r * .3, cx - r * 1.05, cy - r * 1.15, cx, cy - r * 1.15); g.bezierCurveTo(cx + r * 1.05, cy - r * 1.15, cx + r * 1.25, cy + r * .3, cx + r * .42, cy + r * .85); g.bezierCurveTo(cx + r * .55, cy + r * 1.75, cx + wd, cy + r * 1.7, cx + wd, cy + r * 3.2); g.closePath(); }
      function big(){ g.beginPath(); g.moveTo(bx - W * .43, H + 9); g.bezierCurveTo(bx - W * .42, H * .5, bx - R * .7, H * .56, bx - R * .42, by + R * .85); g.bezierCurveTo(bx - R * 1.25, by + R * .3, bx - R * 1.05, by - R * 1.15, bx, by - R * 1.15); g.bezierCurveTo(bx + R * 1.05, by - R * 1.15, bx + R * 1.25, by + R * .3, bx + R * .42, by + R * .85); g.bezierCurveTo(bx + R * .7, H * .56, bx + W * .4, H * .5, bx + W * .41, H + 9); g.closePath(); }
      function card(cx, cy, q){
        var h = sz * .5; d.box(cx - h, cy - h * .95, h * 2, h * 1.9, 3, P5.iv, '#040818', 2.4); g.save(); g.beginPath(); g.rect(cx - h * .78, cy - h * .73, h * 1.56, h * 1.46); g.clip(); g.fillStyle = ['#2a62d6', '#0f2660', '#ffcf3a', '#137a50'][q]; g.fillRect(cx - h, cy - h, h * 2, h * 2);
        if (q === 0) { d.dot(cx, cy + h * .2, h * .42, P5.ye); g.fillStyle = '#0f2660'; g.fillRect(cx - h, cy + h * .25, h * 2, h); }
        else if (q === 1) { d.dot(cx + h * .1, cy - h * .05, h * .4, P5.iv); d.dot(cx + h * .3, cy - h * .15, h * .36, '#0f2660'); }
        else if (q === 2) { g.beginPath(); g.moveTo(cx - h, cy + h); g.lineTo(cx - h * .2, cy - h * .45); g.lineTo(cx + h * .25, cy + h * .25); g.lineTo(cx + h * .5, cy - h * .1); g.lineTo(cx + h, cy + h); g.closePath(); g.fillStyle = '#137a50'; g.fill(); g.strokeStyle = '#040818'; g.lineWidth = 1.6; g.stroke(); }
        else { d.box(cx - h * .4, cy, h * .8, h * .8, 0, P5.iv, '#040818', 1.6); g.beginPath(); g.moveTo(cx - h * .6, cy + 1); g.lineTo(cx, cy - h * .52); g.lineTo(cx + h * .6, cy + 1); g.closePath(); g.fillStyle = P5.ye; g.fill(); g.stroke(); }
        g.restore(); d.dot(cx, cy - h * .95, 2.6, '#040818');
      }
      x.sky(P5.bl, bx, H * .3, W * .6, '#040817'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, q[1] * H, 2.2 * q[3], P5.iv, .2 + .3 * Math.sin(a.t * 1.5 + q[2])); }); x.off();
      big(); var k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, '#2f6fe4'); k.addColorStop(.5, '#1b429c'); k.addColorStop(1, '#0e2259'); g.fillStyle = k; g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(4,9,40,.3)'; g.beginPath(); g.ellipse(bx + R * 1.05, by + R * .1, R * .62, R * 1.5, .12, 0, 6.2832); g.fill();
      x.on(); IN.forEach(function(q){ if (q[1] > .44) x.spark(q[0] * W, q[1] * H, 3.4 * q[3], P5.iv, .35 + .4 * Math.sin(a.t + q[2])); }); [mx, ex].forEach(function(c){ x.spark(c, fy - s * 1.3, s * (3.1 + .35 * br), P5.iv, .34 + .16 * br); }); for (i = 0; i < 3; i++) d.ring(bx, by, Math.max(.01, wv - i * .045) * W * .62, rgba(P5.iv, (.5 - i * .14) * Math.sin(wv * 3.1416)), 5 - i); x.off(); g.restore();
      x.on(); big(); g.strokeStyle = rgba(P5.iv, .14 + .12 * br); g.lineWidth = 12; g.stroke(); x.off(); g.strokeStyle = '#040818'; g.lineWidth = 6; g.stroke(); g.strokeStyle = P5.iv; g.lineWidth = 2; g.stroke();
      [[-1, mx], [1, ex]].forEach(function(o){
        var px = bx + o[0] * R * .36, py = by + R * .02, q = R * .23; x.on(); x.spark(px, py, R * (.5 + .12 * br), P5.iv, .4 + .25 * br); x.off();
        g.beginPath(); g.moveTo(px - q, py); g.quadraticCurveTo(px, py - q * .75, px + q, py); g.quadraticCurveTo(px, py + q * .95, px - q, py); g.fillStyle = P5.iv; g.fill(); g.save(); g.clip(); d.dot(px + o[0] * q * .1, py + q * .12, q * .36, '#0b1a4a'); g.restore(); g.beginPath(); g.moveTo(px - q * 1.1, py); g.quadraticCurveTo(px, py - q * .8, px + q * 1.1, py); g.strokeStyle = '#040818'; g.lineWidth = Math.max(2, R * .05); g.stroke();
      });
      function pt(c){ if (c > ex) { m = (c - ex) / (W - ex); return [c, yL - Math.sin(m * 5 + a.t) * H * .035 * m - m * H * .05]; } if (c > mx) { m = (c - mx) / (ex - mx); return [c, yL + Math.sin(m * 3.1416) * H * .03]; } var o = mx - c, w = ((ex - c) / sp - fr) % 1; return [c, yL - s * .55 * ease(o / s) + Math.sin(w * 3.1416) * H * .03 * ease(o / s)]; }
      var th = []; for (i = 0; i <= 160; i++) { p = pt(ex * i / 160); th.push(p[0], p[1]); } x.on(); x.neon(th, P5.gr, 2.2);
      for (i = -5; i < 14; i++) { v = ex - (i + fr) * sp; if (v < mx || v > W + 14) continue; p = pt(v); id = (((n0 - i) % 4) + 4) % 4; if (v > ex) for (j = 1; j < 7; j++) { m = pt(v + j * sp * .11); x.spark(m[0], m[1], s * (.42 - j * .045), CO[id], .7 - j * .09); } x.spark(p[0], p[1], s * .55, CO[id], v > ex ? 1 : .6); }
      x.off();
      for (i = -5; i < 14; i++) { v = ex - (i + fr) * sp; if (v < -sz || v > W + 14) continue; p = pt(v); id = (((n0 - i) % 4) + 4) % 4; if (v < mx) { card(p[0], p[1] + sz * .47 * ease((mx - v) / s), id); continue; } d.dot(p[0], p[1], s * .19 + 2, '#040818'); d.dot(p[0], p[1], s * .19, CO[id]); d.dot(p[0] - s * .06, p[1] - s * .06, s * .055, '#ffffff'); }
      [[ex, P5.ye, '#b97f12', 1], [mx, P5.gr, '#137a50', 0]].forEach(function(o){
        var cx = o[0], cy = fy - s * 2.05; x.on(); bust(cx, cy, s * .64, s * .86); g.strokeStyle = rgba(P5.iv, .12 + .3 * br); g.lineWidth = 16; g.stroke(); g.strokeStyle = rgba(P5.iv, .2 + .6 * br); g.lineWidth = 8; g.stroke(); x.off(); bust(cx, cy, s * .64, s * .86); g.fillStyle = o[1]; g.fill(); g.save(); g.clip(); g.fillStyle = o[2]; g.beginPath(); g.ellipse(cx + s * .82, cy + s * .8, s * .62, s * 2, .1, 0, 6.2832); g.fill(); g.restore(); bust(cx, cy, s * .64, s * .86); g.strokeStyle = '#040818'; g.lineWidth = 3; g.stroke();
        [-1, 1].forEach(function(e){ var px = cx + e * s * .22 + (o[3] ? s * .08 : -s * .1), py = cy; if (o[3]) { d.dot(px, py, s * .125, '#ffffff'); d.dot(px + s * .035, py, s * .07, '#040818'); } else { g.beginPath(); g.arc(px, py - s * .04, s * .11, .3, 2.84); g.strokeStyle = '#040818'; g.lineWidth = 2; g.stroke(); } });
      });
      var ag = (fr + 1 - s * .75 / sp + 1) % 1, hc = CO[(((n0 + (fr + 1 - s * .75 / sp >= 1 ? 1 : 0)) % 4) + 4) % 4], hx = ex + s * .5, hb = 1 - ag; x.on(); x.spark(hx, yL, s * (.4 + .7 * hb), hc, hb); for (i = 0; i < 8; i++) { m = i * .785 + .3; d.line([hx + Math.cos(m) * s * (.25 + .6 * ag), yL + Math.sin(m) * s * (.25 + .6 * ag), hx + Math.cos(m) * s * (.4 + .75 * ag), yL + Math.sin(m) * s * (.4 + .75 * ag)], rgba(P5.iv, hb), 2.2); } x.off();
      var fs = nar ? 12 : 14; d.txt(a.L('경험자아', 'Experiencing self'), ex, H - 14, { a: 'center', b: 1, s: fs, c: '#ffffff' }); d.txt(a.L('기억자아', 'Remembering self'), mx, H - 14, { a: 'center', b: 1, s: fs, c: '#ffffff' }); d.txt(a.L('배경자아', 'Background self'), bx - R * 1.25, by - R * .5, { a: 'right', b: 1, s: fs, c: '#ffffff' });
    } };
  };

  // 05_5 참이든 거짓이든 움직이지 않는 좌표
  S.still = function(a){
    var x = lux(a), ST = starry(80, 61), LEN = 7;
    return { h: 300, warm: 9.4, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, cw = W / 2, t = a.t % LEN, on = ease(t / .8) - ease((t - 3.5) / .8), mv = ease((t - .4) / .8) - ease((t - 3.9) / .8), hit = t % 3.5, k = H / 340, ay = H - 66, sy = ay - 52 * k, c0 = '#07102a', i;
      x.sky(P5.bl, W / 2, H * .5, W * .6, '#070d22');
      x.on(); ST.forEach(function(q){ x.spark(q[0] * W, q[1] * (sy - 10), 2.6 * q[3], P5.iv, .3 + .25 * Math.sin(a.t * 1.3 + q[2])); }); x.off();
      function seat(px, py, s, al){
        g.save(); g.globalAlpha = al; g.translate(px, py); g.scale(s, s); g.lineJoin = 'round';
        g.beginPath(); g.ellipse(0, 7, 38, 8, 0, 0, 6.2832); g.fillStyle = P5.bl; g.fill(); g.strokeStyle = c0; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.moveTo(-32, 2); g.quadraticCurveTo(-30, -11, -9, -13); g.lineTo(9, -13); g.quadraticCurveTo(30, -11, 32, 2); g.quadraticCurveTo(0, 11, -32, 2); g.fillStyle = '#c9302a'; g.fill(); g.stroke();
        g.beginPath(); g.moveTo(-11, -8); g.lineTo(-15, -40); g.quadraticCurveTo(0, -49, 15, -40); g.lineTo(11, -8); g.closePath(); g.fillStyle = P5.re; g.fill(); g.stroke();
        [-1, 1].forEach(function(m){ d.line([m * 14, -37, m * 23, -20, m * 21, -7], c0, 10); d.line([m * 14, -37, m * 23, -20, m * 21, -7], P5.re, 5.5); d.dot(m * 21, -6, 3.6, P5.iv); });
        d.dot(0, -56, 12, c0); d.dot(0, -56, 9.8, P5.iv); g.restore();
      }
      function stand(px, py, s, al){
        g.save(); g.globalAlpha = al; g.translate(px, py); g.scale(s, s);
        [[c0, 11], ['#c9302a', 6.5]].forEach(function(q){ d.line([-6, -30, -8, 7], q[0], q[1]); d.line([6, -30, 8, 7], q[0], q[1]); });
        g.beginPath(); g.moveTo(-10, -27); g.lineTo(-14, -60); g.quadraticCurveTo(0, -68, 14, -60); g.lineTo(10, -27); g.closePath(); g.fillStyle = P5.re; g.fill(); g.strokeStyle = c0; g.lineWidth = 3; g.stroke();
        [-1, 1].forEach(function(m){ d.line([m * 14, -57, m * 19, -42, m * 17, -28], c0, 9); d.line([m * 14, -57, m * 19, -42, m * 17, -28], P5.re, 5); });
        d.dot(0, -76, 12, c0); d.dot(0, -76, 9.8, P5.iv); g.restore();
      }
      [0, 1].forEach(function(n){
        var cx = cw * (n + .5), hw = cw * .4, col = n ? P5.gr : P5.ye, hy = sy - 50 * k, bx = n ? cx + mix(-.6, .6, mv) * hw : cx, fl = clamp(1 - hit / 1.1, 0, 1);
        g.save(); g.beginPath(); g.rect(cw * n, 0, cw, H); g.clip();
        if (!n) {
          var sx = mix(cx + hw * .82, cx, on), yy = mix(sy - 104 * k, hy, on), R = mix(15, 50, on) * k;
          x.on(); x.spark(sx, yy, R * 2.7, P5.ye, mix(.25, .75, on)); for (i = 0; i < 24; i++) { var th = i * .2618 + a.t * .12, l = R * (1.5 + .2 * Math.sin(a.t * 2 + i * 1.7)); d.line([sx + Math.cos(th) * R * 1.18, yy + Math.sin(th) * R * 1.18, sx + Math.cos(th) * l, yy + Math.sin(th) * l], rgba(P5.ye, mix(.35, .9, on)), 2 * k); } x.off();
          d.dot(sx, yy, R + 2.5, c0); d.dot(sx, yy, R, on > .5 ? P5.ye : '#d9ab2c'); d.dot(sx, yy, R * .74, '#ffe07a');
          if (on < .98) { g.globalAlpha = 1 - on; d.ring(cx, hy, 50 * k, rgba(P5.iv, .5), 1.5); g.globalAlpha = 1; }
        } else {
          x.on(); for (i = 0; i < 4; i++) { var u = (i / 4 + a.t * .22) % 1; d.ring(cx, sy - 28 * k, (16 + 74 * u) * k, rgba(P5.gr, on * Math.sin(u * 3.1416) * .9), 2.4 * k); } x.spark(cx, sy - 28 * k, 82 * k, P5.gr, .6 * on); x.off();
        }
        var sq = n ? .8 + .2 * Math.min(1, Math.abs(on - .5) * 2) : 1; g.save(); g.translate(0, sy + 8 * k); g.scale(1, sq); g.translate(0, -sy - 8 * k); (n && on < .5 ? stand : seat)(cx, sy, k, 1); g.restore();
        x.on(); d.line([cx - hw * 1.1, ay, cx + hw * 1.1, ay], rgba(P5.bl, .3), 9); x.off(); d.arrow(cx - hw * 1.1, ay, cx + hw * 1.16, ay, '#8fbcff', 2.6);
        for (i = -5; i <= 5; i++) d.line([cx + i * hw * .2, ay - 4, cx + i * hw * .2, ay + 4], 'rgba(143,188,255,.7)', 1.4);
        x.on(); if (fl > 0) { var pu = ease(hit / .42), px = n ? mix(cx, bx, pu) : cx; x.spark(px, mix(sy + 12, ay, pu), 17, col, 1 - ease((hit - .38) / .25)); if (hit > .4) { var rr = (hit - .4) / .7; d.ring(bx, ay, 10 + 13 * rr, rgba(col, clamp(1 - rr, 0, 1)), 2); } }
        if (n) { x.neon([cx - .6 * hw, ay, bx, ay], P5.gr, 3, .9); [-.6, .6].forEach(function(q){ d.ring(cx + q * hw, ay, 11, rgba(P5.gr, .9), 2); }); } else d.ring(cx, ay, 15 + Math.sin(a.t * 2), rgba(P5.ye, .9), 2);
        x.spark(bx, ay, 32, col, .85); x.off(); d.dot(bx, ay, 9.5, c0); d.dot(bx, ay, 7.4, col); d.dot(bx - 2, ay - 2.4, 2.4, '#ffffff');
        g.restore();
        d.txt(n ? a.L('수행', 'Practice') : a.L('브라흐만과 하나', 'One with Brahman'), cw * n + 14, 20, { c: '#ffffff', b: 1, s: 14.5 });
        var T = n ? a.L('한다|안 한다', 'Yes|No').split('|') : a.L('참|거짓', 'True|False').split('|');
        T.forEach(function(s, j){ var v = j ? 1 - on : on, X = cw * n + 14 + j * a.L(46, 50); d.txt(s, X, 43, { s: 14, b: 1, c: v > .5 ? n ? '#6ff0b4' : P5.ye : '#7d90b8' }); });
        if (n) { d.txt(T[1], cx - .6 * hw, ay + 24, { a: 'center', s: 12.5, c: mv < .5 ? '#ffffff' : '#a9bbd8', b: 1 }); d.txt(T[0], cx + .6 * hw, ay + 24, { a: 'center', s: 12.5, c: mv > .5 ? '#ffffff' : '#a9bbd8', b: 1 }); } else d.txt(a.L('참이든 거짓이든', 'True or false'), cx, ay + 24, { a: 'center', s: 12.5, c: '#ffffff', b: 1 });
      });
      d.line([cw, 12, cw, H - 34], rgba(P5.iv, .16), 1);
      d.txt(a.L('현안 대응의 축', 'Axis of handling the matter at hand'), cw, H - 15, { a: 'center', s: 12.5, c: '#a9c8ff' });
    } };
  };

  // 05_5 쌓아서 얻는 것과 알아보는 것의 두 예측
  S.onset = function(a){
    var x = lux(a), ST = starry(70, 67), LEN = 11, N = 13, AT = 3, SH = [0, 0, 0, 1, .3, .88, .42, .94, .66, .97, .9, 1, 1];
    return { h: 330, warm: 7.6, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % LEN, p = clamp((t - .3) / 6.6, 0, 1) * N - .5, out = 1 - ease((t - 9.7) / 1.1), x0 = W * .07, dx = W * .86 / (N - 1), lh = (H - 30) / 2, c0 = '#060c20', i;
      g.fillStyle = '#070d22'; g.fillRect(0, 0, W, H);
      [0, 1].forEach(function(n){
        var top = n * lh, gy = top + lh - 17, ph = lh * .28, col = n ? P5.ye : P5.gr, wx = x0 + p * dx;
        function lit(j){ var v = n ? SH[j] : Math.pow((j + .6) / (N - .4), 1.35), f = ease((p - j + .45) / .5); if (n && j > AT && j < 11) v = clamp(v + (1 - v) * .35 * Math.sin(a.t * (9 - j * .5) + j * 2), 0, 1); return v * f * out; }
        g.save(); g.beginPath(); g.rect(0, top, W, lh); g.clip();
        var q = g.createLinearGradient(0, top, 0, gy); q.addColorStop(0, '#0a1233'); q.addColorStop(1, '#1b3f8f'); g.fillStyle = q; g.fillRect(0, top, W, lh);
        x.on(); ST.forEach(function(s){ x.spark(s[0] * W, top + s[1] * lh * .7, 2.4 * s[3], P5.iv, .3 + .25 * Math.sin(a.t * 1.2 + s[2] + n)); }); x.off();
        g.beginPath(); g.moveTo(-4, gy); for (i = 0; i <= 24; i++) g.lineTo(i / 24 * W, gy - lh * (.13 + .07 * Math.sin(i * .9 + n * 2) + .04 * Math.sin(i * 2.3))); g.lineTo(W + 4, gy); g.fillStyle = '#102a66'; g.fill(); g.strokeStyle = c0; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = '#0b1838'; g.fillRect(0, gy, W, lh); d.line([0, gy, W, gy], c0, 3);
        for (i = 0; i < N; i++) {
          var X = x0 + i * dx, b = lit(i), r = Math.min(9, dx * .3), y = gy - ph;
          x.on(); if (b > .01) { x.spark(X, y, dx * 1.75 * (.45 + .55 * b), col, b * .95); g.save(); g.translate(X, gy + 3); g.scale(1, .22); x.spark(0, 0, dx * 1.2, col, b * .9); g.restore(); } x.off();
          d.line([X, gy, X, y + r], c0, 5); d.line([X, gy, X, y + r], '#5d79b8', 2); d.line([X - 5, gy, X + 5, gy], '#5d79b8', 3);
          d.dot(X, y, r + 2.2, c0); d.dot(X, y, r, '#27407c'); d.ring(X, y, r - .8, rgba(col, .8 * (n ? SH[i] : Math.pow((i + .6) / (N - .4), 1.35))), 1.6); g.globalAlpha = b; d.dot(X, y, r, col); d.dot(X, y, r * .6, '#ffffff'); g.globalAlpha = 1; d.line([X - r * .8, y - r - 1.5, X + r * .8, y - r - 1.5], '#5d79b8', 2.6);
        }
        if (n) { var e = p - AT + .3, X3 = x0 + AT * dx, y3 = gy - ph; if (e > 0) { x.on(); var bu = clamp(e / 2.2, 0, 1), s2 = .55 + .45 * (1 - bu); for (i = 0; i < 18; i++) { var th = i * .34907 + .1, l0 = 14, l1 = 14 + 15 * ease(e * 2) * (.75 + .25 * Math.sin(a.t * 3 + i * 2)); d.line([X3 + Math.cos(th) * l0, y3 + Math.sin(th) * l0, X3 + Math.cos(th) * l1, y3 + Math.sin(th) * l1], rgba(P5.ye, s2 * out), 1.8); } if (bu < 1) { d.ring(X3, y3, 12 + bu * 24, rgba(P5.iv, (1 - bu) * .9), 2.5); g.beginPath(); g.ellipse(X3, gy + 2, 14 + bu * W * .24, 3 + bu * 11, 0, 0, 6.2832); g.strokeStyle = rgba(P5.ye, 1 - bu); g.lineWidth = 3; g.stroke(); x.spark(X3, y3, 46 * (1 - bu) + 18, '#ffffff', .8 * (1 - bu)); } x.off(); } }
        var ex = wx + ease((t - 7.1) / 1.6) * (W - x0 - (N - .5) * dx + 30) - (1 - ease(t / .6)) * W * .1, w = Math.sin(a.t * 9) * 4.5, fy = gy + 9, al = ease((ex + 12) / 14); g.globalAlpha = al;
        [[c0, 7], ['#c9302a', 3.4]].forEach(function(z){ d.line([ex, fy - 11, ex - w, fy], z[0], z[1]); d.line([ex, fy - 11, ex + w, fy], z[0], z[1]); }); d.line([ex, fy - 21, ex, fy - 11], c0, 11); d.line([ex, fy - 21, ex, fy - 11], P5.re, 7); d.dot(ex, fy - 29, 6.4, c0); d.dot(ex, fy - 29, 4.8, P5.iv); g.globalAlpha = 1;
        g.restore();
        d.txt(n ? a.L('알아보는 것이라면', 'If it is recognized') : a.L('쌓아서 얻는 것이라면', 'If it is built up'), 14, top + 19, { c: '#ffffff', b: 1, s: 14.5 });
        if (n) { g.globalAlpha = .8 + .2 * ease((p - AT + .3) * 2) * out; d.txt(a.L('알아본 그때', 'Recognition'), x0 + AT * dx, gy - ph - 43, { a: 'center', s: 12.5, b: 1, c: P5.ye }); g.globalAlpha = 1; }
      });
      d.line([0, lh, W, lh], c0, 4);
      d.txt(a.L('수행한 기간', 'Length of practice'), 14, H - 14, { s: 12.5, c: '#c4d6f7' }); d.arrow(a.L(92, 134), H - 14, W - 14, H - 14, '#8fbcff', 2);
    } };
  };

  // 05_6 되돌려도 나아가지 않는 핸들링
  S.restore = function(a){
    var x = lux(a), ST = starry(90, 71), ONE = 3, M = 4, LEN = ONE * M + 1.2, DIR = [[-.5, -.92], [.42, .8], [-.95, -.2], [.12, -1]], R = rng(9), FL = [], i;
    for (i = 0; i < 16; i++) FL.push([R(), R(), R()]);
    return { h: 280, warm: 11.75, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % LEN, n = Math.min(M - 1, Math.floor(t / ONE)), u = t >= ONE * M ? ONE : t - n * ONE, fade = 1 - ease((t - ONE * M - .2) / .9), c0 = '#060c20', k = H / 340, A = [W * .05, H * .77], B = [W * .88, H * .33], NT = 8, HM = 3, i, j;
      function ax(v){ return [mix(A[0], B[0], v / NT), mix(A[1], B[1], v / NT)]; }
      var h = ax(HM), amp = H * (W < 480 ? .3 : .36);
      function path(m, s){ var D = DIR[m], q = Math.sin(s * 3.1416), o = Math.sin(s * 6.2832) * .24; return [h[0] + (D[0] * q - D[1] * o) * amp, h[1] + (D[1] * q + D[0] * o) * amp]; }
      var s = u < 1 ? .5 * (1 - Math.pow(1 - u, 2.4)) : u < 1.3 ? .5 : .5 + .5 * ease((u - 1.3) / 1), out = u < 1.3, P = path(n, s), fire = clamp(u * 3, 0, 1) * (1 - ease((u - 1.3) / .8)), pull = ease((u - 1.1) / .25) * (1 - ease((u - 2.2) / .25)), land = clamp((u - 2.25) / .7, 0, 1);
      x.sky(P5.bl, W * .85, H * .25, W * .75, '#070d22'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, q[1] * H, 2.5 * q[3], P5.iv, .3 + .25 * Math.sin(a.t * 1.3 + q[2])); }); x.off();
      d.line([A[0] - W * .1, A[1] + H * .0518, B[0], B[1]], c0, 13 * k + 3); d.line([A[0] - W * .1, A[1] + H * .0518, B[0], B[1]], '#23479c', 11 * k); x.on(); x.neon([A[0] - W * .1, A[1] + H * .0518, B[0], B[1]], '#7fb0ff', 2, .8); x.off();
      for (i = 0; i < NT; i++) { var q = ax(i), nx = .3 * k * 12, ny = 12 * k; d.line([q[0] - nx, q[1] - ny, q[0] + nx, q[1] + ny], c0, 6); d.line([q[0] - nx, q[1] - ny, q[0] + nx, q[1] + ny], i === HM ? P5.gr : '#a8c6ff', 2.6); }
      x.on(); x.spark(B[0], B[1], 74 * k, P5.ye, .7 + .1 * Math.sin(a.t * 2)); for (i = 0; i < 12; i++) { var th = i * .5236 + a.t * .15; d.line([B[0] + Math.cos(th) * 25 * k, B[1] + Math.sin(th) * 25 * k, B[0] + Math.cos(th) * 36 * k, B[1] + Math.sin(th) * 36 * k], rgba(P5.ye, .7), 2); } x.off();
      g.beginPath(); for (i = 0; i < 10; i++) { var tq = i * .62832 - 1.5708, l = (i % 2 ? 9 : 20) * k; g.lineTo(B[0] + Math.cos(tq) * l, B[1] + Math.sin(tq) * l); } g.closePath(); g.fillStyle = P5.ye; g.fill(); g.strokeStyle = c0; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke();
      x.on(); for (j = 0; j <= n; j++) { var end = j < n ? 1 : s, Q = [], Z = []; for (i = 0; i <= 40; i++) { var v = i / 40; if (v > end + .0001) break; var o = path(j, v); if (v <= .5) Q.push(o[0], o[1]); if (v >= .5) Z.push(o[0], o[1]); } var al = (j < n ? .55 : 1) * fade; if (Q.length > 3) x.neon(Q, P5.re, 2.2, al); if (Z.length > 3) x.neon(Z, P5.gr, 2.2, al); }
      if (pull > 0) { x.neon([h[0], h[1], P[0], P[1]], '#7fd0ff', 3.2, pull); for (i = 0; i < 9; i++) { var f = (i / 9 + a.t * 1.6) % 1; x.spark(mix(h[0], P[0], f), mix(h[1], P[1], f), 9, '#ffffff', pull * .9); } }
      d.ring(h[0], h[1], 24 * k, rgba(P5.gr, .95), 2.6); x.spark(h[0], h[1], 46 * k, P5.gr, .4); if (land > 0 && land < 1) { d.ring(h[0], h[1], (24 + 52 * land) * k, rgba(P5.gr, 1 - land), 3); }
      x.spark(P[0], P[1], 58 * k, fire > .05 ? P5.re : P5.iv, fire > .05 ? .75 * fire : .35); x.off();
      function house(px, py, z){
        g.save(); g.translate(px, py); g.scale(z, z); g.lineJoin = 'round'; g.strokeStyle = c0; g.lineWidth = 3;
        g.beginPath(); g.rect(-14, -6, 28, 20); g.fillStyle = P5.iv; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-20, -5); g.lineTo(0, -22); g.lineTo(20, -5); g.closePath(); g.fillStyle = P5.bl; g.fill(); g.stroke();
        g.fillStyle = '#1c3a86'; g.fillRect(-9, 2, 7, 12); g.fillStyle = P5.ye; g.fillRect(2, 0, 8, 7); g.restore();
      }
      if (fire > .02) [[P5.re, 1], ['#ff8a2e', .74], [P5.ye, .46]].forEach(function(z, m){
        g.beginPath(); g.moveTo(P[0] - 25 * k * z[1], P[1] + 12 * k); for (var b = 0; b < 5; b++) { var bx = P[0] + (b - 2) * 11 * k * z[1], th = (30 + [6, 20, 32, 18, 8][b] + 7 * Math.sin(a.t * 11 + b * 2.1 + m)) * k * z[1] * fire; g.quadraticCurveTo(bx - 7 * k * z[1], P[1] - th * .55, bx + Math.sin(a.t * 7 + b) * 3 * k, P[1] - th); g.quadraticCurveTo(bx + 3 * k * z[1], P[1] - th * .6, bx + 5.5 * k * z[1], P[1] - th * .42); } g.quadraticCurveTo(P[0] + 30 * k * z[1], P[1] - 6 * k, P[0] + 25 * k * z[1], P[1] + 12 * k); g.closePath(); g.globalAlpha = Math.min(1, fire * fire * 2); if (!m) { g.strokeStyle = c0; g.lineWidth = 4; g.stroke(); } g.fillStyle = z[0]; g.fill(); g.globalAlpha = 1;
      });
      house(P[0], P[1], k * 1.12);
      if (fire > .02) FL.forEach(function(q){ var v = (q[2] + a.t * (1.1 + q[1] * .7)) % 1, r = (1 - v) * 3.4 * k * fire, fx = P[0] + (q[0] - .5) * 36 * k + Math.sin(a.t * 6 + q[1] * 9) * 3 * v, fy = P[1] + (-22 - v * 50) * k; g.globalAlpha = fire; d.dot(fx, fy, r, v < .35 ? P5.ye : v < .65 ? '#ff8a3a' : P5.re); g.globalAlpha = 1; });
      d.txt(a.L('목적', 'Purpose'), B[0], B[1] - 48 * k, { a: 'center', s: 14, b: 1, c: P5.ye });
      d.txt(a.L('핸들링', 'Handling'), 14, 20, { s: 14.5, b: 1, c: '#ffffff' }); var tx = 22 + g.measureText(a.L('핸들링', 'Handling')).width;
      for (j = 0; j < M; j++) { var dn = j < n || j === n && u > 2.25; x.on(); if (dn) x.spark(tx + 4 + j * 18, 20, 13, P5.gr, .8 * fade); x.off(); d.ring(tx + 4 + j * 18, 20, 6, rgba(P5.gr, .9), 1.6); if (dn) { g.globalAlpha = fade; d.dot(tx + 4 + j * 18, 20, 4, P5.gr); g.globalAlpha = 1; } }
      d.txt(a.L('그 자리', 'Same spot'), h[0] - 10, h[1] + (W < 480 ? 62 : 48) * k, { a: 'right', s: 13.5, b: 1, c: '#8ff0c4' });
    } };
  };

  // 01_0 빈 자리에서 출발해 검증을 통과한 것만 놓은 거점
  S.base = function(a){
    var x = lux(a), CY = 20.2, GAP = .5, B0 = .7, R = rng(8), ST = starry(60, 14), SL = [], Q = [], BAD = [1, 4, 6, 10, 13, 17], i, j, k = 0;
    for (var z = 0; z < 3; z++) for (var s = 0; s < 5; s++) for (i = 0; i < 3 - z; i++) for (j = 0; j < 3 - z; j++) if (i + j === s) SL.push([i + z * .5 - 1, j + z * .5 - 1, z]);
    for (i = 0; i < 20; i++) { var bad = BAD.indexOf(i) >= 0, sh = []; for (j = 0; j < 18; j++) sh.push([R() * 6.28, .35 + R(), R() * 6.28, .5 + R()]); Q.push({ b: B0, bad: bad, s: bad ? null : SL[k++], o: [(R() - .5) * 2, (R() - .5) * 2], y: (R() - .5) * .5, sh: sh }); B0 += GAP + (bad ? .7 : 0); }
    return { warm: 14.6, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, u = Math.min(W * .052, H * .092), oy = H * .665, bx = W * .175, fx = W * .81, gx = W * .485, gy = H * .4, ry = H * .19, rx = ry * .3, al = 1 - ease((t - 19.2) / .9), up = ease((t - 16.9) / .7);
      function iso(ox, p, q, r){ return [ox + (p - q) * u * .866, oy + (p + q) * u * .5 - r * u]; }
      function poly(L, f, c, w){ g.beginPath(); L.forEach(function(p){ g.lineTo(p[0], p[1]); }); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (c) { g.strokeStyle = c; g.lineWidth = w || 1; g.lineJoin = 'round'; g.stroke(); } }
      function cube(px, py, m, solid, o){
        var h = u * m, w = h * .866, A = [px, py - h], B = [px + w, py - h * 1.5], C0 = [px, py - h * 2], D = [px - w, py - h * 1.5], E = [px - w, py - h * .5], F = [px, py], G = [px + w, py - h * .5];
        g.globalAlpha = o; poly([D, A, F, E], solid ? '#c9772f' : 'rgba(224,138,60,.16)', solid ? '#ffd58c' : rgba(P1.iv, .85), solid ? 1 : 1.3); poly([A, B, G, F], solid ? '#7d4522' : 'rgba(224,138,60,.08)', solid ? '#ffd58c' : rgba(P1.iv, .85), solid ? 1 : 1.3); poly([D, C0, B, A], solid ? '#ffcf7a' : 'rgba(255,241,218,.16)', solid ? '#fff1da' : rgba(P1.iv, .95), solid ? 1 : 1.3); g.globalAlpha = 1;
      }
      function pad(ox, c, on){ var e = 1.72; x.on(); x.spark(ox, oy, u * 4.2, c, on); x.off(); poly([iso(ox, -e, -e, -.35), iso(ox, e, -e, -.35), iso(ox, e, e, -.35), iso(ox, -e, e, -.35)], '#0b0c13', null); poly([iso(ox, -e, e, 0), iso(ox, e, e, 0), iso(ox, e, e, -.35), iso(ox, -e, e, -.35)], '#3a2a22', rgba(c, .5)); poly([iso(ox, e, -e, 0), iso(ox, e, e, 0), iso(ox, e, e, -.35), iso(ox, e, -e, -.35)], '#241a1a', rgba(c, .5)); poly([iso(ox, -e, -e, 0), iso(ox, e, -e, 0), iso(ox, e, e, 0), iso(ox, -e, e, 0)], '#171520', rgba(c, .95), 1.6); for (var i = -1; i < 3; i++) { var v = i - .5, A = iso(ox, v, -1.5, 0), B = iso(ox, v, 1.5, 0), C1 = iso(ox, -1.5, v, 0), D = iso(ox, 1.5, v, 0); d.line([A[0], A[1], B[0], B[1]], rgba(c, .22), 1); d.line([C1[0], C1[1], D[0], D[1]], rgba(c, .22), 1); } }
      x.sky(P1.am, W * .5, H * 1.05, W * .65, '#0d0f18'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, ((q[1] - a.t * .012 * q[3]) % 1 + 1) % 1 * H, 2.4 * q[3], P1.iv, .3 + .2 * Math.sin(a.t + q[2])); }); x.off();
      pad(bx, P1.iv, .22 + .1 * Math.sin(a.t * 2)); pad(fx, P1.go, .3 + .35 * up * al);
      x.on(); for (i = 0; i < 3; i++) { var f = (a.t * .35 + i / 3) % 1, e = 1.6 * f, c = rgba(P1.iv, .5 * (1 - f)), L = [iso(bx, -e, -e, 0), iso(bx, e, -e, 0), iso(bx, e, e, 0), iso(bx, -e, e, 0)]; poly(L, null, c, 1.2); } x.off();
      function gate(b0, b1){ var L = []; for (var i = 0; i <= 30; i++) { var th = mix(b0, b1, i / 30); L.push(gx + Math.cos(th) * rx, gy + Math.sin(th) * ry); } x.on(); x.neon(L, P1.go, 2.6, .95); x.off(); }
      x.on(); x.spark(gx, gy, ry * 1.25, P1.am, .55); x.off(); gate(1.5708, 4.7124);
      g.save(); g.beginPath(); g.ellipse(gx, gy, rx, ry, 0, 0, 6.2832); g.clip(); x.on(); for (i = 0; i < 9; i++) { var yy = gy - ry + ((i / 9 + a.t * .25) % 1) * ry * 2; d.line([gx - rx, yy + 6, gx + rx, yy - 6], rgba(P1.go, .26), 1.3); } x.off(); g.restore();
      Q.forEach(function(q){
        var v = t - q.b; if (v < 2.6 || !q.s) return; var p = iso(fx, q.s[0], q.s[1], q.s[2]); cube(p[0], p[1] + u * .5, 1, true, al); var b = 1 - (v - 2.6) / .7;
        if (b > 0) { x.on(); x.spark(p[0], p[1], u * 2.6, P1.go, b); d.ring(p[0], p[1], u * 2.4 * (1 - b), rgba(P1.iv, b), 1.6); x.off(); }
      });
      Q.forEach(function(q){
        var v = t - q.b; if (v < 0 || v > (q.bad ? 2.9 : 2.6)) return;
        var S0 = iso(bx, q.o[0], q.o[1], 0), py = gy + q.y * ry + u * .7, n = ease(v / 1.55), m = mix(.55, .92, ease(v / .5));
        if (v < 1.55) {
          var px = mix(S0[0], gx, Math.pow(n, 1.5)), yy = mix(S0[1], py, Math.pow(n, .55)); x.on(); d.line([S0[0], S0[1], S0[0], mix(S0[1], yy, .9)], rgba(P1.iv, .4 * (1 - n)), 1); x.spark(px, yy - u * .9, u * 1.9, P1.iv, .35); x.off(); cube(px, yy, m, false, ease(v / .35)); g.globalAlpha = ease(v / .35); d.txt('?', px, yy - u * .92, { a: 'center', b: 1, s: u * .95, c: '#ffffff' }); g.globalAlpha = 1;
        } else if (q.bad) {
          var w = (v - 1.55) / 1.35, c = 1 - w, sk = Math.sin(w * 90) * 2; if (w < .16) { cube(gx + sk, py, .92, false, 1); d.txt('?', gx + sk, py - u * .92, { a: 'center', b: 1, s: u * .95, c: P1.re }); } x.on(); x.spark(gx, py - u, u * 3.2 * (1 - w * .5), P1.re, c); d.ring(gx, py - u, u * 3.4 * ease(w * 1.6), rgba(P1.re, c * c), 2); x.off();
          q.sh.forEach(function(s){ var l = u * 3 * s[1] * (1 - Math.pow(1 - w, 2)), X = gx + Math.cos(s[0]) * l, Y = py - u + Math.sin(s[0]) * l * .7 + w * w * H * .42, r = u * .36 * s[3], th = s[2] + w * 7 * s[3]; g.globalAlpha = clamp(c * 2, 0, 1); poly([[X + Math.cos(th) * r, Y + Math.sin(th) * r], [X + Math.cos(th + 2.2) * r, Y + Math.sin(th + 2.2) * r], [X + Math.cos(th + 4) * r * 1.2, Y + Math.sin(th + 4) * r * 1.2]], 'rgba(150,34,28,.9)', '#ff8a78', 1.2); g.globalAlpha = 1; });
        } else {
          var w = (v - 1.55) / 1.05, p = iso(fx, q.s[0], q.s[1], q.s[2]), T1 = []; function at(w){ var h = 1 - w; return [mix(gx, p[0], ease(w)), h * h * py + 2 * h * w * (py - H * .2) + w * w * (p[1] + u * .5)]; }
          for (i = 0; i < 8; i++) { var o = at(Math.max(0, w - i * .035)); T1.push(o); } x.on(); T1.forEach(function(o, i){ x.spark(o[0], o[1] - u, u * (1.7 - i * .15), P1.go, .5 - i * .05); }); x.off(); cube(T1[0][0], T1[0][1], mix(.92, 1, w), true, 1);
          if (w < .4) { x.on(); x.spark(gx, py - u, u * 3 * (1 - w), P1.go, 1 - w * 2.5); x.off(); }
        }
      });
      gate(-1.5708, 1.5708);
      if (up > 0) { var p = iso(fx, 0, 0, 3), fh = u * 1.75 * up; x.on(); x.spark(p[0], p[1], u * 3.6, P1.go, .6 * up * al); x.off(); g.globalAlpha = al * up; d.line([p[0], p[1], p[0], p[1] - fh], P1.iv, 2.2); g.beginPath(); g.moveTo(p[0], p[1] - fh); for (i = 0; i <= 10; i++) g.lineTo(p[0] + i * u * .15, p[1] - fh + Math.sin(a.t * 5 - i * .6) * i * .22 + i * u * .012); for (i = 10; i >= 0; i--) g.lineTo(p[0] + i * u * .15, p[1] - fh + u * .85 + Math.sin(a.t * 5 - i * .6) * i * .22 - i * u * .012); g.closePath(); g.fillStyle = P1.re; g.fill(); g.strokeStyle = '#ffb3a3'; g.lineWidth = 1; g.stroke(); g.globalAlpha = 1; }
      var ly = Math.min(H - 30, oy + u * 2.1 + 16), fs = W < 480 ? 12 : 13.5;
      d.txt('BS', bx, ly, { a: 'center', b: 1, s: 16, c: '#ffffff' }); d.txt(a.L('빈 자리', 'Nothing on it'), bx, ly + 19, { a: 'center', s: fs, c: P1.iv });
      d.txt('FOB', fx, ly, { a: 'center', b: 1, s: 16, c: P1.go }); d.txt(a.L('거점', 'Foothold'), fx, ly + 19, { a: 'center', s: fs, c: P1.go });
      d.txt(a.L('검증', 'Check'), gx, gy - ry - 16, { a: 'center', b: 1, s: 14.5, c: '#ffffff' });
    } };
  };

  // 02_1 꺼낼수록 차오르지만 끝까지 차지 않는 귀납의 믿음
  S.induct = function(a){
    var x = lux(a), CY = 16.6, N = 8, GAP = 1.45, R = rng(17), ST = starry(60, 22), HP = [], B = [], i, j;
    for (i = 0; i < 8; i++) for (j = 0; j < 8 - i; j++) HP.push([j - (7 - i) / 2 + (R() - .5) * .22, i]);
    for (i = 0; i < 72; i++) { var h = Math.floor(i / 9), n = Math.floor(h / 2) * 9 + i % 9; B.push({ b: .5 + h * GAP + (i % 9) * .05, sd: h % 2 ? 1 : -1, p: HP[n], q: (R() - .5) * 1.1, k: .7 + R() * .6 }); }
    function lev(n){ return .94 * (1 - Math.pow(.7, n)); }
    return { warm: 12.9, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, al = 1 - ease((t - 15.6) / .9), cx = W / 2, cy = H * .555, r = H * .345, gd = H * .9, br = W * .0118, f = 0, n = 0, i;
      for (i = 0; i < N; i++) { var e = ease((t - 1.15 - i * GAP) / .7); f += (lev(i + 1) - lev(i)) * e; n += e; } f *= al;
      var pw = Math.exp(-(((t - 1.2) % GAP + GAP) % GAP) * 3) * (t > 1.2 && t < 1.2 + N * GAP ? 1 : 0), top = -1.5708, A1 = top + 6.2832 * f;
      function arc(b0, b1, q){ var L = [], m = Math.max(2, Math.ceil(Math.abs(b1 - b0) / .05)); for (var i = 0; i <= m; i++) { var th = mix(b0, b1, i / m); L.push(cx + Math.cos(th) * q, cy + Math.sin(th) * q); } return L; }
      x.sky(P2.vi, cx, cy, W * .55, '#120b28'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, q[1] * H * .85, 2.4 * q[3], P2.la, .3 + .25 * Math.sin(a.t * 1.4 + q[2])); }); x.off();
      g.fillStyle = '#21143a'; g.fillRect(0, gd, W, H - gd); d.line([0, gd, W, gd], rgba(P2.or, .5), 1.4);
      [-1, 1].forEach(function(s){ x.on(); x.spark(cx + s * W * .36, gd - 10, W * .16, P2.or, .16 + .05 * n * al); x.off(); });
      d.dot(cx, cy, r + 9, '#150c2c'); x.on(); x.spark(cx, cy, r * 1.05, P2.or, .3 + .35 * pw); for (i = 0; i < 60; i++) { var th = top + i * .10472, on = i / 60 < f, l = i % 5 ? 4 : 9; d.line([cx + Math.cos(th) * (r - 11), cy + Math.sin(th) * (r - 11), cx + Math.cos(th) * (r - 11 - l), cy + Math.sin(th) * (r - 11 - l)], rgba(on ? P2.go : P2.vi, on ? .85 : .6), 1.3); } x.off();
      d.line(arc(0, 6.2832, r), 'rgba(96,72,190,.55)', 11); d.line(arc(0, 6.2832, r + 6.5), rgba(P2.la, .5), 1); d.line(arc(0, 6.2832, r - 6.5), rgba(P2.la, .5), 1);
      var gp = .5 + .5 * Math.sin(a.t * 4); d.line(arc(Math.max(A1 + .07, top), top + 6.2832, r), rgba(P2.re, (.55 + .45 * gp) * clamp(n - 3, 0, 1) * al), 4, [3, 5]);
      if (f > .004) { d.line(arc(top, A1, r), rgba(P2.or, .95), 10); x.on(); d.line(arc(top, A1, r), rgba(P2.or, .22), 24); d.line(arc(top, A1, r), rgba(P2.go, .9), 4); var hx = cx + Math.cos(A1) * r, hy = cy + Math.sin(A1) * r; x.spark(hx, hy, 24 + 16 * pw, P2.go, 1); x.spark(hx, hy, 10, '#ffffff', 1); x.off(); }
      d.line([cx, cy - r - 13, cx, cy - r + 11], '#ffffff', 2.4);
      var sag = 1 - .16 * n / N * al, bw = r * .5 * sag, bh = r * 1.02 * (1 - .1 * n / N * al), y0 = cy + r * .6, y1 = y0 - bh, nk = r * .2, wb = Math.sin(clamp(pw, 0, 1) * 3.14) * 3;
      g.beginPath(); g.ellipse(cx, y0, bw * 1.3, 7, 0, 0, 6.2832); g.fillStyle = 'rgba(8,4,20,.7)'; g.fill();
      g.beginPath(); g.moveTo(cx - nk, y1); g.bezierCurveTo(cx - nk * 1.1, y1 + bh * .2, cx - bw * 1.45 - wb, y1 + bh * .3, cx - bw * 1.08, y0 - 5); g.quadraticCurveTo(cx - bw, y0 + 3, cx - bw * .8, y0 + 3); g.lineTo(cx + bw * .8, y0 + 3); g.quadraticCurveTo(cx + bw, y0 + 3, cx + bw * 1.08, y0 - 5); g.bezierCurveTo(cx + bw * 1.45 + wb, y1 + bh * .3, cx + nk * 1.1, y1 + bh * .2, cx + nk, y1); g.closePath();
      var q = g.createLinearGradient(cx - bw * 1.2, 0, cx + bw * 1.2, 0); q.addColorStop(0, '#d9793a'); q.addColorStop(.35, '#a94f35'); q.addColorStop(1, '#4b2148'); g.fillStyle = q; g.fill(); g.strokeStyle = P2.go; g.lineWidth = 1.8; g.stroke();
      for (i = -2; i < 3; i++) d.line([cx + i * nk * .36, y1 + 5, cx + i * nk * .62, y1 + bh * .2], 'rgba(255,214,150,.4)', 1.2);
      g.beginPath(); g.ellipse(cx, y1, nk * 1.25, nk * .42, 0, 0, 6.2832); g.fillStyle = '#1a0b22'; g.fill(); g.strokeStyle = P2.go; g.lineWidth = 3; g.stroke();
      x.on(); x.spark(cx, y1, nk * 2.4, P2.go, .25 + .75 * pw); x.off();
      d.txt('?', cx, y0 - bh * .38, { a: 'center', b: 1, s: r * .46, c: '#ffffff' });
      B.forEach(function(o){
        var v = clamp((t - o.b) / .95, 0, 1); if (t < o.b || al <= 0) return; var hx = cx + o.sd * W * .368 + o.p[0] * br * 2.12, hy = gd - br * .72 - o.p[1] * br * 1.32, e = ease(v), m = 1 - v, px = mix(cx, hx, e), py = m * m * y1 + 2 * m * v * (y1 - H * .42 * o.k) + v * v * hy, fl = Math.sin(v * 3.1416);
        if (fl > .02) { x.on(); x.spark(px, py, br * 2.6, P2.go, .6 * fl); x.off(); }
        g.save(); g.globalAlpha = al; g.translate(px, py); g.rotate(o.q + (1 - v) * 7 * o.sd); g.beginPath(); g.ellipse(0, 0, br, br * .7, 0, 0, 6.2832); g.fillStyle = '#fff8ec'; g.fill(); g.strokeStyle = '#8a5a50'; g.lineWidth = .9; g.stroke(); g.beginPath(); g.ellipse(0, br * .24, br * .68, br * .3, 0, 0, 6.2832); g.fillStyle = 'rgba(214,170,140,.55)'; g.fill(); g.restore();
      });
      d.txt(a.L('믿음의 정도', 'How far to trust it'), 16, 21, { b: 1, s: W < 480 ? 13 : 15, c: '#ffffff' });
      d.txt(a.L('확실', 'Certain'), cx, cy - r - 23, { a: 'center', b: 1, s: 13.5, c: P2.la });
    } };
  };

  // 02_1 세계에 대 보고 어긋난 데를 고치는 되먹임 고리
  S.loop = function(a){
    var x = lux(a), T = 3.2, N = 5, CY = T * N + 1.6, E = [1, .64, .42, .28, .19, .13], M = 120, ST = starry(60, 41), w = [], i, pk = [];
    for (i = 0; i < M; i++) { var th = i / M * 6.28319; w.push(1 + .15 * Math.sin(2 * th + .6) + .11 * Math.sin(3 * th + 2) + .08 * Math.sin(5 * th + 1) + .035 * Math.sin(9 * th)); }
    for (i = 0; i < M; i++) { var v = Math.abs(w[i] - .97), ok = v > .12; for (var j = -7; j < 8; j++) if (Math.abs(w[(i + j + M) % M] - .97) > v) ok = false; if (ok) pk.push(i); }
    return { warm: 8.4, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, n = Math.min(N - 1, Math.floor(t / T)), u = t - n * T, al = Math.min(ease(t / .5), 1 - ease((t - CY + 1) / .9)), r = Math.min(W * .142, H * .275), xl = W * .205, xr = W * .775, cy = H * .47, i;
      function sh(X, Y, s, e){ var L = []; for (var i = 0; i <= M; i++) { var k = i % M, th = k / M * 6.28319, q = r * s * mix(w[k], .97, e); L.push(X + Math.cos(th) * q, Y + Math.sin(th) * q); } return L; }
      function trace(L, rev){ var k = L.length / 2; for (var i = 0; i < k; i++) { var o = (rev ? k - 1 - i : i) * 2; i ? g.lineTo(L[o], L[o + 1]) : g.moveTo(L[o], L[o + 1]); } g.closePath(); }
      x.sky(P2.vi, xr, cy, W * .55, '#120b28'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, q[1] * H, 2.4 * q[3], P2.la, .28 + .25 * Math.sin(a.t * 1.4 + q[2])); }); x.spark(xl, cy, r * 2.1, P2.or, .35); x.spark(xr, cy, r * 2.2, P2.vi, .6); x.off();
      function up(f){ var m = 1 - f; return [mix(xl, xr, f), cy - 4 * m * f * H * .2]; }
      function lo(f){ var m = 1 - f, y0 = cy + r * .95, x0 = xr - r * .85, x1 = xl + r * .85; return [mix(x0, x1, f), m * m * y0 + 2 * m * f * H * 1.02 + f * f * y0]; }
      var U = [], D = []; for (i = 0; i <= 40; i++) { var p = up(mix(.24, .73, i / 40)), q = lo(i / 40); U.push(p[0], p[1]); D.push(q[0], q[1]); }
      d.line(U.slice(0, -4), rgba(P2.or, .8), 1.6, [2, 5]); d.line(D.slice(0, -4), rgba(P2.re, .85), 1.6, [2, 5]); var q0 = lo(.95), q1 = lo(1); d.arrow(q0[0], q0[1], q1[0], q1[1], P2.re, 2); q0 = up(.69); q1 = up(.735); d.arrow(q0[0], q0[1], q1[0], q1[1], P2.or, 2);
      var wl = sh(xr, cy, 1, 0); g.beginPath(); trace(wl); var gr = g.createRadialGradient(xr - r * .3, cy - r * .4, 0, xr, cy, r * 1.3); gr.addColorStop(0, '#6a4fd0'); gr.addColorStop(1, '#2a1c66'); g.fillStyle = gr; g.fill(); x.on(); for (i = 1; i < 6; i++) d.line(sh(xr, cy, i / 6, .5 - i * .09), rgba(P2.la, .17), 1); x.neon(wl, P2.la, 1.9, .95); x.off();
      var fix = ease((u - 2.25) / .75), eN = mix(E[n], E[n + 1], fix), hl = sh(xl, cy, 1, eN);
      g.beginPath(); trace(hl); g.fillStyle = 'rgba(255,154,60,' + .24 * al + ')'; g.fill(); x.on(); for (i = 1; i < 4; i++) d.line(sh(xl, cy, i / 4, eN), rgba(P2.go, .13 * al), 1); x.neon(hl, P2.or, 2.2, al); if (fix > 0 && fix < 1) { d.line(sh(xl, cy, 1, E[n]), rgba(P2.re, .7 * (1 - fix)), 1.4); pk.forEach(function(k){ x.spark(hl[k * 2], hl[k * 2 + 1], 22, P2.go, Math.sin(fix * 3.1416)); }); } x.off();
      var fl = ease(u / 1.05), lay = u > 1.05 ? 1 : 0, off = 1 - ease((u - 2.75) / .4);
      if (!lay) { var p = up(fl), s = 1 - .56 * Math.sin(fl * 3.1416), tl = sh(p[0], p[1], s, E[n]); g.beginPath(); trace(tl); g.fillStyle = 'rgba(255,154,60,' + .2 * al + ')'; g.fill(); x.on(); x.spark(p[0], p[1], r * s * 1.6, P2.or, .3 * al); x.neon(tl, P2.go, 1.9, al * ease(u / .2)); x.off(); }
      else {
        var ol = sh(xr, cy, 1, E[n]), hit = ease((u - 1.05) / .35), o = al * off, pu = .75 + .25 * Math.sin(a.t * 9); g.save(); g.beginPath(); trace(wl); trace(ol, true); g.globalAlpha = o * hit; g.fillStyle = 'rgba(255,66,58,.82)'; g.fill('evenodd'); g.clip('evenodd'); for (i = -40; i < 40; i++) d.line([xr + i * 8 - r, cy + r * 1.4, xr + i * 8 + r, cy - r * 1.4], 'rgba(255,206,190,.55)', 1.1); g.restore();
        x.on(); x.neon(ol, P2.go, 1.9, o); if (u < 1.6) d.line(sh(xr, cy, mix(1, 1.22, (u - 1.05) / .55), E[n]), rgba(P2.go, (1.6 - u) * 1.4 * al), 2);
        pk.forEach(function(k, m){ var th = k / M * 6.28319, q = r * mix(w[k], .97, E[n] * .5), X = xr + Math.cos(th) * q, Y = cy + Math.sin(th) * q, z = r * (.16 + .16 * E[n]); x.spark(X, Y, z * 2, P2.re, .8 * o * hit * pu); d.ring(X, Y, z * mix(2, 1, hit), rgba('#ffffff', o * hit), 1.6);
          for (var c = 0; c < 4; c++) { var f = (u - 1.55 - m * .09 - c * .05) / .95; if (f <= 0 || f >= 1) continue; var L = lo(ease(f)), b = ease(f * 5), e = ease((f - .85) / .15), hx = hl[k * 2], hy = hl[k * 2 + 1], PX = mix(mix(X, L[0], b), hx, e), PY = mix(mix(Y, L[1], b), hy, e); x.spark(PX, PY, 13 - c * 2, P2.re, al); if (!c) x.spark(PX, PY, 6, '#ffffff', al); } }); x.off();
      }
      var bx = W / 2, by = H * .69, bw = W < 480 ? 9 : 16, st = bw * 1.55, mh = H * .25; d.line([bx - st * 2.5 - 2, by, bx + st * 2.5 + 2, by], rgba(P2.la, .8), 1.3);
      for (i = 0; i <= n; i++) { var gk = i < n ? 1 : ease((u - 1.2) / .5), h = mh * E[i] * gk, X = bx + (i - 2) * st - bw / 2; if (h < .5) continue; g.globalAlpha = al; var k = g.createLinearGradient(0, by - mh, 0, by); k.addColorStop(0, P2.re); k.addColorStop(1, '#ffb15c'); g.fillStyle = k; g.fillRect(X, by - h, bw, h); g.globalAlpha = 1; if (i === n) { x.on(); x.spark(X + bw / 2, by - h, bw * 1.6, P2.re, .9 * al); x.off(); } }
      d.txt(a.L('틈', 'Gap'), bx, by + 14, { a: 'center', b: 1, s: 13, c: '#ffb0a4' });
      var ly = Math.min(H - 16, cy + r * 1.36 + 18); d.txt(a.L('가설', 'Hypothesis'), xl, ly, { a: 'center', b: 1, s: 14.5, c: P2.go }); d.txt(a.L('세계', 'The world'), xr, ly, { a: 'center', b: 1, s: 14.5, c: P2.la });
    } };
  };

  // 02_2 격률이 가르고 정보량이 잰다
  S.knife = function(a){
    var x = lux(a), P = 3.6, CY = P * 3, ST = starry(50, 52), K = [
      { m: 1, v: .88, s: ['내일 비가 온다', 'Rain tomorrow'], q: ['처음 듣는 말', 'First hearing'] },
      { m: 0, v: 0, s: ['타 버린 다이아는', 'The burned diamond'], q: ['단단했다', 'was hard'] },
      { m: 1, v: 0, s: ['내일 비가 온다', 'Rain tomorrow'], q: ['이미 아는 말', 'Already known'] }];
    return { warm: 6.2, h: 280, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, sm = W < 480, e = a.lang === 'en' ? 1 : 0, g1 = W * .3, g2 = W * .785, ty = H * .745, cw = sm ? 124 : 168, ch = sm ? 44 : 58, pw = sm ? 58 : 92, ph = H * .25, py = H * .15, gp = sm ? 28 : 42, U = K.map(function(k, i){ return ((t - i * P) % CY + CY) % CY; }), i;
      x.sky(P2.vi, W * .5, H * .4, W * .6, '#120b28'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, q[1] * H, 2.4 * q[3], P2.la, .28 + .22 * Math.sin(a.t * 1.4 + q[2])); }); x.off();
      var c = U.indexOf(Math.min.apply(0, U)), u = U[c], cur = K[c], lit = ease((u - .95) / .4) * (1 - ease((u - 2.95) / .45)), sg = ease((u - 1.65) / .3) * (1 - ease((u - 2.95) / .45)), op = cur.m ? 0 : ease((u - 1.95) / .25) * (1 - ease((u - 3) / .4)), sc = cur.m ? P2.go : P2.re;
      function sun(X, Y, r){ x.on(); x.spark(X, Y, r * 2.6, P2.go, .7 * lit); x.off(); g.globalAlpha = lit; for (var i = 0; i < 10; i++) { var th = i * .6283 + a.t * .4; d.line([X + Math.cos(th) * r * 1.35, Y + Math.sin(th) * r * 1.35, X + Math.cos(th) * r * 1.8, Y + Math.sin(th) * r * 1.8], P2.go, 2); } d.dot(X, Y, r, P2.go); }
      function rain(X, Y, r){ for (var i = 0; i < 9; i++) { var f = (a.t * 1.3 + i * .37) % 1, rx = X + (i - 4) * r * .36; d.line([rx + 2, Y + r * .1 + f * r * 1.5, rx, Y + r * .1 + f * r * 1.5 + r * .3], 'rgba(170,190,255,' + (1 - f * .6) + ')', 1.7); } [[-.85, 0, .55], [0, -.35, .8], [.85, 0, .6], [0, .12, .6]].forEach(function(o){ d.dot(X + o[0] * r, Y - r * .35 + o[1] * r, o[2] * r, '#b9aef0'); }); }
      function ash(X, Y, r){ g.beginPath(); g.moveTo(X - r * 1.7, Y + r); g.quadraticCurveTo(X - r * .6, Y + r * .55, X - r * .25, Y - r * .1); g.quadraticCurveTo(X, Y - r * .45, X + r * .3, Y); g.quadraticCurveTo(X + r * .7, Y + r * .6, X + r * 1.7, Y + r); g.closePath(); g.fillStyle = '#8a7f9c'; g.fill(); g.strokeStyle = '#d5cbe6'; g.lineWidth = 1.4; g.stroke(); x.on(); [[-.5, .75], [.1, .4], [.6, .8]].forEach(function(o, i){ x.spark(X + o[0] * r, Y + o[1] * r, r * .4, P2.or, (.6 + .4 * Math.sin(a.t * 4 + i * 2)) * lit); }); x.off(); g.globalAlpha = lit; for (var i = 0; i < 2; i++) { var L = []; for (var j = 0; j <= 10; j++) L.push(X + (i - .5) * r * .5 + Math.sin(j * .7 - a.t * 2.4 + i) * j * r * .025, Y - r * .3 - j * r * .1); d.line(L, 'rgba(213,203,230,.45)', 1.5); } }
      [0, 1].forEach(function(k){
        var X = g1 + (k ? gp / 2 : -gp / 2 - pw), cx = X + pw / 2, cy = py + ph * .4, r = Math.min(pw * .2, ph * .2); if (lit > 0) { x.on(); x.spark(cx, py + ph / 2, pw * .9, sc, .35 * sg); x.off(); }
        d.box(X, py, pw, ph, 8, 'rgba(58,40,120,.75)', rgba(sg > .5 ? sc : P2.la, .5 + .5 * sg), 1.7); if (lit > .01) { g.save(); g.beginPath(); g.rect(X + 2, py + 2, pw - 4, ph - 22); g.clip(); g.globalAlpha = lit; g.translate(0, (1 - lit) * 10); if (!cur.m) ash(cx, cy, r); else if (k) sun(cx, cy, r * .8); else rain(cx, cy, r); g.restore(); g.globalAlpha = 1; }
        if (lit < .4) { g.globalAlpha = 1 - lit * 2.5; d.txt('?', cx, cy, { a: 'center', b: 1, s: sm ? 20 : 28, c: rgba(P2.la, .7) }); g.globalAlpha = 1; }
        d.txt(k ? a.L('거짓이면', 'If false') : a.L('참이면', 'If true'), cx, py + ph - 12, { a: 'center', s: sm ? 11.5 : 13, b: 1, c: '#ffffff' });
      });
      var by = py + ph + 4, tp = ty - ch - 7; x.on(); g.beginPath(); g.moveTo(g1 - gp * .34, by); g.lineTo(g1 + gp * .34, by); g.lineTo(g1, tp); g.closePath(); g.fillStyle = rgba(sg > .5 ? sc : P2.la, .35 + .5 * sg); g.fill(); d.line([g1, by, g1, tp], '#ffffff', 1.4); x.spark(g1, tp, 9 + 16 * sg, sc, .4 + .6 * sg); x.off();
      if (sg > .01) { var my = py + ph / 2, s = sm ? 8 : 12, o = rgba(sc, sg); x.on(); x.spark(g1, my, s * 2.8, sc, .7 * sg); x.off(); d.line([g1 - s, my - s * .4, g1 + s, my - s * .4], o, 3.4); d.line([g1 - s, my + s * .4, g1 + s, my + s * .4], o, 3.4); if (cur.m) d.line([g1 - s * .55, my + s * 1.05, g1 + s * .55, my - s * 1.05], o, 3); }
      var hw = cw * .56, fa = op * 1.45; x.on(); x.neon([-5, ty, g1 - hw, ty], P2.vi, 2, .95); x.neon([g1 + hw, ty, W + 5, ty], P2.vi, 2, .95); x.neon([g1 - hw, ty, g1 - hw + Math.cos(fa) * hw, ty + Math.sin(fa) * hw], op > .02 ? P2.re : P2.vi, 2, .95); x.neon([g1 + hw, ty, g1 + hw - Math.cos(fa) * hw, ty + Math.sin(fa) * hw], op > .02 ? P2.re : P2.vi, 2, .95); if (op > 0) x.spark(g1, ty + 20, cw * .6, P2.re, .5 * op); x.off(); for (i = 0; i < 26; i++) { var X = ((i / 26 + a.t * .03) % 1) * W; if (Math.abs(X - g1) > hw) d.line([X, ty + 5, X - 5, ty + 11], rgba(P2.la, .35), 1.2); }
      var gw = sm ? 40 : 54, y0 = ty - ch - 16, y1 = H * .15, gh = y0 - y1, lv = 0, at = -1; K.forEach(function(k, i){ var v = U[i]; if (k.m && v > 3.4 && v < 7.1) { at = i; lv = k.v * ease((v - 3.6) / 1.3) * (1 - ease((v - 6.6) / .5)); } });
      if (lv > .01) { x.on(); x.spark(g2, y0 - gh * lv * .5, gw * 1.5 + gh * .3 * lv, P2.or, .55); x.off(); }
      d.box(g2 - gw / 2, y1, gw, gh, 9, 'rgba(24,14,56,.92)', null); g.save(); g.beginPath(); g.roundRect(g2 - gw / 2, y1, gw, gh, 9); g.clip(); if (lv > .004) { var yy = y0 - gh * lv; g.beginPath(); g.moveTo(g2 - gw / 2, y0); for (i = 0; i <= 14; i++) g.lineTo(g2 - gw / 2 + gw * i / 14, yy + Math.sin(i * .8 + a.t * 5) * 2.4); g.lineTo(g2 + gw / 2, y0); g.closePath(); var q = g.createLinearGradient(0, y1, 0, y0); q.addColorStop(0, P2.go); q.addColorStop(1, P2.re); g.fillStyle = q; g.fill(); x.on(); for (i = 0; i < 9; i++) { var f = (a.t * .5 + i * .31) % 1; x.spark(g2 + Math.sin(i * 2.3) * gw * .36, y0 - f * gh * lv, 6, '#ffffff', .7 * (1 - f)); } x.off(); } g.restore(); d.box(g2 - gw / 2, y1, gw, gh, 9, null, P2.la, 1.8);
      for (i = 0; i <= 8; i++) { var Y = y0 - gh * (.02 + i * .115); d.line([g2 + gw / 2 + 5, Y, g2 + gw / 2 + (i % 4 ? 10 : 16), Y], rgba(P2.la, .9), 1.5); }
      var ze = at >= 0 && !K[at].v ? ease((U[at] - 3.7) / .5) * (1 - ease((U[at] - 6.6) / .4)) : 0; if (ze) { x.on(); x.spark(g2 + gw / 2 + 27, y0 - gh * .02, 26, P2.re, ze); x.off(); } d.txt('0', g2 + gw / 2 + 22, y0 - gh * .02, { b: 1, s: 14 + 5 * ze, c: '#ffffff' });
      K.forEach(function(k, i){
        var v = U[i], X, Y = ty - 3 - ch / 2, th = 0, al = 1; if (v > 7.4) return; X = mix(-cw, g1, ease(v / 1)); if (k.m) { X = mix(X, g2, ease((v - 2.3) / 1.15)); X = mix(X, W + cw, ease((v - 6.55) / .75)); } else if (v > 2.05) { var f = v - 2.05; if (f > 3) return; var q = Math.min(1, f * f / .16); Y += q * H * .205 - Math.abs(Math.sin(clamp((f - .4) / .3, 0, 1) * 3.1416)) * 5; th = q * .1; al = 1 - ease((f - 2.4) / .6); }
        var c = !k.m && v > 1.8 ? P2.re : i === 2 ? P2.la : P2.go; x.on(); x.spark(X, Y, cw * .7, c, .3 * al); x.off(); g.save(); g.globalAlpha = al; g.translate(X, Y); g.rotate(th); d.box(-cw / 2, -ch / 2, cw, ch, 8, !k.m && v > 1.8 ? '#5a1830' : '#2c1d5e', c, 2); d.txt(k.s[e], 0, -ch * .19, { a: 'center', b: 1, s: sm ? (e ? 11.5 : 12.5) : 15, c: '#ffffff' }); d.txt(k.q[e], 0, ch * .22, { a: 'center', b: k.m ? 0 : 1, s: k.m ? (sm ? 11 : 13) : (sm ? (e ? 11.5 : 12.5) : 15), c: k.m ? (i ? P2.la : P2.go) : '#ffffff' }); g.restore();
      });
      d.txt(a.L('격률', 'The maxim'), g1, H * .075, { a: 'center', b: 1, s: 15.5, c: '#ffffff' }); d.txt(a.L('정보량', 'Information'), g2, H * .075, { a: 'center', b: 1, s: 15.5, c: '#ffffff' });
    } };
  };

  // 02_3 한 덩어리 지력이 재료와 거르는 것과 부리는 것으로 갈리는 판
  S.three = function(a){
    var x = lux(a), CY = 13, ST = starry(60, 23), R = rng(8), N = 72, IT = [], SH = 6, i;
    for (i = 0; i < 26; i++) IT.push({ t: 4.1 + i * .23, bad: i % 5 === 1 || i % 5 === 3, y: R() - .5, q: R() * 6.28 });
    function hex(g, X, Y, r, q){ g.beginPath(); for (var j = 0; j < 6; j++) { var h = q + j * 1.0472; j ? g.lineTo(X + Math.cos(h) * r, Y + Math.sin(h) * r) : g.moveTo(X + Math.cos(h) * r, Y + Math.sin(h) * r); } g.closePath(); }
    function tri(g, X, Y, r, q){ g.beginPath(); for (var j = 0; j < 3; j++) { var h = q + j * 2.0944; j ? g.lineTo(X + Math.cos(h) * r, Y + Math.sin(h) * r) : g.moveTo(X + Math.cos(h) * r, Y + Math.sin(h) * r); } g.closePath(); }
    return { warm: 8.25, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, v = ease((t - 2.1) / 1.6) - ease((t - 11.3) / 1.4), on = ease((t - 3.4) / .6) - ease((t - 10.9) / .6), sm = W < 500, r = Math.min(H * .16, W * .095), cy = H * .46, px = [W * .125, W * .385, W * .62, W * .875], cx = W * .5, rb = H * .25, fs = sm ? 12 : 15, CO = [P2.go, P2.vi, P2.or], i, j, k;
      var SQ = [], sp = 1.05, st = t - 4.9, sn = Math.floor(st / sp), sf = st / sp - sn, live = st > 0 && sn < SH, pull = live ? ease(sf / .62) * (sf < .7 ? 1 : Math.max(0, 1 - (sf - .7) / .05)) : 0, twang = live && sf > .75 ? Math.sin((sf - .75) * 60) * Math.exp(-(sf - .75) * 14) * .2 : 0;
      x.sky(P2.vi, cx, H * .4, W * .6, '#120b24'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H, 2.3 * s[3], P2.la, .3 + .3 * Math.sin(a.t * 1.4 + s[2])); });
      x.spark(cx, cy, rb * 2.1, P2.vi, .75 * (1 - v)); x.spark(cx, cy, rb * 1.2, P2.or, .4 * (1 - v)); for (k = 0; k < 3; k++) x.spark(px[k], cy, r * 2.4, CO[k], .5 * v); x.off();
      var hit = 0; for (i = 0; i < SH; i++) { var f = t - (4.9 + i * sp + sp * .7 + .3); if (f > 0) hit = Math.max(hit, Math.exp(-f * 5)); }
      g.globalAlpha = .3 + .7 * v; x.on(); x.spark(px[3], cy, r * (2 + hit * 1.6), hit > .1 ? P2.go : P2.re, .5 + .5 * hit); x.off(); g.globalAlpha = .3 + .7 * v;
      [[1, P2.re], [.78, '#fff4ea'], [.56, P2.re], [.34, '#fff4ea'], [.16, P2.re]].forEach(function(o){ d.dot(px[3], cy, r * 1.08 * o[0] * (1 + .06 * hit), o[1]); }); d.ring(px[3], cy, r * 1.08, '#5b1420', 2); g.globalAlpha = 1;
      if (v < .995) { g.globalAlpha = 1 - v; var q = g.createRadialGradient(cx - rb * .3, cy - rb * .35, 0, cx, cy, rb * 1.12); q.addColorStop(0, 'rgba(120,86,210,.55)'); q.addColorStop(1, 'rgba(38,20,84,.65)'); g.beginPath(); g.arc(cx, cy, rb * (1.12 - .2 * v), 0, 6.2832); g.fillStyle = q; g.fill(); d.ring(cx, cy, rb * (1.12 - .2 * v), rgba(P2.la, .8), 2); g.globalAlpha = 1; }
      if (on > .01) {
        g.globalAlpha = on; hex(g, px[0], cy, r, .5236); g.fillStyle = 'rgba(92,62,20,.75)'; g.fill();
        for (i = 0; i < 7; i++) { var ha = i * 1.0472, hr = i ? r * .56 : 0, tw = .75 + .25 * Math.sin(a.t * 2.6 + i * 1.9), bd = i === 2 || i === 5; hex(g, px[0] + Math.cos(ha) * hr, cy + Math.sin(ha) * hr, r * .27, .5236); g.fillStyle = rgba(bd ? P2.re : P2.go, tw); g.fill(); }
        g.save(); g.beginPath(); g.ellipse(px[1], cy, r * .52, r * 1.32, 0, 0, 6.2832); g.fillStyle = 'rgba(70,46,160,.6)'; g.fill(); g.clip(); for (i = -4; i < 5; i++) { d.line([px[1] - r, cy + i * r * .3, px[1] + r, cy + i * r * .3], rgba(P2.la, .75), 1.5); if (Math.abs(i) < 3) d.line([px[1] + i * r * .2, cy - r * 1.4, px[1] + i * r * .2, cy + r * 1.4], rgba(P2.la, .75), 1.5); } g.restore(); g.globalAlpha = 1;
      }
      x.on();
      for (k = 0; k < 3; k++) {
        var Q = []; for (i = 0; i <= N; i++) {
          var u = i / N, h = u * 6.2832, A = h * 2 + k * 2.1 + a.t * .5, B = h * 3 + k * 5.24 - a.t * .37, bq = rb * (.6 + .36 * Math.sin(B)), bx = cx + bq * Math.cos(A), by = cy + bq * Math.sin(A), sx, sy;
          if (k === 0) { var e = u * 6, m = Math.floor(e) % 6, n = e - Math.floor(e), h0 = .5236 + m * 1.0472, h1 = h0 + 1.0472; sx = px[0] + r * mix(Math.cos(h0), Math.cos(h1), n); sy = cy + r * mix(Math.sin(h0), Math.sin(h1), n); }
          if (k === 1) { sx = px[1] + Math.cos(h) * r * .52; sy = cy + Math.sin(h) * r * 1.32; }
          if (k === 2) { if (u <= .6) { var w = u / .6 * 2 - 1; sx = px[2] + r * (.62 * (1 - w * w) - .28 - .12 * pull * w * w); sy = cy + w * r * 1.3; } else { var w = 1 - (u - .6) / .4 * 2; sx = px[2] + r * (-.28 - .12 * pull * Math.abs(w) - (pull * .85 + twang) * (1 - Math.abs(w))); sy = cy + w * r * 1.3; } }
          var o = Math.sin(v * 3.1416) * rb * .25; Q.push(mix(bx, sx, v) + Math.sin(h * 3 + a.t * 3) * o * .4, mix(by, sy, v) - Math.cos(h * 2 + a.t * 2 + k) * o * .5);
        }
        SQ.push(Q);
      }
      x.off(); if (v < .5) for (j = 0; j < 12; j++) for (k = 0; k < 3; k++) { var c = (k * 5 + j) % 12, q = SQ[k].slice(c * 12, c * 12 + 14); d.line(q, 'rgba(23,12,48,' + (1 - v * 2) + ')', 11); x.neon(q, CO[k], 4.2, 1); } else SQ.forEach(function(q, k){ x.neon(q, CO[k], 3); });
      x.on(); SQ.forEach(function(q, k){ for (i = 0; i < 4; i++) { j = Math.floor(((a.t * .16 + i / 4 + k * .1) % 1) * N) * 2; x.spark(q[j], q[j + 1], 9, '#ffffff', .9 * (1 - .6 * v)); } });
      x.off();
      IT.forEach(function(o){
        var u = (t - o.t) / .85, al = on, X, Y, sc = r * .17; if (u < 0) return;
        if (u < 1) { X = mix(px[0] + r * .9, px[1] - r * .3, u); Y = cy + o.y * r * mix(.7, 1.5, u) - Math.sin(u * 3.14) * r * .25; }
        else if (o.bad) { u = t - o.t - .85; X = px[1] - r * .4 - u * r * 1.1; Y = cy + o.y * r * 1.5 - u * r * 1.2 + u * u * r * 3.6; al *= 1 - ease((u - .45) / .4); }
        else { u = (t - o.t - .85) / .75; if (u > 1) return; X = mix(px[1] + r * .3, px[2] - r * .75, u); Y = cy + o.y * r * 1.5 * (1 - ease(u)); }
        if (al < .01) return; var c = o.bad ? P2.re : P2.go; x.on(); x.spark(X, Y, sc * 3, c, .8 * al); if (o.bad && u < .3 && t - o.t > .85) x.spark(px[1] - r * .35, Y, r * .5, P2.la, (1 - u / .3) * al); x.off(); g.globalAlpha = al; (o.bad ? tri : hex)(g, X, Y, sc * (o.bad ? 1.25 : 1), o.q + a.t * 3); g.fillStyle = o.bad ? '#ff7a6c' : '#ffe39a'; g.fill(); g.strokeStyle = '#1c0e2c'; g.lineWidth = 1; g.stroke(); g.globalAlpha = 1;
      });
      function shaft(X, Y, l, al){ g.globalAlpha = al; x.on(); x.neon([X - l, Y, X, Y], P2.go, 2.4, al); x.spark(X, Y, r * .4, P2.go, al); x.off(); g.globalAlpha = al; g.beginPath(); g.moveTo(X + r * .16, Y); g.lineTo(X - r * .12, Y - r * .13); g.lineTo(X - r * .12, Y + r * .13); g.closePath(); g.fillStyle = '#fffbe8'; g.fill(); [-1, 1].forEach(function(s){ d.line([X - l, Y, X - l - r * .13, Y + s * r * .13], P2.or, 2); }); g.globalAlpha = 1; }
      var L = r * 1.2; for (i = 0; i < SH; i++) {
        var b = t - (4.9 + i * sp), oy = [.05, -.2, .22, -.02, -.32, .12][i] * r; if (b < 0) continue; b /= sp;
        if (b < .7) { var nx = px[2] - r * .28 - pull * r * .85; x.on(); x.spark(nx, cy, r * .5 * pull, P2.go, on); x.off(); shaft(nx + L, cy, L, on * ease(b / .25)); }
        else { var f = clamp((b - .7) * sp / .3, 0, 1), X = mix(px[2] + L - r * .28, px[3] - r * .05, f); if (f < 1) { x.on(); for (j = 1; j < 9; j++) x.spark(X - L - j * r * .22, mix(cy, cy + oy, f), r * .3 * (1 - j / 9), P2.or, .8 * (1 - j / 9)); x.off(); } shaft(X, cy + oy * f, L * mix(1, .7, f), on); }
      }
      if (hit > .02) { x.on(); d.ring(px[3], cy, r * (1.1 + (1 - hit) * .9), rgba(P2.go, hit * on), 3); x.off(); }
      var ly = cy + r * 1.32 + 24, NM = [['HI', '재료', 'Material'], ['SI', '거르는 것', 'Filtering'], ['PI', '부리는 것', 'Working']], lc = [P2.go, '#c3aeff', '#ffb26b'];
      g.globalAlpha = clamp(v * 2 - 1, 0, 1); NM.forEach(function(n, k){ d.txt(n[0], px[k], ly, { a: 'center', b: 1, s: fs * 1.5, c: lc[k] }); d.txt(a.L(n[1], n[2]), px[k], ly + fs * 1.6, { a: 'center', b: 1, s: fs, c: '#ffffff' }); }); d.txt(a.L('목적', 'Purpose'), px[3], ly + fs * 1.6, { a: 'center', b: 1, s: fs, c: '#ffffff' });
      g.globalAlpha = clamp(1 - v * 2.5, 0, 1); d.txt(a.L('지력', 'Intelligence'), cx, cy + rb * 1.12 + 24, { a: 'center', b: 1, s: fs * 1.4, c: '#ffffff' }); g.globalAlpha = 1;
    } };
  };

  // 03_1 방을 지키던 온도조절기가 제 벽을 두르는 판
  S.thermo = function(a){
    var x = lux(a), CY = 16, PR = 4, R = rng(14), SN = [], AIR = [], BN = 20, i;
    for (i = 0; i < 130; i++) SN.push([R(), R(), .5 + R(), R() * 6.28]); for (i = 0; i < 34; i++) AIR.push([R(), R(), R() * 6.28]);
    function flame(g, X, Y, s, al, t){ if (al < .02) return; [[1, P3.re], [.72, P3.fi], [.44, P3.go]].forEach(function(o, j){ var h = s * o[0] * (1 + .12 * Math.sin(t * 13 + j * 2)), w = s * .42 * o[0], b = Math.sin(t * 9 + j) * s * .08; g.globalAlpha = al; g.beginPath(); g.moveTo(X, Y); g.bezierCurveTo(X - w * 1.7, Y - h * .1, X - w * .7, Y - h * .55, X + b, Y - h); g.bezierCurveTo(X + w * .5, Y - h * .6, X + w * 1.8, Y - h * .2, X, Y); g.fillStyle = o[1]; g.fill(); }); g.globalAlpha = 1; }
    return { warm: 13.1, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, v = ease((t - 7.4) / 1.3) - ease((t - 14.7) / 1.2), wl = clamp((t - 8.2) / 1.6, 0, 1) * (1 - ease((t - 14.5) / .8)), k = 1 - v, sm = W < 500, fs = sm ? 12 : 14.5, cx = W / 2, p = (t % PR) / PR, heat = p < .5, T = heat ? mix(-1, 1, ease(p * 2)) : mix(1, -1, ease(p * 2 - 1)), ht = clamp(Math.min(p * 14, (.5 - p) * 14 + 1), 0, 1), w = (T + 1) / 2, i, j;
      var cy = mix(H * .47, H * .5, v), r = mix(H * .125, H * .16, v), RW = H * .39, hx0 = W * .07, hx1 = W * .93, ey = H * .33, fy = H * .9, S2 = 1 + v * .7;
      x.sky('#2b6f86', cx, 0, W * .7, '#04121a');
      function HX(q){ return cx + (q - cx) * S2; } function HY(q){ return H * .55 + (q - H * .55) * S2; }
      if (k > .01) {
        g.globalAlpha = k; g.beginPath(); g.moveTo(HX(hx0), HY(fy)); g.lineTo(HX(hx0), HY(ey)); g.lineTo(HX(cx), HY(H * .07)); g.lineTo(HX(hx1), HY(ey)); g.lineTo(HX(hx1), HY(fy)); g.closePath(); g.fillStyle = 'rgb(' + Math.round(mix(8, 112, w)) + ',' + Math.round(mix(46, 52, w)) + ',' + Math.round(mix(62, 24, w)) + ')'; g.fill(); g.globalAlpha = 1;
      }
      SN.forEach(function(s){
        var X = ((s[0] + a.t * .05 * s[2]) % 1) * (W + 20) - 10, Y = ((s[1] + a.t * .13 * s[2]) % 1) * (H + 10) - 5, al = .85;
        var sl = (Y - ey) , roof = mix(H * .07, ey, Math.min(1, Math.abs(X - cx) / (cx - hx0))); if (X > hx0 - 2 && X < hx1 + 2 && Y > roof - 3) al *= v;
        var dx = X - cx, dy = Y - cy, D = Math.hypot(dx, dy), rr = RW * 1.13; if (wl > 0 && D < rr * 1.5) { var nd = rr + (D / (rr * 1.5)) * rr * .5; nd = mix(D, nd, wl); X = cx + dx / (D || 1) * nd; Y = cy + dy / (D || 1) * nd; }
        x.on(); x.spark(X, Y, 3.6 * s[2] + 2, '#bfe6ff', al); x.off(); d.dot(X, Y, .9 * s[2] + .4, 'rgba(240,250,255,' + al + ')');
      });
      if (k > .01) {
        g.globalAlpha = k; x.on(); x.neon([HX(hx0), HY(fy), HX(hx0), HY(ey), HX(cx), HY(H * .07), HX(hx1), HY(ey), HX(hx1), HY(fy), HX(hx0), HY(fy)], P3.mi, 2.6, .9 * k); x.off(); g.globalAlpha = k;
        var wx = HX(W * .23), wy = HY(H * .52), ww = H * .125; d.box(wx - ww, wy - ww, ww * 2, ww * 2, 5, '#0a2c44', P3.mi, 2.2); g.save(); g.beginPath(); g.rect(wx - ww, wy - ww, ww * 2, ww * 2); g.clip(); for (i = 0; i < 16; i++) d.dot(wx - ww + ((SN[i][0] + a.t * .07) % 1) * ww * 2, wy - ww + ((SN[i][1] + a.t * .2 * SN[i][2]) % 1) * ww * 2, 1.7, '#e8f6ff'); g.restore(); g.globalAlpha = k; d.line([wx, wy - ww, wx, wy + ww], P3.mi, 1.8); d.line([wx - ww, wy, wx + ww, wy], P3.mi, 1.8);
        var bx = HX(W * .78), bw = H * .1, bt = HY(H * .47), bb = HY(fy) - 2; d.line([bx, bt, bx, HY(H * .24)], '#2c6a70', 9); d.line([bx, bt, bx, HY(H * .24)], '#9fd8d2', 2); d.box(bx - bw, bt, bw * 2, bb - bt, 9, '#0f3a40', P3.te, 2.4); d.box(bx - bw * .66, bb - H * .24, bw * 1.32, H * .2, 7, '#1c0f0c', heat ? P3.fi : '#5d7f80', 2); if (!heat) for (i = 0; i < 3; i++) d.dot(bx + (i - 1) * bw * .3, bb - H * .062, 2.2, '#7a4a3a');
        flame(g, bx, bb - H * .05, H * .165, ht * k * (heat ? 1 : 0), a.t); x.on(); x.spark(bx, bb - H * .13, H * .4, P3.fi, .7 * ht * k * (heat ? 1 : 0)); x.off();
        var wr = [HX(cx) + r * 1.05, cy, bx, cy, bx, bt]; g.globalAlpha = 1; d.line(wr, rgba(P3.mi, .3 * k), 2); x.on(); if (heat) { x.neon(wr, P3.go, 1.8, k); var L1 = bx - wr[0], L2 = bt - cy, LL = L1 + Math.abs(L2); for (i = 0; i < 4; i++) { var f = ((a.t * .8 + i / 4) % 1) * LL; x.spark(f < L1 ? wr[0] + f : bx, f < L1 ? cy : cy + (f - L1) * Math.sign(L2), 9, '#ffffff', k); } }
        AIR.forEach(function(o, m){ var f = (a.t * .3 + o[0]) % 1, c = w > .5 ? P3.fi : P3.te; if (m < 14) { var X0 = W * .36, X = mix(X0, cx - r * .9, f), Y = cy + (o[1] - .5) * H * .34 * (1 - f) + Math.sin(f * 9 + o[2]) * 3; x.spark(X, Y, 8, c, Math.sin(f * 3.14) * k); } else if (heat) { var th = o[2], X = bx - f * W * .5 * (.4 + o[1] * .6), Y = bt - Math.sin(f * 3.14) * H * .1 + o[1] * H * .3; x.spark(X, Y, 13, P3.fi, .9 * Math.sin(f * 3.14) * ht * k); } }); x.off();
        g.globalAlpha = clamp(k * 2 - 1, 0, 1); d.txt(a.L('보일러', 'Boiler'), bx, bt + 13, { a: 'center', b: 1, s: sm ? 11 : 13, c: '#ffffff' }); g.globalAlpha = 1;
      }
      if (wl > 0) {
        g.globalAlpha = wl; var q = g.createRadialGradient(cx, cy, 0, cx, cy, RW); q.addColorStop(0, '#6e3416'); q.addColorStop(1, '#2c1a14'); g.beginPath(); g.arc(cx, cy, RW, 0, 6.2832); g.fillStyle = q; g.fill(); x.on(); x.spark(cx, cy, RW * 1.15, P3.fi, (.35 + .25 * w) * wl); x.spark(cx, cy, RW * 1.7, P3.te, .4 * wl); x.off(); g.globalAlpha = 1;
        for (j = 0; j < 2; j++) for (i = 0; i < BN; i++) {
          var o = ease((wl * 1.5 - ((i * 7 + j * 5) % BN) / BN * .8) / .5); if (o < .01) continue; var st = 6.2832 / BN, h0 = (i + j * .5) * st - 1.57, off = (1 - o) * H * .35, ri = RW * (j ? 1.005 : .9) + off, ro = ri + RW * .088, gp = .022;
          g.globalAlpha = o; g.beginPath(); g.arc(cx, cy, ro, h0 + gp, h0 + st - gp); g.arc(cx, cy, ri, h0 + st - gp, h0 + gp, true); g.closePath(); g.fillStyle = j ? '#1c8f86' : '#2fb8a6'; g.fill(); g.strokeStyle = P3.mi; g.lineWidth = 1.2; g.stroke(); g.globalAlpha = 1;
        }
        x.on(); d.ring(cx, cy, RW * 1.1, rgba(P3.te, .6 * wl), 3); for (i = 0; i < 9; i++) { var f = (a.t * .7 + i * .37) % 1, h = i * 2.399 + Math.floor(a.t * .7 + i * .37) * 1.7; if (f < .4) x.spark(cx + Math.cos(h) * RW * 1.13, cy + Math.sin(h) * RW * 1.13, RW * .17 * (1 - f), '#bfe6ff', (1 - f / .4) * wl); }
        for (i = 0; i < 16; i++) { var h = i * .3927 + a.t * .5, rr = RW * (.72 + .09 * Math.sin(a.t * 1.3 + i * 2)); x.spark(cx + Math.cos(h) * rr, cy + Math.sin(h) * rr, 8, i % 3 ? P3.go : P3.fi, .85 * wl); } x.off();
        flame(g, cx, cy + RW * .84, RW * .33, (heat ? ht : 0) * wl, a.t);
      }
      x.on(); x.spark(cx, cy, r * 2.2, heat ? P3.fi : P3.te, .7); x.off(); d.dot(cx, cy, r + 4, '#04161a'); d.dot(cx, cy, r + 1.5, P3.mi); d.dot(cx, cy, r - 1.5, '#0b2b30');
      function pt(v, q){ var h = -1.5708 + v * 1.15; return [cx + Math.cos(h) * q, cy + Math.sin(h) * q]; }
      for (i = 0; i < 24; i++) { var u = i / 23 * 2 - 1, A = pt(u * 1.7, r * .72), B = pt(u * 1.7, r * .9); d.line([A[0], A[1], B[0], B[1]], u < 0 ? P3.te : P3.fi, r * .055); }
      var s0 = pt(0, r * 1.02), s1 = pt(0, r * .62); d.line([s0[0], s0[1], s1[0], s1[1]], '#ffffff', 3.4); var amp = mix(1, .62, v), A = pt(T * amp, r * .62); x.on(); x.neon([cx, cy, A[0], A[1]], T > 0 ? P3.fi : P3.te, 3); x.off(); d.dot(cx, cy, r * .1, '#ffffff');
      d.txt((20 + T * amp * 2).toFixed(1) + '°', cx, cy + r * .48, { a: 'center', b: 1, s: Math.max(11, r * .32), c: '#ffffff' });
      g.globalAlpha = clamp(k * 2 - 1, 0, 1); d.txt(a.L('시스템', 'System'), 14, 20, { b: 1, s: fs * 1.25, c: '#ffffff' }); d.txt(a.L('온도조절기', 'Thermostat'), cx, cy + r + 17, { a: 'center', b: 1, s: sm ? 11 : 13, c: '#ffffff' });
      g.globalAlpha = clamp(v * 2 - 1, 0, 1); d.txt(a.L('에이전트', 'Agent'), 14, 20, { b: 1, s: fs * 1.25, c: P3.go }); g.globalAlpha = 1;
    } };
  };

  // 03_1 피부에서 기관으로 기관에서 세포막으로 들어가는 확대
  S.nest = function(a){
    var x = lux(a), CY = 14, F = [.13, .2, .1], ZM = Math.log(.62 / .026 / .32), R = rng(21), NO = [], HT = [], i;
    for (i = 0; i < 44; i++) NO.push([R() * 6.28, R(), R() * 6.28, R()]);
    for (i = 0; i <= 80; i++) { var h = i / 80 * 6.2832, sx = Math.pow(Math.sin(h), 3); HT.push([sx * 1.0, -(13 * Math.cos(h) - 5 * Math.cos(2 * h) - 2 * Math.cos(3 * h) - Math.cos(4 * h)) / 16 - .06]); }
    var LIMB = [[[0, -.14, 0, .4], .56], [[-.2, -.24, -.6, .16, -.66, .2], .17], [[.2, -.24, .6, .16, .66, .2], .17], [[-.15, .45, -.2, 1.2], .24], [[.15, .45, .2, 1.2], .24], [[0, -.4, 0, -.55], .17], [[0, -.68, 0, -.7], .38]], ORG = [[-.185, -.13, .075, .19, .12], [.185, -.13, .075, .19, -.12], [-.09, .19, .15, .075, -.2], [.13, .2, .085, .07, .4], [0, -.7, .13, .1, 0]];
    return { warm: 2.9, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, s, cx = W * .5, cy = H * .5, z = ZM * (ease((t - .4) / 8.4) - ease((t - 10.2) / 3.4)), sm = W < 500, fs = sm ? 12 : 14.5, L = [], n, LB = [];
      var s0 = H * .32 * Math.exp(z); s = s0; for (n = 0; n < 3; n++) { L.push([n, s]); s *= F[n]; }
      function poly(P, k, close){ g.beginPath(); P.forEach(function(p, i){ i ? g.lineTo(cx + p[0] * k, cy + p[1] * k) : g.moveTo(cx + p[0] * k, cy + p[1] * k); }); if (close) g.closePath(); }
      function body(w, c, s){ LIMB.forEach(function(l){ var q = l[0].map(function(v, i){ return (i % 2 ? cy : cx) + v * s; }); d.line(q, c, l[1] * s + w); }); }
      function noise(s, r0, sx, al, fig){ x.on(); NO.forEach(function(o, i){ var q = o[0] + Math.sin(a.t * (.9 + o[3]) + o[2]) * .35, f = r0 + .1 + o[1] * .5 + .1 * Math.sin(a.t * 5 * (.5 + o[3]) + o[2]), X = Math.cos(q) * f * sx, Y = Math.sin(q) * f; if (fig && Math.abs(X) < .4 && Y > -.95 ) X += X < 0 ? -.42 : .42; var px = cx + X * s, py = cy + Y * s; if (px < -20 || px > W + 20 || py < -20 || py > H + 20) return; var z = clamp(s * .075, 3, 13); x.spark(px, py, z, P3.re, al); d.line([px, py, px + Math.sin(a.t * 7 + i) * z * .8, py + Math.cos(a.t * 8 + i * 2) * z * .8], rgba('#ff9a8e', .8 * al), 1.3); }); x.off(); }
      g.fillStyle = '#06201f'; g.fillRect(0, 0, W, H);
      L.forEach(function(l, li){
        var k = l[0], s = l[1]; if (s < 5) return; var al = clamp((s - 5) / 16, 0, 1), i, j; if (s * F[k] > H * 60) return; var px = clamp(s * .02, 1.2, 4), edge = s < H * 14;
        g.globalAlpha = al;
        if (k === 0) {
          if (edge) { noise(s, .75, 1.05, .9 * al, true); g.globalAlpha = al; x.on(); body(px * 7, rgba(P3.te, .13), s); x.off(); body(px * 3.4, P3.te, s); body(px * 1.4, P3.mi, s); body(0, '#0b3a3c', s); } else { g.fillStyle = '#0b3a3c'; g.fillRect(0, 0, W, H); }
          if (s > 60 && s < H * 14) {
            var oa = clamp((s - 60) / 60, 0, 1) * al; ORG.forEach(function(o, m){ g.globalAlpha = oa; g.save(); g.translate(cx + o[0] * s, cy + o[1] * s); g.rotate(o[4]); g.beginPath(); g.ellipse(0, 0, o[2] * s, o[3] * s, 0, 0, 6.2832); g.fillStyle = m < 2 ? '#1b6a68' : '#7a3b26'; g.fill(); g.strokeStyle = m < 2 ? P3.mi : P3.fi; g.lineWidth = clamp(s * .008, 1, 4); g.stroke(); g.strokeStyle = rgba(m < 2 ? P3.mi : P3.fi, .35); g.lineWidth = clamp(s * .004, .8, 3); for (j = 1; j < 4; j++) { g.beginPath(); g.ellipse(0, 0, o[2] * s * j / 4, o[3] * s * j / 4, 0, 0, 6.2832); g.stroke(); } g.restore(); });
            g.globalAlpha = oa; var q = []; for (i = 0; i <= 60; i++) q.push(cx + (Math.sin(i * .42) * .15) * s, cy + (.33 + i / 60 * .22 + Math.cos(i * .84) * .012) * s); d.line(q, P3.fi, clamp(s * .028, 2, 40)); d.line(q, '#7a3b26', clamp(s * .018, 1, 30));
            x.on(); LIMB.forEach(function(o, m){ if (m === 0 || m > 4) return; for (i = 0; i < 6; i++) { var f = (a.t * .35 + i / 6) % 1, e = o[0].length - 2; x.spark(cx + mix(o[0][0], o[0][e], f) * s, cy + mix(o[0][1], o[0][e + 1], f) * s, clamp(s * .035, 3, 14), P3.go, .95 * oa); } }); x.off();
          }
          LB.push([s, 1, a.L('피부', 'Skin'), .56, -.02, .3, 4.2]);
        }
        if (k === 1) {
          var b = 1 + .03 * Math.sin(a.t * 5), q = [];
          if (edge) { noise(s, .95, 1.05, .8 * al); g.globalAlpha = al; poly(HT, s * b, 1); g.fillStyle = '#5c1c1d'; g.fill(); HT.forEach(function(p){ q.push(cx + p[0] * s * b, cy + p[1] * s * b); }); x.on(); x.neon(q, P3.re, px * 1.2, al); x.off(); g.globalAlpha = al; d.line(q, '#ffc9ae', px); } else { g.fillStyle = '#5c1c1d'; g.fillRect(0, 0, W, H); }
          if (s > 34 && s < H * 22) {
            var ca = clamp((s - 34) / 50, 0, 1) * al; g.globalAlpha = ca; g.save(); if (edge) { poly(HT, s * b * .93, 1); g.clip(); }
            for (i = -4; i < 5; i++) for (j = -4; j < 5; j++) { if (!i && !j) continue; var X = (i + j * .5) * .43, Y = j * .375, pxx = cx + X * s, pyy = cy + Y * s, cr = s * .197; if (pxx < -cr || pxx > W + cr || pyy < -cr || pyy > H + cr || Math.hypot(X, Y) > 1.5) continue; d.dot(pxx, pyy, cr, '#8a3524'); d.ring(pxx, pyy, cr, P3.fi, clamp(s * .009, 1, 5)); d.dot(pxx, pyy, cr * .34, '#c96a35'); }
            g.restore();
            x.on(); for (i = 0; i < 28; i++) { var p = HT[Math.floor(((a.t * .06 + i / 28) % 1) * 80)]; x.spark(cx + p[0] * s * .9 * b, cy + p[1] * s * .9 * b, clamp(s * .03, 3, 14), P3.go, ca); } x.off();
          }
          LB.push([s, -1, a.L('기관의 막', 'Organ membrane'), .86, -.62, .3, 3.6]);
        }
        if (k === 2) {
          if (edge) {
            noise(s, 1, 1, .85 * al); g.globalAlpha = al; d.dot(cx, cy, s, '#073a3a'); var LN = s > 45 ? 64 : 0; x.on();
            for (i = 0; i < LN; i++) { var h = i / LN * 6.2832, c = Math.cos(h), e = Math.sin(h), rr = s * (1 + .012 * Math.sin(a.t * 3 + i)); [[1, .952], [.88, .928]].forEach(function(o){ d.line([cx + c * rr * o[0], cy + e * rr * o[0], cx + c * rr * o[1], cy + e * rr * o[1]], rgba(P3.go, .8 * al), clamp(s * .008, 1, 4)); x.spark(cx + c * rr * o[0], cy + e * rr * o[0], clamp(s * .06, 4, 40), P3.te, al); x.spark(cx + c * rr * o[0], cy + e * rr * o[0], clamp(s * .026, 2, 18), P3.mi, al); }); }
            if (!LN) x.neon(HT.map(function(p, i){ return i; }).reduce(function(q, i){ var h = i / 80 * 6.2832; q.push(cx + Math.cos(h) * s, cy + Math.sin(h) * s); return q; }, []), P3.te, 2, al); x.off();
          } else { g.fillStyle = '#073a3a'; g.fillRect(0, 0, W, H); }
          if (s > 34 && s < H * 30) {
            var ca = clamp((s - 34) / 50, 0, 1) * al; for (i = 0; i < 6; i++) { var h = i * 1.0472 + a.t * .1, X = cx + Math.cos(h) * s * .62, Y = cy + Math.sin(h) * s * .62; if (Math.abs(X - cx) > W / 2 + s * .2 || Math.abs(Y - cy) > H / 2 + s * .2) continue; g.globalAlpha = ca; g.save(); g.translate(X, Y); g.rotate(h + 1.57); g.beginPath(); g.ellipse(0, 0, s * .15, s * .075, 0, 0, 6.2832); g.fillStyle = '#8a4a1c'; g.fill(); g.strokeStyle = P3.go; g.lineWidth = clamp(s * .009, 1, 5); g.stroke(); g.beginPath(); for (j = 0; j <= 20; j++) { var u = j / 20; g.lineTo((u - .5) * s * .24, Math.sin(j * 1.57) * s * .035); } g.strokeStyle = rgba(P3.go, .8); g.stroke(); g.restore(); }
            g.globalAlpha = ca; d.dot(cx, cy, s * .33, '#052526'); d.ring(cx, cy, s * .33, P3.te, clamp(s * .012, 1.2, 6)); [[P3.te, 5, 7, 0], [P3.fi, 7, 4, 2], [P3.go, 4, 9, 4]].forEach(function(o){ var q = []; for (i = 0; i <= 150; i++) { var h = i / 150 * 6.2832, f = s * .27 * (.56 + .4 * Math.sin(h * o[2] + o[3] + a.t * .3)), e = h * o[1] + o[3] + .5 * Math.sin(h * 3 + a.t * .4); q.push(cx + Math.cos(e) * f, cy + Math.sin(e) * f); } d.line(q, '#052526', clamp(s * .022, 1.5, 6)); d.line(q, rgba(o[0], .85), clamp(s * .01, .7, 2.6)); }); x.on(); for (i = 0; i < 24; i++) { var h = i / 24 * 6.2832 - a.t * .25; x.spark(cx + Math.cos(h) * s * .8, cy + Math.sin(h) * s * .8, clamp(s * .03, 3, 14), P3.go, ca); } x.off();
          }
          LB.push([s, 1, a.L('세포막', 'Cell membrane'), .72, -.72, .3, 2.6]);
        }
        g.globalAlpha = 1;
      });
      LB.forEach(function(l){
        var s = l[0], X = cx + l[1] * l[3] * s, Y = cy + l[4] * s, o = clamp((s - H * .07) / (H * .04), 0, 1) * (1 - ease((s - H * l[6] * .28) / (H * .14))); if (o < .01) return; g.font = '600 ' + fs + 'px ' + FONT; var w = g.measureText(l[2]).width + 18, bx = clamp(X + l[1] * (18 + w / 2), w / 2 + 6, W - w / 2 - 6), by = clamp(Y - 20, 20, H - 60); g.globalAlpha = o; d.line([X, Y, bx, by], '#ffffff', 1.6); d.dot(X, Y, 3.4, '#ffffff'); d.box(bx - w / 2, by - 13, w, 26, 8, '#031416', P3.mi, 1.4); d.txt(l[2], bx, by + 1, { a: 'center', b: 1, s: fs, c: '#ffffff' }); g.globalAlpha = 1;
      });
      var hs = s0 * .13, lg = 1 - ease((s0 - H * (sm ? .55 : 1.02)) / (H * .1)); if (!sm) lg = Math.max(lg, ease((hs - H * .6) / (H * .06)) * (1 - ease((hs - H * .82) / (H * .08)))); if (lg > .01) { g.globalAlpha = lg; d.box(6, H - 46, a.lang === 'en' ? 118 : 112, 42, 6, 'rgba(3,18,20,.82)'); g.globalAlpha = 1; x.on(); x.spark(18, H - 34, 9, P3.go, lg); x.spark(18, H - 15, 9, P3.re, lg); x.off(); g.globalAlpha = lg; d.txt(a.L('안쪽의 질서', 'Order within'), 29, H - 34, { s: 11.5, c: '#ffffff' }); d.txt(a.L('바깥의 흐트러짐', 'Disorder outside'), 29, H - 15, { s: 11.5, c: '#ffffff' }); g.globalAlpha = 1; }
    } };
  };

  // 03_1 ATP 에서 RNA 낱개와 DNA 낱개가 나오는 판
  S.atp = function(a){
    var x = lux(a), CY = 15, DK = '#04161a', ST = starry(46, 17);
    var RB = [[0, -.95], [.9, -.29], [.56, .77], [-.56, .77], [-.9, -.29]], C5 = [-1.42, -1.15], PX = [-2.65, -4.3, -5.95], PY = -1.15, PN = [], HX = [], i;
    [36, -36, -108, 180, 108].forEach(function(q){ q *= Math.PI / 180; PN.push([1.963 + .851 * Math.cos(q), -1.759 + .851 * Math.sin(q)]); });
    [150, 210, 270, 330, 30, 90].forEach(function(q){ q *= Math.PI / 180; HX.push([3.517 + Math.cos(q), -1.759 + Math.sin(q)]); });
    return { warm: 7.45, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, sm = W < 500, s = Math.min(W * .93 / 11.2, H * .6 / 6.1), fs = sm ? 12 : 15, rv = ease((t - 13.4) / 1.2), end = t > 14.6 ? 0 : 1, cut = ease((t - 2.6) / .5) * end, fly = clamp((t - 2.7) / 1.7, 0, 1) * (1 - rv), ox = clamp((t - 7) / 1.5, 0, 1) * (1 - rv), oc = ease((t - 6.8) / .4) * end, al = 1, rf = clamp((t - 4.7) / 1.4, 0, 1), df = clamp((t - 9.3) / 1.4, 0, 1), hold = 1 - ease((t - 13.7) / .9), cx = W / 2 + mix(.95, -.6, ease((t - 2.9) / 1.2) * (1 - rv)) * s, cy = 4 + 4.05 * s, i, j;
      x.sky(P3.te, W * .5, H * .25, W * .55, '#031214'); x.on(); ST.forEach(function(q){ x.spark(q[0] * W, q[1] * H, 2.3 * q[3], P3.mi, .25 + .2 * Math.sin(a.t * 1.3 + q[2])); }); x.off();
      function mol(X, Y, s, al, np, o2, lab){
        if (al < .01) return; function P(p){ return [X + p[0] * s, Y + p[1] * s]; } function bond(p, q, c, w){ var A = P(p), B = P(q); d.line([A[0], A[1], B[0], B[1]], DK, (w || 2.6) * s / 30 + 4 * s / 30); x.on(); x.neon([A[0], A[1], B[0], B[1]], c, (w || 2.6) * s / 30, al); x.off(); g.globalAlpha = al; }
        function ringp(L, f, c){ x.on(); var m = L.reduce(function(m, p){ return [m[0] + p[0] / L.length, m[1] + p[1] / L.length]; }, [0, 0]), M = P(m); x.spark(M[0], M[1], s * 2.1, c, .55 * al); x.off(); g.globalAlpha = al; g.beginPath(); L.forEach(function(p, i){ p = P(p); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = f; g.fill(); }
        function atom(p, n, c, r, f){ p = P(p); d.dot(p[0], p[1], r * s + 1.5, DK); d.dot(p[0], p[1], r * s, c); if (s > 14) d.txt(n, p[0], p[1] + .5, { a: 'center', b: 1, s: f || s * .4, c: DK }); }
        g.globalAlpha = al; bond(RB[1], PN[4], P3.mi); bond(RB[4], C5, P3.go); bond(C5, [PX[0], PY], P3.fi); bond(RB[2], [.62, 1.6], P3.go); bond(RB[3], [-.62, 1.6], P3.go); bond(HX[2], [3.517, -3.4], P3.te);
        ringp(PN, 'rgba(20,120,112,.9)', P3.te); ringp(HX, 'rgba(20,120,112,.9)', P3.te); ringp(RB, 'rgba(150,98,24,.95)', P3.go);
        PN.forEach(function(p, i){ bond(p, PN[(i + 1) % 5], P3.te); }); HX.forEach(function(p, i){ if (i) bond(p, HX[(i + 1) % 6], P3.te); }); RB.forEach(function(p, i){ bond(p, RB[(i + 1) % 5], P3.go); });
        [PN[2], PN[4], HX[3], HX[5]].forEach(function(p){ atom(p, 'N', P3.mi, .25); }); atom([3.517, -3.42], 'NH₂', P3.mi, .4, s * .34); atom(RB[0], 'O', '#ff8d80', .25); atom([-.62, 1.62], 'OH', '#ff8d80', .34, s * .36);
        if (o2 > .5) atom([.62, 1.62], 'H', P3.mi, .29); else atom([.62, 1.62], 'OH', '#ff8d80', .34, s * .36);
        for (var i = np - 1; i >= 0; i--) { if (i) bond([PX[i - 1], PY], [PX[i], PY], P3.fi, 4); } for (i = 0; i < np; i++) phos(X + PX[i] * s, Y + PY * s, s, al); g.globalAlpha = 1;
      }
      function phos(X, Y, s, al){ x.on(); x.spark(X, Y, s * 1.35, P3.fi, .75 * al); x.off(); g.globalAlpha = al; d.dot(X, Y, s * .6 + 2, DK); d.dot(X, Y, s * .6, P3.fi); d.ring(X, Y, s * .48, '#ffe0b0', 1.4); if (s > 14) d.txt('P', X, Y + 1, { a: 'center', b: 1, s: s * .62, c: DK }); g.globalAlpha = 1; }
      var bh = H - (cy + 2.1 * s), by = H - bh * .5 - 7, u = Math.min(bh * .26, sm ? 15 : 24), RX = function(i){ return W * .06 + (i + .5) * W * .37 / 6; }, SL = 3, BC = [P3.te, P3.mi, '#ff8d80', '#6fa8ff'];
      function sug(X, Y, r, o){ g.beginPath(); for (var j = 0; j < 5; j++) { var h = -1.5708 + j * 1.2566; j ? g.lineTo(X + Math.cos(h) * r, Y + Math.sin(h) * r) : g.moveTo(X + Math.cos(h) * r, Y + Math.sin(h) * r); } g.closePath(); g.fillStyle = P3.go; g.fill(); g.strokeStyle = DK; g.lineWidth = 1; g.stroke(); if (o) { d.dot(X + r * .9, Y + r * .95, r * .42, P3.re); } }
      function RY(i){ return by - u * .75 + Math.sin(i * .9 + a.t * .8) * u * .14; }
      var ra = clamp((rf - .85) / .15, 0, 1) * hold, da = clamp((df - .85) / .15, 0, 1) * hold, q = []; for (i = -4; i <= 64; i++) { var f = i / 10; q.push(RX(f - .5), RY(f - .5)); } x.on(); x.neon(q, P3.fi, 2, .75); x.off();
      for (i = 0; i < 6; i++) { var A = i === SL ? ra : 1, X = RX(i), Y = RY(i), m = [1, 2, 3, 0, 2, 1][i]; if (i === SL && A < 1) { d.box(X - u * .42, Y - u * .5, u * .84, u * 2.1, 5, 'rgba(3,18,20,.9)', rgba('#ffffff', .5 + .4 * Math.sin(a.t * 4)), 1.5, [3, 3]); } if (A < .01) continue; g.globalAlpha = A; x.on(); x.spark(X, Y + u * .8, u * 1.1, BC[m], .5 * A); x.off(); g.globalAlpha = A; d.box(X - u * .16, Y + u * .3, u * .32, u * 1.2, 3, BC[m], DK, 1); sug(X, Y, u * .4, 1); d.dot(X - W * .37 / 12, RY(i - .5), u * .2, P3.fi); g.globalAlpha = 1; }
      var hx0 = W * .55, hx1 = W * .95, hn = 14, am = u * 1.02, DSL = 7; function DX(i){ return hx0 + (i + .5) / hn * (hx1 - hx0); } function DP(i, k){ return Math.sin(i * .62 + .02 + k * 3.1416 + .16 * Math.sin(a.t * .9)); }
      for (i = 0; i < hn; i++) { var y0 = by + DP(i, 0) * am, y1 = by + DP(i, 1) * am, m = [2, 0, 3, 1, 1, 2, 3, 0, 2, 1, 0, 3, 2, 1][i], pr = [1, 0, 3, 2][m], X = DX(i); d.line([X, by, X, y1], [BC[3], BC[2], BC[1], BC[0]][m === 0 ? 0 : m === 3 ? 3 : m === 1 ? 1 : 2], sm ? 3 : 5); if (i !== DSL) d.line([X, y0, X, by], BC[m], sm ? 3 : 5); else if (da > 0) { g.globalAlpha = da; d.line([X, y0, X, by], BC[0], sm ? 3 : 5); g.globalAlpha = 1; } }
      x.on(); [0, 1].forEach(function(k){ var Q = []; for (i = 0; i <= 70; i++) { var f = i / 70 * hn - .5; Q.push(DX(f), by + DP(f, k) * am); } x.neon(Q, k ? P3.te : P3.fi, 2.8, .95); }); x.off();
      for (i = 0; i < hn; i++) [0, 1].forEach(function(k){ if (!k && i === DSL && da < 1) return; sug(DX(i), by + DP(i, k) * am, u * .19); });
      var dX = DX(DSL), dY = by + DP(DSL, 0) * am; if (da < 1) { var y2 = (dY + by) / 2, hh = Math.abs(dY - by) + u * .5; d.box(dX - u * .32, y2 - hh / 2 - u * .1, u * .64, hh, 5, 'rgba(3,18,20,.9)', rgba('#ffffff', .5 + .4 * Math.sin(a.t * 4)), 1.5, [3, 3]); if (da) { g.globalAlpha = da; d.line([dX, dY, dX, by], BC[0], sm ? 3 : 5); sug(dX, dY, u * .19); g.globalAlpha = 1; } }
      mol(cx, cy, s, al, cut > .02 ? 1 : 3, oc);
      var fx = -fly * W * .16, fyy = -fly * s * 1.3, pa = al * (1 - ease((fly - .55) / .45)); if (cut > .02 && pa > .01) { var X1 = cx + PX[1] * s + fx, X2 = cx + PX[2] * s + fx, YY = cy + PY * s + fyy; x.on(); x.neon([X1, YY, X2, YY], P3.fi, 4 * s / 30, pa); x.off(); phos(X1, YY, s, pa); phos(X2, YY, s, pa); }
      function burst(X, Y, f, c){ if (f <= 0 || f >= 1) return; x.on(); x.spark(X, Y, s * 2.4 * (1 - f * .4), c, 1 - f); for (var j = 0; j < 12; j++) { var h = j * .5236 + 1; x.spark(X + Math.cos(h) * s * 2 * f, Y + Math.sin(h) * s * 2 * f, s * .26, P3.go, 1 - f); } x.off(); }
      burst(cx + (PX[0] + PX[1]) / 2 * s, cy + PY * s, (t - 2.6) / .9, P3.go); burst(cx + .62 * s, cy + 1.62 * s, (t - 6.85) / .9, P3.re);
      if (oc > .02 && ox < 1) { var X = cx + (.62 + ox * 3.4) * s, Y = cy + (1.62 - Math.sin(ox * 2.2) * 1.0) * s, oa = al * (1 - ease((ox - .7) / .3)); x.on(); x.spark(X, Y, s * 1.3, P3.re, oa); for (j = 1; j < 7; j++) { var f = ox - j * .035; if (f > 0) x.spark(cx + (.62 + f * 3.4) * s, cy + (1.62 - Math.sin(f * 2.2)) * s, s * .5 * (1 - j / 7), P3.re, oa * .8); } x.off(); g.globalAlpha = oa; d.dot(X, Y, s * .4 + 1.5, DK); d.dot(X, Y, s * .4, '#ff6a5c'); d.txt('O', X, Y + .5, { a: 'center', b: 1, s: s * .5, c: '#ffffff' }); g.globalAlpha = 1; }
      function send(f, tx, ty, o){ if (f <= 0 || f >= 1) return; var e = ease(f), x0 = cx + (o ? 3.5 : -3.3) * s, y0 = cy + (o ? 1.3 : 1.5) * s, sc = mix(s * .45, u * .24, e * e * e), X = mix(x0, tx, e), Y = mix(y0, ty, e); x.on(); x.spark(X, Y, sc * 5, P3.mi, .35); x.off(); mol(X, Y, sc, f < .85 ? ease(f / .15) : (1 - f) / .15, 1, o); }
      send(rf, RX(SL), RY(SL) + u * .6, 0); send(df, dX, (dY + by) / 2, 1);
      [[t - 5.95, RX(SL), RY(SL) + u * .5], [t - 10.55, dX, (dY + by) / 2]].forEach(function(o){ burst(o[1], o[2], o[0] / .9, P3.mi); if (o[0] > 0 && hold > 0) { x.on(); x.spark(o[1], o[2], u * 1.6, P3.mi, (.45 + .2 * Math.sin(a.t * 4)) * hold); x.off(); } });
      var n1 = t < 9 ? 1 - ease((t - 2.7) / .25) : ease((t - 14.3) / .25), n3 = ease((t - 7.15) / .25) * (1 - ease((t - 14) / .25)), n2 = ease((t - 3) / .25) * (1 - ease((t - 6.85) / .25)); [[n1, 'ATP', 'ATP', P3.go], [n2, 'RNA 낱개', 'RNA unit', '#ffb7a8'], [n3, 'DNA 낱개', 'DNA unit', P3.mi]].forEach(function(o){ if (o[0] < .02) return; g.globalAlpha = o[0] * al; d.txt(a.L(o[1], o[2]), 14, 22, { b: 1, s: fs * 1.45, c: o[3] }); });
      g.globalAlpha = al; d.txt(a.L('아데닌', 'Adenine'), cx + 1.55 * s, cy - 3.35 * s, { a: 'center', b: 1, s: fs * .92, c: '#ffffff' }); d.txt(a.L('당', 'Sugar'), cx, cy + .05 * s, { a: 'center', b: 1, s: sm ? 10.5 : 13, c: '#ffffff' }); d.txt(a.L('인산', 'Phosphate'), cx + mix(PX[1], PX[0], ease((t - 2.6) / .5) * (1 - rv)) * s, cy + (PY + 1.12) * s, { a: 'center', b: 1, s: fs * .92, c: '#ffffff' });
      g.globalAlpha = 1; d.txt(a.L('RNA 사슬', 'RNA strand'), W * .06, H - 11, { b: 1, s: sm ? 11 : 13, c: '#ffffff' }); d.txt(a.L('DNA 이중나선', 'DNA double helix'), W * .95, H - 11, { a: 'right', b: 1, s: sm ? 11 : 13, c: '#ffffff' });
    } };
  };

  // 03_2 먹고 먹히는 층마다 하나씩 열리는 열의 물길
  S.chain = function(a){
    var x = lux(a), CY = 15, DK = '#03100f', ST = starry(46, 71), PL = starry(40, 72), R = rng(73), AL = [], HT = starry(26, 74), i;
    for (i = 0; i < 17; i++) { var th = i * 2.4, ra = Math.sqrt((i + .3) / 17); AL.push([Math.cos(th) * ra, Math.sin(th) * ra * .82, .15 + R() * .06, R() * 6.28]); }
    return { warm: 9, h: 260, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, sm = W < 500, fs = sm ? 11.5 : 14, sf = H * .27, fl = H - 34, u = Math.min(H * .2, W * .115), cy = H * .63, i, j, k;
      var inS = ease((t - 1.2) / 1.7) - ease((t - 13) / 1.5), inF = ease((t - 5.2) / 2) - ease((t - 12) / 1.9), OP = [1, ease((t - 3) / 1.5) - ease((t - 12.8) / 1.2), ease((t - 7.4) / 1.5) - ease((t - 11.8) / 1.2)];
      var A = [W * .17, cy], B = [W * .465 + (1 - inS) * W * .75, cy + Math.sin(a.t * 1.3) * 4], F = [W * .815 + (1 - inF) * W * .6, cy + Math.sin(a.t * .9 + 1) * 4], fu = u * 1.12, SX = W * .055, SY = H * .1;
      function sea(X, m){ return sf + Math.sin(X * .022 + a.t * 1.1 + m) * 3.5 + Math.sin(X * .051 - a.t * .8 + m * 2) * 1.8; }
      x.sky(P3.fi, SX, SY, W * .5, '#071016'); x.on(); ST.forEach(function(s){ x.spark(W * (.2 + .8 * s[0]), s[1] * sf, 2.2 * s[3], P3.mi, .35 + .3 * Math.sin(a.t * 1.5 + s[2])); }); x.off();
      g.beginPath(); g.moveTo(0, H); for (i = 0; i <= W; i += 6) g.lineTo(i, sea(i, 0)); g.lineTo(W + 6, sea(W, 0)); g.lineTo(W + 6, H); g.closePath(); var q = g.createLinearGradient(0, sf, 0, H); q.addColorStop(0, '#0c4a4c'); q.addColorStop(.5, '#07292d'); q.addColorStop(1, '#041416'); g.fillStyle = q; g.fill();
      x.on(); x.spark(SX, SY, H * .42, P3.fi, .75); x.spark(SX, SY, H * .2, P3.go, 1); x.off(); d.dot(SX, SY, H * .058, '#fff3cf');
      x.on();
      for (i = 0; i < 5; i++) { var bx = A[0] + (i - 2) * u * .42, w = 5 + 3 * Math.sin(a.t * .9 + i * 1.7), y0 = sea(bx * .75, 0), x0 = mix(SX, bx, .5); q = g.createLinearGradient(0, y0, 0, cy + u); q.addColorStop(0, rgba(P3.go, .3)); q.addColorStop(1, rgba(P3.go, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(x0 - w * .5, y0); g.lineTo(x0 + w * .5, y0); g.lineTo(bx + w * 1.6, cy + u); g.lineTo(bx - w * 1.6, cy + u); g.fill(); }
      for (i = 0; i < 12; i++) { var m = (i / 12 + a.t * .32) % 1, c = AL[i], ex = A[0] + c[0] * u, ey = A[1] + c[1] * u, px = mix(SX, ex, m), py = mix(SY, ey, m), L = Math.hypot(ex - SX, ey - SY); d.line([px - (ex - SX) / L * 11, py - (ey - SY) / L * 11, px, py], rgba(P3.go, .9 * Math.sin(m * 3.14)), 1.8); x.spark(px, py, 6, P3.go, Math.sin(m * 3.14)); }
      PL.forEach(function(s){ x.spark(((s[0] + a.t * .008 * s[3]) % 1) * W, mix(sf + 10, H, s[1]), 2.6 * s[3], P3.te, .4 + .25 * Math.sin(a.t + s[2])); });
      x.neon((function(){ var z = []; for (var i = -6; i <= W + 6; i += 8) z.push(i, sea(i, 0)); return z; })(), P3.te, 1.5, .8); x.off();

      [[A[0] + u * .25, A[1] - u * .75], [B[0], B[1] - u * .42], [F[0] + fu * .1, F[1] - fu * .55]].forEach(function(s, n){
        var o = OP[n]; if (o < .01) return; var top = H * .085, y1 = mix(s[1], top, o), N = 26, l = [], r = [], md = []; if (!n) s[0] += u * .1;
        for (i = 0; i <= N; i++) { var v = i / N, y = mix(s[1], y1, v), h = (s[1] - y) / (s[1] - top), cx = s[0] + (n ? 0 : h * W * .02) + Math.sin(h * 7 - a.t * 2.2 + n * 2) * u * .13 * Math.min(1, h * 3), hw = u * (.1 + .26 * h * h); l.push(cx - hw, y); r.push(cx + hw, y); md.push(cx, y); }
        g.beginPath(); for (i = 0; i < l.length; i += 2) g.lineTo(l[i], l[i + 1]); for (i = r.length - 2; i >= 0; i -= 2) g.lineTo(r[i], r[i + 1]); g.closePath(); q = g.createLinearGradient(0, s[1], 0, y1 - 1); q.addColorStop(0, rgba(P3.re, .85)); q.addColorStop(.6, rgba(P3.fi, .5)); q.addColorStop(1, rgba(P3.fi, 0)); g.fillStyle = q; g.fill();
        function edge(p){ for (var i = 0; i < p.length - 2; i += 2) { var f = 1 - i / p.length; d.line([p[i], p[i + 1], p[i + 2], p[i + 3]], rgba(P3.fi, .18 * f * o), 6); d.line([p[i], p[i + 1], p[i + 2], p[i + 3]], rgba(P3.go, .95 * f * o), 1.8); } }
        x.on(); edge(l); edge(r); x.spark(s[0], s[1], u * .7, P3.re, .8 * o);
        HT.forEach(function(e, m){ var v = (e[0] + a.t * .27 * (.7 + .3 * e[3])) % 1, z = Math.floor(v * N) * 2, hw = u * (.1 + .3 * v * v), px = md[z] + (e[1] - .5) * 2 * hw * (1 + Math.max(0, v - .6) * 3.2); x.spark(px, mix(s[1], y1, v), 4.5 + 4 * v, v > .55 ? P3.go : '#ffffff', o * Math.sin(Math.min(1, v * 1.08) * 3.05)); });
        x.off(); var hx = md[md.length - 2] + u * .62; g.globalAlpha = clamp(o * 3 - 2, 0, 1); d.txt(a.L('열', 'Heat'), Math.min(hx, W - (a.lang === 'en' ? 34 : 20)), H * .115, { b: 1, s: fs, c: '#ffd9a8' }); g.globalAlpha = 1;
      });

      function flow(p, e, w, al){ if (al < .02) return; var z = [], j; for (j = 0; j <= 18; j++) z.push(mix(p[0], e[0], j / 18), mix(p[1], e[1], j / 18) + Math.sin(j * .6 - a.t * 3) * 3); x.on(); x.neon(z, P3.go, w, .6 * al); for (j = 0; j < 6; j++) { var m = (j / 6 + a.t * .5) % 1; x.spark(mix(p[0], e[0], m), mix(p[1], e[1], m), 4 + w * 1.6, P3.go, al); } x.off(); }
      var ok1 = clamp(inS * 6 - 5, 0, 1), ok2 = clamp(inF * 6 - 5, 0, 1);
      flow([A[0] + u * .85, cy], [B[0] - u * .62, B[1]], 3.2, ok1); flow([B[0] + u * .5, B[1]], [F[0] - fu * .92, F[1]], 1.8, ok2);
      function cell(px, py, r, ph){ x.on(); x.spark(px, py, r * 2.3, P3.te, .5); x.off(); d.dot(px, py, r + 1.6, DK); d.dot(px, py, r, '#1fae98'); d.ring(px, py, r * .8, 'rgba(216,255,244,.55)', 1); for (var j = 0; j < 3; j++) d.dot(px + Math.cos(ph + j * 2.1 + a.t * .5) * r * .52, py + Math.sin(ph + j * 2.1 + a.t * .5) * r * .52, r * .19, '#0b5f55'); x.on(); x.spark(px, py, r * (.95 + .15 * Math.sin(a.t * 3 + ph)), P3.go, 1); x.off(); }
      AL.forEach(function(c){ cell(A[0] + c[0] * u * .92 + Math.sin(a.t + c[3]) * 2, A[1] + c[1] * u * .92 + Math.cos(a.t * .8 + c[3]) * 2, c[2] * u, c[3]); });
      if (ok1 > .02) for (i = 0; i < 2; i++) { var m = (i / 2 + a.t * .3) % 1; cell(mix(A[0] + u * .8, B[0] - u * .55, m), mix(cy, B[1], m) + Math.sin(m * 6) * 4, u * .13 * ok1 * Math.min(1, m * 5, (1 - m) * 5), i); }
      function pod(px, py, s, ph){
        if (s < 1) return; g.save(); g.translate(px, py); g.rotate(Math.sin(a.t * 2 + ph) * .07); var k = Math.sin(a.t * 7 + ph) * .1;
        [[DK, .13], ['#ffb45c', .06]].forEach(function(o){ g.beginPath(); g.moveTo(-.5 * s, -.1 * s); g.quadraticCurveTo(-.45 * s, (-.75 - k) * s, .42 * s, (-.86 + k) * s); g.moveTo(-.5 * s, .1 * s); g.quadraticCurveTo(-.45 * s, (.75 + k) * s, .42 * s, (.86 - k) * s); g.moveTo(.5 * s, 0); g.lineTo(.92 * s, 0); g.lineTo(1.2 * s, -.2 * s); g.moveTo(.92 * s, 0); g.lineTo(1.2 * s, .2 * s); g.strokeStyle = o[0]; g.lineWidth = o[1] * s + (o[0] === DK ? 1.5 : .8); g.lineCap = g.lineJoin = 'round'; g.stroke(); });
        g.beginPath(); g.moveTo(-.72 * s, 0); g.bezierCurveTo(-.66 * s, -.46 * s, .2 * s, -.46 * s, .72 * s, 0); g.bezierCurveTo(.2 * s, .46 * s, -.66 * s, .46 * s, -.72 * s, 0); g.closePath(); g.fillStyle = '#ffb45c'; g.fill(); g.strokeStyle = DK; g.lineWidth = Math.max(1.4, s * .07); g.stroke();
        [-.12, .14, .38].forEach(function(v, m){ var h = [.32, .26, .16][m]; g.beginPath(); g.moveTo(v * s, -h * s); g.quadraticCurveTo((v + .09) * s, 0, v * s, h * s); g.strokeStyle = 'rgba(110,45,10,.6)'; g.lineWidth = Math.max(1, s * .045); g.stroke(); });
        d.dot(-.46 * s, 0, s * .12, DK); d.dot(-.48 * s, -.02 * s, s * .065, P3.re); x.on(); x.spark(.05 * s, 0, s * .42, P3.go, .9); x.off(); g.restore();
      }
      if (inS > .01) { x.on(); x.spark(B[0], B[1], u * 1.1, P3.fi, .4); x.off(); pod(B[0] + u * .04, B[1], u * .56, 0); pod(B[0] + u * .2, B[1] + u * .82, u * .32, 2); pod(B[0] - u * .42, B[1] + u * .74, u * .27, 4); }
      if (inF > .01) {
        var cyc = (a.t * .42) % 1, gp = ok2 * (.5 + .5 * Math.sin((cyc - .3) * 6.283)), mo = .05 + .16 * gp, tl = Math.sin(a.t * 4.2) * .16, s = fu, E = function(v){ return v * s; };
        x.on(); x.spark(F[0], F[1], fu * 1.7, P3.re, .4); x.off();
        g.save(); g.translate(F[0], F[1]); g.lineJoin = 'round'; g.strokeStyle = DK; g.lineWidth = Math.max(2, s * .055);
        g.beginPath(); g.moveTo(E(.68), 0); g.quadraticCurveTo(E(.9), E(-.1 + tl), E(1.22), E(-.5 + tl)); g.quadraticCurveTo(E(1.04), E(tl), E(1.22), E(.5 + tl)); g.quadraticCurveTo(E(.9), E(.1 + tl), E(.68), 0); g.closePath(); g.fillStyle = '#c42f2c'; g.fill(); g.stroke();
        g.beginPath(); g.moveTo(E(-.3), E(-.45)); g.quadraticCurveTo(E(.05), E(-.92), E(.42), E(-.66)); g.lineTo(E(.36), E(-.28)); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(E(-.95), E(-mo)); g.bezierCurveTo(E(-.7), E(-.5), E(.05), E(-.76), E(.78), E(-.1)); g.lineTo(E(.78), E(.1)); g.bezierCurveTo(E(.1), E(.72), E(-.6), E(.56), E(-.9), E(mo + .06)); g.lineTo(E(-.56), E(.05)); g.closePath(); q = g.createLinearGradient(0, E(-.55), 0, E(.55)); q.addColorStop(0, '#ff4b3e'); q.addColorStop(.52, '#ff6a45'); q.addColorStop(.75, '#ffc98a'); q.addColorStop(1, '#ffe6bd'); g.fillStyle = q; g.fill(); g.stroke();
        g.beginPath(); g.arc(E(-.52), E(.02), E(.4), -.85, .85); g.strokeStyle = 'rgba(80,10,12,.75)'; g.lineWidth = Math.max(1.4, s * .04); g.stroke(); for (i = 0; i < 3; i++) { g.beginPath(); g.arc(E(-.02 + i * .22), E(-.02), E(.16), -1.2, 1.2); g.strokeStyle = 'rgba(80,10,12,.35)'; g.stroke(); }
        g.beginPath(); g.moveTo(E(-.02), E(.14)); g.quadraticCurveTo(E(.3), E(.2 + tl), E(.34), E(.46 + tl)); g.quadraticCurveTo(E(.04), E(.44), E(-.02), E(.14)); g.fillStyle = '#c42f2c'; g.fill(); g.strokeStyle = DK; g.lineWidth = Math.max(1.6, s * .04); g.stroke();
        d.dot(E(-.52), E(-.2), E(.105), DK); d.dot(E(-.52), E(-.2), E(.082), '#fff6df'); d.dot(E(-.545), E(-.2), E(.045), DK); x.on(); x.spark(E(.12), E(.05), E(.36 + .06 * gp), P3.go, .9); x.off(); g.restore();
        if (ok2 > .02) { var m = cyc; pod(mix(B[0] + u * .75, F[0] - fu * .72, m), mix(B[1], F[1], m) + Math.sin(m * 5) * 3, u * .24 * ok2 * Math.min(1, m * 5, (1 - m) * 7), 1); }
      }
      [[A[0], a.L('조류', 'Algae'), 1], [W * .465, a.L('작은 동물', 'Small animal'), inS], [W * .815, a.L('더 큰 동물', 'Bigger animal'), inF]].forEach(function(o){ g.globalAlpha = clamp(o[2] * 2 - 1, 0, 1); d.txt(o[1], o[0], H - 15, { a: 'center', b: 1, s: fs, c: '#ffffff' }); g.globalAlpha = 1; });
    } };
  };

  // 03_3 칸을 잘게 해도 남는 번역본과 원본 사이의 틈
  S.gap = function(a){
    var x = lux(a), CY = 14, SG = 3.5, NC = [10, 20, 40, 80], DK = '#03100f', ST = starry(70, 81), R = rng(82), OC = [], i;
    for (i = 0; i < 9; i++) OC.push([7.3 * Math.pow(1.93, i), .045 * Math.pow(.56, i), R() * 6.28]);
    function f(u){ var h = .2 + .44 * Math.exp(-Math.pow((u - .2) / .17, 2)) + .2 * Math.exp(-Math.pow((u - .45) / .1, 2)) + .07 * Math.exp(-Math.pow((u - .93) / .12, 2)); for (var i = 0; i < 9; i++) h += OC[i][1] * Math.sin(OC[i][0] * u * 6.28 + OC[i][2]); return h; }
    return { warm: 9.6, h: 260, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, sm = W < 500, fs = sm ? 12 : 14, lv = Math.floor(t / SG), tt = t - lv * SG, pv = (lv + 3) % 4, sw = -.06 + 1.12 * ease(tt / 2), SU = .515, q, i;
      function Y(u){ return H - H * f(u); }
      var sy = Y(SU), sx = SU * W, ps = 0; for (i = 0; i < 40; i++) if (-.06 + 1.12 * ease(i / 20) < SU) ps = i / 10;
      var vz = ease((tt - ps - .15) / .9), cl = tt > ps ? lv : pv, span = Math.exp(mix(Math.log(W / NC[pv]), Math.log(W / NC[lv]), vz)) * 2.8;
      function ridge(u0, u1, n, F){ for (var i = 0; i <= n; i++) { var u = mix(u0, u1, i / n); F(u * W, Y(u)); } }
      function tops(c, k){ var m = 0, j; for (j = 0; j <= 10; j++) m = Math.max(m, Y((k + j / 10) * c / W)); return Math.floor((H - m) / c + 1e-6); }
      function tiles(c, k0, k1, mg, near){
        for (var k = k0; k <= k1; k++) { var n = tops(c, k), j, gp = Math.min(2.2 / mg, c * .07); for (j = Math.max(0, near ? n - 5 : 0); j < n; j++) { var e = (n - 1 - j) * c / H, v = .5 + .5 * Math.sin(k * 12.9 + j * 7.3 + a.t * 1.1); g.fillStyle = 'rgb(' + Math.round(mix(40, 8, clamp(e * 2.6, 0, 1)) + 14 * v) + ',' + Math.round(mix(196, 62, clamp(e * 2.6, 0, 1)) + 20 * v) + ',' + Math.round(mix(176, 66, clamp(e * 2.6, 0, 1)) + 16 * v) + ')'; g.fillRect(k * c + gp, H - (j + 1) * c + gp, c - gp * 2, c - gp * 2); } }
      }
      function stairs(c, k0, k1){ g.beginPath(); for (var k = k0; k <= k1; k++) { var y = H - tops(c, k) * c; g.lineTo(k * c, y); g.lineTo((k + 1) * c, y); } }
      function world(u0, u1, n, c0, c1, mg){
        var pu = .8 + .2 * Math.sin(a.t * 3); g.beginPath(); ridge(u0, u1, n, function(X, y){ g.lineTo(X, y); }); g.lineTo(u1 * W, H + 9); g.lineTo(u0 * W, H + 9); g.closePath(); q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#ffb03d'); q.addColorStop(.5, '#ff4b3e'); q.addColorStop(1, '#a3231f'); g.globalAlpha = pu; g.fillStyle = q; g.fill(); g.globalAlpha = 1;
        [[c0, -1], [c1, 1]].forEach(function(o){ var A = Math.floor(u0 * W / o[0]) - 1, B = Math.ceil(u1 * W / o[0]); A = Math.max(0, A); B = Math.min(Math.round(W / o[0]) - 1, B); g.save(); if (c0 !== c1) { g.beginPath(); if (o[1] > 0) g.rect(-9, -9, sw * W + 9, H + 18); else g.rect(sw * W, -9, W * 2, H + 18); g.clip(); } else if (o[1] < 0) { g.restore(); return; }
          stairs(o[0], A, B); g.lineTo((B + 1) * o[0], H + 9); g.lineTo(A * o[0], H + 9); g.closePath(); g.fillStyle = '#052322'; g.fill(); tiles(o[0], A, B, mg); stairs(o[0], A, B); g.strokeStyle = P3.mi; g.lineWidth = 1.6 / mg; g.lineJoin = 'miter'; g.stroke(); g.restore(); });
      }
      x.sky(P3.te, W * .7, H * .3, W * .6, '#04100f'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H * .7, 2.4 * s[3], P3.mi, .35 + .3 * Math.sin(a.t * 1.4 + s[2])); }); x.off();
      world(0, 1, Math.round(W / 2), W / NC[pv], W / NC[lv], 1);
      var z = []; ridge(0, 1, Math.round(W / 2), function(X, y){ z.push(X, y); }); x.on(); x.neon(z, P3.go, 2, 1);
      if (tt < 2.1) { var X = sw * W, yy = Y(clamp(sw, 0, 1)); q = g.createLinearGradient(X - 60, 0, X, 0); q.addColorStop(0, rgba(P3.te, 0)); q.addColorStop(1, rgba(P3.te, .35)); g.fillStyle = q; g.beginPath(); g.moveTo(X - 60, H); ridge((X - 60) / W, X / W, 24, function(p, y){ g.lineTo(p, y); }); g.lineTo(X, H); g.fill(); x.neon([X, yy, X, H], P3.mi, 2, .9); x.spark(X, yy, 26, P3.mi, 1); for (i = 0; i < 9; i++) x.spark(X - ((i * 17 + a.t * 60) % 60), yy + ((i * 53) % 97) / 97 * (H - yy), 6, P3.mi, .8); }
      x.off();

      var LR = Math.min(H * .285, W * .19), lx = W - LR - (sm ? 14 : W * .07), ly = LR + H * .045, mg = LR * 2 / span, sr = span / 2, cY = sy, an = Math.atan2(ly - cY, lx - sx), hr = Math.max(sr, 5);
      x.on(); [-1, 1].forEach(function(s){ var p = an + s * 1.5; d.line([sx + Math.cos(p) * hr, cY + Math.sin(p) * hr, lx + Math.cos(p) * LR, ly + Math.sin(p) * LR], rgba(P3.mi, .5), 1.4); }); x.spark(lx, ly, LR * 1.55, P3.fi, .45); x.off();
      d.ring(sx, cY, hr, DK, 4.5); d.ring(sx, cY, hr, '#ffffff', 2);
      d.dot(lx, ly, LR + 6, DK); g.save(); g.beginPath(); g.arc(lx, ly, LR, 0, 6.2832); g.clip(); g.fillStyle = '#071d20'; g.fillRect(lx - LR, ly - LR, LR * 2, LR * 2);
      g.translate(lx, ly); g.scale(mg, mg); g.translate(-sx, -cY); var u0 = SU - sr * 1.05 / W, u1 = SU + sr * 1.05 / W, cc = W / NC[cl]; world(u0, u1, 90, cc, cc, mg); g.restore();
      g.save(); g.beginPath(); g.arc(lx, ly, LR, 0, 6.2832); g.clip(); z = []; ridge(u0, u1, 90, function(X, y){ z.push(lx + (X - sx) * mg, ly + (y - cY) * mg); }); x.on(); x.neon(z, P3.go, 2.6, 1); for (i = 0; i < 10; i++) { var m = Math.floor(((i / 10 + a.t * .06) % 1) * 90) * 2; x.spark(z[m], z[m + 1] + 5, 9, P3.go, .5 + .5 * Math.sin(a.t * 4 + i * 2)); } x.off(); g.restore();
      d.ring(lx, ly, LR + 2, P3.mi, 3); x.on(); d.ring(lx, ly, LR + 3, rgba(P3.te, .4), 9); x.off();
      var ty = ly - LR * .62, gx = lx + LR * .36; d.txt(a.L('틈', 'Gap'), gx, ty, { a: 'center', b: 1, s: fs * 1.25, c: '#ffffff' });
      [[P3.go, a.L('원본', 'Original')], [P3.te, a.L('번역본', 'Translation')]].forEach(function(o, m){ var X = 16 + (m ? (a.lang === 'en' ? 5.6 : 3.9) * fs + 16 : 0), y = 20; if (m) d.box(X, y - 6, 12, 12, 2, o[0], P3.mi, 1.2); else { x.on(); x.neon([X, y + 3, X + 4, y - 3, X + 8, y + 2, X + 13, y - 4], o[0], 2, 1); x.off(); } d.txt(o[1], X + 20, y + 1, { b: 1, s: fs, c: '#ffffff' }); });
    } };
  };

  // 03_3 지금 답할 물음만 확정하고 나머지는 선반에 보류하는 한 층 위의 연산
  S.hold = function(a){
    var x = lux(a), CY = 17, DK = '#03100f', ST = starry(60, 91), CO = [P3.te, '#6fb7ff', P3.mi], GO = [0, 3], SL = { 1: 3, 2: 2, 4: 1, 5: 0 }, TB = 11.7;
    return { warm: 10.55, h: 290, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, sm = W < 500, fs = sm ? 12 : 14.5, r = Math.min(H * .064, W * .05), sx = W * .235, ly = H * .56, ey = H * .2, x0 = W * .5, cw = W * .47 / 4, B1 = H * .335, B2 = H * .585, B3 = H * .83, sc = ease((t - 15.4) / 1.2), en = 12, i, k, vd = null;
      function slot(n, b){ return [x0 + cw * (n + .5), b - r - 5]; }
      [[1.3, 0], [7.3, 1], [TB + 2.2, 2]].forEach(function(o){ en -= 3 * ease((t - o[0]) / .9); }); en += 9 * sc;
      x.sky(P3.te, sx, ey, W * .55, '#04100f'); x.on(); ST.forEach(function(s){ x.spark(s[0] * W, s[1] * H * .85, 2.3 * s[3], P3.mi, .3 + .25 * Math.sin(a.t * 1.4 + s[2])); }); x.off();

      function fog(px, py, s, c, ph, al, jar){
        if (al <= .01) return; x.on(); for (var j = 0; j < 5; j++) { var th = ph + j * 1.257 + a.t * .7; x.spark(px + Math.cos(th) * s * .5, py + Math.sin(th * 1.3) * s * .45, s * 1.25, c, .42 * al); } x.off();
        g.globalAlpha = al; d.txt('?', px + Math.sin(a.t * 2 + ph) * s * .05, py + s * .06, { a: 'center', b: 1, s: s * 1.35, c: '#ffffff' }); g.globalAlpha = 1;
        if (jar > .01) { d.ring(px, py, s, rgba(DK, .8 * jar * al), 4.5); d.ring(px, py, s, rgba(c, jar * al), 2); g.beginPath(); g.arc(px, py, s * .76, 3.5, 4.4); g.strokeStyle = 'rgba(255,255,255,' + .75 * jar * al + ')'; g.lineWidth = 2; g.stroke(); }
      }
      function gem(px, py, s, al, b){
        if (al <= .01) return; x.on(); x.spark(px, py, s * (2.1 + b), P3.go, (.55 + .4 * b) * al); if (b > .01) for (var j = 0; j < 12; j++) { var th = j * .5236, q = s * (1.2 + 1.6 * (1 - b)); d.line([px + Math.cos(th) * q, py + Math.sin(th) * q, px + Math.cos(th) * (q + s * .6 * b), py + Math.sin(th) * (q + s * .6 * b)], rgba(P3.go, b * al), 2); } x.off();
        g.globalAlpha = al; g.beginPath(); for (var j = 0; j < 6; j++) g.lineTo(px + Math.cos(j * 1.0472 - .5236) * s, py + Math.sin(j * 1.0472 - .5236) * s); g.closePath(); var q = g.createLinearGradient(px, py - s, px, py + s); q.addColorStop(0, '#fff0bd'); q.addColorStop(1, '#ff9b3d'); g.fillStyle = q; g.fill(); g.strokeStyle = DK; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke(); d.line([px - s * .42, py + s * .02, px - s * .1, py + s * .36, px + s * .45, py - s * .32], '#3a1505', Math.max(2.6, s * .2)); g.globalAlpha = 1;
      }
      function board(y, c, al){ if (al <= .01) return; x.on(); x.neon([x0, y, x0 + cw * 4, y], c, 2.4, al); x.off(); for (var j = 0; j < 2; j++) d.line([x0 + cw * (.35 + j * 3.3), y + 3, x0 + cw * (.35 + j * 3.3), y + 9], rgba(c, .7 * al), 2.4); }
      var dy = B2 - B1;
      board(B1 - dy * sc, P3.te, 1 - 2.6 * sc); board(B2 - dy * sc, P3.te, 1); board(B2 + dy * .5 * (1 - sc), P3.te, sc); board(B3, P3.go, 1);

      function move(p, q, v, up){ v = ease(v); return [mix(p[0], q[0], v), mix(p[1], q[1], v) - Math.sin(v * 3.1416) * up]; }
      for (k = 0; k < 4; k++) if (k) { var p = slot(k, B1 - dy * sc); fog(p[0], p[1] + Math.sin(a.t * 1.5 + k) * 1.5, r, CO[k % 3], k * 2, 1 - 2.6 * sc, 1); }
      var ITEMS = []; for (k = 0; k < 10; k++) ITEMS.push([k % 6, k * 2 + (k > 5 ? CY - 12 : 0)]);
      ITEMS.forEach(function(o){
        var n = o[0], s0 = o[1], c = CO[(SL[n] === undefined ? n + 1 : SL[n]) % 3], ph = SL[n] === undefined ? n * 2 : SL[n] * 2, q = (s0 - t) / 2;
        if (q > 0) { var m = Math.floor(q), v = m + ease((q - m) * 1.5); fog(sx - v * Math.max(r * 2.9, W * .105), ly + Math.sin(a.t * 1.8 + n * 1.7) * 4, r, c, ph, 1, 0); return; }
        var e = t - s0, now = GO.indexOf(n);
        if (e < 1.3) { vd = [e, now >= 0]; fog(sx, ly, r, c, ph, 1, 0); return; } e -= .3;
        if (now >= 0) { var T = slot(2 - now, B3), P = move([sx, ly], T, (e - 1) / .9, 0), v = ease((e - 1) / .6), w = P[1] - sc * H * .06; fog(P[0], P[1], r, c, ph, 1 - v, 0); gem(P[0], w, r, v * (1 - 1.6 * sc), clamp(1 - (e - 1.7) / .9, 0, 1) * (e > 1.5 ? 1 : 0)); }
        else { var T = slot(SL[n], B2), P = move([sx, ly], T, (e - 1) / .9, H * .07); fog(P[0], P[1] - dy * sc + Math.sin(a.t * 1.5 + SL[n]) * 1.5, r, c, ph, 1, ease((e - 1.4) / .5)); }
      });
      var S1 = slot(0, B1), e = t - TB, T = slot(0, B3);
      if (e < 0) fog(S1[0], S1[1] + Math.sin(a.t * 1.5) * 1.5, r * (1 + .12 * ease((e + .5) / .5)), CO[0], 0, 1, 1);
      else if (e < .9) { var P = move(S1, [sx, ly], e / .9, 0); fog(P[0], P[1], r * (1.12 - .12 * ease(e / .9)), CO[0], 0, 1, 1 - ease(e / .5)); }
      else if (e < 2.2) { vd = [e - .9, true]; fog(sx, ly, r, CO[0], 0, 1, 0); }
      else { e -= .4; var P = move([sx, ly], T, (e - 1.8) / .9, 0), v = ease((e - 1.8) / .6); fog(P[0], P[1], r, CO[0], 0, 1 - v, 0); gem(P[0], P[1] - sc * H * .06, r, v * (1 - 1.6 * sc), clamp(1 - (e - 2.5) / .9, 0, 1) * (e > 2.3 ? 1 : 0)); }

      var on = vd ? Math.min(1, vd[0] * 5, (1.3 - vd[0]) * 6) : 0, dec = vd ? ease((vd[0] - .25) / .2) : 0, vc = vd && dec > .5 ? (vd[1] ? P3.go : P3.te) : P3.mi, er = Math.min(H * .085, W * .085);
      if (on > .01) { g.beginPath(); g.moveTo(sx - er * .35, ey + er * .5); g.lineTo(sx + er * .35, ey + er * .5); g.lineTo(sx + r * 1.7, ly + r * 1.1); g.lineTo(sx - r * 1.7, ly + r * 1.1); g.closePath(); var q = g.createLinearGradient(0, ey, 0, ly + r); q.addColorStop(0, rgba(vc, .7 * on)); q.addColorStop(1, rgba(vc, .08 * on)); x.on(); g.fillStyle = q; g.fill(); d.ring(sx, ly, r * (1.25 + .1 * Math.sin(a.t * 9)), rgba(vc, on), 2.4); x.off(); }
      var fy = H * .355; d.line([0, fy, W * .47, fy], rgba(P3.mi, .55), 1.4, [2, 4]);
      x.on(); x.spark(sx, ey, er * 2.7, vc, .45 + .35 * on); x.off();
      function lid(){ g.beginPath(); g.moveTo(sx - er * 1.45, ey); g.quadraticCurveTo(sx, ey - er * 1.75, sx + er * 1.45, ey); g.quadraticCurveTo(sx, ey + er * 1.75, sx - er * 1.45, ey); g.closePath(); }
      lid(); g.strokeStyle = DK; g.lineWidth = 7; g.stroke(); g.fillStyle = '#effff9'; g.fill(); g.save(); g.clip(); var gz = vd ? 1 : .55; d.dot(sx, ey + er * .2 * gz, er * .58, vc === P3.mi ? '#17917f' : vc === P3.go ? '#ff9b3d' : '#17b39d'); d.dot(sx, ey + er * .24 * gz, er * .29, DK); d.dot(sx - er * .18, ey, er * .1, '#ffffff'); g.restore(); lid(); g.strokeStyle = vc; g.lineWidth = 2.6; g.stroke();
      d.txt(a.L('지금 답할까?', 'Answer now?'), sx, H * .06, { a: 'center', b: 1, s: fs, c: '#ffffff' });
      if (vd && dec > 0) { g.globalAlpha = dec * on; d.txt(vd[1] ? a.L('지금', 'Now') : a.L('나중에', 'Later'), sx, ly + r * 1.25 + 15, { a: 'center', b: 1, s: fs, c: vd[1] ? P3.go : '#8ff0e0' }); g.globalAlpha = 1; }
      d.txt(a.L('보류', 'Held off'), x0, H * .06, { b: 1, s: fs, c: '#8ff0e0' }); d.txt(a.L('확정', 'Settled'), x0 + cw * 4, B3 - r - 5, { a: 'right', b: 1, s: fs, c: P3.go });

      var bx = a.lang === 'en' ? fs * 3.9 + 16 : fs * 3.2 + 16, by = H - 25, sw = (W - bx - 16) / 12; d.txt(a.L('에너지', 'Energy'), 14, by + 6, { b: 1, s: fs, c: '#ffffff' });
      for (i = 0; i < 12; i++) { var v = clamp(en - i, 0, 1); d.box(bx + i * sw + 1.5, by, sw - 3, 12, 3, 'rgba(255,155,61,.08)', rgba(P3.fi, .55), 1); if (v > .01) { x.on(); x.spark(bx + (i + .5) * sw, by + 6, sw * .8, P3.fi, .35 * v); x.off(); d.box(bx + i * sw + 1.5, by, (sw - 3) * v, 12, 3, i % 2 ? '#ffb04d' : '#ffa03f'); } }
      [[1.3, 2], [7.3, 1], [TB + 2.2, 0]].forEach(function(o){ var e = t - o[0]; if (e < 0 || e > 1.5) return; var T = slot(o[1], B3), S = [bx + en * sw, by]; x.on(); for (i = 0; i < 14; i++) { var m = e * 1.3 - i * .06; if (m <= 0 || m >= 1) continue; x.spark(mix(S[0], T[0], m) + Math.sin(i * 2.4) * 16 * Math.sin(m * 3.14), mix(S[1], T[1], ease(m)), 9, i % 3 ? P3.go : '#ffffff', 1); } x.off(); });
    } };
  };

  // 04_1 뭉친 대상을 갈라 축을 세우고 눈금을 새겨 좌표를 재는 장면
  S.dim = function(a){
    var x = lux(a), CY = 12.5, ST = starry(50, 41), CO = [P4.cy, P4.go, P4.vi], DK = '#050d1c', N = [12, 20, 10], V = [9, 7, 5];
    var NM = a.L('월세|역까지|햇빛', 'Rent|To station|Sun').split('|'), UN = a.L('5만 원|1분|1시간', '50,000 won|1 min|1 hour').split('|'), VA = a.L('45만 원|7분|5시간', '450,000 won|7 min|5 hours').split('|');
    return { warm: 8.6, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, sm = W < 500, fs = sm ? 11.5 : 14, back = ease((t - 10.6) / 1.3), s = ease((t - 2.1) / 1.1) * (1 - back), R0 = Math.min(H * .235, W * .15), R = R0 * (1.25 - .25 * s), cl = sm ? R0 + 14 : W * .18, cx = mix(W * .5, cl, s), cy = H * .53, gap = H * .245 - R0 * 2 / 3, x0 = cl + R0 + (sm ? 12 : 26), x1 = W - (sm ? 16 : 34), keep = 1 - ease((t - 10.4) / .7), i, j;
      x.sky(P4.bl, cx, cy, W * .6); x.on(); ST.forEach(function(p){ x.spark(p[0] * W, p[1] * H, 2.2 * p[3], P4.ice, .3 + .25 * Math.sin(a.t * 1.6 + p[2])); }); x.spark(cx, cy, R * 2.3, P4.bl, .55 * (1 - s)); x.off();
      function rim(th){ return R * (1 + (1 - s) * (.05 * Math.sin(th * 3 + a.t * 2) + .035 * Math.sin(th * 5 - a.t * 2.7))); }
      function pt(th, m){ var r = rim(th); return [cx + Math.cos(th) * r * (1 + .02 * s), cy + Math.sin(th) * r + (m - 1) * gap * s]; }
      var Y = [0, 1, 2].map(function(m){ return cy + (m - 1) * (gap + R * 2 / 3 * .98) * s + (m - 1) * R * .653 * (1 - s); }), PX = [];
      function swirl(dy){ x.on(); for (var k = 0; k < 9; k++) { var q = a.t * (.7 + k * .06) * (k % 2 ? 1 : -1) + k * 2.1, rr = R * (.25 + .5 * ((k * .37) % 1)); x.spark(cx + Math.cos(q) * rr, cy + Math.sin(q * 1.2) * rr + dy, R * .72, CO[k % 3], .5 * (1 - s)); } x.off(); }
      if (s < .02) { g.beginPath(); for (j = 0; j < 60; j++) { var e0 = pt(j / 60 * 6.283185, 1); j ? g.lineTo(e0[0], e0[1]) : g.moveTo(e0[0], e0[1]); } g.closePath(); g.save(); g.fillStyle = '#0b2450'; g.fill(); g.clip(); swirl(0); g.restore(); }
      [0, 1, 2].forEach(function(m){
        var lo = Math.asin([-1, -1 / 3, 1 / 3][m]), hi = Math.asin([-1 / 3, 1 / 3, 1][m]), r = [], l = [];
        for (j = 0; j <= 16; j++) { r.push(pt(mix(lo, hi, j / 16), m)); l.push(pt(3.14159265 - mix(hi, lo, j / 16), m)); }
        function path(){ g.beginPath(); r.concat(l).forEach(function(p, k){ k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); }
        if (s >= .02) { g.save(); path(); g.fillStyle = '#0b2450'; g.fill(); g.clip(); swirl((m - 1) * gap * s);
        g.globalAlpha = s; g.fillStyle = CO[m]; g.fillRect(cx - R * 1.2, Y[m] - R, R * 2.4, R * 2); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(cx - R * 1.2, Y[m] - R * .4, R * 2.4, R * .2); g.globalAlpha = 1; g.restore(); }
        x.on(); [r, l].forEach(function(e){ var q = []; e.forEach(function(p){ q.push(p[0], p[1]); }); x.neon(q, s > .5 ? CO[m] : P4.ice, 2, .95); });
        if (s > .02) { if (m) x.neon([l[16][0], l[16][1], r[0][0], r[0][1]], CO[m], 1.6, s); if (m < 2) x.neon([r[16][0], r[16][1], l[0][0], l[0][1]], CO[m], 1.6, s); }
        x.off(); g.globalAlpha = clamp(s * 4 - 3, 0, 1); d.txt(NM[m], cx, Y[m] + 1, { a: 'center', b: 1, s: fs, c: m === 2 ? '#ffffff' : DK }); g.globalAlpha = 1;
      });
      var cu = clamp((t - 1.5) / .7, 0, 1), ca = Math.sin(cu * 3.1416);
      if (ca > .01) { x.on(); [-1, 1].forEach(function(k){ var y = cy + k * R / 3, e = cx - R * 1.6 + cu * R * 3.2; x.neon([cx - R * 1.6, y, e, y], P4.ice, 2.2, ca); x.spark(e, y, 26, '#ffffff', ca); }); x.off(); }
      [0, 1, 2].forEach(function(m){
        var y = Y[m], gr = ease((t - 3.1 - m * .15) / .9) * keep, xe = mix(cx + R * .95, x1, gr), st = (x1 - x0 - 12) / N[m], X = function(k){ return x0 + k * st; }; if (gr < .01) return;
        d.line([cx + R * (m === 1 ? 1.03 : .95), y, xe, y], rgba(DK, gr), 8); x.on(); x.neon([cx + R * (m === 1 ? 1.03 : .95), y, xe - 6, y], CO[m], 2.2, gr); if (gr < .99) x.spark(xe, y, 20, CO[m], gr); x.off();
        g.beginPath(); g.moveTo(xe + 2, y); g.lineTo(xe - 9, y - 5.5); g.lineTo(xe - 9, y + 5.5); g.closePath(); g.fillStyle = rgba(CO[m], gr); g.fill();
        for (j = 0; j < N[m]; j++) { var b = t - 4.1 - m * .2 - j / N[m] * 1, al = ease(b / .15) * keep; if (al <= 0) continue; d.line([X(j), y - 5, X(j), y + 5], rgba(P4.ice, .9 * al), 1.4); if (b < .5) { x.on(); x.spark(X(j), y, 16, CO[m], 1 - b / .5); x.off(); } }
        var ua = ease((t - 4.7 - m * .15) / .5) * keep, uy = y + 11;
        if (ua > .01) { var c = rgba(P4.ice, ua); d.line([X(1), uy - 2, X(1), uy + 3, X(2), uy + 3, X(2), uy - 2], c, 1.4); d.txt(UN[m], X(1), uy + 13, { s: fs - 1, c: c }); }
        var mv = ease((t - 5.7 - m * .3) / 1.2), px = X(V[m] * mv), ma = ease((t - 5.6 - m * .3) / .2) * keep, lk = clamp((t - 6.9 - m * .3) / .6, 0, 1); PX.push([px, y, lk]);
        if (ma > .01) { x.on(); x.neon([X(0), y, px, y], CO[m], 4, ma); x.spark(px, y, 24 + 5 * Math.sin(a.t * 4 + m), CO[m], ma); if (lk > 0 && lk < 1) d.ring(px, y, 6 + lk * 34, rgba(P4.ice, 1 - lk), 2); x.off(); g.globalAlpha = ma; d.dot(px, y, 7.5, DK); d.dot(px, y, 5, '#ffffff'); g.globalAlpha = ease(lk * 2) * keep; d.txt(VA[m], Math.min(px, W - 8 - (g.font = '600 ' + (fs + 2) + 'px ' + FONT, g.measureText(VA[m]).width / 2)), y - 19, { a: 'center', b: 1, s: fs + 2, c: '#ffffff' }); g.globalAlpha = 1; }
      });
      var hd = a.L('축명|단위|좌표', 'Axis name|Unit|Coordinate').split('|'), hx = [cx, x0 + (x1 - x0 - 12) / 12, x0 + (x1 - x0 - 12) * .75], hy = H * .07;
      [3.1, 4.7, 6.9].forEach(function(b, m){ var al = ease((t - b) / .5) * keep; if (al < .01) return; g.globalAlpha = al; d.txt(hd[m], hx[m], hy, { a: m === 1 ? 'left' : 'center', b: 1, s: fs, c: P4.ice }); g.globalAlpha = 1; });
      var f1 = ease((t - 2.9) / .5) * keep, f2 = ease((t - 5.6) / .5) * keep, fy = H - 14;
      g.globalAlpha = f1; d.txt(a.L('디.. 가른다', 'di-: split'), cx, fy, { a: 'center', s: fs, c: C.ink }); g.globalAlpha = f2; d.txt(a.L('멘션.. 잰다', '-mension: measure'), (x0 + x1) / 2, fy, { a: 'center', s: fs, c: C.ink }); g.globalAlpha = 1;
    } };
  };

  // 04_1 뒤의 실체가 있다가 없어져도 그대로인 잰 값과 계약
  S.behind = function(a){
    var x = lux(a), CY = 9, ST = starry(60, 47), DK = '#050d1c', CO = [P4.cy, P4.go, P4.ice], R = rng(23), PU = [];
    for (var n = 0; n < 34; n++) PU.push([R() * 2 - 1, R(), R() * 6.28, .6 + R() * .7]);
    var NM = a.L('월세|역까지|햇빛', 'Rent|To station|Sun').split('|'), VA = a.L('45만 원|7분|5시간', '450,000 won|7 min|5 hours').split('|');
    return { warm: 1.9, h: 270, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, t = a.t % CY, sm = W < 500, fs = sm ? 12 : 14.5, cx = W * .5, bw = Math.min(W * .36, H * .72), top = H * .07, bot = H * .66, off = t < 4.75, u = ease((t - (off ? .9 : 5.4)) / 2.7), L = cx - bw - 22, Q = cx + bw + 22, bx = off ? mix(Q, L, u) : mix(L, Q, u), i, j;
      x.sky(P4.vi, cx, H * .35, W * .55, '#060a1e'); x.on(); ST.forEach(function(p){ x.spark(p[0] * W, p[1] * H, 2.2 * p[3], P4.ice, .3 + .25 * Math.sin(a.t * 1.6 + p[2])); }); x.off();
      function hulk(k){ var q = [], m = 60; for (j = 0; j <= m; j++) { var v = j / m * 3.14159, c = Math.cos(v), s = Math.sin(v), w = 1 + .035 * Math.sin(v * 6 + a.t * 1.3 + k * 4) + .025 * Math.sin(v * 9 - a.t * 1.7); q.push(cx - Math.sign(c) * Math.pow(Math.abs(c), .8) * bw * k * w, bot - Math.pow(s, .72) * (bot - top) * (.2 + .8 * k) * (1 + (w - 1) * .8)); } return q; }
      function shape(q){ g.beginPath(); for (j = 0; j < q.length; j += 2) j ? g.lineTo(q[j], q[j + 1]) : g.moveTo(q[j], q[j + 1]); g.closePath(); }
      var O = hulk(1);
      function half(on){
        g.save(); g.beginPath(); if (on) g.rect(0, 0, bx, H); else g.rect(bx, 0, W - bx, H); g.clip();
        if (on) {
          g.save(); shape(O); g.fillStyle = 'rgba(70,48,170,.6)'; g.fill(); g.clip(); x.on();
          PU.forEach(function(p){ var v = (p[1] + a.t * .035 * p[3]) % 1; x.spark(cx + p[0] * bw * .9 + Math.sin(a.t * .6 + p[2]) * 16, bot - v * (bot - top), H * .2 * p[3], p[2] > 4 ? P4.bl : P4.vi, .3 * Math.sin(v * 3.1416)); }); x.off(); g.restore();
          x.on(); for (i = 1; i < 6; i++) x.neon(hulk(1 - i * .15), P4.vi, 1.1, .55 - i * .06); x.neon(O, '#b9a4ff', 2.6, .95); x.off();
        } else d.line(O, 'rgba(160,180,215,.75)', 2.2, [2, 7]);
        g.restore();
      }
      half(true); half(false);
      var be = Math.sin(clamp(u, 0, 1) * 3.1416);
      if (be > .02) { x.on(); x.neon([bx, 8, bx, bot + 6], P4.ice, 2, Math.min(1, be * 2)); x.spark(bx, H * .35, H * .3, P4.vi, .6 * be); for (i = 0; i < 9; i++) { var f = (a.t * .8 + i * .37) % 1; x.spark(bx + (i % 2 ? 1 : -1) * f * 40, top + ((i * .29) % 1) * (bot - top), 9 * (1 - f), P4.ice, be * (1 - f)); } x.off(); }
      var yes = off ? 1 - u : u, ya = clamp(yes * 5 - 1.2, 0, 1), na = clamp((1 - yes) * 5 - 1.2, 0, 1);
      function lab(s, left, al, c){ g.globalAlpha = al; d.txt(s, left ? 14 : W - 14, 20, { a: left ? 'left' : 'right', b: 1, s: fs, c: c }); g.globalAlpha = 1; }
      lab(a.L('실체가 있다', 'Substance'), true, ya, '#cfc0ff'); lab(a.L('실체가 없다', 'No substance'), false, na, '#c3d0e6');
      var gp = sm ? 8 : 18, pw = Math.min(176, (W - 24 - gp * 2) / 3), ph = H * .21, py = H * .47, sx = cx - pw * 1.5 - gp, cyy = H * .9, chh = H * .125, cw = sm ? 150 : 190;
      for (i = 0; i < 3; i++) {
        var px = sx + i * (pw + gp), mx = px + pw / 2, ex = cx + (i - 1) * cw * .28, q = [], y0 = py + ph, y1 = cyy - chh / 2;
        for (j = 0; j <= 20; j++) { var v = j / 20; q.push(mix(mx, ex, ease(v)), mix(y0, y1, v)); } x.on(); x.neon(q, CO[i], 1.8, .85); for (j = 0; j < 2; j++) { var v = (a.t / 1.5 + j / 2 + i * .17) % 1; x.spark(mix(mx, ex, ease(v)), mix(y0, y1, v), 9, '#ffffff', .95); } x.spark(mx, py + ph / 2, pw * .62, CO[i], .28); x.off();
        d.box(px, py, pw, ph, 10, DK, DK, 7); d.box(px, py, pw, ph, 10, '#0d2748', CO[i], 2.2);
        d.txt(NM[i], mx, py + ph * .28, { a: 'center', s: fs - .5, c: '#c4d8e8' }); d.txt(VA[i], mx, py + ph * .66, { a: 'center', b: 1, s: sm ? a.L(18, 14.5) : a.L(25, 22), c: '#ffffff' });
      }
      x.on(); x.spark(cx, cyy, cw * .6, P4.cy, .35); x.off(); d.box(cx - cw / 2, cyy - chh / 2, cw, chh, chh / 2, P4.ice, DK, 3);
      var s = a.L('이 방으로 계약', 'Sign for this room'); g.font = '600 ' + fs + 'px ' + FONT; var w = g.measureText(s).width, kx = cx - w / 2 - 6; d.txt(s, cx + 8, cyy + 1, { a: 'center', b: 1, s: fs, c: '#0a1c38' }); d.line([kx - 9, cyy, kx - 5, cyy + 5, kx + 3, cyy - 5], '#1767c9', 3);
    } };
  };

  // 04_2 고정된 화살표를 두고 축이 돌 때 규칙대로 달라지는 두 좌표값
  S.rotate = function(a){
    var x = lux(a), CY = 16, LN = 5, PH = Math.atan2(4, 3), DK = '#050d1c', ST = starry(60, 44);
    function co(th){ return [LN * Math.cos(PH - th), LN * Math.sin(PH - th)]; }
    return { warm: .7, h: 290, step: function(){}, draw: function(){
      var W = a.W, H = a.H, d = a.d, g = a.g, sm = W < 500, fs = sm ? 12 : 14, th = a.t / CY * 6.283185, R = Math.min(H * .425, W * .285), cx = sm ? R + 20 : W * .3, cy = H * .5, U = R / 6, c = Math.cos(th), s = Math.sin(th), v = co(th), i, j;
      function P(u, w){ return [cx + (u * c - w * s) * U, cy - (u * s + w * c) * U]; }
      function L(p, q){ return [p[0], p[1], q[0], q[1]]; }
      x.sky(P4.bl, cx, cy, W * .55); x.on(); ST.forEach(function(p){ x.spark(p[0] * W, p[1] * H, 2.2 * p[3], P4.ice, .3 + .25 * Math.sin(a.t * 1.6 + p[2])); });
      for (i = -5; i <= 5; i++) { var h = Math.sqrt(36 - i * i); d.line(L(P(i, -h), P(i, h)), rgba(P4.cy, .2), 1); d.line(L(P(-h, i), P(h, i)), rgba(P4.vi, .28), 1); }
      d.ring(cx, cy, R, rgba(P4.bl, .8), 1.6);
      var X = P(6, 0), Y = P(0, 6), tip = P(v[0], v[1]), fx = P(v[0], 0), fy = P(0, v[1]), o = [cx, cy];
      x.neon(L(P(-6, 0), X), P4.cy, 1.5, .8); x.neon(L(P(0, -6), Y), P4.vi, 1.5, .9);
      for (i = -5; i <= 5; i++) if (i) { d.line(L(P(i, -.16), P(i, .16)), P4.cy, 1.4); d.line(L(P(-.16, i), P(.16, i)), '#b09cff', 1.4); }
      g.beginPath(); [o, fx, tip, fy].forEach(function(p, k){ k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = rgba(P4.ice, .07); g.fill();
      x.neon([cx, cy, fx[0], fx[1]], P4.cy, 5); x.neon([cx, cy, fy[0], fy[1]], P4.vi, 5); x.off();
      d.line(L(tip, fx), P4.ice, 1.6, [5, 5]); d.line(L(tip, fy), P4.ice, 1.6, [5, 5]);
      d.dot(fx[0], fx[1], 6.5, DK); d.dot(fx[0], fx[1], 4.5, P4.cy); d.dot(fy[0], fy[1], 6.5, DK); d.dot(fy[0], fy[1], 4.5, '#b09cff');
      d.arrow(cx, cy, tip[0], tip[1], DK, 9); x.on(); x.spark(tip[0], tip[1], 30 + 4 * Math.sin(a.t * 3), P4.go, .9); x.off(); d.arrow(cx, cy, tip[0], tip[1], P4.go, 4.5); d.dot(cx, cy, 6, DK); d.dot(cx, cy, 4, '#ffffff');
      [[X, 'x', P4.cy, c, -s], [Y, 'y', '#c3b4ff', -s, -c]].forEach(function(k){ g.beginPath(); var p = k[0], ax = k[3], ay = k[4]; g.moveTo(p[0] + ax * 5, p[1] + ay * 5); g.lineTo(p[0] - ax * 8 - ay * 5.5, p[1] - ay * 8 + ax * 5.5); g.lineTo(p[0] - ax * 8 + ay * 5.5, p[1] - ay * 8 - ax * 5.5); g.closePath(); g.fillStyle = k[2]; g.fill(); d.txt(k[1], p[0] + ax * 13, p[1] + ay * 13, { a: 'center', b: 1, s: fs + 1, c: k[2] }); });
      var x0 = sm ? cx + R + 26 : W * .6, x1 = W - (sm ? 14 : 26), rh = (H - 16) / 3, NM = [a.L('화살표 길이', 'Arrow length'), a.L('x 좌표값', 'x coordinate'), a.L('y 좌표값', 'y coordinate')], CO = [P4.go, P4.cy, '#b09cff'], val = [Math.hypot(v[0], v[1]), v[0], v[1]];
      for (i = 0; i < 3; i++) {
        var y0 = 8 + i * rh, my = y0 + rh * (sm ? .76 : .66), am = rh * (sm ? .17 : .25), q = [], n = 90, yy = function(z){ return my - z / LN * am; };
        d.txt(NM[i], x0, y0 + 14, { b: 1, s: sm ? 11.5 : fs, c: CO[i] });
        if (sm) d.txt(val[i].toFixed(2).replace('-', '−'), x0, y0 + 32, { b: 1, s: 17, c: '#ffffff' }); else d.txt(val[i].toFixed(2).replace('-', '−'), x1, y0 + 14, { a: 'right', b: 1, s: 20, c: '#ffffff' });
        d.line([x0, my, x1, my], 'rgba(150,185,205,.45)', 1);
        for (j = 0; j <= n; j++) { var w = co(th - (1 - j / n) * 6.283185); q.push(mix(x0, x1 - 8, j / n), yy(i ? w[i - 1] : Math.hypot(w[0], w[1]))); }
        x.on(); x.neon(q, CO[i], 2.2, .95); x.spark(q[2 * n], q[2 * n + 1], 15, CO[i], 1); x.off(); d.dot(q[2 * n], q[2 * n + 1], 3.6, '#ffffff');
      }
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
