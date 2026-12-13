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
  // ---- 📷 수학과 상관없는 일상 글 (셀카 · 풍경 · 음식) ----
  //  pic: 'selfie' 는 제공된 초상화 일러스트를 사진 틀에 넣어 보여 준다(새로 그리지 않음). 그 밖은 도트 사물 사진.
  const LIFE = [
    ['moa', 'selfie', '분수 앞에서 한 장 📸 손주가 이렇게 찍는 거라더구나. 할미 잘 나왔니?'],
    ['moa', 'pie', '오늘 구운 사과 파이 🥧 식기 전에 오는 사람이 임자란다.'],
    ['marta', 'soup', '오늘의 스튜. 당근이 좀 많이 들어갔어. 불만 있으면 직접 끓여.'],
    ['marta', 'selfie', '여관 개업 기념일 셀카. 10년째 똑같은 앞치마. 패션은 일관성이지.'],
    ['godric', 'cup', '딸꾹. 오늘의 한 잔 🍺 …이건 물이야. 진짜야. 의사 선생님이 보고 계셔.'],
    ['godric', 'selfie', '어제 모험담 기념 셀카. 왼쪽 볼에 묻은 건 영광의 흔적(소스)임.'],
    ['lyra', 'selfie', '공연 끝나고 한 컷 🎻 오늘 관객 12명! 그중 3명은 비둘기였지만 박수는 제일 컸어.'],
    ['lyra', 'bell', '새 노래 녹음 중 🎶 제목 추천받아요. 「광장의 비둘기 발라드」 vs 「분수는 왜 거꾸로」'],
    ['saira', 'crystal', '오늘의 수정 구슬 🔮 …뿌옇다. 아, 닦는 걸 잊었네.'],
    ['saira', 'selfie', '점집 신상 베일 ✨ 신비로워 보이나요? 앞이 잘 안 보여요.'],
    ['leon', 'selfie', '훈련 끝! 땀범벅 셀카 💪 기사단장님한테 「셀카 찍을 시간에 한 바퀴 더」 들었어요.'],
    ['leon', 'hammer', '새 목검 받았어요! 이름은 「정규분포」로 지을까 했는데… 너무 길대요.'],
    ['owen', 'clipboard', '오늘 게시판에 붙은 글 17장. 그중 5장이 「고양이 찾습니다」. 고양이들 다 어디 간 걸까요.'],
    ['owen', 'selfie', '서기 생활 3년 차 셀카. 잉크 자국은 직업병입니다.'],
    ['toby', 'moon', '달이 너무 예뻐서 찍었어요 🌙 …근데 사진엔 점 하나만 나왔어요.'],
    ['toby', 'selfie', '천문대에서 밤새고 아침 셀카 😵 눈 밑 그림자가 별자리 같대요.'],
    ['monte', 'books', '반납 연체 도서 더미. 가장 오래된 건 47년 됐다네. 연체료는… 계산하지 않겠네.'],
    ['minji', 'selfie', '시험 끝!!! 해방 셀카 🎉 이제 3일 동안 숫자 안 볼 거임 (내일 또 시험)'],
    ['minji', 'cup', '카페인 4잔째 ☕ 손이 떨려서 사진도 흔들림 ㅋㅋ'],
    ['kiara', 'potion', '실험하다 폭발함 💥 다행히 다친 사람 없음. 눈썹 반쪽만 없음.'],
    ['kiara', 'selfie', '눈썹 다시 그린 기념 셀카. 좌우 대칭 맞나요? 솔직하게 말해 주세요.'],
    ['volkan', 'hammer', '오늘 만든 칼. 이름은 없다. 칼은 이름이 아니라 날로 말한다.'],
    ['volkan', 'selfie', '…셀카라는 걸 찍어 보라길래. (대장간 불빛이 너무 세서 얼굴이 빨갛다)'],
    ['serena', 'candle', '저녁 기도 시간 🕯 오늘 하루도 무사히 지나갔어요. 다들 푹 쉬세요.'],
    ['serena', 'selfie', '신전 정원에 꽃이 피었어요 🌸 꽃이랑 같이 한 장.'],
    ['categoria', 'coin', '오늘 상회 매출 인증 💰 (숫자는 비밀. 상인은 장부를 보여 주지 않는다)'],
    ['silva', 'feather', '숲에서 주운 깃털 🪶 무슨 새 건지 아는 사람?'],
    ['silva', 'selfie', '숲 산책 셀카 🌲 뒤에 다람쥐가 찍혔는데 찾아보세요.'],
    ['fairy', 'mushroom', '오늘의 버섯 고리 🍄 들어오면 요정 나라! (나올 땐 책임 못 짐)'],
    ['fairy', 'selfie', '요정 필터 셀카 ✨ 원래 이렇게 반짝여요. 필터 아님.'],
    ['gamli', 'gem', '오늘 캔 원석 💎 …은 아니고 그냥 반짝이는 돌. 그래도 예쁘잖아.'],
    ['skelly', 'bone', '딸깍딸깍. 오늘 뼈 닦는 날 🦴 광택이 장난 아니지?'],
    ['skelly', 'selfie', '셀카 찍었는데 웃는 건지 원래 이런 건지 모르겠대. 원래 이런 거야.'],
    ['pielle', 'pie', '파이(π)의 날은 아니지만 파이(🥧)는 먹습니다.'],
    ['elena', 'selfie', '오늘 머리 잘랐어요 ✂ 길이가 e cm 줄었어요. …농담이에요. 2.7cm예요.'],
    ['prime', 'dice', '주사위 7개 굴렸다. 전부 소수 눈. 오늘 운 좋다. (1은 소수 아님. 상식.)'],
    ['gregory', 'rocks', '새로 모은 돌들 🪨 이번엔 예쁜 것만 고르지 않았어요. 진짜예요.'],
    ['park', 'flag', '오늘도 순찰 완료. 광장 이상 없음. 비둘기 2마리 수상함.'],
    ['bayes', 'cup', '허허, 차 한 잔. 따뜻할 확률 90%로 예측했는데 미지근하군.'],
    ['pigeon', 'acorn', '구구. 오늘의 수확. 구구구.'],
    ['pigeon', 'selfie', '구구. (셀카 찍는 법 배움) 구구.'],
    ['nobody', 'letter', '…'],
    ['bruno', 'torch', '야간 순찰 중 횃불. 셀카? 안 찍는다. …이건 횃불 사진이다.'],
    ['estima', 'starmap', '오늘 밤 별 지도 🌌 오른쪽 아래 별은 내가 이름 붙였다. 비밀이다.'],
    ['hans', 'lantern', '안개숲 등불 점검 완료 🏮 오늘 밤도 길 잃는 사람 없기를.'],
    ['daisy', 'flowerpot', '길드 창가에 화분 들였어요 🌼 이름은 「접수 1번」이에요.'],
    ['luna', 'selfie', '접수대 셀카 🙋‍♀️ 의뢰서 밀린 건 못 본 걸로 해 주세요.'],
    ['ch_kage', 'moon', '크큭… 오늘 밤 달이 피처럼 붉다. (사진은 그냥 노란 달)'],
    ['ch_kage', 'selfie', '…어둠의 셀카다. 붕대 위치 3번 고쳤다. 아무도 묻지 마라.'],
    ['ch_jei', 'selfie', '폼 미친 셀카 투척 😎 요오오이~ 좋아요 100개 가즈아'],
    ['ch_jei', 'chicken', '닭 쫓다가 넘어짐 ㅋㅋㅋ 닭이 이김. 닭 폼 미쳤다.'],
    ['bf_tora', 'box', '오늘 나른 짐 38개 📦 …39개째는 제가 들어가서 잤어요.'],
    ['bf_nuri', 'scale', '새 저울 들였다 ⚖ 이번 건 정직함. 진짜로.'],
    ['bf_kong', 'letter', '오늘 편지 배달 완료 ✉ 꼬리가 아직도 흔들려요!'],
    ['bf_kong', 'selfie', '배달 끝 셀카 🐶 우편 가방 새로 샀어요!'],
    ['bf_mio', 'yarn', '새 실 들어옴 🧶 …놀고 싶은 거 참는 중. 참는 중이라고.'],
    ['bf_mio', 'selfie', '새 옷 시착 셀카. 직접 만든 거야. 칭찬은 받아 줄게.'],
    ['bf_garo', 'hammer', '훈련용 허수아비 새로 세웠다. 맞을 준비 된 사람.'],
    ['bf_sora', 'star', '오늘 밤 별점 ⭐ 「당신의 하루는 표준편차 안에 있습니다」'],
    ['bf_sora', 'selfie', '별 보러 나왔다가 셀카 🦊 꼬리가 반쯤 잘렸네요.'],
    ['bf_dodo', 'acorn', '도토리 1000개 달성!!! 🌰 (세다가 3번 까먹음)'],
    ['bf_dodo', 'selfie', '도토리 산 앞에서 인증샷!'],
    ['baldri', 'clipboard', '오늘 학당 출석 7명. 공책 잃어버린 사람 4명. …공책은 교실 바닥에 있어요.'],
    ['baldri', 'selfie', '학당 앞 셀카 🏫 자는 손에 안 들었어요. 진짜로.']
  ];
  LIFE.forEach(([from, pic, text], i) => MSGS.push({ id: 'life_' + i, from, kind: 'life', pic, when: () => true, text }));
  // 대본이 없는 친구의 일상 글
  const GEN_LIFE = [['selfie', '오늘의 셀카 📸 날씨가 좋아서 한 장.'], ['soup', '점심 메뉴 인증 🍲 맛있었다!'], ['flowerpot', '길가에 핀 꽃 🌼 그냥 예뻐서.'], ['moon', '오늘 밤 달 🌙'], ['cup', '오후의 따뜻한 차 한 잔 ☕'], ['selfie', '머리 잘랐어요! 어때요?'], ['chicken', '닭이 쫓아와서 도망침… 🐔'], ['bell', '광장 종소리 들으며 산책 중 🔔']];
  // 대본이 없는 친구: 용어 풀이 사전에서 그날의 팁 하나
  function genericFor(id) {
    if (Math.random() < .6) { const g = GEN_LIFE[(hash(id) + clk().n) % GEN_LIFE.length]; return { id: 'genl_' + id + '_' + clk().n, from: id, kind: 'life', pic: g[0], text: g[1] }; }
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
    const msg = push(def.from, text, def.kind, Object.assign(def.meet ? { meet: def.id } : {}, def.pic ? { pic: def.pic } : {}));
    m.sent[def.id] = clk().n; m.last = Date.now();
    if (def.meet) m.meets[def.id] = { from: def.from, map: def.meet.map, near: def.meet.near, reward: def.meet.reward, day: clk().n, done: false };
    popup(def.from, text, def.kind);
    try { save(); } catch (e) {}
    refreshBadges();
    return msg;
  }
  function blocked() { return !S || !MAP || (window.inPuzzleZone && window.inPuzzleZone()) || cutOpen || transitioning || window._elseOn || window._raidOn || window._tutOpen || !flag('met_bruno') || !flag('phone_story') || (S.dayEv && S.dayEv.id === 'halluc'); } // 벨폰을 얻기 전엔 알림 없음
  function tick() {
    if (blocked()) return;
    const m = M(), now = Date.now();
    if (!m.boot) { m.boot = now; return; }
    if (now - m.boot < 45000) return;                 // 게임 시작 직후엔 조용히
    if (now - (m.last || 0) < 150000) return;         // 게시물 사이 최소 2분 30초
    if (Math.random() > .35) return;                  // 너무 규칙적이지 않게
    const cs = new Set(contacts()); if (!cs.size) return;
    let pool = MSGS.filter(d => cs.has(d.from) && NPCS[d.from] && !(d.id in m.sent) && safeWhen(d));
    const open = Object.values(m.meets).filter(x => !x.done).length; if (open >= 2) pool = pool.filter(d => d.kind !== 'meet');
    let pick = null;
    if (pool.length) { const w = pool.map(d => d.kind === 'meet' ? 1 : d.kind === 'life' ? 3 : d.kind === 'tip' ? 2 : 2); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) { pick = pool[i]; break; } } pick = pick || pool[0]; }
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
  function popup(id, text, kind, tg) { try { window.NOTI_LOG && window.NOTI_LOG(`${nm(id)}: ${text}`, kind === 'reply' ? '벨스타그램 답글' : kind === 'dm' ? '벨스타그램 DM' : '벨스타그램'); } catch (e) {} if (S && S.msgrMute) { try { AudioSys.sfx('blip'); } catch (e) {} return; } Q.push([id, text, kind, tg]); if (!popOn) nextPop(); }
  function nextPop() {
    if (!Q.length) { popOn = false; return; }
    if (cutOpen || window._elseOn || (window.inPuzzleZone && window.inPuzzleZone())) { popOn = true; setTimeout(nextPop, 1500); return; }
    popOn = true; const [id, text, kind, tg] = Q.shift();
    // 벨스타그램을 보고 있으면 팝업 대신 화면만 새로 고친다
    if (document.querySelector('#phone.on .ph-list.mg-host')) { try { AudioSys.sfx('blip'); } catch (e) {} if (!tg && document.querySelector('#phone .ig-feed')) openList(); setTimeout(nextPop, 300); return; }
    pop.innerHTML = `<button class="mp-card" type="button">${avatar(id, 38)}<span class="mp-body"><span class="mp-top"><b>${esc(nm(id))}</b><i>${kind === 'reply' ? '💬 답글' : kind === 'dm' ? '✉ DM' : (KIND[kind] || '') + ' 새 게시물'}</i></span><span class="mp-text">${esc(text)}</span></span></button>`;
    pop.classList.remove('out'); void pop.offsetWidth; pop.classList.add('on');
    try { AudioSys.sfx('msg'); } catch (e) {}
    pop.querySelector('.mp-card').onclick = () => { hidePop(true); if (kind === 'dm' && window.DM) { if (!document.querySelector('#phone.on') && typeof window.openPhone === 'function') window.openPhone({ instant: true, silent: true }); DM.open(id); } else if (tg) openPost(tg[0], tg[1]); else openChat(id); };
    clearTimeout(pop._t); pop._t = setTimeout(() => hidePop(), 4200);
  }
  function hidePop(fast) { clearTimeout(pop._t); pop.classList.add('out'); setTimeout(() => { pop.classList.remove('on', 'out'); nextPop(); }, fast ? 120 : 380); }

  // ---------------------------------------------------------------- 📸 벨스타그램 (인스타그램 모양)
  //  · 친구가 보낸 메시지는 「게시물」이 된다. 다른 친구들이 댓글을 달고, 나도 댓글을 남기면
  //    글쓴이가 내 댓글 아래에 대댓글(답글)로 답해 준다. 친구 댓글에 답글을 달 수도 있다.
  //  ※ 프로필 사진은 제공된 인물 일러스트(portraitHTML)만 쓴다. 초상화가 없는 인물은 이름 첫 글자.
  //  ※ 게시물 사진 칸에는 인물을 그리지 않고, 기존 도트 사물(pixHTML)만 쓴다.
  const KIND_PIC = { tip: 'books', chat: 'lantern', joke: 'star', meet: 'flag', life: 'flowerpot' };
  const KIND_LBL = { tip: '📘 오늘의 개념', chat: '💬 일상', joke: '😂 유머', meet: '📍 약속', life: '📷 일상' };
  const KIND_BG = { tip: ['#8fd3ff', '#3a6ad8'], chat: ['#ffe39a', '#f08a3a'], joke: ['#ffb8e0', '#c84aa8'], meet: ['#b8f0a0', '#2a9a6a'], life: ['#ffd6c8', '#e86a8a'] };
  // 다른 친구들이 다는 댓글 (종류별 + 말버릇 있는 친구는 자기 말투)
  const COMMENTS = {
    tip: ['오 이거 시험에 나옴 ㄷㄷ', '저장해 둠 📌', '설명 진짜 쉽다', '이제야 이해했어요!', '표지판보다 이게 더 쉬움', '내일 시험인데 살았다…', '이거 공식 외우는 법 있어요?', '헐 나 이거 반대로 알고 있었음', '정리 감사합니다 🙏', '친구한테 공유함', '그림으로 보니까 확 와닿네', '이게 그 뜻이었구나…', '선생님보다 낫다 ㅋㅋ', '3번 읽었는데 4번째에 이해함', '공책에 베껴 적음 ✍', '이거 노트에 바로 옮겼어요', '선생님보다 설명 잘함 ㅋㅋ', '와 머리에 쏙쏙 들어온다', '다음 편 언제 나와요?', '친구한테 공유함!', '예시가 찰떡이네'],
    chat: ['ㅋㅋㅋ 공감', '오늘도 고생 많았어요', '👍', '나도 거기 있었는데!', '오 진짜요?', '헐 대박', '부럽다~', '저도 오늘 그랬어요', '내일 같이 가요!', '이거 실화임?', '조심해요!', '오늘 날씨 좋더라', '푹 쉬어요 🌙', '와 몰랐네', '응원합니다!', '오늘 날씨 진짜 좋았지', '나도 끼워 줘~', 'ㅋㅋ 그 장면 봤어', '푹 쉬어!', '광장에서 봤어요!', '이따 같이 밥 먹을래?', '완전 공감해요', '힘내요 💪'],
    joke: ['ㅋㅋㅋㅋㅋ', '아 썰렁해… 🥶', '웃음 참다 실패함', '🤣🤣', '이건 좀…ㅋㅋ', '아침부터 이러기임?', '이걸 웃으면 지는 거다', '…졌다 ㅋㅋㅋ', '아재 개그 장인', '오늘 개그 폼 미쳤다', '다음 편 기대함', '친구한테 써먹어야지', '분위기 영하 10도', '박수 👏👏', '이 개그 저작권 있음?', '웃다가 의자에서 떨어짐', '아 진짜 못 말려 ㅋㅋㅋ', '개그 장인 인정', 'ㅋㅋㅋ 이거 친구한테 보냄', '반쯤 웃었어요 (나머지 반은 내일)'],
    meet: ['나도 가도 돼요?', '부럽다…', '좋겠다!', '거기 어디예요?', '나는 왜 안 불러요 😢', '맛있는 거 남겨 줘요', '시간 맞으면 갈게요!', '후기 올려 주세요', '나도 갈래요!!', '몇 시예요?', '간식 챙겨 갈게요', '다음엔 저도 불러 줘요', '재밌겠다 🥹'],
    life: ['사진 잘 나왔다!', '오 분위기 미쳤다', '😍😍', '와 예쁘다', '어디예요? 가 보고 싶다', '필터 뭐 썼어요?', '셀카 장인 등장', '오늘 얼굴 폼 좋네', '맛있겠다…🤤', '배고파졌어요', '나도 거기 가고 싶다', '저장각 📌', '프사 해도 되겠다', '좋아요 백 번 누름', '이게 벨레스타 감성이지', '부럽다 진짜', '사진 찍어 준 사람 누구?', '헐 귀여워', '역광인데 잘 나왔네', '오늘도 행복해 보여서 좋다']
  };
  const VOICE = { pigeon: ['구구.', '구구구.', '구. (좋아요)', '와 오늘 분위기 다르다', '사진 색감 미쳤다', '이거 프사 해요', '뒤에 풍경도 예쁘다', '저 여기 가 봤어요!', '귀여워 😆', '일상 공유 좋아요', '저도 오늘 여기 지나갔는데!'], nobody: ['.', '…', '.'], skelly: ['딸깍딸깍 ㅋㅋ', '뼈 때리네', '딸깍! (좋아요)'], godric: ['딸꾹. 좋다!', '딸꾹… 나도 끼워 줘', '한 잔 하자 딸꾹'], ch_jei: ['폼 미쳤다 ㄹㅇ', '요오오이~', '킹받네 ㅋㅋ', '이거 완전 국룰'], ch_kage: ['크큭… 나쁘지 않군', '…어둠이 반응한다', '흥. (좋아요 누름)'], prime: ['댓글 7번째로 쓰고 싶었다', '좋다. 소수처럼.'], moa: ['아이고 예뻐라~', '밥은 먹었니?', '할미가 좋아요 눌렀다'], bruno: ['…좋다.', '순찰 중에 봤다.', '늦게 다니지 마라.'], fairy: ['히히 ✨', '반짝반짝!'], bf_kong: ['멍! 최고예요!', '꼬리 흔드는 중 🐶'], bf_mio: ['…나쁘지 않네.', '흥, 귀엽긴.'], bf_dodo: ['도토리 하나 드림 🌰'], minji: ['헐 대박 ㅋㅋㅋ', '나 시험 끝나면 같이 가!'] };
  // 내가 남길 수 있는 댓글 (톤: pos 칭찬 · fun 장난 · q 질문 · cool 시큰둥)
  const MY = {
    tip: [['고마워요! 📘 저장했어요', 'pos'], ['아직 좀 어려워요…', 'q'], ['오 이거 표지판에서 봤어요!', 'pos'], ['예시 하나만 더 주세요!', 'q'], ['시험에 나오면 밥 살게요', 'fun'], ['이해 완료 ✅', 'pos'], ['그럼 반대 경우는요?', 'q'], ['머리가 터질 것 같아요 🤯', 'fun'], ['공책에 옮겨 적었어요', 'pos'], ['솔직히 반만 이해함', 'cool'], ['이걸 왜 이제 알았지', 'pos'], ['다음 개념도 올려 주세요!', 'q']],
    chat: [['ㅎㅎ 그렇군요', 'cool'], ['오늘도 수고했어요!', 'pos'], ['저도요!', 'pos'], ['진짜요? 자세히 알려 줘요', 'q'], ['ㅋㅋㅋ 상상됨', 'fun'], ['조심해요!', 'pos'], ['내일 같이 가요', 'q'], ['헐 대박', 'fun'], ['응원합니다 💪', 'pos'], ['그래서 어떻게 됐어요?', 'q'], ['…흠.', 'cool'], ['푹 쉬어요 🌙', 'pos']],
    joke: [['ㅋㅋㅋㅋ', 'fun'], ['…썰렁해요 🥶', 'cool'], ['다음 편 주세요', 'q'], ['웃었으니 제가 진 걸로', 'fun'], ['이걸 누가 웃어요 ㅋㅋㅋ (나)', 'fun'], ['박수 👏', 'pos'], ['점수: 3점 (10점 만점)', 'cool'], ['친구한테 써먹을게요', 'pos'], ['아 배 아파 ㅋㅋㅋ', 'fun'], ['그 개그 제가 먼저 생각했는데', 'q']],
    meet: [['곧 갈게요!', 'pos'], ['조금 늦을지도요', 'cool'], ['무조건 갑니다 🏃', 'pos'], ['뭐 가져갈까요?', 'q'], ['친구 데려가도 돼요?', 'q'], ['기대돼요!', 'pos'], ['지금 출발!', 'fun'], ['어디로 가면 돼요?', 'q']],
    life: [['사진 잘 나왔다!', 'pos'], ['와 예뻐요 😍', 'pos'], ['어디예요? 가 보고 싶어요', 'q'], ['필터 뭐예요?', 'q'], ['셀카 장인 인정', 'pos'], ['저도 찍어 주세요 📸', 'q'], ['얼굴 폼 미쳤다', 'fun'], ['맛있겠다… 한 입만', 'fun'], ['배고파졌잖아요', 'fun'], ['프사 각!', 'pos'], ['…뒤에 뭐 찍혔는데요?', 'q'], ['좋아요 백 번 누름', 'pos'], ['다음엔 같이 찍어요', 'pos'], ['역광이에요 ㅋㅋ', 'cool'], ['오늘 기분 좋아 보여요', 'pos'], ['어제랑 똑같은데요? ㅋㅋ', 'cool']]
  };
  const BACKT = {
    pos: ['고마워! 😊', '역시 너밖에 없다', '헤헤 칭찬 받으니 좋다', '좋게 봐 줘서 고마워!', '덕분에 기분 좋아졌어', '다음에도 올릴게!', '👍👍'],
    fun: ['ㅋㅋㅋㅋ 너도 웃기다', '야 ㅋㅋㅋ', '그건 좀 ㅋㅋ', '아 진짜 ㅋㅋㅋ 인정', '센스 무엇', '😂😂'],
    q: ['좋은 질문! 다음에 만나면 자세히 알려 줄게', '음… 그건 직접 와서 보는 게 빨라', '비밀이야 🤫', '오 그거 나도 궁금했어', '내일 광장에서 얘기해 줄게', '하나씩 천천히 하자'],
    cool: ['…반응 차갑다 ㅋㅋ', '흥, 그래도 좋아요는 눌러 줘', '알았어 알았어 ㅎㅎ', '다음엔 감동시켜 주지', '솔직해서 좋네']
  };
  const TO_FRIEND = [['ㅋㅋ 그러니까요', 'fun'], ['완전 동의!', 'pos'], ['오 같이 해요', 'q'], ['😆', 'fun'], ['반가워요!', 'pos'], ['그쵸? 저도 그 생각', 'pos'], ['…님 댓글이 더 웃김', 'fun'], ['어디서 봤어요?', 'q']];
  const FRIEND_BACK = ['ㅎㅎ 그쵸?', '맞아요!', '😆', '다음에 같이 봐요!', '오 반가워요!', 'ㅋㅋㅋ 통했다', '우리 친구 하자', '댓글 친구 1호!'];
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
    const n = others.length ? 1 + (hash(post.at + from) % Math.min(4, others.length)) : 0;
    for (let i = 0; i < n; i++) {
      const who = others[hash(post.at + '_' + i) % others.length]; if (post.cm.some(c => c.who === who)) continue;
      const pool = (VOICE[who] && hash(who + post.at) % 2 === 0) ? VOICE[who] : (COMMENTS[post.kind] || COMMENTS.chat);
      const text = pick(pool, post.at + who + i);
      if (i === 0 || post._old) post.cm.push({ who, text, hm: post.hm, day: post.day, rep: [] });
      else { const m = M(); m.pend = m.pend || []; m.pend.push({ id: from, at: post.at, ci: -1, who, text, due: Date.now() + 20000 + i * (40000 + Math.random() * 160000) }); } // 다른 친구들 댓글은 시간 차를 두고
    }
    post.likes = 3 + hash(from + post.at) % (post.kind === 'life' ? 90 : 38);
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
  // 게시물 · 댓글 시각: 3일 이내는 「방금 · N분 전 · N시간 전 · N일 전」, 그보다 오래되면 「N일째 HH:MM」 (게임 속 시계 기준 · 하루는 06:00에 시작)
  const absMin = (day, hm) => { const m = /^(\d{1,2}):(\d{2})/.exec(hm || ''); const t = m ? (+m[1] * 60 + +m[2] - 360 + 1440) % 1440 : 0; return (day - 1) * 1440 + t; };
  const when = p => {
    if (p.day === undefined) return '';
    try {
      const c = clk(), d = absMin(c.ord, c.hm) - absMin(+p.day, p.hm);
      if (d >= 0 && d < 3 * 1440) return d < 1 ? '방금' : d < 60 ? `${d}분 전` : d < 1440 ? `${Math.floor(d / 60)}시간 전` : `${Math.floor(d / 1440)}일 전`;
    } catch (e) {}
    return `${p.day}일째 ${p.hm || ''}`;
  };
  // 게시물 반응: 친구들이 남긴 이모지 수 + 내가 고른 반응 하나
  const RX = ['❤️', '😂', '😮', '😢', '👏', '🔥', '🥺', '💯'];
  function reactBar(id, i, p) {
    const k = p.kind || 'chat', base = { tip: [5, 0, 3, 0, 6, 2, 0, 4], chat: [6, 3, 2, 1, 2, 1, 2, 1], joke: [3, 9, 1, 0, 3, 2, 0, 2], meet: [5, 1, 2, 1, 3, 3, 2, 1], life: [9, 2, 4, 0, 3, 5, 3, 2] }[k] || [5, 2, 2, 1, 2, 2, 1, 1];
    return `<div class="ig-rx">${RX.map((e, n) => { const c = Math.max(0, Math.round(base[n] * ((hash(p.at + e) % 7) / 3))) + (p.rx === e ? 1 : 0); return `<button type="button" data-rx="${e}" class="${p.rx === e ? 'on' : ''}">${e}<small>${c || ''}</small></button>`; }).join('')}</div>`;
  }
  const ring = (id, size, on) => `<span class="ig-ring ${on ? 'on' : ''}">${avatar(id, size)}</span>`;
  function shell(tab, inner, head) {
    return `<div class="ig"><div class="ig-head">${head || '<b class="ig-logo">Belstagram</b>'}<button type="button" class="ig-mute" title="알림">${S.msgrMute ? '🔕' : '🔔'}</button></div><div class="ig-scroll">${inner}</div>
      <nav class="ig-nav"><button type="button" data-tab="home" class="${tab === 'home' ? 'on' : ''}">🏠<small>홈</small></button><button type="button" data-tab="friends" class="${tab === 'friends' ? 'on' : ''}">👥<small>친구</small></button><button type="button" data-tab="act" class="${tab === 'act' ? 'on' : ''}">❤<small>활동</small></button><button type="button" data-tab="dm" class="${tab === 'dm' ? 'on' : ''}">✉<small>DM${window.DM && DM.unread() ? ` <b class="ig-dmb">${DM.unread()}</b>` : ''}</small></button></nav></div>`;
  }
  function wire(list) {
    list.querySelector('.ig-mute').onclick = () => { S.msgrMute = !S.msgrMute; try { AudioSys.sfx('tap'); } catch (e) {} save(); toast(S.msgrMute ? '🔕 새 게시물 알림을 껐다' : '🔔 새 게시물 알림을 켰다'); list.querySelector('.ig-mute').textContent = S.msgrMute ? '🔕' : '🔔'; };
    list.querySelectorAll('.ig-nav button').forEach(b => b.onclick = () => { try { AudioSys.sfx('tap'); } catch (e) {} ({ home: openList, friends: openFriends, act: openActivity, dm: () => window.DM && DM.open() })[b.dataset.tab](); });
    list.querySelectorAll('[data-prof]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); try { AudioSys.sfx('tap'); } catch (er) {} openProfile(b.dataset.prof); }));
    list.querySelectorAll('[data-post]').forEach(b => b.addEventListener('click', () => { try { AudioSys.sfx('tap'); } catch (er) {} const [id, i] = b.dataset.post.split('|'); openPost(id, +i); }));
    list.querySelectorAll('.ig-like').forEach(b => b.onclick = e => { e.stopPropagation(); const [id, i] = b.dataset.lk.split('|'); const p = M().th[id][+i]; p.liked = !p.liked; try { AudioSys.sfx(p.liked ? 'coin' : 'tap'); } catch (er) {} b.classList.toggle('on', p.liked); b.textContent = p.liked ? '♥' : '♡'; const c = b.closest('.ig-post').querySelector('.ig-likes'); if (c) c.textContent = `좋아요 ${(p.likes || 0) + (p.liked ? 1 : 0)}개`; if (p.liked && S.aff && !p.likedOnce) { p.likedOnce = true; S.aff[id] = (S.aff[id] !== undefined ? S.aff[id] : (NPCS[id].aff || 0)) + 1; } try { save(); } catch (er) {} });
  }
  // 게시물 사진: 셀카(제공된 초상화를 사진 틀에) · 도트 사물 사진
  const STICK = ['✨', '💖', '🌸', '⭐', '🎀', '🍀', '☀', '🌙', '💫', '🫶'];
  function selfieOK(id) { try { const h = typeof portraitHTML === 'function' && NPCS[id] ? portraitHTML(id, NPCS[id].look, 'happy') : ''; return h && !/pf-empty|준비 중|mon-pic|pxobj/.test(h) ? h : ''; } catch (e) { return ''; } }
  function photoInner(id, p, small) {
    const k = p.kind || 'chat';
    if (p.pic === 'selfie') { const h = selfieOK(id); if (h) { const sd = hash(p.at + id); const st = small ? '' : `<i class="ig-st" style="left:${12 + sd % 20}%;top:${10 + sd % 15}%">${STICK[sd % STICK.length]}</i><i class="ig-st" style="right:${10 + (sd >>> 3) % 18}%;bottom:${14 + (sd >>> 5) % 20}%">${STICK[(sd >>> 4) % STICK.length]}</i>`; return `<div class="ig-selfie" style="--rot:${((sd % 7) - 3) * .8}deg"><div class="ig-sf-in">${h}</div></div>${st}`; } }
    const key = (p.pic && p.pic !== 'selfie') ? p.pic : (KIND_PIC[k] || 'letter');
    return `<div class="ig-obj">${typeof window.pixHTML === 'function' ? window.pixHTML(key, '') : ''}</div>`;
  }
  const SCENE = [['#ffd6c8', '#e86a8a'], ['#c8f0ff', '#4a9ae8'], ['#fff2b0', '#f0a03a'], ['#d8f8c8', '#4aa86a'], ['#e8d8ff', '#8a5ad8'], ['#ffe0f0', '#d84a9a']];
  function picBox(p) {
    const k = p.kind || 'chat'; let g = KIND_BG[k] || KIND_BG.chat; let place = '';
    if (p.pic === 'selfie' || k === 'life') g = SCENE[hash(p.at + k) % SCENE.length];
    if (p.meet) { const mt = M().meets[p.meet]; if (mt) place = `<span class="ig-place">📍 ${esc(mapName(mt.map))}${mt.done === true ? ' · 완료' : mt.done === 'missed' ? ' · 지남' : ''}</span>`; }
    const who = Object.keys(M().th).find(id => M().th[id].includes(p)) || '';
    return `<div class="ig-pic ${p.pic === 'selfie' ? 'sf' : ''}" style="--g1:${g[0]};--g2:${g[1]}">${photoInner(who, p)}<span class="ig-tag">${KIND_LBL[k] || ''}</span>${place}</div>`;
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
    rows.sort((a, b) => absMin(+b.r.day || 0, b.r.hm) - absMin(+a.r.day || 0, a.r.hm)); // 최근 답글이 위로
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
      <div class="ig-grid">${posts.map(({ p, i }) => `<button type="button" class="ig-cell" data-post="${id}|${i}" style="--g1:${(KIND_BG[p.kind] || KIND_BG.chat)[0]};--g2:${(KIND_BG[p.kind] || KIND_BG.chat)[1]}">${photoInner(id, p, true)}${(p.cm || []).length ? `<i>💬${p.cm.length}</i>` : ''}</button>`).join('') || '<div class="ig-empty">아직 올린 게시물이 없어요.</div>'}</div>`,
      `<button type="button" class="ig-back">‹</button><b class="ig-hname">${esc(nm(id))}</b>`);
    wire(list); list.querySelector('.ig-back').onclick = () => { try { AudioSys.sfx('back'); } catch (e) {} openList(); };
  }
  let target = null, CHIPS = []; // 답글 대상 (댓글 번호) · null이면 게시물에 새 댓글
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
    // 🔄 다른 댓글: 섞인 순서에서 4개씩 넘겨 본다 (누를 때마다 다른 4개, 한 바퀴 돌면 다시 섞음)
    const mix = h => { h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
    const sample = (arr, seed, shuf) => { const n = arr.length; if (!n) return []; const per = Math.min(4, n), pages = Math.max(1, Math.ceil(n / per)), round = Math.floor((shuf || 0) / pages), pg = (shuf || 0) % pages;
      const a = arr.map((x, k) => [mix(hash(seed + '#' + round + '#' + k) ^ Math.imul(k + 1, 0x9e3779b1)), x]).sort((u, v) => u[0] - v[0]).map(x => x[1]);
      const out = a.slice(pg * per, pg * per + per); for (let k = 0; out.length < per; k++) out.push(a[k]); return out; };
    const chipsHTML = list => `<div class="ig-chips">${list.map((t, k) => `<button type="button" class="ig-chip" data-k="${k}">${esc(t[0])}</button>`).join('')}<button type="button" class="ig-chip ig-more-chip" title="다른 댓글">🔄</button></div>`;
    if (target !== null && p.cm[target]) { CHIPS = sample(TO_FRIEND, p.at + 'f', p.shuf); input = `<div class="ig-to">@${esc(nm(p.cm[target].who))}님에게 답글 <button type="button" class="ig-cancel">✕</button></div>${chipsHTML(CHIPS)}`; }
    else if (!mine) { CHIPS = sample(MY[kind] || MY.chat, String(p.at), p.shuf); input = chipsHTML(CHIPS); }
    else input = `<div class="ig-hint">${p.cm.some(c => c.who === 'me' && !(c.rep || []).length) ? (typingNow(id, i) ? '✍ ' + esc(nm(id)) + '님이 답글을 쓰는 중…' : '💬 댓글을 남겼어요 · ' + esc(nm(id)) + '님이 보면 답글을 달아 줄 거예요') : '댓글을 남겼어요 · 친구 댓글엔 「답글 달기」로 대화할 수 있어요'}</div>`;
    list.innerHTML = shell('home', `${postCard(id, i, p, true)}${reactBar(id, i, p)}<div class="ig-cms">${cmHTML || '<div class="ig-empty sm">아직 댓글이 없어요.</div>'}</div>`,
      `<button type="button" class="ig-back">‹</button><b class="ig-hname">게시물</b>`) ;
    list.querySelector('.ig').insertAdjacentHTML('beforeend', `<div class="ig-input">${avatarMe()}<div class="ig-inbox">${input}</div></div>`);
    // 입력칸은 아래 메뉴 바로 위
    const nav = list.querySelector('.ig-nav'); nav.parentNode.insertBefore(list.querySelector('.ig-input'), nav);
    wire(list);
    list.querySelectorAll('.ig-rx button').forEach(b => b.onclick = () => { const e = b.dataset.rx; p.rx = p.rx === e ? null : e; try { AudioSys.sfx(p.rx ? 'coin' : 'tap'); } catch (er) {} try { save(); } catch (er) {} const bar = list.querySelector('.ig-rx'); if (bar) bar.outerHTML = reactBar(id, i, p); openPost(id, i, true); });
    list.querySelector('.ig-back').onclick = () => { try { AudioSys.sfx('back'); } catch (e) {} openList(); };
    list.querySelectorAll('.ig-re').forEach(b => b.onclick = () => { target = +b.dataset.ci; try { AudioSys.sfx('tap'); } catch (e) {} openPost(id, i, true); });
    const cc = list.querySelector('.ig-cancel'); if (cc) cc.onclick = () => { target = null; openPost(id, i); };
    const mc = list.querySelector('.ig-more-chip'); if (mc) mc.onclick = e => { e.stopPropagation(); p.shuf = (p.shuf || 0) + 1; try { AudioSys.sfx('tap'); } catch (er) {} openPost(id, i, true); };
    list.querySelectorAll('.ig-chip:not(.ig-more-chip)').forEach(b => b.onclick = () => {
      const k = +b.dataset.k, ch = CHIPS[k] || ['👍', 'pos']; try { AudioSys.sfx('tap'); } catch (e) {}
      if (target !== null && p.cm[target]) {
        const target0 = target, c = p.cm[target], who = c.who; c.rep = c.rep || []; c.rep.push({ who: 'me', text: '@' + nm(who) + ' ' + ch[0], ...stamp() }); target = null; openPost(id, i);
        schedule(id, i, target0, who, '@' + PN() + ' ' + ((window.MSG_REPLY && MSG_REPLY(who, ch[0], true)) || pick(FRIEND_BACK, p.at + who + k)));
        if (S.aff && NPCS[who]) S.aff[who] = (S.aff[who] !== undefined ? S.aff[who] : (NPCS[who].aff || 0)) + 1;
      } else {
        const c = { who: 'me', text: ch[0], ...stamp(), rep: [] }; p.cm.push(c); openPost(id, i);
        const own = window.MSG_REPLY && MSG_REPLY(id, ch[0], false);
        schedule(id, i, p.cm.length - 1, id, '@' + PN() + ' ' + (own || (VOICE[id] && Math.random() < .4 ? pick(VOICE[id], p.at + k) : pick(BACKT[ch[1]] || BACKT.pos, p.at + id + ch[0]))));
        // 가끔 다른 친구도 내 댓글에 한마디 거든다 (더 늦게)
        if (window.MSG_CHIME && Math.random() < .35) { const pool = p.cm.filter(q => q.who !== 'me' && q.who !== id).map(q => q.who); const others = pool.length ? pool : contacts().filter(q => q !== id); if (others.length) { const o = others[Math.floor(Math.random() * others.length)]; schedule(id, i, p.cm.length - 1, o, '@' + PN() + ' ' + MSG_CHIME(o, ch[1])); const m2 = M(); const last = m2.pend[m2.pend.length - 1]; if (last && !last.day) last.due += 30000 + Math.random() * 120000; } }
        if (S.aff) S.aff[id] = (S.aff[id] !== undefined ? S.aff[id] : (NPCS[id].aff || 0)) + (ch[1] === 'pos' ? 1 : 0);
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
      let pi = x.i; if (x.at != null) { pi = (m.th[x.id] || []).findIndex(q => q.at === x.at); if (pi < 0) continue; }
      if (x.ci === -1) { // 게시물에 새 댓글 (다른 친구가 늦게 단 댓글)
        if (!ready) { keep.push(x); continue; }
        const pp = m.th[x.id][pi]; pp.cm = pp.cm || []; if (!pp.cm.some(q => q.who === x.who)) pp.cm.push({ who: x.who, text: x.text, ...stamp(), rep: [] });
        if (viewing(x.id, pi)) setTimeout(() => { try { openPost(x.id, pi, true); } catch (e) {} }, 0);
        continue;
      }
      const p = m.th[x.id] && m.th[x.id][pi], c = p && p.cm && p.cm[x.ci];
      if (!c) continue;
      if (!ready) { keep.push(x); continue; }
      c.rep = c.rep || []; c.rep.push({ who: x.who, text: x.text, ...stamp(), fresh: true });
      notifyRe(x.id, pi, x.who);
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
  window.MSGR_H = { subOpen: t => subOpen(t), shell: (a, b, c) => shell(a, b, c), wire: l => wire(l), avatar: (i, z) => avatar(i, z), avatarMe: () => avatarMe(), nm, PN, esc, stamp: () => stamp(), contacts: () => contacts(), when: p => when(p), ring: (i, z, n) => ring(i, z, n), blocked: () => blocked(), popup: (i, t) => popup(i, t, 'dm'), voice: () => VOICE };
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
  #phone .ph-list.mg-host { display: flex; padding: 0; overflow: hidden; min-width: 0; width: 100%; }
  #phone .ph-sub { min-width: 0; }
  #phone .ig { flex: 1 1 0; min-width: 0; width: 100%; min-height: 0; display: flex; flex-direction: column; background: #fff; color: #1a1a1f; font-family: 'Galmuri11', sans-serif; }
  #phone .ig-head { flex: none; display: flex; align-items: center; gap: 8px; padding: 6px 12px; border-bottom: 1px solid #ececf0; background: #fff; }
  #phone .ig-logo { flex: 1; font: italic 900 15px 'Galmuri11', sans-serif; letter-spacing: .5px; background: linear-gradient(90deg, #f58529, #dd2a7b 50%, #8134af); -webkit-background-clip: text; background-clip: text; color: transparent; }
  #phone .ig-hname { flex: 1; font-size: 13px; font-weight: 900; }
  #phone .ig-back { border: 0; background: none; font: 900 20px/1 'Galmuri11', sans-serif; padding: 0 6px 2px 0; cursor: pointer; color: #1a1a1f; }
  #phone .ig-mute { border: 0; background: none; font-size: 15px; cursor: pointer; padding: 2px 4px; }
  #phone .ig-scroll { flex: 1; min-height: 0; min-width: 0; overflow-y: auto; overscroll-behavior: contain; }
  #phone .ig-nav { flex: none; display: flex; border-top: 1px solid #ececf0; background: #fff; }
  #phone .ig-nav button { flex: 1; border: 0; background: none; padding: 4px 0 3px; cursor: pointer; font-size: 15px; line-height: 1.1; color: #8a8a96; display: flex; flex-direction: column; align-items: center; gap: 1px; filter: grayscale(1); opacity: .7; }
  #phone .ig-nav button small { font: 800 9.5px 'Galmuri11', sans-serif; }
  #phone .ig-nav button.on { filter: none; opacity: 1; color: #1a1a1f; }
  #phone .ig-ring { flex: none; display: inline-flex; padding: 2px; border-radius: 50%; background: #dcdce2; }
  #phone .ig-ring.on { background: conic-gradient(from 200deg, #feda75, #fa7e1e, #d62976, #962fbf, #4f5bd5, #feda75); }
  #phone .ig-ring .mg-av { border-radius: 50%; box-shadow: 0 0 0 2px #fff; }
  #phone .ig-stories { min-width: 0; max-width: 100%; display: flex; gap: 10px; overflow-x: auto; padding: 8px 10px; border-bottom: 1px solid #ececf0; scrollbar-width: none; }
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
  #phone .ig-pic.sf { aspect-ratio: 4 / 3; }
  #phone .ig-selfie { height: 84%; aspect-ratio: 5 / 6; padding: 6px 6px 18px; background: #fff; box-shadow: 0 8px 20px rgba(0,0,0,.25); transform: rotate(var(--rot, 0deg)); }
  #phone .ig-sf-in { width: 100%; height: 100%; overflow: hidden; filter: saturate(1.12) contrast(1.03); }
  #phone .ig-sf-in > * { width: 100% !important; height: 100% !important; max-width: none !important; margin: 0 !important; border: 0 !important; box-shadow: none !important; }
  #phone .ig-sf-in img { object-fit: cover; object-position: 50% 15%; } #phone .ig-sf-in .dlgpic { background-image: url(assets/portraits_cut.webp); background-size: 800% 800%; background-repeat: no-repeat; background-color: #f6ead2; }
  #phone .ig-st { position: absolute; font-style: normal; font-size: 20px; filter: drop-shadow(0 2px 2px rgba(0,0,0,.25)); }
  #phone .ig-cell .ig-selfie { height: 100%; padding: 2px 2px 6px; margin: auto; } #phone .ig-cell { display: flex; align-items: center; justify-content: center; }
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
  #phone .ig-rx { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px 12px 8px; border-bottom: 1px solid #efefef; } #phone .ig-rx button { display: inline-flex; align-items: center; gap: 2px; padding: 2px 7px; border: 1px solid #e4e4e8; border-radius: 12px; background: #fafafa; font-size: 12px; cursor: pointer; } #phone .ig-rx button small { font: 700 10px sans-serif; color: #777; } #phone .ig-rx button.on { border-color: #ff3b5c; background: #fff0f3; } #phone .ig-rx button.on small { color: #ff3b5c; }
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
