/* normal.js — 일반 모드에서 확통 흔적 걷어 내기
 *  · 대화창: 문제 · 풀이 · 공식 블록과 수식 줄(μ, σ, x̄, √, χ² …)을 지운다. 낱말은 mode.js가 판타지 말로 바꾼다
 *  · 해설(vEx) 대신 아무것도 붙이지 않는다
 *  · 용어 풀이 말풍선 · 복습 이벤트 · 「형님! 질문 있어요!」(확통 질문) · 일기의 문제/용어 기록 끔
 *  · 기말 별(HUD · 벨폰 앱) · 계산기 앱 · 학습 진도 탭 숨김
 *  ※ 확통 모드는 그대로
 */
(function () {
  'use strict';
  const isN = () => typeof isNormalMode === 'function' && isNormalMode();
  const MATH = /[μσχΣ∑√≤≥≠±αβ²³₀₁₂ⁿ]|x̄|p̂|H₀|H₁|\bH[01]\b|\b[A-Za-z]{1,2}\s*[=≈]\s*[-−\d(.]|\b[PE]\s*\(|\bVar\b|\bdf\b|\(n\s*[−-]\s*1\)|\b[zt]\s*\(|\bz\s*값|\bt\s*값/;
  const DROP = '.quiz, .formula, .fml, .sol, .solution, .vex, .br-fb, .hint, .fhint, .qch, .qrecap, .qpick, .gtip, .concept, .cpt, .fs-row';

  function cleanHTML(html) {
    if (typeof html !== 'string' || !html) return html;
    const box = document.createElement('div'); box.innerHTML = html;
    box.querySelectorAll(DROP).forEach(e => e.remove());
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT); const nodes = []; let n; while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(t => {
      const v = t.nodeValue; if (!MATH.test(v)) return;
      const keep = v.split('\n').filter(l => !MATH.test(l)).join('\n');
      t.nodeValue = keep;
      let p = t.parentElement;
      while (p && p !== box && !p.textContent.trim() && !p.querySelector('img,svg,canvas')) { const up = p.parentElement; p.remove(); p = up; }
    });
    return box.innerHTML.replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
  }
  const cleanText = s => typeof s === 'string' ? s.split('\n').filter(l => !MATH.test(l)).join('\n') : s;
  window.normalClean = cleanHTML;

  // 대화창 (mode.js의 말 바꾸기보다 먼저 — 원래 글에서 수식을 찾는다)
  if (typeof openTurn === 'function') {
    const _ot = openTurn;
    window.openTurn = openTurn = function (t) {
      if (isN() && t && typeof t === 'object' && !t._ns) {
        t._ns = true;
        try {
          t.desc = cleanHTML(t.desc);
          if (typeof t.title === 'string') t.title = cleanText(t.title);
          if (typeof t.sub === 'string') t.sub = cleanText(t.sub);
          if (Array.isArray(t.choices)) t.choices.forEach(c => { if (!c) return; if (typeof c.t === 'string' && MATH.test(c.t)) c.t = c.t.replace(/[「『(]?[^「『(]*(?:[μσχΣ√≤≥±]|x̄|p̂)[^」』)]*[」』)]?/g, '').trim() || '대답한다'; if (typeof c.tag === 'string') c.tag = c.tag.replace(/(^|[^제\d])\d+(?:\s*[·,]\s*\d+)*장\s*·?\s*/g, '$1').replace(/^\s*·\s*|\s*·\s*$/g, ''); });
          if (t.help) t.help = null;
        } catch (e) { console.warn('[normal]', e); }
      }
      return _ot.apply(this, arguments);
    };
  }
  // 광장 칙령: 수식 대신 왕국의 포고
  const DECREES = ['오늘 하루 성문 앞에서 노래하는 자에게 빵 한 덩이를 하사하노라.', '북쪽 숲의 늑대 울음이 잦으니, 해 진 뒤에는 홀로 다니지 말지어다.', '슬라임에게 먹이를 주지 말라. 그것은 자라고, 기억한다.',
    '오늘은 대장장이의 날. 모든 검은 반값으로 벼려 주노라.', '왕궁 지하 창고의 쥐를 잡는 자에게 은화를 내리노라.', '광장 분수에 동전을 던지지 말라. 분수가 배탈이 났다.', '도적단의 그림자를 본 자는 즉시 경비대에 알릴지어다.',
    '오늘 밤 별이 셋 떨어지면, 성문은 닫히지 않으리라.', '이웃의 닭을 세지 말라. 닭도 그대를 센다.', '모험가 길드의 의뢰는 오늘 두 배로 보상하노라.'];
  if (typeof decreeTurn === 'function') {
    const _d = decreeTurn;
    window.decreeTurn = decreeTurn = function () {
      const t = _d.apply(this, arguments); if (!isN() || !t) return t;
      let h = 0; for (const c of String(t.title || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      t.desc = `양피지에 왕실 인장이 찍혀 있다. 매일 새벽, 왕실 서기가 새 칙령을 붙이고 간다.\n\n<b>「짐, 스토카스 3세는 명하노라.」</b>\n${DECREES[h % DECREES.length]}\n\n<span class="ex">칙령은 날짜가 바뀌면 새로 붙는다. 오늘의 칙령 시련을 이겨 내면 왕실 포상금이 나온다.</span>`;
      t._ns = false; return t;
    };
  }
  // 해설 → 없음
  if (typeof vEx === 'function') { const _v = vEx; window.vEx = vEx = function () { return isN() ? '' : _v.apply(this, arguments); }; }
  // 용어 풀이 말풍선
  if (typeof glossify === 'function') { const _g = glossify; window.glossify = glossify = function () { return isN() ? undefined : _g.apply(this, arguments); }; }
  // 복습 이벤트
  if (typeof reviewReady === 'function') { const _r = reviewReady; window.reviewReady = reviewReady = function () { return isN() ? false : _r.apply(this, arguments); }; }
  // 일기: 문제 · 용어 기록 안 함
  ['diaryQuiz', 'diaryGloss'].forEach(fn => { if (typeof window[fn] === 'function') { const f = window[fn]; window[fn] = function () { return isN() ? undefined : f.apply(this, arguments); }; } });
  // 확통 질문만 하는 돌발 이벤트 끔 (꼬리표 「질문 있어요」 · 복습)
  setTimeout(() => {
    if (typeof EVENTS === 'undefined') return;
    EVENTS.forEach(e => {
      let src = ''; try { src = String(e.run); } catch (er) {}
      if (/ktAskTurn|reviewEvent|FINALS|challenge\(/.test(src)) { const w = e.where; e.where = m => !isN() && w(m); }
    });
  }, 0);

  // ---- 개념 설명 끔 ----
  // 이지 쌤(개념을 쉽게 풀어 주는 돌발)
  if (typeof easyCandidates === 'function') { const _e = easyCandidates; window.easyCandidates = easyCandidates = function () { return isN() ? [] : _e.apply(this, arguments); }; }
  // 일기: 표지판 개념 · 카드 · 이지 쌤 · 문제 · 용어 · 칙령 기록 안 함 (숨겨진 기록 R만)
  if (typeof dyAdd === 'function') { const _a = dyAdd; window.dyAdd = dyAdd = function (k, kind) { if (isN() && kind !== 'R') return false; return _a.apply(this, arguments); }; }
  // 마법카드: 개념 설명 대신 짧은 감상
  const CARD_FLAV = ['손에 쥐면 미세하게 따뜻하다.', '뒷면의 문양이 달빛에 따라 움직인다.', '어디선가 종소리가 들리는 것 같다.', '모서리가 닳았다. 누군가 오래 지니고 다녔다.', '카드 속 그림이 눈을 깜빡인 것 같다… 기분 탓이겠지.'];
  if (typeof cardBodyHTML === 'function') { const _c = cardBodyHTML; window.cardBodyHTML = cardBodyHTML = function (c) { if (!isN() || !c) return _c.apply(this, arguments); let h = 0; for (const ch of String(c.id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return `<div class="cd-body">「${(window.modeConvStr || (x => x))(c.t)}」의 문양이 새겨진 마법카드.\n${CARD_FLAV[h % CARD_FLAV.length]}</div>`; }; }
  if (typeof cardTurn === 'function') { const _t = cardTurn; window.cardTurn = cardTurn = function () { const t = _t.apply(this, arguments); if (isN() && t && typeof t.sub === 'string') t.sub = t.sub.replace(/\s*·\s*\d+장\s*$/, ''); return t; }; }
  // 튜토리얼: 문제 · 기말 별 · 계산기 쪽은 빼고 승부 설명으로
  const TSTASH = []; const BATTLE_PAGE = { i: '⚔', t: '승부', b: '문제 대신 승부가 벌어져요. 기술 네 가지(베기 · 회심의 일격 · 방어 자세 · 회복약) 중 하나를 고르고, 공격은 움직이는 표시가 가운데에 올 때 눌러요. 금색이면 급소! 상대도 공격을 맞받아요. 이기면 길이 열리고 보상을 받아요.', _nb: true };
  const badPage = p => p && !p._nb && (p.ui === 'quiz' || p.ui === 'star' || /계산기|확통|기말 별|문제와 풀이/.test((p.t || '') + ' ' + (p.b || '')));
  function syncTut() {
    if (typeof TUTORIAL === 'undefined') return;
    if (isN()) { if (TSTASH.length) return; for (let i = TUTORIAL.length - 1; i >= 0; i--) if (badPage(TUTORIAL[i])) TSTASH.unshift([i, TUTORIAL.splice(i, 1)[0]]); if (TSTASH.length) TUTORIAL.splice(Math.min(TSTASH[0][0], TUTORIAL.length), 0, BATTLE_PAGE); }
    else if (TSTASH.length) { const k = TUTORIAL.indexOf(BATTLE_PAGE); if (k >= 0) TUTORIAL.splice(k, 1); TSTASH.forEach(([i, p]) => TUTORIAL.splice(i, 0, p)); TSTASH.length = 0; }
  }
  if (typeof showTutorial === 'function') { const _s = showTutorial; window.showTutorial = showTutorial = function () { try { syncTut(); } catch (e) {} return _s.apply(this, arguments); }; }
  // 기말 별 · 계산기 · 학습 진도 숨김, 문제 도구 숨김
  const st = document.createElement('style'); st.id = 'normal-css';
  st.textContent = `
  html body[data-mode="normal"] #hud .locbox.hx .hx-q > .finstar, html body[data-mode="normal"] #hud .locbox .finstar, html body[data-mode="normal"] #hud .finstar, body[data-mode="normal"] #phone [data-app="_star"], body[data-mode="normal"] #phone [data-app="_calc"],
  body[data-mode="normal"] .lp-seg [data-lpm="learn"], body[data-mode="normal"] .gl, body[data-mode="normal"] #gtip, body[data-mode="normal"] .tool-calc, body[data-mode="normal"] .cc-float,
  body[data-mode="normal"] .dlg-tools [data-act="calc"], body[data-mode="normal"] .peek-btn, html body[data-mode="normal"] #dlg-calc, html body[data-mode="normal"] #dlg #dlg-calc.cc-keep, html body[data-mode="normal"] .cc-float, html body[data-mode="normal"] .calc-open-btn { display: none !important; }
  body[data-mode="normal"] .gloss, body[data-mode="normal"] .gterm { border: 0 !important; background: none !important; text-decoration: none !important; cursor: inherit !important; }`;
  document.head.appendChild(st);
  // 계산기 단축키(K)도 일반 모드에서는 무시
  document.addEventListener('keydown', e => { if (isN() && (e.key === 'k' || e.key === 'K') && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) e.stopImmediatePropagation(); }, true);
})();
