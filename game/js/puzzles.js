/* =========================================================================
 * 벨레스타 연대기 — 밀기 퍼즐 · 골드 상자 (puzzles.js)
 *  · 퍼즐: 나무 상자(X)를 빛나는 발판까지 밀면 → 쇠창살(¦) 우리가 열리거나, 보물 상자가 나타난다
 *          꽉 막혔으면 발판 위에서 E → 상자를 처음 자리로 되돌리기
 *  · 골드 상자: 마을 · 숲 · 동굴 · 던전 · 건물 안 곳곳의 넓은 자리에 자동 배치
 *  · 미는 연출: 상자가 칸 사이를 미끄러지듯 움직인다 (PUSH_ANIM)
 * ========================================================================= */
'use strict';
const PUZZLES = [];           // { id, map, kind: 'cage'|'appear', crate, plate, chest, bars: [[x,y]...] }
const PUZ_PLAN = [['town', 'appear'], ['town', 'cage'], ['forest', 'cage'], ['cave', 'cage'], ['dun1', 'cage'], ['dunW', 'cage'], ['dunS', 'appear'], ['dunE', 'cage'], ['castle', 'appear']];
const GOLD_PLAN = { town: 7, forest: 5, cave: 3, dun1: 2, dun2: 1, dunW: 2, dunS: 2, dunE: 2, castle: 1, lib1: 1, libB: 1, guild: 1, temple: 1, smithy: 1, alch1: 1, inn1: 1, tower1: 1, court1: 1, onsen: 1 };
const GOLD_NOTES = ['반짝이는 금화가 소복하다.', '상자 바닥에 「비상금. 손대지 마시오.」라는 쪽지가 붙어 있다.', '누군가 표본 조사비를 숨겨 둔 모양이다.', '금화 몇 닢과 마른 꽃 한 송이.', '「기대값보다 많으면 행운」이라고 적혀 있다.'];
let PUSH_ANIM = null;

function pzRng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function pzHash(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

function pzFree(m, x, y) {
  const c = m.g[y] && m.g[y][x]; if (c === undefined) return false;
  if (!(m.theme === 'town' || m.theme === 'forest' ? '.,' : '_.,rM').includes(c)) return false;
  if (m.chests && m.chests[x + ',' + y]) return false;
  if (m.slots) for (const k in m.slots) { const s = m.slots[k]; if (s[0] === x && s[1] === y) return false; }
  return true;
}
// w×h 영역과 그 둘레 한 칸이 모두 비어 있는 자리 찾기 (길을 막지 않게)
function pzFindRect(m, w, h, rnd, taken, pad = 1) {
  const cands = [];
  for (let y = 2; y < m.h - h - 2; y++) for (let x = 2; x < m.w - w - 2; x++) {
    let ok = true;
    for (let j = -pad; j < h + pad && ok; j++) for (let i = -pad; i < w + pad && ok; i++) { if (!pzFree(m, x + i, y + j) || taken.has((x + i) + ',' + (y + j))) ok = false; }
    if (ok) cands.push([x, y]);
  }
  if (!cands.length) return null;
  return cands[Math.floor(rnd() * cands.length)];
}
function buildPuzzles() {
  if (typeof CHESTS === 'undefined') return;
  const taken = {};
  const tk = id => (taken[id] = taken[id] || new Set());
  // ---- 퍼즐 ----
  PUZ_PLAN.forEach(([mid, kind], n) => {
    const m = MAPS[mid]; if (!m) return;
    const rnd = pzRng(pzHash(mid + n)), T = tk(mid);
    const at = pzFindRect(m, 5, 4, rnd, T, 1) || pzFindRect(m, 5, 4, rnd, T, 0); if (!at) return;
    const [x0, y0] = at, id = `pz_${mid}_${n}`;
    const P = { id, map: mid, kind, home: [x0 + 1, y0 + 3], reset: [x0, y0], plate: [x0 + 3, y0 + 3], chest: [x0 + 3, y0 + 1], bars: kind === 'cage' ? [[x0 + 2, y0 + 1], [x0 + 4, y0 + 1], [x0 + 3, y0], [x0 + 3, y0 + 2]] : [] };
    m.g[P.home[1]][P.home[0]] = 'X';
    if (kind === 'cage') { P.bars.forEach(([x, y]) => m.g[y][x] = '¦'); m.g[P.chest[1]][P.chest[0]] = 'C'; }
    m.chests = m.chests || {};
    m.chests[P.chest[0] + ',' + P.chest[1]] = id;
    CHESTS[id] = { gold: 60 + (pzHash(id) % 5) * 10, item: 'potion', note: '퍼즐을 푼 사람에게만 열리는 상자.' };
    for (let j = -1; j <= 4; j++) for (let i = -1; i <= 5; i++) T.add((x0 + i) + ',' + (y0 + j));
    (m.puzzles = m.puzzles || []).push(P); PUZZLES.push(P);
  });
  // ---- 골드 상자 ----
  Object.keys(GOLD_PLAN).forEach(mid => {
    const m = MAPS[mid]; if (!m) return;
    const rnd = pzRng(pzHash('gold' + mid)), T = tk(mid);
    m.chests = m.chests || {};
    for (let k = 0; k < GOLD_PLAN[mid]; k++) {
      const at = pzFindRect(m, 1, 1, rnd, T); if (!at) break;
      const [x, y] = at, id = `gold_${mid}_${k}`;
      m.g[y][x] = 'C'; m.chests[x + ',' + y] = id;
      CHESTS[id] = { gold: 12 + Math.floor(rnd() * 7) * 5, note: GOLD_NOTES[Math.floor(rnd() * GOLD_NOTES.length)] };
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) T.add((x + i) + ',' + (y + j));
    }
  });
}
// 상태 (S.pz[id] = { cur: [x,y], solved })
function pzState(P) { S.pz = S.pz || {}; return (S.pz[P.id] = S.pz[P.id] || { cur: P.home.slice(), solved: false }); }

// tryPush 가 상자를 옮긴 직후 불린다
function puzzleAfterPush(fx, fy, tx, ty, ch) {
  (MAP.puzzles || []).forEach(P => {
    const st = pzState(P);
    if (st.cur[0] === fx && st.cur[1] === fy) st.cur = [tx, ty];
    if (!st.solved && (MAP.g[P.plate[1]][P.plate[0]] === 'X' || MAP.g[P.plate[1]][P.plate[0]] === 'H')) {
      st.solved = true;
      setTimeout(() => {
        if (P.kind === 'cage') P.bars.forEach(([x, y]) => setTile(x, y, baseFloor()));
        else setTile(P.chest[0], P.chest[1], 'C');
        AudioSys.sfx('secret'); if (typeof shake === 'function') shake(4);
        toast(P.kind === 'cage' ? '⚙ 철컥! 쇠창살이 바닥으로 내려갔다.' : '✨ 발판이 빛나며 보물 상자가 나타났다!');
        if (typeof ach === 'function' && typeof ACHS !== 'undefined') { const n = PUZZLES.filter(q => S.pz && S.pz[q.id] && S.pz[q.id].solved).length; if (n === 1) ach('puzzle1'); if (n === PUZZLES.length) ach('puzzleAll'); }
        save();
      }, 220);
    }
  });
}
if (typeof ACHS !== 'undefined') { ACHS.puzzle1 = ['밀어서 잠금 해제', '밀기 퍼즐을 처음 풀었다']; ACHS.puzzleAll = ['소코반의 왕', '모든 밀기 퍼즐을 풀었다']; }

// 되돌리기 발판(파란 화살표 원): 밟으면 상자가 처음 자리로 돌아간다
function puzzleResetCrate(P, quiet) {
  const st = pzState(P); if (st.solved) { if (!quiet) toast('이미 풀린 장치예요.'); return false; }
  const [cx, cy] = st.cur, [hx, hy] = P.home;
  if (cx === hx && cy === hy && MAP.g[hy][hx] === 'X') { if (!quiet) toast('상자는 이미 처음 자리에 있어요.'); return false; }
  if (ACTORS.some(a => a.x === hx && a.y === hy) || (PLAYER.x === hx && PLAYER.y === hy) || (MAP.g[hy][hx] !== baseFloor() && MAP.g[hy][hx] !== 'X')) { toast('처음 자리가 막혀 있어서 되돌릴 수 없어요.'); return false; }
  if (MAP.g[cy] && MAP.g[cy][cx] === 'X') { S.under = S.under || {}; const k = MAP.id + ':' + cx + ',' + cy; setTile(cx, cy, S.under[k] || floorGuess(cx, cy)); delete S.under[k]; }
  setTile(hx, hy, 'X'); st.cur = [hx, hy]; AudioSys.sfx('secret'); if (typeof floatText === 'function') floatText('휘익—', '#bfe4ff');
  toast('🔄 상자가 처음 자리로 돌아갔어요.'); save(); return true;
}
function puzzleOnArrive() {
  const P = (MAP && MAP.puzzles || []).find(q => q.reset && q.reset[0] === PLAYER.x && q.reset[1] === PLAYER.y);
  if (P) puzzleResetCrate(P, false);
}
// 발판 위에서 E: 설명 · 되돌리기
function puzzleInteract() {
  const P = (MAP.puzzles || []).find(q => q.plate[0] === PLAYER.x && q.plate[1] === PLAYER.y); if (!P) return false;
  const st = pzState(P);
  if (st.solved) { openTurn({ title: '빛나는 발판', obj: 'sign', desc: '발판이 조용히 빛나고 있다. 이미 풀린 장치다.', choices: [{ t: '좋아', kind: 'friendly', run: () => null }] }); return true; }
  openTurn({ title: '빛나는 발판', obj: 'sign', desc: `바닥에 동그란 발판이 있다. 무언가 무거운 것을 올려 두면 ${P.kind === 'cage' ? '근처 쇠창살이 열릴 것 같다' : '어딘가에서 무언가가 나타날 것 같다'}.\n<span class="ex">💡 근처의 나무 상자를 이 발판 위로 밀어 보자. 상자는 미는 방향으로만 움직인다. 꼬였으면 근처의 <b>파란 화살표 발판</b>을 밟으면 상자가 처음 자리로 돌아간다.</span>`,
    choices: [{ t: '상자를 처음 자리로 되돌린다', kind: 'normal', run: () => {
      const [cx, cy] = st.cur, [hx, hy] = P.home;
      if (cx === hx && cy === hy) return { title: '빛나는 발판', obj: 'sign', desc: '상자는 이미 처음 자리에 있다.', choices: [] };
      if (MAP.g[hy][hx] !== baseFloor() && MAP.g[hy][hx] !== 'X') return { title: '빛나는 발판', obj: 'sign', desc: '처음 자리가 막혀 있어서 되돌릴 수 없다.', choices: [] };
      if (MAP.g[cy] && MAP.g[cy][cx] === 'X') setTile(cx, cy, baseFloor());
      setTile(hx, hy, 'X'); st.cur = [hx, hy]; AudioSys.sfx('door'); save();
      return { title: '빛나는 발판', obj: 'sign', desc: '휘익— 상자가 처음 자리로 돌아갔다.', choices: [] };
    } }] });
  return true;
}

// 발판 · 우리 표시 (바닥 위)
function drawPuzzles(ctx, t) {
  (MAP && MAP.puzzles || []).forEach(P => {
    if (P.reset && !(S && S.pz && S.pz[P.id] && S.pz[P.id].solved)) {
      const x = P.reset[0] * 16, y = P.reset[1] * 16, k = .6 + .4 * Math.sin(t / 420);
      ctx.fillStyle = '#2a3a5a'; ctx.fillRect(x + 2, y + 3, 12, 11); ctx.fillStyle = '#3a6aa8'; ctx.fillRect(x + 3, y + 4, 10, 9);
      ctx.fillStyle = `rgba(200,236,255,${k})`; // 둥근 화살표 (도트)
      [[5, 6], [6, 5], [7, 5], [8, 5], [9, 6], [10, 7], [10, 8], [9, 9], [8, 10], [7, 10], [6, 10], [5, 9], [4, 6], [4, 7], [5, 7]].forEach(([a, b]) => ctx.fillRect(x + a, y + b, 1, 1));
      ctx.fillRect(x + 3, y + 5, 3, 1); ctx.fillRect(x + 5, y + 4, 1, 3);
      const g = ctx.createRadialGradient(x + 8, y + 9, 0, x + 8, y + 9, 11); g.addColorStop(0, `rgba(120,190,255,${.3 * k})`); g.addColorStop(1, 'rgba(120,190,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 3, y - 2, 22, 22);
    }
    const st = S && S.pz && S.pz[P.id], on = st && st.solved;
    const [px, py] = P.plate, x = px * 16, y = py * 16;
    const occ = MAP.g[py][px] === 'X' || MAP.g[py][px] === 'H';
    if (occ) { if (on) { const g = ctx.createRadialGradient(x + 8, y + 12, 0, x + 8, y + 12, 14); g.addColorStop(0, 'rgba(255,216,77,.45)'); g.addColorStop(1, 'rgba(255,216,77,0)'); ctx.fillStyle = g; ctx.fillRect(x - 6, y - 2, 28, 28); } return; }
    const k = on ? 1 : .55 + .45 * Math.sin(t / 380);
    ctx.fillStyle = '#4a3a5a'; ctx.fillRect(x + 2, y + 3, 12, 11);
    ctx.fillStyle = on ? '#ffd84d' : `rgba(155,116,230,${.5 + .5 * k})`; ctx.fillRect(x + 3, y + 4, 10, 9);
    ctx.fillStyle = on ? '#fff6c0' : `rgba(220,200,255,${k})`; ctx.fillRect(x + 6, y + 7, 4, 3);
    if (!on) { const g = ctx.createRadialGradient(x + 8, y + 9, 0, x + 8, y + 9, 12); g.addColorStop(0, `rgba(180,150,255,${.35 * k})`); g.addColorStop(1, 'rgba(180,150,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 4, y - 3, 24, 24); }
    if (P.kind === 'appear' && !on) { const [cx, cy] = P.chest; ctx.strokeStyle = `rgba(255,216,77,${.35 + .25 * Math.sin(t / 300)})`; ctx.setLineDash([2, 2]); ctx.strokeRect(cx * 16 + 2.5, cy * 16 + 4.5, 11, 9); ctx.setLineDash([]); }
  });
}
// 쇠창살 타일 그리기 (art.js 에서 '¦')
function drawPzBars(ctx, px, py) {
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(px + 1, py + 13, 14, 3);
  ctx.fillStyle = '#3a3a46'; ctx.fillRect(px, py + 1, 16, 2); ctx.fillRect(px, py + 12, 16, 2);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = '#2a2a32'; ctx.fillRect(px + 1 + i * 4, py, 3, 15); ctx.fillStyle = '#7a7a8a'; ctx.fillRect(px + 2 + i * 4, py + 1, 1, 13); }
}

// ---- 미는 연출: 이전 그림에서 상자 조각을 떼어 칸 사이를 미끄러지게 ----
function pushAnimBegin(fx, fy, tx, ty) {
  if (!LAYER) return;
  const grab = (x, y) => { const c = document.createElement('canvas'); c.width = 20; c.height = 28; c.getContext('2d').drawImage(LAYER, x * 16 - 2, y * 16 - 10, 20, 28, 0, 0, 20, 28); return c; };
  PUSH_ANIM = { obj: grab(fx, fy), cover: grab(tx, ty), fx, fy, tx, ty, t0: performance.now(), dur: 200 };
}
function drawPushAnim(ctx) {
  const A = PUSH_ANIM; if (!A) return;
  const k = Math.min(1, (performance.now() - A.t0) / A.dur); if (k >= 1) { PUSH_ANIM = null; return; }
  const e = 1 - Math.pow(1 - k, 3);   // 처음엔 빠르게, 끝에서 사뿐히
  ctx.drawImage(A.cover, A.tx * 16 - 2, A.ty * 16 - 10);
  const x = (A.fx + (A.tx - A.fx) * e) * 16 - 2, y = (A.fy + (A.ty - A.fy) * e) * 16 - 10;
  ctx.drawImage(A.obj, Math.round(x), Math.round(y) + (k < .5 ? -1 : 0));
}
