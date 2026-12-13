/* =========================================================================
 * 벨레스타 연대기 — 벨폰 메신저 (messenger.js)
 *  · 한 번 말을 건 인물은 메신저 친구 목록에 저장된다
 *  · 시간 · 진행도 · 장소에 따라 친구가 성격대로 메시지를 보낸다
 *      📘 확통 개념 팁 · 💬 잡담 · 😂 농담 · 📍 약속(그 장소에 가면 작은 보상)
 *  · 메신저 앱: 대화 목록 → 말풍선 대화방 (빠른 답장)
 *  · 새 메시지: 오른쪽 위에 팝업이 「뾰롱」 소리와 함께 미끄러져 들어왔다가 사라진다
 *  ※ 프로필 사진은 제공된 인물 일러스트(portraitHTML)만 쓴다. 없으면 이름 첫 글자.
 * ========================================================================= */
'use strict';
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const met = id => !!(S && S.flags && S.flags['met_' + id]);
  const signs = () => (S && S.read ? Object.keys(S.read).length : 0);
  const clk = () => gameClock();
  const here = id => !!(MAP && MAP.id === id);
  const rg = k => !!(S && S.rg && S.rg[k]);
  const fl = k => !!(S && S.flags && S.flags[k]);
  const nm = id => (NPCS[id] && NPCS[id].n) || id;
  const PN = () => (S && S.name) || '모험가';
  const M = () => { S.msgr = S.msgr || { th: {}, sent: {}, meets: {}, last: 0 }; return S.msgr; };

  // ---------------------------------------------------------------- 메시지
  // kind: tip(개념) · chat(잡담) · joke(농담) · meet(약속)
  const MSGS = [
    // 브루노 — 무뚝뚝한 남문 경비대장
    { id: 'br_night', from: 'bruno', kind: 'chat', when: () => clk().hh >= 21 || clk().hh < 4, text: '야간 순찰 중이다. 밤엔 편향단이 자주 나온다. 좁은 골목 말고 넓은 길로 다녀라.' },
    { id: 'br_n1', from: 'bruno', kind: 'tip', when: () => signs() >= 4, text: () => `표지판 ${signs()}개째라며. 경비대 첫날 배우는 거 하나 알려 주지. 「보초 한 명 말만 믿지 마라.」 표본이 1이면 아무것도 모르는 거다.` },
    { id: 'br_meet', from: 'bruno', kind: 'meet', when: () => clk().n >= 1, meet: { map: 'town', near: 'south', reward: { gold: 15 } }, text: '시간 날 때 남문 초소 앞으로 와라. 순찰하다 주운 게 있는데, 네 거 같다.' },
    // 모아 할멈 — 분수 관리인, 다정함
    { id: 'moa_coin', from: 'moa', kind: 'tip', when: () => true, text: '오늘 분수에서 건진 동전이 3, 5, 4, 0, 8개였단다. 평균은 4개. 그런데 0개인 날이 있었다는 것도 꼭 기억해 두렴. 평균만 보면 그날이 안 보여.' },
    { id: 'moa_eat', from: 'moa', kind: 'chat', when: () => clk().hh >= 11 && clk().hh <= 13, text: '점심은 먹었니? 공부도 좋지만 배고프면 표준편차도 두 배로 어렵게 느껴진단다. 허허.' },
    // 마르타 — 여관 주인, 시원시원
    { id: 'ma_ci', from: 'marta', kind: 'tip', when: () => signs() >= 6, text: '우리 여관 이름이 왜 「신뢰구간 95%」냐고 다들 묻더라. 같은 방법으로 구간을 100번 만들면 그중 95번쯤은 참값을 품는다는 뜻이야. 「이번 구간이 95% 확률로 맞다」가 아니라!' },
    { id: 'ma_meet', from: 'marta', kind: 'meet', when: () => clk().hh >= 17, meet: { map: 'inn1', reward: { hp: 99 } }, text: '저녁 스튜 한 그릇 남았어. 여관 1층으로 와. 공짜는 오늘만이다.' },
    // 고드릭 — 취한 모험가
    { id: 'go_joke', from: 'godric', kind: 'joke', when: () => true, text: '딸꾹. 상자한테 손가락 두 번 물렸어. 표본 크기 2… 이걸로 「모든 상자는 문다」고 일반화하면 안 되겠지? …근데 무서운 건 무서운 거야.' },
    // 리라 — 음유시인
    { id: 'ly_song', from: 'lyra', kind: 'joke', when: () => true, text: '새 노래 첫 소절 들어 볼래? ♪ 한 사람 키는 들쭉날쭉~ 백 사람 평균은 꿋꿋해~ ♪ …제목은 「큰수의 법칙」이야.' },
    // 사이라 — 점술가
    { id: 'sa_luck', from: 'saira', kind: 'joke', when: () => clk().hh < 11, text: '오늘의 운세: 동전을 던지면 앞면이 나올 확률은 1/2. …어제도 똑같았다고? 그게 바로 「독립」이란다.' },
    // 레온 — 견습 기사
    { id: 'le_train', from: 'leon', kind: 'chat', when: () => true, text: '오늘 검술 연습 열 번 중 일곱 번 성공했어요! 성공률 0.7… 근데 기사단장님이 열 번은 표본이 작대요. 백 번 더 하래요. 😭' },
    // 오웬 — 게시판 서기
    { id: 'ow_board', from: 'owen', kind: 'chat', when: () => clk().n >= 1, text: '게시판에 새 글이 붙었어요. 「잃어버린 고양이 찾습니다」 「편향단 목격 제보 받습니다」… 오늘도 바쁘네요.' },
    // 에스티마 — 추정의 대현자
    { id: 'es_pe', from: 'estima', kind: 'tip', when: () => signs() >= 3, text: '점추정은 과녁에 화살 하나를 쏘는 일, 구간추정은 그물을 던지는 일이란다. 그물은 넓을수록 잘 잡히지만, 너무 넓으면 「어딘가에 있다」는 말밖에 못 하지.' },
    { id: 'es_meet', from: 'estima', kind: 'meet', when: () => signs() >= 8, meet: { map: 'tower2', reward: { focus: 1 } }, text: '추정의 탑 2층 천문대로 올라오너라. 별 하나를 같이 재 보자꾸나.' },
    // 토비 — 견습생
    { id: 'to_star', from: 'toby', kind: 'joke', when: () => clk().hh >= 20, text: '별을 세다가 졸았어요. 깨어 보니 셌던 걸 다시 셌대요. 이게 「복원추출」인가요…?' },
    // 몬테 — 도서관장
    { id: 'mo_lln', from: 'monte', kind: 'tip', when: () => signs() >= 5, text: '주사위를 6번 던지면 1이 한 번도 안 나올 수도 있지. 하지만 6000번 던지면 1이 나온 비율은 1/6 근처로 모인다네. 이것이 큰수의 법칙이야.' },
    { id: 'mo_meet', from: 'monte', kind: 'meet', when: () => clk().n >= 2, meet: { map: 'lib1', reward: { gold: 10 } }, text: '대도서관에 새 책이 들어왔네. 반납 기한 넘긴 책 정리 좀 도와주면 사례하지.' },
    // 민지 — 벼락치기 학생
    { id: 'mi_sdse', from: 'minji', kind: 'tip', when: () => true, text: '내일 시험인데 표준편차랑 표준오차 헷갈려서 정리함!!\n표준편차(SD) = 자료 하나하나가 퍼진 정도\n표준오차(SE) = 표본평균이 표본마다 흔들리는 정도 = σ/√n\n맞지?? 맞다고 해줘ㅠ' },
    { id: 'mi_late', from: 'minji', kind: 'chat', when: () => clk().hh >= 23 || clk().hh < 3, text: '새벽인데 아직 안 잠ㅋㅋ 카페인 3잔째… 이 정도면 내 심박수 분포가 오른쪽으로 치우쳤을 듯' },
    // 키아라 — 연금술사
    { id: 'ki_meet', from: 'kiara', kind: 'meet', when: () => clk().n >= 1, meet: { map: 'alch1', reward: { item: 'potion' } }, text: '실험 결과 나왔어! 대조군이랑 처리군 비교했는데 차이가 있대. 연금술 공방으로 와 봐, 샘플 하나 줄게.' },
    { id: 'ki_ctrl', from: 'kiara', kind: 'tip', when: () => signs() >= 7, text: '약이 효과 있는지 보려면 「약 먹은 쪽」만 보면 안 돼. 안 먹은 대조군이랑 비교해야지. 안 그러면 그냥 시간이 지나서 나은 걸 수도 있잖아?' },
    // 볼칸 — 대장장이
    { id: 'vo_var', from: 'volkan', kind: 'tip', when: () => true, text: '칼날 두께 평균이 10mm라고 명검이 아니다. 9mm, 11mm 들쭉날쭉하면 부러진다. 대장장이는 평균보다 「분산」을 본다.' },
    // 세레나 — 사제
    { id: 'se_bell', from: 'serena', kind: 'chat', when: () => clk().hh >= 17 && clk().hh <= 20, text: '저녁 종이 울리는 시간이에요. 열세 번째 종소리를 들으면 소원을 빌어 보세요. …증거는 없지만, 해 볼 만하잖아요?' },
    // 카테고리아 — 범주 상회 길드장
    { id: 'ca_chi', from: 'categoria', kind: 'tip', when: () => signs() >= 6, text: '상회 장부 팁: 「빨강 30, 파랑 50, 초록 20」처럼 개수로 세는 자료가 범주형이야. 기대한 개수와 실제 개수가 얼마나 다른지 볼 때 카이제곱을 쓰지.' },
    { id: 'ca_meet', from: 'categoria', kind: 'meet', when: () => clk().n >= 2, meet: { map: 'guild', reward: { gold: 20 } }, text: '범주 상회에 물건 들어왔어. 단골 할인해 줄 테니 들러.' },
    // 실바 · 피오 — 숲
    { id: 'si_samp', from: 'silva', kind: 'tip', when: () => true, text: '숲의 새를 셀 때 입구 근처만 세면 안 돼. 숲 깊은 곳에 사는 새가 빠지니까. 고르게 퍼진 지점에서 무작위로 세야 해.' },
    { id: 'si_meet', from: 'silva', kind: 'meet', when: () => clk().hh < 10, meet: { map: 'forest', reward: { focus: 1 } }, text: '아침 숲 공기가 좋아. 속삭이는 숲으로 와. 새 발자국 같이 세자.' },
    { id: 'fa_joke', from: 'fairy', kind: 'joke', when: () => true, text: '버섯 고리 안에 버섯이 몇 개냐고? 매번 세는데 매번 달라! 내가 세는 동안 자라거든. 이게 바로 「측정 오차」야, 히히.' },
    // 감리 — 드워프 광부
    { id: 'ga_ore', from: 'gamli', kind: 'chat', when: () => true, text: '광석 백 개 캐서 무게를 쟀다. 대부분 비슷한데 하나가 열 배 무겁더군. 금덩이일까, 이상치일까? …금덩이였다. 이상치라고 버리지 마라.' },
    // 스켈리 — 수다쟁이 해골
    { id: 'sk_joke', from: 'skelly', kind: 'joke', when: () => true, text: '해골 농담 하나. 우리 해골들 키의 표준편차는 0이야. …왜냐고? 다들 뼈대가 똑같거든! 딸깍딸깍.' },
    // 파이엘 · 엘레나 · 프라임 — 숫자 덕후들
    { id: 'pi_joke', from: 'pielle', kind: 'joke', when: () => true, text: 'π는 3.14159…로 끝없이 이어집니다. 우리 교단의 회의도 끝없이 이어집니다. 그래서 신도가 셋입니다.' },
    { id: 'el_e', from: 'elena', kind: 'chat', when: () => true, text: 'e ≈ 2.71828… 이자가 계속 계속 붙는 극한에서 나오는 수예요. 아름답지 않나요? …왜 다들 피하시죠?' },
    { id: 'pr_joke', from: 'prime', kind: 'joke', when: () => true, text: '오늘 받은 메시지 수: 7. 소수다. 기분 좋다. 답장하면 8이 되니까 하지 마.' },
    // 그레고리 — 표본 수집가
    { id: 'gr_bias', from: 'gregory', kind: 'tip', when: () => signs() >= 4, text: '고백할게요. 제 표본 수집품은 예쁜 돌만 골라 모은 거예요. 그래서 「벨레스타 돌은 다 예쁘다」는 결론이 나왔죠. …이게 바로 편향이래요.' },
    // 박형사 — p-hacking 단속반
    { id: 'pk_ph', from: 'park', kind: 'tip', when: () => signs() >= 8, text: '단속 공지. 원하는 결과가 나올 때까지 자료를 자르고 붙이며 검정을 반복하는 행위, 일명 p-해킹. 스무 번 검정하면 우연히 한 번쯤은 「유의」가 나온다. 적발 시 연행.' },
    // 베이즈 할아버지
    { id: 'ba_prior', from: 'bayes', kind: 'tip', when: () => signs() >= 10, text: '허허, 검사에서 「양성」이 나와도 겁먹지 말게. 그 병이 아주 드물다면, 검사가 꽤 정확해도 실제로 병일 확률은 생각보다 낮을 수 있다네. 처음 확률(사전확률)을 잊지 말게.' },
    // 피존 2세 · 아무 의미 없는 남자
    { id: 'pg_bread', from: 'pigeon', kind: 'chat', when: () => true, text: '구구. 오늘 광장 빵 부스러기 평균 7개. 중앙값 2개. …구구. 누가 빵을 통째로 떨어뜨렸다는 뜻이다.' },
    { id: 'no_none', from: 'nobody', kind: 'joke', when: () => true, text: '.' },
    // 왕성
    { id: 'st_king', from: 'stokas', kind: 'chat', when: () => signs() >= 10, text: () => `서기에게 들었다. 표지판을 ${signs()}개나 읽었다지. …예전 이 나라는 숫자로 사람을 쟀다. 이제는 사람이 숫자를 읽는구나. 고맙다.` },
    { id: 'sg_sigma', from: 'sigma', kind: 'tip', when: () => true, text: 'Σ는 「다 더하라」는 기호입니다. Σx를 n으로 나누면 평균, Σ(x − x̄)²를 n−1로 나누면 표본분산입니다. 왕실 장부는 전부 이걸로 돌아갑니다.' },
    { id: 'vi_garden', from: 'vivian', kind: 'chat', when: () => rg('statueDone'), text: '정원 석상 순서를 맞힌 게 너구나. 20을 빼지 않고 평균을 낸 사람… 고마워. 언니도 기뻐할 거야.' },
    // 새 지역 사람들
    { id: 'ha_lamp', from: 'hans', kind: 'chat', when: () => rg('mistDone'), text: '남쪽 안개숲 등불 셋이 다 켜졌다며? 삼십 년 만이야. 이번엔 내가 끄지 않아도 되겠군.' },
    { id: 'si_sprout', from: 'silva', kind: 'chat', when: () => rg('sproutDone'), text: '죽순 아홉 개가 다 빛났어. 그 신호를 다시 볼 줄은 몰랐네. 대나무숲에 놀러 와.' },
    // 새 친구들 (이벤트 인물)
    { id: 'kg_sig', from: 'ch_kage', kind: 'tip', when: () => true, text: '크큭… 봉인된 오른팔이 속삭인다. 정규분포에선 약 68%가 평균 ±1σ 안에, 약 95%가 ±2σ 안에 잠들어 있다고… 이것이 어둠의 경험법칙이다.' },
    { id: 'je_se', from: 'ch_jei', kind: 'tip', when: () => true, text: '제제이야~ 요오오이 표본 n 네 배로 늘리면 표준오차 절반 되는 거 ㄹㅇ 국룰임. √4 = 2니까. 이거 모르면 간첩 ㅋㅋ' },
    // 편향단 (적이지만 연락처는 남는다)
    { id: 'bi_taunt', from: 'bia', kind: 'joke', when: () => (S.biasN || 0) >= 1, text: '흥, 이번엔 운이 좋았을 뿐이야. 다음엔 네가 좋아하는 표지판만 골라서 보여 주지! …어, 이것도 편향인가?' }
  ];
  // 대본이 없는 친구: 용어 풀이 사전에서 그날의 팁 하나
  function genericFor(id) {
    if (typeof GLOSS === 'undefined' || !GLOSS.length) return null;
    const g = GLOSS[(hash(id) + clk().n) % GLOSS.length];
    const T = [`오늘 배운 거 공유! 「${g.t}」 — ${g.d}`, `갑자기 생각났는데, ${g.t}… ${g.e || g.d}`, `${PN()}, 이거 알아? ${g.t}: ${g.d}`];
    return { id: 'gen_' + id + '_' + clk().n, from: id, kind: 'tip', text: T[hash(id + clk().n) % T.length] };
  }
  function hash(s) { s = String(s); let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  // ---------------------------------------------------------------- 보내기
  function contacts() { return Object.keys(NPCS).filter(id => met(id) && NPCS[id] && !/^g_/.test(id) && NPCS[id].map !== undefined); }
  function stamp() { const c = clk(); return { day: c.ord, hm: c.hm, part: c.part }; }
  function push(from, text, kind, extra) {
    const m = M(); m.th[from] = m.th[from] || [];
    const msg = Object.assign({ who: 'npc', text, kind, at: Date.now(), ...stamp(), read: false }, extra || {});
    m.th[from].push(msg); if (m.th[from].length > 60) m.th[from].splice(0, m.th[from].length - 60);
    return msg;
  }
  function deliver(def) {
    const m = M(); const text = typeof def.text === 'function' ? def.text() : def.text;
    const msg = push(def.from, text, def.kind, def.meet ? { meet: def.id } : null);
    m.sent[def.id] = clk().n; m.last = Date.now();
    if (def.meet) m.meets[def.id] = { from: def.from, map: def.meet.map, near: def.meet.near, reward: def.meet.reward, day: clk().n, done: false };
    popup(def.from, text, def.kind);
    try { save(); } catch (e) {}
    refreshBadges();
    return msg;
  }
  function blocked() { return !S || !MAP || (window.inPuzzleZone && window.inPuzzleZone()) || cutOpen || transitioning || window._elseOn || window._raidOn || window._tutOpen || !flag('met_bruno'); }
  function tick() {
    if (blocked()) return;
    const m = M(), now = Date.now();
    if (!m.boot) { m.boot = now; return; }
    if (now - m.boot < 45000) return;                 // 게임 시작 직후엔 조용히
    if (now - (m.last || 0) < 80000) return;          // 메시지 사이 최소 80초
    if (Math.random() > .5) return;                   // 너무 규칙적이지 않게
    const cs = new Set(contacts()); if (!cs.size) return;
    let pool = MSGS.filter(d => cs.has(d.from) && NPCS[d.from] && !(d.id in m.sent) && safeWhen(d));
    const open = Object.values(m.meets).filter(x => !x.done).length; if (open >= 2) pool = pool.filter(d => d.kind !== 'meet');
    let pick = null;
    if (pool.length) { const w = pool.map(d => d.kind === 'meet' ? 1 : d.kind === 'tip' ? 3 : 2); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) { pick = pool[i]; break; } } pick = pick || pool[0]; }
    else { const ids = [...cs].filter(id => !MSGS.some(d => d.from === id)); if (ids.length && Math.random() < .5) { const id = ids[Math.floor(Math.random() * ids.length)], g = genericFor(id); if (g && !(g.id in m.sent)) pick = g; } }
    if (pick) deliver(pick);
  }
  function safeWhen(d) { try { return !d.when || d.when(); } catch (e) { return false; } }
  setInterval(tick, 6000);

  // ---- 약속 장소 도착 ----
  function checkMeets() {
    if (!S || !MAP) return; const m = M();
    for (const [k, x] of Object.entries(m.meets)) {
      if (x.done) continue;
      if (clk().n - x.day > 3) { x.done = 'missed'; continue; }
      if (MAP.id !== x.map) continue;
      if (x.near === 'south' && !(PLAYER.y > MAP.h - 10)) continue;
      x.done = true;
      const fx = typeof applyFx === 'function' ? applyFx(x.reward || {}) : [];
      if (S.aff) S.aff[x.from] = (S.aff[x.from] !== undefined ? S.aff[x.from] : (NPCS[x.from].aff || 0)) + 1;
      const thanks = { bruno: '왔군. 받아라. …다음부터 물건 흘리고 다니지 마라.', marta: '왔네! 자, 스튜. 뜨거우니까 천천히 먹어.', estima: '왔구나. 저 별의 밝기를 다섯 번 재 보거라. 다섯 값의 평균이 한 번 잰 값보다 믿을 만하단다.', monte: '고맙네. 반납 기한을 넘긴 책이 서른 권… 평균 연체일은 묻지 말게.', kiara: '왔어? 자, 샘플! 부작용은… 아직 표본이 부족해서 몰라.', categoria: '단골 왔다! 이건 할인분이야.', silva: '왔구나. 저기 발자국 보여? 셋, 넷… 같이 세자.' }[x.from] || '와 줘서 고마워!';
      push(x.from, thanks, 'chat'); popup(x.from, thanks, 'chat');
      toast(`📍 약속 장소에 도착했다 · ${nm(x.from)}` + (fx && fx.length ? ' · ' + fx.join(' ') : ''));
      try { save(); } catch (e) {}
      refreshBadges();
    }
  }
  if (typeof loadMap === 'function') { const _lm = loadMap; window.loadMap = loadMap = function () { const r = _lm.apply(this, arguments); setTimeout(() => { try { checkMeets(); } catch (e) {} }, 700); return r; }; }
  setInterval(() => { try { if (!blocked()) checkMeets(); } catch (e) {} }, 3000);

  // ---------------------------------------------------------------- 팝업 (오른쪽 위)
  const pop = document.createElement('div'); pop.id = 'msgpop'; document.body.appendChild(pop);
  const Q = []; let popOn = false;
  function avatar(id, size) {
    let inner = '';
    try { if (typeof portraitHTML === 'function' && NPCS[id]) inner = portraitHTML(id, NPCS[id].look); } catch (e) { inner = ''; }
    if (!inner || /준비 중/.test(inner)) inner = `<span class="mg-ini">${esc(nm(id).slice(0, 1))}</span>`;
    return `<span class="mg-av" style="--av:${size || 36}px">${inner}</span>`;
  }
  const KIND = { tip: '📘', chat: '💬', joke: '😂', meet: '📍' };
  function popup(id, text, kind) { if (S && S.msgrMute) { try { AudioSys.sfx('blip'); } catch (e) {} return; } Q.push([id, text, kind]); if (!popOn) nextPop(); }
  function nextPop() {
    if (!Q.length) { popOn = false; return; }
    if (cutOpen || window._elseOn || (window.inPuzzleZone && window.inPuzzleZone())) { popOn = true; setTimeout(nextPop, 1500); return; }
    popOn = true; const [id, text, kind] = Q.shift();
    pop.innerHTML = `<button class="mp-card" type="button">${avatar(id, 38)}<span class="mp-body"><span class="mp-top"><b>${esc(nm(id))}</b><i>${KIND[kind] || ''} 지금</i></span><span class="mp-text">${esc(text)}</span></span></button>`;
    pop.classList.remove('out'); void pop.offsetWidth; pop.classList.add('on');
    try { AudioSys.sfx('msg'); } catch (e) {}
    pop.querySelector('.mp-card').onclick = () => { hidePop(true); openChat(id); };
    clearTimeout(pop._t); pop._t = setTimeout(() => hidePop(), 4200);
  }
  function hidePop(fast) { clearTimeout(pop._t); pop.classList.add('out'); setTimeout(() => { pop.classList.remove('on', 'out'); nextPop(); }, fast ? 120 : 380); }

  // ---------------------------------------------------------------- 메신저 앱
  function unread() { if (!S || !S.msgr) return 0; let n = 0; for (const k in S.msgr.th) n += S.msgr.th[k].filter(x => x.who === 'npc' && !x.read).length; return n; }
  function refreshBadges() { try { window.PHONE_API && window.PHONE_API.appsRefresh(); } catch (e) {} }
  function subOpen(title) {
    const ph = document.getElementById('phone'); if (!ph) return null;
    if (!ph.classList.contains('on')) { if (typeof window.openPhone === 'function') window.openPhone({ instant: true, silent: true }); }
    if (!ph.classList.contains('on')) return null;
    ph.querySelector('.ph-home').style.display = 'none';
    const sub = ph.querySelector('.ph-sub'); sub.classList.add('on'); sub.querySelector('.ph-title').textContent = title;
    const list = sub.querySelector('.ph-list'); list.classList.add('mg-host'); return list;
  }
  function cleanupHost() { const l = document.querySelector('#phone .ph-list'); if (l) l.classList.remove('mg-host', 'mg-chathost'); }
  function openList() {
    const list = subOpen('💬 메신저'); if (!list) return;
    list.classList.remove('mg-chathost');
    const m = M(), cs = contacts();
    const rows = cs.map(id => { const th = m.th[id] || []; const last = th[th.length - 1]; return { id, last, un: th.filter(x => x.who === 'npc' && !x.read).length, at: last ? last.at : 0 }; })
      .sort((a, b) => (b.un - a.un) || (b.at - a.at) || nm(a.id).localeCompare(nm(b.id)));
    list.innerHTML = `<div class="mg-opts"><span>친구 ${rows.length}명 · 안 읽음 ${unread()}</span><button type="button" class="mg-mute">${S.msgrMute ? '🔕 알림 꺼짐' : '🔔 알림 켜짐'}</button></div><div class="mg-list">${rows.length ? '' : '<div class="mg-empty">아직 친구가 없어요.<br>마을 사람들에게 말을 걸어 보세요!</div>'}${rows.map(r => `<button class="mg-row" type="button" data-id="${r.id}">${avatar(r.id, 40)}<span class="mg-mid"><b>${esc(nm(r.id))}</b><span>${r.last ? esc(r.last.text.split('\n')[0]) : `<i>${esc((NPCS[r.id].title || '').slice(0, 24))}</i>`}</span></span><span class="mg-side">${r.last ? `<small>${r.last.day}일째 ${r.last.hm}</small>` : ''}${r.un ? `<em>${r.un}</em>` : ''}</span></button>`).join('')}</div>`;
    list.querySelector('.mg-mute').onclick = () => { S.msgrMute = !S.msgrMute; try { AudioSys.sfx('tap'); } catch (e) {} save(); openList(); };
    list.querySelectorAll('.mg-row').forEach(b => b.addEventListener('click', () => { try { AudioSys.sfx('tap'); } catch (e) {} openChat(b.dataset.id); }));
  }
  const REPLIES = { tip: ['고마워요! 📘', '아직 어려워요…'], chat: ['ㅎㅎ 그렇군요', '오늘도 수고했어요'], joke: ['ㅋㅋㅋㅋ', '…썰렁해요'], meet: ['곧 갈게요!', '조금 늦을지도요'] };
  const BACK = { tip: ['좋아. 표지판에서 또 보자.', '천천히 해. 한 번에 다 알 필요 없어.'], chat: ['ㅎㅎ', '너도!'], joke: ['헤헤', '…다음엔 더 웃긴 걸로 올게.'], meet: ['기다릴게!', '괜찮아, 천천히 와.'] };
  function openChat(id) {
    const list = subOpen(`💬 ${nm(id)}`); if (!list) return;
    list.classList.add('mg-chathost');
    const m = M(), th = (m.th[id] = m.th[id] || []);
    th.forEach(x => x.read = true);
    const lastNpc = [...th].reverse().find(x => x.who === 'npc');
    const can = lastNpc && !lastNpc.replied;
    let lastDay = null;
    const bubbles = th.map(x => { const day = x.day !== lastDay ? `<div class="mg-day">${x.day}일째</div>` : ''; lastDay = x.day;
      return day + (x.who === 'me' ? `<div class="mg-b me"><small>${x.hm}</small><p>${esc(x.text)}</p></div>` : `<div class="mg-b npc">${avatar(id, 32)}<div><b>${esc(nm(id))}</b><div class="mg-line"><p>${esc(x.text).replace(/\n/g, '<br>')}</p><small>${x.hm}</small></div></div></div>`); }).join('');
    list.innerHTML = `<div class="mg-chat"><div class="mg-top"><button type="button" class="mg-back">‹ 목록</button><span>${esc(NPCS[id].title || '')}</span></div><div class="mg-scroll">${bubbles || '<div class="mg-empty">아직 주고받은 메시지가 없어요.</div>'}</div><div class="mg-input">${can ? (REPLIES[lastNpc.kind] || REPLIES.chat).map((r, i) => `<button type="button" class="mg-q" data-i="${i}">${esc(r)}</button>`).join('') : '<span class="mg-hint">새 메시지가 오면 답장할 수 있어요</span>'}</div></div>`;
    const sc = list.querySelector('.mg-scroll'); sc.scrollTop = sc.scrollHeight;
    list.querySelector('.mg-back').onclick = () => { try { AudioSys.sfx('back'); } catch (e) {} openList(); };
    list.querySelectorAll('.mg-q').forEach(b => b.onclick = () => {
      const i = +b.dataset.i, kind = lastNpc.kind || 'chat'; lastNpc.replied = true;
      th.push({ who: 'me', text: (REPLIES[kind] || REPLIES.chat)[i], at: Date.now(), ...stamp(), read: true });
      try { AudioSys.sfx('tap'); } catch (e) {}
      openChat(id);
      setTimeout(() => { th.push({ who: 'npc', text: (BACK[kind] || BACK.chat)[i], kind: 'chat', at: Date.now(), ...stamp(), read: true, replied: true }); try { AudioSys.sfx('msg'); } catch (e) {} if (document.querySelector('#phone .ph-list.mg-chathost')) openChat(id); try { save(); } catch (e) {} }, 1100);
      if (S.aff) S.aff[id] = (S.aff[id] !== undefined ? S.aff[id] : (NPCS[id].aff || 0)) + (i === 0 ? 1 : 0);
    });
    try { save(); } catch (e) {}
    refreshBadges();
  }
  window.PHONE_EXT = Object.assign(window.PHONE_EXT || {}, { msg: () => openList() });
  // 폰의 다른 화면으로 가면 메신저 전용 꾸밈을 뗀다
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#phone .ph-sub header button')) cleanupHost(); }, true);
  window.MSGR = { unread, openChat, openList, push: (id, text, kind) => { const x = push(id, text, kind || 'chat'); popup(id, text, kind || 'chat'); refreshBadges(); return x; }, _test: { deliver: id => { const d = MSGS.find(x => x.id === id); return d && deliver(d); }, MSGS } };

  // ---------------------------------------------------------------- 스타일
  const st = document.createElement('style');
  st.textContent = `
  #msgpop { position: fixed; right: max(12px, env(safe-area-inset-right)); top: calc(96px + env(safe-area-inset-top)); z-index: 75; pointer-events: none; transform: translateX(calc(100% + 24px)); opacity: 0; }
  #msgpop.on { pointer-events: auto; animation: mpIn .46s cubic-bezier(.2,1.4,.4,1) forwards; }
  #msgpop.on.out { animation: mpOut .36s ease-in forwards; }
  @keyframes mpIn { 0% { transform: translateX(calc(100% + 24px)); opacity: 0; } 70% { opacity: 1; } 100% { transform: none; opacity: 1; } }
  @keyframes mpOut { from { transform: none; opacity: 1; } to { transform: translateY(-10px) scale(.96); opacity: 0; } }
  #msgpop .mp-card { display: flex; gap: 10px; align-items: center; width: min(320px, 78vw); text-align: left; cursor: pointer; border: 0; padding: 10px 12px 10px 10px; border-radius: 14px;
    background: rgba(255,250,232,.97); color: #2a1e30; box-shadow: 0 0 0 1.5px rgba(80,60,20,.25), 0 10px 26px rgba(10,6,20,.35); font-family: 'Galmuri11', sans-serif; }
  #msgpop .mp-card::before { content: ''; position: absolute; left: 0; top: 10px; bottom: 10px; width: 4px; border-radius: 0 3px 3px 0; background: #ffd23a; }
  #msgpop .mp-body { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
  #msgpop .mp-top { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; } #msgpop .mp-top b { font-weight: 900; } #msgpop .mp-top i { font-style: normal; color: #8a7a6a; font-size: 10.5px; white-space: nowrap; }
  #msgpop .mp-text { font-size: 12px; line-height: 1.45; color: #3a2e3a; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; word-break: keep-all; overflow-wrap: anywhere; }
  .mg-av { flex: none; position: relative; width: var(--av); height: var(--av); border-radius: 36%; overflow: hidden; background: #e8dcc8; box-shadow: inset 0 0 0 1.5px rgba(0,0,0,.12); display: inline-flex; align-items: center; justify-content: center; }
  .mg-av > * { width: 100% !important; height: 100% !important; max-width: none !important; margin: 0 !important; border: 0 !important; box-shadow: none !important; }
  .mg-av .dlgpic { background-size: auto 100%; }
  .mg-av .mg-ini { display: flex; align-items: center; justify-content: center; font: 900 calc(var(--av) * .45) 'Galmuri11', sans-serif; color: #fff; background: linear-gradient(160deg, #c8a0f0, #7a5ab8); }
  #phone .ph-list.mg-host { display: block; padding: 0; }
  #phone .mg-list { display: flex; flex-direction: column; }
  #phone .mg-opts { display: flex; justify-content: space-between; align-items: center; padding: 6px 12px; font: 700 10.5px 'Galmuri11', sans-serif; color: #4a5a70; background: rgba(255,255,255,.5); }
  #phone .mg-mute { border: 0; border-radius: 10px; padding: 3px 9px; background: #fff; color: #0a4a8a; font: 800 10.5px 'Galmuri11', sans-serif; cursor: pointer; box-shadow: 0 0 0 1px rgba(10,74,138,.35); }
  #phone .mg-row { display: flex; align-items: center; gap: 10px; width: 100%; text-align: left; border: 0; background: rgba(255,255,255,.75); padding: 8px 12px; cursor: pointer; border-bottom: 1px solid rgba(20,60,110,.1); font-family: 'Galmuri11', sans-serif; color: #12345a; }
  #phone .mg-row:hover { background: #fff; }
  #phone .mg-mid { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; } #phone .mg-mid b { font-size: 12.5px; font-weight: 900; }
  #phone .mg-mid span { font-size: 11px; color: #5a6a80; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #phone .mg-mid i { font-style: normal; color: #9aa4b4; }
  #phone .mg-side { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; } #phone .mg-side small { font-size: 9.5px; color: #8a98b0; white-space: nowrap; }
  #phone .mg-side em { font-style: normal; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background: #ff4a3a; color: #fff; font: 900 10.5px/18px 'Galmuri11', sans-serif; text-align: center; }
  #phone .mg-empty { padding: 30px 16px; text-align: center; color: #5a6a80; font: 700 12px/1.8 'Galmuri11', sans-serif; }
  #phone .ph-list.mg-chathost { display: flex; }
  #phone .mg-chat { flex: 1; min-height: 0; display: flex; flex-direction: column; background: #b8d0e8; }
  #phone .mg-top { display: flex; align-items: center; gap: 10px; padding: 6px 10px; background: rgba(255,255,255,.55); font: 700 11px 'Galmuri11', sans-serif; color: #4a5a70; }
  #phone .mg-back { border: 0; background: #fff; color: #0a4a8a; border-radius: 10px; padding: 3px 10px; font: 900 11.5px 'Galmuri11', sans-serif; cursor: pointer; box-shadow: 0 0 0 1px rgba(10,74,138,.4); }
  #phone .mg-scroll { flex: 1; min-height: 0; overflow-y: auto; padding: 10px 12px 14px; display: flex; flex-direction: column; gap: 9px; }
  #phone .mg-day { align-self: center; font: 700 10px 'Galmuri11', sans-serif; color: #fff; background: rgba(40,60,90,.35); padding: 2px 10px; border-radius: 10px; }
  #phone .mg-b { display: flex; gap: 7px; max-width: 86%; font-family: 'Galmuri11', sans-serif; }
  #phone .mg-b.npc { align-self: flex-start; } #phone .mg-b.npc > div > b { display: block; font-size: 10.5px; color: #2a3a50; margin: 0 0 3px 2px; }
  #phone .mg-line { display: flex; align-items: flex-end; gap: 5px; }
  #phone .mg-b p { margin: 0; padding: 7px 10px; border-radius: 4px 14px 14px 14px; background: #fff; color: #1e2430; font-size: 12px; line-height: 1.55; word-break: keep-all; overflow-wrap: anywhere; box-shadow: 0 1px 0 rgba(0,0,0,.08); }
  #phone .mg-b small { font-size: 9px; color: #4a5a70; white-space: nowrap; }
  #phone .mg-b.me { align-self: flex-end; align-items: flex-end; } #phone .mg-b.me p { background: #ffe14a; border-radius: 14px 4px 14px 14px; }
  #phone .mg-input { display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; padding: 7px 10px; background: rgba(255,255,255,.85); }
  #phone .mg-q { border: 0; border-radius: 14px; padding: 5px 12px; background: #fff7c8; color: #5a4210; font: 800 11.5px 'Galmuri11', sans-serif; cursor: pointer; box-shadow: 0 0 0 1.5px #e8c84a; }
  #phone .mg-q:hover { background: #ffe14a; }
  #phone .mg-hint { font: 700 10.5px 'Galmuri11', sans-serif; color: #8a98b0; }
  @media (max-width: 560px), (max-height: 480px) { #msgpop { top: calc(70px + env(safe-area-inset-top)); } #msgpop .mp-card { width: min(280px, 82vw); padding: 8px 10px; } }
  @media (prefers-reduced-motion: reduce) { #msgpop.on { animation: none; transform: none; opacity: 1; } }`;
  document.head.appendChild(st);
})();
