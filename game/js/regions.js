/* =========================================================================
 * 벨레스타 연대기 — 길목 지역 (regions.js)
 *  마을의 북 · 서 · 남 문을 나서면 바로 안쪽(왕성 · 던전)으로 들어가지 않고,
 *  분위기가 다른 길목 지역을 한 번 지나간다. 지역마다 퍼즐이 있다.
 *   · 북쪽 「왕성 외곽 · 왕실 정원」 (gateN) → 왕성 알현실
 *       퍼즐: 석상 네 개를 「평균이 작은 순서」로 만지면 비밀 정원 문이 열린다
 *   · 서쪽 「바람 우는 대나무숲」 (bambooW) → 추정의 지하수로
 *       퍼즐: 죽순 발판 3×3 — 밟으면 그 칸과 위아래 · 양옆이 뒤집힌다. 전부 빛나게
 *   · 남쪽 「달그림자 안개숲」 (mistS) → 검정의 폐성채
 *       퍼즐: 꺼진 등불 세 개 — 등불지기의 물음에 답하면 켜지고, 셋 다 켜면 안개가 걷힌다
 *   · 세 지역 모두 상자 밀기 퍼즐(되돌리기 발판 포함)도 하나씩
 *  표지판 결계(need)는 마을 문이 아니라 길목 지역의 안쪽 출구로 옮겼다.
 *  ※ 새 인물은 없다 (인물 그림은 제공된 일러스트만 쓴다)
 * ========================================================================= */
'use strict';
(function () {
  const RG = {};
  // ---- 공통: 길 깎기 · 직사각형 ----
  function carve(g, x, y, ch) { if (g[y] && g[y][x] !== undefined) g[y][x] = ch; }
  function rect(g, x0, y0, w, h, ch) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) carve(g, x, y, ch); }
  function sprinkle(g, r, from, to, p) { for (let y = 1; y < g.length - 1; y++) for (let x = 1; x < g[0].length - 1; x++) if (g[y][x] === from && r() < p) g[y][x] = to; }
  function mk(id, name, theme, region, w, h, g, extra) {
    return Object.assign({ id, name, theme, region, w, h, g, signs: {}, chests: {}, slots: {}, npcSlots: [], dark: false, seed: id.length * 977 + w * 13, labels: [] }, extra);
  }

  // =====================================================================
  // 서쪽: 바람 우는 대나무숲
  // =====================================================================
  function buildBamboo() {
    const W = 40, H = 24, r = rng(4417), g = G(W, H, 'T'), yc = x => 12 + Math.round(4 * Math.sin(2 * Math.PI * x / (W - 1)));
    for (let x = 0; x < W; x++) for (let d = -1; d <= 1; d++) carve(g, x, yc(x) + d, 's');
    // 개울 + 다리
    const sx = 19; for (let y = 1; y < H - 1; y++) { if (g[y][sx] === 's') { carve(g, sx, y, 'l'); } else { carve(g, sx, y, '~'); if (r() < .5) carve(g, sx + 1, y, g[y][sx + 1] === 's' ? 's' : '~'); } }
    // 죽순 발판 공터 (북동)
    rect(g, 25, 2, 11, 8, '.'); for (let y = 9; y <= yc(30) - 2; y++) { carve(g, 29, y, '.'); carve(g, 30, y, '.'); }
    // 상자 퍼즐 공터 (남서)
    rect(g, 4, 15, 11, 7, '.'); for (let y = yc(9) + 2; y <= 15; y++) { carve(g, 8, y, '.'); carve(g, 9, y, '.'); }
    // 작은 쉼터 (남동) + 석판
    rect(g, 30, 16, 6, 4, '.'); for (let y = yc(32) + 2; y <= 16; y++) carve(g, 32, y, '.');
    sprinkle(g, r, '.', ',', .06);
    // 돌 등롱 · 바위 · 석판
    [[36, 10], [36, 14], [3, 9], [3, 15], [23, 8], [14, 17]].forEach(([x, y]) => { if (g[y][x] === 'T') g[y][x] = 'L'; });
    g[17][34] = 'S'; g[14][37] = 'x';
    const m = mk('bambooW', '바람 우는 대나무숲', 'forest', 'bamboo', W, H, g, { music: 'temple', fit: 17,
      edgeWarps: [{ side: 'E', y0: 11, y1: 13, to: 'town' }, { side: 'W', y0: 11, y1: 13, to: 'dunW', need: DUNGEON_INFO.dunW.need }],
      arrive: { town: [W - 2, 12, 1], dunW: [1, 12, 2] } });
    m.signs['34,17'] = 'rg_bamboo';
    m.labels = [{ x: 4, y: 9, text: `◀ ${DUNGEON_INFO.dunW.n}` }, { x: W - 4, y: 9, text: '마을 ▶' }];
    // 죽순 발판 3×3 (공터 가운데) · 되돌리기 발판 · 보상 상자 자리
    m.sprout = { x0: 29, y0: 4, reset: [26, 8], chest: [30, 2], start: sproutStart() };
    m.chests['30,2'] = 'rg_bamboo_chest';
    return m;
  }
  // 모두 켜진 판에서 몇 칸을 「밟은」 상태 → 같은 칸을 다시 밟으면 풀린다 (항상 풀 수 있음)
  function sproutStart() { const s = Array(9).fill(1); [[0, 1], [1, 1], [2, 2], [0, 2]].forEach(([i, j]) => toggle(s, i, j)); return s; }
  function toggle(s, i, j) { [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const x = i + a, y = j + b; if (x >= 0 && y >= 0 && x < 3 && y < 3) s[y * 3 + x] ^= 1; }); }

  // =====================================================================
  // 남쪽: 달그림자 안개숲
  // =====================================================================
  function buildMist() {
    const W = 36, H = 28, r = rng(9133), g = G(W, H, '.'), xc = y => 18 + Math.round(5 * Math.sin(2 * Math.PI * y / (H - 1)));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x === 0 || y === 0 || x === W - 1 || y === H - 1 || r() < .2) g[y][x] = 'T';
    for (let y = 0; y < H; y++) for (let d = -1; d <= 1; d++) carve(g, xc(y) + d, y, 's');
    // 등불 공터 셋 + 안개 사당 (보상 자리)
    const glades = [[4, 4], [27, 9], [5, 18]], shrine = [27, 20];
    glades.concat([shrine]).forEach(([x, y]) => { rect(g, x - 2, y - 2, 5, 5, '.'); const tx = xc(y); const a = Math.min(x, tx), b = Math.max(x, tx); for (let i = a; i <= b; i++) { carve(g, i, y, '.'); carve(g, i, y + 1, '.'); } });
    // 상자 퍼즐 공터
    rect(g, 3, 9, 10, 7, '.'); for (let x = 12; x <= xc(12); x++) { carve(g, x, 12, '.'); carve(g, x, 13, '.'); }
    // 연못 · 버섯 · 바위
    [[30, 3], [31, 3], [30, 4], [31, 4], [32, 4], [12, 23], [13, 23], [12, 24]].forEach(([x, y]) => { if (g[y][x] !== 's') g[y][x] = '~'; });
    sprinkle(g, r, '.', 'm', .03); sprinkle(g, r, '.', ',', .05); sprinkle(g, r, '.', 'x', .015);
    glades.forEach(([x, y]) => { g[y][x] = 'K'; });
    // 등불 둘레는 비워 둔다
    glades.forEach(([x, y]) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && 'mx,'.includes(g[y + j][x + i])) g[y + j][x + i] = '.'; });
    g[2][xc(2) + 2] = 'S';
    const m = mk('mistS', '달그림자 안개숲', 'forest', 'mist', W, H, g, { music: 'haunt', fit: 17,
      edgeWarps: [{ side: 'N', x0: xc(0) - 1, x1: xc(0) + 1, to: 'town' }, { side: 'S', x0: xc(H - 1) - 1, x1: xc(H - 1) + 1, to: 'dunS', need: DUNGEON_INFO.dunS.need }],
      arrive: { town: [xc(1), 1, 0], dunS: [xc(H - 2), H - 2, 3] } });
    m.signs[(xc(2) + 2) + ',2'] = 'rg_mist';
    m.lanterns = glades.map(([x, y], i) => ({ x, y, i }));
    m.shrine = shrine; m.chests[shrine[0] + ',' + shrine[1]] = 'rg_mist_chest';
    m.labels = [{ x: xc(H - 1), y: H - 3, text: `▼ ${DUNGEON_INFO.dunS.n}` }, { x: xc(0) + 3, y: 2, text: '▲ 마을' }];
    return m;
  }

  // =====================================================================
  // 북쪽: 왕성 외곽 · 왕실 정원
  // =====================================================================
  function buildCastleOut() {
    const W = 34, H = 26, r = rng(2741), g = G(W, H, '.'), cx = 17;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x === 0 || x === W - 1 || y === H - 1) g[y][x] = 'T';
    rect(g, 0, 0, W, 6, '#');                         // 성벽
    rect(g, cx - 1, 0, 3, 6, '=');                    // 성문
    rect(g, 0, 7, W, 2, '~'); rect(g, cx - 1, 7, 3, 2, 'l'); // 해자 + 다리
    rect(g, cx - 1, 9, 3, H - 9, '=');                // 큰길
    rect(g, 6, 13, W - 12, 1, '='); rect(g, 6, 13, 1, 6, '='); rect(g, W - 7, 13, 1, 6, '='); // 정원 산책길
    rect(g, cx - 4, 12, 9, 3, '=');                   // 가운데 광장
    // 화단 · 산울타리
    for (let x = 2; x < W - 2; x++) { if (Math.abs(x - cx) > 2 && g[10][x] === '.') g[10][x] = x % 3 ? 'b' : ','; }
    [[9, 16], [10, 16], [11, 16], [22, 16], [23, 16], [24, 16]].forEach(([x, y]) => g[y][x] = ',');
    // 석상 네 개 (정원 산책길 둘레)
    const statues = [[9, 12], [13, 15], [21, 15], [25, 12]];
    statues.forEach(([x, y]) => g[y][x] = 'a');
    // 가로등
    [[cx - 2, 11], [cx + 2, 11], [cx - 2, 18], [cx + 2, 18], [cx - 2, 23], [cx + 2, 23]].forEach(([x, y]) => g[y][x] = 'L');
    // 비밀 정원 (동쪽 · 울타리 + 문)
    for (let x = 26; x <= 32; x++) { g[19][x] = 'f'; } for (let y = 19; y <= 24; y++) g[y][26] = 'f';
    g[19][29] = 'g'; rect(g, 27, 20, 6, 5, '.'); g[22][30] = ',';
    // 상자 퍼즐 잔디밭 (서쪽)
    rect(g, 2, 18, 11, 6, '.');
    g[11][cx + 4] = 'S'; g[20][cx - 3] = 'n'; g[20][cx + 3] = 'n';
    sprinkle(g, r, '.', ',', .03);
    // 왕성 바닥은 대리석: 성문 · 다리 뒤 큰길 · 산책길 · 광장
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === '=') g[y][x] = 'M';
    const m = mk('gateN', '왕성 외곽 · 왕실 정원', 'town', 'castle', W, H, g, { music: 'court', fit: 17,
      edgeWarps: [{ side: 'S', x0: cx - 1, x1: cx + 1, to: 'town' }, { side: 'N', x0: cx - 1, x1: cx + 1, to: 'castle' }],
      arrive: { town: [cx, H - 2, 3], castle: [cx, 1, 0] } });
    m.signs[(cx + 4) + ',11'] = 'rg_castle';
    m.statues = statues.map(([x, y], i) => Object.assign({ x, y }, STATUE_DATA[i]));
    m.gardenGate = [29, 19]; m.gardenChest = [30, 21]; m.chests['30,21'] = 'rg_castle_chest';
    m.labels = [{ x: cx, y: 6, text: '▲ 알현실' }, { x: cx + 4, y: H - 2, text: '▼ 마을' }, { x: 29, y: 18, text: '비밀 정원' }];
    return m;
  }
  // 평균: 궁수 5 · 기사 6 · 마법사 7 · 성직자 8 (중앙값 순서와 다르게 — 함정)
  const STATUE_DATA = [
    { n: '기사 석상', data: [4, 6, 8] },
    { n: '마법사 석상', data: [2, 9, 10] },
    { n: '궁수 석상', data: [5, 5, 5, 5] },
    { n: '성직자 석상', data: [1, 3, 20] }
  ];
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const STATUE_ORDER = STATUE_DATA.map((d, i) => [mean(d.data), i]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

  // =====================================================================
  // 어려운 상자 퍼즐 (해답이 있는지 컴퓨터로 확인한 판) — 상자는 미는 방향으로만, 되돌리기 발판 있음
  //   # 벽 · $ 상자 · . 목표 발판 · @ 들어오는 곳
  // =====================================================================
  const HARD = [
    { id: 'hard_bamboo', map: 'bambooW', n: '대나무 사당 · 네 개의 공물', wall: 'T', x0: 3, y0: 1, door: [3, 7], reset: [7, 9], chest: [5, 9], rows: [
      '########',
      '#  ..# #',
      '# #.$  #',
      '#   #$ #',
      '#  @   #',
      '# # $$ #',
      '# .    #',
      '########'] },
    { id: 'hard_mist', map: 'mistS', n: '등불지기의 창고', wall: 'T', x0: 26, y0: 0, door: [1, 7], reset: [26, 9], chest: [28, 9], rows: [
      '#########',
      '#.      #',
      '##      #',
      '#   ##$ #',
      '#   #  .#',
      '##$$#   #',
      '#@  ##. #',
      '#########'] }
  ];
  function placeHard(m) {
    m.hard = []; m.noCrate = m.noCrate || new Set();
    HARD.filter(h => h.map === m.id).forEach(h => {
      const goals = [], crates = [];
      h.rows.forEach((row, ly) => [...row].forEach((ch, lx) => {
        const x = h.x0 + lx, y = h.y0 + ly; if (!m.g[y] || m.g[y][x] === undefined) return;
        if (ch === '#') m.g[y][x] = h.wall; else { m.g[y][x] = '.'; if (ch === '$') { m.g[y][x] = 'X'; crates.push([x, y]); } if (ch === '.') goals.push([x, y]); }
      }));
      const [dx, dy] = [h.x0 + h.door[0], h.y0 + h.door[1]];
      m.g[dy][dx] = '.'; m.noCrate.add(dx + ',' + dy);
      // 문 밖에서 가까운 길까지 이어 주기
      let cx = dx, cy = dy + 1; for (let k = 0; k < 14 && m.g[cy] && SOLID.has(m.g[cy][cx]); k++) { m.g[cy][cx] = '.'; cy++; }
      [h.reset, h.chest].forEach(([x, y]) => { if (m.g[y] && SOLID.has(m.g[y][x])) m.g[y][x] = '.'; });
      m.chests[h.chest[0] + ',' + h.chest[1]] = h.id + '_chest';
      m.hard.push({ id: h.id, n: h.n, x0: h.x0, y0: h.y0, w: h.rows[0].length, h: h.rows.length, goals, crates, reset: h.reset, chest: h.chest, door: [dx, dy] });
    });
  }
  Object.assign(CHESTS, {
    hard_bamboo_chest: { gold: 160, item: 'potion', focus: 2, note: '네 공물이 모두 제자리에 놓이자 사당 문이 열렸다. 「서두르지 않은 자에게.」' },
    hard_mist_chest: { gold: 160, item: 'potion', focus: 2, note: '등불지기의 창고 상자. 「밀기 전에 세 번 생각한 자에게.」' }
  });
  const hardState = id => { const st = RS(); st.hard = st.hard || {}; return st.hard; };
  function hardSolvedCheck() {
    const m = MAP; if (!m || !m.hard) return;
    const hs = hardState();
    m.hard.forEach(h => {
      if (hs[h.id]) return;
      if (h.goals.every(([x, y]) => m.g[y][x] === 'X')) {
        hs[h.id] = 1; setTile(h.chest[0], h.chest[1], 'C'); AudioSys.sfx('secret'); if (typeof shake === 'function') shake(5);
        toast(`🏆 ${h.n} 해결! 입구 옆에 상자가 나타났다.`); save();
      }
    });
  }
  function hardReset(h) {
    const m = MAP, hs = hardState(); if (hs[h.id]) { toast('이미 풀린 퍼즐이에요.'); return; }
    if (PLAYER.x >= h.x0 && PLAYER.y >= h.y0 && PLAYER.x < h.x0 + h.w && PLAYER.y < h.y0 + h.h) return;
    for (let y = h.y0; y < h.y0 + h.h; y++) for (let x = h.x0; x < h.x0 + h.w; x++) if (m.g[y][x] === 'X') { const k = m.id + ':' + x + ',' + y; setTile(x, y, '.'); if (S.under) delete S.under[k]; }
    h.crates.forEach(([x, y]) => setTile(x, y, 'X'));
    AudioSys.sfx('secret'); toast(`🔄 ${h.n} · 상자가 처음 자리로 돌아갔어요.`); save();
  }
  if (typeof puzzleAfterPush === 'function') { const _pap = puzzleAfterPush; window.puzzleAfterPush = puzzleAfterPush = function () { const r = _pap.apply(this, arguments); try { hardSolvedCheck(); } catch (e) {} return r; }; }

  // =====================================================================
  // 지도 잇기
  // =====================================================================
  function buildRegions() {
    MAPS.bambooW = buildBamboo(); MAPS.mistS = buildMist(); MAPS.gateN = buildCastleOut();
    placeHard(MAPS.bambooW); placeHard(MAPS.mistS);
    // 길목 지역은 직접 길을 이어 두었으니 「막힌 빈터 뚫기」를 하지 않는다 (퍼즐 방 벽이 뚫리지 않게)
    MAPS.bambooW._reach = MAPS.mistS._reach = MAPS.gateN._reach = true;
    const T = MAPS.town, cx = T.cx, cy = T.cy, H = T.h;
    T.edgeWarps = (T.edgeWarps || []).map(e => e.to === 'castle' ? Object.assign({}, e, { to: 'gateN' }) : e.to === 'dunW' ? { side: e.side, y0: e.y0, y1: e.y1, to: 'bambooW' } : e.to === 'dunS' ? { side: e.side, x0: e.x0, x1: e.x1, to: 'mistS' } : e);
    T.arrive = Object.assign(T.arrive || {}, { gateN: [cx, 1, 0], bambooW: [1, cy, 2], mistS: [cx, H - 2, 3] });
    T.labels = (T.labels || []).map(l => l.text === '▲ 왕성' ? Object.assign({}, l, { text: '▲ 왕실 정원 · 왕성' }) : l.text === `◀ ${DUNGEON_INFO.dunW.n}` ? Object.assign({}, l, { text: '◀ 대나무숲 · 지하수로' }) : l.text === `▼ ${DUNGEON_INFO.dunS.n}` ? Object.assign({}, l, { text: '▼ 안개숲 · 폐성채' }) : l);
    const C = MAPS.castle; if (C) { C.marble = true; const u0 = C.under || {}; C.under = new Proxy(u0, { get: (o, k) => (k in o ? o[k] : 'M') }); for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (C.g[y][x] === '_') C.g[y][x] = 'M'; }
    if (C) { C.edgeWarps = (C.edgeWarps || []).map(e => e.to === 'town' ? Object.assign({}, e, { to: 'gateN' }) : e); C.arrive = Object.assign(C.arrive || {}, { gateN: (C.arrive && C.arrive.town || [13, 18, 3]).slice() }); }
    const DW = MAPS.dunW; if (DW) { DW.edgeWarps = (DW.edgeWarps || []).map(e => e.to === 'town' ? Object.assign({}, e, { to: 'bambooW' }) : e); DW.arrive = Object.assign(DW.arrive || {}, { bambooW: (DW.arrive && DW.arrive.town || [32, 11, 1]).slice() }); }
    const DS = MAPS.dunS; if (DS) { DS.edgeWarps = (DS.edgeWarps || []).map(e => e.to === 'town' ? Object.assign({}, e, { to: 'mistS' }) : e); DS.arrive = Object.assign(DS.arrive || {}, { mistS: (DS.arrive && DS.arrive.town || [15, 1, 0]).slice() }); }
    // 밀기 퍼즐도 하나씩
    if (typeof PUZ_PLAN !== 'undefined') [['gateN', 'appear'], ['bambooW', 'cage'], ['mistS', 'cage']].forEach(p => { if (!PUZ_PLAN.some(q => q[0] === p[0])) PUZ_PLAN.push(p); });
  }
  // 대리석 바닥인 방: 상자를 밀고 난 자리도 대리석
  const _bf = baseFloor;
  window.baseFloor = baseFloor = function () { return MAP && MAP.marble ? 'M' : _bf(); };
  const _bem = buildExtraMaps;
  window.buildExtraMaps = buildExtraMaps = function () { _bem(); buildRegions(); };

  Object.assign(CHESTS, {
    rg_bamboo_chest: { gold: 70, item: 'potion', note: '죽순 발판이 모두 빛나자 대나무 사이에서 상자가 솟았다.' },
    rg_mist_chest: { gold: 80, item: 'potion', note: '안개가 걷힌 사당 앞. 등불지기가 남긴 상자다.' },
    rg_castle_chest: { gold: 90, item: 'potion', note: '정원사 몰래 숨겨 둔 왕실 비상금. 「평균을 아는 자에게」라고 적혀 있다.' }
  });
  Object.assign(LESSONS, {
    rg_bamboo: { t: '대나무 석판 · 표본을 뽑는 네 가지 길', ch: 7, x: '단순임의추출: 모든 개체가 뽑힐 확률이 같게 무작위로 뽑는다\n층화추출: 모집단을 성질이 비슷한 층으로 나누고, 층마다 뽑는다\n   💡 「층마다 골고루」 → 층 사이 차이가 클 때 유리\n군집추출: 모집단을 여러 묶음(군집)으로 나누고, 묶음을 통째로 뽑는다\n   💡 「묶음째로」 → 조사 비용을 아낄 때\n계통추출: 처음 하나를 무작위로 고른 뒤 일정한 간격(k번째마다)으로 뽑는다' },
    rg_mist: { t: '안개 석판 · 표본오차와 편향', ch: 7, x: '표본오차: 무작위로 뽑았기 때문에 생기는 우연한 차이\n   💡 표본 크기 n을 키우면 줄어든다\n편향: 뽑는 방법이나 묻는 방법이 한쪽으로 기울어 생기는 차이\n   💡 n을 아무리 키워도 줄지 않는다 → 방법을 고쳐야 한다\n예: 밤에만 설문하면 낮에 일하는 사람이 빠진다 → 편향' },
    rg_castle: { t: '정원 석판 · 대표값 셋', ch: 1, x: '평균: 모두 더해 개수로 나눈 값\n중앙값: 크기 순으로 늘어놓았을 때 한가운데 값\n최빈값: 가장 자주 나오는 값\n💡 아주 큰 값(이상치)이 하나 끼면 평균은 크게 끌려가지만, 중앙값은 거의 그대로다\n예: 1, 3, 20 → 평균 8, 중앙값 3' }
  });

  // =====================================================================
  // 상태
  // =====================================================================
  const RS = () => { S.rg = S.rg || {}; return S.rg; };
  function sproutState(m) { const st = RS(); if (!st.sprout) st.sprout = m.sprout.start.slice(); return st.sprout; }

  // ---- 밟을 때 (죽순 발판) ----
  function regionOnArrive() {
    const m = MAP; if (!m) return;
    (m.hard || []).forEach(h => { if (PLAYER.x === h.reset[0] && PLAYER.y === h.reset[1]) hardReset(h); });
    (m.hard || []).forEach(h => { const k = 'tipH_' + h.id; if (!RS()[k] && Math.abs(PLAYER.x - h.door[0]) + Math.abs(PLAYER.y - h.door[1]) <= 1) { RS()[k] = 1; toast(`🧩 ${h.n} · 모든 상자를 빛나는 발판에 올려라. 상자는 당길 수 없다. 꼬이면 입구 앞 파란 발판!`); } });
    if (m.sprout) {
      const st = RS(); if (st.sproutDone) return;
      const { x0, y0, reset } = m.sprout;
      if (PLAYER.x === reset[0] && PLAYER.y === reset[1]) { st.sprout = m.sprout.start.slice(); AudioSys.sfx('secret'); toast('🔄 죽순 발판이 처음 모양으로 돌아갔어요.'); save(); return; }
      const i = PLAYER.x - x0, j = PLAYER.y - y0;
      if (i >= 0 && j >= 0 && i < 3 && j < 3) {
        const s = sproutState(m); toggle(s, i, j); AudioSys.sfx('blip');
        if (!st.sproutTip) { st.sproutTip = 1; toast('🎋 죽순 발판을 밟으면 그 칸과 위아래 · 양옆이 뒤집혀요. 아홉 칸을 모두 빛나게!'); }
        if (s.every(v => v)) {
          st.sproutDone = 1; const [cx, cy] = m.sprout.chest; setTile(cx, cy, 'C');
          AudioSys.sfx('secret'); if (typeof shake === 'function') shake(4); toast('✨ 대나무가 바람에 흔들리며 상자가 솟아올랐다!');
        }
        save();
      }
    }
  }
  if (typeof puzzleOnArrive === 'function') { const _poa = puzzleOnArrive; window.puzzleOnArrive = puzzleOnArrive = function () { _poa(); try { regionOnArrive(); } catch (e) {} }; }

  // ---- 마주 보고 E (등불 · 석상 · 정원 문) ----
  function regionInteract() {
    const m = MAP; if (!m || !m.region) return false;
    const [fx, fy] = frontTile();
    if (m.lanterns) { const L = m.lanterns.find(l => l.x === fx && l.y === fy); if (L) { openTurn(lanternTurn(m, L)); return true; } }
    if (m.statues) { const k = m.statues.findIndex(s => s.x === fx && s.y === fy); if (k >= 0) { openTurn(statueTurn(m, k)); return true; } }
    if (m.gardenGate && fx === m.gardenGate[0] && fy === m.gardenGate[1] && m.g[fy][fx] === 'g') { openTurn(gardenGateTurn()); return true; }
    return false;
  }
  if (typeof puzzleInteract === 'function') { const _pi = puzzleInteract; window.puzzleInteract = puzzleInteract = function () { try { if (regionInteract()) return true; } catch (e) { console.warn(e); } return _pi(); }; }

  const lanternSVG = () => (typeof window.pixHTML === 'function' ? window.pixHTML('lantern', '등불') : undefined);
  const LANTERN_NAMES = ['서쪽 등불', '동쪽 등불', '남서 등불'];
  function lanternTurn(m, L) {
    const st = RS(); st.lit = st.lit || [0, 0, 0];
    if (st.lit[L.i]) return { title: LANTERN_NAMES[L.i], obj: 'crystal', svg: lanternSVG(), desc: '푸른 불꽃이 조용히 타고 있다. 주변 안개가 조금 옅어졌다.', choices: [{ t: '좋아', kind: 'friendly', run: () => null }] };
    return { title: LANTERN_NAMES[L.i], obj: 'crystal', svg: lanternSVG(), sub: `켜진 등불 ${st.lit.filter(Boolean).length}/3`,
      desc: '이끼 낀 돌 등불. 심지는 젖어 있고, 받침돌에 글씨가 떠오른다.\n\n「등불지기의 물음에 답하는 자에게만 불씨를 내어 주리라.」\n<span class="ex">💡 등불 세 개를 모두 켜면 안개가 걷히고 숲 깊은 곳의 사당이 드러난다.</span>',
      choices: [{ t: '물음에 답한다', tag: '📝 문제', run: () => quizTurn({ ch: 0, title: LANTERN_NAMES[L.i], obj: 'crystal', svg: lanternSVG(), head: '<b>등불지기의 물음</b>\n', after: ok => {
        if (!ok) return { title: LANTERN_NAMES[L.i], obj: 'crystal', svg: lanternSVG(), desc: '불씨가 「치익—」 하고 꺼졌다. 다시 도전할 수 있다.', choices: [{ t: '다시 도전한다', tag: '📝 문제', run: () => lanternTurn(m, L) }, { t: '나중에 온다', kind: 'ignore', run: () => null }] };
        st.lit[L.i] = 1; AudioSys.sfx('secret'); save();
        const n = st.lit.filter(Boolean).length;
        if (n === 3 && !st.mistDone) { st.mistDone = 1; setTile(m.shrine[0], m.shrine[1], 'C'); if (typeof shake === 'function') shake(4); syncMist(); save();
          return { title: '안개가 걷힌다', obj: 'crystal', svg: lanternSVG(), desc: '세 등불이 한꺼번에 푸르게 타오르자, 숲을 덮던 안개가 바람에 쓸려 간다.\n\n남동쪽 사당 앞에 상자가 모습을 드러냈다!', choices: [{ t: '사당으로 가 본다', kind: 'friendly', run: () => null }] }; }
        syncMist();
        return { title: LANTERN_NAMES[L.i], obj: 'crystal', svg: lanternSVG(), desc: `푸른 불꽃이 켜졌다! (켜진 등불 ${n}/3)\n안개가 한 겹 옅어졌다.`, choices: [{ t: '다음 등불을 찾는다', kind: 'friendly', run: () => null }] };
      } }) }, { t: '그냥 지나간다', kind: 'ignore', run: () => null }] };
  }
  function statueTurn(m, k) {
    const st = RS(), s = m.statues[k];
    if (st.statueDone) return { title: s.n, obj: 'statue', desc: `받침돌의 숫자: <b>${s.data.join(', ')}</b>\n석상이 만족스러운 표정을 짓고 있는 것 같다.`, choices: [{ t: '좋아', kind: 'friendly', run: () => null }] };
    st.seq = st.seq || [];
    return { title: s.n, obj: 'statue', sub: `만진 석상 ${st.seq.length}/4`,
      desc: `석상 받침돌에 숫자가 새겨져 있다.\n\n<b>${s.data.join(', ')}</b>\n\n<span class="ex">💡 정원 문 비문: 「평균이 작은 석상부터 차례로 손을 잡아라.」</span>`,
      choices: [{ t: '석상의 손을 잡는다', kind: 'normal', run: () => {
        if (st.seq.includes(k)) return { title: s.n, obj: 'statue', desc: '이 석상은 이미 손을 잡았다.', choices: [] };
        st.seq.push(k); AudioSys.sfx('blip');
        const ok = st.seq.every((v, i) => v === STATUE_ORDER[i]);
        if (!ok) { st.seq = []; AudioSys.sfx('fail'); save(); return { title: s.n, obj: 'statue', desc: '석상들의 눈빛이 한꺼번에 꺼졌다. 순서가 틀린 모양이다.\n<span class="ex">💡 처음부터 다시. 중앙값이 아니라 「평균」 순서다. 모두 더해서 개수로 나눠 보자.</span>', choices: [] }; }
        if (st.seq.length === 4) { st.statueDone = 1; const [gx, gy] = m.gardenGate; setTile(gx, gy, '.'); const [cx, cy] = m.gardenChest; setTile(cx, cy, 'C'); AudioSys.sfx('secret'); if (typeof shake === 'function') shake(4); save();
          return { title: '비밀 정원', obj: 'statue', desc: '네 석상의 눈이 차례로 빛나더니, 동쪽 정원의 울타리 문이 「끼이익」 열렸다!\n\n평균 순서: 궁수 5 → 기사 6 → 마법사 7 → 성직자 8', choices: [{ t: '정원으로 가 본다', kind: 'friendly', run: () => null }] }; }
        save();
        return { title: s.n, obj: 'statue', desc: `석상의 눈이 은은하게 빛난다. (${st.seq.length}/4)`, choices: [] };
      } }, { t: '그냥 본다', kind: 'ignore', run: () => null }] };
  }
  function gardenGateTurn() {
    return { title: '비밀 정원 문', obj: 'gate', desc: '덩굴 감긴 철문이 굳게 닫혀 있다. 문에 비문이 새겨져 있다.\n\n「평균이 작은 석상부터 차례로 손을 잡아라. 그리하면 문이 열리리라.」\n<span class="ex">💡 정원의 석상 네 개를 살펴보자.</span>', choices: [{ t: '알겠다', kind: 'friendly', run: () => null }] };
  }

  // =====================================================================
  // 그리기
  // =====================================================================
  // 대나무: 'T' 칸을 바닥으로 그린 뒤 그 위에 대나무 줄기를 세운다 / 안개숲: 푸른 안개 빛 / 왕성: 성벽 정면
  const _rml = renderMapLayer;
  window.renderMapLayer = renderMapLayer = function (map) {
    if (!map || !map.region) return _rml(map);
    if (map.region === 'bamboo') {
      const g2 = map.g.map(row => row.map(c => c === 'T' ? '.' : c));
      const cv = _rml(Object.assign({}, map, { g: g2 })), ctx = cv.getContext('2d');
      for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) if (map.g[y][x] === 'T') drawBamboo(ctx, x * TS, y * TS, rng(x * 131 + y * 977));
      ctx.fillStyle = 'rgba(120,200,140,.08)'; ctx.fillRect(0, 0, cv.width, cv.height);
      return cv;
    }
    const cv = _rml(map), ctx = cv.getContext('2d');
    if (map.region === 'mist') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#9fb0d0'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(190,205,230,.12)'; ctx.fillRect(0, 0, cv.width, cv.height); }
    if (map.region === 'castle') drawCastleFace(ctx, map);
    return cv;
  };
  function drawBamboo(ctx, px, py, r) {
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(px + 1, py + 12, 14, 4);
    const n = 2 + (r() * 2 | 0);
    for (let k = 0; k < n; k++) {
      const x = px + 2 + Math.floor(r() * 11), top = py - 10 + Math.floor(r() * 8), w = 2 + (r() < .4 ? 1 : 0);
      const g1 = r() < .5 ? '#5aa84a' : '#6fbf5a', g2 = '#3a7a34';
      ctx.fillStyle = '#20381c'; ctx.fillRect(x - 1, top, w + 2, py + 15 - top);
      ctx.fillStyle = g1; ctx.fillRect(x, top, w, py + 15 - top);
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x, top, 1, py + 15 - top);
      for (let yy = top + 4 + (r() * 3 | 0); yy < py + 14; yy += 5) { ctx.fillStyle = g2; ctx.fillRect(x - 1, yy, w + 2, 1); }
      // 잎
      if (r() < .8) { const ly = top + 2 + (r() * 6 | 0), dir = r() < .5 ? -1 : 1; ctx.fillStyle = '#4a9a3e'; for (let i = 0; i < 5; i++) ctx.fillRect(x + (dir > 0 ? w + i : -1 - i), ly + (i >> 1), 1, 2); }
    }
  }
  function drawCastleFace(ctx, map) {
    const W = map.w * TS, gx = 16 * TS, gw = 3 * TS;
    // 성벽 몸통 (밝은 석회암 줄눈)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, gx, 6 * TS); ctx.rect(gx + gw, 0, W - gx - gw, 6 * TS); ctx.clip();
    ctx.fillStyle = '#b8b0c8'; ctx.fillRect(0, 0, W, 6 * TS);
    for (let y = 0; y < 6 * TS; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < W; x += 16) { ctx.fillStyle = '#a49cb6'; ctx.fillRect(x, y, 15, 7); ctx.fillStyle = '#cfc8dc'; ctx.fillRect(x, y, 15, 1); }
    ctx.fillStyle = '#6a6280'; ctx.fillRect(0, 6 * TS - 4, W, 4);
    // 흉벽(톱니)
    for (let x = 0; x < W; x += 12) { ctx.fillStyle = '#8a82a0'; ctx.fillRect(x, 0, 8, 6); ctx.fillStyle = '#d8d2e4'; ctx.fillRect(x, 0, 8, 1); }
    ctx.restore();
    // 탑 둘
    [[gx - 3 * TS, 0], [gx + gw, 0]].forEach(([tx]) => {
      ctx.fillStyle = '#2a2436'; ctx.fillRect(tx - 1, 0, 3 * TS + 2, 6 * TS);
      ctx.fillStyle = '#c8c0d8'; ctx.fillRect(tx, 0, 3 * TS, 6 * TS);
      for (let y = 4; y < 6 * TS; y += 8) { ctx.fillStyle = '#b0a8c4'; ctx.fillRect(tx, y, 3 * TS, 1); }
      ctx.fillStyle = '#1e1a2a'; ctx.fillRect(tx + 20, 22, 8, 14); ctx.fillStyle = '#ffd86a'; ctx.fillRect(tx + 22, 26, 4, 8);
      // 깃발
      ctx.fillStyle = '#8a1a2a'; ctx.fillRect(tx + 6, 42, 12, 30); ctx.fillStyle = '#e1b13d'; ctx.fillRect(tx + 10, 50, 4, 4); ctx.fillRect(tx + 6, 42, 12, 2);
      ctx.fillStyle = '#8a1a2a'; ctx.fillRect(tx + 30, 42, 12, 30); ctx.fillStyle = '#e1b13d'; ctx.fillRect(tx + 34, 50, 4, 4); ctx.fillRect(tx + 30, 42, 12, 2);
    });
    // 성문 아치 (길은 그대로 보이게 둘레만)
    ctx.fillStyle = '#2a2436'; ctx.fillRect(gx - 3, 8, 3, 6 * TS - 8); ctx.fillRect(gx + gw, 8, 3, 6 * TS - 8);
    ctx.fillStyle = '#1a1622'; ctx.fillRect(gx, 8, gw, 14);
    for (let i = 0; i < gw; i += 6) { ctx.fillStyle = '#4a4458'; ctx.fillRect(gx + i + 2, 8, 2, 12); } // 올라간 내림창살
    ctx.fillStyle = '#e1b13d'; ctx.fillRect(gx - 4, 4, gw + 8, 4);
  }

  // 바닥 위 (상자 퍼즐 그림과 같은 층): 죽순 발판 · 되돌리기 발판 · 등불 · 석상 빛
  const _dp = drawPuzzles;
  window.drawPuzzles = drawPuzzles = function (ctx, t) {
    _dp(ctx, t);
    const m = MAP; if (!m || !m.region) return;
    const st = (S && S.rg) || {};
    if (m.sprout) {
      const s = st.sprout || m.sprout.start, done = st.sproutDone;
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const x = (m.sprout.x0 + i) * TS, y = (m.sprout.y0 + j) * TS, on = done || s[j * 3 + i];
        ctx.fillStyle = '#2a3a28'; ctx.fillRect(x + 1, y + 2, 14, 13);
        ctx.fillStyle = on ? '#7fe08a' : '#4a5a46'; ctx.fillRect(x + 2, y + 3, 12, 11);
        // 죽순 (도트)
        ctx.fillStyle = on ? '#e8ffd8' : '#6a7a62'; ctx.fillRect(x + 7, y + 5, 2, 7); ctx.fillRect(x + 6, y + 8, 4, 4);
        if (on) { const g = ctx.createRadialGradient(x + 8, y + 9, 0, x + 8, y + 9, 12); g.addColorStop(0, `rgba(160,255,170,${.35 + .15 * Math.sin(t / 300 + i + j)})`); g.addColorStop(1, 'rgba(160,255,170,0)'); ctx.fillStyle = g; ctx.fillRect(x - 4, y - 3, 24, 24); }
      }
      if (!done) { const [rx, ry] = m.sprout.reset; drawResetPad(ctx, rx * TS, ry * TS, t); }
      if (!done) { const [cx, cy] = m.sprout.chest; ctx.strokeStyle = `rgba(255,216,77,${.35 + .25 * Math.sin(t / 300)})`; ctx.setLineDash([2, 2]); ctx.strokeRect(cx * TS + 2.5, cy * TS + 4.5, 11, 9); ctx.setLineDash([]); }
    }
    (m.hard || []).forEach(h => {
      const done = st.hard && st.hard[h.id];
      h.goals.forEach(([x, y]) => { const on = m.g[y][x] === 'X'; const px = x * TS, py = y * TS;
        ctx.fillStyle = '#3a2a4a'; ctx.fillRect(px + 2, py + 3, 12, 11); ctx.fillStyle = on || done ? '#ffd84a' : '#8a6ab8'; ctx.fillRect(px + 3, py + 4, 10, 9);
        ctx.fillStyle = on || done ? '#fff6c0' : '#c8b0f0'; ctx.fillRect(px + 7, py + 5, 2, 7); ctx.fillRect(px + 4, py + 8, 8, 1);
        if (!on && !done) { const g = ctx.createRadialGradient(px + 8, py + 9, 0, px + 8, py + 9, 11); g.addColorStop(0, `rgba(200,160,255,${.25 + .15 * Math.sin(t / 300 + x)})`); g.addColorStop(1, 'rgba(200,160,255,0)'); ctx.fillStyle = g; ctx.fillRect(px - 3, py - 2, 22, 22); } });
      if (!done) { drawResetPad(ctx, h.reset[0] * TS, h.reset[1] * TS, t); const [cx, cy] = h.chest; ctx.strokeStyle = `rgba(255,216,77,${.35 + .25 * Math.sin(t / 300)})`; ctx.setLineDash([2, 2]); ctx.strokeRect(cx * TS + 2.5, cy * TS + 4.5, 11, 9); ctx.setLineDash([]); }
    });
    if (m.lanterns) m.lanterns.forEach(L => drawLantern(ctx, L.x * TS, L.y * TS, st.lit && st.lit[L.i], t));
    if (m.statues && !st.statueDone) (st.seq || []).forEach(k => { const s = m.statues[k]; const g = ctx.createRadialGradient(s.x * TS + 8, s.y * TS + 6, 0, s.x * TS + 8, s.y * TS + 6, 12); g.addColorStop(0, 'rgba(255,230,140,.55)'); g.addColorStop(1, 'rgba(255,230,140,0)'); ctx.fillStyle = g; ctx.fillRect(s.x * TS - 6, s.y * TS - 8, 28, 28); });
    if (m.shrine && !st.mistDone) { const [cx, cy] = m.shrine; ctx.strokeStyle = `rgba(160,200,255,${.3 + .2 * Math.sin(t / 340)})`; ctx.setLineDash([2, 2]); ctx.strokeRect(cx * TS + 2.5, cy * TS + 4.5, 11, 9); ctx.setLineDash([]); }
  };
  function drawResetPad(ctx, x, y, t) {
    const k = .6 + .4 * Math.sin(t / 420);
    ctx.fillStyle = '#2a3a5a'; ctx.fillRect(x + 2, y + 3, 12, 11); ctx.fillStyle = '#3a6aa8'; ctx.fillRect(x + 3, y + 4, 10, 9);
    ctx.fillStyle = `rgba(200,236,255,${k})`;
    [[5, 6], [6, 5], [7, 5], [8, 5], [9, 6], [10, 7], [10, 8], [9, 9], [8, 10], [7, 10], [6, 10], [5, 9], [4, 6], [4, 7], [5, 7]].forEach(([a, b]) => ctx.fillRect(x + a, y + b, 1, 1));
    ctx.fillRect(x + 3, y + 5, 3, 1); ctx.fillRect(x + 5, y + 4, 1, 3);
  }
  function drawLantern(ctx, x, y, lit, t) {
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + 3, y + 13, 10, 3);
    ctx.fillStyle = '#2a2a32'; ctx.fillRect(x + 4, y + 11, 8, 4); ctx.fillRect(x + 6, y + 5, 4, 7); ctx.fillRect(x + 3, y - 2, 10, 4); ctx.fillRect(x + 5, y - 5, 6, 3);
    ctx.fillStyle = '#8a8a96'; ctx.fillRect(x + 5, y + 12, 6, 2); ctx.fillRect(x + 4, y - 1, 8, 2); ctx.fillRect(x + 6, y - 4, 4, 1);
    ctx.fillStyle = lit ? '#bfe8ff' : '#3a3a46'; ctx.fillRect(x + 7, y + 6, 2, 4);
    ctx.fillStyle = '#5a8a4a'; ctx.fillRect(x + 4, y + 13, 3, 1); ctx.fillRect(x + 10, y - 1, 2, 1); // 이끼
    if (lit) { const g = ctx.createRadialGradient(x + 8, y + 8, 0, x + 8, y + 8, 22); g.addColorStop(0, `rgba(140,200,255,${.45 + .1 * Math.sin(t / 200)})`); g.addColorStop(1, 'rgba(140,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 16, y - 16, 48, 48); }
    else { ctx.fillStyle = `rgba(255,255,255,${.35 + .3 * Math.sin(t / 260)})`; ctx.fillRect(x + 12, y - 6, 1, 1); ctx.fillRect(x + 13, y - 7, 1, 1); }
  }

  // ---- 안개 (화면 위 흐르는 안개 층) ----
  const fog = document.createElement('div'); fog.id = 'mistfog';
  fog.innerHTML = '<i></i><i></i><i></i>';
  const fst = document.createElement('style');
  fst.textContent = `
  #mistfog { position: fixed; inset: 0; pointer-events: none; z-index: 4; opacity: 0; transition: opacity 1.2s ease; overflow: hidden; }
  #mistfog.on { opacity: var(--fog, .85); }
  #mistfog i { position: absolute; inset: -30%; background:
      radial-gradient(40% 22% at 20% 30%, rgba(215,225,240,.55), transparent 70%),
      radial-gradient(35% 20% at 70% 60%, rgba(200,215,235,.5), transparent 70%),
      radial-gradient(30% 18% at 45% 85%, rgba(225,232,245,.45), transparent 70%);
    animation: mistDrift 38s linear infinite; }
  #mistfog i:nth-child(2) { animation-duration: 55s; animation-direction: reverse; opacity: .8; transform: scale(1.3); }
  #mistfog i:nth-child(3) { animation-duration: 72s; opacity: .6; background:
      radial-gradient(45% 25% at 60% 20%, rgba(210,220,240,.5), transparent 70%),
      radial-gradient(40% 22% at 15% 75%, rgba(215,225,242,.45), transparent 70%); }
  @keyframes mistDrift { from { transform: translateX(-8%) } 50% { transform: translateX(8%) translateY(3%) } to { transform: translateX(-8%) } }
  @media (prefers-reduced-motion: reduce) { #mistfog i { animation: none; } }`;
  document.head.appendChild(fst);
  function syncMist() {
    if (!fog.isConnected) document.body.appendChild(fog);
    const on = !!(MAP && MAP.region === 'mist'), st = (S && S.rg) || {};
    const lit = (st.lit || []).filter(Boolean).length;
    fog.classList.toggle('on', on && !st.mistDone);
    fog.style.setProperty('--fog', String([.85, .62, .4, 0][lit] ?? 0));
  }
  window.syncMist = syncMist;
  const _lm = loadMap;
  window.loadMap = loadMap = function (id) { const r = _lm.apply(this, arguments); try { syncMist(); regionEnterTip(); } catch (e) {} return r; };
  function regionEnterTip() {
    const m = MAP; if (!m || !m.region) return; const st = RS(), k = 'tip_' + m.id; if (st[k]) return; st[k] = 1;
    const msg = { bamboo: '🎋 바람 우는 대나무숲 · 북동쪽 공터에 죽순 발판 퍼즐이 있어요.', mist: '🏮 달그림자 안개숲 · 꺼진 등불 세 개를 켜면 안개가 걷혀요.', castle: '🏰 왕실 정원 · 석상 네 개에 얽힌 비밀 정원이 있어요.' }[m.region];
    if (msg) setTimeout(() => toast(msg), 900);
  }
})();

/* =========================================================================
 * 메인 퀘스트 제2막 「벨레스타 순례」 — 주요 장소를 빠짐없이 걸어 보게 한다
 *  · 메인 퀘스트에서 인장 셋을 모은 뒤(봉인문 단계) 시작. 이미 지난 세이브도 이어서 시작
 *  · 단계마다 「가 봐야 할 곳」 목록이 있고, 그 지도에 들어가면 순례 도장이 찍힌다
 *  · 마지막 단계(숲 · 동굴)가 자연스럽게 봉인문으로 이어진다
 * ========================================================================= */
(function () {
  const PIL = [
    { s: '왕실 정원을 지나 알현실의 국왕을 뵙는다', maps: ['gateN', 'castle'], msg: ['sigma', '폐하께서 순례 기록부를 내리셨습니다. 도장 칸이 열 개 남짓입니다. 성내 곳곳을 직접 걸어 보시라는 뜻이겠지요.'] },
    { s: '학문의 길: 대도서관 · 추정의 탑 · 스토카 신전', maps: ['lib1', 'tower1', 'temple'], msg: ['monte', '순례 중이라며? 책으로 읽은 곳과 직접 걸어 본 곳은 표본 크기가 다르다네. 허허.'] },
    { s: '장인의 길: 대장간 · 연금술 공방 · 여관 「신뢰구간 95%」', maps: ['smithy', 'alch1', 'inn1'], msg: ['marta', '순례 도장 받으러 왔구나! 여관 도장은 스튜 한 그릇 먹어야 찍어 준다. 농담이야.'] },
    { s: '서쪽 바람 우는 대나무숲을 걷는다', maps: ['bambooW'], msg: ['silva', '대나무숲에 왔구나. 바람이 불 때 귀를 기울여 봐. 숲이 발소리를 세고 있어.'] },
    { s: '남쪽 달그림자 안개숲을 걷는다', maps: ['mistS'], msg: ['hans', '안개숲에 들어갔다고? 등불을 찾아. 길을 잃으면 등불 쪽이 북쪽이야.'] },
    { s: '속삭이는 숲을 지나 이상치 동굴로', maps: ['forest', 'cave'], msg: ['bruno', '순례 마지막 칸이 동굴이라고? …봉인문 앞까지 가면 연락해라. 혼자 열지 말고.'] }
  ];
  QUESTS.main2 = { t: '제2막 · 벨레스타 순례', type: '메인', giver: '국왕 스토카스 3세', steps: PIL.map(p => p.s).concat(['순례를 마치고 봉인문으로 향한다']) };
  const visits = () => { S.visit = S.visit || {}; return S.visit; };
  const total = () => PIL.reduce((n, p) => n + p.maps.length, 0);
  const stamped = () => PIL.reduce((n, p) => n + p.maps.filter(m => visits()[m]).length, 0);
  function startIfReady() {
    if (!S || S.quests.main2) return;
    const m = S.quests.main; if (!m || !(m.done || m.step >= 2)) return;
    const f = setQ('main2', 0); if (f) toast('🗺 메인 퀘스트 제2막 「벨레스타 순례」가 시작됐다!');
    try { window.MSGR && MSGR.push('stokas', '그대가 인장 셋을 모았다고 들었다. 봉인문을 열기 전에, 이 나라를 한 바퀴 걸어 보아라. 숫자가 아니라 발로 재는 것도 측정이니라. (메인 퀘스트 제2막)', 'meet'); } catch (e) {}
    advance();
  }
  function advance() {
    const q = S.quests.main2; if (!q || q.done) return;
    let moved = false;
    while (q.step < PIL.length && PIL[q.step].maps.every(m => visits()[m])) {
      const done = PIL[q.step]; q.step < PIL.length - 1 ? setQ('main2', q.step + 1) : (q.step = PIL.length);
      moved = true;
      if (done.msg) setTimeout(() => { try { window.MSGR && MSGR.push(done.msg[0], done.msg[1], 'chat'); } catch (e) {} }, 2500);
    }
    if (q.step >= PIL.length && !q.done) {
      const fx = applyFx({ gold: 120, focus: 2, item: 'potion' });
      doneQ('main2'); toast('🏅 벨레스타 순례 완주! ' + fx.join(' '));
      setTimeout(() => { try { window.MSGR && MSGR.push('stokas', '순례를 마쳤구나. 이제 그대의 발이 이 나라의 표본이다. 봉인문 앞에서 기다리겠다.', 'chat'); } catch (e) {} }, 3000);
    }
    if (moved) save();
  }
  function onVisit() {
    if (!S || !MAP) return;
    const v = visits(), first = !v[MAP.id]; v[MAP.id] = 1;
    startIfReady();
    const q = S.quests.main2;
    if (first && q && !q.done && PIL.some(p => p.maps.includes(MAP.id))) toast(`📜 순례 도장 · ${MAP.name || MAP.id} (${stamped()}/${total()})`);
    advance();
  }
  const _lm = loadMap; window.loadMap = loadMap = function () { const r = _lm.apply(this, arguments); setTimeout(() => { try { onVisit(); } catch (e) {} }, 400); return r; };
  setInterval(() => { try { if (S && MAP) startIfReady(); } catch (e) {} }, 5000);

  // 길 안내: 지금 단계에서 아직 안 간 곳 중 가장 가까운 곳
  const _qg = questGoal;
  window.questGoal = questGoal = function (qid) {
    if (qid !== 'main2') return _qg.apply(this, arguments);
    const q = S.quests.main2; if (!q || q.done || q.step >= PIL.length) return null;
    const left = PIL[q.step].maps.filter(m => !visits()[m] && MAPS[m]); if (!left.length) return null;
    let best = left[0], bl = 1e9; left.forEach(id => { const r = mapRoute(MAP.id, id); if (r && r.length < bl) { bl = r.length; best = id; } });
    const m = MAPS[best], p = (m.start || Object.values(m.arrive || {})[0] || [m.cx || (m.w >> 1), m.cy || (m.h >> 1)]);
    return { map: best, x: p[0], y: p[1], label: `${m.name || best} (순례 ${stamped()}/${total()})`, hint: `메인 퀘스트 제2막 · 「${PIL[q.step].s}」 — ${m.name || best}에 들어가면 순례 도장이 찍힌다.` };
  };
  // 자동 안내: 메인이 봉인문 단계인 동안엔 순례를 먼저
  const _cg = currentGoal;
  window.currentGoal = currentGoal = function () {
    const tr = S && S.guide || 'auto';
    if (tr === 'auto' && S.quests.main2 && !S.quests.main2.done && S.quests.main && (S.quests.main.step === 2 || S.quests.main.done)) { const g = questGoal('main2'); if (g) return g; }
    if (tr === 'main2') { const g = questGoal('main2'); if (g) return g; }
    return _cg.apply(this, arguments);
  };
})();

/* =========================================================================
 * 밤에는 바깥 사람 절반쯤이 집에 들어간다
 *  · 밤(20시~6시)에 마을(town)에 사는 인물 중 약 절반은 마을에서 사라지고,
 *    가장 가까운 민가 안에 나타난다 (그 집에 들어가면 만날 수 있다)
 *  · 지금 퀘스트 안내가 가리키는 인물 · 경비 · 게시판 서기 등은 밤에도 밖에 있다
 * ========================================================================= */
(function () {
  const KEEP = new Set(['owen', 'bruno', 'pigeon', 'troll', 'nobody']);
  const isNight = () => { if (!S) return false; const h = gameClock().hh; return h >= 20 || h < 6; };
  const hash = s => { let h = 9; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h; };
  const goalNpc = () => { try { const g = currentGoal(); return g && g.npc; } catch (e) { return null; } };
  function goesHome(id) {
    const n = NPCS[id]; if (!n || n.map !== 'town' || n.guard || n.monster || (n.look && n.look.kind)) return false;
    if (KEEP.has(id) || id === goalNpc() || /^(bia|skew|pinyang|g_)/.test(id)) return false;
    // 밖에 사는 사람 중 정확히 절반 (이름 해시 순)
    if (!goesHome._half) { const el = Object.keys(NPCS).filter(k => { const q = NPCS[k]; return q && q.map === 'town' && !q.guard && !q.monster && !(q.look && q.look.kind) && !KEEP.has(k) && !/^(bia|skew|pinyang|g_)/.test(k); }).sort((a, b) => hash(a) - hash(b)); goesHome._half = new Set(el.slice(0, Math.ceil(el.length / 2))); }
    return goesHome._half.has(id);
  }
  const homeCache = {};
  function homeOf(id) {
    if (homeCache[id] !== undefined) return homeCache[id];
    let p = null; try { p = npcHome(id); } catch (e) {}
    const homes = Object.keys(MAPS).filter(k => /^home_/.test(k) && MAPS[k].homeDoor && !MAPS[k].school);
    if (!homes.length) return (homeCache[id] = null);
    const [x, y] = p || [MAPS.town.cx, MAPS.town.cy];
    homes.sort((a, b) => { const A = MAPS[a].homeDoor, B = MAPS[b].homeDoor; return (Math.abs(A[0] - x) + Math.abs(A[1] - y)) - (Math.abs(B[0] - x) + Math.abs(B[1] - y)); });
    return (homeCache[id] = homes[0]);
  }
  function freeIn(m) {
    const ok = (x, y) => m.g[y] && m.g[y][x] && !SOLID.has(m.g[y][x]) && !'D^v'.includes(m.g[y][x]) && !ACTORS.some(a => a.x === x && a.y === y) && !(PLAYER.x === x && PLAYER.y === y);
    const cs = []; for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) if (ok(x, y)) cs.push([x, y]);
    cs.sort((a, b) => hash(a + '') - hash(b + '')); return cs[0] || null;
  }
  function applyNight() {
    if (!S || !MAP || typeof ACTORS === 'undefined') return;
    const night = isNight();
    if (MAP.id === 'town') {
      if (night) { for (let i = ACTORS.length - 1; i >= 0; i--) { const a = ACTORS[i]; if (!a.temp && goesHome(a.id) && !a._seen) ACTORS.splice(i, 1); } }
      MAP._nightState = night;
    } else if (/^home_/.test(MAP.id)) {
      if (night) for (const id in NPCS) {
        if (!goesHome(id) || homeOf(id) !== MAP.id || ACTORS.some(a => a.id === id)) continue;
        if (!SPR[id]) { try { SPR[id] = buildSprite(NPCS[id].look); } catch (e) { continue; } }
        const p = freeIn(MAP); if (!p) break;
        ACTORS.push({ id, x: p[0], y: p[1], px: p[0] * TS, py: p[1] * TS, dir: 0, moving: 0, fr: 0, wander: 1, home: p, t: Math.random() * 3000, spr: SPR[id], big: false, nightHome: true });
      } else for (let i = ACTORS.length - 1; i >= 0; i--) if (ACTORS[i].nightHome) ACTORS.splice(i, 1);
      MAP._nightState = night;
    }
  }
  const _sa = spawnActors;
  window.spawnActors = spawnActors = function () { const r = _sa.apply(this, arguments); try { applyNight(); } catch (e) {} return r; };
  // 마을에 있는 동안 밤이 되면: 화면 밖에 있는 사람부터 집으로 (눈앞에서 갑자기 사라지지 않게)
  setInterval(() => {
    try {
      if (!S || !MAP || MAP.id !== 'town' || dlgOpen || cutOpen) return;
      const night = isNight();
      if (night) {
        const vw = canvas.width / (dpr || 1) / (cam.zoom || 3) / TS, vh = canvas.height / (dpr || 1) / (cam.zoom || 3) / TS;
        for (let i = ACTORS.length - 1; i >= 0; i--) { const a = ACTORS[i]; if (a.temp || !goesHome(a.id)) continue; if (Math.abs(a.x - PLAYER.x) > vw / 2 + 2 || Math.abs(a.y - PLAYER.y) > vh / 2 + 2) ACTORS.splice(i, 1); }
      } else if (MAP._nightState) { MAP._nightState = false; for (const id in NPCS) { if (!goesHome(id) || ACTORS.some(a => a.id === id)) continue; let p = null; try { p = npcHome(id); } catch (e) {} if (!p) continue; if (!SPR[id]) continue; if (Math.abs(p[0] - PLAYER.x) < 12 && Math.abs(p[1] - PLAYER.y) < 9) continue; ACTORS.push({ id, x: p[0], y: p[1], px: p[0] * TS, py: p[1] * TS, dir: 0, moving: 0, fr: 0, wander: NPCS[id].wander || 0, home: p, t: Math.random() * 3000, spr: SPR[id], big: !!NPCS[id].big }); } }
      if (night) MAP._nightState = true;
    } catch (e) {}
  }, 4000);
  window.nightHomeOf = id => (goesHome(id) && isNight()) ? homeOf(id) : null;
})();
