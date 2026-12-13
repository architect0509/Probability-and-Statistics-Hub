/* =========================================================================
 * 벨레스타 연대기 — 알림 순서대로 보기 (notify.js)
 *  · 알림(토스트)이 한꺼번에 겹쳐 뜨거나 밀려 사라지지 않게 줄을 세워 하나씩 차례로 보여 준다
 *    (기다리는 알림이 있으면 지금 알림 옆에 「+n」 표시, 누르면 바로 다음 알림)
 *  · 지나간 알림은 모두 벨폰 「🔔 알림」 앱에 시간 순서대로 남는다 (최근 120개)
 * ========================================================================= */
'use strict';
(function () {
  if (typeof toast !== 'function') return;
  const show = toast, Q = [];
  const LOG = () => { if (!S) return []; S.notiLog = S.notiLog || []; return S.notiLog; };
  function stamp() { try { const c = gameClock(); return `${c.ord}일째 ${c.hm}`; } catch (e) { return ''; } }
  function record(msg, src) {
    if (!S) return; const L = LOG(); const t = String(msg);
    if (L.length && L[L.length - 1].t === t && Date.now() - L[L.length - 1].at < 3000) return; // 같은 알림 연속 중복은 하나만
    L.push({ t, at: Date.now(), when: stamp(), src: src || '' }); if (L.length > 120) L.splice(0, L.length - 120);
    S.notiUnread = (S.notiUnread || 0) + 1;
  }
  window.NOTI_LOG = record;
  const box = () => document.getElementById('toast');
  const busy = () => { const b = box(); return !!(b && b.querySelector('.tst:not(.out)')); };
  function pump() {
    if (!Q.length || busy()) return;
    const m = Q.shift();
    show.apply(window, m);
    const b = box(), el = b && b.querySelector('.tst');
    if (el) {
      if (Q.length) el.insertAdjacentHTML('beforeend', `<em class="tst-more">+${Q.length}</em>`);
      // 기다리는 알림이 있으면 조금 빨리 넘긴다
      if (Q.length) setTimeout(() => { if (el.isConnected && !el.classList.contains('out')) el.click(); }, 2600);
    }
  }
  setInterval(pump, 220);
  window.toast = toast = function (msg) { try { record(msg); } catch (e) {} Q.push([...arguments]); if (Q.length > 30) Q.splice(0, Q.length - 30); pump(); };

  // 벨폰 「🔔 알림」 앱
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); }
  function openLog() {
    if (!window.PHONE_API || !window.PHONE_API.subPage) return;
    if (!document.querySelector('#phone.on') && typeof window.openPhone === 'function') window.openPhone({ instant: true, silent: true });
    const L = LOG().slice().reverse(); S.notiUnread = 0;
    const head = { html: `<span class="nt-head"><b>🔔 알림 ${L.length}개</b><small>최근 알림이 위에 · 시간 순서대로</small></span>`, lock: true };
    const rows = L.map((x, i) => ({ html: `<span class="nt-row"><i>${L.length - i}</i><span><b>${esc(x.t)}</b><small>${esc(x.when)}${x.src ? ' · ' + esc(x.src) : ''}</small></span></span>` }));
    window.PHONE_API.subPage('🔔 알림', [head].concat(rows.length ? rows : [{ html: '<span class="nt-row"><span><b>아직 알림이 없어요</b></span></span>', lock: true }]));
    try { window.PHONE_API.appsRefresh(); } catch (e) {}
  }
  window.PHONE_EXT = Object.assign(window.PHONE_EXT || {}, { _noti: openLog });
  window.NOTI = { open: openLog, unread: () => (S && S.notiUnread) || 0 };
  const st = document.createElement('style');
  st.textContent = `
  #toast .tst { position: relative; } #toast .tst-more { position: absolute; right: -6px; top: -8px; font-style: normal; font: 900 10px/16px 'Galmuri11', sans-serif; min-width: 16px; padding: 0 4px; border-radius: 8px; background: #e84a5a; color: #fff; text-align: center; box-shadow: 0 0 0 2px #fff; }
  #phone .ph-list:has(.nt-row) { grid-template-columns: 1fr; gap: 4px; }
  #phone .ph-list:has(.nt-row) .ph-item { opacity: 1; cursor: default; }
  #phone .nt-head { display: flex; flex-direction: column; text-align: left; width: 100%; } #phone .nt-head small { font-size: 10.5px; opacity: .7; }
  #phone .nt-row { display: flex; gap: 8px; align-items: flex-start; width: 100%; text-align: left; } #phone .nt-row > i { font-style: normal; font: 800 10px 'Galmuri11', sans-serif; opacity: .5; min-width: 22px; padding-top: 2px; }
  #phone .nt-row > span { display: flex; flex-direction: column; gap: 2px; min-width: 0; } #phone .nt-row b { font-size: 12px; font-weight: 700; line-height: 1.45; word-break: keep-all; overflow-wrap: anywhere; } #phone .nt-row small { font-size: 10px; opacity: .65; }`;
  document.head.appendChild(st);
})();
