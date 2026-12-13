/* =========================================================================
 * 벨레스타 연대기 — 메인 퀘스트 제3막 「붉은 꿈」 (story3.js)
 *  · 제2막(벨레스타 순례)을 마치면 피로가 몰려온다 → 침대(여관 · 집)에서 잠을 자야 한다
 *  · 이때 잠들면 「반드시」 다음 날이 👁 환각의 날이 된다 (메인 퀘스트 진행의 일부)
 *      ① 침대에서 잠을 잔다 → ② 텅 빈 광장 분수 앞으로 간다(환영) → ③ 다시 잠들어 꿈에서 깬다
 *      → 다음 날 아무도 기억하지 못하지만, 에스티마만이 옛 기록 이야기를 해 준다 (완료)
 *  · 환각의 날의 이야기 장면은 글자가 덜 깨진다 (읽을 수 있게)
 *  ※ 환영 장면에 인물은 나오지 않는다 (목소리 · 사물만)
 * ========================================================================= */
'use strict';
(function () {
  QUESTS.main3 = { t: '제3막 · 붉은 꿈', type: '메인', giver: '스스로', steps: ['순례의 피로가 몰려온다 — 침대(여관 · 집)에서 잠을 잔다', '아무도 없는 광장 분수 앞으로 가 본다', '다시 잠들어 꿈에서 깨어난다', '꿈 이야기를 에스티마에게 전한다'] };
  const q = () => S && S.quests && S.quests.main3;
  const step = () => { const x = q(); return x && !x.done ? x.step : -1; };
  const halluc = () => !!(S && S.dayEv && S.dayEv.id === 'halluc');

  // 시작: 제2막을 마친 뒤
  setInterval(() => {
    try {
      if (!S || !MAP || q() || dlgOpen || cutOpen || transitioning || window._tutOpen || window._dayCard) return;
      const m2 = S.quests.main2; if (!m2 || !m2.done) return;
      setQ('main3', 0); save();
      openTurn({ obj: 'bed', title: '피로', sub: '메인 퀘스트 제3막', noIgnore: true,
        desc: '순례를 마치고 돌아오는 길. 다리가 천근만근이다.\n성문 앞 돌계단에 앉는 순간 눈꺼풀이 저절로 내려온다. 하품이 세 번 연속 나왔다. 확률로 치면 꽤 드문 일이다.\n\n<span class="ex">📜 제3막 「붉은 꿈」 — 여관이나 집의 침대에서 잠을 자자. (여관 주인에게 방을 빌려도 된다)</span>',
        choices: [{ t: '…오늘은 일찍 자야겠다', run: () => null }] });
    } catch (e) {}
  }, 2500);

  // 잠들기 직전: 제3막 ①이면 다음 날을 환각의 날로 「고정」 / ③이면 평범한 날로
  function beforeSleep() {
    const s = step();
    if (s === 0) { S.dayNext = 'halluc'; S.flags.red_dream = 1; }
    else if (s === 1 || s === 2) { S.dayNext = 'none'; S.flags.red_dream_wake = 1; }
  }
  function afterSleep() {
    const s = step();
    if (s === 0 && S.flags.red_dream) setQ('main3', 1);
    else if ((s === 1 || s === 2) && S.flags.red_dream_wake) setQ('main3', 3);
    try { save(); } catch (e) {}
  }
  if (typeof sleepTillMorning === 'function') {
    const _st = sleepTillMorning;
    window.sleepTillMorning = sleepTillMorning = function () { beforeSleep(); const r = _st.apply(this, arguments); afterSleep(); return r; };
  }
  if (typeof restTurn === 'function') {
    const _rt = restTurn;
    window.restTurn = restTurn = function () {
      const t = _rt.apply(this, arguments);
      try { const c = t.choices && t.choices[0]; if (c && /하룻밤/.test(c.t)) { const r = c.run; c.run = function () { const g = S.gold; beforeSleep(); const res = r.apply(this, arguments); if (S.gold !== g || /너는 공짜/.test(t.desc || '')) afterSleep(); return res; }; } } catch (e) {}
      return t;
    };
  }
  // (예지 자판기로 다른 날을 사 두어도, 잠드는 순간 환각의 날로 덮어쓴다)

  // ② 환각의 날, 텅 빈 광장 분수 앞
  setInterval(() => {
    try {
      if (step() !== 1 || !halluc() || !MAP || MAP.id !== 'town' || dlgOpen || cutOpen || transitioning || window._dayCard) return;
      const m = MAPS.town; if (Math.abs(PLAYER.x - m.cx) + Math.abs(PLAYER.y - m.cy) > 4) return;
      setQ('main3', 2); save();
      openTurn({ obj: 'water', title: '붉은 분수', sub: '…', hzKeep: true, noIgnore: true,
        desc: '분수가 멈춰 있다. 물 대신 붉은 것이 고여 있다.\n수면에 비친 하늘에는 별이 하나도 없다. 표지판들은 전부 같은 숫자를 가리킨다. <b>σ → ∞</b>.\n\n어디선가 목소리가 들린다. 사람인지, 바람인지 모르겠다.\n「…셋이 끝내 한자리에 앉지 못하면, 흩어짐은 끝까지 퍼진다. 그날 평균은 아무것도 말하지 않는다. 모두가 「보통」에서 사라진다.」\n\n분수 난간에 누군가 칼로 새긴 글씨가 있다. <b>「312년 · 대분산 전쟁」</b>.\n\n분수 바닥에서 무언가 반짝인다. 깨진 주사위 하나. 눈이 전부 <b>?</b> 이다.\n\n<span class="ex">📜 침대로 돌아가 다시 잠들면 깨어날 수 있을 것 같다.</span>',
        choices: [{ t: '깨진 주사위를 주워 든다', run: () => ({ obj: 'dice', title: '?', hzKeep: true, noIgnore: true, desc: '주사위가 손 안에서 모래처럼 부서진다. 손바닥에 남은 건 숫자 하나. <b>0.05</b>.\n…무슨 뜻일까. 일단 잠을 자야 한다.', choices: [{ t: '침대로 돌아간다', run: () => null }] }) },
          { t: '뒤돌아 침대로 간다', run: () => null }] });
    } catch (e) {}
  }, 1200);

  // ④ 다음 날: 아무도 기억하지 못한다 · 에스티마에게 말하면 완료
  setInterval(() => {
    try {
      if (step() !== 3 || halluc() || dlgOpen || cutOpen || transitioning || window._dayCard || !MAP) return;
      if (!S.flags.red_dream_hint) { S.flags.red_dream_hint = 1; toast('📜 꿈 이야기… 추정의 대현자 에스티마라면 뭔가 알지도 모른다.'); try { window.MSGR && MSGR.push('estima', '…밤새 뒤척였다는 얼굴이구나. 탑으로 오너라. 이야기를 들어 주마.', 'meet'); } catch (e) {} }
    } catch (e) {}
  }, 3000);
  // 에스티마에게 말을 걸면
  if (typeof openTurn === 'function') {
    const _ot = openTurn;
    window.openTurn = openTurn = function (t) {
      try {
        const dlg = document.getElementById('dlg'); if (dlg) dlg.classList.toggle('hz-keep', !!(t && t.hzKeep));
        if (t && t.who === 'estima' && step() === 3 && !t._red) {
          const f = applyFx({ focus: 3, gold: 50 });
          doneQ('main3'); save();
          return _ot.call(this, { who: 'estima', mood: 'sly', _red: true, noIgnore: true, fx: f,
            desc: '「붉은 바닥, 텅 빈 거리, 무너진 지붕… 그리고 σ가 끝없이 커지는 표지판이라. 마을 아이들이 「붉은 날」이라 부르는 괴담 그대로구나.」\n에스티마가 낡은 연감을 펼친다.\n「다들 어제는 평범한 하루였다고 하지? 맞다. 어제는 평범했다. 너만 다른 표본을 본 게야.」\n\n「소문이 아니었던 게지. 내 서재의 「미래 연감」에 그날이 적혀 있다. 벨레스타력 312년, 세 학파가 「진짜 평균」을 두고 칼을 뽑은 해 — <b>대분산 전쟁</b>. 너는 그 전쟁이 끝난 뒤의 벨레스타를 본 게야.」\n\n「미래가 가끔 문틈으로 새어 들어온다. 그게 붉은 날이다. 아직 막을 수 있다는 뜻이기도 하지. 손에 남은 0.05는… 아마 문을 여는 열쇠의 숫자겠지.」\n\n<span class="ex">✅ 제3막 「붉은 꿈」 완료 — 봉인문은 이제 더 미룰 수 없다.</span>',
            choices: [{ t: '「…꿈이 아니었던 것 같아요」', run: () => null }, { t: '고개를 끄덕인다', run: () => null }] });
        }
      } catch (e) { console.warn('[story3]', e); }
      return _ot.apply(this, arguments);
    };
  }
  window.STORY3 = { step };
})();
