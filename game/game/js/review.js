/* =========================================================================
 * 벨레스타 연대기 — 📚 복습 이벤트 (review.js)
 *  걷다 보면 가끔 누군가(혹은 무언가)가 튀어나와, 전에 본 개념을 「아주 쉽게 + 이상하게」 복습시킨다.
 *   ① 「X 기억나?」 → ② 기억나면 바로 O/X 한 문제, 가물가물하면 30초 복습(한 줄 요약 · 쉬운 비유 · 예 · 이상한 암기법) 뒤 O/X
 *   ③ 맞히면 골드 + 가끔 집중력. 같은 개념만 반복되지 않게, 덜 복습한 개념부터 고른다.
 *  돌발 이벤트 목록(EVENTS)에 끼워 넣는다 → 120~250걸음에 한 번꼴로 후보가 된다.
 * ========================================================================= */
'use strict';
const REVIEW_HOSTS = [
  { who: 'pigeon', where: m => m.theme === 'town', intro: c => `푸드덕! 피존 2세가 머리 위에 착지한다.\n「구구. 복습 시간이오. 에빙하우스 선생 말로는 사람은 하루 만에 절반 넘게 까먹는다지. 그대, 『${c}』 기억하오? 기억 못 하면 머리에 둥지를 틀겠소.」` },
  { who: 'infinity', where: m => m.theme === 'town', intro: c => `쿵! 무한대 씨가 가로등에 머리를 부딪히며 나타난다.\n「복습은 무한히 반복해야 해. …일단 한 번만 하자. 『${c}』, 기억나?」` },
  { who: 'nurungji', where: () => true, intro: c => `누룽지가 쪽지를 입에 물고 총총 다가온다.\n쪽지: 「『${c}』 기억나냥? 모르면 오늘 츄르 없다냥.」\n(누룽지가 당신을 빤히 본다.)` },
  { who: 'pebble', where: m => m.theme === 'forest' || m.theme === 'town', intro: c => `길가의 돌멩이가 말을 건다.\n「……………」\n(3분 뒤)\n「……『${c}』. 기억해?」` },
  { who: 'skelly', where: m => m.theme === 'dungeon' || m.theme === 'cave', intro: c => `덜그럭덜그럭! 스켈리가 갈비뼈를 두드리며 튀어나온다.\n「난 살은 다 빠졌지만 개념은 살이 붙어 있지! 『${c}』 기억해? 못 하면 나처럼 뼈만 남는다!」` },
  { who: 'toby', where: m => m.theme === 'interior' || m.theme === 'town', intro: c => `「선배애애!」 견습생 토비가 책을 와르르 쏟으며 달려온다.\n「내일 쪽지 시험인데요, 『${c}』가 뭐였죠? 같이 복습해 주세요!」` }
];
// 이상한 암기법 (개념 이름을 넣어서)
const REVIEW_MNEMO = [
  t => `『${t}』를 세 번 외치고 한 바퀴 돌면 오래 기억난다. (과학적 근거: 없음)`,
  t => `오늘 밤 꿈에 『${t}』가 나와서 「나 잊지 마」라고 할 예정이다.`,
  t => `『${t}』를 노래로 만들어 봐. 음은 아무거나. 이웃이 싫어할 수 있다.`,
  t => `손바닥에 『${t}』라고 적고 손을 씻지 않는다. (권장하지 않음)`,
  t => `『${t}』 = 오늘의 운세 키워드. 행운의 색은 신뢰구간 파랑.`,
  t => `비둘기에게 『${t}』를 설명해 봐. 비둘기가 끄덕이면 이해한 거다. 안 끄덕이면 비둘기 탓.`
];
const REVIEW_WIN = ['「…정답.」 상대가 감동해서 박수를 친다. 짝. 짝. 짝.', '정답! 머릿속에서 신경세포 하나가 「오예」 하고 춤춘다.', '정답이다. 망각곡선이 아쉬운 듯 아래로 내려간다.', '맞혔다! 어디선가 팡파레(입으로 낸 소리)가 들린다.'];
const REVIEW_LOSE = ['땡! 하지만 틀린 순간이 제일 잘 외워지는 순간이래.', '아깝다. 뇌가 ‘아 그거였지’ 하고 다시 저장 중…', '틀렸다. 괜찮아, 원래 복습은 틀리라고 하는 거야.'];
if (typeof ACHS !== 'undefined') { ACHS.review1 = ['복습은 사랑', '복습 이벤트에서 처음 맞혔다']; ACHS.review10 = ['망각곡선을 거스른 자', '복습 이벤트에서 10번 맞혔다']; }

const rvPick = a => a[Math.random() * a.length | 0];
const rvFirst = d => (String(d).match(/^[^.!?]*[.!?]/) || [d])[0].trim();
function reviewSeen() {
  if (!S || typeof HUB_CONCEPTS === 'undefined') return [];
  const names = new Set();
  try { if (typeof readConceptSet === 'function') readConceptSet().forEach(t => names.add(t)); } catch (e) {}
  try { Object.keys(S.solvedQ || {}).forEach(id => { const q = QUIZ.find(x => x.id === id); if (q && typeof conceptsFor === 'function') conceptsFor(q).forEach(c => names.add(c.t)); }); } catch (e) {}
  return HUB_CONCEPTS.filter(c => names.has(c.t));
}
function reviewReady(m) { return S && (S.steps || 0) >= (S.reviewNext || 120) && REVIEW_HOSTS.some(h => h.where(m) && NPCS[h.who]) && reviewSeen().length > 0; }
function reviewEvent() {
  const seen = reviewSeen(); if (!seen.length) return false;
  S.reviewCnt = S.reviewCnt || {};
  // 덜 복습한 개념 우선 (같은 횟수면 무작위)
  const minN = Math.min(...seen.map(c => S.reviewCnt[c.t] || 0));
  const c = rvPick(seen.filter(x => (S.reviewCnt[x.t] || 0) === minN));
  const hosts = REVIEW_HOSTS.filter(h => h.where(MAP) && NPCS[h.who]); const h = rvPick(hosts);
  S.reviewNext = (S.steps || 0) + 120 + (Math.random() * 130 | 0);
  S.reviewCnt[c.t] = (S.reviewCnt[c.t] || 0) + 1;
  popEvent([], () => reviewIntro(c, h));
  return true;
}
function reviewIntro(c, h) {
  return { who: h.who, mood: 'smile', desc: `<span class="rv-badge">📚 복습 이벤트</span>\n${h.intro(c.t)}`,
    choices: [
      { t: '「당연하지!」 (바로 O/X 문제)', kind: 'quiz', run: () => reviewOX(c, h, false) },
      { t: '「가물가물…」 (30초 복습 먼저)', kind: 'friendly', run: () => reviewLesson(c, h) },
      { t: '못 들은 척 지나간다', kind: 'ignore', run: () => ({ who: h.who, mood: 'sad', desc: `${NPCS[h.who].n}의 시선이 등에 꽂힌다.\n「…망각곡선은 너를 기다려 주지 않아.」`, choices: [] }) }
    ] };
}
function reviewLesson(c, h) {
  const ez = typeof easyFor === 'function' ? easyFor({ q: c.t, a: c.t, ex: c.d, concept: c.t }) : null;
  const body = `<div class="rv-card"><div class="rv-h"><b>30초 복습</b> · ${esc(c.t)} <i>${c.ch}장</i></div>`
    + `<div class="rv-row"><span class="rv-k">한 줄 요약</span><span>${esc(rvFirst(c.d))}</span></div>`
    + (ez ? `<div class="rv-row"><span class="rv-k">쉽게 말하면</span><span>${esc(ez.x.split('\n')[0])}</span></div>` : '')
    + (c.e ? `<div class="rv-row"><span class="rv-k">예시</span><span>${esc(c.e)}</span></div>` : '')
    + `<div class="rv-row rv-silly"><span class="rv-k">이상한 암기법</span><span>${esc(rvPick(REVIEW_MNEMO)(c.t))}</span></div></div>`;
  return { who: h.who, mood: 'smile', desc: body, choices: [{ t: '좋아, O/X 문제 내 봐!', kind: 'quiz', run: () => reviewOX(c, h, true) }, { t: '오늘은 여기까지', kind: 'ignore', run: () => null }] };
}
// O/X: 반은 진짜 설명, 반은 다른 개념의 설명을 슬쩍 바꿔치기
function reviewOX(c, h, studied) {
  const others = HUB_CONCEPTS.filter(o => o !== c && o.ch === c.ch && !rvFirst(o.d).includes(c.t.replace(/\s*\(.*\)/, '')));
  const truth = !others.length || Math.random() < .5;
  const o = truth ? c : rvPick(others);
  const stmt = rvFirst(o.d);
  const judge = pickO => {
    const ok = pickO === truth;
    const lines = [];
    if (ok) { const g = studied ? 4 : 7; S.gold += g; lines.push(`🪙 +${g}`); S.reviewWin = (S.reviewWin || 0) + 1; if (S.reviewWin === 1) ach('review1'); if (S.reviewWin === 10) ach('review10'); if (S.reviewWin % 3 === 0) { S.focus = (S.focus || 0) + 1; lines.push('🎯 집중력 +1 (3번 맞힐 때마다)'); } AudioSys.sfx('ok'); }
    else AudioSys.sfx('fail');
    syncHUD(); save();
    const why = truth ? `이 설명은 진짜 『${c.t}』의 설명이 맞아.` : `이건 『${o.t}』의 설명이야. 『${c.t}』는 → ${rvFirst(c.d)}`;
    return { who: h.who, mood: ok ? 'happy' : 'sly', fx: lines,
      desc: `<b>${ok ? '⭕ ' + rvPick(REVIEW_WIN) : '❌ ' + rvPick(REVIEW_LOSE)}</b>\n<span class="ex">${esc(why)}</span>`,
      choices: [{ t: '고마워, 다음에 또!', kind: 'friendly', run: () => null }] };
  };
  return { who: h.who, mood: 'sly', isQuiz: true, casual: true,
    desc: `<span class="rv-badge">O / X</span>\n『${esc(c.t)}』에 대한 설명으로 맞으면 O, 틀리면 X!\n\n<div class="rv-stmt">${esc(stmt)}</div>`,
    choices: [{ t: '⭕ 맞다', kind: 'quiz', run: () => judge(true) }, { t: '❌ 틀리다', kind: 'quiz', run: () => judge(false) }] };
}
if (typeof EVENTS !== 'undefined') EVENTS.push({ w: 5, where: m => reviewReady(m), run: () => reviewEvent() });
