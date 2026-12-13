/* dm.js — 벨스타그램 DM (1:1 메시지)
 *  · 아래 메뉴 「✉ DM」: 나에게 개인적으로 온 메시지를 여기서 본다. 안 읽은 수가 뜬다
 *  · 친구(만난 사람)에게 말 칩을 골라 DM을 보내면, 그 사람 말투로 시간 차를 두고 답장이 온다(쓰는 중… 표시)
 *  · 친구들이 먼저 DM을 보내기도 한다(안부 · 고마움 · 약속 · 고민 · 비밀). 알림에도 남는다
 *  · 벨폰을 얻기 전 · 환각의 날 · 퍼즐 · 컷씬 중에는 오지 않는다
 */
(function () {
  'use strict';
  const H = () => window.MSGR_H;
  const D = () => { S.msgr = S.msgr || {}; const m = S.msgr; m.dm = m.dm || {}; m.dmU = m.dmU || {}; m.dmP = m.dmP || []; return m; };
  const hs = s => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const pick = (a, seed) => a[hs(seed) % a.length];
  // 말투
  const REG_P = ['owen', 'elise', 'confi', 'categoria', 'pair', 'repair', 'hassan', 'serena', 'luna', 'sigma', 'vivian', 'beta', 'alpha', 'kiara', 'neil', 'gregory', 'pielle', 'elena', 'edgar', 'park', 'leon', 'hypo'];
  const REG_T = ['bruno', 'grim', 'volkan', 'aegis', 'barg', 'ch_kage', 'null', 'veil', 'log', 'thaniya', 'gamli', 'troll', 'outlier', 'bf_mio', 'woodcutter', 'nobody'];
  const reg = id => REG_P.includes(id) ? 1 : REG_T.includes(id) ? 2 : 0;
  const ANIMAL = { pigeon: ['구구.', '구구구! (날개를 퍼덕인다)', '구. (고개를 갸웃)'], nurungji: ['냐아.', '냥! (발도장 꾹)'], pivalu: ['냐…', '냥냥!'], pebble: ['…………. (돌이다)'], bf_dodo: ['🌰'] };
  // 내가 보낼 수 있는 말 → [반말, 존댓말, 무뚝뚝] 답장
  const MINE = [
    ['안녕하세요! 👋', [['오 안녕! 웬일이야 ㅎㅎ', '안녕~ DM 반갑다!'], ['안녕하세요! 연락 주셔서 반가워요.'], ['…그래. 안녕.']]],
    ['뭐 하고 있어요?', [['그냥 뒹굴뒹굴 중 ㅋㅋ 너는?', '일하는 중! 곧 끝나'], ['지금 잠깐 쉬는 중이에요. 무슨 일 있으세요?'], ['일한다.']]],
    ['오늘 고마웠어요', [['에이 뭘~ 나도 고마웠어!', '언제든지! 또 불러'], ['별말씀을요. 저도 즐거웠어요.'], ['…됐다. 고맙단 말은.']]],
    ['밥 먹었어요?', [['응! 여관 스튜 먹었어. 너는?', '아직… 같이 먹을래?'], ['네, 먹었어요. 챙겨 주셔서 고마워요.'], ['먹었다.']]],
    ['내일 시간 돼요?', [['응 오후는 괜찮아! 분수 앞에서 보자', '내일? 아침만 빼고 다 돼'], ['내일 오후라면 괜찮아요. 분수 앞에서 뵐까요?'], ['…오후. 늦지 마라.']]],
    ['요즘 힘든 일 없어요?', [['음… 사실 조금 있었는데 너랑 얘기하니까 나아졌어', '괜찮아! 걱정해 줘서 고마워'], ['조금 지쳤지만 괜찮아요. 물어봐 주셔서 고마워요.'], ['…없다. 너나 챙겨.']]],
    ['붉은 날 소문 들었어요?', [['헉… 그 얘기 하지 마. 무섭단 말이야', '들었어… 하늘이 붉어지는 날이라며?'], ['네… 들은 적은 있어요. 그냥 소문이겠죠?'], ['…괴담이다. 신경 쓰지 마.']]],
    ['ㅋㅋㅋ 아까 그거 봤어요?', [['봤어 ㅋㅋㅋ 아직도 웃겨', '뭐? 뭔데뭔데'], ['ㅎㅎ 봤어요. 정말 웃겼죠?'], ['못 봤다.']]],
    ['잘 자요 🌙', [['너도 잘 자! 좋은 꿈 꿔', '굿나잇~ 🌙'], ['네, 좋은 꿈 꾸세요 🌙'], ['…잘 자라.']]],
    ['부탁 하나 해도 돼요?', [['뭔데? 할 수 있는 거면 해 줄게', '오 뭐든 말해 봐!'], ['네, 제가 도울 수 있는 일이라면요.'], ['…말해 봐.']]],
    ['선물 줄게요 🎁', [['헉 진짜? 뭐야뭐야!', '감동… 나 울어도 돼?'], ['어머, 정말요? 고마워요!'], ['…필요 없다. 그래도… 고맙다.']]],
    ['요즘 재밌는 일 있어요?', [['어제 고드릭이 분수에 빠졌어 ㅋㅋㅋ', '음… 너랑 DM하는 거?'], ['요즘은 도서관에 자주 가요. 조용해서 좋아요.'], ['없다. 평화롭다.']]],
    ['보고 싶어요', [['헉 갑자기?! 나도 ㅎㅎ', '그럼 지금 광장으로 와!'], ['어머… 저도요. 곧 만나요.'], ['…그래.']]],
    ['혹시 화났어요?', [['아니 전혀! 왜 그렇게 생각해?', '조금…? 농담이야 ㅋㅋ'], ['아니에요, 전혀요. 걱정하지 마세요.'], ['화 안 났다.']]],
    ['좋아요 눌렀어요!', [['봤어 봤어 ㅋㅋ 고마워!', '역시 1등 팬'], ['감사해요! 덕분에 기분 좋아요.'], ['…봤다.']]],
    ['비밀 하나 알려 줄까요?', [['뭔데?! 궁금해 죽겠어', '나 입 무거워. 말해 봐'], ['비밀이요? 지켜 드릴게요.'], ['…말해. 안 퍼뜨린다.']]]
  ];
  const TIC = { godric: [null, ' 딸꾹.'], ch_jei: [null, ' ㄹㅇ'], ch_kage: ['크큭… ', null], skelly: [null, ' (딸깍)'], fairy: [null, ' ✨'], moa: ['아이고, ', null], bayes: ['허허, ', null], stokas: ['짐이 말하노니, ', null], minji: [null, ' ㅋㅋ'], lyra: [null, ' ♪'], bf_kong: ['멍! ', null], pinyang: [null, ' 냥'] };
  function voice(id, s) { const t = TIC[id]; if (!t || Math.random() < .35) return s; if (t[0] && !/^…/.test(s)) s = t[0] + s; if (t[1]) s = s.replace(/[.!]$/, '') + t[1]; return s; }
  function replyTo(id, k) { if (ANIMAL[id]) return pick(ANIMAL[id], id + k + Date.now()); const row = MINE[k][1], r = reg(id); return voice(id, pick(row[r] && row[r].length ? row[r] : row[0], id + k + Math.floor(Date.now() / 1000))); }
  // 친구가 먼저 보내는 DM
  const FIRST = [
    [['야 오늘 광장에서 봤는데 왜 그냥 갔어 ㅋㅋ', '아까 고마웠어! 덕분에 살았다', '혹시 내일 시간 돼? 같이 장터 가자', '나 요즘 고민 있는데… 들어 줄래?', '너한테만 말하는 건데, 나 요즘 밤마다 이상한 꿈 꿔', '오늘 하늘 봤어? 노을 진짜 예뻤어', '배고프다… 너 뭐 먹어?', '잘 지내? 요즘 통 못 본 것 같아서'],
     ['오늘 광장에서 뵀는데 인사를 못 드렸네요.', '지난번엔 정말 고마웠어요.', '혹시 내일 잠깐 시간 괜찮으세요?', '요즘 잘 지내고 계시죠? 문득 생각나서요.', '혹시 붉은 날 이야기 들어 보셨어요? 요즘 자꾸 마음에 걸려서요.', '좋은 하루 보내세요. 그냥 그 말 하고 싶었어요.'],
     ['…잘 지내나.', '어제 일, 고맙다.', '밤길 조심해라.', '…할 말이 있다. 다음에 보자.', '요즘 성문 밖이 수상하다. 조심해.']]
  ];
  const ANIMAL_FIRST = ['(사진 한 장이 왔다. 빵 부스러기가 찍혀 있다.)', '(발자국 이모티콘만 잔뜩 왔다 🐾🐾🐾)'];
  // ---- 데이터
  const unread = () => { if (!S || !S.msgr || !S.msgr.dmU) return 0; return Object.values(S.msgr.dmU).reduce((a, b) => a + (b || 0), 0); };
  function add(id, who, text) { const m = D(); m.dm[id] = m.dm[id] || []; const st = H() ? H().stamp() : {}; m.dm[id].push(Object.assign({ who, text, at: Date.now() }, st)); if (m.dm[id].length > 80) m.dm[id].splice(0, m.dm[id].length - 80); }
  function viewing(id) { const l = document.querySelector('#phone.on .ph-list.mg-host .dm-thread'); return l && l.dataset.id === id; }
  function receive(id, text) {
    add(id, id, text); const m = D();
    if (viewing(id)) { openThread(id); return; }
    m.dmU[id] = (m.dmU[id] || 0) + 1;
    try { H() && H().popup(id, text); } catch (e) {}
    try { save(); } catch (e) {}
  }
  // ---- 화면
  let chipSeed = 0;
  function openInbox() {
    const h = H(); if (!h) return; const list = h.subOpen('📸 벨스타그램 · DM'); if (!list) return;
    const m = D(), ids = h.contacts();
    const rows = ids.map(id => ({ id, last: (m.dm[id] || []).slice(-1)[0] })).sort((a, b) => (b.last ? b.last.at : 0) - (a.last ? a.last.at : 0));
    list.innerHTML = h.shell('dm', `<div class="ig-sec">메시지</div><div class="ig-flist dm-list">${rows.map(({ id, last }) => `<button type="button" class="ig-frow dm-row${m.dmU[id] ? ' new' : ''}" data-dm="${id}">${h.ring(id, 40, !!m.dmU[id])}<span><b>${h.esc(h.nm(id))}${m.dmU[id] ? ` <i class="dm-n">${m.dmU[id]}</i>` : ''}</b><small>${last ? h.esc((last.who === 'me' ? '나: ' : '') + last.text) + ' · ' + h.esc(h.when(last)) : '대화를 시작해 보세요'}</small></span></button>`).join('') || '<div class="ig-empty sm">아직 만난 친구가 없어요.</div>'}</div>`);
    h.wire(list);
    list.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => { try { AudioSys.sfx('tap'); } catch (e) {} openThread(b.dataset.dm); });
  }
  function typing(id) { return D().dmP.some(x => x.id === id && x.due - Date.now() < 7000); }
  function openThread(id) {
    const h = H(); if (!h) return; const list = h.subOpen('📸 벨스타그램 · DM'); if (!list) return;
    const m = D(); m.dmU[id] = 0; const msgs = m.dm[id] || [];
    const per = 4, pages = Math.ceil(MINE.length / per), pg = chipSeed % pages, order = MINE.map((_, k) => k).sort((a, b) => hs(a + ':' + Math.floor(chipSeed / pages)) - hs(b + ':' + Math.floor(chipSeed / pages)));
    const ch = order.slice(pg * per, pg * per + per);
    const bub = msgs.map(x => x.who === 'me' ? `<div class="dm-b me"><p>${h.esc(x.text)}</p><small>${h.esc(h.when(x))}</small></div>` : `<div class="dm-b">${h.avatar(id, 26)}<div><p>${h.esc(x.text)}</p><small>${h.esc(h.when(x))}</small></div></div>`).join('');
    list.innerHTML = h.shell('dm', `<div class="dm-thread" data-id="${id}">${bub || `<div class="ig-empty sm">${h.esc(h.nm(id))}님과 아직 나눈 메시지가 없어요.</div>`}${typing(id) ? `<div class="dm-b typing">${h.avatar(id, 26)}<div><p>…</p></div></div>` : ''}</div>`, `<button type="button" class="ig-back">‹</button><b class="ig-hname">${h.esc(h.nm(id))}</b>`);
    list.querySelector('.ig').insertAdjacentHTML('beforeend', `<div class="ig-input">${h.avatarMe()}<div class="ig-inbox"><div class="ig-chips">${ch.map(k => `<button type="button" class="ig-chip" data-k="${k}">${h.esc(MINE[k][0])}</button>`).join('')}<button type="button" class="ig-chip ig-more-chip" title="다른 말">🔄</button></div></div></div>`);
    const nav = list.querySelector('.ig-nav'); nav.parentNode.insertBefore(list.querySelector('.ig-input'), nav);
    h.wire(list);
    list.querySelector('.ig-back').onclick = () => { try { AudioSys.sfx('back'); } catch (e) {} openInbox(); };
    list.querySelector('.ig-more-chip').onclick = () => { chipSeed++; try { AudioSys.sfx('tap'); } catch (e) {} openThread(id); };
    list.querySelectorAll('.ig-chip:not(.ig-more-chip)').forEach(b => b.onclick = () => {
      const k = +b.dataset.k; try { AudioSys.sfx('tap'); } catch (e) {}
      add(id, 'me', MINE[k][0]);
      const r = Math.random(), ms = r < .4 ? 2500 + Math.random() * 8000 : r < .8 ? 20000 + Math.random() * 90000 : 150000 + Math.random() * 300000;
      D().dmP.push({ id, text: replyTo(id, k), due: Date.now() + ms });
      if (S.aff && NPCS[id]) S.aff[id] = (S.aff[id] !== undefined ? S.aff[id] : (NPCS[id].aff || 0)) + (Math.random() < .5 ? 1 : 0);
      try { save(); } catch (e) {} openThread(id);
    });
    const sc = list.querySelector('.ig-scroll'); if (sc) sc.scrollTop = sc.scrollHeight;
    try { save(); } catch (e) {}
  }
  function open(id) { if (id) openThread(id); else openInbox(); }
  window.DM = { open, unread, receive };
  // ---- 답장 · 먼저 오는 DM
  let nextFirst = Date.now() + 120000 + Math.random() * 120000;
  setInterval(() => {
    try {
      if (!S || !S.msgr || !H()) return;
      const m = D(), now = Date.now(), keep = [];
      for (const x of m.dmP) { if (now >= x.due && !(H().blocked() && !viewing(x.id))) receive(x.id, x.text); else keep.push(x); }
      if (keep.length !== m.dmP.length) { m.dmP = keep; try { save(); } catch (e) {} }
      // 쓰는 중 표시 새로 고침
      const th = document.querySelector('#phone.on .dm-thread'); if (th && typing(th.dataset.id) && !th.querySelector('.typing')) openThread(th.dataset.id);
      if (now > nextFirst && !H().blocked() && !(typeof dlgOpen !== 'undefined' && dlgOpen)) {
        nextFirst = now + 240000 + Math.random() * 300000;
        const ids = H().contacts(); if (!ids.length) return;
        const id = ids[Math.floor(Math.random() * ids.length)];
        const text = ANIMAL[id] ? pick(ANIMAL_FIRST, id + now) : pick(FIRST[0][reg(id)], id + now);
        receive(id, text);
      }
    } catch (e) {}
  }, 2000);
  const st = document.createElement('style'); st.textContent = `
  #phone .ig-dmb { display: inline-block; min-width: 14px; padding: 0 4px; margin-left: 2px; border-radius: 8px; background: #ff3b5c; color: #fff; font: 800 9px/14px sans-serif; text-align: center; }
  #phone .dm-row.new b { color: #111; } #phone .dm-n { display: inline-block; min-width: 16px; padding: 0 5px; border-radius: 8px; background: #3b82f6; color: #fff; font: 800 10px/16px sans-serif; font-style: normal; text-align: center; }
  #phone .dm-thread { display: flex; flex-direction: column; gap: 8px; padding: 10px 10px 14px; }
  #phone .dm-b { display: flex; align-items: flex-end; gap: 6px; max-width: 86%; } #phone .dm-b > div { min-width: 0; }
  #phone .dm-b p { margin: 0; padding: 7px 11px; border-radius: 16px 16px 16px 4px; background: #efefef; color: #111; font-size: 12.5px; line-height: 1.45; word-break: keep-all; overflow-wrap: anywhere; }
  #phone .dm-b small { display: block; margin: 2px 6px 0; font-size: 9.5px; color: #999; }
  #phone .dm-b.me { align-self: flex-end; flex-direction: column; align-items: flex-end; } #phone .dm-b.me p { border-radius: 16px 16px 4px 16px; background: linear-gradient(135deg, #6a5cff, #b04aff); color: #fff; }
  #phone .dm-b.typing p { letter-spacing: 2px; animation: dmT 1s steps(3) infinite; } @keyframes dmT { 50% { opacity: .4; } }`;
  document.head.appendChild(st);
})();
