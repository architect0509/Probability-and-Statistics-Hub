/* =========================================================================
 * 벨레스타 연대기 — 벨폰 벨스타그램 (messenger.js · 인스타그램 모양 SNS)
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
    try { migrate(); seedComments(from, msg); } catch (e) {}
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
  function popup(id, text, kind, tg) { if (S && S.msgrMute) { try { AudioSys.sfx('blip'); } catch (e) {} return; } Q.push([id, text, kind, tg]); if (!popOn) nextPop(); }
  function nextPop() {
    if (!Q.length) { popOn = false; return; }
    if (cutOpen || window._elseOn || (window.inPuzzleZone && window.inPuzzleZone())) { popOn = true; setTimeout(nextPop, 1500); return; }
    popOn = true; const [id, text, kind, tg] = Q.shift();
    // 벨스타그램을 보고 있으면 팝업 대신 화면만 새로 고친다
    if (document.querySelector('#phone.on .ph-list.mg-host')) { try { AudioSys.sfx('blip'); } catch (e) {} if (!tg && document.querySelector('#phone .ig-feed')) openList(); setTimeout(nextPop, 300); return; }
    pop.innerHTML = `<button class="mp-card" type="button">${avatar(id, 38)}<span class="mp-body"><span class="mp-top"><b>${esc(nm(id))}</b><i>${kind === 'reply' ? '💬 답글' : (KIND[kind] || '') + ' 새 게시물'}</i></span><span class="mp-text">${esc(text)}</span></span></button>`;
    pop.classList.remove('out'); void pop.offsetWidth; pop.classList.add('on');
    try { AudioSys.sfx('msg'); } catch (e) {}
    pop.querySelector('.mp-card').onclick = () => { hidePop(true); if (tg) openPost(tg[0], tg[1]); else openChat(id); };
    clearTimeout(pop._t); pop._t = setTimeout(() => hidePop(), 4200);
  }
  function hidePop(fast) { clearTimeout(pop._t); pop.classList.add('out'); setTimeout(() => { pop.classList.remove('on', 'out'); nextPop(); }, fast ? 120 : 380); }

  // ---------------------------------------------------------------- 📸 벨스타그램 (인스타그램 모양)
  //  · 친구가 보낸 메시지는 「게시물」이 된다. 다른 친구들이 댓글을 달고, 나도 댓글을 남기면
  //    글쓴이가 내 댓글 아래에 대댓글(답글)로 답해 준다. 친구 댓글에 답글을 달 수도 있다.
  //  ※ 프로필 사진은 제공된 인물 일러스트(portraitHTML)만 쓴다. 초상화가 없는 인물은 이름 첫 글자.
  //  ※ 게시물 사진 칸에는 인물을 그리지 않고, 기존 도트 사물(pixHTML)만 쓴다.
  const KIND_PIC = { tip: 'books', chat: 'lantern', joke: 'star', meet: 'flag' };
  const KIND_LBL = { tip: '📘 오늘의 개념', chat: '💬 일상', joke: '😂 유머', meet: '📍 약속' };
  const KIND_BG = { tip: ['#8fd3ff', '#3a6ad8'], chat: ['#ffe39a', '#f08a3a'], joke: ['#ffb8e0', '#c84aa8'], meet: ['#b8f0a0', '#2a9a6a'] };
  const COMMENTS = { tip: ['오 이거 시험에 나옴 ㄷㄷ', '저장해 둠 📌', '설명 진짜 쉽다', '이제야 이해했어요!', '표지판보다 이게 더 쉬움'],
    chat: ['ㅋㅋㅋ 공감', '오늘도 고생 많았어요', '👍', '나도 거기 있었는데!', '오 진짜요?'],
    joke: ['ㅋㅋㅋㅋㅋ', '아 썰렁해… 🥶', '웃음 참다 실패함', '🤣🤣', '이건 좀…ㅋㅋ'],
    meet: ['나도 가도 돼요?', '부럽다…', '좋겠다!', '거기 어디예요?'] };
  const REPLIES = { tip: ['고마워요! 📘 저장했어요', '아직 좀 어려워요…', '오 이거 표지판에서 봤어요!'], chat: ['ㅎㅎ 그렇군요', '오늘도 수고했어요!', '저도요!'],
    joke: ['ㅋㅋㅋㅋ', '…썰렁해요 🥶', '다음 편 주세요'], meet: ['곧 갈게요!', '조금 늦을지도요', '무조건 갑니다 🏃'] };
  const BACK = { tip: ['좋아. 표지판에서 또 보자.', '천천히 해. 한 번에 다 알 필요 없어.', '역시! 눈썰미 좋네.'], chat: ['ㅎㅎ', '너도 고생했어!', '통했다!'],
    joke: ['헤헤 반응 좋다', '…다음엔 더 웃긴 걸로 올게.', '벌써 준비 중이야 ㅋㅋ'], meet: ['기다릴게!', '괜찮아, 천천히 와.', '뛰다 넘어지지 마!'] };
  const TO_FRIEND = ['ㅋㅋ 그러니까요', '완전 동의!', '오 같이 해요', '😆'];
  const FRIEND_BACK = ['ㅎㅎ 그쵸?', '맞아요!', '😆', '다음에 같이 봐요!', '오 반가워요!'];
  const pick = (a, s) => a[hash(s) % a.length];
  const mapName = k => (MAPS[k] && MAPS[k].name) || '';
  const isPost = x => x && x.who === 'npc' && !x.isRe;
  // 예전 말풍선 기록 → 게시물 + 댓글로 한 번만 옮긴다
  function migrate() {
    const m = M(); if (m.ig) return; m.ig = 1;
    for (const id in m.th) {
      const th = m.th[id], out = []; let lastPost = null;
      for (let i = 0; i < th.length; i++) {
        const x = th[i];
        if (x.who === 'me' && lastPost) { const nx = th[i + 1]; const c = { who: 'me', text: x.text, hm: x.hm, day: x.day, rep: [] }; if (nx && nx.who === 'npc' && nx.replied && nx.kind === 'chat') { c.rep.push({ who: id, text: '@' + PN() + ' ' + nx.text, hm: nx.hm, day: nx.day }); i++; } (lastPost.cm = lastPost.cm || []).push(c); lastPost.mine = true; continue; }
        if (x.who === 'npc') { x.cm = x.cm || []; out.push(x); lastPost = x; }
      }
      m.th[id] = out;
    }
  }
  function seedComments(from, post) {
    const others = contacts().filter(k => k !== from); post.cm = post.cm || [];
    const n = others.length ? (hash(post.at + from) % 3) : 0;
    for (let i = 0; i < n; i++) { const who = others[hash(post.at + '_' + i) % others.length]; if (post.cm.some(c => c.who === who)) continue; post.cm.push({ who, text: pick(COMMENTS[post.kind] || COMMENTS.chat, post.at + who), hm: post.hm, day: post.day, rep: [] }); }
    post.likes = 3 + hash(from + post.at) % 38;
  }
  function allPosts() { const m = M(), out = []; for (const id of Object.keys(m.th)) { if (!NPCS[id]) continue; m.th[id].forEach((p, i) => { if (isPost(p)) out.push({ id, i, p }); }); } return out.sort((a, b) => (b.p.at || 0) - (a.p.at || 0)); }
  function unread() { if (!S || !S.msgr) return 0; let n = 0; for (const k in S.msgr.th) S.msgr.th[k].forEach(x => { if (isPost(x) && (!x.read || x.newRep)) n++; }); return n; }
  function refreshBadges() { try { window.PHONE_API && window.PHONE_API.appsRefresh(); } catch (e) {} }
  function subOpen(title) {
    const ph = document.getElementById('phone'); if (!ph) return null;
    if (!ph.classList.contains('on')) { if (typeof window.openPhone === 'function') window.openPhone({ instant: true, silent: true }); }
    if (!ph.classList.contains('on')) return null;
    ph.querySelector('.ph-home').style.display = 'none';
    const sub = ph.querySelector('.ph-sub'); sub.classList.add('on'); sub.querySelector('.ph-title').textContent = title;
    const list = sub.querySelector('.ph-list'); list.classList.add('mg-host'); list.classList.remove('mg-chathost'); return list;
  }
  function cleanupHost() { const l = document.querySelector('#phone .ph-list'); if (l) l.classList.remove('mg-host', 'mg-chathost'); }
  const when = p => p.day !== undefined ? `${p.day}일째 ${p.hm || ''}` : '';
  const ring = (id, size, on) => `<span class="ig-ring ${on ? 'on' : ''}">${avatar(id, size)}</span>`;
  function shell(tab, inner, head) {
    return `<div class="ig"><div class="ig-head">${head || '<b class="ig-logo">Belstagram</b>'}<button type="button" class="ig-mute" title="알림">${S.msgrMute ? '🔕' : '🔔'}</button></div><div class="ig-scroll">${inner}</div>
      <nav class="ig-nav"><button type="button" data-tab="home" class="${tab === 'home' ? 'on' : ''}">🏠<small>홈</small></button><button type="button" data-tab="friends" class="${tab === 'friends' ? 'on' : ''}">👥<small>친구</small></button><button type="button" data-tab="act" class="${tab === 'act' ? 'on' : ''}">❤<small>활동</small></button></nav></div>`;
  }
  function wire(list) {
    list.querySelector('.ig-mute').onclick = () => { S.msgrMute = !S.msgrMute; try { AudioSys.sfx('tap'); } catch (e) {} save(); toast(S.msgrMute ? '🔕 새 게시물 알림을 껐다' : '🔔 새 게시물 알림을 켰다'); list.querySelector('.ig-mute').textContent = S.msgrMute ? '🔕' : '🔔'; };
    list.querySelectorAll('.ig-nav button').forEach(b => b.onclick = () => { try { AudioSys.sfx('tap'); } catch (e) {} ({ home: openList, friends: openFriends, act: openActivity })[b.dataset.tab](); });
    list.querySelectorAll('[data-prof]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); try { AudioSys.sfx('tap'); } catch (er) {} openProfile(b.dataset.prof); }));
    list.querySelectorAll('[data-post]').forEach(b => b.addEventListener('click', () => { try { AudioSys.sfx('tap'); } catch (er) {} const [id, i] = b.dataset.post.split('|'); openPost(id, +i); }));
    list.querySelectorAll('.ig-like').forEach(b => b.onclick = e => { e.stopPropagation(); const [id, i] = b.dataset.lk.split('|'); const p = M().th[id][+i]; p.liked = !p.liked; try { AudioSys.sfx(p.liked ? 'coin' : 'tap'); } catch (er) {} b.classList.toggle('on', p.liked); b.textContent = p.liked ? '♥' : '♡'; const c = b.closest('.ig-post').querySelector('.ig-likes'); if (c) c.textContent = `좋아요 ${(p.likes || 0) + (p.liked ? 1 : 0)}개`; if (p.liked && S.aff && !p.likedOnce) { p.likedOnce = true; S.aff[id] = (S.aff[id] !== undefined ? S.aff[id] : (NPCS[id].aff || 0)) + 1; } try { save(); } catch (er) {} });
  }
  function picBox(p) {
    const k = p.kind || 'chat', g = KIND_BG[k] || KIND_BG.chat; let place = '';
    if (p.meet) { const mt = M().meets[p.meet]; if (mt) place = `<span class="ig-place">📍 ${esc(mapName(mt.map))}${mt.done === true ? ' · 완료' : mt.done === 'missed' ? ' · 지남' : ''}</span>`; }
    const pic = typeof window.pixHTML === 'function' ? window.pixHTML(KIND_PIC[k] || 'letter', KIND_LBL[k]) : '';
    return `<div class="ig-pic" style="--g1:${g[0]};--g2:${g[1]}"><div class="ig-obj">${pic}</div><span class="ig-tag">${KIND_LBL[k] || ''}</span>${place}</div>`;
  }
  function postCard(id, i, p, full) {
    const cm = p.cm || [], ncm = cm.reduce((a, c) => a + 1 + (c.rep ? c.rep.length : 0), 0);
    const prev = full ? '' : cm.slice(-2).map(c => `<p class="ig-cprev"><b>${esc(c.who === 'me' ? PN() : nm(c.who))}</b> ${esc(c.text)}</p>`).join('');
    return `<article class="ig-post${p.newRep ? ' newrep' : ''}">
      <header><button type="button" class="ig-who" data-prof="${id}">${ring(id, 30, !p.read)}<span><b>${esc(nm(id))}</b><small>${esc(NPCS[id].title || '')}</small></span></button><i>${when(p)}</i></header>
      <div ${full ? '' : `data-post="${id}|${i}"`} class="ig-tap">${picBox(p)}</div>
      <div class="ig-acts"><button type="button" class="ig-like ${p.liked ? 'on' : ''}" data-lk="${id}|${i}" aria-label="좋아요">${p.liked ? '♥' : '♡'}</button><button type="button" class="ig-cmb" ${full ? '' : `data-post="${id}|${i}"`} aria-label="댓글">💬</button>${p.newRep ? '<em class="ig-new">새 답글</em>' : ''}</div>
      <div class="ig-likes">좋아요 ${(p.likes || 0) + (p.liked ? 1 : 0)}개</div>
      <p class="ig-cap"><b>${esc(nm(id))}</b> ${esc(p.text).replace(/\n/g, '<br>')}</p>
      ${full ? '' : `${ncm ? `<button type="button" class="ig-more" data-post="${id}|${i}">댓글 ${ncm}개 모두 보기</button>` : `<button type="button" class="ig-more" data-post="${id}|${i}">첫 댓글을 남겨 보세요</button>`}${prev}`}
    </article>`;
  }
  function openList() {
    migrate();
    const list = subOpen('📸 벨스타그램'); if (!list) return;
    const posts = allPosts(), cs = contacts();
    const fresh = new Set(posts.filter(x => !x.p.read).map(x => x.id));
    const stories = cs.slice().sort((a, b) => (fresh.has(b) - fresh.has(a)) || nm(a).localeCompare(nm(b))).slice(0, 24)
      .map(id => `<button type="button" class="ig-story" data-prof="${id}">${ring(id, 46, fresh.has(id))}<small>${esc(nm(id))}</small></button>`).join('');
    const feed = posts.slice(0, 40).map(x => postCard(x.id, x.i, x.p)).join('');
    list.innerHTML = shell('home', `<div class="ig-stories">${stories || '<span class="ig-none">말을 건 사람이 친구로 추가된다.</span>'}</div>
      <div class="ig-feed">${feed || '<div class="ig-empty">아직 게시물이 없어요.<br>마을 사람들과 이야기하면 친구가 되고, 친구들이 가끔 글을 올려요.</div>'}</div>`);
    wire(list);
    posts.forEach(x => x.p.read = true);
    try { save(); } catch (e) {} refreshBadges();
  }
  function openFriends() {
    migrate(); const list = subOpen('📸 벨스타그램 · 친구'); if (!list) return;
    const m = M(), cs = contacts().sort((a, b) => nm(a).localeCompare(nm(b)));
    list.innerHTML = shell('friends', `<div class="ig-sec">친구 ${cs.length}명</div><div class="ig-flist">${cs.map(id => { const n = (m.th[id] || []).filter(isPost).length; return `<button type="button" class="ig-frow" data-prof="${id}">${ring(id, 40, false)}<span><b>${esc(nm(id))}</b><small>${esc(NPCS[id].title || '')}</small></span><i>게시물 ${n}</i></button>`; }).join('') || '<div class="ig-empty">아직 친구가 없어요.</div>'}</div>`);
    wire(list);
  }
  function openActivity() {
    migrate(); const list = subOpen('📸 벨스타그램 · 활동'); if (!list) return;
    const rows = [];
    allPosts().forEach(({ id, i, p }) => (p.cm || []).forEach(c => (c.rep || []).forEach(r => { if (r.who !== 'me') rows.push({ id, i, p, r, c }); })));
    list.innerHTML = shell('act', `<div class="ig-sec">내 댓글에 달린 답글</div><div class="ig-flist">${rows.slice(0, 40).map(({ id, i, p, r }) => `<button type="button" class="ig-frow" data-post="${id}|${i}">${ring(r.who, 36, p.newRep)}<span><b>${esc(nm(r.who))}</b><small>${esc(r.text)}</small></span><i>${when(r)}</i></button>`).join('') || '<div class="ig-empty">게시물에 댓글을 남기면<br>글쓴이가 답글을 달아 줘요.</div>'}</div>`);
    wire(list);
  }
  function openProfile(id) {
    migrate(); if (!NPCS[id]) return openList();
    const list = subOpen('📸 ' + nm(id)); if (!list) return;
    const th = M().th[id] || [], posts = th.map((p, i) => ({ p, i })).filter(x => isPost(x.p)).reverse();
    const fol = 12 + hash(id) % 180, ing = 5 + hash(id + 'f') % 60;
    list.innerHTML = shell('friends', `<div class="ig-prof">${ring(id, 64, posts.some(x => !x.p.read))}<div class="ig-pnums"><span><b>${posts.length}</b>게시물</span><span><b>${fol}</b>팔로워</span><span><b>${ing}</b>팔로잉</span></div></div>
      <div class="ig-pbio"><b>${esc(nm(id))}</b><small>${esc(NPCS[id].title || '')}</small></div>
      <div class="ig-grid">${posts.map(({ p, i }) => `<button type="button" class="ig-cell" data-post="${id}|${i}" style="--g1:${(KIND_BG[p.kind] || KIND_BG.chat)[0]};--g2:${(KIND_BG[p.kind] || KIND_BG.chat)[1]}">${typeof window.pixHTML === 'function' ? window.pixHTML(KIND_PIC[p.kind] || 'letter', '') : ''}${(p.cm || []).length ? `<i>💬${p.cm.length}</i>` : ''}</button>`).join('') || '<div class="ig-empty">아직 올린 게시물이 없어요.</div>'}</div>`,
      `<button type="button" class="ig-back">‹</button><b class="ig-hname">${esc(nm(id))}</b>`);
    wire(list); list.querySelector('.ig-back').onclick = () => { try { AudioSys.sfx('back'); } catch (e) {} openList(); };
  }
  let target = null; // 답글 대상 (댓글 번호) · null이면 게시물에 새 댓글
  function openPost(id, i, keepTarget) {
    migrate(); const m = M(), p = m.th[id] && m.th[id][i]; if (!p) return openList();
    if (!keepTarget) target = null; cur = [id, i];
    const list = subOpen('📸 게시물'); if (!list) return;
    p.read = true; p.newRep = false; p.cm = p.cm || [];
    const cmHTML = p.cm.map((c, ci) => {
      const reps = (c.rep || []).map(r => `<div class="ig-c rep${r.fresh ? ' fresh' : ''}">${r.who === 'me' ? `<span class="ig-meav">${esc(PN().slice(0, 1))}</span>` : avatar(r.who, 24)}<div><p><b>${esc(r.who === 'me' ? PN() : nm(r.who))}</b> ${esc(r.text)}</p><small>${when(r)}</small></div></div>`).join('');
      const canRe = c.who !== 'me' && !(c.rep || []).some(r => r.who === 'me');
      return `<div class="ig-c">${c.who === 'me' ? `<span class="ig-meav">${esc(PN().slice(0, 1))}</span>` : avatar(c.who, 28)}<div><p><b>${esc(c.who === 'me' ? PN() : nm(c.who))}</b> ${esc(c.text)}</p><small>${when(c)}${canRe ? ` · <button type="button" class="ig-re" data-ci="${ci}">답글 달기</button>` : ''}</small></div></div>${reps ? `<div class="ig-reps">${reps}</div>` : ''}`;
    }).join('');
    p.cm.forEach(c => (c.rep || []).forEach(r => { delete r.fresh; }));
    const kind = p.kind || 'chat', mine = p.cm.some(c => c.who === 'me');
    let input;
    if (target !== null && p.cm[target]) input = `<div class="ig-to">@${esc(nm(p.cm[target].who))}님에게 답글 <button type="button" class="ig-cancel">✕</button></div><div class="ig-chips">${TO_FRIEND.map((t, k) => `<button type="button" class="ig-chip" data-k="${k}">${esc(t)}</button>`).join('')}</div>`;
    else if (!mine) input = `<div class="ig-chips">${(REPLIES[kind] || REPLIES.chat).map((t, k) => `<button type="button" class="ig-chip" data-k="${k}">${esc(t)}</button>`).join('')}</div>`;
    else input = `<div class="ig-hint">${p.cm.some(c => c.who === 'me' && !(c.rep || []).length) ? (typingNow(id, i) ? '✍ ' + esc(nm(id)) + '님이 답글을 쓰는 중…' : '💬 댓글을 남겼어요 · ' + esc(nm(id)) + '님이 보면 답글을 달아 줄 거예요') : '댓글을 남겼어요 · 친구 댓글엔 「답글 달기」로 대화할 수 있어요'}</div>`;
    list.innerHTML = shell('home', `${postCard(id, i, p, true)}<div class="ig-cms">${cmHTML || '<div class="ig-empty sm">아직 댓글이 없어요.</div>'}</div>`,
      `<button type="button" class="ig-back">‹</button><b class="ig-hname">게시물</b>`) ;
    list.querySelector('.ig').insertAdjacentHTML('beforeend', `<div class="ig-input">${avatarMe()}<div class="ig-inbox">${input}</div></div>`);
    // 입력칸은 아래 메뉴 바로 위
    const nav = list.querySelector('.ig-nav'); nav.parentNode.insertBefore(list.querySelector('.ig-input'), nav);
    wire(list);
    list.querySelector('.ig-back').onclick = () => { try { AudioSys.sfx('back'); } catch (e) {} openList(); };
    list.querySelectorAll('.ig-re').forEach(b => b.onclick = () => { target = +b.dataset.ci; try { AudioSys.sfx('tap'); } catch (e) {} openPost(id, i, true); });
    const cc = list.querySelector('.ig-cancel'); if (cc) cc.onclick = () => { target = null; openPost(id, i); };
    list.querySelectorAll('.ig-chip').forEach(b => b.onclick = () => {
      const k = +b.dataset.k; try { AudioSys.sfx('tap'); } catch (e) {}
      if (target !== null && p.cm[target]) {
        const target0 = target, c = p.cm[target], who = c.who; c.rep = c.rep || []; c.rep.push({ who: 'me', text: '@' + nm(who) + ' ' + TO_FRIEND[k], ...stamp() }); target = null; openPost(id, i);
        schedule(id, i, target0, who, '@' + PN() + ' ' + pick(FRIEND_BACK, p.at + who + k));
        if (S.aff && NPCS[who]) S.aff[who] = (S.aff[who] !== undefined ? S.aff[who] : (NPCS[who].aff || 0)) + 1;
      } else {
        const c = { who: 'me', text: (REPLIES[kind] || REPLIES.chat)[k], ...stamp(), rep: [] }; p.cm.push(c); openPost(id, i);
        schedule(id, i, p.cm.length - 1, id, '@' + PN() + ' ' + (BACK[kind] || BACK.chat)[k]);
        if (S.aff) S.aff[id] = (S.aff[id] !== undefined ? S.aff[id] : (NPCS[id].aff || 0)) + (k === 0 ? 1 : 0);
      }
      try { save(); } catch (e) {}
    });
    const sc = list.querySelector('.ig-scroll'); if (keepTarget || mine) sc.scrollTop = sc.scrollHeight;
    try { save(); } catch (e) {} refreshBadges();
  }
  // ---- 사람처럼 들쭉날쭉한 답글 속도 ----
  //  바로 답하기도(몇 초), 조금 있다가(수십 초~몇 분), 한참 뒤(10분 안팎), 가끔은 다음 날에야 답한다. 성격도 조금 반영.
  const FAST = { minji: .6, ch_jei: .7, lyra: .5, fairy: .5, pigeon: .5, toby: .5 }, SLOW = { bruno: .6, stokas: .7, bayes: .6, estima: .5, monte: .5, nobody: .8, gamli: .5 };
  function replyDelay(who) {
    let r = Math.random(); if (FAST[who]) r *= 1 - FAST[who] * .6; if (SLOW[who]) r = 1 - (1 - r) * (1 - SLOW[who] * .6);
    if (r < .3) return { ms: 2500 + Math.random() * 9000 };                 // 바로
    if (r < .65) return { ms: 25000 + Math.random() * 120000 };             // 조금 있다가
    if (r < .92) return { ms: 240000 + Math.random() * 600000 };            // 한참 뒤
    return { nextDay: true, ms: 60000 };                                     // 다음 날 아침에
  }
  function schedule(id, i, ci, who, text) {
    const m = M(); m.pend = m.pend || []; const d = replyDelay(who);
    m.pend.push({ id, i, ci, who, text, due: Date.now() + d.ms, day: d.nextDay ? clk().n + 1 : null });
    try { save(); } catch (e) {}
  }
  function typingNow(id, i) { const m = M(); return (m.pend || []).some(x => x.id === id && x.i === i && !x.day && x.due - Date.now() < 9000); }
  function flushPend() {
    if (!S || !S.msgr || !S.msgr.pend || !S.msgr.pend.length) return;
    const m = S.msgr, now = Date.now(), keep = [];
    for (const x of m.pend) {
      const ready = x.day ? (clk().n >= x.day && clk().hh >= 7 && now >= x.due) : now >= x.due;
      const p = m.th[x.id] && m.th[x.id][x.i], c = p && p.cm && p.cm[x.ci];
      if (!c) continue;
      if (!ready) { keep.push(x); continue; }
      c.rep = c.rep || []; c.rep.push({ who: x.who, text: x.text, ...stamp(), fresh: true });
      notifyRe(x.id, x.i, x.who);
    }
    m.pend = keep; try { save(); } catch (e) {}
  }
  setInterval(() => { try { flushPend(); } catch (e) {} }, 2000);
  // 쓰는 중 표시를 위해 보고 있는 게시물은 가끔 새로 그린다
  setInterval(() => { try { const l = document.querySelector('#phone.on .ph-list.mg-host .ig-hint'); if (l && cur && typingNow(cur[0], cur[1]) && !/쓰는 중/.test(l.textContent)) openPost(cur[0], cur[1], true); } catch (e) {} }, 2500);
  let cur = null;
  function avatarMe() { return `<span class="ig-meav">${esc(PN().slice(0, 1))}</span>`; }
  function viewing(id, i) { const l = document.querySelector('#phone.on .ph-list.mg-host'); return l && l.querySelector('.ig-cms') && l.querySelector(`.ig-like[data-lk="${id}|${i}"]`); }
  function notifyRe(id, i, who) {
    const p = M().th[id][i];
    try { AudioSys.sfx('msg'); } catch (e) {}
    if (viewing(id, i)) { openPost(id, i); return; }
    p.newRep = true; try { save(); } catch (e) {} refreshBadges();
    popup(who, '회원님의 댓글에 답글을 남겼어요 💬', 'reply', [id, i]);
  }
  // 예전 이름 호환: openChat(친구) → 그 친구의 가장 최근 게시물
  function openChat(id) { migrate(); const th = M().th[id] || []; for (let i = th.length - 1; i >= 0; i--) if (isPost(th[i])) return openPost(id, i); openProfile(id); }
  window.PHONE_EXT = Object.assign(window.PHONE_EXT || {}, { msg: () => openList() });
  // 폰의 다른 화면으로 가면 전용 꾸밈을 뗀다
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#phone .ph-sub header button')) cleanupHost(); }, true);
  window.MSGR = { unread, openChat, openList, openPost, openProfile, push: (id, text, kind) => { const x = push(id, text, kind || 'chat'); popup(id, text, kind || 'chat'); refreshBadges(); return x; }, _test: { deliver: id => { const d = MSGS.find(x => x.id === id); return d && deliver(d); } } };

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
  .mg-av .dlgpic, .tw-por .dlgpic { background-image: url(assets/portraits_cut.webp); background-size: 800% 800%; background-repeat: no-repeat; background-color: #f6ead2; }
  .mg-av img { object-fit: cover; object-position: 50% 12%; }
  .mg-av .mg-ini { display: flex; align-items: center; justify-content: center; font: 900 calc(var(--av) * .45) 'Galmuri11', sans-serif; color: #fff; background: linear-gradient(160deg, #c8a0f0, #7a5ab8); }
  #phone .ph-list.mg-host { display: flex; padding: 0; overflow: hidden; }
  #phone .ig { flex: 1; min-height: 0; display: flex; flex-direction: column; background: #fff; color: #1a1a1f; font-family: 'Galmuri11', sans-serif; }
  #phone .ig-head { flex: none; display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-bottom: 1px solid #ececf0; background: #fff; }
  #phone .ig-logo { flex: 1; font: italic 900 15px 'Galmuri11', sans-serif; letter-spacing: .5px; background: linear-gradient(90deg, #f58529, #dd2a7b 50%, #8134af); -webkit-background-clip: text; background-clip: text; color: transparent; }
  #phone .ig-hname { flex: 1; font-size: 13px; font-weight: 900; }
  #phone .ig-back { border: 0; background: none; font: 900 20px/1 'Galmuri11', sans-serif; padding: 0 6px 2px 0; cursor: pointer; color: #1a1a1f; }
  #phone .ig-mute { border: 0; background: none; font-size: 15px; cursor: pointer; padding: 2px 4px; }
  #phone .ig-scroll { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; }
  #phone .ig-nav { flex: none; display: flex; border-top: 1px solid #ececf0; background: #fff; }
  #phone .ig-nav button { flex: 1; border: 0; background: none; padding: 4px 0 3px; cursor: pointer; font-size: 15px; line-height: 1.1; color: #8a8a96; display: flex; flex-direction: column; align-items: center; gap: 1px; filter: grayscale(1); opacity: .7; }
  #phone .ig-nav button small { font: 800 9.5px 'Galmuri11', sans-serif; }
  #phone .ig-nav button.on { filter: none; opacity: 1; color: #1a1a1f; }
  #phone .ig-ring { flex: none; display: inline-flex; padding: 2px; border-radius: 50%; background: #dcdce2; }
  #phone .ig-ring.on { background: conic-gradient(from 200deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5, #feda75); }
  #phone .ig-ring .mg-av { border-radius: 50%; box-shadow: 0 0 0 2px #fff; }
  #phone .ig-stories { display: flex; gap: 10px; overflow-x: auto; padding: 8px 10px; border-bottom: 1px solid #ececf0; scrollbar-width: none; }
  #phone .ig-story { flex: none; width: 56px; border: 0; background: none; padding: 0; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 3px; }
  #phone .ig-story small { max-width: 56px; font: 700 9.5px 'Galmuri11', sans-serif; color: #2a2a30; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #phone .ig-none { font: 700 11px 'Galmuri11', sans-serif; color: #8a8a96; padding: 8px 2px; }
  #phone .ig-feed { display: flex; flex-direction: column; align-items: center; }
  #phone .ig-post { width: 100%; max-width: 440px; border-bottom: 1px solid #f0f0f4; padding-bottom: 8px; margin: 0 auto; }
  #phone .ig-post.newrep { background: linear-gradient(180deg, #fff6fb, #fff 40%); }
  #phone .ph-sub .ig-post header, #phone .ph-sub .ig-post header button { background: none; box-shadow: none; text-shadow: none; color: inherit; border-radius: 0 !important; font: inherit; }
  #phone .ig-post header { display: flex; align-items: center; gap: 8px; padding: 7px 10px; }
  #phone .ig-who { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; border: 0; background: none; padding: 0; cursor: pointer; text-align: left; font-family: inherit; color: inherit; }
  #phone .ig-who span { min-width: 0; display: flex; flex-direction: column; } #phone .ig-who b { font-size: 12px; font-weight: 900; }
  #phone .ig-who small, #phone .ig-post header i { font-size: 9.5px; color: #8a8a96; font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #phone .ig-tap { cursor: pointer; }
  #phone .ig-pic { position: relative; aspect-ratio: 16 / 9; background: linear-gradient(135deg, var(--g1), var(--g2)); display: flex; align-items: center; justify-content: center; overflow: hidden; }
  #phone .ig-obj { width: 34%; aspect-ratio: 1; border-radius: 18%; overflow: hidden; box-shadow: 0 6px 18px rgba(0,0,0,.25), 0 0 0 3px rgba(255,255,255,.7); }
  #phone .ig-obj img { image-rendering: pixelated; }
  #phone .ig-tag { position: absolute; left: 8px; top: 8px; background: rgba(0,0,0,.45); color: #fff; font: 800 10px 'Galmuri11', sans-serif; padding: 3px 8px; border-radius: 10px; }
  #phone .ig-place { position: absolute; left: 8px; bottom: 8px; background: rgba(255,255,255,.88); color: #1a5a3a; font: 800 10px 'Galmuri11', sans-serif; padding: 3px 8px; border-radius: 10px; }
  #phone .ig-acts { display: flex; align-items: center; gap: 4px; padding: 5px 8px 0; }
  #phone .ig-acts button { border: 0; background: none; font-size: 19px; line-height: 1; cursor: pointer; padding: 2px 4px; color: #1a1a1f; }
  #phone .ig-like.on { color: #ed2f56; animation: igPop .3s; } @keyframes igPop { 50% { transform: scale(1.35); } }
  #phone .ig-new { margin-left: auto; font: 800 9.5px 'Galmuri11', sans-serif; font-style: normal; color: #fff; background: #ed2f56; padding: 2px 7px; border-radius: 9px; }
  #phone .ig-likes { padding: 2px 12px; font-size: 11px; font-weight: 900; }
  #phone .ig-cap, #phone .ig-cprev { margin: 2px 0; padding: 0 12px; font-size: 11.5px; line-height: 1.55; word-break: keep-all; overflow-wrap: anywhere; }
  #phone .ig-cap b, #phone .ig-cprev b { font-weight: 900; margin-right: 3px; }
  #phone .ig-cprev { color: #3a3a44; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #phone .ig-more { border: 0; background: none; padding: 2px 12px; font: 700 10.5px 'Galmuri11', sans-serif; color: #8a8a96; cursor: pointer; }
  #phone .ig-cms { max-width: 440px; margin: 0 auto; padding: 6px 10px 10px; display: flex; flex-direction: column; gap: 8px; }
  #phone .ig-c { display: flex; gap: 8px; align-items: flex-start; }
  #phone .ig-c > div { min-width: 0; } #phone .ig-c p { margin: 0; font-size: 11.5px; line-height: 1.5; word-break: keep-all; overflow-wrap: anywhere; } #phone .ig-c p b { font-weight: 900; margin-right: 3px; }
  #phone .ig-c small { font-size: 9.5px; color: #8a8a96; }
  #phone .ig-re { border: 0; background: none; padding: 0; font: 800 9.5px 'Galmuri11', sans-serif; color: #5a5a66; cursor: pointer; }
  #phone .ig-reps { margin-left: 36px; display: flex; flex-direction: column; gap: 6px; padding-left: 8px; border-left: 2px solid #f0f0f4; }
  #phone .ig-c.rep.fresh { animation: igIn .5s ease-out; } @keyframes igIn { from { background: #ffe8f0; transform: translateX(6px); opacity: 0; } to { background: transparent; } }
  #phone .ig-meav { flex: none; width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #ffd84d, #f08a3a); color: #fff; font: 900 12px 'Galmuri11', sans-serif; }
  #phone .ig-input { flex: none; display: flex; gap: 8px; align-items: center; padding: 6px 10px; border-top: 1px solid #ececf0; background: #fafafc; }
  #phone .ig-inbox { flex: 1; min-width: 0; }
  #phone .ig-chips { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
  #phone .ig-chip { flex: none; border: 1px solid #dcdce2; background: #fff; border-radius: 16px; padding: 5px 11px; font: 800 11px 'Galmuri11', sans-serif; color: #1a1a1f; cursor: pointer; white-space: nowrap; }
  #phone .ig-chip:hover { border-color: #d62976; color: #d62976; }
  #phone .ig-to { font: 800 10px 'Galmuri11', sans-serif; color: #5a5a66; margin-bottom: 4px; } #phone .ig-cancel { border: 0; background: none; cursor: pointer; color: #8a8a96; }
  #phone .ig-hint { font: 700 10.5px 'Galmuri11', sans-serif; color: #8a8a96; }
  #phone .ig-sec { padding: 8px 12px 4px; font: 900 11.5px 'Galmuri11', sans-serif; }
  #phone .ig-flist { display: flex; flex-direction: column; }
  #phone .ig-frow { display: flex; align-items: center; gap: 10px; border: 0; background: none; padding: 6px 12px; cursor: pointer; text-align: left; font-family: inherit; color: inherit; }
  #phone .ig-frow:hover { background: #f6f6f8; }
  #phone .ig-frow > span:not(.ig-ring) { flex: 1; min-width: 0; display: flex; flex-direction: column; } #phone .ig-frow b { font-size: 12px; font-weight: 900; }
  #phone .ig-frow small { font-size: 10px; color: #8a8a96; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #phone .ig-frow i { font-style: normal; font-size: 9.5px; color: #8a8a96; white-space: nowrap; }
  #phone .ig-prof { display: flex; align-items: center; gap: 16px; padding: 12px 16px 6px; }
  #phone .ig-pnums { flex: 1; display: flex; justify-content: space-around; } #phone .ig-pnums span { display: flex; flex-direction: column; align-items: center; font-size: 10px; color: #5a5a66; } #phone .ig-pnums b { font-size: 14px; color: #1a1a1f; }
  #phone .ig-pbio { padding: 0 16px 8px; display: flex; flex-direction: column; } #phone .ig-pbio b { font-size: 12px; } #phone .ig-pbio small { font-size: 10.5px; color: #5a5a66; }
  #phone .ig-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; border-top: 1px solid #ececf0; padding-top: 2px; }
  #phone .ig-cell { position: relative; aspect-ratio: 1; border: 0; padding: 18%; cursor: pointer; background: linear-gradient(135deg, var(--g1), var(--g2)); }
  #phone .ig-cell .pxobj { border-radius: 14%; } #phone .ig-cell i { position: absolute; right: 4px; bottom: 3px; font: 800 9px 'Galmuri11', sans-serif; font-style: normal; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.5); }
  #phone .ig-empty { padding: 26px 16px; text-align: center; color: #8a8a96; font: 700 11.5px/1.8 'Galmuri11', sans-serif; grid-column: 1 / -1; } #phone .ig-empty.sm { padding: 10px; }
  @media (max-width: 560px), (max-height: 480px) { #msgpop { top: calc(70px + env(safe-area-inset-top)); } #msgpop .mp-card { width: min(280px, 82vw); padding: 8px 10px; } }
  @media (prefers-reduced-motion: reduce) { #msgpop.on { animation: none; transform: none; opacity: 1; } }`;
  document.head.appendChild(st);
})();
