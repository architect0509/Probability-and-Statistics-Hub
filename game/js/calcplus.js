/* =========================================================================
 * 벨레스타 연대기 — 계산기 언제나 (calcplus.js)
 *  · 예전엔 「답이 숫자 하나인 문제」에서만 계산기가 떠서, 답이 구간 · 문장인 문제(기말 별 등)나
 *    숫자가 나오는 대화 · 표지판에서는 계산기가 안 떴다.
 *  · 이제: 모든 문제 창 + 숫자 계산이 나오는 대화에서 자동으로 뜨고,
 *    그 밖의 대화창에도 「🧮 계산기」 버튼이 있어 언제든 꺼낼 수 있다.
 *  · 대화창이 없을 때도 벨폰 「계산기」 앱 또는 K 키로 화면 구석에 떠 있는 계산기를 연다.
 * ========================================================================= */
'use strict';
(function () {
  if (typeof quizToolsSync !== 'function' || typeof calcMount !== 'function') return;
  const MATHY = /\d\s*[×÷+\-−*/^=]\s*\d|√|σ|μ|x̄|p̂|χ²|분산|표준편차|신뢰구간|검정|기대도수|확률|평균|비율|오차|z\s*=|t\s*=|계산/;
  let manual = false, lastTurn = null;
  const small = () => window.innerWidth <= 760 || window.innerHeight <= 560;
  const wantOpen = () => { let w = true; try { const v = localStorage.getItem(small() ? 'belesta_calc2_m' : 'belesta_calc2'); if (v != null) w = v !== '0'; } catch (e) {} return w; };
  function dock(el) { const d = document.getElementById('dlg'); if (d && el.parentNode !== d) { el.classList.remove('cc-float'); d.appendChild(el); } }
  function showIn(turn, force) {
    const d = document.getElementById('dlg'); if (!d) return;
    const el = calcMount(); dock(el);
    const q = turn && turn.help && turn.help.q;
    const open = force || wantOpen();
    d.classList.add('with-calc'); d.classList.toggle('calc-open', open);
    el.style.display = ''; el.classList.toggle('collapsed', !open);
    el.classList.toggle('cc-keep', !!(q && q.star) || !!force);
    const hb = el.querySelector('.cc-hide'); if (hb) hb.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (!el._kept && typeof calcResetFor === 'function') calcResetFor(q); el._kept = false; el._show();
    const b = document.querySelector('#dlg-help .calc-open-btn'); if (b) b.remove();
    if (typeof fitDlg === 'function') fitDlg();
  }
  const _qs = quizToolsSync;
  window.quizToolsSync = quizToolsSync = function (turn) {
    lastTurn = turn;
    const fl = document.getElementById('dlg-calc'); if (fl && fl.classList.contains('cc-float')) { fl._kept = true; dock(fl); manual = true; }
    const r = _qs.apply(this, arguments);
    try {
      const d = document.getElementById('dlg'), el = document.getElementById('dlg-calc');
      const shown = el && el.style.display !== 'none' && d.classList.contains('with-calc');
      const isQ = !!(turn && turn.isQuiz);
      const mathy = !!(turn && (turn.calc || MATHY.test(String(turn.desc || '').replace(/<[^>]+>/g, ''))));
      if (!shown && (isQ || turn && turn.calc || manual)) showIn(turn, manual);
      else if (!shown) addBtn(turn, mathy);
      else if (turn && turn.help && turn.help.q && turn.help.q.star && el) el.classList.add('cc-keep');
    } catch (e) { console.warn('[calc+]', e); }
    manual = false;
    return r;
  };
  // 그 밖의 대화창: 도구 줄에 「계산기」 버튼 (숫자 이야기면 버튼을 반짝)
  function addBtn(turn, mathy) {
    const help = document.getElementById('dlg-help'); if (!help || help.querySelector('.calc-open-btn')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tool calc calc-open-btn' + (mathy ? ' glow' : '');
    b.innerHTML = typeof toolBtnHTML === 'function' ? toolBtnHTML('calc', '계산기') : '🧮 계산기';
    b.onclick = () => { try { AudioSys.sfx('tap'); } catch (e) {} showIn(lastTurn, true); };
    help.appendChild(b);
    if (typeof fitDlg === 'function') fitDlg();
  }
  // 대화창이 없을 때: 떠 있는 계산기
  function floatCalc() {
    if (typeof dlgOpen !== 'undefined' && dlgOpen) { showIn(lastTurn, true); return; }
    const el = calcMount(); document.body.appendChild(el);
    el.classList.add('cc-float', 'cc-keep'); el.classList.remove('collapsed'); el.style.display = '';
    if (!el.querySelector('.cc-x')) { const x = document.createElement('button'); x.type = 'button'; x.className = 'cc-x'; x.textContent = '✕'; x.title = '계산기 닫기'; x.onclick = e => { e.stopPropagation(); closeFloat(); }; el.querySelector('.cc-h').appendChild(x); }
    el._show();
  }
  function closeFloat() { const el = document.getElementById('dlg-calc'); if (el && el.classList.contains('cc-float')) { el.style.display = 'none'; el.classList.remove('cc-float'); dock(el); } }
  window.CALC_FLOAT = { open: floatCalc, close: closeFloat, toggle: () => { const el = document.getElementById('dlg-calc'); if (el && el.classList.contains('cc-float') && el.style.display !== 'none') closeFloat(); else floatCalc(); } };
  window.PHONE_EXT = Object.assign(window.PHONE_EXT || {}, { _calc: () => { try { const c = document.querySelector('#phone .ph-closebtn'); if (c) c.click(); } catch (e) {} setTimeout(floatCalc, 250); } });
  // K 키: 계산기 열기/닫기 (입력칸에 쓰는 중이 아닐 때)
  addEventListener('keydown', e => {
    if (e.key !== 'k' && e.key !== 'K' && e.key !== 'ㅏ') return;
    const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (typeof S === 'undefined' || !S) return;
    e.preventDefault(); window.CALC_FLOAT.toggle();
  });
  const st = document.createElement('style');
  st.textContent = `
  #dlg-calc.cc-float { position: fixed !important; left: auto !important; right: max(12px, env(safe-area-inset-right)) !important; top: auto !important; bottom: max(12px, env(safe-area-inset-bottom)) !important; transform: none !important; width: min(260px, 92vw) !important; max-height: calc(100vh - 24px) !important; overflow: auto; z-index: 58; border: 2px solid #d9b56a; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.55); }
  #dlg-calc .cc-x { display: none; margin-left: 4px; width: 26px; height: 26px; border: none; border-radius: 7px; background: rgba(255,90,90,.25); color: #ffd0d0; font: 900 13px sans-serif; cursor: pointer; }
  #dlg-calc.cc-float .cc-x { display: inline-flex; align-items: center; justify-content: center; }
  #dlg .dlg-tools button.calc-open-btn.glow { animation: ccGlow 1.4s ease-in-out 3; } @keyframes ccGlow { 50% { box-shadow: 0 0 0 3px #ffe14a, 0 0 14px #ffe14a; } }
  body[data-mode="normal"] #dlg-calc.cc-keep { display: flex !important; }
  body[data-mode="normal"] #dlg-calc.cc-keep[style*="display: none"] { display: none !important; }
  @media (max-width: 760px), (max-height: 560px) { #dlg-calc.cc-float { width: min(280px, 94vw) !important; } #dlg-calc.cc-float .cc-k { height: 24px; font-size: 12px; } #dlg-calc.cc-float .cc-z button { height: 20px; } #dlg-calc.cc-float .cc-put { height: 26px; } }`;
  document.head.appendChild(st);
})();
