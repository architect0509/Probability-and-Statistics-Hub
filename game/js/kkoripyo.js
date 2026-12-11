// =========================================================================
// 🏷 수인 통계 동아리 「꼬리표」 — 하루 · 레이 · 모모
//   · 광장 동쪽, 비어 있던 넓은 길목에 셋이 붙어 다닌다. 같은 남색 교복, 금색 줄.
//   · 「꼬리표」 = 꼬리 + 분할표. 셋의 문제를 하나씩 맞히면 정회원 배지.
//   · 일러스트: assets/portraits/haru · rei · momo.webp   도트: 주인공과 같은 수인 SD 도트(chibi.js)
// =========================================================================
'use strict';
(function () {
  const UNI = { cloth: '#26304e', type: 'tunic', accent: '#d9b04a', cloth2: '#1c1c26', skin: '#fde4d2' };
  ITEMS.tailtag = { n: '꼬리표 배지', e: '🏷', d: '수인 통계 동아리 「꼬리표」 정회원 배지. 운 +1. 뒷면에 「χ² 사랑해」라고 쓰여 있다(하루 글씨).', passive: { 운: 1 } };
  ACHS.kkoripyo = ['꼬리표 정회원', '하루 · 레이 · 모모의 문제를 모두 풀고 동아리에 들어갔다'];
  const all3 = S => S.flags.kt_haru && S.flags.kt_rei && S.flags.kt_momo;

  Object.assign(NPCS, {
    haru: {
      n: '하루', title: '꼬리표 동아리 부장 · 여우 수인', map: 'town', rel: [25, 0], mood: 'happy', aff: 0,
      look: Object.assign({}, UNI, { kt: 'haru', chibi: true, gender: 'f', beast: 'fox', fur: '#f0c878', tailTip: '#fff4e6', hair: '#f4e2b0', hairStyle: 'long', eyeShape: 'big', eye: '#2f9a7a', mouthShape: 'fang', type: 'dress' }),
      intro: '한적한 동쪽 길목, 금발 여우 귀 소녀가 팔짱을 끼고 당신 앞을 막아선다. 꼬리가 붕붕 돌아간다.\n「거기 너! 수인이지? 수인 맞지? 이 몸은 수인 통계 동아리 ‘꼬리표’ 부장, 하루라구!」\n뒤에서 검은 늑대 귀 소년이 작게 중얼거린다.\n「…」\n분홍 머리 소녀가 키득거린다.\n「히힛, 또 시작이다~」',
      again: [
        '「왔구나! 오늘도 이 몸의 추정은 완벽하다구. 신뢰구간 95%로!」',
        '하루가 꼬리를 앞으로 끌어안는다. 「…꼬, 꼬리는 안 돼! 측정용이 아니라구!」',
        '「레이 녀석은 또 말이 없지? 걔 원래 저래. 근데 계산은 나보다… 아, 아무튼 내가 부장이야!」',
        '「모모가 장부를 또 당근이라고 불러. 데이터는 데이터라구!」'
      ],
      topic: '내 꼬리털이 몇 가닥인지 다 셀 순 없잖아? 그래서 한 줌만 세고 전체를 추정하는 거라구. 그게 표본이야!',
      acts: [
        { t: '「꼬리표」 정회원이 된다', once: 'kt_join', req: S => all3(S), ok: '하루가 배지를 내밀다가 멈칫한다. 「…진짜 셋 다 풀었어? 레이 것도?」\n레이가 고개를 아주 조금 끄덕인다. 모모가 박수를 친다. 「정회원이다깡총~!」\n「흐, 흥! 그럼 받아! 이 몸이 직접 단 꼬리표라구!」', okFx: { item: 'tailtag', aff: 3, affs: { rei: 2, momo: 2 }, ach: 'kkoripyo', gold: 30 } },
        { t: '부장의 시험을 받는다 (7장)', tag: '📝 정답 시 🪙+8 · 호감↑', quiz: { ch: 7, okFx: { gold: 8, aff: 2, flag: 'kt_haru' }, failFx: {},
          okText: '「흐흥, 제법인데? 이 몸 다음으로!」 꼬리가 프로펠러처럼 돈다.', failText: '「땡! 괜찮아, 이 몸도 처음엔… 아니 난 처음부터 잘했지만!」' } },
        { t: '꼬리를 만져 봐도 되냐고 묻는다', tag: '설득 15', s: '설득', dc: 15, once: 'kt_tail',
          ok: '하루가 얼굴이 새빨개진다. 「…딱, 딱 한 번이라구! 표본 n = 1!」\n꼬리가 생각보다 훨씬 폭신하다. 마음이 치유된다.',
          fail: '「변, 변태!!」 꼬리로 얼굴을 맞았다. 폭신해서 아프진 않다.',
          okFx: { heal: 8, aff: 2, status: { 고양: 3 } }, failFx: { aff: -1, status: { 혼란: 1 } } },
        LEAVE
      ]
    },
    rei: {
      n: '레이', title: '꼬리표 동아리 부원 · 늑대 수인', map: 'town', rel: [26, 0], mood: 'neutral', aff: 0,
      look: Object.assign({}, UNI, { kt: 'rei', chibi: true, gender: 'm', beast: 'wolf', fur: '#2a2a30', tailTip: '#9a9aa8', hair: '#1e1e26', hairStyle: 'messy', eyeShape: 'sleepy', eye: '#5a4a3a', mouthShape: 'flat' }),
      intro: '검은 늑대 귀 소년이 주머니에 손을 넣고 서 있다. 당신과 눈이 마주친다.\n「…」\n…\n「…레이.」\n그게 자기소개의 전부다.',
      again: ['「…」', '「…왔어.」', '레이가 고개를 아주 조금 끄덕인다. 꼬리가 한 번 흔들린다.', '「…하루가 시끄러워도… 나쁜 애는 아니야.」', '「…p < 0.05.」 (아무도 묻지 않았다)'],
      topic: '…말보다 숫자가 정확해.',
      acts: [
        { t: '말을 걸어 본다', ok: () => ['「…」', '「…응.」', '「…검정은, 기준부터.」', '「…모모가 당근 줬어. 너도 받을래.」', '「…하루는 사실 계산 실수 많이 해. …비밀.」', '「…조용한 게, 좋아.」'][Math.floor(Math.random() * 6)], okFx: { aff: 1 } },
        { t: '레이의 시험을 받는다 (8장)', tag: '📝 정답 시 🪙+8 · 호감↑', quiz: { ch: 8, okFx: { gold: 8, aff: 2, flag: 'kt_rei' }, failFx: {},
          okText: '「…정답.」 레이의 꼬리가 크게 한 번 흔들린다. 본인은 모르는 것 같다.', failText: '「…다시.」 레이가 땅바닥에 기각역을 그려 준다. 말없이.' } },
        { t: '옆에 아무 말 없이 같이 서 있는다', once: 'kt_silence', ok: '둘이 나란히 한적한 길을 본다. 1분. 2분.\n「…편하네.」\n레이가 아주 작게 웃었다. 본 사람은 당신뿐이다.', okFx: { aff: 3, heal: 4 } },
        LEAVE
      ]
    },
    momo: {
      n: '모모', title: '꼬리표 동아리 총무 · 분홍 토끼 수인', map: 'town', rel: [27, 0], mood: 'happy', aff: 0,
      look: Object.assign({}, UNI, { kt: 'momo', chibi: true, gender: 'f', beast: 'cat', fur: '#f3a6bf', tailTip: '#ffe6ee', hair: '#f5a0b8', hairStyle: 'long', eyeShape: 'sparkle', eye: '#c8404e', mouthShape: 'fang', type: 'dress', hat: 'flower' }),
      intro: '분홍 머리에 꽃핀을 꽂은 토끼 귀 소녀가 당근을 아삭아삭 먹고 있다. 귀가 쫑긋 선다.\n「히힛, 안녕! 나는 ‘꼬리표’ 총무 모모깡총~ 데이터는 당근처럼 차곡차곡 모아 두는 거야. 언젠가 다 필요하거든!」',
      again: [
        '「히힛, 오늘 모은 당근… 아니 데이터 볼래? 관측도수가 기대도수랑 다르게 나왔어!」',
        '모모가 장부를 꼭 끌어안는다. 「이거 잃어버리면 토끼 인생 끝이야…」',
        '「하루 언니 또 혼자 떠들지? 레이는 또 「…」 했지? 우리 동아리 평화롭깡총~」',
        '「당근 하나 줄까? 아, 이건 표본이라 안 돼. 이건 간식이라 돼!」'
      ],
      topic: '데이터는 버리면 안 돼. 마음에 안 드는 당근도 다 세야 진짜 분포가 나와!',
      acts: [
        { t: '당근 장부를 구경한다', once: 'kt_ledger', ok: '장부 첫 장: 「광장 사람들 MBTI 16유형 관측도수 (도사님이 균등하대서 검정하는 중)」\n둘째 장: 「하루 언니가 「이 몸」이라고 한 횟수: 하루 평균 41.3회」\n셋째 장: 「레이가 웃은 횟수: 0 (관측 실패)」\n「히힛, 재밌지? 이게 다 당근이야!」', okFx: { focus: 1, aff: 1 } },
        { t: '모모의 시험을 받는다 (9·10장)', tag: '📝 정답 시 🪙+8 · 호감↑', go: () => quizAct('momo', { quiz: { ch: Math.random() < .5 ? 9 : 10, okFx: { gold: 8, aff: 2, flag: 'kt_momo' }, failFx: {},
          okText: '「꺄~ 정답! 당근 두 개 줄게!」 모모가 주머니에서 당근을 꺼낸다. …왜 아직 아삭하지?', failText: '「앗, 틀렸깡총! 괜찮아, 틀린 데이터도 소중한 데이터야!」' } }) },
        { t: '당근 대신 동전을 선물한다 (3골드)', run: null, once: 'kt_gift', ok: '「히, 히익?! 반짝반짝 당근!!」 모모가 동전을 깨물어 보다가 하루에게 혼난다.', okFx: { gold: -3, aff: 3, status: { 고양: 2 } } },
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
    haru: [['하루가 손가락을 척 세운다. 「부장 특제 문제라구! 이 몸이 낸 건 다 명문이야!」', '「도망치지 마! 꼬리표 동아리의 시험이다!」'], ['「흐흥, 이 몸 다음으로 똑똑하네!」', '「정답! 꼬리가 멋대로 흔들리잖아… 보지 마!」'], ['「땡! 이 몸이 특별히 다시 알려 주지!」', '「아, 아깝다! 아니 하나도 안 아깝거든!」'], '부장님 강의 들어간다, 잘 들어!', '이 정도는 기본이라구!'],
    rei: [['레이가 말없이 종이를 내민다. 문제가 적혀 있다.', '「…풀어.」'], ['「…정답.」 꼬리가 한 번 흔들린다.', '레이가 고개를 끄덕인다. 아주 조금.'], ['「…다시.」', '레이가 아무 말 없이 틀린 줄에 밑줄을 긋는다.'], '…', '…끝.'],
    momo: [['모모가 장부를 펼친다. 「히힛, 내가 모은 당근 문제야~ 맞혀 봐!」', '「당근 걸고 한 판! 맞히면 하나 준다깡총~」'], ['「꺄~ 정답! 당근 획득!」', '「히힛, 역시! 장부에 동그라미 쳐 둘게!」'], ['「앗, 틀렸깡총! 틀린 것도 장부에 적어 둘게!」', '「괜찮아~ 당근은 또 모으면 돼!」'], '모모의 당근 장부에 따르면~', '이것도 소중한 데이터야, 히힛!']
  });

  // 모모에게 동전 선물: 골드가 모자라면 막는다
  const gift = NPCS.momo.acts.find(a => a.once === 'kt_gift');
  gift.req = S => S.gold >= 3; delete gift.run;

  // 꼬리표 셋 말투로 돌발 대사: 셋 중 한 명과 대화하면 가끔 다른 둘이 끼어든다
  const baseNpcTurn2 = npcTurn;
  npcTurn = function (id, pre, extra) {
    const t = baseNpcTurn2.apply(this, arguments);
    try {
      if (t && ['haru', 'rei', 'momo'].includes(id) && !pre && Math.random() < .3) {
        const chime = { haru: ['레이: 「…부장, 또 이 몸이래.」', '모모: 「하루 언니 꼬리 흔들린다~」'], rei: ['하루: 「야! 레이! 대답 좀 길게 해!」', '모모: 「레이는 원래 문장이 한 단어야~」'], momo: ['하루: 「모모! 그거 내 간식 아냐?!」', '레이: 「…당근, 하나만.」'] }[id];
        t.desc += `\n<span class="ex">${chime[Math.floor(Math.random() * chime.length)]}</span>`;
      }
    } catch (e) {}
    return t;
  };
})();
