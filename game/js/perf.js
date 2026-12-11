// =========================================================================
// ⚡ 렉 줄이기
//  · 대사창이 열릴 때 게임 화면에 걸던 CSS 필터(매 프레임 화면 전체를 한 번 더 그림) → 반투명 덮개로 교체
//  · 안 보이는 연출(#epic 빛줄기 회전 · 필름 그레인)이 계속 돌던 것 멈춤
//  · 화면 해상도 자동 조절: 프레임이 계속 밀리면 캔버스 해상도를 한 단계씩 낮춤 (도트라 거의 티 안 남)
//    이 기기에서 낮춘 단계는 기억해 두고, 설정에서 되돌릴 수 있게 window.setGfx('high'|'mid'|'low'|'auto')
// =========================================================================
'use strict';
(function () {
  const MOBILE = matchMedia('(pointer: coarse)').matches || /Android|iP(hone|ad|od)/.test(navigator.userAgent);
  const st = document.createElement('style');
  st.textContent = `
  body.dlg-on #game { filter: none !important; }
  #dimmer { position: fixed; inset: 0; z-index: 5; pointer-events: none; background: rgba(10,6,18,.5); opacity: 0; transition: opacity .3s; }
  body.dlg-on #dimmer { opacity: 1; }
  #epic:not(.on) { visibility: hidden; }
  #epic:not(.on) .rays { animation: none !important; display: none; }
  #grain { animation: none !important; inset: 0 !important; }
  ${MOBILE ? '#grain { display: none !important; }' : ''}
  `;
  document.head.appendChild(st);
  const cv = document.getElementById('game');
  if (cv) { const d = document.createElement('div'); d.id = 'dimmer'; cv.after(d); }
  // #epic: 등장 연출이 끝나면 on을 떼서 빛줄기 회전을 멈춘다
  document.addEventListener('animationend', e => { if (e.animationName === 'epicIn' && e.target.id === 'epic') e.target.classList.remove('on'); }, true);

  // ---- 해상도 단계
  const LV = { high: 2, mid: 1.5, low: 1 };
  let mode = 'auto';
  try { mode = localStorage.getItem('belesta_gfx') || 'auto'; } catch (e) {}
  let autoLv = 'high';
  try { autoLv = localStorage.getItem('belesta_gfx_auto') || (MOBILE ? 'mid' : 'high'); } catch (e) {}
  function apply() {
    window.GFX_DPR = LV[mode === 'auto' ? autoLv : mode] || 2;
    try { if (typeof resize === 'function') resize(); } catch (e) {}
  }
  window.setGfx = m => { mode = m; try { localStorage.setItem('belesta_gfx', m); } catch (e) {} apply(); };
  window.getGfx = () => ({ mode, auto: autoLv, dpr: window.GFX_DPR });
  apply();
  // 캔버스 크기가 바뀌면 다시 잼 (주소창 접힘 · 회전 등)
  if (cv && 'ResizeObserver' in window) { let t = 0; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { try { resize(); } catch (e) {} }, 80); }).observe(cv); }

  // ---- 자동: 걸어다니는 동안 3초 평균이 22ms(≈45fps)보다 느리면 한 단계 낮춤
  let last = 0, acc = 0, n = 0, slow = 0;
  function watch(t) {
    requestAnimationFrame(watch);
    if (last) {
      const dt = t - last;
      const busy = (typeof dlgOpen !== 'undefined' && dlgOpen) || (typeof panelOpen !== 'undefined' && panelOpen) || (typeof cutOpen !== 'undefined' && cutOpen) || document.hidden || !(typeof started !== 'undefined' && started);
      if (!busy && dt < 250) { acc += dt; n++; }
      if (acc > 3000) {
        const avg = acc / n; acc = 0; n = 0;
        if (mode === 'auto' && avg > 22) {
          if (++slow >= 2) { slow = 0; const nx = autoLv === 'high' ? 'mid' : autoLv === 'mid' ? 'low' : null;
            if (nx) { autoLv = nx; try { localStorage.setItem('belesta_gfx_auto', nx); } catch (e) {} apply(); } }
        } else slow = 0;
      }
    }
    last = t;
  }
  requestAnimationFrame(watch);
})();
