// =========================================================================
// 👗 캐릭터 디자인 · 의상 상자 · 옷장
//   · 새 모험을 시작하면 수인 주인공의 외모를 직접 꾸민다 (나중에 옷장에서 다시 꾸밀 수 있음)
//   · 곳곳의 「의상 상자」(한산한 곳 위주)를 열면 의상을 얻고, 가방 → 옷장에서 갈아입는다
// =========================================================================
const DESIGN = {
  gender: [['m', '남자'], ['f', '여자']],
  dot: [['art', '그림 도트'], ['custom', '직접 꾸미기']],
  beast: [['fox', '여우'], ['wolf', '늑대'], ['cat', '고양이']],
  fur: ['#c8642a', '#e09040', '#f2cf8a', '#8a5a3a', '#4a3a3a', '#9a9aa8', '#f4f1ea', '#2a2a30', '#e8a0b8', '#6a8ad0'],
  tip: ['#fff4e6', '#2a2a30', '#f2cf8a', '#ffb3c6'],
  hair: ['#5a3a2a', '#2a2020', '#f2cf5a', '#d8322c', '#f07a2a', '#f58ab0', '#8a6ae0', '#3a62d8', '#3a9a5a', '#e8e8f0', '#9a9aa8', '#4fd0d0'],
  style: [['short', '짧은 머리'], ['buzz', '스포츠머리'], ['twoblock', '투블럭'], ['spiky', '삐죽 머리'], ['messy', '부스스'], ['ahoge', '바보털'], ['mohawk', '닭벼슬'], ['afro', '뽀글 파마'], ['mekakure', '한쪽 눈 가림'],
    ['shortbob', '짧은 단발'], ['bob', '단발'], ['hime', '히메컷'], ['long', '긴 머리'], ['wavy', '웨이브'], ['pony', '포니테일'], ['hipony', '하이 포니테일'], ['sidetail', '사이드 테일'], ['twin', '양갈래'], ['braid', '땋은 머리'], ['bun', '똥머리'], ['dbun', '양 똥머리']],
  eyeShape: [['round', '동그란 눈'], ['big', '왕눈'], ['sparkle', '반짝이는 눈'], ['star', '별빛 눈'], ['droopy', '처진 눈'], ['sharp', '날카로운 눈'], ['angry', '화난 눈'], ['focus', '집중한 눈'], ['cat', '고양이 눈'],
    ['sleepy', '졸린 눈'], ['tired', '피곤한 눈'], ['smile', '웃는 눈'], ['wink', '윙크'], ['closed', '실눈'], ['teary', '글썽 눈'], ['dot', '점 눈'], ['heart', '하트 눈'], ['dizzy', '어질어질'], ['blank', '멍한 눈']],
  mouthShape: [['basic', '기본'], ['smile', '방긋'], ['grin', '활짝'], ['open', '놀람'], ['cat', '고양이 입'], ['flat', '무표정'], ['frown', '시무룩'], ['tongue', '메롱'], ['fang', '송곳니'], ['smirk', '씩'], ['kiss', '뽀뽀'], ['teeth', '이 드러냄'], ['none', '입 없음']],
  eye: ['#c98a2a', '#3a7ad0', '#3a9a4a', '#c03030', '#8a4ac0', '#2a2a3a', '#e0b020'],
  skin: SKIN.slice(0, 5),
  cloth: ['#4f7fd6', '#c0405a', '#3f8a4a', '#8a5ad0', '#e0a030', '#3a3a46', '#f4f1ea', '#e87aa0', '#2a9a9a', '#8a5a3a']
};
function defaultDesign() { return { gender: 'm', beast: 'fox', fur: '#c8642a', tailTip: '#fff4e6', hair: '#5a3a2a', hairStyle: 'short', eyeShape: 'round', mouthShape: 'basic', eye: '#c98a2a', skin: SKIN[0], cloth: '#4f7fd6' }; }
function randomDesign() {
  const r = a => a[Math.random() * a.length | 0];
  return { gender: r(DESIGN.gender)[0], beast: r(DESIGN.beast)[0], fur: r(DESIGN.fur), tailTip: r(DESIGN.tip), hair: r(DESIGN.hair), hairStyle: r(DESIGN.style)[0], eyeShape: r(DESIGN.eyeShape)[0], mouthShape: r(DESIGN.mouthShape)[0], eye: r(DESIGN.eye), skin: r(DESIGN.skin), cloth: r(DESIGN.cloth) };
}

// ---- 치장품: 모자 · 펫 · 오라 (옷 갈아입기 대신). 이상한 것 다수 ----
//  type: hat → 머리에 그려짐 / pet → 뒤를 졸졸 따라옴 / aura → 몸 주위에 효과
const COSTUMES = [
  // 모자
  { id: 'hat_wizard', type: 'hat', n: '별무늬 마법사 모자', e: '🧙', d: '뾰족하고 별이 반짝인다. 주문은 하나도 모른다.', look: { hat: 'wizard', hatColor: '#2a2f6a', hatBand: '#e1b13d' } },
  { id: 'hat_hunter', type: 'hat', n: '깃털 사냥 모자', e: '🏹', d: '빨간 깃털이 포인트. 사냥 실력은 깃털 길이와 무관하다.', look: { hat: 'hunter', hatColor: '#3f6a3a' } },
  { id: 'hat_crown', type: 'hat', n: '작은 금관', e: '👑', d: '쓰면 말끝이 「~하노라」가 된다는 소문.', look: { hat: 'crown' } },
  { id: 'hat_halo', type: 'hat', n: '천사의 고리', e: '😇', d: '머리 위에 떠 있다. 어떻게 붙어 있는지는 신전도 모른다.', look: { hat: 'halo' } },
  { id: 'hat_ninja', type: 'hat', n: '닌자 머리띠', e: '🥷', d: '이걸 매면 발소리가 조금 작아지는 기분이 든다.', look: { hat: 'band', hatBand: '#c03030' } },
  { id: 'hat_pirate', type: 'hat', n: '해적 두건', e: '🏴‍☠️', d: '「표본은 바다처럼 넓게 뽑아라!」', look: { hat: 'bandana', hatColor: '#c0302a' } },
  { id: 'hat_unicorn', type: 'hat', n: '유니콘 뿔', e: '🦄', d: '확률이 0.0001%인 일이 일어날 것만 같다.', look: { hat: 'horns', hatColor: '#ffe7a0' } },
  { id: 'hat_nightcap', type: 'hat', n: '정규분포 고깔 잠모자', e: '🔔', d: '평균적으로 졸리다.', look: { hat: 'cap', hatColor: '#7ab8ff' } },
  { id: 'hat_pot', type: 'hat', n: '냄비 투구', e: '🍲', d: '여관 주방에서 실종된 냄비. 마르타가 찾고 있다.', silly: true, look: { hat: 'helmet', hatColor: '#8a8f9a', hatId: 'pot' } },
  { id: 'hat_melon', type: 'hat', n: '수박 헬멧', e: '🍉', d: '씨는 직접 뱉으세요.', silly: true, look: { hat: 'helmet', hatColor: '#3a8a3a', hatId: 'watermelon' } },
  { id: 'hat_duck', type: 'hat', n: '머리 위 고무오리', e: '🦆', d: '목욕하다가 그대로 나왔다. 꽥.', silly: true, look: { hat: 'duck' } },
  { id: 'hat_propeller', type: 'hat', n: '프로펠러 비니', e: '🧢', d: '돌지 않는다. 바람이 불어도 안 돈다. 장식이다.', silly: true, look: { hat: 'propeller' } },
  { id: 'hat_fish', type: 'hat', n: '머리에 얹은 생선', e: '🐟', d: '왜 얹었는지는 묻지 말자. 고양이들의 시선이 느껴진다.', silly: true, look: { hat: 'fish' } },
  { id: 'hat_toast', type: 'hat', n: '식빵 모자', e: '🍞', d: '반은 생, 반은 숯. 대분산이 만든 패션.', silly: true, look: { hat: 'toast' } },
  { id: 'hat_chicken', type: 'hat', n: '치킨 탈 모자', e: '🐔', d: '쓰면 가끔 「꼬끼오」가 튀어나온다.', silly: true, look: { hat: 'hood', hatColor: '#f4f1ea', hatId: 'chicken' } },
  // 펫
  { id: 'pet_cat', type: 'pet', n: '주황 고양이', e: '🐈', d: '부르면 안 오고, 안 부르면 따라온다.' },
  { id: 'pet_chick', type: 'pet', n: '삐약이', e: '🐥', d: '뒤뚱뒤뚱. 걸음 수를 세는 것 같다.' },
  { id: 'pet_slime', type: 'pet', n: '말랑 슬라임', e: '🟢', d: '통통 튄다. 만지면 차갑고 말랑하다.' },
  { id: 'pet_ghost', type: 'pet', n: '꼬마 유령', e: '👻', d: '버려진 저택에서 따라왔다. 무섭지는 않다.' },
  { id: 'pet_dragon', type: 'pet', n: '아기 드래곤', e: '🐉', d: '불은 아직 못 뿜는다. 재채기만 한다.' },
  { id: 'pet_dice', type: 'pet', n: '걸어 다니는 주사위', e: '🎲', d: '한 걸음마다 눈이 바뀐다. 기대값 3.5로 따라온다.', silly: true },
  { id: 'pet_bell', type: 'pet', n: '정규분포 곡선', e: '🔔', d: '종 모양이 꼬물꼬물 기어온다. 평균에 가장 많이 몰려 있다.', silly: true },
  { id: 'pet_potato', type: 'pet', n: '수염 감자', e: '🥔', d: '콧수염이 있다. 감자에게 왜 코가 있는지는 모른다.', silly: true },
  { id: 'pet_pigeon', type: 'pet', n: '피존 3세', e: '🐦', d: '피존 2세의 조카. 땅을 쪼며 따라온다.', silly: true },
  { id: 'pet_rock', type: 'pet', n: '눈알 붙은 돌멩이', e: '🪨', d: '움직이는 걸 아무도 본 적이 없다. 그런데 늘 뒤에 있다.', silly: true },
  // 오라
  { id: 'aura_sparkle', type: 'aura', n: '반짝이 오라', e: '✨', d: '걸을 때마다 별가루가 흩날린다.' },
  { id: 'aura_heart', type: 'aura', n: '하트 오라', e: '💗', d: '하트가 몽글몽글 피어오른다. 호감도는 안 오른다.' },
  { id: 'aura_snow', type: 'aura', n: '눈송이 오라', e: '❄️', d: '머리 위에만 눈이 내린다. 조금 춥다.' },
  { id: 'aura_fire', type: 'aura', n: '불꽃 오라', e: '🔥', d: '발밑에서 불꽃이 일렁인다. 뜨겁지는 않다.' },
  { id: 'aura_notes', type: 'aura', n: '콧노래 오라', e: '🎵', d: '음표가 둥실둥실. 음정은 정규분포를 따른다.' },
  { id: 'aura_sigma', type: 'aura', n: '수식 오라', e: '∑', d: 'Σ μ σ √ 가 머리 주위를 떠다닌다. 아는 척 +30%.', silly: true },
  { id: 'aura_flies', type: 'aura', n: '파리 떼 오라', e: '🪰', d: '윙윙. 목욕을 하면 사라질까? 안 사라진다.', silly: true },
  { id: 'aura_rain', type: 'aura', n: '나만의 먹구름', e: '🌧️', d: '머리 위에서만 비가 온다. p값이 0.06이었던 날의 기분.', silly: true },
  { id: 'aura_bread', type: 'aura', n: '빵 부스러기 오라', e: '🥖', d: '걸을 때마다 부스러기가 떨어진다. 비둘기들이 따라온다.', silly: true }
];
const COSTUME_BY = {}; COSTUMES.forEach(c => COSTUME_BY[c.id] = c);
const COS_TYPE = { hat: '모자', pet: '펫', aura: '오라' };
// 상자 → 치장품 (맵마다 한산한 곳에 자동 배치)
const COSTUME_BOXES = [
  ['town', 'hat_duck'], ['town', 'pet_pigeon'], ['town', 'aura_bread'], ['town', 'hat_pirate'], ['town', 'hat_crown'], ['town', 'pet_cat'], ['town', 'aura_heart'],
  ['forest', 'hat_hunter'], ['forest', 'hat_unicorn'], ['forest', 'hat_melon'], ['forest', 'pet_chick'], ['forest', 'aura_flies'],
  ['cave', 'pet_slime'], ['cave', 'pet_rock'], ['dun1', 'aura_fire'], ['dun2', 'hat_ninja'],
  ['dunW', 'hat_nightcap'], ['dunS', 'pet_dice'], ['dunE', 'pet_dragon'],
  ['castle', 'hat_halo'], ['lib1', 'aura_sigma'], ['tower2', 'hat_wizard'], ['inn1', 'hat_pot'], ['haunt', 'pet_ghost'],
  ['guild', 'pet_potato'], ['court1', 'aura_rain'], ['smithy', 'hat_propeller'], ['alch1', 'aura_sparkle'], ['temple', 'aura_snow'],
  ['inn2', 'hat_toast'], ['libB', 'pet_bell'], ['alchB', 'hat_fish'], ['courtB', 'aura_notes'], ['tower1', 'hat_chicken']
].filter(([map]) => true).map(([map, costume], i) => ({ id: 'cbox_' + costume, map, costume, i }));
if (typeof ACHS !== 'undefined') { ACHS.dress1 = ['치장의 시작', '치장 상자를 처음 열었다']; ACHS.dressAll = ['벨레스타 패셔니스타', '모자 · 펫 · 오라를 전부 모았다']; ACHS.silly = ['부끄러움은 표본 밖에', '이상한 치장을 하고 돌아다녔다']; }
// 장착 상태: S.equip = { hat, pet, aura }
function equipOf() { if (!S.equip) { S.equip = {}; } return S.equip; }
// 옛 의상을 가진 저장 → 비슷한 치장품으로 바꿔 준다
const OLD_COSTUME_MAP = { wizard: 'hat_wizard', hunter: 'hat_hunter', royal: 'hat_crown', priest: 'hat_halo', ninja: 'hat_ninja', pirate: 'hat_pirate', unicorn: 'hat_unicorn', normal_pj: 'hat_nightcap', pot: 'hat_pot', watermelon: 'hat_melon', chicken: 'hat_chicken', pigeon_king: 'pet_pigeon', ghost_sheet: 'pet_ghost', banana: 'aura_bread', outlier: 'aura_sparkle', xbar_tee: 'aura_sigma', scholar: 'aura_notes', engineer: 'hat_propeller', knight: 'aura_fire', cardboard: 'pet_rock' };
function migrateCostumes() {
  if (!S || S._cosMig) return; S._cosMig = 1;
  const w = S.wardrobe || {}; Object.keys(w).forEach(k => { if (OLD_COSTUME_MAP[k]) w[OLD_COSTUME_MAP[k]] = true; });
  if (S.costume && OLD_COSTUME_MAP[S.costume]) { const c = COSTUME_BY[OLD_COSTUME_MAP[S.costume]]; equipOf()[c.type] = c.id; }
  delete S.costume;
}
function wardrobe() { S.wardrobe = S.wardrobe || {}; migrateCostumes(); return S.wardrobe; }

// ---- 상자 위치: 주변에 물건·벽·사람이 적은 「한산한」 바닥, 서로 떨어지게 ----
const BOX_POS = {};
function boxSpots(mapId) {
  if (BOX_POS[mapId]) return BOX_POS[mapId];
  const m = MAPS[mapId], boxes = COSTUME_BOXES.filter(b => b.map === mapId); if (!m || !boxes.length) return (BOX_POS[mapId] = {});
  const free = (x, y) => x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1 && !SOLID.has(m.g[y][x]) && !'D^v~'.includes(m.g[y][x]);
  // 가장 큰 연결 영역
  const seen = new Uint8Array(m.w * m.h); let best = [];
  for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
    if (seen[y * m.w + x] || !free(x, y)) continue;
    const comp = [], q = [[x, y]]; seen[y * m.w + x] = 1;
    while (q.length) { const [cx, cy] = q.pop(); comp.push([cx, cy]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (free(nx, ny) && !seen[ny * m.w + nx]) { seen[ny * m.w + nx] = 1; q.push([nx, ny]); } } }
    if (comp.length > best.length) best = comp;
  }
  const busy = new Set();
  Object.keys(NPCS).forEach(id => { const n = NPCS[id]; if (n.map === mapId && n.pos) busy.add(n.pos.join(',')); });
  if (m.signs) Object.keys(m.signs).forEach(k => busy.add(k));
  if (typeof CARDS !== 'undefined') CARDS.filter(c => c.map === mapId).forEach(c => { const p = cardSpot(c); if (p) busy.add(p.join(',')); });
  const R = m.w > 30 ? 3 : 2;
  const density = (x, y) => { let d = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const t = (m.g[y + j] || '')[x + i]; if (t === undefined || SOLID.has(t) || 'D^vS'.includes(t)) d++; if (busy.has((x + i) + ',' + (y + j))) d += 3; } return d; };
  const scored = best.filter(([x, y]) => !busy.has(x + ',' + y)).map(p => [density(p[0], p[1]) + (cardHash(mapId + p) % 100) / 1000, p]).sort((a, b) => a[0] - b[0]);
  const minD = m.w > 30 ? 9 : 4, picked = [];
  for (const [, p] of scored) { if (picked.every(q => Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) >= minD)) picked.push(p); if (picked.length >= boxes.length) break; }
  const out = {}; boxes.forEach((b, i) => { if (picked[i]) out[b.id] = picked[i]; });
  return (BOX_POS[mapId] = out);
}

// ---- 그리기: 리본 달린 의상 상자 ----
function drawCostumeBoxes(ctx, t, vx0, vy0, vx1, vy1) {
  if (!S || !MAP) return;
  const spots = boxSpots(MAP.id), w = wardrobe();
  for (const b of COSTUME_BOXES) {
    if (b.map !== MAP.id || (S.boxes && S.boxes[b.id])) continue;
    const p = spots[b.id]; if (!p) continue;
    const [x, y] = p; if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue;
    const px = x * TS + 2, py = y * TS + 4, wig = (Math.sin(t / 200 + x) > 0.92) ? 1 : 0;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(px, py + 10, 12, 2);
    ctx.fillStyle = '#2a1d2b'; ctx.fillRect(px, py + 1 - wig, 12, 10);
    ctx.fillStyle = '#e87aa0'; ctx.fillRect(px + 1, py + 4 - wig, 10, 6);
    ctx.fillStyle = '#f5a8c4'; ctx.fillRect(px + 1, py + 2 - wig, 10, 2);
    ctx.fillStyle = '#ffd86a'; ctx.fillRect(px + 5, py + 2 - wig, 2, 8); ctx.fillRect(px + 1, py + 5 - wig, 10, 1);
    ctx.fillRect(px + 3, py - wig, 2, 2); ctx.fillRect(px + 7, py - wig, 2, 2);
    ctx.fillStyle = '#fff6d0'; ctx.fillRect(px + 2, py + 2 - wig, 1, 1);
    if (((t / 120 + x * 3) | 0) % 30 < 3) { ctx.fillStyle = '#fff'; ctx.fillRect(px + 12, py - 2, 1, 1); }
  }
}

// ---- 스프라이트 미리보기 (그림 파일로 만들어 <img>에 넣는다) ----
const _sprCache = new Map();
function spriteURL(look, dir, fr, scale, fitH) {
  const key = JSON.stringify(look); let sp = _sprCache.get(key); if (!sp) { sp = (typeof heroBuilder === 'function' ? heroBuilder(look) : buildSprite)(look); if (_sprCache.size > 60) _sprCache.clear(); _sprCache.set(key, sp); }
  const f = sp[dir || 0][fr || 0], c = document.createElement('canvas');
  const s = fitH ? Math.max(1, Math.floor(fitH / f.height)) : Math.max(1, Math.round((scale || 6) / (f.hd || 1))); c.width = f.width * s; c.height = f.height * s;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(f, 0, 0, c.width, c.height);
  return c.toDataURL();
}
// 주인공 모습: 기본 외모 + 쓰고 있는 모자 (id에 'hat_…'을 주면 그 모자를 씌운 미리보기)
function costumeLook(id, design) {
  const base = Object.assign({ skin: SKIN[0] }, (S && S.look) || ORIGINS.free.look, design || (S && S.design) || {});
  if (!base.beast) Object.assign(base, { beast: 'fox', fur: base.hair || '#c8642a', tailTip: '#fff4e6' });
  ['hat', 'hatColor', 'hatBand', 'hatId', 'glasses', 'mask', 'goggles', 'collar', 'cloth2', 'type'].forEach(k => delete base[k]);
  const hid = id && COSTUME_BY[id] && COSTUME_BY[id].type === 'hat' ? id : (S && S.equip && S.equip.hat);
  const h = hid && COSTUME_BY[hid];
  if (h) { Object.assign(base, h.look); base._costume = 'hatonly'; } else base._costume = 'travel';
  return base;
}
function previewHTML(look) { return `<div class="cos-prev"><img src="${spriteURL(look, 0, 0, 8)}" alt=""></div>`; }

// ---- 상자 열기 ----
function cosPreviewHTML(c) {
  if (c.type === 'hat') return previewHTML(costumeLook(c.id));
  return `<div class="cos-prev cos-${c.type}"><span class="cos-big">${c.e}</span></div>`;
}
function costumeCheck() {
  if (!S || !MAP) return;
  const spots = boxSpots(MAP.id);
  for (const b of COSTUME_BOXES) {
    if (b.map !== MAP.id || (S.boxes && S.boxes[b.id])) continue;
    const p = spots[b.id]; if (!p || p[0] !== PLAYER.x || p[1] !== PLAYER.y) continue;
    S.boxes = S.boxes || {}; S.boxes[b.id] = true; wardrobe()[b.costume] = true; save();
    const c = COSTUME_BY[b.costume]; AudioSys.sfx('coin'); ach('dress1');
    if (COSTUMES.every(k => wardrobe()[k.id])) ach('dressAll');
    const owned = COSTUMES.filter(k => wardrobe()[k.id]).length;
    setTimeout(() => openTurn({ title: c.n, sub: `치장 상자 · ${COS_TYPE[c.type]} · ${owned}/${COSTUMES.length}`, svg: cosPreviewHTML(c),
      desc: `리본을 풀자 상자 안에서 ${COS_TYPE[c.type]}${c.type === 'hat' ? '가' : '가'} 튀어나왔다!\n\n<b>${esc(c.n)}</b>${c.silly ? '  <span class="cos-tag">이상한</span>' : ''}\n${esc(c.d)}`,
      choices: [{ t: c.type === 'hat' ? '바로 써 본다' : c.type === 'pet' ? '데리고 다닌다' : '바로 둘러 본다', kind: 'friendly', run: () => { wearCostume(c.id); return null; } }, { t: '가방에 넣어 둔다', run: () => null }] }), 300);
    return;
  }
}
// 장착 / 해제 (같은 걸 다시 누르면 벗기)
function wearCostume(id) {
  const c = COSTUME_BY[id]; if (!c) return;
  const eq = equipOf(); const off = eq[c.type] === id;
  eq[c.type] = off ? null : id;
  if (c.type === 'hat') PLAYER.spr = playerSprite();
  if (typeof petReset === 'function' && c.type === 'pet') petReset();
  if (!off && c.silly) S.sillySteps = 0;
  save(); toast(off ? `${c.n} 벗음` : `${c.e} ${c.n} 장착!`);
}
// 이상한 치장으로 오래 걸으면 업적
function costumeStep() { const eq = S.equip || {}; if (['hat', 'pet', 'aura'].some(k => eq[k] && COSTUME_BY[eq[k]] && COSTUME_BY[eq[k]].silly)) { S.sillySteps = (S.sillySteps || 0) + 1; if (S.sillySteps === 150) ach('silly'); } }

// ---- 가방 → 치장함 ----
let WD_TAB = 'hat';
function renderWardrobePanel(title, body) {
  const w = wardrobe(), eq = equipOf(), owned = COSTUMES.filter(c => w[c.id]).length;
  title.textContent = `치장함 · ${owned}/${COSTUMES.length}`;
  const list = COSTUMES.filter(c => c.type === WD_TAB);
  const tabs = Object.keys(COS_TYPE).map(k => { const n = COSTUMES.filter(c => c.type === k && w[c.id]).length, all = COSTUMES.filter(c => c.type === k).length; return `<button class="wd-tab ${WD_TAB === k ? 'on' : ''}" data-tab="${k}">${COS_TYPE[k]} <small>${n}/${all}</small></button>`; }).join('');
  const slot = k => { const c = eq[k] && COSTUME_BY[eq[k]]; return `<div class="wd-slot ${c ? 'on' : ''}"><span class="wd-slot-k">${COS_TYPE[k]}</span><span class="wd-slot-e">${c ? c.e : '—'}</span><span class="wd-slot-n">${c ? esc(c.n) : '없음'}</span></div>`; };
  body.innerHTML = `<div class="wd-top">${previewHTML(costumeLook())}<div class="wd-slots">${slot('hat')}${slot('pet')}${slot('aura')}<button class="wd-design" data-design="1">외모 다시 꾸미기</button></div></div>
    <nav class="wd-tabs">${tabs}</nav>
    <div class="wd-grid">${list.map(c => w[c.id]
      ? `<button class="wd-item ${eq[c.type] === c.id ? 'on' : ''}" data-wear="${c.id}">${c.type === 'hat' ? `<img src="${spriteURL(costumeLook(c.id), 0, 0, 3)}" alt="">` : `<span class="wd-emo">${c.e}</span>`}<span>${esc(c.n)}</span>${c.silly ? '<i>이상한</i>' : ''}${eq[c.type] === c.id ? '<b class="wd-on">장착 중</b>' : ''}</button>`
      : `<div class="wd-item lock"><span class="wd-q">?</span><span>${esc((MAPS[(COSTUME_BOXES.find(b => b.costume === c.id) || {}).map] || {}).name || '어딘가')}의 상자</span></div>`).join('')}</div>
    <p class="wd-tip">한 번 누르면 장착, 다시 누르면 해제 · 모자 · 펫 · 오라를 하나씩 함께 쓸 수 있어요</p>
    <button class="cc-back" data-back="1">← 가방으로</button>`;
  body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { WD_TAB = b.dataset.tab; openPanel('wardrobe'); });
  body.querySelectorAll('[data-wear]').forEach(b => b.onclick = () => { wearCostume(b.dataset.wear); openPanel('wardrobe'); });
  body.querySelector('[data-design]').onclick = () => { closePanel(); openDesigner(null, true); };
  body.querySelector('[data-back]').onclick = () => openPanel('bag');
}

// ---- 캐릭터 디자인 화면: 항목을 하나씩 펼쳐서 고른다 ----
const DZ_SECTIONS = [
  { id: 'body', n: '기본', parts: [['gender', '성별', 'ch'], ['beast', '종족', 'ch', null, 'custom']] },
  { id: 'fur', n: '귀와 꼬리', parts: [['fur', '털 색', 'sw'], ['tailTip', '꼬리 끝', 'sw', 'tip', 'custom']] },
  { id: 'hair', n: '머리', parts: [['hairStyle', '모양', 'th', 'style', 'custom'], ['hair', '색', 'sw']] },
  { id: 'eye', n: '눈', parts: [['eyeShape', '모양', 'th', null, 'custom'], ['eye', '색', 'sw']] },
  { id: 'mouth', n: '입', parts: [['mouthShape', '모양', 'th', null, 'custom']], only: 'custom' },
  { id: 'wear', n: '피부와 옷', parts: [['skin', '피부', 'sw'], ['cloth', '옷 색', 'sw']] }
];
let DZ_OPEN = 'body';
function openDesigner(onDone, again) {
  let d = Object.assign(defaultDesign(), S.design || {});
  let el = document.getElementById('designer');
  if (!el) { el = document.createElement('div'); el.id = 'designer'; document.body.appendChild(el); }
  panelOpen = true; clearHeld();
  const list = (key, src) => DESIGN[src || key];
  const nameOf = (key, src, v) => { const a = list(key, src); const f = a && a.find(x => Array.isArray(x) && x[0] === v); return f ? f[1] : ''; };
  const sw = (key, arr) => `<div class="dz-sw">${arr.map(c => `<button class="dz-c ${d[key] === c ? 'on' : ''}" data-k="${key}" data-v="${c}" style="--c:${c}" aria-label="${c}"></button>`).join('')}</div>`;
  const ch = (key, arr) => `<div class="dz-ch">${arr.map(([v, n]) => `<button class="dz-b ${d[key] === v ? 'on' : ''}" data-k="${key}" data-v="${v}">${n}</button>`).join('')}</div>`;
  // 모양 고르기: 실제 얼굴을 작게 그려서 보여 준다
  const zoom = { hairStyle: 3, eyeShape: 6, mouthShape: 6 };
  const th = (key, arr) => `<div class="dz-th dz-th-${key}">${arr.map(([v, n]) => { const look = costumeLook(null, Object.assign({}, d, { [key]: v })); return `<button class="dz-t ${d[key] === v ? 'on' : ''}" data-k="${key}" data-v="${v}"><span class="dz-tf"><img alt="" src="${spriteURL(look, 0, 0, zoom[key])}"></span><span class="dz-tn">${n}</span></button>`; }).join('')}</div>`;
  const partsOf = sec => sec.parts.filter(pt => !pt[4]);
  const summary = sec => partsOf(sec).map(([key, , kind, src]) => kind === 'sw' ? `<i class="dz-dot" style="background:${d[key]}"></i>` : `<span>${nameOf(key, src, d[key])}</span>`).join('');
  let dir = 0, fr = 0;
  const render = () => {
    const secHTML = DZ_SECTIONS.filter(sec => !sec.only).map(sec => {
      const open = DZ_OPEN === sec.id;
      const body = open ? `<div class="dz-sec-b">${partsOf(sec).map(([key, label, kind, src]) => `<div class="dz-part"><label>${label}</label>${kind === 'sw' ? sw(key, list(key, src)) : kind === 'th' ? th(key, list(key, src)) : ch(key, list(key, src))}</div>`).join('')}</div>` : '';
      return `<section class="dz-sec ${open ? 'open' : ''}"><button class="dz-sec-h" data-sec="${sec.id}"><b>${sec.n}</b><span class="dz-sum">${summary(sec)}</span><i class="dz-chev"></i></button>${body}</section>`;
    }).join('');
    el.innerHTML = `<div class="dz-box"><div class="dz-h"><b>${again ? '외모 다시 꾸미기' : '나의 수인 모험가 만들기'}</b><small>${again ? '입고 있는 의상은 그대로예요' : '나중에 가방 → 옷장에서 다시 바꿀 수 있어요'}</small></div>
      <div class="dz-body"><div class="dz-left"><div class="dz-stage"><img id="dz-img" alt=""><img class="dz-port" alt="" src="assets/portraits/player_${d.gender || 'm'}.webp" onerror="this.remove()"></div><div class="dz-rot"><button data-rot="-1" aria-label="왼쪽으로 돌리기">‹</button><span>돌려 보기</span><button data-rot="1" aria-label="오른쪽으로 돌리기">›</button></div></div>
      <div class="dz-right">${secHTML}</div></div>
      <div class="dz-foot"><button class="dz-rand">랜덤</button>${again ? '<button class="dz-cancel">취소</button>' : ''}<button class="dz-ok">${again ? '이대로 저장' : '이 모습으로 시작'}</button></div></div>`;
    el.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { DZ_OPEN = DZ_OPEN === b.dataset.sec ? '' : b.dataset.sec; AudioSys.sfx('select'); render(); const o = el.querySelector('.dz-sec.open'); if (o) o.scrollIntoView({ block: 'nearest' }); });
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k, v = b.dataset.v;
      // 성별을 바꾸면 기본 머리 모양도 일러스트에 맞춰 준다
      if (k === 'gender' && v !== d.gender) { if (v === 'f' && d.hairStyle === 'short') d.hairStyle = 'long'; if (v === 'm' && d.hairStyle === 'long') d.hairStyle = 'short'; }
      const sc = el.querySelector('.dz-right').scrollTop;
      d[k] = v; AudioSys.sfx('select'); render(); el.querySelector('.dz-right').scrollTop = sc;
    });
    el.querySelectorAll('[data-rot]').forEach(b => b.onclick = () => { dir = (dir + (+b.dataset.rot) + 4) % 4; paint(); });
    el.querySelector('.dz-rand').onclick = () => { d = randomDesign(); AudioSys.sfx('select'); render(); };
    const cc = el.querySelector('.dz-cancel'); if (cc) cc.onclick = () => close(false);
    el.querySelector('.dz-ok').onclick = () => close(true);
    paint();
  };
  const ORDER = [0, 1, 3, 2]; // 앞 → 왼 → 뒤 → 오
  const paint = () => { const img = el.querySelector('#dz-img'); if (img) { const st = el.querySelector('.dz-stage'); img.src = spriteURL(costumeLook(null, d), ORDER[dir], fr, 10, Math.max(80, (st ? st.clientHeight : 230) - 24)); } };
  const anim = setInterval(() => { fr = (fr + 1) % 3; paint(); }, 260);
  const close = ok => {
    clearInterval(anim); el.classList.remove('open'); panelOpen = false;
    if (ok) { S.design = d; PLAYER.spr = playerSprite(); save(); AudioSys.sfx('level'); toast('새 모습을 저장했다'); }
    if (onDone) setTimeout(onDone, 250);
  };
  render(); el.classList.add('open');
}
