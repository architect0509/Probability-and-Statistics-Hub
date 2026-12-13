/* =========================================================================
 * 벨레스타 연대기 — 비상 탈출 (escape.js)
 *  · 벨폰(태블릿) 「🆘 비상 탈출」 앱: 길이 막히거나 창 · 연출이 멈춰 움직일 수 없을 때
 *    열려 있던 창과 연출을 모두 정리하고 안전한 곳으로 순간이동한다.
 *      - 🏠 광장 분수 앞으로   - 🚪 지금 있는 곳의 입구로   - 🛏 내 집으로 (집이 있으면)
 *  · 퍼즐 상자 위치 · 진행도 · 소지품은 그대로. 레이드 · 전투는 「포기」로 끝난다.
 * ========================================================================= */
'use strict';
(function () {
  function unstick() {
    try { clearHeld(); } catch (e) {}
    try { if (typeof cutOpen !== 'undefined' && cutOpen && typeof cutEnd === 'function') cutEnd(); } catch (e) {}
    try { if (typeof dlgOpen !== 'undefined' && dlgOpen) closeDlg(); } catch (e) {}
    try { if (typeof panelOpen !== 'undefined' && panelOpen) closePanel(); } catch (e) {}
    try { EVT = null; } catch (e) {}
    try { transitioning = false; } catch (e) {}
    (window.BATTLE_ABORT && BATTLE_ABORT()), ['#combat', '#pkb', '.bfx', '.dcard', '#bquiz', '.sleep-fade'].forEach(q => document.querySelectorAll(q).forEach(el => { try { if (q === '#combat') el.classList.remove('on'); else el.remove(); } catch (e) {} }));
    ['_raidOn', '_biasFx', '_dayCard', '_elseOn', '_tutOpen', '_evtLock', '_phoneOn'].forEach(k => { try { window[k] = false; } catch (e) {} });
    try { const f = document.getElementById('fade'); if (f) f.classList.remove('on'); } catch (e) {}
    try { const t = document.getElementById('tut'); if (t) t.classList.remove('open'); } catch (e) {}
    try { if (window._dgRT && window._dgRT.chase) window._dgRT.chase = null; } catch (e) {}
    try { if (window.SCHOOL_STATE) window.SCHOOL_STATE.chase = false; } catch (e) {}
  }
  function safeAround(m, x, y) {
    const ok = (a, b) => m.g[b] && m.g[b][a] && !SOLID.has(m.g[b][a]);
    for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && ok(x + dx, y + dy)) return [x + dx, y + dy];
    return [x, y];
  }
  function go(where) {
    unstick();
    const ph = document.querySelector('#phone .ph-closebtn'); if (ph) try { ph.click(); } catch (e) {}
    setTimeout(() => {
      try {
        transitioning = false;
        let id, x, y;
        if (where === 'here' && MAP) {
          id = MAP.id; const e = MAP.entry || MAP.start || (MAP.exits && MAP.exits[0]) || null;
          if (e && e.x !== undefined) { x = e.x; y = e.y; } else if (Array.isArray(e)) { x = e[0]; y = e[1]; } else { x = MAP.cx || (MAP.w >> 1); y = MAP.cy || (MAP.h >> 1); }
        } else if (where === 'home' && window.MY_HOME && MAPS[window.MY_HOME]) { id = window.MY_HOME; x = MAPS[id].w >> 1; y = MAPS[id].h - 3; }
        else { id = 'town'; x = MAPS.town.cx; y = MAPS.town.cy + 3; }
        [x, y] = safeAround(MAPS[id], x, y);
        warpTo(id, x, y, 0);
        setTimeout(() => { try { toast('🆘 비상 탈출! 안전한 곳으로 이동했다.'); } catch (e) {} }, 700);
      } catch (e) { console.warn('[escape]', e); try { location.reload(); } catch (er) {} }
    }, 260);
  }
  function openApp() {
    if (!window.PHONE_API || !window.PHONE_API.subPage) return go('town');
    const here = MAP ? (MAP.name || MAP.id) : '';
    window.PHONE_API.subPage('🆘 비상 탈출', [
      { html: '<span class="esc-head"><b>움직일 수 없나요?</b><small>열린 창 · 연출을 모두 닫고 안전한 곳으로 순간이동해요. 진행도와 소지품은 그대로예요.</small></span>', lock: true },
      { html: '<span class="esc-row"><em>🏠</em><span><b>광장 분수 앞으로</b><small>가장 안전한 곳</small></span></span>', run: () => go('town') },
      { html: `<span class="esc-row"><em>🚪</em><span><b>여기 입구로</b><small>${here}</small></span></span>`, run: () => go('here') },
      { html: '<span class="esc-row"><em>🧹</em><span><b>창만 모두 닫기</b><small>이동하지 않고 멈춘 창 · 연출만 정리</small></span></span>', run: () => { unstick(); const c = document.querySelector('#phone .ph-closebtn'); if (c) c.click(); toast('🧹 열린 창과 연출을 정리했다.'); } }
    ]);
  }
  window.PHONE_EXT = Object.assign(window.PHONE_EXT || {}, { _esc: openApp });
  window.EMERGENCY = { go, unstick, open: openApp };
  const st = document.createElement('style');
  st.textContent = `#phone .ph-list:has(.esc-row) { grid-template-columns: 1fr; gap: 6px; }
  #phone .esc-head { display: flex; flex-direction: column; gap: 3px; text-align: left; width: 100%; } #phone .esc-head small { font-size: 11px; opacity: .75; line-height: 1.5; }
  #phone .esc-row { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; } #phone .esc-row em { font-style: normal; font-size: 20px; } #phone .esc-row > span { display: flex; flex-direction: column; } #phone .esc-row small { font-size: 10.5px; opacity: .7; }`;
  document.head.appendChild(st);
})();
