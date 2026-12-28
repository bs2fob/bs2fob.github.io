// ornate.js
// 베르사유풍 장식: 금박 부조 무늬를 캔버스로 그려 재질로 만들고 기둥·샹들리에·돔을 세운다
const ORNATE = function (inWorker) {
  const TAU = Math.PI * 2, GOLD = [226, 172, 78];
  const front = inWorker ? null : new THREE.Plane(new THREE.Vector3(0, 0, -1), 100);
  let aniso = 1, env = null, kit = null, seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  function sheet(w, h, draw) {
    const c = inWorker ? new OffscreenCanvas(w, h) : document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    draw(g, w, h);
    return c;
  }

  function texture(c, color, repeat) {
    const t = new THREE.CanvasTexture(c);
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
    t.anisotropy = aniso;
    return t;
  }

  // 무늬 낱개. 흰 면이 도드라지고 검은 선이 파인다
  function leaf(g, x, y, a, len, w, bend) {
    const b = bend || 0;
    g.save(); g.translate(x, y); g.rotate(a);
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(len * 0.2, -w, len * 0.7, -w * 0.9 + b * 0.5, len, b);
    g.bezierCurveTo(len * 0.7, w * 0.6 + b * 0.6, len * 0.25, w, 0, 0);
    g.fillStyle = '#fff'; g.fill();
    g.strokeStyle = '#000'; g.lineWidth = Math.max(1, w * 0.12); g.stroke();
    g.beginPath(); g.moveTo(len * 0.12, 0); g.quadraticCurveTo(len * 0.55, b * 0.2, len * 0.84, b * 0.8);
    g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = Math.max(1, w * 0.1); g.stroke();
    g.restore();
  }

  function acanthus(g, x, y, a, len, w) {
    for (let i = 0; i < 4; i++) {
      const p = len * i * 0.19, s = 1 - i * 0.17;
      for (const d of [-1, 1]) leaf(g, x + Math.cos(a) * p, y + Math.sin(a) * p, a + d * (0.95 - i * 0.12), w * 1.25 * s, w * 0.3 * s, -d * w * 0.24 * s);
    }
    leaf(g, x, y, a, len, w * 0.34);
  }

  function rosette(g, x, y, r) {
    for (const [n, k, turn] of [[8, 1, 0], [8, 0.68, 0.39]]) for (let i = 0; i < n; i++) leaf(g, x, y, i * TAU / n + turn, r * k, r * 0.3 * k);
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = Math.max(1, r * 0.07);
    g.beginPath(); g.arc(x, y, r * 0.24, 0, TAU); g.fill(); g.stroke();
  }

  // 덩굴 소용돌이. 진행하며 안으로 감기고 바깥쪽에 잎, 끝에 꽃, 중간에 반대로 도는 가지가 붙는다
  function scroll(g, x, y, a, r, dir, w, depth) {
    const pts = [], end = Math.PI * 2.9, n = 90;
    let h = a, px = x, py = y;
    for (let i = 0; i <= n; i++) {
      const f = end * i / n;
      pts.push([px, py, h, f]);
      const s = r * Math.exp(-f * 0.2) * end / n;
      px += Math.cos(h) * s; py += Math.sin(h) * s; h += dir * end / n;
    }
    if (depth > 0) { const p = pts[24]; scroll(g, p[0], p[1], p[2] - dir * 0.35, r * 0.56, -dir, w * 0.72, depth - 1); }
    for (let i = 8; i < 74; i += 9) {
      const p = pts[i], s = Math.exp(-p[3] * 0.17);
      leaf(g, p[0], p[1], p[2] - dir * 0.75, r * 0.62 * s, r * 0.15 * s, dir * r * 0.16 * s);
      if (i % 2) leaf(g, p[0], p[1], p[2] + dir * 0.7, r * 0.3 * s, r * 0.09 * s, -dir * r * 0.08 * s);
    }
    for (const [style, k] of [['#000', 1.5], ['#fff', 1]]) {
      g.strokeStyle = style; g.lineCap = 'round';
      for (let i = 1; i <= n; i++) {
        g.lineWidth = w * k * (1 - 0.6 * i / n);
        g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke();
      }
    }
    rosette(g, px, py, r * 0.27);
  }

  function shell(g, x, y, r) {
    for (let i = 0; i < 11; i++) {
      const k = i % 2 ? 10 - (i - 1) / 2 : i / 2, a = Math.PI + (k + 0.5) * Math.PI / 11;
      leaf(g, x, y, a, r * (0.8 + 0.2 * Math.sin((k + 0.5) * Math.PI / 11)), r * 0.17);
    }
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = Math.max(1, r * 0.05);
    g.beginPath(); g.arc(x, y, r * 0.2, 0, TAU); g.fill(); g.stroke();
  }

  function lily(g, x, y, s) {
    for (const d of [-1, 1]) {
      leaf(g, x, y, -Math.PI / 2 + d * 0.62, s * 0.86, s * 0.2, d * s * 0.42);
      leaf(g, x, y + s * 0.1, Math.PI / 2 - d * 0.6, s * 0.42, s * 0.11, -d * s * 0.16);
    }
    leaf(g, x, y + s * 0.05, -Math.PI / 2, s, s * 0.27);
    leaf(g, x, y + s * 0.1, Math.PI / 2, s * 0.5, s * 0.12);
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = Math.max(1, s * 0.03);
    g.fillRect(x - s * 0.3, y, s * 0.6, s * 0.13); g.strokeRect(x - s * 0.3, y, s * 0.6, s * 0.13);
  }

  function sun(g, x, y, r) {
    for (let i = 0; i < 32; i++) leaf(g, x, y, i * TAU / 32, r * (i % 2 ? 0.74 : 1), r * 0.075);
    g.fillStyle = '#fff'; g.strokeStyle = '#000'; g.lineWidth = r * 0.04;
    g.beginPath(); g.arc(x, y, r * 0.4, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.arc(x, y, r * 0.32, 0, TAU); g.stroke();
    lily(g, x, y + r * 0.02, r * 0.22);
  }

  function husks(g, x, y, n, s) {
    for (let i = 0; i < n; i++) {
      const k = 1 - i / n * 0.5, q = y + i * s * 1.15;
      for (const d of [-1, 1]) leaf(g, x, q, Math.PI / 2 - d * 0.42, s * 1.1 * k, s * 0.24 * k, d * s * 0.1);
      leaf(g, x, q, Math.PI / 2, s * 1.25 * k, s * 0.2 * k);
    }
  }

  function rails(g, x, y, w, h, list) {
    g.strokeStyle = '#fff'; g.lineJoin = 'miter';
    list.forEach(([inset, lw]) => { g.lineWidth = lw; g.strokeRect(x + inset, y + inset, w - inset * 2, h - inset * 2); });
  }

  function beads(g, x0, y0, x1, y1, r) {
    const len = Math.hypot(x1 - x0, y1 - y0), n = Math.round(len / (r * 2.5));
    g.fillStyle = '#fff';
    for (let i = 0; i <= n; i++) { g.beginPath(); g.arc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, 0, TAU); g.fill(); }
  }

  function twin(g, w, draw) {
    draw(g);
    g.save(); g.translate(w, 0); g.scale(-1, 1); draw(g); g.restore();
  }

  // 바탕 돌·나무
  function marble(base, vein, n) {
    return (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        let x = rnd() * w, y = rnd() * h, a = 0.9 + rnd() * 0.7;
        g.strokeStyle = vein; g.globalAlpha = 0.05 + rnd() * 0.22; g.lineWidth = 0.6 + rnd() * rnd() * w * 0.014;
        g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 16; k++) { a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * w * 0.05; y += Math.sin(a) * w * 0.05; g.lineTo(x, y); }
        g.stroke();
      }
      g.globalAlpha = 1;
    };
  }

  function wood(base) {
    return (g, w, h) => {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      for (let i = 0; i < w * 0.8; i++) {
        const x = rnd() * w;
        g.strokeStyle = rnd() < 0.5 ? 'rgba(0,0,0,.13)' : 'rgba(255,190,120,.05)'; g.lineWidth = 0.5 + rnd() * 2.5;
        g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 8 - 4, h * 0.3, x + rnd() * 8 - 4, h * 0.7, x + rnd() * 6 - 3, h); g.stroke();
      }
    };
  }

  function blur(src, w, h, r) {
    let a = src, b = new Float32Array(src.length);
    const k = 1 / (r * 2 + 1);
    for (let pass = 0; pass < 2; pass++) {
      for (const [n, m, sn, sm] of [[h, w, w, 1], [w, h, 1, w]]) {
        for (let i = 0; i < n; i++) {
          const o = i * sn;
          let s = 0;
          for (let j = -r; j <= r; j++) s += a[o + Math.max(0, Math.min(m - 1, j)) * sm];
          for (let j = 0; j < m; j++) {
            b[o + j * sm] = s * k;
            s += a[o + Math.min(m - 1, j + r + 1) * sm] - a[o + Math.max(0, j - r) * sm];
          }
        }
        const t = a === src ? new Float32Array(src.length) : a;
        a = b; b = t;
      }
    }
    return a;
  }

  // 흑백 무늬를 높이로 읽어 색·굴곡·금속 지도를 만든다. cut 이면 무늬 밖을 투명하게 오린다
  function paint(w, h, ground, draw, o) {
    o = o || {};
    const base = sheet(w, h, ground).getContext('2d').getImageData(0, 0, w, h);
    const ink = sheet(w, h, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); draw(g, w, h); }).getContext('2d').getImageData(0, 0, w, h).data;
    const m = new Float32Array(w * h);
    for (let i = 0; i < m.length; i++) m[i] = ink[i * 4] / 255;
    const near = blur(m, w, h, 1), wide = blur(m, w, h, o.soft || 5), tall = new Float32Array(m.length);
    for (let i = 0; i < m.length; i++) tall[i] = near[i] * 1.6 + wide[i] * 3.2;
    const nor = new ImageData(w, h), rm = new ImageData(w, h), c = base.data, f = o.bump || 0.8;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, p = i * 4;
      const dx = (tall[y * w + Math.min(w - 1, x + 1)] - tall[y * w + Math.max(0, x - 1)]) * f;
      const dy = (tall[Math.min(h - 1, y + 1) * w + x] - tall[Math.max(0, y - 1) * w + x]) * f;
      const l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      nor.data[p] = 127.5 - dx * l * 127.5; nor.data[p + 1] = 127.5 + dy * l * 127.5; nor.data[p + 2] = 127.5 + l * 127.5; nor.data[p + 3] = 255;
      const gild = clamp(Math.max(near[i] * 1.3, (wide[i] - 0.45) * 5)), lit = 0.34 + 0.66 * clamp(near[i] * 0.75 + wide[i] * 0.45 - dy * 0.25), dim = 1 - 0.6 * clamp(wide[i] * 1.6);
      for (let q = 0; q < 3; q++) c[p + q] = c[p + q] * dim * (1 - gild) + GOLD[q] * lit * gild;
      if (o.cut) c[p + 3] = 255 * clamp(wide[i] * 5 - 0.6);
      rm.data[p + 1] = 255 * (0.62 - 0.3 * gild); rm.data[p + 2] = 255 * 0.72 * gild; rm.data[p + 3] = 255;
    }
    const put = (d) => sheet(w, h, (g) => g.putImageData(d, 0, 0));
    return [put(base), put(nor), put(rm)];
  }

  // 재질에 빈 그림 자리를 먼저 끼워 두고 무늬는 나중에 채운다
  const slots = {};
  function hold(name, i, color, repeat) { const t = texture(sheet(1, 1, () => {}), color, repeat); (slots[name] = slots[name] || [])[i] = t; return t; }
  function relief(name, o) {
    o = o || {};
    const map = hold(name, 0, true, o.repeat), nor = hold(name, 1, false, o.repeat), met = hold(name, 2, false, o.repeat);
    return new THREE.MeshStandardMaterial({
      map, normalMap: nor, roughnessMap: met, metalnessMap: met, metalness: 1, roughness: 1,
      envMap: env, envMapIntensity: 1, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: o.glow || 0.06,
      alphaTest: o.cut ? 0.5 : 0, alphaToCoverage: !!o.cut, side: o.side || THREE.FrontSide,
    });
  }

  // 금이 비출 촛불 켠 방
  function surroundings(renderer) {
    const s = new THREE.Scene(), box = new THREE.BoxGeometry(1, 1, 1);
    const add = (color, k, x, y, z, a, b, c, side) => {
      const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: side || THREE.FrontSide }));
      m.position.set(x, y, z); m.scale.set(a, b, c); s.add(m);
    };
    add(0x4a3522, 0.8, 0, 0, 0, 20, 12, 20, THREE.BackSide);
    for (let i = 0; i < 8; i++) add(0xffd9a0, 9, Math.cos(i * TAU / 8) * 8, 1.5, Math.sin(i * TAU / 8) * 8, 0.8, 4, 0.8);
    add(0xffe8c4, 12, 0, 5.4, 0, 5, 0.4, 5);
    add(0x20140c, 1, 0, -5.8, 0, 19, 0.2, 19);
    const gen = new THREE.PMREMGenerator(renderer), t = gen.fromScene(s, 0.03).texture;
    gen.dispose();
    return t;
  }

  function drawPier(g, w, h) {
    rails(g, 0, 0, w, h, [[8, 9], [24, 3]]);
    lily(g, w / 2, h * 0.075, w * 0.24);
    twin(g, w, (q) => {
      for (const [y, a, r, d] of [[0.24, -1.2, 0.24, -1], [0.27, 1.2, 0.24, 1], [0.72, -1.2, 0.24, -1], [0.75, 1.2, 0.24, 1]]) scroll(q, w / 2, h * y, a, w * r, d, w * 0.045, 0);
    });
    rosette(g, w / 2, h * 0.255, w * 0.15); rosette(g, w / 2, h * 0.735, w * 0.15);
    husks(g, w / 2, h * 0.375, 4, w * 0.13);
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(w / 2, h * 0.5, w * 0.27, w * 0.36, 0, 0, TAU); g.fill();
    g.fillStyle = '#000'; g.beginPath(); g.ellipse(w / 2, h * 0.5, w * 0.23, w * 0.32, 0, 0, TAU); g.fill();
    lily(g, w / 2, h * 0.505, w * 0.25);
    husks(g, w / 2, h * 0.575, 4, w * 0.13);
    acanthus(g, w / 2, h * 0.975, -Math.PI / 2, w * 0.62, w * 0.3);
  }

  function drawBay(g, w, h) {
    rails(g, 0, 0, w, h, [[10, 12], [30, 3], [70, 7]]);
    for (const x of [50, w - 50]) beads(g, x, 60, x, h - 60, 5);
    for (const y of [50, h - 50]) beads(g, 60, y, w - 60, y, 5);
    for (const x of [50, w - 50]) for (const y of [50, h - 50]) { g.fillStyle = '#000'; g.fillRect(x - 40, y - 40, 80, 80); rosette(g, x, y, 38); }
    twin(g, w, (q) => {
      scroll(q, w / 2 + 20, h * 0.2, 0.1, w * 0.135, 1, 17, 1);
      scroll(q, w / 2 + 20, h * 0.8, -0.1, w * 0.135, -1, 17, 1);
      scroll(q, w / 2 + w * 0.2, h * 0.47, -1.0, w * 0.075, 1, 11, 0);
      scroll(q, w / 2 + w * 0.2, h * 0.53, 1.0, w * 0.075, -1, 11, 0);
    });
    shell(g, w / 2, h * 0.19, w * 0.12);
    husks(g, w / 2, h * 0.215, 3, w * 0.045);
    sun(g, w / 2, h * 0.5, w * 0.21);
    acanthus(g, w / 2, h * 0.9, -Math.PI / 2, w * 0.2, w * 0.1);
    lily(g, w / 2, h * 0.755, w * 0.08);
  }

  function drawFrieze(g, w, h) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, 9); g.fillRect(0, h - 9, w, 9);
    beads(g, 8, 20, w - 8, 20, 5);
    const n = 5, s = w / n;
    for (let i = 0; i < n; i++) {
      const x = s * (i + 0.5);
      for (const d of [-1, 1]) scroll(g, x + d * h * 0.36, h * 0.84, d > 0 ? -0.1 : Math.PI + 0.1, h * 0.2, -d, h * 0.055, 0);
      if (i % 2) lily(g, x, h * 0.66, h * 0.36); else shell(g, x, h * 0.82, h * 0.36);
    }
  }

  // 문 위 문패. 가운데 타원판은 비워 글자가 앉는다
  function drawPlaque(g, w, h) {
    const cx = w / 2, cy = h * 0.56, rx = w * 0.3, ry = h * 0.27;
    twin(g, w, (q) => {
      scroll(q, cx + rx * 0.78, cy - ry * 0.75, -0.5, w * 0.062, 1, 13, 1);
      scroll(q, cx + rx * 0.86, cy + ry * 0.7, 0.35, w * 0.06, -1, 13, 1);
      scroll(q, cx + w * 0.045, cy - ry * 1.05, -0.35, w * 0.045, 1, 10, 0);
      scroll(q, cx + w * 0.03, cy + ry * 1.12, 0.15, w * 0.05, -1, 10, 0);
      acanthus(q, cx + rx * 1.02, cy, 0, w * 0.13, w * 0.06);
    });
    const oval = (k, fill) => { g.fillStyle = fill; g.beginPath(); g.ellipse(cx, cy, rx + k, ry + k, 0, 0, TAU); g.fill(); };
    oval(24, '#000'); oval(20, '#fff'); oval(8, '#000'); oval(5, '#fff');
    shell(g, cx, cy - ry - 12, h * 0.21);
    leaf(g, cx, cy + ry + 14, Math.PI / 2, h * 0.13, h * 0.05);
  }

  function drawStrip(g, w, h) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, 10, h); g.fillRect(w - 10, 0, 10, h);
    const n = 24, s = h / n;
    for (let i = 0; i < n; i++) {
      const y = h - s * i;
      for (const d of [-1, 1]) leaf(g, w / 2, y, -Math.PI / 2 + d * 0.62, s * 0.95, s * 0.2, -d * s * 0.14);
      leaf(g, w / 2, y, -Math.PI / 2, s * 0.95, s * 0.17);
    }
  }

  function drawEnd(g, w, h) {
    rails(g, 0, 0, w, h, [[14, 16], [36, 3], [92, 7]]);
    for (const x of [64, w - 64]) beads(g, x, 70, x, h - 70, 6);
    for (const y of [64, h - 64]) beads(g, 70, y, w - 70, y, 6);
    for (const x of [64, w - 64]) for (const y of [64, h - 64]) { g.fillStyle = '#000'; g.fillRect(x - 48, y - 48, 96, 96); rosette(g, x, y, 46); }
    twin(g, w, (q) => {
      scroll(q, w / 2 + 60, h * 0.17, 0.1, w * 0.13, 1, 17, 1);
      scroll(q, w / 2 + 60, h * 0.85, -0.1, w * 0.13, -1, 17, 1);
      scroll(q, w * 0.87, h * 0.47, -1.7, w * 0.055, -1, 9, 0);
      scroll(q, w * 0.87, h * 0.53, 1.7, w * 0.055, 1, 9, 0);
    });
    sun(g, w / 2, h * 0.18, w * 0.1);
    shell(g, w / 2, h * 0.86, w * 0.09);
  }

  function drawCoffer(g, w, h) {
    rails(g, 0, 0, w, h, [[6, 14], [34, 3], [58, 8]]);
    rosette(g, w / 2, h / 2, w * 0.25);
    for (const [x, y, a] of [[70, 70, 0.785], [w - 70, 70, 2.356], [70, h - 70, -0.785], [w - 70, h - 70, -2.356]]) acanthus(g, x, y, a, w * 0.14, w * 0.075);
  }

  // 밤하늘. 층마다 다른 축과 속도로 도는 별, 반짝임, 은하, 별똥별을 그린다
  const SKY = String.raw`
    uniform float time; varying vec3 dir;
    float hash(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    vec3 hash3(vec3 p){ return vec3(hash(p), hash(p + 17.3), hash(p + 41.7)); }
    float noise(vec3 p){
      vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
    }
    float fbm(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.07 + 3.1; a *= .5; } return s; }
    vec3 turn(vec3 v, vec3 k, float a){ return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1. - cos(a)); }
    vec3 stars(vec3 d, float n, float keep, float size, float speed){
      vec3 p = d * n, id = floor(p), h = hash3(id);
      if (h.x > keep) return vec3(0.);
      vec3 q = hash3(id + 9.1), at = normalize(id + .5 + (q - .5) * .5) * n;
      float r = length(p - at), blink = .55 + .45 * sin(time * (speed + h.y * speed * 2.) + h.z * 40.);
      float px = max(fwidth(p.x) + fwidth(p.y) + fwidth(p.z), .001) * .6, s = max(size * (.5 + q.x), px);
      float core = (1. - smoothstep(0., s, r)) * min(1., size * (.5 + q.x) / px * 1.4), halo = exp(-r * r * 60.) * .1 * step(.8, q.y);
      vec3 tint = h.y < .6 ? vec3(.72, .84, 1.) : h.y < .86 ? vec3(1., .86, .6) : vec3(.62, .7, 1.);
      return tint * (core * mix(.25, 2.4, pow(hash(id + 5.7), 3.)) + halo) * blink;
    }
    vec3 meteor(vec3 d, float slot, float span){
      float t = time / span + slot * .37, n = floor(t), f = fract(t) * span / 1.5;
      if (f > 1.) return vec3(0.);
      vec3 h = hash3(vec3(n, slot * 7., 3.));
      float a = -1.57 + (h.x - .5) * 2.2, e = .3 + h.y * .5;
      vec3 from = vec3(cos(a) * cos(e), sin(e), sin(a) * cos(e)), side = normalize(cross(from, vec3(0., 1., 0.)));
      vec3 go = normalize(side * (h.z < .5 ? -1. : 1.) - vec3(0., .45, 0.)), head = normalize(from + go * f * .55), v = d - head;
      go = normalize(go - head * dot(go, head));
      float back = -dot(v, go), off = length(v + go * back);
      float tail = step(0., back) * (1. - smoothstep(0., .24, back)) * (1. - smoothstep(0., .0034 - back * .008, off));
      return vec3(.85, .92, 1.) * tail * 1.8 * sin(3.1416 * f);
    }
    void main(){
      vec3 d = normalize(dir);
      vec3 col = mix(vec3(.006, .016, .052), vec3(.002, .005, .02), smoothstep(.0, .9, d.y));
      vec3 g = turn(d, normalize(vec3(.3, 1., .2)), time * .006);
      float band = exp(-pow(dot(g, normalize(vec3(.55, .5, .67))) * 2.6, 2.)), mist = fbm(g * 3.4 + time * .008);
      col += vec3(.012, .03, .085) * band * smoothstep(.3, .75, mist);
      col += stars(turn(d, normalize(vec3(.1, 1., .15)), time * .010), 46., .07, .10, .9);
      col += stars(turn(d, normalize(vec3(-.25, 1., .1)), -time * .016), 24., .05, .085, 1.6);
      col += stars(turn(d, normalize(vec3(.5, 1., -.3)), time * .028), 13., .05, .06, .6);
      col += stars(g, 80., .02 + band * .12, .12, .5) * .5;
      col += meteor(d, 1., 7.) + meteor(d, 2., 11.) + meteor(d, 3., 17.);
      gl_FragColor = vec4(col, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;

  function medallion(g, w) {
    const c = w / 2, LINE = '#6b5128', stone = [['#1b1613', '#4a3b2e'], ['#29211a', '#4d3f30'], ['#15161a', '#3a3c44'], ['#211815', '#4a352c']].map(([a, b]) => g.createPattern(sheet(512, 512, marble(a, b, 40)), 'repeat'));
    const disc = (r, p) => { g.fillStyle = p; g.beginPath(); g.arc(c, c, r * c, 0, TAU); g.fill(); };
    const ring = (r, lw) => { g.strokeStyle = LINE; g.lineWidth = lw; g.beginPath(); g.arc(c, c, r * c, 0, TAU); g.stroke(); };
    disc(1, stone[2]);
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16;
      g.fillStyle = stone[i % 2 ? 0 : 3];
      g.beginPath(); g.arc(c, c, 0.93 * c, a, a + TAU / 16); g.arc(c, c, 0.6 * c, a + TAU / 16, a, true); g.closePath(); g.fill();
      g.strokeStyle = LINE; g.lineWidth = 1.5; g.stroke();
    }
    ring(0.985, 6); ring(0.93, 2); ring(0.6, 5);
    disc(0.59, stone[0]);
    for (let i = 0; i < 16; i++) {
      const t = (i >> 1) * TAU / 8, q = t + (i % 2 ? 1 : -1) * Math.PI / 8;
      g.fillStyle = stone[i % 2 ? 1 : 3]; g.beginPath(); g.moveTo(c, c);
      g.lineTo(c + Math.cos(t) * 0.53 * c, c + Math.sin(t) * 0.53 * c); g.lineTo(c + Math.cos(q) * 0.22 * c, c + Math.sin(q) * 0.22 * c); g.closePath(); g.fill();
      g.strokeStyle = LINE; g.lineWidth = 1.5; g.stroke();
    }
    disc(0.13, stone[2]); ring(0.13, 4);
  }

  // 베르사유 쪽모이 마루: 테를 두른 칸 안에서 널이 비스듬히 엮인다
  function parquet(g, w) {
    const plank = (x, y, l, t, turn) => {
      const v = rnd();
      g.fillStyle = 'rgb(' + Math.round(38 + v * 11) + ',' + Math.round(26 + v * 8) + ',' + Math.round(18 + v * 6) + ')';
      g.save(); g.translate(x, y); g.rotate(turn); g.fillRect(-l / 2, -t / 2, l, t);
      g.strokeStyle = 'rgba(12,6,2,.75)'; g.lineWidth = 2; g.strokeRect(-l / 2, -t / 2, l, t); g.restore();
    };
    g.fillStyle = '#2a170b'; g.fillRect(0, 0, w, w);
    g.save(); g.beginPath(); g.rect(24, 24, w - 48, w - 48); g.clip();
    const s = w * 0.236;
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const x = w / 2 + (i - j) * s * 0.7071, y = w / 2 + (i + j) * s * 0.7071;
      for (let k = -1; k <= 1; k++) { const o = k * s * 0.27, t = (i + j) % 2 ? Math.PI / 4 : -Math.PI / 4; plank(x - Math.sin(t) * o, y + Math.cos(t) * o, s * 0.98, s * 0.25, t); }
    }
    g.restore();
    for (const p of [0, w]) { plank(w / 2, p, w - 44, 46, 0); plank(p, w / 2, w - 44, 46, Math.PI / 2); }
    for (const x of [0, w]) for (const y of [0, w]) plank(x, y, 46, 46, 0);
  }

  function table() {
    const ivory = marble('#17110e', '#4a3826', 10), walnut = wood('#3d2212'), rouge = marble('#1f1213', '#7a5546', 50), plain = (c) => (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
    return {
      pier: () => paint(256, 1472, ivory, drawPier, { soft: 4 }),
      bay: () => paint(1024, 1312, ivory, drawBay),
      rose: () => paint(256, 256, plain('#3a2008'), (g, w) => rosette(g, w / 2, w / 2, w * 0.46), { cut: true, soft: 3 }),
      frieze: () => paint(1536, 176, plain('#17110f'), drawFrieze, { soft: 3 }),
      plaque: () => paint(1024, 512, plain('#2a1a08'), drawPlaque, { cut: true, glow: 0.12 }),
      crest: () => paint(256, 224, plain('#17110f'), (g, w, h) => { rails(g, 0, 0, w, h, [[8, 9]]); lily(g, w / 2, h * 0.56, h * 0.38); }, { soft: 3 }),
      strip: () => paint(96, 1536, plain('#3a2008'), drawStrip, { soft: 3 }),
      end: () => paint(1024, 1070, plain('#0a1210'), drawEnd, { glow: 0.03 }),
      coffer: () => paint(512, 512, plain('#1b2b52'), drawCoffer, { repeat: [2, 4] }),
      wood: () => [sheet(512, 512, walnut)],
      rouge: () => [sheet(512, 1024, rouge)],
      medallion: () => [sheet(2048, 2048, medallion)],
      parquet: () => [sheet(512, 512, parquet)],
    };
  }

  function init(renderer) {
    aniso = renderer.capabilities.getMaxAnisotropy();
    env = surroundings(renderer);
    const solid = (c, rough, metal, more) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: rough, metalness: metal, envMap: env }, more));
    kit = {
      gold: solid(0xd9a24a, 0.3, 0.88, { emissive: 0x3a2208, emissiveIntensity: 0.5 }),
      rib: solid(0xd9a24a, 0.3, 0.88, { emissive: 0x3a2208, emissiveIntensity: 0.5, clippingPlanes: [front] }),
      ivory: solid(0x17110e, 0.6, 0, { envMapIntensity: 0.4 }),
      wood: new THREE.MeshStandardMaterial({ map: hold('wood', 0, true), roughness: 0.45, envMap: env, envMapIntensity: 0.5 }),
      rouge: new THREE.MeshStandardMaterial({ map: hold('rouge', 0, true), roughness: 0.55, envMap: env, envMapIntensity: 0.3 }),
      wax: new THREE.MeshBasicMaterial({ color: 0xfff0d2 }),
      glass: solid(0xffffff, 0.06, 0.95, { envMapIntensity: 1.5 }),
      pier: relief('pier', { soft: 4 }),
      bay: relief('bay', {}),
      rose: relief('rose', { cut: true, soft: 3 }),
      frieze: relief('frieze', { soft: 3 }),
      plaque: relief('plaque', { cut: true, glow: 0.12 }),
      crest: relief('crest', { soft: 3 }),
      strip: relief('strip', { soft: 3 }),
      end: relief('end', { glow: 0.03 }),
      coffer: relief('coffer', { repeat: [2, 4] }),
      sky: new THREE.ShaderMaterial({ uniforms: { time: { value: 40 } }, vertexShader: 'varying vec3 dir; void main(){ dir = (modelMatrix * vec4(position, 1.)).xyz - cameraPosition; dir.y = abs(dir.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: SKY, side: THREE.BackSide }),
    };
    const flame = sheet(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      [[0, 'rgba(255,250,225,1)'], [0.13, 'rgba(255,220,150,.95)'], [0.3, 'rgba(255,160,70,.28)'], [1, 'rgba(255,120,30,0)']].forEach(([k, c]) => r.addColorStop(k, c));
      g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    });
    kit.rose.clippingPlanes = [front];
    kit.front = front;
    kit.flame = new THREE.PointsMaterial({ map: texture(flame, true), size: 0.75, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    kit.medallion = new THREE.MeshStandardMaterial({ map: hold('medallion', 0, true), color: 0x8c8c8c, roughness: 0.7, envMap: env, envMapIntensity: 0.2, transparent: true, opacity: 0.88 });
    kit.parquet = new THREE.MeshStandardMaterial({ map: hold('parquet', 0, true, [100, 100]), color: 0xa8a8a8, roughness: 0.75, envMap: env, envMapIntensity: 0.2, transparent: true, opacity: 0.9 });
    return kit;
  }

  // 무늬를 일꾼 셋에 나눠 그리게 하고 도착하는 대로 재질에 끼운다
  function fill() {
    const T = table(), order = ['medallion', 'bay', 'end', 'pier', 'plaque', 'frieze', 'coffer', 'rouge', 'strip', 'rose', 'crest', 'wood', 'parquet'];
    const fit = (n, list) => list.forEach((im, i) => { const t = slots[n][i]; t.dispose(); t.image = im; t.flipY = !(im instanceof ImageBitmap); t.needsUpdate = true; });
    if (!window.OffscreenCanvas ) { order.forEach((n) => fit(n, T[n]())); return Promise.resolve(); }
    const url = URL.createObjectURL(new Blob(['(' + ORNATE.toString() + ')(true).serve()'], { type: 'text/javascript' }));
    let left = order.length;
    return new Promise((ok) => {
      for (let i = 0; i < 3; i++) {
        const w = new Worker(url), mine = [], next = () => { const n = order.shift(); if (n) { mine[0] = n; w.postMessage(n); } else w.terminate(); };
        w.onerror = () => { fit(mine[0], T[mine[0]]()); if (!--left) ok(); w.terminate(); while (order.length) { const n = order.shift(); fit(n, T[n]()); if (!--left) ok(); } };
        w.onmessage = (e) => { fit(e.data[0], e.data[1]); if (!--left) ok(); next(); };
        next();
      }
    });
  }

  function serve() {
    const T = table();
    onmessage = async (e) => {
      seed = 7 + e.data.length * 131;
      const list = await Promise.all(T[e.data]().map((c) => createImageBitmap(c, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })));
      postMessage([e.data, list], list);
    };
  }

  // 같은 재질의 멈춰 있는 조각을 한 덩어리로 합친다
  function fuse(root) {
    const own = new Set(Object.values(kit)), bins = new Map(), gone = [];
    root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && own.has(o.material)) { if (!bins.has(o.material)) bins.set(o.material, []); bins.get(o.material).push(o); gone.push(o); } });
    bins.forEach((list, mat) => {
      let nv = 0, ni = 0;
      list.forEach((o) => { nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; });
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), I = new Uint32Array(ni);
      let v = 0, k = 0;
      list.forEach((o) => {
        const g = o.geometry.clone().applyMatrix4(o.matrixWorld), ix = g.index.array;
        P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); U.set(g.attributes.uv.array, v * 2);
        for (let i = 0; i < ix.length; i++) I[k++] = ix[i] + v;
        v += g.attributes.position.count;
      });
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(I, 1));
      root.add(new THREE.Mesh(g, mat));
    });
    gone.forEach((o) => { o.removeFromParent(); o.geometry.dispose(); });
  }

  function put(parent, geo, mat, x, y, z) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const plate = (parent, w, h, x, y, z, mat) => put(parent, new THREE.PlaneGeometry(w, h), mat, x, y, z);
  const lathe = (list, seg) => new THREE.LatheGeometry(list.map(([r, y]) => new THREE.Vector2(r, y)), seg || 24);

  function flames(parent, at) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(at.flat(), 3));
    parent.add(new THREE.Points(geo, kit.flame));
  }

  function column(parent, x, z, h) {
    put(parent, new THREE.CylinderGeometry(0.21, 0.25, h - 1.6, 24), kit.rouge, x, 1 + (h - 1.6) / 2, z);
    put(parent, new THREE.BoxGeometry(0.66, 0.86, 0.66), kit.ivory, x, 0.43, z);
    put(parent, lathe([[0.4, 0], [0.4, 0.05], [0.33, 0.08], [0.36, 0.13], [0.27, 0.17], [0.26, 0.24]]), kit.gold, x, 0.84, z);
    put(parent, lathe([[0.22, 0], [0.27, 0.03], [0.22, 0.07], [0.23, 0.12], [0.3, 0.3], [0.27, 0.32], [0.38, 0.52], [0.36, 0.54]]), kit.gold, x, h - 0.66, z);
    const leaves = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), kit.gold, 20), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 20; i++) {
      const row = i < 10 ? 0 : 1, a = (i % 10 + row / 2) * TAU / 10;
      q.setFromAxisAngle(up, -a);
      leaves.setMatrixAt(i, m.compose(new THREE.Vector3(x + Math.cos(a) * (0.26 + row * 0.06), h - 0.5 + row * 0.18, z + Math.sin(a) * (0.26 + row * 0.06)), q, new THREE.Vector3(0.045, 0.12, 0.06)));
    }
    parent.add(leaves);
    put(parent, new THREE.BoxGeometry(0.78, 0.12, 0.78), kit.gold, x, h - 0.08, z);
  }

  // 벽 한 칸의 허리벽·띠·처마. open 이면 문 자리를 비운다
  function trim(parent, side, wallH, gap) {
    const spans = gap ? [[-(gap + (side - gap) / 2) / 2, (side - gap) / 2], [(gap + (side - gap) / 2) / 2, (side - gap) / 2]] : [[0, side]];
    spans.forEach(([x, w]) => {
      put(parent, new THREE.BoxGeometry(w, 0.9, 0.1), kit.rouge, x, 0.45, 0.19);
      put(parent, new THREE.BoxGeometry(w, 0.07, 0.16), kit.gold, x, 0.93, 0.21);
      put(parent, new THREE.BoxGeometry(w, 0.1, 0.16), kit.gold, x, 0.05, 0.21);
    });
    plate(parent, side, 0.6, 0, wallH - 0.4, 0.2, kit.frieze);
    put(parent, new THREE.BoxGeometry(side, 0.08, 0.3), kit.gold, 0, wallH - 0.74, 0.15);
    put(parent, new THREE.BoxGeometry(side, 0.16, 0.5), kit.ivory, 0, wallH - 0.02, 0.25);
    put(parent, new THREE.BoxGeometry(side, 0.1, 0.7), kit.gold, 0, wallH + 0.1, 0.35);
    put(parent, new THREE.BoxGeometry(side, 0.14, 0.86), kit.ivory, 0, wallH + 0.22, 0.4);
  }

  // 홀 벽 한 칸을 채우는 붙박이 책장
  function bookcase(parent, w, y0, h) {
    const rows = 5, step = (h - 0.3) / rows, list = [], hues = [0.01, 0.06, 0.09, 0.35, 0.6];
    put(parent, new THREE.BoxGeometry(w, h, 0.05), kit.wood, 0, y0 + h / 2, 0.17);
    for (const d of [-1, 1]) {
      put(parent, new THREE.BoxGeometry(0.3, h, 0.42), kit.wood, d * (w / 2 - 0.15), y0 + h / 2, 0.34);
      plate(parent, 0.27, h - 0.1, d * (w / 2 - 0.15), y0 + h / 2, 0.56, kit.strip);
    }
    for (let r = 0; r <= rows; r++) {
      const y = y0 + 0.05 + r * step;
      put(parent, new THREE.BoxGeometry(w - 0.5, 0.07, 0.36), kit.wood, 0, y, 0.34);
      put(parent, new THREE.BoxGeometry(w - 0.5, 0.08, 0.03), kit.gold, 0, y, 0.53);
      if (r === rows) break;
      let x = -w / 2 + 0.34;
      while (x < w / 2 - 0.46) {
        const t = 0.06 + rnd() * 0.08, k = step * (0.62 + rnd() * 0.24);
        if (rnd() > 0.05) list.push([x + t / 2, y + 0.035 + k / 2, t, k]);
        x += t + 0.008;
      }
    }
    const cube = new THREE.BoxGeometry(1, 1, 1), m = new THREE.Matrix4(), c = new THREE.Color();
    const body = new THREE.InstancedMesh(cube, new THREE.MeshStandardMaterial({ roughness: 0.5 }), list.length), band = new THREE.InstancedMesh(cube, kit.gold, list.length * 2);
    list.forEach(([x, y, t, k], i) => {
      body.setMatrixAt(i, m.makeScale(t, k, 0.26).setPosition(x, y, 0.36));
      body.setColorAt(i, c.setHSL(hues[Math.floor(rnd() * 5)], 0.28 + rnd() * 0.2, 0.05 + rnd() * 0.07));
      [0.14, 0.82].forEach((q, n) => band.setMatrixAt(i * 2 + n, m.makeScale(t + 0.003, 0.022, 0.266).setPosition(x, y + k * (q - 0.5), 0.36)));
    });
    parent.add(body, band);
    put(parent, new THREE.BoxGeometry(w + 0.1, 0.12, 0.52), kit.gold, 0, y0 + h, 0.38);
  }

  function sconce(parent, x, y, z) {
    put(parent, new THREE.SphereGeometry(0.1, 12, 8), kit.gold, x, y - 0.22, z).scale.set(1, 1.7, 0.6);
    const at = [];
    for (const d of [-1, 0, 1]) {
      const cx = x + d * 0.24, cz = z + (d ? 0.16 : 0.26), cy = y + (d ? 0 : 0.1);
      const arm = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y - 0.3, z), new THREE.Vector3(cx, y - 0.42, cz), new THREE.Vector3(cx, cy, cz));
      put(parent, new THREE.TubeGeometry(arm, 10, 0.018, 6), kit.gold, 0, 0, 0);
      put(parent, new THREE.CylinderGeometry(0.06, 0.03, 0.04, 10), kit.gold, cx, cy, cz);
      put(parent, new THREE.CylinderGeometry(0.02, 0.02, 0.17, 8), kit.wax, cx, cy + 0.1, cz);
      at.push([cx, cy + 0.23, cz]);
    }
    flames(parent, at);
  }

  function chandelier(parent, x, y, z, s, chain) {
    const g = new THREE.Group(), at = [], drops = [];
    g.position.set(x, y, z); g.scale.setScalar(s);
    put(g, lathe([[0, -0.75], [0.06, -0.7], [0.12, -0.6], [0.05, -0.48], [0.2, -0.3], [0.24, -0.2], [0.08, 0], [0.06, 0.35], [0.14, 0.5], [0.05, 0.62], [0.05, 0.95], [0.18, 1.05], [0.03, 1.2], [0, 1.2]], 20), kit.gold, 0, 0, 0);
    put(g, new THREE.CylinderGeometry(0.02, 0.02, chain, 6), kit.gold, 0, 1.2 + chain / 2, 0);
    for (const [n, r, h] of [[12, 1.5, 0], [6, 0.85, 0.55]]) {
      put(g, new THREE.TorusGeometry(r * 0.72, 0.025, 8, 48), kit.gold, 0, h - 0.18, 0).rotation.x = Math.PI / 2;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n, c = Math.cos(a), q = Math.sin(a);
        const p = (k, v) => new THREE.Vector3(c * r * k, h + v, q * r * k);
        put(g, new THREE.TubeGeometry(new THREE.CubicBezierCurve3(p(0.05, -0.05), p(0.45, -0.55), p(1.05, -0.5), p(1, 0)), 14, 0.022, 6), kit.gold, 0, 0, 0);
        put(g, new THREE.CylinderGeometry(0.1, 0.04, 0.05, 12), kit.gold, c * r, h, q * r);
        put(g, new THREE.CylinderGeometry(0.03, 0.03, 0.24, 8), kit.wax, c * r, h + 0.14, q * r);
        at.push([c * r, h + 0.32, q * r]);
        for (let k = 0; k < 4; k++) drops.push([c * r, h - 0.08 - k * 0.08, q * r]);
        for (let k = 1; k < 12; k++) {
          const b = a + k / 12 * TAU / n;
          drops.push([Math.cos(b) * r, h - 0.06 - Math.sin(k / 12 * Math.PI) * 0.24, Math.sin(b) * r]);
          if (k % 2) drops.push([Math.cos(a) * r * (1 - k / 13), h + (n > 6 ? 0.55 : 0.5) * Math.pow(k / 12, 2), Math.sin(a) * r * (1 - k / 13)]);
        }
      }
    }
    const gems = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1), kit.glass, drops.length), m = new THREE.Matrix4();
    drops.forEach(([a, b, c], i) => gems.setMatrixAt(i, m.makeScale(0.026, 0.045, 0.026).setPosition(a, b, c)));
    g.add(gems);
    flames(g, at);
    parent.add(g);
  }

  // 돔. 하늘 껍질 안쪽에 금 살대·구슬·고리를 입체로 세워 가까이서도 선이 또렷하다
  function dome(parent, y, r, h, n) {
    const g = new THREE.Group(), top = 1.2, at = (t, e, k) => new THREE.Vector3(Math.sin(t) * Math.cos(e) * r * k, Math.sin(e) * h * k, -Math.cos(t) * Math.cos(e) * r * k);
    g.position.y = y;
    put(g, new THREE.SphereGeometry(1, 96, 48, 0, TAU, 0, Math.PI / 2), kit.sky, 0, 0, 0).scale.set(r, h, r);
    const pearls = [], m = new THREE.Matrix4();
    for (let i = 0; i < 16; i++) {
      const t = (i - n / 2) * TAU / 16;
      for (const [d, w] of [[-1, 0.03], [1, 0.03]]) {
        const line = [];
        for (let k = 0; k <= 24; k++) { const e = top * k / 24; line.push(at(t + d * 0.0125 / Math.max(0.42, Math.cos(e)), e, 0.985)); }
        put(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 64, w, 8), kit.rib, 0, 0, 0);
      }
      for (let k = 1; k < 58; k++) pearls.push([at(t, top * k / 58, 0.985), 0.042]);
      const p = at(t, 0.56, 0.972), rose = plate(g, 0.95, 0.95, p.x, p.y, p.z, kit.rose);
      rose.lookAt(0, y - 3, 0);
    }
    for (const [e, w] of [[0.015, 0.09], [0.075, 0.03], [0.56, 0.035], [top, 0.08], [top + 0.035, 0.03]]) {
      put(g, new THREE.TorusGeometry(Math.cos(e) * r * 0.985, w, 10, 160), kit.rib, 0, Math.sin(e) * h * 0.985, 0).rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 288; i++) pearls.push([at(i * TAU / 288, 0.045, 0.983), 0.05]);
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), kit.rib, pearls.length);
    pearls.forEach(([p, s], i) => mesh.setMatrixAt(i, m.makeScale(s, s, s).setPosition(p)));
    g.add(mesh);
    parent.add(g);
  }

  // 책 표지·책등에 금박을 찍는다
  function stamp(g, w, h, draw) {
    const c = sheet(w, h, (q) => {
      draw(q);
      const d = q.getImageData(0, 0, w, h);
      for (let i = 0; i < d.data.length; i += 4) {
        const v = d.data[i] / 255 * d.data[i + 3], k = 0.8 + 0.3 * Math.sin(i / 4 % w / w * 5 + Math.floor(i / 4 / w) / h * 4);
        for (let n = 0; n < 3; n++) d.data[i + n] = GOLD[n] * k;
        d.data[i + 3] = v;
      }
      q.putImageData(d, 0, 0);
    });
    g.drawImage(c, 0, 0);
  }

  return { init, fill, serve, fuse, slots, plate, put, column, trim, bookcase, sconce, chandelier, dome, stamp, scroll, shell, lily, sun, rails, beads, twin, rosette };
};
window.Ornate = ORNATE(false);
