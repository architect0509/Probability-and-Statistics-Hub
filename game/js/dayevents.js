/* =========================================================================
 * 벨레스타 연대기 — 오늘의 특별한 날 (dayevents.js)
 *  · 날마다 아침 6시에 「오늘」이 정해진다. 평범한 날이 가장 많고, 가끔 특별한 날이 온다 (10가지)
 *  · 아침이 되면 마을 사람이 찾아와 알려 준다 (메신저에도 남는다)
 *  · 오늘이 무슨 날인지는 왼쪽 위 위치 상자 아래에 표시된다
 * ========================================================================= */
'use strict';
(function () {
  const DAYS = {
    none:     { n: '평범한 하루', ic: '🌤', w: 10, desc: '오늘은 별일 없는 날. 산책하기 좋다.' },
    cabbage:  { n: '양배추 습격의 날', ic: '🥬', w: 1.3, desc: '밭에서 양배추 몬스터 떼가 탈출했다! 마을과 숲에서 양배추가 자주 튀어나온다.', who: 'hans', say: '큰일 났어! 우리 밭 양배추들이 밤새 눈을 떴어. 오늘 마을 여기저기서 튀어나올 거야. 보이면 좀 잡아 줘!' },
    party:    { n: '여관 파티의 날', ic: '🎉', w: 1.1, desc: '저녁(17시~)에 여관 「신뢰구간 95%」 1층에서 파티가 열린다.', who: 'marta', say: '오늘 저녁 여관에서 파티 연다! 스튜 무한 리필은 아니고… 평균 두 그릇. 꼭 와!' },
    festival: { n: '분수 축제의 날', ic: '🎪', w: 1, desc: '중앙 광장 분수 앞에 주사위 노점이 선다. 광장에 가 보자.', who: 'moa', say: '오늘은 분수 축제란다. 광장에 주사위 노점이 섰어. 기댓값을 잘 따져 보고 놀으렴.' },
    meteor:   { n: '유성우의 밤', ic: '🌠', w: 1, desc: '밤(20시~)에 바깥에서 하늘을 보면 유성우가 쏟아진다.', who: 'toby', say: '오늘 밤 유성우래요! 밤에 바깥에서 하늘 보세요. 한 시간에 몇 개 떨어지는지 같이 세요!' },
    pigeon:   { n: '비둘기의 날', ic: '🕊', w: 1, desc: '비둘기들이 마을을 점령했다. 광장 쪽에서 비둘기 소동이 자주 일어난다.', who: 'pigeon', say: '구구. 오늘은 비둘기의 날이다. 빵을 준비해라. 구구구.' },
    rain:     { n: '소나기의 날', ic: '☔', w: 1.1, desc: '하루 종일 소나기. 바깥에 비가 내린다. 비 오는 날의 돌발 이벤트도 조금 다르게 느껴질지도?', who: 'daisy', say: '오늘 하루 종일 소나기래요! 꽃들은 좋아하겠지만… 우산 챙기세요!' },
    market:   { n: '떠돌이 장터의 날', ic: '🛒', w: 1, desc: '광장에 떠돌이 상인이 왔다. 물약을 싸게 판다.', who: 'bf_nuri', say: '헤헤, 오늘 광장에 장터가 열려. 물약 반값! 저울은… 이번엔 정확해. 아마도.' },
    lucky:    { n: '행운의 날', ic: '🍀', w: 1, desc: '하루 종일 「운」 판정이 조금 쉬워진다.', who: 'saira', say: '오늘은 별자리가 좋아. 운 판정이 조금 쉬워질 거야. …확률이 바뀌는 건 아니지만, 기분이 바뀌잖니?' },
    calm:     { n: '편향단 휴일', ic: '🍃', w: 1, desc: '편향단이 쉬는 날. 오늘은 편향단이 나타나지 않는다.', who: 'bruno', say: '정보 들어왔다. 편향단 놈들 오늘 단체로 소풍 갔단다. 오늘 하루는 조용할 거다.' },
    onsen:    { n: '온천의 날', ic: '♨', w: 1.1, desc: '벨레스타 대온천(광장 가까운 민가)이 하루 종일 공짜! 들어가면 온천 행사가 열린다.', who: 'godric', say: '오늘 온천 공짜래! 딸꾹. 탕에 들어가면 상자한테 물린 손가락도 낫는다고. 병우유는 내가 쏜다!' },
    halluc:   { n: '환각의 날', ic: '👁', w: .5, desc: '…아무도 없다. 건물은 무너져 있고 바닥이 붉다. 마을에 떠도는 「붉은 날」 괴담 그대로다. 시계가 멈춰 있다. 침대에서 잠들어야만 깨어날 수 있다.' },
    study:    { n: '도서관 개방의 날', ic: '📚', w: 1, desc: '대도서관이 특별 개방한다. 도서관에 들르면 집중력이 오른다.', who: 'monte', say: '오늘은 대도서관 특별 개방일이네. 들르면 귀한 책을 보여 주지. 집중력이 쑥 오를 걸세.' }
  };
  const today = () => (S && S.dayEv && S.dayEv.id) || 'none';
  window.DAY_DEFS = DAYS;
  window.todayEvent = () => Object.assign({ id: today() }, DAYS[today()]);
  const day = () => gameClock().n;
  function roll() {
    // 🔮 예지 자판기로 정해 둔 날이 있으면 그날
    if (S.dayNext && DAYS[S.dayNext]) { const k = S.dayNext; S.dayNext = null; return k; }
    const prev = S.dayEv && S.dayEv.id, ids = Object.keys(DAYS).filter(k => k === 'none' || k !== prev);
    let r = Math.random() * ids.reduce((s, k) => s + DAYS[k].w, 0);
    for (const k of ids) { r -= DAYS[k].w; if (r <= 0) return k; } return 'none';
  }
  function ensureDay() {
    // 하루는 아침 6시에 시작한다 (gameClock().n 이 6시에 바뀐다)
    if (!S) return; const c = gameClock(), n = c.n;
    if (!S.dayEv || S.dayEv.n !== n) { const prev = S.dayEv ? S.dayEv.id : null, pn = S.dayEv ? S.dayEv.n : null; S.dayEv = { n, id: n <= 0 ? 'none' : roll(), told: false, done: {}, prev, prevN: pn }; try { window.DAY_FX && window.DAY_FX.changed(prev, S.dayEv.id, pn !== null); } catch (e) {} }
  }

  // ---------------------------------------------------------------- 아침 알림
  const blocked = () => !S || !MAP || window._dayCard || (window.DAY_FX && window.DAY_FX.busy()) || dlgOpen || cutOpen || transitioning || (typeof EVT !== 'undefined' && EVT) || window._elseOn || window._raidOn || window._tutOpen || window._phoneOn || panelOpen || (window.inPuzzleZone && window.inPuzzleZone()) || !flag('met_bruno');
  function announce() {
    const d = DAYS[today()]; S.dayEv.told = true;
    if (today() === 'halluc') return; // 아무도 찾아오지 않는다
    if (S.dayEv.prev === 'halluc') {   // 어제 일을 아무도 모른다
      const w = NPCS.moa ? 'moa' : 'owen';
      openTurn({ who: w, mood: 'sly', noIgnore: true, desc: `「어제? …평범한 하루였는데? 다들 광장에 있었잖니.」\n고개를 갸웃한다.\n「얼굴이 창백하구나. 악몽이라도 꿨니? 무너진 건물? 피? …그거 「붉은 날」 괴담 아니니. 할미 어릴 적부터 돌던 얘기야. 본 걸 너무 떠들고 다니진 말려무나. 말하면 가까워진다더라.」\n「…얘도 참. 밥부터 먹으렴.」\n\n<span class="ex">${d.ic} 오늘은 「${d.n}」 — ${d.desc}</span>`, choices: [{ t: '「…꿈이었나 봐요」', run: () => null }, { t: '광장을 둘러본다', run: () => null }] });
      return;
    }
    if (today() === 'none') { toast(`${d.ic} ${gameClock().ord}일째 · ${d.n}`); return; }
    let id = d.who; if (!NPCS[id]) id = 'owen';
    const text = d.say || d.desc;
    try { window.MSGR && MSGR.push(id, `[${d.ic} ${d.n}] ${text}`, 'meet'); } catch (e) {}
    const turn = () => ({ who: id, mood: 'happy', desc: `<b>${d.ic} 오늘은 「${d.n}」</b>\n「${text}」\n<span class="ex">💡 ${d.desc}</span>`, choices: [{ t: '알려 줘서 고마워!', kind: 'friendly', run: () => null }], noIgnore: true });
    const ok = typeof window.appearEvent === 'function' && /^(town|forest)$/.test(MAP.theme) ? window.appearEvent(id, ['「저기요—!」', '(타다닥)'], turn) : false;
    if (!ok) { openTurn(turn()); }
    AudioSys.sfx('select');
  }

  // ---------------------------------------------------------------- 하루 한 번 장면
  const once = k => { if (S.dayEv.done[k]) return false; S.dayEv.done[k] = 1; save(); return true; };
  const pic = (obj, title) => (typeof window.pixHTML === 'function' ? window.pixHTML(obj, title) : undefined);
  const res = (title, obj, desc, fx) => Object.assign(simple(title, obj, desc), { svg: pic(obj, title), fx: applyFx(fx || {}) });
  function party() {
    return { title: '여관 파티', obj: 'bed', svg: pic('candle', '여관 파티'), desc: '여관 1층이 북적인다. 마르타가 국자를 흔들고, 고드릭은 벌써 테이블 위에서 춤을 춘다. 리라의 류트 소리가 울린다.\n「왔구나! 자, 뭐부터 할래?」', choices: [
      { t: '춤판에 끼어든다', tag: '민첩 11', run: () => { const r = check('민첩', 11); return Object.assign(res('여관 파티', 'bed', r.ok ? '스텝이 딱딱 맞는다! 박수가 쏟아지고, 누가 팁을 던졌다.' : '고드릭 발을 밟았다. 고드릭은 웃으며 더 크게 춤춘다.', r.ok ? { gold: 15, status: { 고양: 2 } } : { status: { 고양: 1 } }), { roll: r.line }); } },
      { t: '건배사를 한다', tag: '설득 12', run: () => { const r = check('설득', 12); return Object.assign(res('여관 파티', 'bed', r.ok ? '「우리의 표본이 늘 무작위이기를!」 다들 잔을 부딪친다. 마르타가 디저트를 공짜로 내준다.' : '건배사가 너무 길었다. 잔 든 팔이 다들 저리다.', r.ok ? { heal: 8, aff: 1 } : {}), { roll: r.line }); } },
      { t: '스튜를 먹으며 수다를 떤다', run: () => res('여관 파티', 'bed', '배가 든든해졌다. 오늘 들은 소문: 「남쪽 안개숲 등불에 불이 켜졌대」, 「도서관장이 또 연체료를 올렸대」.', { heal: 99, cure: ['피로'] }) }] };
  }
  function festival() {
    return { title: '분수 축제 · 주사위 노점', obj: 'dice', svg: pic('dice', '주사위 노점'), desc: '「주사위 두 개를 굴려 합이 7이면 30골드! 참가비 5골드!」\n노점 주인이 주사위를 흔든다.\n<span class="ex">💡 두 주사위 합이 7일 확률은 6/36 = 1/6. 기댓값을 따져 보자.</span>', choices: [
      { t: '한 판 한다 (5골드)', run: () => { if (S.gold < 5) return res('주사위 노점', 'dice', '돈이 모자란다. 주인이 구경만 하라고 의자를 내준다.'); const a = 1 + (Math.random() * 6 | 0), b = 1 + (Math.random() * 6 | 0); const win = a + b === 7; return res('주사위 노점', 'dice', `데구르르… ${a} + ${b} = ${a + b}. ${win ? '7이다! 30골드를 받았다!' : '꽝. 기댓값은 30 × 1/6 − 5 = 0골드. 공정한 게임이다… 장기적으로는.'}`, win ? { gold: 25 } : { gold: -5 }); } },
      { t: '기댓값을 계산해서 주인에게 말한다', tag: '지능 11', run: () => { const r = check('지능', 11); return Object.assign(res('주사위 노점', 'dice', r.ok ? '「30 × 1/6 − 5 = 0. 공정한 게임이네요!」 주인이 감탄하며 기념품 사탕을 준다.' : '계산하다 헷갈렸다. 주인이 친절하게 고쳐 준다.', r.ok ? { focus: 1, heal: 3 } : {}), { roll: r.line }); } },
      { t: '구경만 한다', run: () => null }] };
  }
  function meteor() {
    return { title: '유성우의 밤', obj: 'star', svg: pic('star', '유성우'), desc: '하늘에서 별똥별이 쏟아진다. 하나, 둘… 1분에 평균 서너 개씩 떨어지는 것 같다.\n<span class="ex">💡 일정한 시간 동안 드문 일이 몇 번 일어나는지 — 이런 수는 포아송 분포를 따른다고 한다.</span>', choices: [
      { t: '소원을 빈다', run: () => res('유성우의 밤', 'star', '「표본이 늘 충분하기를…」 마음이 따뜻해진다.', { status: { 축복: 2 }, heal: 5 }) },
      { t: '10분 동안 몇 개인지 센다', tag: '정신 11', run: () => { const r = check('정신', 11); return Object.assign(res('유성우의 밤', 'star', r.ok ? '정확히 37개. 1분 평균 3.7개! 토비에게 알려 주자. 머리가 맑아진다.' : '세다가 졸았다. 꿈에서도 별을 셌다.', r.ok ? { focus: 2 } : { status: { 피로: 1 } }), { roll: r.line }); } },
      { t: '그냥 바라본다', run: () => res('유성우의 밤', 'star', '아무 생각 없이 하늘만 봤다. 좋은 밤이다.', { heal: 3 }) }] };
  }
  function market() {
    return { title: '떠돌이 장터', obj: 'scale', svg: pic('scale', '떠돌이 장터'), desc: '광장 한쪽에 알록달록한 천막이 섰다. 「물약 반값! 오늘만!」', choices: [
      { t: '물약을 산다 (10골드)', run: () => S.gold < 10 ? res('떠돌이 장터', 'scale', '돈이 모자라다. 상인이 「다음 장날에!」 하고 손을 흔든다.') : res('떠돌이 장터', 'scale', '반값 물약을 샀다. 저울 눈금도 확인했다. 정확했다.', { gold: -10, item: 'potion' }) },
      { t: '저울이 정확한지 검사한다', tag: '지능 12', run: () => { const r = check('지능', 12); return Object.assign(res('떠돌이 장터', 'scale', r.ok ? '같은 추를 다섯 번 쟀더니 매번 똑같다. 정확한 저울! 상인이 고맙다며 덤을 준다.' : '재는 사이 줄이 길어졌다. 뒷사람들 눈총이 따갑다.', r.ok ? { item: 'potion' } : {}), { roll: r.line }); } },
      { t: '구경만 한다', run: () => null }] };
  }
  function study() { return res('도서관 특별 개방', 'books', '평소 잠겨 있던 서가가 열려 있다. 낡은 통계 연감을 몇 장 넘겼다. 머리가 맑아진다.', { focus: 2 }); }
  function checkPlace() {
    if (blocked()) return; const t = today(), c = gameClock(), loc = window.locOf ? window.locOf() : '';
    if (t === 'party' && MAP.id === 'inn1' && c.hh >= 17 && once('party')) return openTurn(party());
    if (t === 'festival' && loc === 'plaza' && once('festival')) return openTurn(festival());
    if (t === 'market' && loc === 'plaza' && once('market')) return openTurn(market());
    if (t === 'meteor' && (c.hh >= 20 || c.hh < 4) && /^(town|forest)$/.test(MAP.theme) && once('meteor')) return openTurn(meteor());
    if (t === 'study' && MAP.id === 'lib1' && once('study')) return openTurn(study());
    if (t === 'onsen' && MAP.id === 'onsen' && typeof window.ONSEN_DAY_SCENE === 'function' && once('onsen')) return openTurn(window.ONSEN_DAY_SCENE());
  }

  // ---------------------------------------------------------------- 날마다 달라지는 돌발 이벤트
  NPCS.mon_cabbage = { n: '양배추 몬스터', title: '탈출한 양배추', map: '_ev', mood: 'angry', aff: 0, look: { kind: 'slime', cloth: '#7ac84a' }, intro: '', again: ['(사각사각)'], acts: [{ t: '물러선다', run: () => null }], monster: true };
  const GOON = [{ t: '계속 간다', run: () => null }];
  const cab = () => ({ who: 'mon_cabbage', mood: 'angry', desc: ['양배추 한 통이 데굴데굴 굴러와 발목을 문다! 잎사귀 사이로 눈이 번뜩인다.', '골목 끝에 양배추 세 통이 탑처럼 쌓여 있다. 맨 위 양배추가 「사각!」 하고 위협한다.', '양배추 몬스터가 수레 밑에 숨어 있다가 튀어나왔다!'][Math.random() * 3 | 0], choices: [
    { t: '잡아서 자루에 넣는다', tag: '민첩 11', run: () => { const r = check('민첩', 11); return Object.assign(res('양배추 습격', 'carrot', r.ok ? '잡았다! 한스 아저씨가 보상으로 동전을 준다. 「한 통에 5골드!」' : '양배추가 미끄러져 도망쳤다. 굴러가며 사각사각 웃는다.', r.ok ? { gold: 6 } : { status: { 피로: 1 } }), { roll: r.line }); } },
    { t: '양배추가 몇 통 탈출했는지 추정해 본다', tag: '📝 문제', run: () => quizTurn({ ch: 0, who: 'mon_cabbage', head: '<b>양배추 습격</b> — 침착하게 머리를 쓰자.\n', after: ok => res('양배추 습격', 'carrot', ok ? '정확한 계산에 양배추가 얌전해졌다. 한스 아저씨가 고맙다며 수프를 끓여 준다.' : '계산하는 사이 양배추가 머리 위로 뛰어올랐다. 퉁!', ok ? { heal: 6, gold: 8 } : { hp: -2 }) }) },
    { t: '도망친다', run: () => null }] });
  const pig = () => ({ who: 'pigeon', mood: 'happy', desc: ['비둘기 떼가 머리 위를 빙글빙글 돈다. 피존 2세가 앞장섰다. 「구구. 빵.」', '광장 비둘기들이 줄을 섰다. 키 순서대로. 중앙값 비둘기가 가운데서 뿌듯해한다.', '비둘기 한 마리가 어깨에 앉아 내려가지 않는다.'][Math.random() * 3 | 0], choices: [
    { t: '빵 부스러기를 나눠 준다', run: () => res('비둘기의 날', 'feather', '비둘기들이 고맙다며 반짝이는 동전을 물어다 준다. 어디서 났는지는 묻지 않기로 했다.', { gold: 4, status: { 고양: 1 } }) },
    { t: '비둘기 수를 센다', tag: '정신 10', run: () => { const r = check('정신', 10); return Object.assign(res('비둘기의 날', 'feather', r.ok ? '정확히 23마리. 피존 2세가 「정확하다. 구구」 하고 인정해 준다.' : '세는 동안 비둘기들이 자리를 바꿨다. 다시 처음부터…', r.ok ? { focus: 1 } : {}), { roll: r.line }); } },
    { t: '조용히 지나간다', run: () => null }] });
  if (typeof EVENTS !== 'undefined') {
    EVENTS.push({ key: 'day_cabbage', w: 9, place: ['street', 'plaza', 'forest'], where: () => today() === 'cabbage', run: () => window.appearEvent ? window.appearEvent('mon_cabbage', ['(사각사각!)', '(데굴데굴)'], cab) : (openTurn(cab()), true), monster: true });
    EVENTS.push({ key: 'day_pigeon', dayEv: true, w: 8, place: ['street', 'plaza'], where: () => today() === 'pigeon', run: () => window.appearEvent ? window.appearEvent('pigeon', ['구구구!', '(푸드덕)'], pig) : (openTurn(pig()), true) });
  }
  // 양배추 · 비둘기의 날엔 돌발 이벤트가 더 자주
  setInterval(() => { try { if (S && ['cabbage', 'pigeon'].includes(today()) && S.evNext > 55) S.evNext = 40 + (Math.random() * 15 | 0); } catch (e) {} }, 3000);
  // 편향단 휴일
  if (typeof maybeBias === 'function') { const _mb = maybeBias; window.maybeBias = maybeBias = function () { if (today() === 'calm') return false; return _mb.apply(this, arguments); }; }
  // 행운의 날: 운 판정 −2
  if (typeof check === 'function') { const _ck = check; window.check = check = function (stat, dc) { if (stat === '운' && today() === 'lucky') dc -= 2; return _ck.call(this, stat, dc); }; }
  // 소나기의 날: 바깥에 비
  const rain = document.createElement('div'); rain.id = 'dayrain'; document.body.appendChild(rain);
  // 도트 빗방울 (캔버스): 짧은 빗줄기가 실제로 비스듬히 떨어진다. 빗방울 모양은 2프레임(긴 줄 ↔ 짧은 줄+점)으로 번갈아,
  // 바닥에 닿으면 2프레임 물튀김. 3배 크기 도트로 그려 픽셀 느낌을 살린다. (예전 CSS 배경 방식은 제자리에서 깜빡여 멈춘 것처럼 보였다)
  const rcv = document.createElement('canvas'); rcv.id = 'dayrain-cv'; document.body.appendChild(rcv);
  const rx = rcv.getContext('2d'); const PX = 3; let drops = [], splash = [], rOn = false, rLast = 0, rFrame = 0, burstUntil = 0;
  function rSize() { const w = Math.ceil(innerWidth / PX), h = Math.ceil(innerHeight / PX); if (rcv.width !== w || rcv.height !== h) { rcv.width = w; rcv.height = h; drops = []; } }
  // 빗방울: 성기고 흐리게, 30fps로 부드럽게 비스듬히 (꼬리는 점점 옅어진다)
  function rSeed() { const n = Math.round(rcv.width * rcv.height / 300); while (drops.length < n) drops.push({ x: Math.random() * (rcv.width + 40), y: Math.random() * rcv.height, v: 1.6 + Math.random() * 1.1, g: rcv.height * (.5 + Math.random() * .5), a: .22 + Math.random() * .2, l: 3 + (Math.random() * 3 | 0) }); }
  function rStep(t) {
    if (!rOn) return; requestAnimationFrame(rStep);
    if (t - rLast < 33) return; rLast = t;
    rSize(); rSeed(); const W = rcv.width, H = rcv.height; rx.clearRect(0, 0, W, H);
    for (const d of drops) {
      d.y += d.v; d.x -= d.v * .22;
      if (d.y >= d.g) { if (Math.random() < .35) splash.push({ x: d.x | 0, y: d.g | 0, f: 0 }); d.y = -4 - Math.random() * 30; d.x = Math.random() * (W + 40); d.g = H * (.5 + Math.random() * .5); }
      const x = Math.round(d.x), y = Math.round(d.y);
      for (let k = 0; k < d.l; k++) { rx.fillStyle = `rgba(205,225,250,${(d.a * (1 - k / (d.l + 1))).toFixed(3)})`; rx.fillRect(x + Math.round(k * .22), y - k, 1, 1); }
    }
    splash = splash.filter(s => { const al = s.f < 3 ? .22 : .12; rx.fillStyle = `rgba(215,232,255,${al})`; const r = s.f < 3 ? 1 : 2; rx.fillRect(s.x - r, s.y, 1, 1); rx.fillRect(s.x + r, s.y, 1, 1); return ++s.f < 6; });
  }
  function setRain(on) { rain.classList.toggle('on', on); rcv.classList.toggle('on', on); if (on && !rOn) { rOn = true; requestAnimationFrame(rStep); } else if (!on) rOn = false; }
  window.DAYRAIN_BURST = ms => { burstUntil = Date.now() + (ms || 25000); syncRain(); };
  // 「갑작스러운 소나기」 돌발 이벤트가 뜨면 잠깐 비를 내린다
  if (typeof openTurn === 'function') { const _ot = openTurn; window.openTurn = openTurn = function (t) { try { if (t && /소나기/.test(t.title || '') && MAP && /^(town|forest)$/.test(MAP.theme)) window.DAYRAIN_BURST(30000); } catch (e) {} return _ot.apply(this, arguments); }; }
  function syncRain() {
    const wet = !!(S && MAP && (today() === 'rain' || Date.now() < burstUntil)), out = !!(MAP && /^(town|forest)$/.test(MAP.theme));
    setRain(wet && out);
    // ☔ 빗소리: 바깥은 크게, 실내는 작고 먹먹하게, 동굴 · 던전은 안 들림
    try { AudioSys.rain(wet ? (out ? 1 : MAP.theme === 'interior' ? .4 : 0) : 0); } catch (e) {}
  }

  // ---------------------------------------------------------------- 상단 표시
  function chip() {
    const box = document.querySelector('#hud .topbar .locbox'); if (!box || !S) return;
    let el = box.querySelector('.dayev'); if (!el) { el = document.createElement('div'); el.className = 'dayev'; box.appendChild(el); }
    const d = DAYS[today()], txt = `${d.ic} ${d.n}`;
    if (el.textContent !== txt) { el.textContent = txt; el.title = d.desc; el.classList.toggle('special', today() !== 'none'); }
  }

  // ---------------------------------------------------------------- 돌리기
  setInterval(() => {
    try {
      if (!S || !MAP) return;
      ensureDay(); chip(); syncRain();
      if (!S.dayEv.told && gameClock().hh >= 6 && !blocked()) announce();
      else checkPlace();
    } catch (e) { console.warn('dayev', e); }
  }, 2000);

  const st = document.createElement('style');
  st.textContent = `
  #hud .topbar .locbox .dayev { margin-top: 5px; display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 3px; font: 800 11px/1.5 'Galmuri11', sans-serif; color: #e8dcc8; background: rgba(255,255,255,.08); box-shadow: inset 0 0 0 1px rgba(255,255,255,.12); max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: help; }
  #hud .topbar .locbox .dayev.special { color: #2a1a08; background: linear-gradient(180deg, #ffe27a, #f0b43a); box-shadow: 0 0 0 1px #6a3a10, 0 0 10px rgba(255,210,80,.45); animation: dayevGlow 2.4s ease-in-out infinite; }
  @keyframes dayevGlow { 50% { box-shadow: 0 0 0 1px #6a3a10, 0 0 16px rgba(255,210,80,.75); } }
  #dayrain { position: fixed; inset: 0; z-index: 4; pointer-events: none; opacity: 0; transition: opacity 1.5s; background: rgba(30,50,85,.09); }
  #dayrain-cv { position: fixed; inset: 0; width: 100vw; height: 100vh; z-index: 4; pointer-events: none; image-rendering: pixelated; opacity: 0; transition: opacity 1.5s; }
  #dayrain-cv.on { opacity: .85; }
  #dayrain.on { opacity: 1; }
  @media (prefers-reduced-motion: reduce) { #dayrain { animation: none; } }`;
  document.head.appendChild(st);
})();
