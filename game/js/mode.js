/* =========================================================================
 * 벨레스타 연대기 — 게임 모드 (mode.js)
 *  · 📐 확통 모드: 지금까지의 게임 그대로 (표지판 개념 · 문제 풀이)
 *  · ⚔ 일반 모드: 확통 용어 · 이름을 중세 RPG 말로 바꾸고, 문제 대신 검을 휘두르는 전투
 *  새 모험을 시작할 때 타이틀 화면에서 고른다 (S.mode = 'stat' | 'normal')
 * ========================================================================= */
'use strict';
(function () {
  window.isNormalMode = () => !!(typeof S !== 'undefined' && S && S.mode === 'normal');
  let TITLE_MODE = (() => { try { return localStorage.getItem('belesta_mode') || 'stat'; } catch (e) { return 'stat'; } })();

  // ---------------------------------------------------------------- 타이틀: 모드 고르기
  function modePicker() {
    const name = document.getElementById('title-name'); if (!name || document.getElementById('mode-pick')) return;
    const box = document.createElement('div'); box.id = 'mode-pick';
    box.innerHTML = `<div class="mp-lab">게임 모드 <small>(새 모험을 시작할 때 정해요)</small></div>
      <div class="mp-row">
        <button type="button" data-mode="stat"><b>📐 확통 모드</b><span>표지판에서 개념을 배우고, 문제를 풀어 길을 연다</span></button>
        <button type="button" data-mode="normal"><b>⚔ 일반 모드</b><span>중세 판타지 RPG. 문제 대신 검을 휘둘러 싸운다</span></button>
      </div>`;
    name.insertAdjacentElement('afterend', box);
    const sync = () => box.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === TITLE_MODE));
    box.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { TITLE_MODE = b.dataset.mode; try { localStorage.setItem('belesta_mode', TITLE_MODE); AudioSys.sfx('tap'); } catch (e) {} sync(); });
    sync();
  }
  // 새 상태에 모드를 기록한다
  if (typeof newState === 'function') { const _ns = newState; window.newState = newState = function () { const st = _ns.apply(this, arguments); st.mode = TITLE_MODE; return st; }; }
  const iv = setInterval(() => { if (document.getElementById('title-name')) { modePicker(); } }, 500);
  setTimeout(() => clearInterval(iv), 600000);

  // ---------------------------------------------------------------- 일반 모드: 말 바꾸기
  //  긴 말부터 바꾼다. 사람 이름은 그대로.
  const TERMS = [
    ['추정의 지하수로', '잊힌 지하수로'], ['검정의 폐성채', '저주받은 폐성채'], ['분산의 미궁', '망각의 미궁'], ['추정의 탑', '현자의 탑'], ['검정 재판소', '심판의 전당'],
    ['이상치 동굴', '괴물 동굴'], ['신뢰구간 95%', '용사의 쉼터'], ['범주 상회', '왕국 상회'], ['정규화 칙령', '추방령'], ['표본에서 제외', '왕국에서 추방'],
    ['편향단', '도적단'], ['확통허브', '모험가 길드'], ['확통', '모험'], ['표지판', '비석'], ['정규분포', '여신의 종'], ['표준편차', '흔들림'], ['표준오차', '오차의 결'],
    ['신뢰구간', '수호 결계'], ['귀무가설', '옛 예언'], ['대립가설', '새 예언'], ['가설검정', '예언 시험'], ['검정통계량', '시험의 징표'], ['유의수준', '맹세의 선'], ['p값', '징조'],
    ['카이제곱', '룬 문양'], ['기댓값', '보물운'], ['모집단', '온 왕국'], ['표본평균', '무리의 보통'], ['표본', '무리'], ['중앙값', '한가운데'], ['최빈값', '흔한 것'], ['분산', '혼돈'],
    ['확률', '운명'], ['통계', '연대기'], ['분포', '운명의 실'], ['이상치', '이단자'], ['편향', '사악함'], ['평균', '보통'], ['도감 기록', '모험 기록'], ['개념', '전승'],
    ['📝 문제', '⚔ 전투'], ['문제를 푼다', '맞서 싸운다'], ['문제', '시련'], ['정답', '승리'], ['오답', '패배'], ['해설', '전투 기록'], ['계산기', '주판'],
    // 더 많은 확통 낱말 (일반 모드에서는 판타지 말로)
    ['중심극한정리', '여신의 섭리'], ['중심극한', '여신의 섭리'], ['큰 수의 법칙', '군중의 법칙'], ['대수의 법칙', '군중의 법칙'], ['기대도수', '예언된 수'], ['관찰도수', '본 수'], ['관측도수', '본 수'],
    ['자유도', '자유의 문'], ['분할표', '점괘판'], ['적합도', '맞춤'], ['독립성', '자유로움'], ['동질성', '한결같음'], ['기각역', '추방의 땅'], ['기각', '물리침'], ['채택', '받아들임'], ['가설', '예언'],
    ['검정력', '심판의 힘'], ['검정', '심판'], ['추정량', '점술 도구'], ['점추정', '한 점 점술'], ['구간추정', '결계 점술'], ['추정', '점술'], ['모평균', '왕국의 보통'], ['모비율', '왕국의 몫'], ['모분산', '왕국의 혼돈'],
    ['모표준편차', '왕국의 흔들림'], ['표본비율', '무리의 몫'], ['표본분산', '무리의 혼돈'], ['표본크기', '무리의 크기'], ['오차한계', '결계의 폭'], ['유의확률', '징조'], ['유의', '맹세'], ['표준정규', '순백의 여신'], ['정규', '여신'],
    ['카이', '룬'], ['t분포', '쌍둥이 종'], ['t검정', '쌍둥이 심판'], ['임계값', '경계석'], ['양측', '양쪽'], ['단측', '한쪽'], ['제1종 오류', '첫째 저주'], ['제2종 오류', '둘째 저주'], ['상대도수', '몫'], ['도수', '수'],
    ['회귀', '귀환'], ['상관', '인연'], ['표준화', '정화'], ['베이즈', '점성'], ['포아송', '물고기 점'], ['이항분포', '동전의 실'], ['히스토그램', '막대 탑'], ['공식 석판', '고대 석판'], ['공식', '주문'], ['범주', '갈래'],
    ['통계학', '연대기학'], ['수학', '검술'], ['산수', '검술'], ['학습 진도', '모험 진도'], ['기말 별', '소원의 별'], ['기말', '결전'], ['교재', '고서'], ['시험', '시련'], ['풀이', '기록'], ['데이터', '소문'], ['자료', '소문'],
    ['표본조사', '정찰'], ['전수조사', '모두 정찰'], ['조사', '정찰'], ['신뢰도', '믿음'], ['독립', '자유'], ['1문제', '시련 1번'], ['2문제', '시련 2번'], ['3문제', '시련 3번'], ['4문제', '시련 4번'], ['5문제', '시련 5번']
  ].sort((x, y) => y[0].length - x[0].length); // 긴 말부터 바꾼다
  const RX = new RegExp(TERMS.map(t => t[0].replace(/[.*+?^${}()|[\]\\%]/g, '\\$&')).join('|'), 'g');
  const MAPT = Object.fromEntries(TERMS);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE']);
  // 바꾼 말 뒤의 조사(을/를 · 은/는 · 이/가 · 와/과)를 받침에 맞춘다
  const RXP = new RegExp('(' + TERMS.map(t => t[0].replace(/[.*+?^${}()|[\]\\%]/g, '\\$&')).join('|') + ')(을|를|은|는|와|과|으로|로|이(?=[\\s.,!?)」』…]|$)|가(?=[\\s.,!?)」』…]|$))?', 'g');
  const jong = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 !== 0 : false; };
  const PAIR = { 을: ['을', '를'], 를: ['을', '를'], 은: ['은', '는'], 는: ['은', '는'], 와: ['과', '와'], 과: ['과', '와'], 이: ['이', '가'], 가: ['이', '가'] };
  function convStr(v) {
    if (!v || typeof v !== 'string') return v;
    v = v.replace(/\s*\(\s*\d+(?:\s*[·,~]\s*\d+)*장\s*\)/g, '').replace(/(^|[^제\d])\d+(?:\s*[·,~]\s*\d+)*장\s+(?=\d문제)/g, '$1').replace(/(?:시험|문제)\s*(\d)문제/g, '시련 $1번');
    return v.replace(RXP, (m, w, j) => { const r = MAPT[w] || w; if (!j) return r; if (j === '로' || j === '으로') { const c = r.charCodeAt(r.length - 1), jj = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : 0; return r + (jj && jj !== 8 ? '으로' : '로'); } const pr = PAIR[j]; return r + (pr ? (jong(r) ? pr[0] : pr[1]) : j); });
  }
  // HTML 문자열: 태그 바깥 글자만
  const convHTML = h => typeof h === 'string' ? h.split(/(<[^>]*>)/).map(seg => seg.startsWith('<') ? seg : convStr(seg)).join('') : h;
  window.modeConvStr = convStr;
  function convText(node) {
    const v = node.nodeValue; if (!v) return; RX.lastIndex = 0; if (!RX.test(v)) return; RX.lastIndex = 0;
    if (node.parentElement && node.parentElement.closest && node.parentElement.closest('#dlg-desc')) return; // 대사창 본문은 타자 효과 때문에 미리 바꿔 둔다
    node.nodeValue = convStr(v);
  }
  function convTree(root) {
    if (!isNormalMode() || !root) return;
    if (root.nodeType === 3) return convText(root);
    if (root.nodeType !== 1 || SKIP.has(root.tagName)) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && SKIP.has(n.parentElement.tagName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    let n; while ((n = w.nextNode())) convText(n);
    if (root.title) root.title = convStr(root.title);
  }
  const mo = new MutationObserver(ms => { if (!isNormalMode()) return; for (const m of ms) { if (m.type === 'characterData') convText(m.target); else m.addedNodes.forEach(convTree); } });
  function watch() { mo.disconnect(); if (!isNormalMode()) return; mo.observe(document.body, { childList: true, subtree: true, characterData: true }); convTree(document.body); }
  window.modeConvert = convTree;
  // 지도 이름도 바꾼다 (위치 상자 · 지도 · 안내)
  const NAME0 = {};
  function renameMaps() {
    if (typeof MAPS === 'undefined') return;
    for (const id in MAPS) { const m = MAPS[id]; if (!m) continue; if (NAME0[id] === undefined) NAME0[id] = m.name; m.name = isNormalMode() && NAME0[id] ? convStr(NAME0[id]) : NAME0[id]; }
  }

  // ---------------------------------------------------------------- 일반 모드: 비석(표지판 대신)
  const LORE = [
    '「용은 잠들었으나, 그 꿈은 아직 이 땅을 데운다.」', '「검을 든 자여, 먼저 칼집을 보라. 칼집을 버린 자는 쉬지 못한다.」', '「여기 이름 없는 기사가 잠들다. 그는 마지막까지 문을 지켰다.」',
    '「별이 셋 떨어지는 밤, 성문은 스스로 열리리라.」', '「물은 낮은 곳으로, 용기는 두려운 곳으로 흐른다.」', '「이 길을 지난 상인 열둘 중 열하나가 돌아왔다. 하나는 사랑에 빠졌다.」',
    '「왕관은 무겁고, 빵은 가볍다. 둘 다 매일 필요하다.」', '「안개 속에서 길을 잃거든 등불이 아니라 발소리를 따르라.」', '「옛 왕은 모든 백성의 키를 쟀다. 그리고 그 왕국은 무너졌다.」',
    '「슬라임을 얕보지 마라. 그도 한때는 왕이었다.」 (아마도 농담)', '「모험가여, 지도는 땅이 아니다. 그러나 지도가 없으면 땅도 없다.」', '「여기서부터 북쪽, 괴물 출몰. 돌아갈 거면 지금.」',
    '「대장장이 볼칸이 이 다리를 고쳤다. 고친 김에 자기 이름도 새겼다.」', '「누군가 이 비석을 백 번 읽었다. 그는 아무것도 기억하지 못했다.」', '「용사는 태어나지 않는다. 일어날 뿐이다.」'
  ];
  if (typeof lessonTurn === 'function') {
    const _lt = lessonTurn;
    window.lessonTurn = lessonTurn = function (id, slot) {
      const t = _lt.apply(this, arguments); if (!t || !isNormalMode() || /^haunt_/.test(String(id))) return t; // 괴담 일기장은 이야기라 그대로
      let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      const line = LORE[h % LORE.length];
      return { title: '오래된 비석', sub: (MAP && MAP.name) || '벨레스타', obj: 'sign', fx: t.fx,
        desc: `이끼 낀 비석에 옛 글씨가 새겨져 있다.\n\n<b>${line}</b>\n<span class="ex">💡 비석을 많이 읽을수록 봉인된 길이 열린다. (모험 기록 ${Object.keys(S.read).length}개)</span>`,
        choices: [{ t: '비석 앞에서 잠시 기도한다', tag: '❤ 회복', run: () => Object.assign({ title: '오래된 비석', obj: 'sign', desc: '마음이 차분해진다. 몸이 조금 가벼워졌다.', choices: [] }, { fx: applyFx({ heal: 4 }) }) }, { t: '떠난다', kind: 'ignore', run: () => null }] };
    };
  }

  // ---------------------------------------------------------------- 일반 모드: 검 전투 (문제 대신)
  //  움직이는 표시가 가운데(금색)에 오면 「베기!」 → 큰 피해, 초록 칸은 보통 피해, 빗나가면 적이 반격
  const CB = { on: false };
  function enemyImg(id) {
    try { if (id && NPCS[id]) { if (!SPR[id]) SPR[id] = buildSprite(NPCS[id].look); return SPR[id][0][0].toDataURL(); } } catch (e) {}
    try { if (!SPR.__slime) SPR.__slime = buildSprite({ kind: 'slime', cloth: '#7ac84a' }); return SPR.__slime[0][0].toDataURL(); } catch (e) { return ''; }
  }
  function combat(o, done) {
    if (CB.on) return; CB.on = true;
    const who = o.who && NPCS[o.who] ? o.who : null, name = who ? NPCS[who].n : (o.title || '적');
    const tier = Math.max(1, Math.min(3, ((o.ch || 0) % 3) + 1)), EHP = 2 + tier, PHP = 3;
    let ehp = EHP, php = PHP, pos = 0, dir = 1, speed = .9 + tier * .25, raf = 0, last = 0, lock = false;
    const ov = document.createElement('div'); ov.id = 'combat';
    ov.innerHTML = `<div class="cb-box"><div class="cb-head"><b>⚔ 전투</b><span>${name}</span></div>
      <div class="cb-stage"><div class="cb-enemy"><img alt="" src="${enemyImg(who)}"><div class="cb-slash"></div><div class="cb-dmg"></div></div>
        <div class="cb-bars"><div class="cb-hp e"><i></i><span>${name}</span></div><div class="cb-hp p"><i></i><span>${(S && S.name) || '모험가'}</span></div></div></div>
      <div class="cb-meter"><div class="cb-zone g1"></div><div class="cb-zone g2"></div><div class="cb-zone crit"></div><div class="cb-cur"></div></div>
      <button type="button" class="cb-hit">⚔ 베기! <small>Space · 클릭</small></button>
      <div class="cb-log">타이밍을 맞춰 검을 휘둘러라! 가운데 금색이면 치명타.</div></div>`;
    document.body.appendChild(ov);
    const $ = s => ov.querySelector(s), cur = $('.cb-cur'), log = $('.cb-log');
    const bars = () => { $('.cb-hp.e i').style.width = (ehp / EHP * 100) + '%'; $('.cb-hp.p i').style.width = (php / PHP * 100) + '%'; };
    bars();
    function frame(t) { if (!CB.on) return; const dt = last ? Math.min(50, t - last) : 16; last = t; if (!lock) { pos += dir * speed * dt / 1000; if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } cur.style.left = (pos * 100) + '%'; } raf = requestAnimationFrame(frame); }
    raf = requestAnimationFrame(frame);
    function sfx(n) { try { AudioSys.sfx(n); } catch (e) {} }
    function hit() {
      if (lock || !CB.on) return; lock = true;
      const d = Math.abs(pos - .5); let dmg = 0, msg;
      if (d < .06) { dmg = 2; msg = '치명타! 검이 번쩍인다!'; } else if (d < .2) { dmg = 1; msg = '명중!'; }
      const en = $('.cb-enemy');
      if (dmg) { ehp = Math.max(0, ehp - dmg); sfx('hit'); en.classList.remove('hurt'); void en.offsetWidth; en.classList.add('hurt'); $('.cb-slash').classList.remove('on'); void en.offsetWidth; $('.cb-slash').classList.add('on'); const dm = $('.cb-dmg'); dm.textContent = '-' + dmg; dm.classList.remove('on'); void dm.offsetWidth; dm.classList.add('on'); }
      else { php = Math.max(0, php - 1); msg = `빗나갔다! ${name}의 반격!`; sfx('fail'); ov.classList.remove('shake'); void ov.offsetWidth; ov.classList.add('shake'); }
      log.textContent = msg; bars();
      setTimeout(() => {
        if (ehp <= 0) return end(true); if (php <= 0) return end(false);
        speed *= 1.08; lock = false;
      }, 520);
    }
    function key(e) { if (e.code === 'Space' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); hit(); } }
    function end(win) {
      CB.on = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', key, true);
      log.textContent = win ? `${name}을(를) 물리쳤다!` : '쓰러졌다… 정신을 차려 보니 물러나 있었다.'; sfx(win ? 'level' : 'fail');
      ov.classList.add(win ? 'win' : 'lose');
      setTimeout(() => { ov.remove(); done(win); }, 900);
    }
    $('.cb-hit').addEventListener('click', e => { e.stopPropagation(); hit(); });
    ov.addEventListener('pointerdown', e => { if (e.target === ov) hit(); });
    document.addEventListener('keydown', key, true);
  }
  window.swordCombat = combat;
  if (typeof quizTurn === 'function') {
    const _qt = quizTurn;
    window.quizTurn = quizTurn = function (o) {
      if (!isNormalMode()) return _qt.apply(this, arguments);
      o = o || {};
      const head = (o.head || '').replace(/\n+$/, '');
      return { who: o.who, obj: o.obj || 'sign', title: o.title, sub: o.sub, svg: o.svg, mood: 'angry', noIgnore: true,
        desc: `${head ? head + '\n' : ''}<b>⚔ 싸움이 벌어진다!</b>\n<span class="ex">💡 움직이는 표시가 가운데에 올 때 「베기」. 금색이면 치명타.</span>`,
        choices: [{ t: '검을 뽑는다', tag: '⚔ 전투', run: () => { setTimeout(() => combat(o, win => { let nt = null; try { nt = o.after ? o.after(win) : null; } catch (e) { console.warn(e); } if (nt) openTurn(nt); }), 60); return null; } },
          { t: '물러선다', kind: 'ignore', run: () => { try { const nt = o.after ? o.after(false) : null; return nt; } catch (e) { return null; } } }] };
    };
  }

  // 대사창: 열기 전에 글을 바꿔 둔다 (타자 효과로 한 글자씩 나오므로)
  if (typeof openTurn === 'function') {
    const _ot = openTurn;
    window.openTurn = openTurn = function (turn) {
      if (isNormalMode() && turn && typeof turn === 'object' && !turn._mc) {
        turn._mc = true;
        ['desc', 'title', 'sub'].forEach(k => { if (typeof turn[k] === 'string') turn[k] = convHTML(turn[k]); });
        if (Array.isArray(turn.choices)) turn.choices.forEach(c => { if (c) { if (typeof c.t === 'string') c.t = convStr(c.t); if (typeof c.tag === 'string') c.tag = convStr(c.tag); } });
        if (Array.isArray(turn.fx)) turn.fx = turn.fx.map(x => typeof x === 'string' ? convStr(x) : x);
      }
      return _ot.apply(this, arguments);
    };
  }
  if (typeof toast === 'function') { const _to = toast; window.toast = toast = function (m) { const a = [...arguments]; if (isNormalMode() && typeof a[0] === 'string') a[0] = convStr(a[0]); return _to.apply(this, a); }; }

  // ---------------------------------------------------------------- 상태 바뀔 때
  let lastMode = null;
  setInterval(() => {
    const m = (typeof S !== 'undefined' && S) ? S.mode || 'stat' : null; if (m === lastMode) return; lastMode = m;
    document.body.dataset.mode = m || '';
    renameMaps(); watch();
  }, 700);

  // ---------------------------------------------------------------- 스타일
  const st = document.createElement('style');
  st.textContent = `
  #mode-pick { margin: 10px 0 4px; } #mode-pick .mp-lab { font: 800 12px 'Galmuri11', sans-serif; color: inherit; margin-bottom: 6px; } #mode-pick .mp-lab small { opacity: .65; font-weight: 600; }
  #mode-pick .mp-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  #mode-pick button { display: flex; flex-direction: column; gap: 3px; align-items: flex-start; text-align: left; cursor: pointer; border: 0; padding: 8px 10px; background: rgba(255,255,255,.55); color: #3a2a1a; box-shadow: 0 0 0 2px rgba(80,50,20,.3); font-family: 'Galmuri11', sans-serif; }
  #mode-pick button b { font-size: 12.5px; font-weight: 900; } #mode-pick button span { font-size: 10.5px; line-height: 1.45; opacity: .8; }
  #mode-pick button.on { background: #fff3c8; box-shadow: 0 0 0 2px #c9852a, 0 0 0 4px rgba(201,133,42,.25); }
  body[data-mode="normal"] #dlg-calc, body[data-mode="normal"] .peek-btn, body[data-mode="normal"] [data-act="formula"] { display: none !important; }
  #combat { position: fixed; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 45%, rgba(40,10,20,.55), rgba(6,3,10,.86)); }
  #combat .cb-box { width: min(460px, 92vw); padding: 16px 18px 14px; background: #1a1222; color: #f2e6c8; font-family: 'Galmuri11', sans-serif; box-shadow: 0 0 0 3px #0a0612, 0 0 0 6px #b83a3a, 0 0 0 9px #0a0612, 0 20px 50px rgba(0,0,0,.6); }
  #combat .cb-head { display: flex; justify-content: space-between; align-items: baseline; font-size: 13px; } #combat .cb-head b { color: #ff8a6a; font-size: 15px; letter-spacing: .06em; }
  #combat .cb-stage { display: grid; grid-template-columns: 130px 1fr; gap: 12px; align-items: center; margin: 10px 0; }
  #combat .cb-enemy { position: relative; height: 120px; display: flex; align-items: flex-end; justify-content: center; background: radial-gradient(ellipse at 50% 92%, rgba(0,0,0,.45) 0 28%, transparent 30%); }
  #combat .cb-enemy img { height: 108px; image-rendering: pixelated; filter: drop-shadow(0 2px 0 #000); }
  #combat .cb-enemy.hurt img { animation: cbHurt .35s steps(2) 1; }
  @keyframes cbHurt { 0%, 100% { transform: none; filter: none; } 50% { transform: translateX(6px); filter: brightness(3) saturate(0); } }
  #combat .cb-slash { position: absolute; inset: 10px 0 0; pointer-events: none; opacity: 0; background: linear-gradient(130deg, transparent 42%, #fff 48%, #ffe27a 50%, transparent 56%); }
  #combat .cb-slash.on { animation: cbSlash .28s ease-out 1; } @keyframes cbSlash { 0% { opacity: 1; clip-path: inset(0 100% 0 0); } 60% { opacity: 1; clip-path: inset(0 0 0 0); } 100% { opacity: 0; } }
  #combat .cb-dmg { position: absolute; top: 4px; right: 8px; font: 900 22px 'Galmuri11', sans-serif; color: #ffe27a; text-shadow: 2px 2px #6a1a1a; opacity: 0; }
  #combat .cb-dmg.on { animation: cbDmg .6s ease-out 1; } @keyframes cbDmg { 0% { opacity: 1; transform: translateY(6px) scale(1.4); } 100% { opacity: 0; transform: translateY(-18px); } }
  #combat .cb-bars { display: flex; flex-direction: column; gap: 10px; }
  #combat .cb-hp { position: relative; height: 18px; background: #0a0612; box-shadow: 0 0 0 2px #5a4a6a; } #combat .cb-hp i { position: absolute; inset: 2px auto 2px 2px; width: 100%; max-width: calc(100% - 4px); transition: width .3s steps(4); }
  #combat .cb-hp.e i { background: linear-gradient(180deg, #ff8a6a 0 40%, #c83a3a 40%); } #combat .cb-hp.p i { background: linear-gradient(180deg, #8af08a 0 40%, #3aa84a 40%); }
  #combat .cb-hp span { position: relative; z-index: 1; display: block; padding: 0 6px; font: 800 10.5px/18px 'Galmuri11', sans-serif; color: #fff; text-shadow: 1px 1px #000; }
  #combat .cb-meter { position: relative; height: 22px; margin: 6px 0 10px; background: #2a2236; box-shadow: 0 0 0 2px #0a0612, 0 0 0 4px #8a7a9a; }
  #combat .cb-zone { position: absolute; top: 0; bottom: 0; } #combat .cb-zone.g1 { left: 30%; width: 40%; background: #3a7a4a; } #combat .cb-zone.g2 { left: 40%; width: 20%; background: #4aa85a; } #combat .cb-zone.crit { left: 44%; width: 12%; background: #ffd84a; }
  #combat .cb-cur { position: absolute; top: -5px; bottom: -5px; width: 4px; margin-left: -2px; background: #fff; box-shadow: 0 0 0 1px #000, 0 0 8px #fff; }
  #combat .cb-hit { width: 100%; padding: 10px; border: 0; cursor: pointer; background: linear-gradient(180deg, #ff7a5a, #c83a3a); color: #fff; font: 900 16px 'Galmuri11', sans-serif; box-shadow: 0 4px 0 #6a1a1a; text-shadow: 1px 1px #6a1a1a; }
  #combat .cb-hit small { font-size: 10px; opacity: .8; margin-left: 6px; } #combat .cb-hit:active { transform: translateY(3px); box-shadow: 0 1px 0 #6a1a1a; }
  #combat .cb-log { margin-top: 8px; min-height: 1.6em; font-size: 12px; text-align: center; color: #e8dcff; }
  #combat.shake .cb-box { animation: cbShake .3s steps(3) 1; } @keyframes cbShake { 33% { transform: translate(-6px, 2px); } 66% { transform: translate(5px, -2px); } }
  #combat.win .cb-box { box-shadow: 0 0 0 3px #0a0612, 0 0 0 6px #ffd84a, 0 0 0 9px #0a0612, 0 0 40px rgba(255,216,74,.5); } #combat.lose .cb-box { filter: grayscale(.7); }
  @media (max-height: 480px) { #combat .cb-stage { grid-template-columns: 96px 1fr; margin: 4px 0; } #combat .cb-enemy { height: 84px; } #combat .cb-enemy img { height: 76px; } #combat .cb-box { padding: 10px 14px; } }`;
  document.head.appendChild(st);
})();
