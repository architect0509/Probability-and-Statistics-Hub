// =========================================================================
// 🎮 조작 버튼 위치 조정 (주로 휴대폰)
//  · 설정 → 「조작 버튼 위치 조정」: 조이스틱 · 오른쪽 행동 버튼 · 확대/축소 버튼을 손가락으로 끌어 옮기고
//    각 상자 오른쪽 위 − / + 로 크기를 바꾼다. 「완료」로 저장, 「초기화」로 원래대로.
//  · 이 기기(브라우저)에 저장. 화면 크기가 바뀌어도 화면 밖으로 나가지 않게 맞춘다.
// =========================================================================
'use strict';
(function () {
  const KEY = 'belesta_ctrl_v1';
  const DEF = { joy: { x: 0, y: 0, s: 1 }, abtns: { x: 0, y: 0, s: 1 }, zoom: { x: 0, y: 0, s: 1 } };
  let cfg = load();
  function load() { try { const j = JSON.parse(localStorage.getItem(KEY)); if (j && j.joy) return Object.assign(JSON.parse(JSON.stringify(DEF)), j); } catch (e) {} return JSON.parse(JSON.stringify(DEF)); }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) {} }

  const st = document.createElement('style');
  st.textContent = `
  .joy { transform-origin: 0 0; scale: var(--joy-s, 1); }
  .abtns { transform-origin: right bottom; }
  #ctl-ed { position: fixed; inset: 0; z-index: 800; display: none; touch-action: none; user-select: none; -webkit-user-select: none; background: rgba(10,6,18,.45); font-family: 'Galmuri11', sans-serif; }
  #ctl-ed.on { display: block; }
  #ctl-ed .ce-top { position: absolute; left: 50%; top: max(10px, env(safe-area-inset-top)); transform: translateX(-50%); text-align: center; color: #fff6dc; font-size: 13px; line-height: 1.5; text-shadow: 2px 2px 0 #2b1a24; pointer-events: none; white-space: nowrap; }
  #ctl-ed .ce-top b { color: #ffd84d; }
  #ctl-ed .ce-bar { position: absolute; left: 50%; bottom: max(12px, env(safe-area-inset-bottom)); transform: translateX(-50%); display: flex; gap: 10px; }
  #ctl-ed .ce-bar button { min-width: 92px; height: 36px; border: 0; font: 800 13px 'Galmuri11', sans-serif; cursor: pointer; color: #2b1a24; background: #efe3c8; box-shadow: 0 0 0 2px #2b1a24, inset 2px 2px 0 #fff, inset -2px -2px 0 #cfb88a; }
  #ctl-ed .ce-bar button.ok { background: #ffd84d; box-shadow: 0 0 0 2px #2b1a24, inset 2px 2px 0 #fff3b0, inset -2px -2px 0 #c99a20; }
  #ctl-ed .ce-f { position: absolute; box-sizing: border-box; cursor: grab; touch-action: none; }
  #ctl-ed .ce-f.drag { cursor: grabbing; }
  #ctl-ed .ce-f i { position: absolute; width: 16px; height: 16px; border: 0 solid #c0303e; pointer-events: none; }
  #ctl-ed .ce-f i:nth-child(1) { left: -4px; top: -4px; border-left-width: 5px; border-top-width: 5px; }
  #ctl-ed .ce-f i:nth-child(2) { right: -4px; top: -4px; border-right-width: 5px; border-top-width: 5px; }
  #ctl-ed .ce-f i:nth-child(3) { left: -4px; bottom: -4px; border-left-width: 5px; border-bottom-width: 5px; }
  #ctl-ed .ce-f i:nth-child(4) { right: -4px; bottom: -4px; border-right-width: 5px; border-bottom-width: 5px; }
  #ctl-ed .ce-f.drag i { border-color: #ffd84d; }
  #ctl-ed .ce-sz { position: absolute; right: -4px; top: -32px; display: flex; gap: 3px; }
  #ctl-ed .ce-sz button { width: 26px; height: 24px; border: 0; padding: 0; font: 900 15px/1 'Galmuri11', sans-serif; color: #fff6dc; background: #2b1a24; box-shadow: inset 2px 2px 0 #4d3c56, inset -2px -2px 0 #0b070e; cursor: pointer; }
  #ctl-ed .ce-lb { position: absolute; left: -4px; top: -26px; font-size: 11px; color: #fff6dc; background: #7a2a3a; padding: 1px 6px; white-space: nowrap; pointer-events: none; }
  body.ctl-editing .joy { opacity: 1 !important; }
  body.ctl-editing #hud .topbar, body.ctl-editing .locbox { opacity: .25; }`;
  document.head.appendChild(st);

  const T = {
    joy: { name: '조이스틱', move: () => document.getElementById('joyzone'), box: () => document.getElementById('joy') },
    abtns: { name: '행동 버튼', move: () => document.querySelector('.abtns'), box: () => document.querySelector('.abtns') },
    zoom: { name: '확대 · 축소', move: () => document.querySelector('.zoombox'), box: () => document.querySelector('.zoombox') }
  };
  function apply() {
    for (const k in T) {
      const el = T[k].move(); if (!el) continue; const c = cfg[k];
      el.style.translate = (c.x || c.y) ? `${c.x}px ${c.y}px` : '';
      if (k === 'joy') document.documentElement.style.setProperty('--joy-s', c.s);
      else el.style.scale = c.s !== 1 ? String(c.s) : '';
    }
  }
  // 화면 밖으로 나간 것 되돌리기
  function clampAll() {
    for (const k in T) {
      const b = T[k].box(); if (!b) continue; const r = b.getBoundingClientRect(); if (!r.width) continue;
      let dx = 0, dy = 0;
      if (r.left < 4) dx = 4 - r.left; if (r.right > innerWidth - 4) dx = innerWidth - 4 - r.right;
      if (r.top < 4) dy = 4 - r.top; if (r.bottom > innerHeight - 4) dy = innerHeight - 4 - r.bottom;
      if (dx || dy) { cfg[k].x += dx; cfg[k].y += dy; }
    }
    apply();
  }
  apply();
  addEventListener('resize', () => setTimeout(clampAll, 120));
  setTimeout(clampAll, 1500);

  // ---------------------------------------------------------------- 편집 화면
  const ed = document.createElement('div'); ed.id = 'ctl-ed';
  ed.innerHTML = `<div class="ce-top"><b>조작 버튼 위치 조정</b><br>원하는 위치로 끌어다 놓고, − / + 로 크기를 바꾸세요.</div>
    <div class="ce-bar"><button data-a="reset">초기화</button><button class="ok" data-a="done">완료</button></div>`;
  document.body.appendChild(ed);
  let backup = null;
  const frames = {};
  function frame(k) {
    const f = document.createElement('div'); f.className = 'ce-f'; f.dataset.k = k;
    f.innerHTML = `<i></i><i></i><i></i><i></i><span class="ce-lb">${T[k].name}</span><div class="ce-sz"><button data-s="-1" aria-label="작게">−</button><button data-s="1" aria-label="크게">+</button></div>`;
    ed.appendChild(f); frames[k] = f;
    let drag = null;
    f.addEventListener('pointerdown', e => {
      if (e.target.closest('.ce-sz')) return;
      e.preventDefault(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: cfg[k].x, oy: cfg[k].y };
      try { f.setPointerCapture(e.pointerId); } catch (er) {} f.classList.add('drag');
    });
    f.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      cfg[k].x = Math.round(drag.ox + e.clientX - drag.x); cfg[k].y = Math.round(drag.oy + e.clientY - drag.y);
      apply(); place();
    });
    const end = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; f.classList.remove('drag'); clampAll(); place(); try { AudioSys.sfx('blip'); } catch (er) {} };
    f.addEventListener('pointerup', end); f.addEventListener('pointercancel', end);
    f.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation();
      cfg[k].s = Math.round(Math.max(.6, Math.min(1.8, cfg[k].s + (+b.dataset.s) * .1)) * 10) / 10;
      apply(); clampAll(); place(); try { AudioSys.sfx('select'); } catch (er) {}
    }));
  }
  // 조이스틱 평소 자리: 조이스틱 영역 왼쪽 아래 (처음 불러올 때 영역 크기가 0이라 자리가 어긋나 있던 것도 바로잡음)
  function joyHome() {
    const z = document.getElementById('joyzone'), j = document.getElementById('joy'); if (!z || !j || j.classList.contains('on') && !ed.classList.contains('on') && false) return;
    const w = z.offsetWidth, h = z.offsetHeight; if (!w || !h) return;
    j.style.left = Math.min(110, w * .5) + 'px'; j.style.top = (h - 110) + 'px';
  }
  setTimeout(joyHome, 1200); addEventListener('resize', () => setTimeout(joyHome, 150));
  function place() {
    for (const k in frames) {
      const b = T[k].box(), f = frames[k]; if (!b) { f.style.display = 'none'; continue; }
      const r = b.getBoundingClientRect();
      Object.assign(f.style, { display: r.width ? '' : 'none', left: (r.left - 6) + 'px', top: (r.top - 6) + 'px', width: (r.width + 12) + 'px', height: (r.height + 12) + 'px' });
      // −/+ 와 이름표가 화면 밖으로 나가지 않게: 위가 모자라면 아래로, 오른쪽이 모자라면 왼쪽 정렬
      const below = r.top < 44, leftA = r.right > innerWidth - 70, sz = f.querySelector('.ce-sz'), lb = f.querySelector('.ce-lb');
      Object.assign(sz.style, below ? { top: 'calc(100% + 8px)' } : { top: '-32px' }, leftA ? { right: 'auto', left: '-4px' } : { left: 'auto', right: '-4px' });
      Object.assign(lb.style, (below || leftA) ? { top: 'auto', bottom: '-26px' } : { top: '-26px', bottom: 'auto' }, leftA ? { left: 'auto', right: '-4px' } : { right: 'auto', left: '-4px' });
      if (below && leftA) lb.style.bottom = '-56px';
    }
  }
  function open() {
    try { closePanel(); } catch (e) {}
    backup = JSON.parse(JSON.stringify(cfg));
    document.body.classList.add('ctl-editing');
    // 조이스틱은 평소 자리(왼쪽 아래)에 보이게
    joyHome();
    const j = document.getElementById('joy'); if (j) j.classList.add('on');
    if (!Object.keys(frames).length) Object.keys(T).forEach(frame);
    ed.classList.add('on'); requestAnimationFrame(place);
    try { AudioSys.sfx('open'); } catch (e) {}
  }
  function close(saveIt) {
    if (!saveIt && backup) { cfg = backup; apply(); }
    store(); ed.classList.remove('on'); document.body.classList.remove('ctl-editing');
    const j = document.getElementById('joy'); if (j) j.classList.remove('on');
    try { AudioSys.sfx(saveIt ? 'ok' : 'close'); } catch (e) {}
  }
  ed.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'reset') { cfg = JSON.parse(JSON.stringify(DEF)); apply(); place(); try { AudioSys.sfx('blip'); } catch (er) {} }
    if (b.dataset.a === 'done') close(true);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && ed.classList.contains('on')) { e.stopPropagation(); close(false); } }, true);
  window.openCtrlEditor = open;

  // 설정 창에 버튼 추가
  if (typeof openPanel === 'function') {
    const base = openPanel;
    openPanel = function (kind) {
      const r = base.apply(this, arguments);
      try {
        if (kind === 'settings') {
          const row = document.querySelector('#panel-body .row.btns');
          if (row && !row.querySelector('#set-ctl')) {
            const b = document.createElement('button'); b.id = 'set-ctl'; b.textContent = '🎮 조작 버튼 위치';
            b.onclick = () => setTimeout(open, 60); row.insertBefore(b, row.firstChild);
          }
        }
      } catch (e) {}
      return r;
    };
  }
})();
