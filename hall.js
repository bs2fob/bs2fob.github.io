// hall.js
// 3D 서고. 사이트 화면(목록·글·관리서판)을 방과 책에 이어 게시판 창으로 띄운다
window.Hall = (function () {
  const root = document.documentElement, $ = (id) => document.getElementById(id);
  const V = '1', NO = { w: 1, 0: 2, 1: 3, 3: 4, 2: 5, tabula: 0 }, MEMO = [['비망', '비망'], ['착즙', '착즙'], ['기획', '기획'], ['용어', '용어'], ['weeks', '주차']];
  const WORDS = {
    ko: { enter: '서고 입장', list: '목록 화면으로', back: '목록', up: '책 덮기', out: '나가기', write: '작성', search: '검색', add: '책 추가' },
    en: { enter: 'Enter the Library', list: 'List view', back: 'Index', up: 'Close book', out: 'Leave', write: 'Write', search: 'Search', add: 'Add book' },
  };
  let space = null, failed = false, ticket = 0, drawn = '', open = '', where = null;

  const word = (k) => WORDS[Site.lang()][k];
  const L = (ko, en) => (Site.lang() === 'en' ? en : ko);
  const roomNo = (t) => L(NO[t] + '실', 'Room ' + NO[t]);

  function books(t) {
    const mk = (no, name, more) => Object.assign({ no, name, label: L(no + '책', 'Vol. ' + no) }, more);
    if (t === 'w') return Site.parts().map((p, i) => mk(i + 1, L('인지공리 ' + p + '부', 'Axioms Part ' + p), { part: p }));
    if (t === 'tabula') return MEMO.map(([sub, name], i) => mk(i + 1, name, { sub }));
    return Board.books(t, Site.lang()).map((b, i) => mk(i, b.name, { part: b.part }));
  }

  // 화면 상태가 가리키는 책. 관리서판의 작성·검색은 책이 없다
  function bookOf(t, at) {
    const all = books(t);
    if (t === 'tabula') return all.find((b) => b.sub === at.sub) || null;
    return all.find((b) => b.part === at.part) || all[0];
  }

  function script(src) {
    return new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = src + '?v=' + V; s.onload = ok; s.onerror = () => no(new Error(src));
      document.head.appendChild(s);
    });
  }

  // 3D 파일은 서고를 처음 열 때만 받는다
  function load() {
    if (space) return space;
    const font = Promise.race([document.fonts.load('600 40px "Noto Serif KR"', '인지공리상식기억잡문서고링크스냅자작유틸관리판'), new Promise((ok) => setTimeout(ok, 1500))]).catch(() => {});
    space = script('lib/three.min.js').then(() => script('ornate.js')).then(() => script('space.js')).then(() => font).then(() => {
      Space.init($('space'), enterRoom, openBook, panelRect, unveil);
    });
    return space;
  }

  function enterRoom(t) { Site.go({ stamp: null, tab: t, page: 0, hall: 'room' }); }
  function openBook(no) {
    const b = books(where.tab).find((x) => x.no === no);
    Site.go({ stamp: null, tab: where.tab, page: 0, part: b.part || '', sub: b.sub || '' });
  }

  function panelRect() {
    const p = $('panel'), was = p.classList.contains('open');
    p.classList.add('open');
    const r = { x: p.offsetLeft, y: p.offsetTop, w: p.offsetWidth, h: p.offsetHeight };
    p.classList.toggle('open', was);
    return r;
  }
  function unveil(u) { $('panel').style.clipPath = u < 1 ? 'inset(0 0 0 ' + (100 - u * 100) + '%)' : ''; }

  function closePanel() {
    if (open) Site.clear();
    open = '';
    $('panel').classList.remove('open');
    unveil(1);
  }

  // 글을 읽는 동안에는 책 덮기 자리에 목록 버튼을 둔다
  const listBtn = () => document.querySelector('#list .bd-vh ~ * [data-act="list"], #list .bd-vh ~ [data-act="list"]');
  const reading = () => Site.at().post || !!listBtn();
  function toList() {
    const b = listBtn();
    if (b) { b.click(); window.toTop(); } else Site.back();
  }

  function title() {
    if (!where || where.hall) return;
    $('hall-up').textContent = word(reading() ? 'back' : 'up');
    const at = Site.at(), b = bookOf(where.tab, at);
    $('hall-name').textContent = b ? b.name : word(at.sub === 'search' ? 'search' : 'write');
    $('hall-no').textContent = roomNo(where.tab) + (b ? ' ' + b.label : '');
  }

  function button(text, run) {
    const b = document.createElement('button');
    b.className = 'hall-b'; b.textContent = text;
    b.addEventListener('click', run);
    return b;
  }

  // 아래쪽 방 메뉴와, 홀·방에서만 보이는 버튼 줄
  function bars() {
    const memo = (sub) => button(word(sub), () => Site.go({ stamp: null, tab: 'tabula', page: 0, sub }));
    const list = [], all = Board.SUBS.map((b) => b[0]).concat('tabula');
    if (where.hall === 'home' && Site.admin()) list.push(memo('write'));
    if (where.hall === 'home' && root.classList.contains('phone')) list.push(button(word('list'), leave));
    if (where.hall === 'room') {
      if (where.tab === 'tabula') list.push(memo('write'), memo('search'));
      else if (where.tab !== 'w' && Site.admin()) list.push(button(word('add'), () => Site.addBook(where.tab)));
      list.push(button(word('out'), Site.home));
    }
    $('shelf-bar').replaceChildren(...list);
    $('menu').replaceChildren(...Site.tabs().map((t) => {
      const b = document.createElement('button');
      b.textContent = Site.tabName(t, Site.lang());
      if (window.THREE && window.Space) b.style.setProperty('--c', '#' + Space.hueOf(all.indexOf(t), all.length).getHexString());
      b.classList.toggle('on', where.hall !== 'home' && t === where.tab);
      b.addEventListener('click', () => { if (!(where.hall === 'room' && where.tab === t)) enterRoom(t); });
      return b;
    }));
    root.dataset.at = where.hall || (Site.at().post ? 'read' : 'list');
  }

  // 언어·로그인·글 묶음이 바뀌었을 때만 간판과 책을 다시 짓는다
  function rebuild() {
    const all = Board.SUBS.map((b) => b[0]).concat('tabula');
    const halls = Site.tabs().map((t) => ({ id: t, name: Site.tabName(t, Site.lang()), no: roomNo(t), slot: all.indexOf(t), of: all.length, books: books(t) }));
    const sign = JSON.stringify(halls);
    if (sign === drawn) return false;
    drawn = sign;
    Space.rebuild(halls, true);
    return true;
  }

  // 사이트가 화면을 바꿀 때마다 부른다. paint 는 게시판 창 안을 그리는 일이다
  function route(state, paint) {
    const mine = ++ticket, first = !drawn, t = state.tab, book = state.hall ? null : bookOf(t, Site.at(state)), same = !state.hall && open === t;
    where = { hall: state.hall || '', tab: t };
    const show = () => {
      if (mine !== ticket) return;
      open = t;
      $('panel').classList.add('open');
      paint(); title(); bars();
    };
    // 이미 열린 방이거나 책이 없거나 처음 여는 길이면 3D 를 기다리지 않는다
    const now = !state.hall && (same || first || !book);
    if (now) show(); else { closePanel(); bars(); }
    load().then(() => {
      Space.rest(false);
      if (mine !== ticket) return;
      const jump = rebuild() || first;
      bars();
      if (state.hall === 'home') { Space.shut(); if (!jump) Space.leave(); return; }
      if (now && !jump || !state.hall && !book) return;
      if (!now) Space.shut();
      Space.enter(t, () => { if (mine === ticket && book) Space.open(book.no, now ? () => {} : show, jump); }, jump);
    }).catch((err) => { if (!failed) { failed = true; console.error(err); plain(); Site.replay(); } });
  }

  function plain() {
    root.classList.remove('hall');
    closePanel();
    $('panel').classList.remove('open');
    if (window.Space && !failed) Space.rest(true);
  }
  function keep(v) { try { sessionStorage.setItem('bs2fob-hall', v); } catch (e) {} }

  function enter() {
    keep('1');
    root.classList.add('hall');
    root.classList.toggle('bare', !!Site.admin());
    Site.go({ stamp: null, tab: 'w', page: 0, home: true, hall: 'home' });
  }
  function leave() {
    keep('0');
    plain();
    Site.go({ stamp: null, tab: 'w', page: 0, home: true });
  }

  function words() {
    if (!window.Site) return;
    $('hall-btn').textContent = word('enter');
    $('hall-btn').hidden = failed;
    $('hall-up').textContent = word(reading() ? 'back' : 'up');
    $('hall-out').textContent = word('out');
  }

  new ResizeObserver(([e]) => { if (e.target.clientHeight) root.style.setProperty('--view', e.target.clientHeight + 'px'); }).observe($('panel-body'));
  $('hall-btn').addEventListener('click', enter);
  $('hall-up').addEventListener('click', () => { if (reading()) toList(); else enterRoom(where.tab); });
  $('hall-out').addEventListener('click', () => Site.home());

  // Esc 는 글 → 목록 → 방 → 홀 순서로 한 단계씩 물러난다
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !where || !root.classList.contains('hall')) return;
    const modal = document.querySelector('.admin-modal:not([hidden])');
    if (modal) { modal.querySelector('[id$=cancel]').click(); return; }
    const at = Site.at();
    if (at.editing || document.querySelector('.bd-zoom:not([hidden]),.sc-lightbox:not([hidden]),.bd-f,.sc-edctl') || e.target.matches('input,textarea,[contenteditable]')) return;
    if (where.hall === 'home') return;
    if (where.hall === 'room') { if (!Space.putBack()) Site.home(); return; }
    if (reading()) return toList();
    enterRoom(where.tab);
  }, true);

  return { route, title, words, enter, broken: () => failed };
})();
