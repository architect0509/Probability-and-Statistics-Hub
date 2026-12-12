// 모바일: 전체화면 + 가로 고정 시도 (안드로이드 크롬 등에서 동작, 아이폰은 「가로로 돌려 주세요」 안내만)
(function () {
  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
  async function lockLandscape() {
    if (!touch) return;
    try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch (e) {}
    try { if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) {}
  }
  window.lockLandscape = lockLandscape;
  document.getElementById('rotate-btn').addEventListener('click', lockLandscape);
  // 화면을 누를 때 자동 전체화면은 하지 않는다 → 왼쪽 위 「전체화면」 버튼으로만
  (function fsButton() {
    const de = document.documentElement, can = !!(de.requestFullscreen || de.webkitRequestFullscreen);
    if (!can) return;
    const b = document.createElement('button'); b.id = 'fs-btn'; b.type = 'button';
    const ICON_ON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M1 1h5v2H3v3H1zM10 1h5v5h-2V3h-3zM1 10h2v3h3v2H1zM13 10h2v5h-5v-2h3z"/></svg>';
    const ICON_OFF = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M4 1h2v5H1V4h3zM10 1h2v3h3v2h-5zM1 10h5v5H4v-3H1zM10 10h5v2h-3v3h-2z"/></svg>';
    const sync = () => { const on = !!(document.fullscreenElement || document.webkitFullscreenElement); b.innerHTML = on ? ICON_OFF : ICON_ON; b.title = on ? '전체화면 끝내기' : '전체화면'; b.setAttribute('aria-label', b.title); };
    b.addEventListener('click', async e => {
      e.stopPropagation();
      try { window.AudioSys && AudioSys.sfx('tap'); } catch (er) {}
      try {
        if (document.fullscreenElement || document.webkitFullscreenElement) { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
        else { await (de.requestFullscreen || de.webkitRequestFullscreen).call(de, { navigationUI: 'hide' }); if (touch && screen.orientation && screen.orientation.lock) { try { await screen.orientation.lock('landscape'); } catch (er) {} } }
      } catch (er) {}
      sync();
    });
    document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);
    sync(); document.body.appendChild(b);
    const st = document.createElement('style');
    st.textContent = `#fs-btn { position: fixed; left: calc(8px + env(safe-area-inset-left)); top: calc(8px + env(safe-area-inset-top)); z-index: 56; width: 30px; height: 30px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 8px; cursor: pointer;
      background: linear-gradient(180deg, rgba(60,48,78,.92), rgba(26,20,34,.92)); color: #f6e6b8; box-shadow: 0 0 0 1.5px #c9a55c, 0 0 0 3px #1a1018, 0 3px 6px rgba(0,0,0,.4); opacity: .85; transition: opacity .15s, transform .1s; }
      #fs-btn:hover { opacity: 1; } #fs-btn:active { transform: scale(.92); } #fs-btn svg { width: 14px; height: 14px; image-rendering: pixelated; shape-rendering: crispEdges; }
      body.fs-pad #hud .topbar .locbox { margin-left: 38px !important; }
      @media (max-width: 760px), (max-height: 480px) { #fs-btn { width: 26px; height: 26px; } #fs-btn svg { width: 12px; height: 12px; } body.fs-pad #hud .topbar .locbox { margin-left: 32px !important; } }`;
    document.head.appendChild(st); document.body.classList.add('fs-pad');
  })();
  // 방향이 바뀌면 캔버스 크기 다시 맞추기
  const re = () => setTimeout(() => window.dispatchEvent(new Event('resize')), 250);
  if (screen.orientation) screen.orientation.addEventListener('change', re); window.addEventListener('orientationchange', re);
})();
