// =========================================================================
// 📊 학습 진도 — 퀘스트 창에서 「퀘스트 / 학습 진도」를 전환
//  · 장별로 「푼 문제 / 준비된 문제」를 한눈에
//  · 문제 = 퀴즈 + 개념 확인 문제, 표지판 = 읽은 개념 석판, 카드 = 모은 마법카드
// =========================================================================
(function () {
  const CH = [
    { ch: 7, n: '통계적 추정', col: '#6a4ad0' },
    { ch: 8, n: '가설검정', col: '#c0405a' },
    { ch: 9, n: '범주형 자료분석', col: '#2f9a7a' },
    { ch: 10, n: '두 변수 자료 탐구', col: '#c99a1e' }
  ];
  let mode = 'quest';
  try { mode = localStorage.getItem('belesta_qmode') === 'learn' ? 'learn' : 'quest'; } catch (e) {}

  function stats(ch) {
    const solved = (S && S.solvedQ) || {}, read = (S && S.read) || {}, cards = (S && S.cards) || {};
    const qs = QUIZ.filter(q => q.ch === ch && !q.gen);
    const quiz = qs.filter(q => !/^cq_/.test(q.id)), con = qs.filter(q => /^cq_/.test(q.id));
    const les = typeof LESSONS !== 'undefined' ? Object.keys(LESSONS).filter(k => LESSONS[k] && LESSONS[k].ch === ch) : [];
    const cds = typeof CARDS !== 'undefined' ? CARDS.filter(c => c.ch === ch) : [];
    return {
      q: [quiz.filter(q => solved[q.id]).length, quiz.length],
      c: [con.filter(q => solved[q.id]).length, con.length],
      s: [les.filter(k => read[k]).length, les.length],
      k: [cds.filter(c => cards[c.id]).length, cds.length]
    };
  }
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const bar = (lab, v, col) => v[1] ? `<div class="lp-mini"><span class="lp-lab">${lab}</span><span class="lp-track"><i style="width:${pct(v[0], v[1])}%;background:${col}"></i></span><b>${v[0]}<small>/${v[1]}</small></b></div>` : '';
  const ring = (p, col) => `<svg class="lp-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(59,42,32,.12)" stroke-width="4"/>${p ? `<circle cx="18" cy="18" r="15.5" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(p / 100 * 97.4).toFixed(1)} 97.4" transform="rotate(-90 18 18)"/>` : ""}<text x="18" y="21.5" text-anchor="middle">${p}</text></svg>`;

  function learnHTML() {
    const rows = CH.map(o => Object.assign({}, o, stats(o.ch)));
    const tot = rows.reduce((t, r) => [t[0] + r.q[0] + r.c[0], t[1] + r.q[1] + r.c[1]], [0, 0]);
    const totS = rows.reduce((t, r) => [t[0] + r.s[0], t[1] + r.s[1]], [0, 0]);
    const totK = rows.reduce((t, r) => [t[0] + r.k[0], t[1] + r.k[1]], [0, 0]);
    const P = pct(tot[0], tot[1]);
    const weak = rows.filter(r => r.q[1] + r.c[1]).sort((a, b) => pct(a.q[0] + a.c[0], a.q[1] + a.c[1]) - pct(b.q[0] + b.c[0], b.q[1] + b.c[1]))[0];
    const head = `<div class="lp-total">
      <div class="lp-total-top"><div><div class="lp-k">전체 학습도</div><div class="lp-big">${tot[0]}<small> / ${tot[1]} 문제</small></div></div><div class="lp-pct">${P}<small>%</small></div></div>
      <div class="lp-track lp-track-big">${rows.map(r => `<i style="width:${r.q[1] + r.c[1] ? (r.q[0] + r.c[0]) / tot[1] * 100 : 0}%;background:${r.col}" title="${r.ch}장"></i>`).join('')}</div>
      <div class="lp-sum"><span>📜 표지판 ${totS[0]}/${totS[1]}</span><span>🃏 카드 ${totK[0]}/${totK[1]}</span></div>
    </div>`;
    const cards = rows.map(r => {
      const a = r.q[0] + r.c[0], b = r.q[1] + r.c[1], p = pct(a, b);
      const state = !a ? '시작 전' : p >= 100 ? '완료 ✨' : '진행 중';
      return `<div class="lp-ch" style="--cc:${r.col}">
        ${ring(p, r.col)}
        <div class="lp-body">
          <div class="lp-h"><b>${r.ch}장</b> ${r.n}<span class="lp-st ${p >= 100 ? 'done' : a ? 'on' : ''}">${state}</span></div>
          <div class="lp-count">푼 문제 <b>${a}</b> / ${b}</div>
          ${bar('퀴즈', r.q, r.col)}${bar('개념 확인', r.c, r.col)}${bar('표지판', r.s, r.col)}${bar('카드', r.k, r.col)}
        </div></div>`;
    }).join('');
    const tip = weak && pct(weak.q[0] + weak.c[0], weak.q[1] + weak.c[1]) < 100
      ? `<div class="lp-tip">💡 지금 가장 덜 푼 장은 <b>${weak.ch}장 ${weak.n}</b>. 돌발 퀴즈 · NPC 시험 · 표지판 확인 문제로 채워 보자.</div>` : '';
    return head + `<div class="lp-grid">${cards}</div>` + tip;
  }

  function seg() {
    return `<div class="lp-seg" role="tablist"><button data-lpm="quest" class="${mode === 'quest' ? 'on' : ''}">📜 퀘스트</button><button data-lpm="learn" class="${mode === 'learn' ? 'on' : ''}">📊 학습 진도</button></div>`;
  }

  const baseOpen = openPanel;
  openPanel = function (kind) {
    const r = baseOpen.apply(this, arguments);
    if (kind !== 'quest' || !panelOpen) return r;
    const body = document.getElementById('panel-body'), title = document.getElementById('panel-title');
    if (mode === 'learn') { title.textContent = '📊 학습 진도'; body.innerHTML = learnHTML(); }
    body.insertAdjacentHTML('afterbegin', seg());
    body.querySelectorAll('[data-lpm]').forEach(b => b.onclick = () => {
      if (mode === b.dataset.lpm) return;
      mode = b.dataset.lpm; try { localStorage.setItem('belesta_qmode', mode); } catch (e) {}
      try { AudioSys.sfx('select'); } catch (e) {}
      openPanel('quest');
    });
    return r;
  };
})();
