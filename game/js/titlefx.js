/* =========================================================================
 * 벨레스타 연대기 — 시작 화면 (titlefx.js)
 *  ① 대기 화면: 뒤에 실제 마을이 천천히 흐르고, 가운데 큰 제목 · 아래 「아무 키나 누르세요…」
 *  ② 캐릭터 선택: 반투명 패널 (뒤 배경이 비친다)
 *     위: [✕ 처음으로]  캐릭터 선택 (n/4)  [게임 설치]
 *     정렬: 접속순 · 진행순 · 슬롯순
 *     가운데: 캐릭터 카드 (선택한 카드는 밝게 · 붉은 테두리)
 *     아래: [+ 새로 만들기]  [게임 시작]  [✕ 캐릭터 삭제]
 *  ③ 새로 만들기: 이름 · 모드(확통 / 일반)를 고르는 작은 창
 *  · 예전 시작 화면의 이름칸(#title-name) · 모드 선택(#mode-pick) · 설치 버튼(#get-game)은 그대로 옮겨 쓴다
 * ========================================================================= */
'use strict';
(function () {
  const $t = () => document.getElementById('title');
  const ICON = {
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    dl: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    trash: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/>'
  };
  const ic = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  let stage = 'press', NEW_SLOT = null;

  function build() {
    const T = $t(); if (!T || T.querySelector('.tt-press')) return;
    T.insertAdjacentHTML('beforeend', `
      <div class="tt-press">
        <div class="tt-logo"><span class="tt-k">벨레스타 연대기</span><span class="tt-s">흔 들 리 는 &nbsp;분 포</span></div>
        <div class="tt-any">아무 키나 누르세요…</div>
        <a class="tt-hub" href="../index.html">확통허브로 돌아가기</a>
      </div>
      <div class="tt-sel" aria-label="캐릭터 선택">
        <header class="tt-top">
          <button type="button" class="tt-x" data-a="back"><i>${ic('x')}</i><span>처음으로</span></button>
          <b class="tt-title">캐릭터 선택 <small class="tt-n"></small></b>
          <button type="button" class="tt-side" data-a="install">${ic('dl')}<span>게임 설치</span></button>
        </header>
        <nav class="tt-sort"></nav>
        <div class="tt-cards"></div>
        <footer class="tt-bot">
          <span></span>
          <button type="button" class="tt-go" data-a="go">게임 시작</button>
          <button type="button" class="tt-side dim" data-a="del">${ic('x')}<span>캐릭터 삭제</span></button>
        </footer>
      </div>
      <div class="tt-new" aria-hidden="true">
        <div class="tt-new-box" role="dialog" aria-label="새 캐릭터">
          <header><b>새 캐릭터</b><button type="button" class="tt-close" data-a="ncancel" aria-label="닫기">${ic('x')}</button></header>
          <div class="tt-new-body"></div>
          <footer><button type="button" class="tt-side" data-a="ncancel">취소</button><button type="button" class="tt-go" data-a="nstart">모험 시작</button></footer>
        </div>
      </div>`);
    // 예전 이름칸 · 모드 선택을 새 캐릭터 창으로 옮긴다
    const body = T.querySelector('.tt-new-body');
    const lab = T.querySelector('label[for="title-name"]'), name = document.getElementById('title-name'), mp = document.getElementById('mode-pick');
    if (lab) { lab.innerHTML = '이름'; body.appendChild(lab); }
    if (name) { name.placeholder = '비워 두면 「모험가」'; body.appendChild(name); name.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') startNew(); if (e.key === 'Escape') closeNew(); }); }
    if (mp) body.appendChild(mp);
    T.addEventListener('click', onClick);
    setStage('press');
  }
  function setStage(s) { stage = s; const T = $t(); if (!T) return; T.dataset.stage = s; if (s === 'select') renderSlots(); }

  // ---- 캐릭터 카드 ----
  function slotsOf() { return Array.from({ length: SLOT_N }, (_, i) => ({ i, s: loadSlot(i) })); }
  window.renderSlots = renderSlots = function () {
    const T = $t(); const box = T && T.querySelector('.tt-cards'); if (!box) return;
    const all = slotsOf();
    if (SEL_SLOT == null || SEL_SLOT >= SLOT_N) SEL_SLOT = all.find(x => x.i === CUR_SLOT && x.s) ? CUR_SLOT : (all.find(x => x.s) || all[0]).i;
    const prog = s => slotSummary(s).pct * 1000 + (s.time || 0) / 1e4;
    const list = all.slice().sort((a, b) => {
      if (!a.s !== !b.s) return a.s ? -1 : 1;
      if (!a.s) return a.i - b.i;
      if (SLOT_SORT === 'recent') return (b.s.savedAt || 0) - (a.s.savedAt || 0);
      if (SLOT_SORT === 'prog') return prog(b.s) - prog(a.s);
      return a.i - b.i;
    });
    T.querySelector('.tt-n').textContent = `(${all.filter(x => x.s).length}/${SLOT_N})`;
    T.querySelector('.tt-sort').innerHTML = [['recent', '접속순'], ['prog', '진행순'], ['slot', '슬롯순']].map(([k, t]) => `<button type="button" data-sort="${k}" class="${SLOT_SORT === k ? 'on' : ''}">${t}</button>`).join('');
    box.innerHTML = list.map(({ i, s }) => {
      const sel = SEL_SLOT === i ? ' sel' : '';
      if (!s) return `<button type="button" class="tc empty${sel}" data-sel="${i}"><span class="tc-spr"><i>${ic('plus')}</i></span><b class="tc-name">빈 슬롯</b><span class="tc-sub">슬롯 ${i + 1}</span></button>`;
      const m = slotSummary(s), face = slotFaceURL(s), gc = typeof gameClock === 'function' ? gameClock(s.time || 0) : null;
      return `<button type="button" class="tc${sel}" data-sel="${i}"><span class="tc-spr">${face ? `<img alt="" src="${face}">` : ''}</span><b class="tc-name">${esc(s.name || '모험가')}</b><span class="tc-sub">${gc ? gc.ord + '일째' : ''}</span><span class="tc-sub">${esc(m.place)}</span><span class="tc-ago">${s.savedAt ? agoText(s.savedAt) + ' 접속' : ''}</span></button>`;
    }).join('') + `<button type="button" class="tt-plus" data-a="new" aria-label="새 캐릭터 만들기" title="새 캐릭터 만들기">${ic('plus')}</button>`;
    const has = !!loadSlot(SEL_SLOT);
    T.querySelector('[data-a="go"]').textContent = has ? '게임 시작' : '새로 시작';
    T.querySelector('[data-a="del"]').disabled = !has;
    const cur = box.querySelector('.tc.sel'); if (cur) try { cur.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
  };

  // ---- 동작 ----
  function go() { AudioSys.resume(); const i = SEL_SLOT; if (!loadSlot(i)) return openNew(i); useSlot(i); startGame(loadSlot(i), false); }
  function openNew(i) {
    if (i == null) { const empty = slotsOf().find(x => !x.s); i = empty ? empty.i : SEL_SLOT; }
    NEW_SLOT = i; const n = $t().querySelector('.tt-new'); n.classList.add('on'); n.setAttribute('aria-hidden', 'false');
    const nm = document.getElementById('title-name'); if (nm) setTimeout(() => { try { nm.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function closeNew() { const n = $t().querySelector('.tt-new'); n.classList.remove('on'); n.setAttribute('aria-hidden', 'true'); }
  async function startNew() {
    AudioSys.resume(); const i = NEW_SLOT == null ? SEL_SLOT : NEW_SLOT;
    if (loadSlot(i) && !(await uiConfirm({ icon: 'new', title: `슬롯 ${i + 1}에 새 모험`, msg: '지금 슬롯에 있는 진행도는 사라지고\n새 모험이 시작돼요.', ok: '새 모험 시작', danger: true }))) return;
    closeNew(); useSlot(i); startGame(newState(document.getElementById('title-name').value), true);
  }
  async function del() {
    const i = SEL_SLOT; if (!loadSlot(i)) return;
    if (!(await uiConfirm({ icon: 'trash', title: `${loadSlot(i).name || '모험가'} 삭제`, msg: '이 캐릭터의 진행도를 모두 지울까요?\n되돌릴 수 없어요.', ok: '삭제', danger: true }))) return;
    try { localStorage.removeItem(slotKey(i)); } catch (e) {}
    renderSlots(); toast(`슬롯 ${i + 1}을 비웠다`);
  }
  function onClick(e) {
    const b = e.target.closest('[data-a],[data-sel],[data-sort]'); if (!b) return;
    if (b.dataset.sel != null) { const i = +b.dataset.sel; if (SEL_SLOT === i) { if (e.detail >= 2 || !loadSlot(i)) go(); return; } SEL_SLOT = i; try { AudioSys.sfx('blip'); } catch (er) {} renderSlots(); return; }
    if (b.dataset.sort) { SLOT_SORT = b.dataset.sort; try { AudioSys.sfx('tap'); } catch (er) {} renderSlots(); return; }
    const a = b.dataset.a; try { AudioSys.sfx('tap'); } catch (er) {}
    if (a === 'back') setStage('press');
    else if (a === 'install') { const g = document.getElementById('get-game'); if (g) g.click(); }
    else if (a === 'go') go();
    else if (a === 'new') openNew(null);
    else if (a === 'del') del();
    else if (a === 'ncancel') closeNew();
    else if (a === 'nstart') startNew();
  }
  // 대기 화면: 아무 키 · 아무 곳이나 누르면 캐릭터 선택으로
  function anyKey(e) {
    const T = $t(); if (!T || !T.classList.contains('open')) return;
    if (stage === 'press') {
      if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab', 'F5', 'F12'].includes(e.key)) return;
      if (e.target && e.target.closest && e.target.closest('.tt-hub')) return;
      e.preventDefault(); try { AudioSys.resume(); AudioSys.sfx('select'); } catch (er) {} setStage('select'); return;
    }
    if (e.type !== 'keydown' || $t().querySelector('.tt-new.on') || document.querySelector('.ui-confirm, .uic')) return;
    const ids = [...T.querySelectorAll('.tc')].map(x => +x.dataset.sel), k = ids.indexOf(SEL_SLOT);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { SEL_SLOT = ids[(k + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length]; renderSlots(); e.preventDefault(); }
    else if (e.key === 'Enter') { go(); e.preventDefault(); }
    else if (e.key === 'Escape') setStage('press');
  }
  addEventListener('keydown', anyKey, true);
  addEventListener('pointerdown', e => { if (stage === 'press') anyKey(e); }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();

  const st = document.createElement('style');
  st.textContent = `
  #title.open { display: block !important; padding: 0 !important; gap: 0 !important; background: radial-gradient(ellipse at 50% 42%, rgba(255,214,160,.06), rgba(36,16,8,.5) 78%), linear-gradient(180deg, rgba(70,32,12,.18), rgba(24,10,4,.42)) !important; font-family: 'Pretendard Variable', 'Pretendard', system-ui, sans-serif; color: #f3ece4; }
  #title > .logo, #title > .tcard { display: none !important; }
  #title .tt-press, #title .tt-sel { position: absolute; inset: 0; display: none; }
  #title[data-stage="press"] .tt-press, #title[data-stage="select"] .tt-sel { display: flex; }
  /* ① 대기 화면 */
  .tt-press { flex-direction: column; align-items: center; justify-content: center; text-align: center; animation: ttIn 1.2s ease-out both; }
  @keyframes ttIn { from { opacity: 0; } }
  .tt-logo { display: flex; flex-direction: column; align-items: center; gap: clamp(10px, 2vh, 18px); transform: translateY(-4vh); }
  .tt-k { font-family: 'Gowun Batang', 'Nanum Myeongjo', 'Noto Serif KR', 'Batang', '바탕', serif; font-weight: 700; font-size: clamp(38px, min(10vw, 15vh), 104px); line-height: 1; letter-spacing: .04em; color: #fbf4ea; text-shadow: 0 2px 0 rgba(40,16,6,.35), 0 0 40px rgba(20,8,2,.45); white-space: nowrap; }
  .tt-s { font-family: 'Gowun Batang', 'Nanum Myeongjo', 'Noto Serif KR', 'Batang', serif; font-size: clamp(12px, min(2vw, 3vh), 20px); letter-spacing: .5em; color: #f0e2cf; opacity: .9; white-space: nowrap; padding-left: .5em; }
  .tt-any { position: absolute; left: 0; right: 0; bottom: clamp(36px, 15vh, 120px); font-family: 'Gowun Batang', 'Nanum Myeongjo', 'Batang', serif; font-size: clamp(13px, min(2vw, 3.2vh), 18px); letter-spacing: .12em; color: #fbf4ea; text-shadow: 0 1px 6px rgba(0,0,0,.6); animation: ttBlink 2.4s ease-in-out infinite; white-space: nowrap; }
  @keyframes ttBlink { 50% { opacity: .35; } }
  .tt-hub { position: absolute; left: max(16px, env(safe-area-inset-left)); bottom: max(12px, env(safe-area-inset-bottom)); font-size: 12px; color: rgba(243,236,228,.55); text-decoration: none; }
  .tt-hub:hover { color: #fff; }
  /* ② 캐릭터 선택 */
  .tt-sel { flex-direction: column; background: rgba(0,0,0,.64); animation: ttIn .35s ease-out both; padding: max(clamp(8px, 2.4vh, 22px), env(safe-area-inset-top)) max(clamp(18px, 3.4vw, 48px), env(safe-area-inset-right)) max(clamp(14px, 4.4vh, 40px), env(safe-area-inset-bottom)) max(clamp(18px, 3.4vw, 48px), env(safe-area-inset-left)); }
  .tt-top { flex: none; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: clamp(44px, 9vh, 60px); }
  .tt-title { font-size: clamp(14px, min(2.2vw, 3.6vh), 17px); font-weight: 700; white-space: nowrap; letter-spacing: .02em; }
  .tt-title small { font-weight: 500; opacity: .6; margin-left: 2px; }
  .tt-x { justify-self: start; display: inline-flex; align-items: center; gap: 8px; border: 0; background: none; color: #d8d2cc; font: 600 13px inherit; cursor: pointer; padding: 0; white-space: nowrap; }
  .tt-x i { width: 30px; height: 30px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: radial-gradient(circle at 35% 30%, #a8433a, #6b1f1c); color: #f6d98a; box-shadow: inset 0 0 0 1.5px #c99a45, 0 2px 0 #2a0c0a; }
  .tt-x i svg { width: 15px; height: 15px; }
  .tt-side { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; color: #d8d2cc; font: 600 13px inherit; cursor: pointer; padding: 8px 4px; white-space: nowrap; }
  .tt-side svg { width: 16px; height: 16px; } .tt-side:hover, .tt-x:hover { color: #fff; } .tt-side.dim { color: #8a8590; } .tt-side:disabled { opacity: .35; cursor: default; }
  .tt-top .tt-side { justify-self: end; }
  .tt-sort { flex: none; display: flex; justify-content: center; margin: clamp(8px, 2vh, 16px) 0 0; }
  .tt-sort button { border: 0; padding: 6px 14px; font: 600 12.5px inherit; color: #c9bba2; background: rgba(40,26,14,.55); box-shadow: inset 0 0 0 1px rgba(201,154,69,.28); cursor: pointer; white-space: nowrap; }
  .tt-sort button:first-child { border-radius: 4px 0 0 4px; } .tt-sort button:last-child { border-radius: 0 4px 4px 0; }
  .tt-sort button.on { background: linear-gradient(#e7c26a, #b8863a); color: #3a2208; box-shadow: inset 0 1px 0 #fbe7a8, inset 0 -1px 0 #7a5420; }
  .tt-cards { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: safe center; gap: clamp(10px, 2vw, 18px); overflow-x: auto; overflow-y: hidden; padding: 10px 4px; scroll-snap-type: x proximity; scrollbar-width: none; }
  .tt-cards::-webkit-scrollbar { display: none; }
  .tc { position: relative; flex: none; scroll-snap-align: center; height: min(100%, clamp(150px, 44vh, 270px)); aspect-ratio: 3 / 4; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 3px; padding: 0 8px 12px; border: 0; outline: none; border-radius: 0; background: none; color: #d9d0c4; cursor: pointer; font-family: inherit; transition: background .15s, transform .15s; min-width: 0; }
  .tc:hover { background: none; color: #fff; } .tc:not(.sel) .tc-spr img { filter: brightness(.62) saturate(.7) drop-shadow(0 3px 0 rgba(0,0,0,.3)); }
  .tc-spr { position: relative; } .tc-spr::after { content: ''; position: absolute; left: 50%; bottom: 14%; width: 56%; height: 10px; transform: translateX(-50%); border-radius: 50%; background: rgba(0,0,0,.45); z-index: -1; }
  .tc.sel .tc-spr::before { content: ''; position: absolute; left: 50%; bottom: 8%; width: 86%; height: 42%; transform: translateX(-50%); border-radius: 50%; background: radial-gradient(ellipse at center, rgba(246,200,100,.42), rgba(246,200,100,0) 70%); }
  .tc.sel::after { content: '▼'; position: absolute; top: 6%; left: 50%; transform: translateX(-50%); font-size: 12px; color: #f2c766; text-shadow: 0 0 8px rgba(242,199,102,.7); animation: ttBob 1.2s ease-in-out infinite; }
  @keyframes ttBob { 50% { transform: translate(-50%, 4px); } }
  .tc.sel { background: none; color: #fff3d6; } .tc.sel .tc-name { color: #f6d27a; text-shadow: 0 0 10px rgba(246,210,122,.35); }
  .tc-spr { flex: 1; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }
  .tc-spr img { position: relative; z-index: 1; height: min(72%, 96px); image-rendering: pixelated; filter: drop-shadow(0 3px 0 rgba(0,0,0,.18)); }
  .tc.empty .tc-spr i { width: 40px; height: 40px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50% !important; background: none !important; border: 0 !important; box-shadow: none !important; color: #c9a25a; opacity: .7; } .tc.empty .tc-spr svg { width: 22px; height: 22px; }
  .tc.empty.sel .tc-spr i { color: #f6d27a; opacity: 1; filter: drop-shadow(0 0 6px rgba(242,199,102,.6)); } .tc.empty .tc-spr::after { display: none; }
  .tc-name { max-width: 100%; font-size: clamp(13px, min(2vw, 3.2vh), 15px); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tc-sub, .tc-ago { max-width: 100%; font-size: 11px; opacity: .62; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tc.empty .tc-name { opacity: .55; font-weight: 600; }
  .tt-plus { flex: none; align-self: center; margin: 0 clamp(6px, 1.4vw, 18px) 0 clamp(4px, 1vw, 10px); padding: 0 !important; min-width: 0 !important; min-height: 0 !important; border-radius: 50% !important; width: clamp(44px, 9vh, 56px); height: clamp(44px, 9vh, 56px); border: 0; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #3a2006; background: radial-gradient(circle at 38% 30%, #fbe39a, #d9a548 55%, #9c6a26); box-shadow: inset 0 0 0 1.5px #7a5420, 0 0 0 2px #2a1806, 0 3px 0 2px #120a02, 0 0 18px rgba(240,190,90,.3); z-index: 2; transition: filter .15s; }
  html body #title .tt-sel .tt-plus, html body #title .tt-x i { border-radius: 50% !important; }
  .tt-plus svg { width: 46%; height: 46%; stroke-width: 3; } .tt-plus:hover { filter: brightness(1.1); } .tt-plus:active { transform: translateY(2px); } .tt-plus svg { display: block; min-width: 18px; min-height: 18px; }
  .tt-bot { flex: none; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; }
  .tt-bot .tt-side:last-child { justify-self: end; }
  .tt-go { border: 0; border-radius: 4px; background: linear-gradient(#f0cf78, #c89440 55%, #a8742c); color: #3a2006; text-shadow: 0 1px 0 rgba(255,236,180,.55); font: 700 clamp(14px, min(2.2vw, 3.6vh), 16px) inherit; padding: clamp(10px, 2.2vh, 14px) clamp(36px, 8vw, 72px); cursor: pointer; white-space: nowrap; box-shadow: inset 0 1px 0 #fff0bd, inset 0 0 0 1px #8a5c1e, 0 0 0 2px #3a2208, 0 3px 0 2px #1c1004, 0 0 22px rgba(240,190,90,.25); letter-spacing: .06em; }
  .tt-go:hover { filter: brightness(1.08); } .tt-go:active { transform: translateY(2px); }
  /* ③ 새 캐릭터 */
  .tt-new { position: absolute; inset: 0; z-index: 3; display: none; align-items: center; justify-content: center; background: rgba(8,6,10,.55); padding: 12px; }
  .tt-new.on { display: flex; }
  .tt-new-box { width: min(620px, 100%); max-height: 100%; overflow: auto; background: linear-gradient(#f6ead0, #ead7b0); color: #3a2614; border-radius: 4px; box-shadow: 0 0 0 2px #7a5222, 0 0 0 4px #2a1a0a, 0 20px 50px rgba(0,0,0,.55); display: flex; flex-direction: column; }
  .tt-new-box header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 6px; } .tt-new-box header b { font-size: 16px; }
  .tt-close { border: 0; background: none; color: #7a7480; cursor: pointer; padding: 4px; } .tt-close svg { width: 18px; height: 18px; }
  .tt-new-body { padding: 4px 16px 4px; display: flex; flex-direction: column; gap: 6px; }
  .tt-new-body label { font-size: 12.5px; font-weight: 700; color: #5a3c1c; }
  .tt-new-body #title-name { width: 100%; box-sizing: border-box; height: 42px; border: 1px solid #b8955c !important; box-shadow: none !important; outline: none !important; border-radius: 3px; background: #fffaf0; padding: 0 12px; font: 600 15px inherit; color: #3a2614; outline: none; }
  .tt-new-body #title-name:focus { border-color: #a8742c !important; box-shadow: 0 0 0 2px rgba(200,148,64,.35) !important; }
  .tt-new-body #mode-pick { margin: 8px 0 2px; } .tt-new-body #mode-pick button { background: rgba(255,250,240,.7); border: 1px solid #c8a872; border-radius: 3px; box-shadow: none; }
  .tt-new-body #mode-pick button.on { background: #fff3c8; border-color: #a8742c; box-shadow: inset 0 0 0 1px #a8742c; }
  .tt-new-box footer { display: flex; justify-content: flex-end; align-items: center; gap: 10px; padding: 12px 16px 16px; } .tt-new-box footer .tt-side { color: #6a4a28; } .tt-new-box .tt-go { padding: 10px 28px; }
  /* 작은 화면 */
  @media (max-width: 520px) {
    .tt-x span, .tt-top .tt-side span { display: none; }
    .tt-bot .tt-side span { font-size: 12px; }
    .tt-go { padding: 12px 26px; }
    .tc { height: min(100%, 230px); }
  }
  @media (max-height: 420px) {
    .tt-sort { margin-top: 6px; } .tt-sort button { padding: 4px 12px; font-size: 11.5px; }
    .tt-cards { padding: 6px 4px; } .tc { padding-bottom: 8px; } .tc-ago { display: none; }
    .tt-go { padding: 8px 40px; }
    .tt-new-box header { padding: 10px 14px 4px; } .tt-new-box footer { padding: 8px 14px 12px; }
  }
  .tt-new-body #mode-pick button span { white-space: nowrap; font-size: 10.5px; }

  /* 픽셀 버튼 (도트 한 칸 = 4px, 작은 화면 3px) */
  html body #title .tt-sel .tt-plus { width: 56px; height: 60px; border-radius: 0 !important; background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 15' shape-rendering='crispEdges'%3E%3Crect x='4' y='0' width='6' height='1' fill='%232a1806'/%3E%3Crect x='2' y='1' width='2' height='1' fill='%232a1806'/%3E%3Crect x='4' y='1' width='6' height='1' fill='%23fff0b0'/%3E%3Crect x='10' y='1' width='2' height='1' fill='%232a1806'/%3E%3Crect x='1' y='2' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='2' width='2' height='1' fill='%23fff0b0'/%3E%3Crect x='4' y='2' width='8' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='2' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='3' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='3' width='1' height='1' fill='%23fff0b0'/%3E%3Crect x='3' y='3' width='8' height='1' fill='%23e8b84a'/%3E%3Crect x='11' y='3' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='12' y='3' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='4' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='4' width='1' height='1' fill='%23fff0b0'/%3E%3Crect x='2' y='4' width='4' height='1' fill='%23e8b84a'/%3E%3Crect x='6' y='4' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='4' width='4' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='4' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='13' y='4' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='5' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='5' width='1' height='1' fill='%23fff0b0'/%3E%3Crect x='2' y='5' width='4' height='1' fill='%23e8b84a'/%3E%3Crect x='6' y='5' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='5' width='4' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='5' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='13' y='5' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='6' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='6' width='1' height='1' fill='%23fff0b0'/%3E%3Crect x='2' y='6' width='2' height='1' fill='%23e8b84a'/%3E%3Crect x='4' y='6' width='6' height='1' fill='%233a2208'/%3E%3Crect x='10' y='6' width='2' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='6' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='13' y='6' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='7' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='7' width='1' height='1' fill='%23fff0b0'/%3E%3Crect x='2' y='7' width='2' height='1' fill='%23e8b84a'/%3E%3Crect x='4' y='7' width='6' height='1' fill='%233a2208'/%3E%3Crect x='10' y='7' width='2' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='7' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='13' y='7' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='8' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='8' width='1' height='1' fill='%23fff0b0'/%3E%3Crect x='2' y='8' width='4' height='1' fill='%23e8b84a'/%3E%3Crect x='6' y='8' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='8' width='4' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='8' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='13' y='8' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='9' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='9' width='1' height='1' fill='%23fff0b0'/%3E%3Crect x='2' y='9' width='4' height='1' fill='%23e8b84a'/%3E%3Crect x='6' y='9' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='9' width='4' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='9' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='13' y='9' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='10' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='10' width='9' height='1' fill='%23e8b84a'/%3E%3Crect x='11' y='10' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='12' y='10' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='11' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='11' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='3' y='11' width='9' height='1' fill='%23b07a28'/%3E%3Crect x='12' y='11' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='12' width='2' height='1' fill='%232a1806'/%3E%3Crect x='4' y='12' width='6' height='1' fill='%23b07a28'/%3E%3Crect x='10' y='12' width='2' height='1' fill='%232a1806'/%3E%3Crect x='3' y='13' width='1' height='1' fill='rgba%280,0,0,.35%29'/%3E%3Crect x='4' y='13' width='6' height='1' fill='%232a1806'/%3E%3Crect x='10' y='13' width='1' height='1' fill='rgba%280,0,0,.35%29'/%3E%3Crect x='4' y='14' width='6' height='1' fill='rgba%280,0,0,.35%29'/%3E%3C/svg%3E") 0 0 / 100% 100% no-repeat !important; box-shadow: none !important; filter: none !important; image-rendering: pixelated; transition: none; }
  html body #title .tt-sel .tt-plus svg { display: none; }
  html body #title .tt-sel .tt-plus:hover, html body #title .tt-sel .tt-plus:focus-visible { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 15' shape-rendering='crispEdges'%3E%3Crect x='4' y='0' width='6' height='1' fill='%232a1806'/%3E%3Crect x='2' y='1' width='2' height='1' fill='%232a1806'/%3E%3Crect x='4' y='1' width='6' height='1' fill='%23fffad0'/%3E%3Crect x='10' y='1' width='2' height='1' fill='%232a1806'/%3E%3Crect x='1' y='2' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='2' width='2' height='1' fill='%23fffad0'/%3E%3Crect x='4' y='2' width='8' height='1' fill='%23f6cc5c'/%3E%3Crect x='12' y='2' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='3' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='3' width='1' height='1' fill='%23fffad0'/%3E%3Crect x='3' y='3' width='8' height='1' fill='%23f6cc5c'/%3E%3Crect x='11' y='3' width='1' height='1' fill='%23c68c32'/%3E%3Crect x='12' y='3' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='4' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='4' width='1' height='1' fill='%23fffad0'/%3E%3Crect x='2' y='4' width='4' height='1' fill='%23f6cc5c'/%3E%3Crect x='6' y='4' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='4' width='4' height='1' fill='%23f6cc5c'/%3E%3Crect x='12' y='4' width='1' height='1' fill='%23c68c32'/%3E%3Crect x='13' y='4' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='5' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='5' width='1' height='1' fill='%23fffad0'/%3E%3Crect x='2' y='5' width='4' height='1' fill='%23f6cc5c'/%3E%3Crect x='6' y='5' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='5' width='4' height='1' fill='%23f6cc5c'/%3E%3Crect x='12' y='5' width='1' height='1' fill='%23c68c32'/%3E%3Crect x='13' y='5' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='6' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='6' width='1' height='1' fill='%23fffad0'/%3E%3Crect x='2' y='6' width='2' height='1' fill='%23f6cc5c'/%3E%3Crect x='4' y='6' width='6' height='1' fill='%233a2208'/%3E%3Crect x='10' y='6' width='2' height='1' fill='%23f6cc5c'/%3E%3Crect x='12' y='6' width='1' height='1' fill='%23c68c32'/%3E%3Crect x='13' y='6' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='7' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='7' width='1' height='1' fill='%23fffad0'/%3E%3Crect x='2' y='7' width='2' height='1' fill='%23f6cc5c'/%3E%3Crect x='4' y='7' width='6' height='1' fill='%233a2208'/%3E%3Crect x='10' y='7' width='2' height='1' fill='%23f6cc5c'/%3E%3Crect x='12' y='7' width='1' height='1' fill='%23c68c32'/%3E%3Crect x='13' y='7' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='8' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='8' width='1' height='1' fill='%23fffad0'/%3E%3Crect x='2' y='8' width='4' height='1' fill='%23f6cc5c'/%3E%3Crect x='6' y='8' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='8' width='4' height='1' fill='%23f6cc5c'/%3E%3Crect x='12' y='8' width='1' height='1' fill='%23c68c32'/%3E%3Crect x='13' y='8' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='9' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='9' width='1' height='1' fill='%23fffad0'/%3E%3Crect x='2' y='9' width='4' height='1' fill='%23f6cc5c'/%3E%3Crect x='6' y='9' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='9' width='4' height='1' fill='%23f6cc5c'/%3E%3Crect x='12' y='9' width='1' height='1' fill='%23c68c32'/%3E%3Crect x='13' y='9' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='10' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='10' width='9' height='1' fill='%23f6cc5c'/%3E%3Crect x='11' y='10' width='1' height='1' fill='%23c68c32'/%3E%3Crect x='12' y='10' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='11' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='11' width='1' height='1' fill='%23f6cc5c'/%3E%3Crect x='3' y='11' width='9' height='1' fill='%23c68c32'/%3E%3Crect x='12' y='11' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='12' width='2' height='1' fill='%232a1806'/%3E%3Crect x='4' y='12' width='6' height='1' fill='%23c68c32'/%3E%3Crect x='10' y='12' width='2' height='1' fill='%232a1806'/%3E%3Crect x='3' y='13' width='1' height='1' fill='rgba%280,0,0,.35%29'/%3E%3Crect x='4' y='13' width='6' height='1' fill='%232a1806'/%3E%3Crect x='10' y='13' width='1' height='1' fill='rgba%280,0,0,.35%29'/%3E%3Crect x='4' y='14' width='6' height='1' fill='rgba%280,0,0,.35%29'/%3E%3C/svg%3E") !important; }
  html body #title .tt-sel .tt-plus:active { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 15' shape-rendering='crispEdges'%3E%3Crect x='4' y='0' width='6' height='1' fill='%232a1806'/%3E%3Crect x='2' y='1' width='2' height='1' fill='%232a1806'/%3E%3Crect x='4' y='1' width='6' height='1' fill='%23b07a28'/%3E%3Crect x='10' y='1' width='2' height='1' fill='%232a1806'/%3E%3Crect x='1' y='2' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='2' width='2' height='1' fill='%23b07a28'/%3E%3Crect x='4' y='2' width='8' height='1' fill='%23d9a63c'/%3E%3Crect x='12' y='2' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='3' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='3' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='3' y='3' width='8' height='1' fill='%23d9a63c'/%3E%3Crect x='11' y='3' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='3' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='4' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='4' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='2' y='4' width='4' height='1' fill='%23d9a63c'/%3E%3Crect x='6' y='4' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='4' width='4' height='1' fill='%23d9a63c'/%3E%3Crect x='12' y='4' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='13' y='4' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='5' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='5' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='2' y='5' width='4' height='1' fill='%23d9a63c'/%3E%3Crect x='6' y='5' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='5' width='4' height='1' fill='%23d9a63c'/%3E%3Crect x='12' y='5' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='13' y='5' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='6' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='6' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='2' y='6' width='2' height='1' fill='%23d9a63c'/%3E%3Crect x='4' y='6' width='6' height='1' fill='%233a2208'/%3E%3Crect x='10' y='6' width='2' height='1' fill='%23d9a63c'/%3E%3Crect x='12' y='6' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='13' y='6' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='7' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='7' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='2' y='7' width='2' height='1' fill='%23d9a63c'/%3E%3Crect x='4' y='7' width='6' height='1' fill='%233a2208'/%3E%3Crect x='10' y='7' width='2' height='1' fill='%23d9a63c'/%3E%3Crect x='12' y='7' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='13' y='7' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='8' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='8' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='2' y='8' width='4' height='1' fill='%23d9a63c'/%3E%3Crect x='6' y='8' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='8' width='4' height='1' fill='%23d9a63c'/%3E%3Crect x='12' y='8' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='13' y='8' width='1' height='1' fill='%232a1806'/%3E%3Crect x='0' y='9' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='9' width='1' height='1' fill='%23b07a28'/%3E%3Crect x='2' y='9' width='4' height='1' fill='%23d9a63c'/%3E%3Crect x='6' y='9' width='2' height='1' fill='%233a2208'/%3E%3Crect x='8' y='9' width='4' height='1' fill='%23d9a63c'/%3E%3Crect x='12' y='9' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='13' y='9' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='10' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='10' width='9' height='1' fill='%23d9a63c'/%3E%3Crect x='11' y='10' width='1' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='10' width='1' height='1' fill='%232a1806'/%3E%3Crect x='1' y='11' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='11' width='1' height='1' fill='%23d9a63c'/%3E%3Crect x='3' y='11' width='9' height='1' fill='%23e8b84a'/%3E%3Crect x='12' y='11' width='1' height='1' fill='%232a1806'/%3E%3Crect x='2' y='12' width='2' height='1' fill='%232a1806'/%3E%3Crect x='4' y='12' width='6' height='1' fill='%23e8b84a'/%3E%3Crect x='10' y='12' width='2' height='1' fill='%232a1806'/%3E%3Crect x='3' y='13' width='1' height='1' fill='rgba%280,0,0,0%29'/%3E%3Crect x='4' y='13' width='6' height='1' fill='%232a1806'/%3E%3Crect x='10' y='13' width='1' height='1' fill='rgba%280,0,0,0%29'/%3E%3Crect x='4' y='14' width='6' height='1' fill='rgba%280,0,0,0%29'/%3E%3C/svg%3E") !important; transform: translateY(4px); }
  html body #title .tt-go { border: 0 !important; border-radius: 0 !important; background: #e8b84a !important; filter: none !important; margin: 4px 4px 8px;
    box-shadow: 0 -4px 0 0 #2a1806, 0 4px 0 0 #2a1806, -4px 0 0 0 #2a1806, 4px 0 0 0 #2a1806, inset 0 4px 0 0 #fff0b0, inset 4px 0 0 0 #f6d27a, inset 0 -4px 0 0 #a86f22, inset -4px 0 0 0 #c89440, 0 8px 0 0 rgba(0,0,0,.45) !important;
    padding: 10px clamp(32px, 6vw, 64px) 10px !important; font-family: 'Galmuri11', inherit; font-weight: 700; font-size: 16px; letter-spacing: .04em; color: #3a2208; text-shadow: 0 2px 0 #fff0b0; transition: none; }
  html body #title .tt-go:hover, html body #title .tt-go:focus-visible { background: #f6cc5c !important; }
  html body #title .tt-go:active { transform: translateY(4px); box-shadow: 0 -4px 0 0 #2a1806, 0 4px 0 0 #2a1806, -4px 0 0 0 #2a1806, 4px 0 0 0 #2a1806, inset 0 4px 0 0 #a86f22, inset 0 -4px 0 0 #f6d27a !important; text-shadow: none; }
  @media (max-height: 420px), (max-width: 520px) {
    html body #title .tt-sel .tt-plus { width: 42px; height: 45px; } html body #title .tt-sel .tt-plus:active { transform: translateY(3px); }
    html body #title .tt-go { padding: 6px clamp(24px, 5vw, 44px) !important; font-size: 14px; }
  }
  @media (prefers-reduced-motion: reduce) { .tt-any { animation: none; } }`;
  document.head.appendChild(st);
})();
