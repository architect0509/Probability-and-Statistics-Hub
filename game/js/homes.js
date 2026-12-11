/* =========================================================================
 * 벨레스타 연대기 — 들어갈 수 있는 민가 · 대온천
 *  · 마을의 잠겨 있던 민가 문(E)이 이제 열린다. 안은 평범한 가정집 (문 위치마다 모양 · 이름이 다름)
 *  · 그중 광장에서 가까운 한 채는 「벨레스타 대온천」. 탕에 들어가면 HP · 상태이상 회복
 * ========================================================================= */
'use strict';

// 평범한 집 안 모양 (D = 나가는 문 · 바닥 _ · 가구는 기존 타일)
const HOME_TEMPLATES = [
  ['#########', '#########', '#B_q__H_#', '#_______#', '#_t___h_#', '#_____X_#', '####D####'],
  ['###########', '###########', '#Y_B__q_k_#', '#_________#', '#__rrrrr__#', '#__rrtrr__#', '#H_rrrrr_X#', '#####D#####'],
  ['##########', '##########', '#B_B_#_q_#', '#____#___#', '#_t__#_h_#', '#________#', '#X______H#', '####D#####'],
  ['###########', '###########', '#k_Y___B_B#', '#_________#', '#_n_n_____#', '#___t___h_#', '#X_______H#', '#####D#####'],
  ['########', '########', '#q_B_H_#', '#______#', '#_t__h_#', '#X_____#', '###D####'],
  ['############', '############', '#B_B_Y__q_k#', '#__________#', '#_rrrr__n__#', '#_rtrr_____#', '#_rrrr___X_#', '#H________H#', '######D#####']
];
const HOME_NAMES = ['평범한 민가', '목수네 집', '빵집 할머니네', '하숙집', '은퇴한 학자의 집', '대가족의 집', '고양이 많은 집', '어부의 집', '재봉사의 집', '신혼집', '조용한 집', '책 많은 집'];
const HOME_DESC = ['평범한 집이다. 식탁에 먹다 남은 빵(반은 생, 반은 숯)이 놓여 있다.', '벽에 아이가 그린 정규분포 그림이 붙어 있다. 꼬리가 하트 모양이다.', '창가에 화분이 줄지어 있다. 모두 같은 높이로 자랐다. 분산 0.', '주인은 외출 중인 모양이다. 의자 위에 털실 뭉치만 있다.', '난로 위에서 주전자가 달그락거린다.'];
let ONSEN_DOOR = null, SEO_DOOR = null;

function buildHomes() {
  const T = MAPS.town; if (!T) return;
  const doors = [];
  for (let y = 0; y < T.h; y++) for (let x = 0; x < T.w; x++) if (T.g[y][x] === 'E') doors.push([x, y]);
  if (!doors.length) return;
  T.arrive = T.arrive || {};
  // 대온천: 광장에서 가장 가까운 민가
  const d2 = ([x, y]) => (x - T.cx) ** 2 + (y - T.cy) ** 2;
  ONSEN_DOOR = doors.slice().sort((a, b) => d2(a) - d2(b))[0];
  // 세오의 집: 광장에서 가장 먼 민가 (판자로 창문을 막은 집)
  SEO_DOOR = doors.slice().sort((a, b) => d2(b) - d2(a))[0];
  doors.forEach(([x, y]) => {
    const onsen = x === ONSEN_DOOR[0] && y === ONSEN_DOOR[1];
    const id = onsen ? 'onsen' : `home_${x}_${y}`;
    const seo = !onsen && SEO_DOOR && x === SEO_DOOR[0] && y === SEO_DOOR[1];
    const m = onsen ? buildOnsen() : seo ? buildSeoHome(id) : buildHome(id, x, y);
    if (seo && typeof NPCS !== 'undefined' && NPCS.seo) NPCS.seo.map = id;
    // 들어가면 문 바로 위, 나오면 문 바로 아래
    let dx = 0, dy = 0; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.g[j][i] === 'D') { dx = i; dy = j; }
    m.arrive = { town: [dx, dy - 1, 3] };
    m.exitTo = 'town';
    m.homeDoor = [x, y];
    MAPS[id] = m;
    T.arrive[id] = [x, y + 1, 0];
  });
  (T.labels = T.labels || []).push({ x: ONSEN_DOOR[0], y: ONSEN_DOOR[1] - 1, text: '♨ 벨레스타 대온천' });
  if (SEO_DOOR && SEO_DOOR !== ONSEN_DOOR) T.labels.push({ x: SEO_DOOR[0], y: SEO_DOOR[1] - 1, text: '판자 친 집' });
}
function buildHome(id, x, y) {
  const k = (x * 31 + y * 17) >>> 0;
  const rows = HOME_TEMPLATES[k % HOME_TEMPLATES.length].map(r => r.padEnd(HOME_TEMPLATES[k % HOME_TEMPLATES.length][0].length, '#'));
  const m = roomFromRows(id, { name: HOME_NAMES[(k >> 3) % HOME_NAMES.length], theme: 'interior', music: 'house', npcs: [], signs: [], rows });
  m.seed = k; m.home = true; m.desc = HOME_DESC[(k >> 5) % HOME_DESC.length];
  return m;
}
function buildSeoHome(id) {
  const rows = ['##########', '##########', '#B_S___q_#', '#________#', '#_t__0___#', '#_h______#', '#X______H#', '####D#####'];
  const m = roomFromRows(id, { name: '판자로 창문을 막은 집', theme: 'interior', music: 'house', npcs: ['seo'], signs: ['seo_wall'], rows });
  m.seed = 777; m.home = true; m.dark = true;
  m.desc = '창문마다 판자가 박혀 있다. 벽은 종이로 빽빽하다. 모든 종이에 같은 날짜가 적혀 있다.';
  return m;
}
function buildOnsen() {
  const rows = [
    '#######################',
    '#######################',
    '#P_n_n_n___H___n_n_n_P#',
    '#_____________________#',
    '#__~~~~~~~_____~~~~~__#',
    '#_~~~~~~~~~___~~~~~~~_#',
    '#_~~~~~~~~~___~~~~~~~_#',
    '#_~~~~~~~~~___~~~~~~~_#',
    '#__~~~~~~~_____~~~~~__#',
    '#__________rrr________#',
    '#P_X_H_____rrr____H_X_P#'.slice(0, 22) + '#',
    '#__________rrr________#',
    '###########D###########'];
  const m = roomFromRows('onsen', { name: '벨레스타 대온천', theme: 'interior', music: 'house', npcs: [], signs: [], rows });
  m.seed = 4242; m.onsen = true; m.fit = 16;
  return m;
}
// 마을에서 민가 문 쪽으로 걸어가거나 문을 조사하면 들어간다
function enterHome(x, y) {
  const id = ONSEN_DOOR && x === ONSEN_DOOR[0] && y === ONSEN_DOOR[1] ? 'onsen' : `home_${x}_${y}`;
  if (!MAPS[id]) return false;
  warpTo(id, null, null);
  if (id !== 'onsen' && !flag('visit_' + id)) setTimeout(() => { if (MAP && MAP.id === id && MAP.desc) toast('🏠 ' + MAP.desc); }, 800);
  if (id === 'onsen' && !flag('visit_onsen')) setTimeout(() => toast('♨ 따끈한 김이 얼굴을 덮친다. 탕 가장자리에서 E를 눌러 보자.'), 800);
  return true;
}
// 탕 (물가에서 E)
function spaTurn() {
  const day = Math.floor((S.time || 0) / (typeof DAY !== 'undefined' ? DAY : 600));
  const used = S.spaDay === day;
  const soak = () => {
    S.hp = S.maxHp; const cured = Object.keys(S.status || {}); S.status = {};
    if (!used) { S.focus = (S.focus || 0) + 1; S.spaDay = day; }
    syncHUD(); try { AudioSys.sfx('splash'); } catch (e) {}
    const fx = [`❤️ HP ${S.maxHp}/${S.maxHp} (가득)`]; if (cured.length) fx.push(`✨ ${cured.join(', ')} 나았다`); if (!used) fx.push('🎯 집중력 +1 (하루 한 번)');
    return { title: '벨레스타 대온천', sub: '노천탕', obj: 'fountain', desc: '어깨까지 몸을 담근다. 뜨거운 물이 뭉친 근육을 하나하나 풀어 준다.\n옆 사람이 중얼거린다. 「여기 물은 늘 41도야. 분산이 0이라 좋아.」', fx, choices: [{ t: '조금 더 있다가 나온다', kind: 'friendly', run: () => null }] };
  };
  return {
    title: '벨레스타 대온천', sub: '노천탕', obj: 'fountain',
    desc: '김이 모락모락 피어오르는 큰 탕. 물 위에 나무 바가지가 둥둥 떠 있다.\n벽에 붙은 안내문: 「입욕 무료. 소리 지르지 말 것. 통계 이야기는 작은 소리로.」',
    choices: [
      { t: '탕에 푹 몸을 담근다', kind: 'friendly', tag: 'HP 전부 회복 · 상태이상 치료' + (used ? '' : ' · 집중 +1'), run: soak },
      { t: '발만 담그고 쉰다', kind: 'normal', run: () => { S.hp = Math.min(S.maxHp, S.hp + Math.ceil(S.maxHp * .3)); syncHUD(); return { title: '벨레스타 대온천', sub: '족욕', obj: 'fountain', desc: '발끝부터 따뜻해진다. 피로가 조금 풀렸다.', fx: [`❤️ HP ${S.hp}/${S.maxHp}`], choices: [] }; } }
    ]
  };
}
// 대온천 김 (월드 좌표에 그린다)
function drawOnsenSteam(ctx, t) {
  if (!MAP) return;
  if (MAP.onsen) {
    ctx.fillStyle = 'rgba(255,170,120,.16)';
    for (let y = 0; y < MAP.h; y++) for (let x = 0; x < MAP.w; x++) if (MAP.g[y][x] === '~') ctx.fillRect(x * 16, y * 16, 16, 16);
    for (let y = 0; y < MAP.h; y++) for (let x = 0; x < MAP.w; x++) {
      if (MAP.g[y][x] !== '~' || (x * 7 + y * 13) % 3) continue;
      const k = ((t / 2200) + (x * 0.37 + y * 0.61)) % 1, a = Math.sin(k * Math.PI) * .32;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      const px = x * 16 + 8 + Math.sin(t / 700 + x) * 3, py = y * 16 + 10 - k * 18;
      ctx.beginPath(); ctx.ellipse(px, py, 3 + k * 4, 2 + k * 2, 0, 0, 7); ctx.fill();
    }
  } else if (MAP.id === 'town' && ONSEN_DOOR) {
    for (let i = 0; i < 4; i++) {
      const k = ((t / 2600) + i / 4) % 1, a = Math.sin(k * Math.PI) * .45;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath(); ctx.ellipse(ONSEN_DOOR[0] * 16 + 8 + Math.sin(t / 600 + i * 2) * 5 + (i - 1.5) * 5, ONSEN_DOOR[1] * 16 - 30 - k * 22, 4 + k * 5, 3 + k * 3, 0, 0, 7); ctx.fill();
    }
  }
}
