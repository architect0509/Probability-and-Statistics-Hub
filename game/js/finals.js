/* =========================================================================
 * 벨레스타 연대기 — ⭐ 기말 별 (finals.js)
 *  · 기말 시험 대비 문제(확통허브 study.html 의 ⭐ 표시 문제와 같은 문제)를 「기말 별」로 모은다
 *      7장 객관식 1, 3, 8, 12, 15 · 8장 객관식 5, 7, 11, 13, 14 · 9장 객관식 6, 8, 10, 13, 14 · 10장 주관식 5-(1)
 *    (10장 자료 4번 example 은 원문 자료를 받으면 추가 — 아래 FINALS_TODO)
 *  · 이 별을 모두 모으는 것(= 이 문제를 모두 풀 수 있게 되는 것)이 게임의 최종 목표
 *  · 별 문제는 평소 문제에도 섞여 나오고, 벨폰 「⭐ 기말 별」 앱 · 위쪽 ⭐ 표시에서 바로 도전할 수 있다
 *  · 일반 모드에서도 별 도전은 전투로 바뀌지 않고 실제 문제가 나온다
 * ========================================================================= */
'use strict';
(function () {
  const F = [
    { id: 'fin7_1', ch: 7, lab: '7장 객관식 1번', t: '모평균의 95% 신뢰구간 (σ를 알 때)',
      q: '음료 비중은 표준편차 σ = 0.021 인 정규분포를 따른다. 100병을 임의추출했더니 평균이 1.022였다. 모평균 μ의 95% 신뢰구간은? (z₀.₀₂₅ = 1.96)',
      a: '1.0179 ≤ μ ≤ 1.0261', w: ['1.0185 ≤ μ ≤ 1.0255', '0.9808 ≤ μ ≤ 1.0632'],
      s: ['σ를 알므로 Z 사용, 95% → z = 1.96', 'SE = 0.021 / √100 = 0.0021', '오차한계 = 1.96 × 0.0021 ≈ 0.0041', '1.022 ± 0.0041 → 1.0179 ≤ μ ≤ 1.0261 (교재 보기: 1.017 ~ 1.027)'], f: 'x̄ ± 1.96·σ/√n' },
    { id: 'fin7_3', ch: 7, lab: '7장 객관식 3번', t: '여론조사 지지율의 신뢰구간',
      q: '유권자 1000명 중 430명이 A 후보를 지지했다. 지지율 p의 95% 신뢰구간은? (z₀.₀₂₅ = 1.96, √(0.43 × 0.57 / 1000) ≈ 0.0157)',
      a: '약 0.399 ≤ p ≤ 0.461', w: ['약 0.404 ≤ p ≤ 0.456', '약 0.390 ≤ p ≤ 0.470'],
      s: ['p̂ = 430/1000 = 0.43', 'SE = √(0.43 × 0.57 / 1000) ≈ 0.0157', '오차한계 = 1.96 × 0.0157 ≈ 0.0307', '0.43 ± 0.0307 → 약 0.399 ~ 0.461'], f: 'p̂ ± 1.96·√(p̂(1−p̂)/n)' },
    { id: 'fin7_8', ch: 7, lab: '7장 객관식 8번', t: '모비율의 신뢰구간과 오차한계',
      q: '학생 100명 중 30명이 아침을 거른다고 답했다. 아침을 거르는 비율 p의 95% 신뢰구간은? (z₀.₀₂₅ = 1.96, √(0.3 × 0.7 / 100) ≈ 0.0458)',
      a: '약 0.210 ≤ p ≤ 0.390', w: ['약 0.225 ≤ p ≤ 0.375', '약 0.259 ≤ p ≤ 0.341'],
      s: ['p̂ = 30/100 = 0.30', 'SE = √(0.3 × 0.7 / 100) ≈ 0.0458', '오차한계 = 1.96 × 0.0458 ≈ 0.0898', '0.30 ± 0.0898 → 약 0.210 ~ 0.390'], f: 'p̂ ± 1.96·√(p̂(1−p̂)/n)' },
    { id: 'fin7_12', ch: 7, lab: '7장 객관식 12번', t: '두 공장 불량률 차의 신뢰구간',
      q: 'A공장 1000개 중 72개, B공장 800개 중 28개가 불량이었다. 불량률 차 pA − pB 의 95% 신뢰구간은? (z₀.₀₂₅ = 1.96, 표준오차 ≈ 0.01044)',
      a: '약 [0.0165, 0.0575]', w: ['약 [0.0198, 0.0542]', '약 [−0.0205, 0.0205]'],
      s: ['p̂A = 0.072, p̂B = 0.035 → 차 0.037', 'SE = √(0.072·0.928/1000 + 0.035·0.965/800) ≈ 0.01044', '오차한계 = 1.96 × 0.01044 ≈ 0.0205', '0.037 ± 0.0205 → [0.0165, 0.0575]. 0을 포함하지 않으니 A공장 불량률이 더 높다'], f: '(p̂A − p̂B) ± 1.96·√(p̂A q̂A/nA + p̂B q̂B/nB)' },
    { id: 'fin7_15', ch: 7, lab: '7장 객관식 15번', t: '소표본의 90% 신뢰한계',
      q: '부품 10개로 표본평균 x̄, 표본표준편차 s를 얻었다. 모분산을 모를 때 모평균의 90% 신뢰한계는? (tₖ(c): 자유도 k, 오른쪽 꼬리 넓이 c · t₉(0.05) = 1.833, t₉(0.10) = 1.383, t₁₀(0.05) = 1.812)',
      a: 'x̄ ± t₉(0.05)·s/√n', w: ['x̄ ± t₉(0.10)·s/√n', 'x̄ ± t₁₀(0.05)·s/√n'],
      s: ['소표본 + 모분산 모름 → t분포, 자유도 n − 1 = 9', '90% → 양쪽 꼬리 5%씩 → t₉(0.05) = 1.833', '신뢰한계: x̄ ± t₉(0.05)·s/√n'], f: 'x̄ ± t(n−1)(α/2)·s/√n' },
    { id: 'fin8_5', ch: 8, lab: '8장 객관식 5번', t: '소표본 t검정의 판정',
      q: '새 학습법 효과를 우측 t검정했다. 검정통계량 t = 1.55, 유의수준 5% 임계값이 1.7163일 때 옳은 결론은?',
      a: '귀무가설이 채택된다', w: ['H₀을 기각한다', '학습법의 효과가 있다고 판단한다'],
      s: ['우측검정 기각역: t > 1.7163', '1.55 < 1.7163 → 기각역 밖', '귀무가설 채택 (효과가 있다고 말할 근거 부족)'], f: 't > t(α) 이면 기각' },
    { id: 'fin8_7', ch: 8, lab: '8장 객관식 7번', t: '타이어 수명 주장의 좌측검정',
      q: '타이어 평균 수명이 28000km 이상이라는 주장. 100개 평균 26600km, σ = 7000km. 유의수준 5%와 1%에서의 결론은? (z₀.₀₅ = 1.645, z₀.₀₁ = 2.33)',
      a: '5%에서는 기각, 1%에서는 채택', w: ['5%와 1% 모두에서 H₀ 기각', '5%와 1% 모두에서 H₀ 채택'],
      s: ['H₀: μ ≥ 28000, H₁: μ < 28000 (좌측검정)', 'Z = (26600 − 28000) / (7000/√100) = −2.0', '5%: −2.0 < −1.645 → 기각', '1%: −2.0 > −2.33 → 채택'], f: 'Z = (x̄ − μ₀)/(σ/√n)' },
    { id: 'fin8_11', ch: 8, lab: '8장 객관식 11번', t: '검정통계량과 임계값 비교',
      q: '양측검정에서 검정통계량 Zc 와 임계값 Z₀ 사이에 |Zc| < |Z₀| 가 성립했다. 옳은 결론은?',
      a: 'H₀을 기각하지 않는다', w: ['H₀을 기각한다', 'H₁을 채택한다'],
      s: ['양측검정 기각역: |Z| > |Z₀|', '|Zc| < |Z₀| → 채택역 안', 'H₀을 기각하지 않는다'], f: '|Z| > z(α/2) 이면 기각' },
    { id: 'fin8_13', ch: 8, lab: '8장 객관식 13번', t: '두 지역 평균 몸무게 차의 우측검정',
      q: 'A지역 남성 50명 평균 68.2kg(표준편차 2.5), B지역 50명 평균 67.5kg(표준편차 2.8). A가 B보다 무겁다고 할 수 있는지 5%와 1%에서 검정한 결론은? (z₀.₀₅ = 1.645, z₀.₀₁ = 2.33)',
      a: 'Z ≈ 1.32 → 두 유의수준 모두 H₀ 채택', w: ['Z ≈ 1.32 → 5%에서만 H₀ 기각', 'Z ≈ 2.64 → 두 유의수준 모두 H₀ 기각'],
      s: ['H₀: μ₁ = μ₂, H₁: μ₁ > μ₂ (우측검정)', 'SE = √(2.5²/50 + 2.8²/50) ≈ 0.531', 'Z = 0.7 / 0.531 ≈ 1.32', '1.32 < 1.645, 1.32 < 2.33 → 둘 다 채택 (더 무겁다고 볼 수 없다)'], f: 'Z = (x̄₁ − x̄₂)/√(s₁²/n₁ + s₂²/n₂)' },
    { id: 'fin8_14', ch: 8, lab: '8장 객관식 14번', t: '두 브랜드 건전지 수명의 양측검정',
      q: 'A 건전지 60개 평균 350시간(표준편차 40), B 65개 평균 362시간(표준편차 30). 평균 수명에 차이가 있는지 유의수준 5%로 검정한 결론은? (z₀.₀₂₅ = 1.96, z₀.₀₅ = 1.645)',
      a: '|Z| ≈ 1.885 < 1.96 → 차이가 있다고 볼 수 없다', w: ['|Z| ≈ 1.885 > 1.645 → 차이가 있다', '|Z| ≈ 2.40 > 1.96 → 차이가 있다'],
      s: ['H₀: μ₁ = μ₂, H₁: μ₁ ≠ μ₂ (양측)', 'SE = √(1600/60 + 900/65) ≈ 6.365', '|Z| = 12 / 6.365 ≈ 1.885', '1.885 < 1.96 → H₀ 채택'], f: 'Z = (x̄₁ − x̄₂)/√(s₁²/n₁ + s₂²/n₂)' },
    { id: 'fin9_6', ch: 9, lab: '9장 객관식 6번', t: '2×2 분할표의 자유도',
      q: '2 × 2 분할표에 대한 χ²-검정의 자유도는?',
      a: '1', w: ['2', '4'],
      s: ['분할표 자유도 = (행 − 1)(열 − 1)', '(2 − 1)(2 − 1) = 1'], f: '자유도 = (r − 1)(c − 1)' },
    { id: 'fin9_8', ch: 9, lab: '9장 객관식 8번', t: '의복 디자인 선호도의 적합도 검정',
      q: '100명이 디자인 A~E 중 하나씩 골랐더니 35, 20, 10, 20, 15명이었다. 선호도 차이를 5%로 검정할 때 (χ²₀.₀₅(4) = 9.49) 옳은 것은?',
      a: 'χ² = 17.5, 차이가 있다', w: ['χ² = 17.5, 차이가 없다', 'χ² = 3.5, 차이가 없다'],
      s: ['기대도수 = 100 × 0.2 = 20', '차이 15, 0, −10, 0, −5 → 제곱합 350', 'χ² = 350 / 20 = 17.5, 자유도 4', '17.5 > 9.49 → H₀ 기각 (차이가 있다)'], f: 'χ² = Σ(O − E)²/E' },
    { id: 'fin9_10', ch: 9, lab: '9장 객관식 10번', t: '세 범주의 카이제곱 통계량',
      q: '사탕 A, B, C를 150명에게 고르게 했더니 50, 47, 53명이 골랐다. 선호가 같다는 귀무가설에 대한 χ² 값은? (χ² = Σ(관측 − 기대)² / 기대)',
      a: '0.36', w: ['0.12', '18'],
      s: ['기대도수 = 150 / 3 = 50', '(0² + 3² + 3²) / 50 = 18 / 50', 'χ² = 0.36'], f: 'χ² = Σ(O − E)²/E' },
    { id: 'fin9_13', ch: 9, lab: '9장 객관식 13번', t: '정당선호도와 투표 여부의 독립성',
      q: '유권자 1275명(투표함 975명, 선호도 약함 431명)을 선호도 3단계 × 투표 여부로 나눈 분할표. χ² = 60.56, p값 < 0.0001. 옳은 것은? (χ²₀.₀₁(2) = 9.21)',
      a: '「약함·투표함」 기대도수는 약 329.6이다', w: ['자유도는 6이다', '유의수준 1%에서는 H₀을 기각할 수 없다'],
      s: ['자유도 (3 − 1)(2 − 1) = 2 → 6 아님', 'p값이 매우 작으니 1%에서도 기각 → 독립 아님', '기대도수 = 431 × 975 / 1275 ≈ 329.6 → 옳음'], f: 'E = 행합 × 열합 / 전체' },
    { id: 'fin9_14', ch: 9, lab: '9장 객관식 14번', t: '50대 남자의 결혼상태 비율',
      q: '50대 남자 100명 결혼상태: 기혼 58, 미혼 9, 이혼 18, 사별 8, 별거 7. 비율이 모두 같은지 5%로 검정할 때 (χ²₀.₀₅(4) = 9.488) 옳은 것은?',
      a: 'χ² = 94.1, 귀무가설을 기각한다', w: ['χ² = 94.1, 귀무가설을 기각하지 않는다', 'χ² = 4.71, 귀무가설을 기각하지 않는다'],
      s: ['기대도수 = 100 / 5 = 20', '(38² + 11² + 2² + 12² + 13²) / 20 = 1882 / 20 = 94.1', '94.1 > 9.488 → 기각'], f: 'χ² = Σ(O − E)²/E' },
    { id: 'fin10_5', ch: 10, lab: '10장 주관식 5-(1)', t: '최소제곱 회귀직선 구하기',
      q: 'x = 1, 2, 3, 4, 5 일 때 y = 2, 4, 3, 5, 5 이다. 최소제곱 회귀직선 ŷ = b₀ + b₁x 는? (Σxy = 64, Σx² = 55)',
      a: 'ŷ = 1.7 + 0.7x', w: ['ŷ = 0.7 + 1.7x', 'ŷ = 3.8 + 0.7x'],
      s: ['x̄ = 3, ȳ = 3.8, Σxy = 64, Σx² = 55', 'b₁ = (64 − 5·3·3.8) / (55 − 5·9) = 7 / 10 = 0.7', 'b₀ = 3.8 − 0.7 × 3 = 1.7', 'ŷ = 1.7 + 0.7x'], f: 'b₁ = Sxy/Sxx, b₀ = ȳ − b₁x̄' }
  ];
  // 아직 원문이 없는 문제: 10장 자료 4번의 example (자료를 받으면 위 F에 추가)
  window.FINALS_TODO = ['10장 자료 4번 example'];

  F.forEach(p => {
    p.star = true; p.only = false;
    p.ex = p.s.join(' → ');
    if (typeof QUIZ !== 'undefined' && !QUIZ.some(x => x.id === p.id)) QUIZ.push({ id: p.id, ch: p.ch, q: p.q, a: p.a, w: p.w, ex: p.ex, star: true, lab: p.lab });
    if (typeof QUIZ_HELP !== 'undefined') QUIZ_HELP[p.id] = { f: p.f, s: p.s };
  });
  const qOf = id => (typeof QUIZ !== 'undefined' && QUIZ.find(x => x.id === id)) || null;
  const got = id => !!(typeof S !== 'undefined' && S && S.solvedQ && S.solvedQ[id]);
  const count = () => F.filter(p => got(p.id)).length;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // 평소 문제에도 별 문제가 섞여 나온다 (그 장의 아직 못 푼 별 문제가 있으면 35%)
  if (typeof pickQuiz === 'function') {
    const _pq = pickQuiz;
    window.pickQuiz = pickQuiz = function (ch) {
      try { if (S && Math.random() < .35) { const pool = F.filter(p => (!ch || p.ch === ch) && !got(p.id)); if (pool.length) return qOf(pool[Math.floor(Math.random() * pool.length)].id) || _pq(ch); } } catch (e) {}
      return _pq(ch);
    };
  }
  // 문제 창에 ⭐ 표시 + 별을 처음 풀면 축하
  let baseQT = null;
  if (typeof quizTurn === 'function') {
    const _qt = quizTurn;
    baseQT = window.quizTurn = quizTurn = function (o) {
      const before = new Set(F.filter(p => got(p.id)).map(p => p.id));
      const oo = Object.assign({}, o);
      if (o && typeof o.after === 'function') oo.after = function (ok, q) {
        const r = o.after.apply(this, arguments);
        try { if (ok && q && q.star && !before.has(q.id)) setTimeout(() => celebrate(q), 400); } catch (e) {}
        return r;
      };
      const t = _qt.call(this, oo);
      try { const q = t && t.help && t.help.q; if (q && q.star) t.desc = `<div class="qstar">⭐ 기말 대비 · ${esc(q.lab || '')}</div>` + t.desc; } catch (e) {}
      return t;
    };
  }
  function celebrate(q) {
    const n = count();
    try { AudioSys.sfx('coin'); } catch (e) {}
    try { if (typeof applyFx === 'function') applyFx({ gold: 30 }); } catch (e) {}
    toast(`⭐ 기말 별 획득! ${q.lab} · ${n} / ${F.length} (+30G)`);
    chip(true);
    if (n >= F.length && !(S.flags && S.flags.finals_all)) {
      S.flags.finals_all = true; try { save(); } catch (e) {}
      setTimeout(() => { if (typeof openTurn === 'function') openTurn({ obj: 'star', title: '🎓 기말의 별 모두 모음!', sub: '벨레스타 연대기 · 최종 목표 달성', noIgnore: true,
        desc: `밤하늘에 별 ${F.length}개가 한꺼번에 떠오른다. 광장 분수가 처음으로 <b>위에서 아래로</b> 떨어진다.\n\n기말 시험 대비 문제를 전부 풀어 냈다. 이제 신뢰구간도, 검정도, 카이제곱도, 회귀직선도 두렵지 않다.\n\n<span class="ex">🎉 축하해요! 이 문제들을 모두 풀 수 있게 되는 것이 이 게임의 목표였어요. 시험 전날 별 지도에서 한 번 더 복습해 보세요.</span>`,
        fx: applyFx({ gold: 300, item: 'potion' }), choices: [{ t: '⭐ 별 지도 보기', run: () => { setTimeout(openBoard, 200); return null; } }, { t: '모험을 계속한다', run: () => null }] }); }, 1600);
    }
  }
  // 별 도전: 일반 모드에서도 실제 문제 (전투로 바꾸지 않는다)
  function challenge(id) {
    const q = qOf(id); if (!q || !baseQT) return;
    try { if (window.PHONE_API && document.querySelector('#phone.on')) { const c = document.querySelector('#phone .ph-closebtn'); if (c) c.click(); } } catch (e) {}
    setTimeout(() => openTurn(baseQT({ q, obj: 'star', title: '⭐ 기말 별 도전', sub: q.lab, head: '', after: ok => ({ obj: 'star', noIgnore: true, title: ok ? '⭐ 정답!' : '☆ 아쉬워요', sub: q.lab,
      desc: ok ? `별이 반짝인다. <b>${esc(q.lab)}</b> 정복!` : '해설을 읽고 다시 도전해 보자. 별은 도망가지 않는다.',
      choices: [{ t: '⭐ 별 지도로', run: () => { setTimeout(openBoard, 200); return null; } }, { t: '닫기', run: () => null }] }) })), 250);
  }
  // ⭐ 별 지도 (벨폰 앱)
  function openBoard() {
    if (!window.PHONE_API || !window.PHONE_API.subPage) return;
    if (!document.querySelector('#phone.on') && typeof window.openPhone === 'function') window.openPhone({ instant: true, silent: true });
    const n = count();
    const head = { html: `<div class="fs-head"><b>⭐ 기말 별 ${n} / ${F.length}</b><span>이 문제들을 모두 풀 수 있게 되는 것이 게임의 목표!</span><i style="--p:${Math.round(n / F.length * 100)}%"></i></div>`, lock: true };
    const rows = [7, 8, 9, 10].flatMap(ch => F.filter(p => p.ch === ch).map(p => ({ html: `<span class="fs-row ${got(p.id) ? 'on' : ''}"><em>${got(p.id) ? '⭐' : '☆'}</em><span><b>${esc(p.lab)}</b><small>${esc(p.t)}</small></span><u>${got(p.id) ? '다시 풀기' : '도전'}</u></span>`, run: () => challenge(p.id) })));
    const todo = (window.FINALS_TODO || []).map(t => ({ html: `<span class="fs-row todo"><em>…</em><span><b>${esc(t)}</b><small>문제 준비 중</small></span></span>`, lock: true }));
    window.PHONE_API.subPage('⭐ 기말 별', [head].concat(rows, todo));
  }
  window.PHONE_EXT = Object.assign(window.PHONE_EXT || {}, { _star: openBoard });
  window.FINALS = { list: F, count, left: () => { const k = F.length - count(); return k > 0 ? '' : '✓'; }, openBoard, challenge };

  // 위쪽 표시 「⭐ 3/16」
  function chip(pulse) {
    const box = document.querySelector('#hud .topbar .locbox'); if (!box || typeof S === 'undefined' || !S) return;
    let el = box.querySelector('.finstar'); if (!el) { el = document.createElement('button'); el.type = 'button'; el.className = 'finstar'; el.title = '기말 별: 이 문제들을 모두 푸는 것이 게임의 목표'; el.onclick = e => { e.stopPropagation(); openBoard(); }; box.appendChild(el); }
    const t = `⭐ 기말 별 ${count()}/${F.length}`; if (el.textContent !== t) el.textContent = t;
    if (pulse) { el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse'); }
  }
  setInterval(() => { try { chip(); } catch (e) {} }, 2000);

  // 퀘스트 창 맨 위: 최종 목표
  if (typeof openPanel === 'function') {
    const _op = openPanel;
    window.openPanel = openPanel = function (kind) {
      const r = _op.apply(this, arguments);
      try { if (kind === 'quest') { const b = document.getElementById('panel-body'); if (b && !b.querySelector('.fs-goal')) { const n = count(); b.insertAdjacentHTML('afterbegin', `<button type="button" class="fs-goal"><b>🎯 최종 목표 · 기말 별 모으기 ${n} / ${F.length}</b><small>7~10장 기말 대비 문제를 모두 풀 수 있게 되기</small><i style="--p:${Math.round(n / F.length * 100)}%"></i></button>`); b.querySelector('.fs-goal').onclick = () => { if (typeof closePanel === 'function') closePanel(); setTimeout(openBoard, 120); }; } } } catch (e) {}
      return r;
    };
  }

  // 튜토리얼에 「게임의 목표」 한 장
  if (typeof TUTORIAL !== 'undefined' && !TUTORIAL.some(p => p.ui === 'star')) TUTORIAL.splice(1, 0, { i: '⭐', ui: 'star', t: '게임의 목표: 기말 별', b: `기말 시험 대비 문제 ${F.length}개가 「기말 별」이에요. 문제를 풀다 보면 ⭐ 표시가 붙은 문제가 나오고, 맞히면 별을 얻어요. 별을 모두 모으는 것, 곧 이 문제들을 전부 풀 수 있게 되는 것이 이 게임의 목표예요.`, k: [['⭐ 위쪽 표시', '모은 별 수 · 누르면 별 지도'], ['📱 벨폰 → ⭐ 기말 별', '원하는 문제에 바로 도전'], ['📜 퀘스트 창', '최종 목표 진행도']] });
  if (typeof tutUI === 'function') {
    const _tu = tutUI;
    window.tutUI = tutUI = function (k) {
      if (k !== 'star') return _tu.apply(this, arguments);
      return `<div class="tw"><div class="tw-t">⭐ 기말 별 3 / ${F.length}</div><div class="tw-qs">${F.slice(0, 4).map((p, i) => `<div><b>${i < 3 ? '⭐' : '☆'} ${esc(p.lab)}</b><small>${esc(p.t)}</small></div>`).join('')}</div></div>`;
    };
  }

  const st = document.createElement('style');
  st.textContent = `
  .qstar { display: inline-block; margin: 0 0 6px; padding: 2px 10px; border-radius: 3px; font: 900 12px/1.6 'Galmuri11', sans-serif; color: #3a2208; background: linear-gradient(180deg, #fff2a0, #f0b43a); box-shadow: 0 0 0 1px #8a5a10; }
  #hud .topbar .locbox .finstar { display: inline-flex; margin: 5px 0 0 4px; padding: 2px 8px; border: 0; border-radius: 3px; cursor: pointer; font: 900 11px/1.5 'Galmuri11', sans-serif; color: #3a2208; background: linear-gradient(180deg, #fff2a0, #f0b43a); box-shadow: 0 0 0 1px #8a5a10; }
  #hud .topbar .locbox .finstar.pulse { animation: fsPulse .9s ease-out 2; } @keyframes fsPulse { 50% { transform: scale(1.18); box-shadow: 0 0 0 1px #8a5a10, 0 0 16px #ffe14a; } }
  #phone .fs-head { display: flex; flex-direction: column; gap: 3px; width: 100%; text-align: left; } #phone .fs-head b { font-size: 14px; } #phone .fs-head span { font-size: 11px; opacity: .8; }
  #phone .fs-head i, .fs-goal i { display: block; height: 7px; border-radius: 4px; background: linear-gradient(90deg, #f0b43a var(--p), rgba(0,0,0,.12) var(--p)); margin-top: 3px; }
  #phone .fs-row { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; } #phone .fs-row em { font-style: normal; font-size: 18px; width: 22px; text-align: center; }
  #phone .fs-row > span { flex: 1; min-width: 0; display: flex; flex-direction: column; } #phone .fs-row small { font-size: 10.5px; opacity: .75; }
  #phone .fs-row u { text-decoration: none; font: 900 11px 'Galmuri11', sans-serif; padding: 3px 10px; border-radius: 10px; background: #fff2a0; color: #6a4210; box-shadow: 0 0 0 1px #c8902a; white-space: nowrap; }
  #phone .fs-row.on u { background: #e8f4ff; color: #2a5a8a; box-shadow: 0 0 0 1px #8ab0d8; } #phone .fs-row.todo { opacity: .6; }
  .fs-goal { display: flex; flex-direction: column; gap: 2px; width: 100%; text-align: left; margin: 0 0 10px; padding: 9px 12px; border: 0; border-radius: 6px; cursor: pointer; background: linear-gradient(180deg, #fff6c8, #f6dc8a); color: #3a2208; box-shadow: inset 0 0 0 2px #c8902a; font-family: 'Galmuri11', sans-serif; }
  .fs-goal b { font-size: 13px; } .fs-goal small { font-size: 11px; opacity: .8; }`;
  document.head.appendChild(st);
})();
