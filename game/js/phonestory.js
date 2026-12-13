/* =========================================================================
 * 벨레스타 연대기 — 벨폰을 얻게 된 경위 (phonestory.js)
 *  · 초반 이야기: 하늘에서 「빛나는 납작한 돌판」이 떨어져 주인공 머리에 맞는다.
 *    이 세계 사람들은 처음 보는 물건이라 광장이 난리가 난다. (살짝 병맛)
 *  · 브루노를 만난 뒤 광장(마을)에서 잠깐 걸으면 자동으로 시작. 그 전에 폰을 열려고 해도 이 이야기부터.
 *  ※ 등장인물 초상화는 제공된 일러스트(portraitHTML)만 쓴다.
 * ========================================================================= */
'use strict';
(function () {
  const seen = () => !!(S && S.flags && S.flags.phone_story);
  const PN = () => (S && S.name) || '모험가';
  const end = () => { S.flags.phone_story = true; try { save(); } catch (e) {} };
  const T = o => Object.assign({ noIgnore: true }, o);

  function s1() {
    return T({ obj: 'star', title: '쿵!', sub: '하늘에서 무언가가 떨어졌다',
      desc: `걷고 있는데 하늘에서 「휘이이잉—」 소리가 난다.\n올려다보는 순간, <b>쿵!</b>\n\n무언가가 ${PN()}의 정수리에 정확히 떨어졌다. 확률로 치면 아주 작은 일이다. 하지만 일어났다.\n\n발밑에 손바닥만 한 <b>납작하고 매끈한 검은 돌판</b>이 떨어져 있다. 돌판이… 혼자 <b>빛난다.</b>`,
      choices: [{ t: '주워 본다', run: s2 }, { t: '막대기로 찔러 본다', run: () => T({ obj: 'star', title: '톡톡', desc: '막대기로 찌르자 돌판이 「띠링♪」 하고 운다.\n…살아 있는 건가?', choices: [{ t: '…주워 본다', run: s2 }] }) }] });
  }
  function s2() {
    try { AudioSys.sfx('msg'); } catch (e) {}
    return T({ obj: 'star', title: '빛나는 돌판', sub: 'BELLA-net에 연결되었습니다',
      desc: `손에 쥐자 돌판 표면에 글자가 떠오른다.\n\n<span class="ex">📶 BELLA-net에 연결되었습니다\n🔋 배터리 100% (영원히)\n「기기 이름을 정해 주세요」</span>\n\n…돌판이 말을 건다. 광장 사람들이 하나둘 모여든다.`,
      choices: [{ t: '「…안녕?」 하고 인사한다', run: s3 }, { t: '조용히 주머니에 넣는다', run: () => T({ obj: 'star', title: '띠링♪ 띠링♪ 띠링♪', desc: '주머니 속에서 돌판이 계속 운다. 숨길 수가 없다.\n이미 광장 사람들이 전부 쳐다보고 있다.', choices: [{ t: '꺼낸다', run: s3 }] }) }] });
  }
  function s3() {
    return T({ who: 'moa', mood: 'surprise', desc: '「어머나… 그거 <b>마법 거울</b> 아니니? 할미 젊을 적에 이야기로만 들었단다. 들여다보면 다른 세상이 보인다더라.」\n\n모아 할멈이 돌판을 들여다본다. 화면에 할멈 얼굴이 비친다.\n「…세상에, 거울 속에 웬 할망구가.」',
      choices: [{ t: '「그건 할머니예요」', run: s4 }] });
  }
  function s4() {
    return T({ who: 'godric', mood: 'happy', desc: '「딸꾹. 비켜 봐, 비켜 봐. 이건 내가 잘 알지.」\n고드릭이 돌판을 빼앗아 <b>깨문다.</b>\n「…딱딱한 걸 보니 과자는 아니군. 표본 1개로 판단하건대, 이건 먹을 수 없는 물건이다.」',
      choices: [{ t: '「표본이 하나라서 아직 몰라요」', run: s5 }, { t: '돌판을 도로 빼앗는다', run: s5 }] });
  }
  function s5() {
    return T({ who: 'pigeon', desc: '「구구.」\n피존 2세가 날아와 화면을 부리로 <b>콕</b> 쫀다. 그러자 화면이 휙 넘어가며 「지도」 「퀘스트」 「가방」 그림이 줄줄이 나타난다.\n\n광장이 술렁인다. 「새가… 마법을 썼어…!」\n「구구. (대충 내가 했다는 표정)」',
      choices: [{ t: '「손가락으로 누르면 되는 거구나」', run: s6 }] });
  }
  function s6() {
    return T({ who: 'minji', mood: 'happy', desc: '「잠깐잠깐! 그거 <b>계산기</b> 돼?? 내일 시험인데 표준편차 손으로 계산하다 손목 나갈 뻔했단 말이야!!」\n민지가 화면을 마구 문지른다.\n「…와. 시간도 나오고 지도도 나오고… 이거 있으면 벼락치기 3배 빨라짐. ㄹㅇ.」',
      choices: [{ t: '「안 빌려줄 거야」', run: s7 }, { t: '「…시험 끝나면 빌려줄게」', run: () => { if (S.aff) S.aff.minji = (S.aff.minji || 0) + 1; return s7(); } }] });
  }
  function s7() {
    return T({ who: 'owen', desc: '「자, 자, 정리하겠습니다! 게시판 서기 오웬입니다.」\n오웬이 서류를 펼친다.\n「분실물 신고 <b>0건</b>. 하늘에서 떨어진 물건의 주인을 찾는 신고도 <b>0건</b>. 따라서 벨레스타 습득물 규정 제3조에 따라… 습득자 소유입니다.」\n\n「이름은 뭐라고 적을까요? 「빛나는 돌판」은 너무 길고…」',
      choices: [{ t: '「벨폰」', run: () => s8('벨폰') }, { t: '「확률 거울」', run: () => s8('벨폰', '확률 거울은 너무 거창하다며 오웬이 멋대로 「벨폰」이라고 적었다.') }, { t: '「돌」', run: () => s8('벨폰', '「돌은 이미 광장에 너무 많습니다.」 오웬이 「벨폰」이라고 적었다.') }] });
  }
  function s8(name, note) {
    end();
    try { AudioSys.sfx('coin'); } catch (e) {}
    return T({ obj: 'star', title: '📱 벨폰을 얻었다!', sub: '벨레스타 최초의 휴대용 돌판',
      desc: `${note ? note + '\n\n' : ''}오웬이 서류에 도장을 쾅 찍는다. 「등록 완료. 품명: <b>${name}</b>. 벨레스타 1호.」\n광장 사람들이 박수를 친다. 피존 2세가 자기 공인 줄 알고 가슴을 편다.\n\n<span class="ex">📱 오른쪽 위 「벨폰」 버튼(P 키)으로 열 수 있다. 지도 · 퀘스트 · 가방 · 일기 · ⭐ 기말 별 · 📸 벨스타그램이 들어 있다.\n벨스타그램에는 말을 건 사람들이 친구로 추가되고, 가끔 글을 올린다. (다들 쓰는 법을 이제 막 배웠다.)</span>`,
      choices: [{ t: '벨폰을 켜 본다', run: () => { setTimeout(() => { try { window.openPhone(); } catch (e) {} }, 300); return null; } }, { t: '주머니에 넣는다', run: () => null }] });
  }
  function start() { if (seen() || !S) return false; if (typeof openTurn !== 'function') return false; openTurn(s1()); return true; }

  // 폰을 열려고 하면: 아직 이야기를 안 봤으면 이야기부터
  window.PHONE_STORY = function () {
    if (seen() || !S || !S.flags || !S.flags.met_bruno) return false;
    if (dlgOpen || cutOpen || transitioning || window._tutOpen) return false;
    return start();
  };
  // 브루노를 만난 뒤 마을 바깥길에서 잠깐 걸으면 자동으로
  let calm = 0;
  setInterval(() => {
    try {
      if (seen() || !S || !MAP || !S.flags || !S.flags.met_bruno) { calm = 0; return; }
      const busy = dlgOpen || cutOpen || transitioning || panelOpen || window._tutOpen || window._phoneOn || window._elseOn || (typeof EVT !== 'undefined' && EVT) || (window.inPuzzleZone && window.inPuzzleZone()) || (S.dayEv && S.dayEv.id === 'halluc'); // 환각의 날에는 벨폰 줍기 이야기도 쉰다
      if (busy || MAP.id !== 'town') { calm = 0; return; }
      if (++calm >= 4) { calm = 0; start(); }
    } catch (e) {}
  }, 2000);
  window.PHONE_STORY_START = start;
})();
