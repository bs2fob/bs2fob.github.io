// space.js
window.Space = (function () {
  const APOTHEM = 13, STEP = Math.PI / 8, SIDES = 16, WALL_H = 7, WALL_END = -0.6, MEDAL = 11.8;
  const DOOR_W = 2.7, DOOR_H = 4.1, ROOM_W = 4.5, ROOM_H = 4.7, ROOM_D = 10, EYE = 1.9;
  const BOOK_W = 0.66, BOOK_H = 0.95, BOOK_T = 0.16, STAND = 3.4, OPEN_AT = 1.6, OPEN_MS = 1500, SLIDE_AT = 0.4, FLAT = 0.05;
  const PER_ROW = 10, PITCH = 0.21, ROW_H = 1.12, FRONT_AT = 1.5, PULL_MS = 800;
  const HOME = { x: 0, z: 15, yaw: 0, pitch: 0.06 }, HOME_MIN = 15, HOME_FIT = 0.92;
  const DOME_Y = WALL_H + 0.2, DOME_R = APOTHEM + 0.5, DOME_H = 7, SIDE_AT = 0.72, TOP_AT = 0.8;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let canvas, renderer, scene, camera, doors = [], hits = [], hover = -1, locked = false, still = false;
  let world = null, pose = { x: HOME.x, z: HOME.z, yaw: HOME.yaw, pitch: HOME.pitch }, spin = 0, trip = null, dust, onEnter;
  let volumes = [], born = 0, idle = false, post = { x: APOTHEM, z: 0 }, room = -1, picked = null, last = 0, onOpen, measure, unveil, kit;

  const hueOf = (i, n) => new THREE.Color().setHSL((0.6 + i / n) % 1, 0.62, 0.62);
  const mod = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  function picture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  function box(parent, w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  // 낱말 단위로 줄을 나누고 한 줄보다 긴 낱말은 글자에서 끊는다
  function wrap(g, text, width) {
    const lines = [''];
    const fits = (t) => g.measureText(t).width <= width;
    text.split(/(\s+)/).forEach((word) => {
      if (fits(lines[lines.length - 1] + word)) { lines[lines.length - 1] += word; return; }
      if (fits(word)) { lines.push(word.trim()); return; }
      for (const c of word) { if (fits(lines[lines.length - 1] + c)) lines[lines.length - 1] += c; else lines.push(c); }
    });
    return lines.filter((l) => l.trim());
  }

  // 문 위 간판과 책 표지
  function signTexture(menu, color) {
    return picture(1024, 256, (g, w) => {
      g.textAlign = 'center';
      g.fillStyle = '#ffe9b8';
      g.font = '700 118px "Noto Serif KR","Batang","Malgun Gothic",serif';
      g.fillText(menu.name, w / 2, 124);
      g.fillStyle = color;
      g.font = '600 66px "Malgun Gothic",sans-serif';
      g.fillText(menu.no, w / 2, 222);
    });
  }

  function coverTexture(vol, color) {
    return picture(512, 712, (g, w, h) => {
      g.fillStyle = '#' + color.clone().multiplyScalar(0.12).getHexString(); g.fillRect(0, 0, w, h);
      Ornate.stamp(g, w, h, (q) => {
        Ornate.rails(q, 0, 0, w, h, [[16, 7], [30, 2], [44, 3]]);
        for (const flip of [0, 1]) {
          q.save();
          if (flip) { q.translate(0, h); q.scale(1, -1); }
          Ornate.twin(q, w, (t) => { Ornate.scroll(t, 62, 150, -1.5, 34, 1, 6, 0); Ornate.scroll(t, 150, 62, 0.0, 26, 1, 5, 0); });
          q.restore();
        }
        Ornate.shell(q, w / 2, 98, 40);
        Ornate.lily(q, w / 2, h - 108, 62);
      });
      g.fillStyle = '#e8c074';
      g.textAlign = 'center';
      g.font = '600 50px "Malgun Gothic",sans-serif';
      g.fillText(vol.label, w / 2, 170);
      g.fillRect(w / 2 - 50, 204, 100, 3);
      g.fillStyle = '#ffffff';
      const size = vol.name.length > 16 ? 54 : vol.name.length > 5 ? 66 : 82;
      g.font = '700 ' + size + 'px "Malgun Gothic",sans-serif';
      const lines = wrap(g, vol.name, w - 130);
      lines.forEach((l, i) => g.fillText(l, w / 2, 390 + (i - (lines.length - 1) / 2) * size * 1.3));
    });
  }

  // 책등. 한글 이름은 한 글자씩 세로로 쌓고(길면 오른쪽부터 두 줄) 영문 이름은 눕혀 쓴다
  function spineTexture(vol, color) {
    return picture(128, 760, (g, w, h) => {
      g.fillStyle = '#' + color.clone().multiplyScalar(0.12).getHexString(); g.fillRect(0, 0, w, h);
      Ornate.stamp(g, w, h, (q) => {
        q.fillStyle = '#fff';
        for (const [y, t] of [[8, 9], [22, 3], [126, 3], [134, 8], [h - 88, 8], [h - 76, 3], [h - 17, 9]]) q.fillRect(0, y, w, t);
        Ornate.lily(q, w / 2, h - 44, 26);
      });
      g.fillStyle = '#e8c074';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '700 48px "Malgun Gothic",sans-serif';
      g.fillText(vol.label, w / 2, 80, w - 12);
      g.fillStyle = '#ffffff';
      const top = 160, room = h - 100 - top;
      if (/^[\x00-\x7f]+$/.test(vol.name)) {
        g.font = '700 66px "Malgun Gothic",sans-serif';
        g.translate(w / 2, top); g.rotate(Math.PI / 2); g.textAlign = 'left';
        g.font = '700 ' + Math.floor(66 * Math.min(1, room / g.measureText(vol.name).width)) + 'px "Malgun Gothic",sans-serif';
        g.fillText(vol.name, 0, 0);
        return;
      }
      const all = [...vol.name], gaps = all.flatMap((c, i) => (c === ' ' ? [i] : []));
      const half = gaps.length ? gaps.reduce((a, b) => (Math.abs(b - all.length / 2) < Math.abs(a - all.length / 2) ? b : a)) : Math.ceil(all.length / 2);
      const lines = all.length > 9 ? [all.slice(0, half), all.slice(half).filter((c, i) => i || c !== ' ')] : [all];
      const cell = Math.min(lines.length > 1 ? 58 : 98, room / Math.max(...lines.map((l) => l.length)));
      g.font = '700 ' + Math.round(cell * 0.86) + 'px "Malgun Gothic",sans-serif';
      lines.forEach((l, n) => l.forEach((c, i) => g.fillText(c, w / 2 + (lines.length > 1 ? 29 - n * 58 : 0), top + cell * (i + 0.5))));
    });
  }

  // 표지 그림은 책을 처음 뽑을 때 만든다
  function dress(v) {
    if (v.face) return;
    v.face = new THREE.Mesh(new THREE.PlaneGeometry(BOOK_W, BOOK_H), new THREE.MeshBasicMaterial({ map: coverTexture(v.vol, v.color) }));
    v.face.position.z = BOOK_T / 2 + 0.012;
    v.g.add(v.face);
  }

  // 허공에 뜨는 책 한 권
  function buildVolume(parent, vol, door, color) {
    const g = new THREE.Group(), W = BOOK_W, H = BOOK_H, T = BOOK_T;
    const skin = new THREE.MeshStandardMaterial({ color: color.clone().multiplyScalar(0.16), roughness: 0.6 });
    const paper = new THREE.MeshStandardMaterial({ color: 0xa39b88, roughness: 1, side: THREE.DoubleSide });
    box(g, W, H, 0.02, 0, 0, -T / 2, skin);
    box(g, 0.02, H, T, -W / 2, 0, 0, skin);
    box(g, W - 0.03, H - 0.05, T - 0.03, -0.005, 0, 0, paper);
    box(g, W, H, 0.02, 0, 0, T / 2, skin);
    const label = new THREE.Mesh(new THREE.PlaneGeometry(T, H), new THREE.MeshBasicMaterial({ map: spineTexture(vol, color) }));
    label.position.x = -W / 2 - 0.012;
    label.rotation.y = -Math.PI / 2;
    g.add(label);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(W + 0.03, H, T + 0.03), new THREE.MeshBasicMaterial({ visible: false }));
    g.add(hit);
    parent.add(g);
    const v = { no: vol.no, vol, color, door, g, hit, face: null, near: 0, out: 0, pull: 0, k: 0, goal: 0, done: null, base: new THREE.Vector3(), fit: null };
    hit.userData.volume = v;
    volumes.push(v);
  }

  // 책등이 보이게 열 권씩 줄지어 화면에 다 들어오는 거리에 둔다
  function layVolumes() {
    const tan = Math.tan(camera.fov * Math.PI / 360);
    doors.forEach((d, i) => {
      const mine = volumes.filter((v) => v.door === i), cols = Math.min(PER_ROW, mine.length), rows = Math.ceil(mine.length / PER_ROW);
      const far = Math.min(6, Math.max(2.3, cols * PITCH / 2 / (tan * camera.aspect * 0.88), rows * ROW_H / 2 / (tan * 0.6)) + BOOK_W / 2);
      mine.forEach((v, n) => {
        const row = Math.floor(n / PER_ROW), len = Math.min(PER_ROW, mine.length - row * PER_ROW);
        v.base.set((n % PER_ROW - (len - 1) / 2) * PITCH, EYE - (row - (rows - 1) / 2) * ROW_H, -STAND - far);
      });
    });
  }

  // 표지가 게시판 창 오른쪽 끝에 비율 그대로 맞는 위치와 배율, 왼쪽으로 걷힐 거리를 잡는다
  function fitVolume(v) {
    const r = measure(), tan = Math.tan(camera.fov * Math.PI / 360);
    let away = OPEN_AT, px = 2 * away * tan / innerHeight;
    const shrink = Math.min(1, 3.2 / (r.w * px));
    away *= shrink; px *= shrink;
    const wide = r.w * px, s = Math.min(r.h * px / BOOK_H, wide / (BOOK_W + 0.012));
    v.fit = { x: (r.x + r.w - innerWidth / 2) * px - BOOK_W * s / 2, y: EYE - (r.y + r.h / 2 - innerHeight / 2) * px, z: -STAND - away - (BOOK_T / 2 + 0.012) * s * FLAT, s, wide, room: Math.max(0, wide - (BOOK_W + 0.012) * s) };
  }

  const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
  const swept = (v) => ease((v.k - SLIDE_AT) / (1 - SLIDE_AT));
  const slid = (v) => -Math.min(v.fit.room, v.fit.wide * swept(v));
  // 꽂힘(책등) → 뽑힘(표지) → 게시판 오른쪽 끝 → 왼쪽으로 걷힘 네 자세 사이를 잇는다
  function poseVolume(v, now) {
    const m = v.fit ? ease(v.k / SLIDE_AT) : 0, f = v.fit || { x: 0, y: 0, z: 0, s: 1 };
    const wave = calm ? 0 : now * 0.001 + v.no * 1.7, mix = (a, b, u) => a + (b - a) * u;
    const slide = ease(v.pull / 0.6), turn = ease((v.pull - 0.3) / 0.7);
    v.near += ((v === picked && !v.out ? 1 : 0) - v.near) * 0.2;
    const x = mix(v.base.x, 0, turn), y = mix(v.base.y, EYE, turn) + Math.sin(wave * 1.2) * 0.02;
    const z = mix(v.base.z + v.near * 0.16, -STAND - FRONT_AT, slide);
    const spin = mix(Math.PI / 2 + Math.sin(wave * 0.7) * 0.03, 0.3 + Math.sin(wave * 0.7) * 0.1, turn);
    v.g.position.set(mix(x, f.x + (v.fit ? slid(v) : 0), m), mix(y, f.y, m), mix(z, f.z, m));
    v.g.rotation.y = spin * (1 - m);
    v.g.scale.set(mix(1, f.s, m), mix(1, f.s, m), mix(1, f.s * FLAT, m));
    v.g.visible = v.k < 1;
  }

  const busy = () => !!document.querySelector('.admin-modal:not([hidden]),#panel.open');
  const shelfOn = () => room >= 0 && !trip && !volumes.some((v) => v.goal);
  function setPicked(v) {
    picked = v || null;
    canvas.classList.toggle('hit', !!v);
  }

  function pickVolume(e) {
    const h = rayAt(e).intersectObjects(volumes.filter((v) => v.door === room).map((v) => v.hit))[0];
    return h ? h.object.userData.volume : null;
  }

  // 책 하나만 뽑아 표지를 보인다. 인자가 없으면 모두 제자리에 꽂는다
  function pullOut(v) {
    volumes.forEach((x) => { x.out = x === v ? 1 : 0; });
    if (v) dress(v);
    still = false;
  }

  function choose(v) {
    if (v && v.out) onOpen(v.no); else pullOut(v);
  }

  function putBack() {
    const any = shelfOn() && volumes.some((v) => v.out);
    if (any) pullOut(null);
    return any;
  }

  // 지금 방의 책을 펼친다. now 이면 펼친 상태로 바로 둔다
  function open(no, done, now) {
    const v = volumes.find((x) => x.door === room && x.no === no);
    setPicked(null);
    pullOut(v);
    fitVolume(v);
    v.goal = 1; v.done = done;
    if (now || calm) v.k = v.pull = 1;
  }

  function shut() {
    volumes.forEach((v) => {
      if (v.goal && v.k > SLIDE_AT) { Object.assign(v.fit, { x: v.fit.x + slid(v), wide: 0, room: 0 }); v.k = SLIDE_AT; }
      v.goal = 0; v.done = null;
      if (calm) v.k = 0;
    });
    still = false;
  }

  // 책장 두 벽을 한 번에 그리는 묶음 메시
  function books(parent, color, seed) {
    const list = [];
    let s = seed * 7919 + 13;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const side of [-1, 1]) for (let shelf = 0; shelf < 5; shelf++) {
      let z = -0.9;
      while (z > -ROOM_D + 0.6) {
        const t = 0.06 + rnd() * 0.09, h = 0.48 + rnd() * 0.22;
        if (rnd() > 0.07) list.push([side * (ROOM_W / 2 - 0.2), 0.34 + shelf * 0.84 + h / 2, z - t / 2, t, h]);
        z -= t + 0.012;
      }
    }
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.5 }), list.length);
    const bands = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), kit.gold, list.length * 3);
    const m = new THREE.Matrix4(), c = new THREE.Color(), hsl = {};
    color.getHSL(hsl);
    list.forEach(([x, y, z, t, h], i) => {
      m.makeScale(0.32, h, t).setPosition(x, y, z);
      mesh.setMatrixAt(i, m);
      const old = rnd() < 0.3;
      mesh.setColorAt(i, c.setHSL(old ? 0.02 + rnd() * 0.07 : (hsl.h + (rnd() - 0.5) * 0.08 + 1) % 1, 0.45 + rnd() * 0.25, 0.05 + rnd() * 0.09));
      [[0.12, 0.02], [0.72, 0.012], [0.86, 0.02]].forEach(([k, b], q) => bands.setMatrixAt(i * 3 + q, m.makeScale(0.326, b, t + 0.004).setPosition(x, y + h * (k - 0.5), z)));
    });
    parent.add(mesh, bands);
  }

  function buildDoor(menu, i, n, wall, rug) {
    const theta = (i - (n - 1) / 2) * STEP, color = hueOf(menu.slot, menu.of), css = '#' + color.getHexString();
    const g = new THREE.Group(), side = 2 * APOTHEM * Math.tan(STEP / 2) + 0.04, pier = (side - DOOR_W) / 2;
    g.position.set(Math.sin(theta) * APOTHEM, 0, -Math.cos(theta) * APOTHEM);
    g.rotation.y = -theta;
    box(g, pier, WALL_H, 0.3, -(DOOR_W + pier) / 2, WALL_H / 2, 0, wall);
    box(g, pier, WALL_H, 0.3, (DOOR_W + pier) / 2, WALL_H / 2, 0, wall);
    box(g, DOOR_W, WALL_H - DOOR_H, 0.3, 0, (WALL_H + DOOR_H) / 2, 0, wall);

    Ornate.trim(g, side, WALL_H, DOOR_W + 0.6);
    const glow = new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(0.35) });
    box(g, 0.045, DOOR_H, 0.4, -DOOR_W / 2, DOOR_H / 2, 0, glow);
    box(g, 0.045, DOOR_H, 0.4, DOOR_W / 2, DOOR_H / 2, 0, glow);
    box(g, DOOR_W + 0.045, 0.045, 0.4, 0, DOOR_H, 0, glow);
    for (const s of [-1, 1]) {
      box(g, 0.28, DOOR_H + 0.3, 0.16, s * (DOOR_W / 2 + 0.17), (DOOR_H + 0.3) / 2, 0.16, kit.gold);
      Ornate.plate(g, 0.26, DOOR_H + 0.05, s * (DOOR_W / 2 + 0.17), DOOR_H / 2, 0.25, kit.strip);
      Ornate.plate(g, 0.7, 4.9, s * (DOOR_W / 2 + 0.69), 3.48, 0.165, kit.pier);
    }
    box(g, DOOR_W + 0.1, 0.28, 0.16, 0, DOOR_H + 0.17, 0.16, kit.gold);
    Ornate.plate(g, 0.26, DOOR_W + 0.1, 0, DOOR_H + 0.17, 0.25, kit.strip).rotation.z = Math.PI / 2;
    Ornate.plate(g, 3.9, 1.95, 0, DOOR_H + 1.12, 0.3, kit.plaque);
    const velvet = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(0.1) }));
    velvet.scale.set(1.17, 0.52, 1);
    velvet.position.set(0, DOOR_H + 1.0, 0.31);
    g.add(velvet);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 0.975), new THREE.MeshBasicMaterial({ map: signTexture(menu, css), transparent: true }));
    sign.position.set(0, DOOR_H + 0.98, 0.33);
    g.add(sign);

    const inner = kit.wood, mid = -ROOM_D / 2 - 0.15;
    box(g, 0.1, ROOM_H, ROOM_D, -ROOM_W / 2, ROOM_H / 2, mid, inner);
    box(g, 0.1, ROOM_H, ROOM_D, ROOM_W / 2, ROOM_H / 2, mid, inner);
    box(g, ROOM_W, 0.1, ROOM_D, 0, ROOM_H, mid, inner);
    box(g, ROOM_W, ROOM_H, 0.1, 0, ROOM_H / 2, -ROOM_D - 0.1, inner);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
      box(g, 0.42, 0.05, ROOM_D - 1.2, s * (ROOM_W / 2 - 0.2), 0.3 + k * 0.84, mid - 0.3, inner);
      box(g, 0.02, 0.06, ROOM_D - 1.2, s * (ROOM_W / 2 - 0.42), 0.3 + k * 0.84, mid - 0.3, kit.gold);
    }
    for (const s of [-1, 1]) {
      box(g, 0.5, ROOM_H, 0.16, s * (ROOM_W / 2 - 0.2), ROOM_H / 2, -0.72, inner);
      Ornate.plate(g, 0.3, 4.3, s * (ROOM_W / 2 - 0.28), 2.25, -0.63, kit.strip);
      box(g, 0.5, 0.12, ROOM_D - 0.6, s * (ROOM_W / 2 - 0.2), 4.5, mid, kit.gold);
      box(g, 0.4, 0.16, ROOM_D - 0.6, s * (ROOM_W / 2 - 0.2), 4.62, mid, inner);
    }
    Ornate.plate(g, ROOM_W, ROOM_D, 0, ROOM_H - 0.06, mid, kit.coffer).rotation.x = Math.PI / 2;
    Ornate.plate(g, ROOM_W - 0.1, ROOM_H, 0, ROOM_H / 2, -ROOM_D - 0.03, kit.end);
    for (const [w, y, mat] of [[1.9, 0.012, kit.gold], [1.78, 0.018, rug]]) Ornate.plate(g, w, ROOM_D - 0.6, 0, y, mid, mat).rotation.x = -Math.PI / 2;
    Ornate.chandelier(g, 0, 3.75, -7.6, 0.42, 0.9);
    books(g, color, menu.slot + 1);
    const lamp = new THREE.PointLight(color.clone().lerp(new THREE.Color(0xffd9a0), 0.75), 24, 12, 1.6);
    lamp.position.set(0, 3.8, -4.2);
    g.add(lamp);

    const hit = new THREE.Mesh(new THREE.PlaneGeometry(4, 5.5), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 2.75, 0.25);
    hit.userData.door = i;
    g.add(hit);
    hits.push(hit);

    const path = new THREE.Mesh(new THREE.PlaneGeometry(0.09, APOTHEM - 2.5), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 }));
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.02, (APOTHEM - 2.5) / 2);
    g.add(path);
    doors.push({ id: menu.id, theta, glow, color, path, lamp });
    return g;
  }

  // 홀에서 고개를 돌릴 수 있는 범위: 양 끝 기둥과 돔 꼭대기가 화면 가장자리 근처에 닿으면 멈춘다
  function limits() {
    const tan = Math.tan(camera.fov * Math.PI / 360), side = Math.atan(SIDE_AT * tan * camera.aspect);
    const right = Math.min(0, side - Math.atan2(post.x - pose.x, pose.z - post.z)), left = Math.max(0, Math.atan2(post.x + pose.x, pose.z - post.z) - side);
    const q = DOME_R / DOME_H, d = Math.hypot(pose.x, pose.z), low = (DOME_Y - EYE) * q, far = Math.hypot(d, low);
    let up = 0.7 - 0.4 * Math.max(0, Math.min(1, (d - 6) / 9));
    if (far > DOME_R) {
      const e = Math.atan2(low, d) + Math.asin(DOME_R / far);
      if (e < Math.PI / 2) up = Math.min(up, Math.max(HOME.pitch, Math.atan(Math.tan(e) / q) - Math.atan(TOP_AT * tan)));
    }
    return { right, left, up };
  }

  function hold() {
    const m = limits(), yaw = mod(pose.yaw);
    pose.yaw = Math.max(m.right, Math.min(m.left, yaw));
    if (pose.yaw !== yaw) spin = 0;
    pose.pitch = Math.max(-0.5, Math.min(m.up, pose.pitch));
  }

  // 화면 비율에 맞춰 양 끝 간판까지 다 들어오는 거리로 처음 시점을 잡는다
  function fitHome(n) {
    const t = (n - 1) / 2 * STEP, half = 1.95;
    const x = Math.sin(t) * APOTHEM + Math.cos(t) * half, z = -Math.cos(t) * APOTHEM + Math.sin(t) * half;
    HOME.z = Math.max(HOME_MIN, z + x / (Math.tan(camera.fov * Math.PI / 360) * camera.aspect * HOME_FIT));
    kit.front.constant = HOME.z > 20 ? 6 : 100;
    scene.fog.near = HOME.z + 9;
    scene.fog.far = HOME.z + 37;
  }

  // 서고 문과 방을 통째로 다시 짓는다. home 이면 시점을 홀 가운데로 되돌린다
  function rebuild(menus, home) {
    const old = home ? [] : volumes;
    if (world) {
      scene.remove(world);
      world.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
        if (o.isInstancedMesh) o.dispose();
      });
    }
    doors = []; hits = []; volumes = []; picked = null; hover = -1; still = false;
    canvas.classList.remove('hit');
    fitHome(menus.length);
    if (home) { room = -1; trip = null; locked = false; spin = 0; Object.assign(pose, HOME); }
    world = new THREE.Group();
    const n = menus.length, hall = new THREE.Group();
    const wall = kit.ivory, rug = new THREE.MeshStandardMaterial({ color: 0x5a0f14, roughness: 0.95 });
    menus.forEach((m, i) => hall.add(buildDoor(m, i, n, wall, rug)));
    const side = 2 * APOTHEM * Math.tan(STEP / 2) + 0.04;
    for (let k = n; k < SIDES; k++) {
      const t = (k - (n - 1) / 2) * STEP;
      if (Math.cos(t) < WALL_END) continue;
      const g = new THREE.Group();
      g.position.set(Math.sin(t) * APOTHEM, 0, -Math.cos(t) * APOTHEM);
      g.rotation.y = -t;
      box(g, side, WALL_H, 0.3, 0, WALL_H / 2, 0, wall);
      Ornate.trim(g, side, WALL_H);
      if (Math.min(k - n, SIDES - 1 - k) % 2) Ornate.plate(g, 3.95, 5.06, 0, 3.55, 0.17, kit.bay);
      else Ornate.bookcase(g, 4, 0.97, 5.05);
      hall.add(g);
    }
    post = { x: APOTHEM, z: -APOTHEM };
    for (let k = 0; k < SIDES; k++) {
      const t = (k - n / 2) * STEP, r = APOTHEM / Math.cos(STEP / 2) - 0.42, g = new THREE.Group();
      if (Math.max(Math.cos(t - STEP / 2), Math.cos(t + STEP / 2)) < WALL_END) continue;
      g.position.set(Math.sin(t) * r, 0, -Math.cos(t) * r);
      if (g.position.x > 0 && g.position.z >= post.z) post = { x: g.position.x, z: g.position.z };
      g.rotation.y = -t;
      Ornate.column(g, 0, 0, WALL_H - 0.75);
      box(g, 0.8, 0.75, 0.7, 0, WALL_H - 0.4, -0.05, wall);
      Ornate.plate(g, 0.66, 0.56, 0, WALL_H - 0.4, 0.31, kit.crest);
      box(g, 0.95, 0.14, 0.95, 0, WALL_H + 0.07, 0, kit.gold);
      box(g, 1.05, 0.14, 1.05, 0, WALL_H + 0.21, 0, wall);
      Ornate.sconce(g, 0, 3.1, 0.3);
      hall.add(g);
    }
    Ornate.dome(hall, DOME_Y, DOME_R, DOME_H, n);
    Ornate.chandelier(hall, 0, 6.1, 0, 1.35, 5.2);
    Ornate.fuse(hall);
    world.add(hall);

    // 바닥 반사: 뒤집은 복제본 위에 반투명 바닥을 덮는다
    const mirror = hall.clone(true);
    mirror.scale.y = -1;
    mirror.traverse((o) => { if (o.isPointLight) o.visible = false; });
    world.add(mirror);
    menus.forEach((m, i) => {
      const g = new THREE.Group();
      g.position.set(Math.sin(doors[i].theta) * APOTHEM, 0, -Math.cos(doors[i].theta) * APOTHEM);
      g.rotation.y = -doors[i].theta;
      m.books.forEach((b) => buildVolume(g, b, i, doors[i].color));
      world.add(g);
    });
    volumes.forEach((v) => {
      const was = old.find((x) => x.door === v.door && x.no === v.no);
      if (!was) return;
      ['near', 'out', 'pull', 'k', 'goal', 'done', 'fit'].forEach((key) => { v[key] = was[key]; });
      if (v.pull || v.out) dress(v);
    });
    layVolumes();
    scene.add(world);
    for (const part of [hall, mirror]) part.traverse((o) => { o.updateMatrix(); o.matrixAutoUpdate = false; });
  }

  function build() {
    for (const [geo, mat] of [[new THREE.CircleGeometry(MEDAL, 96), kit.medallion], [new THREE.RingGeometry(MEDAL, 90, 96, 1), kit.parquet]]) {
      const floor = new THREE.Mesh(geo, mat);
      floor.rotation.x = -Math.PI / 2;
      scene.add(floor);
    }

    scene.add(new THREE.HemisphereLight(0xffe6c4, 0x4a3018, 0.5));
    const top = new THREE.PointLight(0xffca88, 78, 45, 1.45);
    top.position.set(0, 5.4, 1);
    scene.add(top);
    scene.add(points(1400, 0.42, false, () => {
      const a = Math.random() * 6.283, e = 0.25 + Math.random() * 1.3;
      return [Math.cos(a) * Math.cos(e) * 120, Math.sin(e) * 120, Math.sin(a) * Math.cos(e) * 120];
    }));
    dust = points(220, 0.035, true, () => [(Math.random() - 0.5) * 22, Math.random() * 6, (Math.random() - 0.5) * 22]);
    scene.add(dust);
  }

  function points(count, size, fog, at) {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) pos.set(at(), i * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe2b0, size, fog, map: dot(), transparent: true, opacity: 0.8, depthWrite: false }));
  }

  function dot() {
    return picture(32, 32, (g) => {
      const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0.3, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 32, 32);
    });
  }

  // 문 축 위의 지점. depth 가 양수면 방 안쪽이다
  function along(i, depth) {
    const t = doors[i].theta, r = APOTHEM + depth;
    return new THREE.Vector3(Math.sin(t) * r, 0, -Math.cos(t) * r);
  }

  function roomAt() {
    const r = Math.hypot(pose.x, pose.z);
    if (r < APOTHEM) return -1;
    const t = Math.atan2(pose.x, -pose.z);
    return doors.findIndex((d) => Math.abs(mod(d.theta - t)) < STEP / 2);
  }

  function travel(points, yaw, pitch, done) {
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal'), len = curve.getLength();
    const ms = calm || len < 0.01 ? 0 : Math.min(2600, 700 + len * 85);
    spin = 0; still = false;
    trip = { curve, ms, t0: performance.now(), yaw0: pose.yaw, dyaw: mod(yaw - pose.yaw), pitch0: pose.pitch, pitch, done };
  }

  function exitPoints() {
    const now = new THREE.Vector3(pose.x, 0, pose.z), from = roomAt();
    return from < 0 ? [now] : [now, along(from, -0.2), along(from, -3)];
  }

  function enter(id, arrive, jump) {
    const i = doors.findIndex((d) => d.id === id), goal = along(i, STAND), yaw = -doors[i].theta;
    const done = () => { room = i; arrive(); };
    locked = true; setHover(-1);
    room = -1; setPicked(null);
    if (roomAt() !== i) pullOut(null);
    if (jump) Object.assign(pose, { x: goal.x, z: goal.z, yaw, pitch: 0 });
    const now = new THREE.Vector3(pose.x, 0, pose.z);
    if (jump || now.distanceTo(goal) < 0.01) { still = false; trip = null; return done(); }
    const pts = roomAt() === i ? [now, goal] : exitPoints().concat([along(i, -3), along(i, -0.2), goal]);
    travel(pts.filter((p, k) => !k || p.distanceTo(pts[k - 1]) > 0.05), yaw, 0, done);
  }

  function leave() {
    const from = roomAt();
    room = -1; setPicked(null); pullOut(null);
    locked = true;
    const back = new THREE.Vector3(HOME.x, 0, HOME.z), pts = exitPoints();
    if (pts[0].distanceTo(back) > 0.05) pts.push(back);
    if (pts.length < 2) { locked = false; return; }
    travel(pts, from < 0 ? pose.yaw : HOME.yaw, HOME.pitch, () => { locked = false; pose.x = HOME.x; pose.z = HOME.z; });
  }

  function setHover(i) {
    if (i === hover) return;
    hover = i;
    canvas.classList.toggle('hit', i >= 0);
    doors.forEach((d, k) => {
      d.glow.color.copy(d.color).multiplyScalar(k === i ? 1 : 0.35);
      d.path.material.opacity = k === i ? 1 : 0.55;
      d.lamp.intensity = k === i ? 55 : 24;
    });
  }

  function rayAt(e) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), camera);
    return ray;
  }

  function pick(e) {
    const h = rayAt(e).intersectObjects(hits)[0];
    return h ? h.object.userData.door : -1;
  }

  // 홀 안에서의 조작: 끌어서 둘러보기, 휠로 걷기, 좌우 키로 문 고르기
  function controls() {
    let down = null;
    canvas.addEventListener('pointerdown', (e) => {
      if (locked) return;
      down = { x: e.clientX, y: e.clientY, far: 0 };
      spin = 0;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (shelfOn()) return setPicked(pickVolume(e));
      if (locked) return;
      if (!down) return setHover(pick(e));
      const dx = e.clientX - down.x, dy = e.clientY - down.y, k = 1.5 / innerHeight;
      down.far += Math.abs(dx) + Math.abs(dy);
      down.x = e.clientX; down.y = e.clientY;
      if (down.far < 6) return;
      canvas.classList.add('drag');
      pose.yaw += dx * k; spin = dx * k;
      pose.pitch += dy * k;
      hold();
    });
    canvas.addEventListener('pointerup', (e) => {
      const tap = down && down.far < 6;
      down = null;
      canvas.classList.remove('drag');
      if (!tap || locked) return;
      const i = pick(e);
      if (i >= 0) onEnter(doors[i].id);
    });
    canvas.addEventListener('click', (e) => {
      if (shelfOn()) choose(pickVolume(e));
    });
    canvas.addEventListener('pointercancel', () => { down = null; canvas.classList.remove('drag'); });
    canvas.addEventListener('wheel', (e) => {
      if (locked) return;
      const s = -Math.sign(e.deltaY) * 0.8, x = pose.x - Math.sin(pose.yaw) * s, z = pose.z - Math.cos(pose.yaw) * s;
      const r = Math.hypot(x, z);
      if (r < APOTHEM - 2.2 || (z > 0 && Math.abs(x) < APOTHEM - 3 && r < HOME.z + 4)) { pose.x = x; pose.z = z; }
    }, { passive: true });
    addEventListener('keydown', (e) => {
      if (shelfOn() && !busy() && !e.ctrlKey && !e.altKey && !e.metaKey) {
        const mine = volumes.filter((v) => v.door === room), at = mine.indexOf(picked);
        if (e.key === 'ArrowRight') setPicked(mine[(at + 1) % mine.length]);
        if (e.key === 'ArrowLeft') setPicked(mine[(at < 1 ? mine.length : at) - 1]);
        if (e.key === 'Enter' && !e.target.matches('input,button,a')) { e.preventDefault(); choose(picked || mine.find((v) => v.out) || mine[0]); }
        return;
      }
      if (locked || busy() || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const next = hover < 0 ? Math.floor(doors.length / 2) : hover + (e.key === 'ArrowRight' ? 1 : -1);
        setHover((next + doors.length) % doors.length);
        const p = along(hover, 0);
        const here = new THREE.Vector3(pose.x, 0, pose.z);
        const m = limits(), aim = Math.max(m.right, Math.min(m.left, mod(Math.atan2(here.x - p.x, here.z - p.z))));
        spin = 0;
        trip = { curve: null, ms: calm ? 0 : 350, t0: performance.now(), yaw0: pose.yaw, dyaw: mod(aim - pose.yaw), pitch0: pose.pitch, pitch: HOME.pitch, done() {} };
      } else if (e.key === 'Enter' && hover >= 0 && document.activeElement === document.body) onEnter(doors[hover].id);
    });
  }

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 74 : 68;
    camera.updateProjectionMatrix();
    if (doors.length) {
      const atHome = !locked && !trip && pose.x === HOME.x && pose.z === HOME.z;
      fitHome(doors.length);
      if (atHome) pose.z = HOME.z;
      layVolumes();
      volumes.forEach((v) => { if (v.goal) fitVolume(v); });
    }
    still = false;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (idle) { last = now; return; }
    const lapse = Math.min(60, now - last), step = lapse / OPEN_MS;
    last = now;
    if (trip) {
      const t = trip, u = t.ms ? Math.min(1, (now - t.t0) / t.ms) : 1, k = Math.max(0, u * u * (3 - 2 * u));
      if (t.curve) { const p = t.curve.getPointAt(k); pose.x = p.x; pose.z = p.z; }
      const turn = Math.min(1, k * 1.5);
      pose.yaw = t.yaw0 + t.dyaw * turn;
      pose.pitch = t.pitch0 + (t.pitch - t.pitch0) * turn;
      if (u >= 1) { trip = null; t.done(); }
    } else if (Math.abs(spin) > 0.0002 && !canvas.classList.contains('drag')) {
      spin *= 0.92; pose.yaw += spin;
    }
    if (!trip && !locked) hold();
    if (still) return;
    let moving = false;
    volumes.forEach((v) => {
      if (v.k !== v.goal && (!v.goal || v.pull === 1)) v.k = v.goal ? Math.min(1, v.k + step) : Math.max(0, v.k - step * 1.6);
      if (v.pull !== v.out && (v.goal || !v.k)) v.pull = calm ? v.out : v.out ? Math.min(1, v.pull + lapse / PULL_MS) : Math.max(0, v.pull - lapse / PULL_MS);
      if (v.k !== v.goal || v.pull !== v.out) moving = true;
      if (v.goal && v.done && v.k >= SLIDE_AT) { const f = v.done; v.done = null; f(); }
      if (v.goal && !v.done && v.k >= SLIDE_AT) unveil(swept(v));
      poseVolume(v, now);
    });
    if (!calm) kit.sky.uniforms.time.value = 40 + (now - born) * 0.001;
    if (dust && !calm) dust.rotation.y = now * 0.00002;
    camera.position.set(pose.x, EYE, pose.z);
    camera.rotation.set(pose.pitch, pose.yaw, 0);
    renderer.render(scene, camera);
    if (locked && !trip && !moving && !shelfOn()) still = true;
  }

  function init(el, enterMenu, openBook, panelRect, unveilPanel) {
    canvas = el; onEnter = enterMenu; onOpen = openBook; measure = panelRect; unveil = unveilPanel;
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04060c);
    scene.fog = new THREE.Fog(0x04060c, 18, 46);
    kit = Ornate.init(renderer);
    renderer.localClippingEnabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    camera = new THREE.PerspectiveCamera(62, 1, 0.05, 200);
    camera.rotation.order = 'YXZ';
    build();
    resize();
    addEventListener('resize', resize);
    controls();
    const drawn = Ornate.fill();
    setTimeout(() => wake(drawn), 0);
  }

  // 셰이더가 다 될 때까지 기다린다. 도중에 방을 다시 지으면 새로 걸고, 6초가 지나면 그냥 시작한다
  async function ready() {
    const until = performance.now() + 6000;
    for (let built = null, left; performance.now() < until;) {
      if (built !== world) { built = world; left = renderer.compile(scene, camera); }
      left.forEach((m) => { const p = renderer.properties.get(m).currentProgram; if (!p || p.isReady()) left.delete(m); });
      if (!left.size) return;
      await new Promise((ok) => setTimeout(ok, 10));
    }
  }

  // 셰이더와 무늬를 화면 뒤에서 마저 준비한 뒤 첫 장면 사진을 걷고 움직이기 시작한다
  async function wake(drawn) {
    try {
      await Promise.all([ready(), drawn]);
      let sum = 0;
      for (const t of Object.values(Ornate.slots).flat()) {
        renderer.initTexture(t);
        sum += t.image.width * t.image.height;
        if (sum > 3e6) { sum = 0; await new Promise(requestAnimationFrame); }
      }
    } catch (err) { console.error(err); }
    born = performance.now();
    requestAnimationFrame(frame);
    requestAnimationFrame(() => setTimeout(() => document.documentElement.classList.add('live'), 0));
  }

  return { init, rest: (on) => { idle = on; still = false; }, rebuild, enter, leave, open, shut, putBack, hueOf };
})();