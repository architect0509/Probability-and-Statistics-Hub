// =========================================================================
// 🏷 수인 통계 동아리 「꼬리표」 — 하루 · 레이 · 모모
//   · 광장 동쪽, 비어 있던 넓은 길목에 셋이 붙어 다닌다. 같은 남색 교복, 금색 줄.
//   · 셋 다 살짝 바보. 기본 말투는 존댓말, 주인공은 무조건 「형님」.
//   · 「꼬리표」 = 꼬리 + 분할표. 셋의 문제를 하나씩 맞히면 정회원 배지.
//   · 🐾 돌발 「형님! 질문 있어요!」: 셋 중 하나가 달려와 쉬운 걸 묻는다. 뭐라고 하든 고맙다며 믿어 버린다.
//     틀리게 알려 주면 「죄책감」이 생기고, 다음에 만나면 그 말대로 했다가 생긴 일을 해맑게 보고한다.
//   · 일러스트: assets/portraits/haru · rei · momo.webp   도트: assets/sprites/kt_아이디.png
// =========================================================================
'use strict';
(function () {
  const UNI = { cloth: '#26304e', type: 'tunic', accent: '#d9b04a', cloth2: '#1c1c26', skin: '#fde4d2' };
  ITEMS.tailtag = { n: '꼬리표 배지', e: '🏷', d: '수인 통계 동아리 「꼬리표」 정회원 배지. 운 +1. 뒷면에 「형님 최고」라고 쓰여 있다(맞춤법이 틀렸다).', passive: { 운: 1 } };
  ACHS.kkoripyo = ['꼬리표 정회원', '하루 · 레이 · 모모의 문제를 모두 풀고 동아리에 들어갔다'];
  ACHS.ktHonest = ['정직한 형님', '꼬리표 셋에게 틀리게 알려 준 걸 솔직하게 고백했다'];
  STATUS_MOD['죄책감'] = { 정신: -1, 설득: -1 };
  STATUS_DESC['죄책감'] = '정신 −1 · 설득 −1 (꼬리표 셋에게 틀린 걸 알려 줬다)';
  const all3 = S => S.flags.kt_haru && S.flags.kt_rei && S.flags.kt_momo;
  Object.assign(NPCS, {
    haru: {
      n: '하루', title: '꼬리표 동아리 부장 · 여우 수인', map: 'town', rel: [25, 0], mood: 'happy', aff: 0,
      look: Object.assign({}, UNI, { kt: 'haru', chibi: true, gender: 'f', beast: 'fox', fur: '#f0c878', tailTip: '#fff4e6', hair: '#f4e2b0', hairStyle: 'long', eyeShape: 'big', eye: '#2f9a7a', mouthShape: 'fang', type: 'dress' }),
      intro: '한적한 동쪽 길목, 금발 여우 귀 소녀가 당신을 보자마자 달려와 허리를 90도로 숙인다.\n「형님! 처음 뵙겠습니다! 수인 통계 동아리 ‘꼬리표’ 부장, 하루입니다!」\n고개를 들더니 눈을 반짝인다.\n「저희 동아리 이름, 꼬리랑 분할표를 합친 거예요! 제가 지었어요! 사흘 걸렸어요!」\n뒤에서 검은 늑대 귀 소년이 작게 고개를 숙인다.\n「…형님. 안녕하세요.」\n분홍 토끼 귀 소녀가 당근을 든 손을 흔든다.\n「형님~! 당근 드실래요? 히힛.」',
      again: [
        '「형님! 오셨어요? 저 오늘 신뢰구간 외웠어요! …뭐였더라. 95%가 들어 있는 거죠? 그렇죠?」',
        '하루가 꼬리를 앞으로 끌어안는다. 「꼬, 꼬리는 안 돼요 형님! 측정용이 아니에요!」',
        '「형님, 표준편차가 크면 표준이 아닌 거죠? …아닌가요? 레이가 아니래요.」',
        '「저 부장이니까 제일 똑똑해요! …형님 빼고요. 형님은 형님이니까요!」'
      ],
      topic: '형님, 제 꼬리털 다 셀 순 없잖아요? 그래서 한 줌만 세고 전체를 추정하는 거래요! 레이가 그랬어요!',
      acts: [
        { t: '「꼬리표」 정회원이 된다', once: 'kt_join', req: S => all3(S), ok: '하루가 배지를 내밀다가 멈칫한다. 「…형님 진짜 셋 다 푸셨어요? 레이 것도요?」\n레이가 고개를 아주 조금 끄덕인다. 모모가 박수를 친다.\n「형님 정회원이다깡총~!」\n「그, 그럼 받으세요! 제가 직접 단 꼬리표예요! 바느질은 처음 해 봤어요!」\n배지가 거꾸로 달려 있다.', okFx: { item: 'tailtag', aff: 3, affs: { rei: 2, momo: 2 }, ach: 'kkoripyo', gold: 30 } },
        { t: '부장의 시험을 받는다 (7장)', tag: '📝 정답 시 🪙+8 · 호감↑', quiz: { ch: 7, okFx: { gold: 8, aff: 2, flag: 'kt_haru' }, failFx: {},
          okText: '「역시 형님! 저도 방금 그 답 생각했어요! …진짜예요!」 꼬리가 프로펠러처럼 돈다.', failText: '「괜찮아요 형님! 저도 틀렸어요! 아, 문제는 제가 낸 거지만요!」' } },
        { t: '꼬리를 만져 봐도 되냐고 묻는다', tag: '설득 15', s: '설득', dc: 15, once: 'kt_tail',
          ok: '하루가 얼굴이 새빨개진다. 「…혀, 형님이니까 딱 한 번이에요! 표본 n = 1!」\n꼬리가 생각보다 훨씬 폭신하다. 마음이 치유된다.',
          fail: '「형님 변태예요!」 꼬리로 얼굴을 맞았다. 폭신해서 아프진 않다. 하루가 곧바로 사과한다. 「죄, 죄송해요 형님!」',
          okFx: { heal: 8, aff: 2, status: { 고양: 3 } }, failFx: { aff: -1, status: { 혼란: 1 } } },
        LEAVE
      ]
    },
    rei: {
      n: '레이', title: '꼬리표 동아리 부원 · 늑대 수인', map: 'town', rel: [26, 0], mood: 'neutral', aff: 0,
      look: Object.assign({}, UNI, { kt: 'rei', chibi: true, gender: 'm', beast: 'wolf', fur: '#2a2a30', tailTip: '#9a9aa8', hair: '#1e1e26', hairStyle: 'messy', eyeShape: 'sleepy', eye: '#5a4a3a', mouthShape: 'flat' }),
      intro: '검은 늑대 귀 소년이 주머니에 손을 넣고 서 있다. 당신과 눈이 마주친다.\n「…」\n…\n「…형님. 레이입니다.」\n그는 그 말을 하고 3초 뒤에 왼쪽과 오른쪽 신발이 바뀌어 있다는 걸 발견한다.',
      again: ['「…형님.」', '「…오셨어요.」', '레이가 고개를 꾸벅 숙인다. 꼬리가 한 번 흔들린다.', '「…부장이 시끄러워도… 나쁜 애는 아니에요.」', '「…p < 0.05. …무슨 뜻인지는 모르겠어요. 멋있어서요.」', '「…형님, 오늘 화요일이에요? …아, 목요일. …감사합니다.」'],
      topic: '…숫자가 말보다 정확하대요. …그래서 숫자로 말하려고 했는데… 숫자를 잘 몰라요.',
      acts: [
        { t: '말을 걸어 본다', ok: () => ['「…」', '「…네, 형님.」', '「…검정은, 기준부터… 라고 들었어요.」', '「…모모가 당근 줬어요. 형님도 받으실래요.」', '「…부장은 사실 계산 실수 많이 해요. …저도요.」', '「…조용한 게, 좋아요. …형님은 조용해서 좋아요.」'][Math.floor(Math.random() * 6)], okFx: { aff: 1 } },
        { t: '레이의 시험을 받는다 (8장)', tag: '📝 정답 시 🪙+8 · 호감↑', quiz: { ch: 8, okFx: { gold: 8, aff: 2, flag: 'kt_rei' }, failFx: {},
          okText: '「…정답이에요. 형님.」 레이의 꼬리가 크게 한 번 흔들린다. 본인은 모르는 것 같다.', failText: '「…다시요.」 레이가 땅바닥에 기각역을 그려 준다. 거꾸로 그렸다.' } },
        { t: '옆에 아무 말 없이 같이 서 있는다', once: 'kt_silence', ok: '둘이 나란히 한적한 길을 본다. 1분. 2분.\n「…편하네요. 형님.」\n레이가 아주 작게 웃었다. 본 사람은 당신뿐이다.', okFx: { aff: 3, heal: 4 } },
        LEAVE
      ]
    },
    momo: {
      n: '모모', title: '꼬리표 동아리 총무 · 분홍 토끼 수인', map: 'town', rel: [27, 0], mood: 'happy', aff: 0,
      look: Object.assign({}, UNI, { kt: 'momo', chibi: true, gender: 'f', beast: 'cat', fur: '#f3a6bf', tailTip: '#ffe6ee', hair: '#f5a0b8', hairStyle: 'long', eyeShape: 'sparkle', eye: '#c8404e', mouthShape: 'fang', type: 'dress', hat: 'flower' }),
      intro: '분홍 머리에 꽃핀을 꽂은 토끼 귀 소녀가 당근을 아삭아삭 먹고 있다. 귀가 쫑긋 선다.\n「앗, 형님이다~! 저는 ‘꼬리표’ 총무 모모예요 깡총! 데이터는 당근처럼 차곡차곡 모아 두는 거래요! …근데 자꾸 먹어 버려요. 히힛.」',
      again: [
        '「형님~ 오늘 모은 당근… 아니 데이터 보실래요? 관측도수가 기대도수보다 맛있게 나왔어요!」',
        '모모가 장부를 꼭 끌어안는다. 「이거 잃어버리면 토끼 인생 끝이에요 형님…」',
        '「하루 언니 또 혼자 떠들죠? 레이는 또 「…」 했죠? 우리 동아리 평화롭다 깡총~」',
        '「형님, 표본평균 드실래요? 아, 이건 당근이에요. 헷갈렸어요. 히힛.」'
      ],
      topic: '데이터는 버리면 안 된대요 형님. 마음에 안 드는 당근도 다 세야 진짜 분포가 나온대요! …다 먹으면 안 되고요.',
      acts: [
        { t: '당근 장부를 구경한다', once: 'kt_ledger', ok: '장부 첫 장: 「광장 사람들 MBTI 16유형 관측도수 (도사님이 균등하대서 검정하는 중)」\n둘째 장: 「하루 언니가 「제가 부장이에요」라고 한 횟수: 하루 평균 41.3회」\n셋째 장: 「레이가 웃은 횟수: 0 (관측 실패)」\n넷째 장: 「형님이 멋있는 횟수: 셀 수 없음」\n「히힛, 재밌죠 형님?」', okFx: { focus: 1, aff: 1 } },
        { t: '모모의 시험을 받는다 (9·10장)', tag: '📝 정답 시 🪙+8 · 호감↑', go: () => quizAct('momo', { quiz: { ch: Math.random() < .5 ? 9 : 10, okFx: { gold: 8, aff: 2, flag: 'kt_momo' }, failFx: {},
          okText: '「꺄~ 형님 정답! 당근 두 개 드릴게요!」 모모가 주머니에서 당근을 꺼낸다. …왜 아직 아삭하지?', failText: '「앗, 틀렸어요 깡총! 괜찮아요 형님, 틀린 데이터도 소중한 데이터래요!」' } }) },
        { t: '당근 대신 동전을 선물한다 (3골드)', once: 'kt_gift', req: S => S.gold >= 3, ok: '「히, 히익?! 형님 반짝반짝 당근이에요!」 모모가 동전을 깨물어 보다가 하루에게 혼난다.', okFx: { gold: -3, aff: 3, status: { 고양: 2 } } },
        LEAVE
      ]
    }
  });
  ['haru', 'rei', 'momo'].forEach(id => { NPCS[id].id = id; });

  // 도트: 직접 그린 픽셀아트 (assets/sprites/kt_아이디.png, 정면 한 장) → 4방향 × 3프레임으로 만든다
  //  · 왼쪽은 좌우 반전, 걸을 때는 한 칸씩 통통 · 그림이 아직 안 불러와졌으면 수인 SD 도트로 대신
  const KT_IMG = {};
  function ktFrames(img) {
    const HD = 1.6, mk = (flip, up) => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height + 1; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      if (flip) { x.translate(c.width, 0); x.scale(-1, 1); } x.drawImage(img, 0, up ? 0 : 1); c.hd = HD; return c; };
    return [0, 1, 2, 3].map(d => [mk(d === 2, false), mk(d === 2, true), mk(d === 2, false)]);
  }
  ['haru', 'rei', 'momo'].forEach(id => {
    const im = new Image();
    im.onload = () => { KT_IMG[id] = im; if (typeof SPR !== 'undefined' && SPR[id]) { SPR[id] = ktFrames(im); if (typeof ACTORS !== 'undefined') ACTORS.forEach(a => { if (a.id === id) a.spr = SPR[id]; }); } };
    im.src = `assets/sprites/kt_${id}.png`;
  });
  if (typeof buildSprite === 'function') {
    const baseBuild = buildSprite;
    buildSprite = function (look) {
      if (look && look.kt && KT_IMG[look.kt]) return ktFrames(KT_IMG[look.kt]);
      if (look && look.chibi && typeof buildChibi === 'function') { try { return buildChibi(look); } catch (e) {} }
      return baseBuild.apply(this, arguments);
    };
  }

  // 문제 말투 (voice.js)
  if (typeof VOICE !== 'undefined') Object.assign(VOICE, {
    haru: [['하루가 손가락을 척 세운다. 「형님! 부장 특제 문제예요! 제가 어젯밤에 만들었어요! 답은 저도 몰라요!」', '「형님 도망가지 마세요! 꼬리표 동아리의 시험입니다!」'], ['「역시 형님! 저도 그 답이었어요! …진짜예요!」', '「정답이에요 형님! 꼬리가 멋대로 흔들려요… 보지 마세요!」'], ['「괜찮아요 형님! 제가 특별히 다시 알려 드릴게요! …레이야 이거 뭐였지?」', '「아, 아깝다! 아니 형님은 하나도 안 아까우세요!」'], '형님, 부장이 설명해 드릴게요! (레이한테 들은 거예요)', '…맞죠? 맞을 거예요!'],
    rei: [['레이가 말없이 종이를 내민다. 「…형님. 풀어 주세요.」', '「…형님. 이거… 저도 몰라서요.」'], ['「…정답이에요. 형님.」 꼬리가 한 번 흔들린다.', '레이가 고개를 꾸벅 숙인다. 「…감사합니다.」'], ['「…다시요. 형님.」', '레이가 아무 말 없이 틀린 줄에 밑줄을 긋는다. 맞은 줄에 그었다.'], '…형님. 설명… 해 볼게요.', '…맞나요.'],
    momo: [['모모가 장부를 펼친다. 「형님~ 제가 모은 당근 문제예요! 맞혀 보세요 깡총!」', '「형님, 당근 걸고 한 판 해요! 맞히시면 하나 드릴게요~」'], ['「꺄~ 형님 정답! 당근 획득!」', '「히힛, 역시 형님! 장부에 하트 그려 둘게요!」'], ['「앗, 틀렸어요 깡총! 틀린 것도 장부에 소중히 적어 둘게요!」', '「괜찮아요 형님~ 당근은 또 모으면 돼요!」'], '모모의 당근 장부에 따르면요 형님~', '이것도 소중한 데이터예요, 히힛!']
  });

  // 셋 중 한 명과 대화하면 가끔 다른 둘이 끼어든다
  const baseNpcTurn2 = npcTurn;
  npcTurn = function (id, pre, extra) {
    const t = baseNpcTurn2.apply(this, arguments);
    try {
      if (t && ['haru', 'rei', 'momo'].includes(id) && !pre) {
        const rep = ktReport(id); // 예전에 틀리게 알려 준 게 있으면 그 결과부터
        if (rep) return rep;
        if (Math.random() < .3) {
          const chime = { haru: ['레이: 「…부장, 형님 앞에서 또 아는 척해.」', '모모: 「하루 언니 꼬리 흔들려요~ 형님 오셔서요~」'], rei: ['하루: 「레이! 형님한테 대답 좀 길게 해!」', '모모: 「레이는 원래 문장이 한 단어예요 형님~」'], momo: ['하루: 「모모! 그거 형님 드릴 간식 아냐?!」', '레이: 「…당근, 하나만.」'] }[id];
          t.desc += `\n<span class="ex">${chime[Math.floor(Math.random() * chime.length)]}</span>`;
        }
      }
    } catch (e) {}
    return t;
  };

  // ============================================================ 🐾 돌발: 「형님! 질문 있어요!」
  // 쉬운 질문 · 정답 1개 + 틀린 답 2개 · 틀린 답을 알려 주면 그대로 믿고 나중에 그 결과를 보고한다
  const KT_ASK = [
    { who: 'haru', q: '주사위 눈 평균이 3.5래요! 그럼 3.5가 적힌 면은 어디 있어요?!', a: '그런 면은 없어. 평균은 실제로 나오는 값이 아니어도 돼', w: ['일곱 번째 면에 숨어 있어', '3이랑 4 사이 모서리에 있어'], oops: '형님 말대로 주사위 모서리를 갈아서 3.5 면을 만들었어요! 근데 굴리면 안 멈춰요! 계속 굴러가요! 감사합니다!' },
    { who: 'momo', q: '형님, 확률이 120%면 엄청 확실한 거죠?', a: '확률은 0부터 1(100%)까지라서 120%는 없어', w: ['응, 확실 그 이상이야', '120%면 두 번 일어나는 거야'], oops: '당근 가게에 「120% 확률로 맛있음」이라고 써 붙였어요! 손님들이 화냈어요! 근데 한 분은 두 개 사 가셨어요! 감사합니다 형님!' },
    { who: 'rei', q: '…형님. 표준편차, 음수 될 수 있어요?', a: '아니, 표준편차는 항상 0 이상이야', w: ['응, 기분 나쁜 날엔 음수야', '홀수 날엔 음수가 돼'], oops: '…시험에 표준편차 −3이라고 썼어요. 선생님이 웃었어요. 처음 봤대요. …감사합니다, 형님.' },
    { who: 'haru', q: '동전 앞면이 다섯 번 연속 나왔어요! 이제 뒷면 나올 확률이 더 높죠?!', a: '아니, 동전은 기억이 없어서 여전히 1/2이야', w: ['응, 균형 맞추려고 뒷면이 나와', '앞면이 더 잘 나오는 동전이야, 앞면에 걸어'], oops: '형님 말 듣고 동아리비를 전부 걸었어요! 앞면 나왔어요! 동아리비가 없어졌어요! 그래도 감사합니다 형님!' },
    { who: 'momo', q: '표본을 많이많이 뽑으면 표본평균이 모평균이랑 가까워져요? 멀어져요?', a: '가까워져 (큰 수의 법칙)', w: ['멀어져', '아무 상관 없어'], oops: '형님 말대로 당근 딱 하나만 먹어 보고 「세상 모든 당근 평균 맛」을 정했어요! 장부에 크게 적었어요 깡총!' },
    { who: 'rei', q: '…n이 커지면 신뢰구간 폭은… 어떻게 돼요?', a: '좁아져', w: ['넓어져', '그대로야'], oops: '…표본 모으면 구간이 넓어진다고 했더니… 부장이 표본을 다 버렸어요. …형님 덕분이라고 했어요. …감사합니다.' },
    { who: 'haru', q: '형님! 중앙값은 줄 세웠을 때 어디예요?', a: '딱 가운데 있는 값', w: ['맨 앞에 선 사람', '제일 큰 값'], oops: '줄 맨 앞에 서서 「제가 중앙값이에요!」 했어요! 다들 박수 쳐 줬어요! …웃으면서요! 감사합니다 형님!' },
    { who: 'momo', q: '귀무가설을 기각하면 대립가설이 100% 참이 되는 거예요?', a: '아니, 증거가 충분하다는 뜻이지 100% 확정은 아니야', w: ['응, 100% 참이야', '둘 다 거짓이 돼'], oops: '발표 시간에 「대립가설 100% 참!」이라고 했어요! 하이포 판관님이 망치를 세 번 두드렸어요! 칭찬인가 봐요 형님!' },
    { who: 'rei', q: '…형님. 확률 0.5랑 50%… 다른 거예요?', a: '같은 거야', w: ['50%가 100배 더 커', '0.5가 더 정확해'], oops: '…모모한테 50%가 100배 크다고 했어요. …모모가 당근을 100배 샀어요. …감사합니다.' },
    { who: 'haru', q: 'χ² 값은 음수가 나올 수도 있죠, 형님?!', a: '아니, 제곱을 나눠 더하는 거라 0 이상이야', w: ['응, 운 나쁘면 음수야', '자유도가 홀수면 음수야'], oops: 'χ² = −7이 나왔다고 보고서를 냈어요! 교수님이 보고서를 액자에 넣어 걸어 두셨어요! 감사합니다 형님!' },
    { who: 'momo', q: '형님, 평균이랑 중앙값은 언제나 똑같아요?', a: '아니, 한쪽으로 치우친 자료면 달라져', w: ['응, 언제나 똑같아', '중앙값이 항상 두 배야'], oops: '하산 아저씨 장부에 평균이랑 중앙값을 똑같이 적어 드렸어요! 아저씨가 울었어요! 감동인가 봐요 형님!' },
    { who: 'rei', q: '…기대도수는… 관측도수를 그대로 쓰는 거예요?', a: '아니, 귀무가설이 맞다면 나올 도수를 계산한 거야', w: ['응, 관측도수랑 같아', '관측도수의 제곱이야'], oops: '…기대도수에 관측도수를 그대로 넣었어요. χ²가 0이 나왔어요. …세상이 완벽하대요. …감사합니다, 형님.' }
  ];
  const ktName = id => NPCS[id].n;
  function ktGuilt() { S.kt = S.kt || { lies: [], told: 0, right: 0 }; return S.kt; }
  // 지난번에 틀리게 알려 준 결과 보고 (만날 때 한 번)
  function ktReport(id) {
    const g = ktGuilt(), i = g.lies.findIndex(l => l.who === id && !l.reported);
    if (i < 0) return null;
    const lie = g.lies[i], item = KT_ASK[lie.k]; lie.reported = true;
    return { who: id, mood: 'happy',
      desc: `${ktName(id)}${josa(ktName(id), '이', '가')} 당신을 보자마자 달려온다.\n「형님! 지난번에 알려 주신 거요!」\n「${item.oops}」\n\n…가슴 한구석이 따끔하다. 「${item.w[lie.wi]}」라고 말한 건 당신이었다.`,
      choices: [
        { t: '「…사실 그거 내가 틀렸어. 미안해」', run: () => { g.lies.splice(i, 1); if (!g.lies.length && S.status) delete S.status['죄책감']; ach('ktHonest');
          return Object.assign(npcTurn(id, `${ktName(id)}${josa(ktName(id), '이', '가')} 눈을 동그랗게 뜬다.\n「헉… 그랬구나…!」\n잠깐 조용하더니 꼬리를 세차게 흔든다.\n「그럼 진짜 답은 「${item.a}」이었어요? 형님 솔직하게 말해 주셔서 감사합니다! 역시 형님!」`, null), { fx: applyFx({ aff: 2, heal: 3 }, id) }); } },
        { t: '「…으, 응. 잘했네」 하고 넘긴다', run: () => Object.assign(npcTurn(id, `「헤헤, 형님한테 칭찬받았다!」\n${ktName(id)}${josa(ktName(id), '이', '가')} 신나서 뛰어간다. …발걸음이 무겁다.`, null), { fx: applyFx({ status: { 죄책감: 6 } }, id) }) }
      ] };
  }
  function ktAskTurn() {
    const g = ktGuilt();
    const used = new Set(g.lies.map(l => l.k));
    const pool = KT_ASK.map((x, k) => k).filter(k => !used.has(k));
    const k = pool[Math.floor(Math.random() * pool.length)], item = KT_ASK[k];
    const opts = [{ t: item.a, ok: true }].concat(item.w.map((w, wi) => ({ t: w, ok: false, wi }))).sort(() => Math.random() - .5);
    const thanks = { haru: '「감사합니다 형님! 역시 형님이에요! 바로 동아리 장부에 적을게요!」', rei: '「…감사합니다. 형님. …외웠어요.」 레이가 손바닥에 받아 적는다.', momo: '「꺄~ 감사합니다 형님! 당근 하나 드릴게요! 히힛!」' }[item.who];
    return { who: item.who, mood: 'happy', desc: `멀리서 누가 뛰어오다 당신 앞에서 급하게 멈춘다. 흙먼지가 조금 일어난다.\n「형님, 형님. 질문 있어요.」\n<div class="quiz"><span class="qch">쉬움</span> ${esc(item.q)}</div>\n<span class="ex">어떤 대답을 하든 ${ktName(item.who)}${josa(ktName(item.who), '은', '는')} 그대로 믿을 것 같다.</span>`,
      choices: opts.map(o => ({ t: o.t, run: () => {
        g.told++;
        if (o.ok) { g.right++; try { passXP(10); } catch (e) {}
          return Object.assign(npcTurn(item.who, `${thanks}\n\n${ktName(item.who)}${josa(ktName(item.who), '이', '가')} 꾸벅 인사하고 뛰어간다.`, null), { fx: applyFx({ gold: 4, aff: 2 }, item.who) }); }
        g.lies.push({ who: item.who, k, wi: o.wi });
        return Object.assign(npcTurn(item.who, `${thanks}\n\n${ktName(item.who)}${josa(ktName(item.who), '이', '가')} 꾸벅 인사하고 신나게 뛰어간다.\n…저 해맑은 뒷모습을 보니 가슴이 따끔하다. 방금 그거, 틀린 거였는데.`, null), { fx: applyFx({ aff: 2, status: { 죄책감: 6 } }, item.who) });
      } }))
    };
  }
  EVENTS.push({ w: 2, where: m => m.theme === 'town' || m.theme === 'forest' || m.theme === 'interior', run: () => {
    // 셋이 서 있는 길목 바로 옆에서는 안 나온다 (같은 사람이 둘로 보이니까)
    if (MAP.id === 'town' && Math.abs(PLAYER.x - (MAP.cx + 26)) + Math.abs(PLAYER.y - MAP.cy) < 12) return false;
    const g = ktGuilt(), pending = g.lies.find(l => !l.reported);
    if (pending && Math.random() < .5) return appearEvent(pending.who, ['「형님!」', '(다다다다)'], () => ktReport(pending.who), { line: `${ktName(pending.who)}${josa(ktName(pending.who), '이', '가')} 저쪽에서 뛰어와 숨을 헐떡인다.` });
    const t = ktAskTurn();
    return appearEvent(t.who, ['「형님!」', '(다다다다)', '「질문 있어요!」'], () => t, { line: `${ktName(t.who)}${josa(ktName(t.who), '이', '가')} 저쪽에서 뛰어와 숨을 헐떡인다.` });
  } });

  // ============================================================ 🐾 꼬리표 돌발 소동 (살짝 바보들)
  const KT_WHERE = m => m.theme === 'town' || m.theme === 'forest';
  const ktOk = () => !(MAP.id === 'town' && Math.abs(PLAYER.x - (MAP.cx + 26)) + Math.abs(PLAYER.y - MAP.cy) < 12);
  const ktEv = (who, words, turn) => ktOk() ? appearEvent(who, words, () => turn, { line: `${ktName(who)}${josa(ktName(who), '이', '가')} 저쪽에서 다가온다.` }) : false;
  EVENTS.push(
    // 하루: 꼬리 길이 전수조사
    { w: 1, where: KT_WHERE, run: () => ktEv('haru', ['「형님!」', '(줄자 끄는 소리)'], { who: 'haru', mood: 'happy',
      desc: '줄자 끝이 돌바닥에 탁, 탁 튀는 소리가 먼저 들린다. 하루가 줄자를 끌고 온다.\n「형님, 동아리 숙제로 꼬리 길이 분포 조사하거든요. 형님 것도 재 드릴게요.」\n하루가 당신 뒤로 한 바퀴 돈다. 한 바퀴 더 돈다. 멈춘다.\n「…형님 꼬리 어디 두셨어요?」',
      choices: [
        { t: '「나는 꼬리가 없어」', run: () => evEnd('haru', '「꼬리 길이… 0… cm…」 하루가 수첩에 0을 적는다.\n「형님 덕분에 평균이 엄청 내려갔어요! 이상치예요! 감사합니다!」\n…이상치 취급을 받았다. 이유 모르게 억울하다.', { aff: 1, focus: 1 }) },
        { t: '「대충 30cm쯤?」 하고 둘러댄다', run: () => evEnd('haru', '「30cm! 형님 꼬리 장난 아니에요!」 하루가 신나서 동네방네 자랑하러 뛰어간다.\n…보이지 않는 꼬리가 소문이 되어 버렸다. 가슴이 살짝 따끔하다.', { aff: 2, status: { 죄책감: 3 } }) },
        { t: '「표본은 무작위로 뽑아야 해. 아는 사람만 재면 치우쳐」', run: () => evEnd('haru', '하루가 얼어붙는다. 「…저 지금까지 동아리 애들 꼬리만 쟀어요. 전부 수인이에요.」\n「형님 천재예요! 표본 다시 뽑을게요!」\n하루가 줄자를 휘두르며 광장 쪽으로 사라진다. 비명이 몇 번 들린다.', { aff: 2, focus: 2 }) }] }) },
    // 모모: 당근 전수조사
    { w: 1, where: KT_WHERE, run: () => ktEv('momo', ['「형니임~!」', '(아삭아삭)'], { who: 'momo', mood: 'happy',
      desc: '길바닥에 당근 꼭지가 띄엄띄엄 떨어져 있다. 그 끝에서 모모가 볼이 빵빵한 채로 깡총 뛰어온다.\n「형님, 당근 맛 평균 정확하게 구하려고 전수조사 했어요.」\n모모가 빈 바구니를 뒤집어 흔든다. 부스러기 하나 안 떨어진다.\n「…그래서 이제 당근이 없어요.」',
      choices: [
        { t: '「그래서 평균은?」', run: () => evEnd('momo', '「맛있었어요!」\n「…숫자는요?」\n「아.」 모모가 장부를 본다. 전부 하트만 그려져 있다.\n「형님, 하트도 평균 낼 수 있어요?」', { aff: 1 }) },
        { t: '「그래서 표본조사를 하는 거야. 몇 개만 맛보면 돼」', run: () => evEnd('momo', '모모의 귀가 천천히 쓰러졌다가 쫑긋 선다.\n「…그럼 저 다 안 먹어도 됐던 거예요?」\n「형님 고마워요! 다음엔 반만 먹을게요!」\n…반도 많다.', { aff: 2, focus: 1 }) },
        { t: '당근 값으로 2골드를 쥐여 준다', req: S => S.gold >= 2, run: () => evEnd('momo', '「히익! 형님 최고예요!」 모모가 골드를 꼭 쥐고 시장 쪽으로 뛰어간다.\n잠시 뒤 당근 한 다발을 안고 돌아와 하나를 건넨다.\n「형님 몫이에요! 표본 n = 1!」', { gold: -2, aff: 3, heal: 4 }) }] }) },
    // 레이: 길 잃음 (랜덤워크)
    { w: 1, where: KT_WHERE, run: () => ktEv('rei', ['「…형님.」'], { who: 'rei', mood: 'neutral',
      desc: '레이가 터벅터벅 와서 당신 앞에 선다. 신발에 흙이 세 종류쯤 묻어 있다.\n한참 말이 없다가.\n「…형님. 여기 어디예요.」\n손바닥 위 동전을 보여 준다. 「…앞면이면 오른쪽, 뒷면이면 왼쪽. …세 시간째요.」\n꼬리 끝이 땅에 끌린다.',
      choices: [
        { t: '「랜덤워크로는 집에 언젠가 가긴 하는데… 언제일지 몰라」', run: () => evEnd('rei', '「…언젠가.」\n레이가 동전을 내려다본다. 그리고 주머니에 넣는다.\n「…형님이 데려다주세요.」\n광장 동쪽 길목까지 데려다주었다. 헤어질 때 꼬리가 크게 한 번 흔들렸다.', { aff: 3, focus: 1 }) },
        { t: '같이 동전을 던져 본다', run: () => { const h = Math.random() < .5; return evEnd('rei', h ? '앞면. 오른쪽으로 걸었다. 막다른 벽이다.\n「…」\n「…형님이랑 같이 길 잃으니까… 덜 무서워요.」\n결국 지도를 펴서 데려다주었다.' : '뒷면. 왼쪽으로 걸었다. 놀랍게도 길목이 나온다.\n「…!」 레이의 눈이 동그래진다. 「…형님은 운이 좋아요.」\n「…운도 확률이에요?」 그는 진지하게 묻는다.', h ? { aff: 2 } : { aff: 2, status: { 고양: 2 } }); } }] }) },
    // 셋 다: 「형님은 누구 편이에요?!」
    { w: 0.8, where: KT_WHERE, run: () => ktEv('haru', ['「형님!」', '「형님~!」', '「…형님.」'], { who: 'haru', mood: 'happy',
      desc: '발소리 세 개가 서로 다른 박자로 다가온다. 하루, 레이, 모모가 당신을 빙 둘러싼다.\n하루: 「형님! 동아리 회의 중인데요! ‘형님이 제일 좋아하는 부원’ 투표 중이에요!」\n모모: 「지금 하루 언니 1표, 저 1표, 레이 1표예요! 다 자기한테 투표했어요!」\n레이: 「…형님 표로 정해져요.」\n셋 다 꼬리를 멈춘다. 바람 소리만 난다.',
      choices: [
        { t: '「하루」', run: () => evEnd('haru', '「와아아! 역시 부장이죠!」 하루가 꼬리로 하늘을 휘젓는다.\n모모: 「흥, 깡총.」 레이: 「…」\n레이가 3초 뒤 작게 말한다. 「…괜찮아요.」 꼬리가 바닥에 붙어 있다.', { aff: 3, affs: { rei: -1, momo: -1 } }) },
        { t: '「레이」', run: () => evEnd('rei', '레이가 그 자리에서 굳는다. 1초, 2초.\n「……」\n귀 끝이 새빨갛다. 꼬리가 프로펠러처럼 돈다. 본인은 모른다.\n하루·모모: 「레이가 웃었다!」 모모가 장부에 크게 적는다. 「관측 성공!」', { aff: 3, affs: { haru: -1, momo: 1 } }) },
        { t: '「모모」', run: () => evEnd('momo', '「꺄아~! 형님 당근 백 개 드릴게요!」 모모가 깡총깡총 제자리에서 뛴다.\n하루: 「저, 저는 총무를 이렇게 키운 적 없어요!」 레이: 「…축하해.」', { aff: 3, affs: { haru: -1 } }) },
        { t: '「셋 다 동점. 차이가 유의하지 않아」', run: () => evEnd('haru', '셋이 동시에 고개를 갸웃한다.\n하루: 「유의…?」 모모: 「하지 않아…?」 레이: 「…H₀ 채택.」\n「…아무튼 형님이 셋 다 좋대!」\n셋이 한꺼번에 달려든다. 꼬리 세 개에 파묻혔다. 폭신하다.', { aff: 2, affs: { rei: 2, momo: 2 }, heal: 6, ach: 'ktTie' }) }] }) },
    // 하루: 동아리 홍보 전단
    { w: 1, where: KT_WHERE, run: () => ktEv('haru', ['「형님! 전단 받으세요!」'], { who: 'haru', mood: 'happy',
      desc: '바람에 날린 전단 한 장이 발치에 와 붙는다. 주우려는데 하루가 전단 뭉치를 안고 뛰어와 한 장을 더 쥐여 준다.\n<div class="quiz">🏷 수인 통계 동아리 「꼬리표」 부원 모집!\n· 회원 만족도 <b>300%</b>\n· 졸업생 취업률 <b>평균 3.5명</b>\n· 부장 IQ <b>p &lt; 0.05</b></div>\n「제가 썼어요! 숫자 많으면 믿음 가잖아요.」',
      choices: [
        { t: '「만족도 300%는… 좀 이상해」', run: () => evEnd('haru', '「헉, 그럼 몇 퍼센트까지 돼요?」\n「100%까지.」\n하루가 300을 지우고 100을 쓴다. 그 옆에 작게 「(형님 감수)」라고 적는다.\n「이제 형님 이름 걸려서 진짜 믿음직해요!」', { aff: 2, focus: 1 }) },
        { t: '「완벽해. 많이 뿌려」', run: () => evEnd('haru', '「감사합니다 형님!」 하루가 전단을 하늘에 뿌린다. 바람에 날아간 전단 한 장이 경비대장 얼굴에 붙는다.\n…멀리서 「누구냐!」 소리가 들린다. 하루는 이미 사라졌다. 당신만 남았다.', { aff: 1, status: { 죄책감: 2 } }) }] }) }
  );
  ACHS.ktTie = ['동점의 형님', '꼬리표 셋에게 「유의한 차이 없음」을 선언했다'];
  window.ktAskTurn = ktAskTurn;
})();
