// =========================================================================
// 좌우 단추가 대화창과 겹치면 단추를 작게 (픽셀 UI 테마와 함께)
//  · 확대/축소 · 행동 단추(오른쪽), 조이스틱(왼쪽)이 대화창 사각형과 겹치는지 보고
//    겹치지 않을 만큼만 줄인다 (최소 0.5배). 대화창이 닫히면 원래 크기로.
// =========================================================================
'use strict';
(function () {
  const root = document.documentElement;
  let k = 1;
  function rect(el) { if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; }
  function overlap(a, b) { return a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  function measure() {
    const dlg = document.getElementById('dlg');
    const open = typeof dlgOpen !== 'undefined' && dlgOpen;
    let want = 1;
    if (open && dlg) {
      root.style.setProperty('--side-k', 1); // 원래 크기로 재 본 다음
      const d = rect(dlg);
      const side = [document.querySelector('.zoombox'), document.querySelector('.abtns'), document.getElementById('joy')];
      side.forEach(el => {
        const r = rect(el); if (!overlap(r, d)) return;
        // 오른쪽 단추: 대화창 오른쪽 끝 ~ 화면 끝 / 왼쪽 단추: 화면 왼쪽 ~ 대화창 왼쪽 끝
        const gutter = r.left > d.left + d.width / 2 ? innerWidth - d.right : d.left;
        const need = Math.max(.5, Math.min(1, (gutter - 6) / r.width));
        want = Math.min(want, need);
      });
    }
    if (Math.abs(want - k) > .02) { k = want; root.style.setProperty('--side-k', k.toFixed(2)); }
    else root.style.setProperty('--side-k', k.toFixed(2));
    document.body.classList.toggle('side-tight', k < .99);
  }
  setInterval(measure, 500);
  addEventListener('resize', () => setTimeout(measure, 60));
})();
