/* =========================================================================
 * 벨레스타 연대기 — 확장 2 (events_plus.js)
 *  · 🧭 위치 맞춤 돌발 이벤트: 장소(광장 · 거리 · 숲 · 동굴 · 던전 · 여관 · 도서관 · 왕성 · 민가 …)에 맞는 것만 뜬다
 *  · 🔁 같은 이벤트 반복 줄이기: 최근에 본 이벤트는 거의 안 나온다
 *  · 🐾 수인 돌발 이벤트 20여 종 (꼬리표 셋 + 새 수인 6명)
 *  · ⚖ 보완 이벤트: 표지판 · 오라를 덜 모았거나 능력치가 한쪽으로 치우치면 그걸 메워 주는 이벤트가 더 자주 뜬다
 *  · 🎨 돌발 이벤트 사물 그림은 전부 도트 (32×32 픽셀, 자동 외곽선)
 *  · 🎬 「한편, 그 무렵…」: 다른 장소 · 과거에서 NPC끼리 나누는 짧은 컷씬
 *  · 🗿 랜드마크 조형물: 지역마다 개성 있는 조형물 (조사하면 이야기 · 하루 한 번 작은 축복)
 *  저장: S.evHist(최근 이벤트) · S.elseSeen(본 컷씬) · S.lmDay(조형물 축복) · S.compCD(보완 이벤트 쿨다운)
 * ========================================================================= */
'use strict';
(function () {
  const OUTC = '#2a1d2b';
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const safe = f => { try { return f(); } catch (e) { console.warn('[events_plus]', e); return undefined; } };

  // ======================================================================
  // 🎨 도트 화가: 32×32 캔버스에 도형을 찍고 바깥에 외곽선을 자동으로 두른다
  // ======================================================================
  function painter(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d');
    const P = {
      c, x, w, h,
      R(x0, y0, ww, hh, col) { x.fillStyle = col; x.fillRect(Math.round(x0), Math.round(y0), Math.round(ww), Math.round(hh)); return P; },
      D(x0, y0, col) { x.fillStyle = col; x.fillRect(x0, y0, 1, 1); return P; },
      E(cx, cy, rx, ry, col) { x.fillStyle = col === 'X' ? '#000' : col; for (let yy = Math.floor(cy - ry); yy <= Math.ceil(cy + ry); yy++) for (let xx = Math.floor(cx - rx); xx <= Math.ceil(cx + rx); xx++) { const dx = (xx + .5 - cx) / rx, dy = (yy + .5 - cy) / ry; if (dx * dx + dy * dy <= 1) { if (col === 'X') x.clearRect(xx, yy, 1, 1); else x.fillRect(xx, yy, 1, 1); } } return P; },
      C(cx, cy, r, col) { return P.E(cx, cy, r, r, col); },
      L(x0, y0, x1, y1, col) { x.fillStyle = col; let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy; for (let i = 0; i < 200; i++) { x.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } return P; },
      // 가로줄 목록으로 그리기: rows[i] = [x0, x1] (y0부터 한 줄씩)
      S(y0, rows, col) { x.fillStyle = col; rows.forEach((r, i) => { if (r) x.fillRect(r[0], y0 + i, r[1] - r[0] + 1, 1); }); return P; },
      // 바깥 외곽선 (4방향)
      O(col) {
        const id = x.getImageData(0, 0, w, h), d = id.data, a = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 40;
        const add = [];
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!a(i, j) && (a(i - 1, j) || a(i + 1, j) || a(i, j - 1) || a(i, j + 1))) add.push([i, j]);
        x.fillStyle = col || OUTC; add.forEach(([i, j]) => x.fillRect(i, j, 1, 1)); return P;
      }
    };
    return P;
  }
  const shadeC = (hex, k) => { try { return shade(hex, k); } catch (e) { return hex; } };

  // ---------------------------------------------------------------- 사물 도트
  const OBJ = {
    banana(p) { p.S(12, [[20, 22], [19, 22], [18, 21], [16, 21], [14, 20], [12, 19], [9, 18], [7, 16], [6, 14], [6, 11]], '#ffd84a').S(13, [[21, 22], [20, 21], [19, 20], [17, 19], [15, 18], [12, 16]], '#e8b22a').R(22, 10, 2, 3, '#6a4a20').R(5, 22, 3, 2, '#8a6a2a').R(20, 22, 4, 2, '#ffd84a').R(6, 21, 2, 2, '#ffd84a'); },
    barrel(p) { p.E(16, 17, 10, 11, '#a0602a').R(6, 9, 21, 2, '#6a6a7a').R(6, 23, 21, 2, '#6a6a7a').R(9, 7, 15, 1, '#c88a4a').R(8, 12, 1, 10, '#7a4418').R(14, 9, 1, 15, '#7a4418').R(20, 9, 1, 15, '#7a4418').R(11, 14, 3, 5, '#c07a3a').E(16, 8, 7, 2, '#c88a4a'); },
    rain(p) { p.E(11, 11, 7, 5, '#c8d0dc').E(19, 10, 8, 6, '#dfe5ee').E(16, 14, 11, 4, '#b8c2d0'); for (let i = 0; i < 6; i++) p.R(7 + i * 4, 20 + (i % 2) * 3, 1, 3, '#5aa2e6'); p.R(9, 27, 1, 2, '#5aa2e6').R(21, 27, 1, 2, '#5aa2e6'); },
    rocks(p) { p.E(10, 22, 7, 6, '#7a7488').E(21, 23, 7, 5, '#8a8498').E(16, 14, 6, 5, '#9a94a8').R(8, 19, 3, 2, '#b0aac0').R(19, 20, 3, 1, '#b0aac0').R(14, 11, 3, 1, '#b8b2c6').D(5, 6, '#9a94a8').D(26, 8, '#9a94a8').R(24, 4, 2, 2, '#9a94a8'); },
    bats(p) { const bat = (cx, cy) => { p.E(cx, cy, 2, 2, '#3a2a4a').S(cy - 2, [[cx - 6, cx - 3], [cx - 7, cx - 2], [cx - 6, cx - 4]], '#4a3a5a').S(cy - 2, [[cx + 3, cx + 6], [cx + 2, cx + 7], [cx + 4, cx + 6]], '#4a3a5a').D(cx - 1, cy - 1, '#ff4a4a').D(cx + 1, cy - 1, '#ff4a4a'); }; bat(10, 10); bat(22, 14); bat(13, 23); },
    wagon(p) { p.R(4, 10, 22, 10, '#b07a3a').R(4, 10, 22, 2, '#d0a05a').R(6, 13, 18, 1, '#8a5a2a').C(9, 22, 5, '#6a4a2a').C(22, 22, 5, '#6a4a2a').C(9, 22, 2, '#d0a05a').C(22, 22, 2, '#d0a05a').R(26, 14, 5, 2, '#8a5a2a').E(12, 8, 3, 3, '#e84a4a').E(18, 8, 3, 3, '#7ac84a'); },
    flowerpot(p) { p.S(18, [[9, 22], [9, 22], [10, 21], [10, 21], [11, 20], [11, 20], [11, 20], [12, 19], [12, 19]], '#c06a3a').R(8, 17, 15, 2, '#d88a5a').R(15, 9, 1, 8, '#3a8a3a').E(12, 12, 3, 2, '#4aa84a').E(19, 13, 3, 2, '#4aa84a').C(15, 7, 3, '#ff7ab0').C(15, 7, 1, '#ffe066').L(24, 24, 28, 28, '#c06a3a').L(5, 25, 3, 29, '#c06a3a'); },
    note(p) { p.R(7, 5, 18, 22, '#f6efe0').R(7, 5, 18, 2, '#e8dcc0').R(10, 10, 12, 1, '#6a6a8a').R(10, 13, 10, 1, '#6a6a8a').R(10, 16, 12, 1, '#6a6a8a').R(10, 19, 7, 1, '#6a6a8a').S(22, [[22, 24], [23, 24], [24, 24]], '#d8ccb0').E(20, 21, 2, 2, '#e84a4a'); },
    chicken(p) { p.E(16, 19, 8, 7, '#fbfbf4').E(21, 11, 4, 4, '#fbfbf4').R(24, 11, 3, 2, '#f0a020').R(20, 6, 3, 3, '#e83a3a').D(22, 10, OUTC).E(10, 16, 4, 3, '#e8e8dc').R(13, 26, 1, 3, '#f0a020').R(18, 26, 1, 3, '#f0a020'); },
    boar(p) { p.E(15, 18, 11, 7, '#6a4a3a').E(25, 17, 4, 4, '#7a5a4a').R(28, 17, 3, 3, '#d89a8a').S(10, [[8, 20], [9, 19]], '#4a3a2a').D(25, 15, OUTC).L(27, 20, 29, 22, '#f6f0e0').R(8, 24, 2, 4, '#4a3a2a').R(20, 24, 2, 4, '#4a3a2a').R(4, 15, 2, 2, '#4a3a2a'); },
    sparkle(p) { const st = (cx, cy, r, c) => { p.R(cx - r, cy, 2 * r + 1, 1, c).R(cx, cy - r, 1, 2 * r + 1, c).D(cx - 1, cy - 1, c).D(cx + 1, cy + 1, c).D(cx + 1, cy - 1, c).D(cx - 1, cy + 1, c); }; st(10, 10, 4, '#ffe066'); st(21, 8, 3, '#9ae8ff'); st(17, 20, 5, '#ffb0e0'); st(7, 23, 2, '#ffe066'); st(25, 23, 2, '#c8a8ff'); },
    arrowtrap(p) { p.R(4, 22, 24, 6, '#7a7488').R(10, 20, 12, 3, '#a8a0b0').R(12, 19, 8, 1, '#c8c0d0'); [8, 14, 20].forEach((y, i) => { p.R(5 + i * 3, y - 2, 16, 1, '#8a6a3a').S(y - 4, [[21 + i * 3, 21 + i * 3], [21 + i * 3, 22 + i * 3], [21 + i * 3, 23 + i * 3], [21 + i * 3, 22 + i * 3], [21 + i * 3, 21 + i * 3]], '#c8c8d8').R(3 + i * 3, y - 3, 2, 3, '#e84a4a'); }); },
    wisp(p) { p.E(16, 14, 8, 9, 'rgba(200,220,255,.85)').S(22, [[9, 23], [9, 11], [9, 10]], 'rgba(200,220,255,.85)').R(15, 22, 3, 4, 'rgba(200,220,255,.85)').R(20, 22, 3, 5, 'rgba(200,220,255,.85)').R(12, 11, 2, 4, '#2a2a4a').R(18, 11, 2, 4, '#2a2a4a').E(16, 18, 2, 2, '#2a2a4a'); },
    star(p) { p.L(3, 27, 18, 12, '#ffe8a0').L(4, 27, 19, 12, '#ffd060').S(8, [[20, 20], [19, 21], [16, 24], [17, 23], [18, 22], [17, 23], [18, 22], [17, 18], [17, 17]], '#ffe066').R(19, 12, 3, 3, '#fff6c0'); },
    firework(p) { const b = (cx, cy, r, c) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.L(cx, cy, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), c); } }; b(11, 11, 7, '#ff6a9a'); b(22, 15, 6, '#ffe066'); b(13, 24, 4, '#7ae0ff'); },
    books(p) { p.R(4, 22, 24, 6, '#3d7bd9').R(4, 22, 24, 1, '#6a9ae8').R(6, 16, 20, 6, '#c84a4a').R(6, 16, 20, 1, '#e87a7a').R(8, 10, 16, 6, '#4aa84a').R(8, 10, 16, 1, '#7ac87a').R(5, 24, 22, 1, '#f6efe0').R(7, 18, 18, 1, '#f6efe0').R(9, 12, 14, 1, '#f6efe0').R(18, 5, 9, 4, '#e1b13d'); },
    coin(p) { p.C(16, 16, 10, '#e1b13d').C(16, 16, 8, '#ffd75e').R(15, 10, 2, 12, '#e1b13d').R(12, 12, 8, 2, '#e1b13d').R(12, 18, 8, 2, '#e1b13d').R(11, 9, 3, 2, '#fff4c0'); },
    potion(p) { p.R(13, 4, 6, 3, '#c8a06a').R(14, 7, 4, 4, '#cfe8ff').E(16, 19, 9, 9, '#cfe8ff').E(16, 21, 8, 6, '#6ad86a').R(11, 15, 2, 4, '#fff'); },
    carrot(p) { p.S(10, [[12, 20], [12, 19], [13, 19], [13, 18], [14, 18], [14, 17], [15, 17], [15, 16], [15, 16], [16, 16], [16, 16], [16, 16], [16, 16]], '#ff8a2a').R(13, 13, 3, 1, '#d86a1a').R(15, 17, 2, 1, '#d86a1a').L(15, 9, 12, 3, '#4aa84a').L(16, 9, 16, 2, '#4aa84a').L(17, 9, 21, 4, '#4aa84a'); },
    tape(p) { p.C(12, 16, 8, '#ffd84a').C(12, 16, 3, '#c89a2a').R(12, 21, 18, 4, '#f6e89a'); for (let i = 0; i < 6; i++) p.R(14 + i * 3, 21, 1, 2, '#6a5a2a'); },
    lantern(p) { p.R(14, 3, 4, 2, '#4a4a5a').R(11, 5, 10, 3, '#4a4a5a').R(11, 8, 10, 15, '#ffe8a0').R(13, 10, 6, 11, '#ffc84a').R(11, 8, 1, 15, '#4a4a5a').R(20, 8, 1, 15, '#4a4a5a').R(10, 23, 12, 3, '#4a4a5a'); },
    scroll(p) { p.R(8, 7, 16, 18, '#f2e2b8').E(8, 16, 2, 9, '#d8c08a').E(24, 16, 2, 9, '#d8c08a').R(11, 11, 10, 1, '#8a6a3a').R(11, 14, 8, 1, '#8a6a3a').R(11, 17, 10, 1, '#8a6a3a').R(11, 20, 6, 1, '#8a6a3a'); },
    mushroom(p) { p.E(16, 13, 11, 7, '#e84a4a').R(5, 13, 23, 3, '#e84a4a').C(11, 10, 2, '#fff').C(20, 9, 2, '#fff').C(16, 14, 1, '#fff').R(12, 16, 8, 11, '#f6efe0').R(13, 18, 2, 6, '#e0d8c0'); },
    dice(p) { p.R(7, 7, 18, 18, '#fbfbf4').R(7, 7, 18, 2, '#ffffff').R(7, 23, 18, 2, '#d8d8cc').C(11, 11, 1.6, '#c83a3a').C(16, 16, 1.6, '#2a2a3a').C(21, 21, 1.6, '#2a2a3a').C(21, 11, 1.6, '#2a2a3a').C(11, 21, 1.6, '#2a2a3a'); },
    letter(p) { p.R(4, 9, 24, 16, '#f6efe0').L(4, 9, 16, 18, '#c8b890').L(27, 9, 16, 18, '#c8b890').L(4, 24, 13, 16, '#d8ccb0').L(27, 24, 19, 16, '#d8ccb0').C(16, 18, 3, '#c83a3a').R(22, 11, 4, 4, '#5aa2e6'); },
    crystal(p) { p.S(4, [[15, 16], [14, 17], [13, 18], [12, 19], [12, 19], [11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [12, 19], [13, 18], [14, 17], [15, 16]], '#7ae0ff').R(13, 7, 2, 10, '#d8faff').S(14, [[6, 8], [5, 9], [5, 9], [5, 9], [5, 9], [5, 9], [6, 8]], '#b89aff').S(16, [[24, 25], [23, 26], [23, 26], [23, 26], [23, 26], [24, 25]], '#9affc8').R(4, 24, 24, 3, '#6a6478'); },
    yarn(p) { p.C(14, 17, 9, '#e85a8a').L(7, 13, 21, 21, '#ff9ac0').L(6, 18, 18, 9, '#ff9ac0').L(10, 24, 22, 14, '#c83a6a').L(22, 22, 29, 26, '#e85a8a').L(29, 26, 27, 29, '#e85a8a'); },
    acorn(p) { p.E(16, 19, 7, 8, '#b0763a').E(16, 11, 9, 4, '#6a4a2a').R(15, 5, 2, 3, '#4a3a2a').R(12, 16, 2, 5, '#d0965a'); for (let i = 0; i < 4; i++) p.D(10 + i * 4, 11, '#8a6a4a'); },
    scale(p) { p.R(15, 6, 2, 20, '#8a6a3a').R(6, 8, 20, 2, '#e1b13d').L(7, 10, 4, 18, '#c8a83a').L(7, 10, 10, 18, '#c8a83a').L(25, 10, 22, 16, '#c8a83a').L(25, 10, 28, 16, '#c8a83a').E(7, 19, 5, 2, '#e1b13d').E(25, 17, 5, 2, '#e1b13d').R(10, 26, 12, 3, '#6a4a2a').C(25, 14, 2, '#7ac84a'); },
    leafcoin(p) { p.C(13, 18, 8, '#e1b13d').C(13, 18, 6, '#ffd75e').E(22, 10, 6, 3, '#4aa84a').L(17, 13, 27, 7, '#2a7a2a').R(11, 15, 2, 6, '#e1b13d'); },
    trophy(p) { p.S(5, [[8, 23], [8, 23], [9, 22], [9, 22], [10, 21], [11, 20], [12, 19], [13, 18]], '#e1b13d').R(10, 6, 3, 4, '#fff4c0').R(15, 13, 2, 7, '#e1b13d').R(11, 20, 10, 2, '#c8902a').R(9, 22, 14, 5, '#6a4a2a').E(5, 9, 3, 3, '#e1b13d').E(26, 9, 3, 3, '#e1b13d').C(5, 9, 1, 'X'); },
    flag(p) { p.R(8, 4, 2, 25, '#8a6a3a').R(10, 5, 16, 10, '#fbfbf4'); for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) p.R(10 + i * 2, 5 + j * 2, 2, 2, '#2a2a3a'); },
    ear(p) { p.S(6, [[10, 11], [9, 12], [9, 13], [8, 13], [8, 14], [8, 14], [8, 15], [8, 15], [8, 15], [8, 16], [8, 16], [8, 16]], '#f0c878').S(6, [[20, 21], [19, 22], [18, 22], [18, 23], [17, 23], [17, 23], [16, 23], [16, 23], [16, 23], [15, 23], [15, 23], [15, 23]], '#f0c878').R(10, 10, 2, 6, '#ffb3c6').R(19, 10, 2, 6, '#ffb3c6').E(16, 22, 9, 6, '#f4e2b0'); for (let k = 0; k < 3; k++) p.R(26 + k, 8 + k * 4, 2, 2, '#9ae8ff'); },
    clipboard(p) { p.R(7, 5, 18, 24, '#b07a3a').R(9, 8, 14, 19, '#f6efe0').R(12, 3, 8, 4, '#9a9aa8'); for (let i = 0; i < 5; i++) { p.R(11, 11 + i * 3, 2, 2, i % 2 ? '#c83a3a' : '#3aa84a').R(14, 12 + i * 3, 7, 1, '#6a6a8a'); } },
    box(p) { p.R(5, 13, 22, 14, '#c89a5a').R(5, 13, 22, 2, '#e0b878').R(15, 13, 2, 14, '#a07a3a').S(7, [[6, 13], [7, 13], [8, 13], [9, 13], [10, 14], [11, 14]], '#d8a868').E(16, 10, 5, 4, '#f0a040').S(4, [[11, 12], [11, 13], [11, 13]], '#f0a040').S(4, [[19, 20], [18, 20], [18, 20]], '#f0a040').D(14, 10, OUTC).D(18, 10, OUTC); },
    furball(p) { p.C(16, 17, 9, '#e8d0a8').C(12, 13, 4, '#f4e2c0').C(20, 20, 3, '#c8b088'); for (let k = 0; k < 10; k++) { const a = k * .63; p.L(16 + Math.round(Math.cos(a) * 8), 17 + Math.round(Math.sin(a) * 8), 16 + Math.round(Math.cos(a) * 12), 17 + Math.round(Math.sin(a) * 12), '#e8d0a8'); } },
    torch(p) { p.R(14, 14, 4, 15, '#7a4a28').R(13, 12, 6, 3, '#4a4a5a').E(16, 8, 4, 6, '#ff922b').E(16, 9, 2, 4, '#ffe066'); },
    starmap(p) { p.R(3, 5, 26, 22, '#1e2650').R(3, 5, 26, 1, '#3a4a8a'); [[7, 9], [12, 13], [17, 10], [22, 15], [25, 22], [9, 21], [15, 19]].forEach(([a, b]) => p.D(a, b, '#ffe066').D(a + 1, b, '#fff6c0')); p.L(7, 9, 12, 13, '#7a8ac8').L(12, 13, 17, 10, '#7a8ac8').L(17, 10, 22, 15, '#7a8ac8').L(22, 15, 25, 22, '#7a8ac8'); },
    soup(p) { p.E(16, 20, 12, 7, '#c8c0b0').E(16, 17, 11, 3, '#f08a2a').R(11, 16, 2, 2, '#ff6a1a').R(18, 16, 3, 1, '#4aa84a').L(10, 12, 11, 7, '#e8e8f0').L(16, 12, 17, 6, '#e8e8f0').L(22, 12, 21, 7, '#e8e8f0'); },
    bell(p) { p.S(5, [[15, 16], [13, 18], [12, 19], [11, 20], [11, 20], [10, 21], [10, 21], [10, 21], [9, 22], [9, 22], [9, 22], [8, 23], [7, 24], [6, 25], [5, 26], [5, 26]], '#e1b13d').R(12, 8, 2, 8, '#fff4c0').C(16, 23, 2, '#8a6a2a'); },
    feather(p) { p.L(8, 26, 24, 6, '#8a6a3a'); for (let k = 0; k < 9; k++) { p.L(10 + k * 2, 22 - k * 2, 6 + k * 2, 17 - k * 2, '#7ac8ff').L(11 + k * 2, 23 - k * 2, 16 + k * 2, 24 - k * 2, '#5aa2e6'); } },
    hammer(p) { p.L(8, 27, 20, 12, '#8a5a2a').L(9, 27, 21, 12, '#a06a3a').R(16, 5, 12, 8, '#8a8a9a').R(16, 5, 12, 2, '#b8b8c8'); for (let k = 0; k < 4; k++) p.D(6 + k * 3, 6 + (k % 2) * 3, '#ffb040'); },
    cup(p) { p.R(8, 10, 14, 15, '#c8a06a').R(8, 10, 14, 3, '#fff4e0').E(24, 17, 4, 5, '#c8a06a').E(24, 17, 2, 3, 'X').R(10, 14, 2, 8, '#e0bc84').E(15, 8, 6, 2, '#fbfbf4'); },
    key(p) { p.C(10, 16, 6, '#e1b13d').C(10, 16, 2, 'X').R(15, 15, 13, 3, '#e1b13d').R(22, 18, 2, 4, '#e1b13d').R(26, 18, 2, 3, '#e1b13d'); },
    sign(p) { p.R(15, 14, 3, 15, '#7a4a28').R(5, 5, 22, 11, '#c89a5a').R(5, 5, 22, 2, '#e0b878').R(8, 9, 10, 1, '#6a4a2a').R(8, 12, 14, 1, '#6a4a2a').L(20, 6, 26, 15, '#fbfbf4'); },
    bone(p) { p.R(9, 14, 14, 4, '#f6f0e0').C(8, 13, 3, '#f6f0e0').C(8, 18, 3, '#f6f0e0').C(24, 13, 3, '#f6f0e0').C(24, 18, 3, '#f6f0e0'); },
    clover(p) { p.C(12, 12, 5, '#4aa84a').C(20, 12, 5, '#4aa84a').C(12, 20, 5, '#4aa84a').C(20, 20, 5, '#4aa84a').L(16, 16, 24, 28, '#2a7a2a').R(15, 15, 2, 2, '#7ac87a'); },
    honey(p) { p.R(9, 10, 14, 17, '#ffb02a').R(9, 10, 14, 3, '#c8902a').R(8, 6, 16, 4, '#c8a06a').R(11, 14, 2, 9, '#ffd060').R(4, 18, 4, 3, '#ffd84a').R(5, 17, 2, 1, OUTC); },
    map(p) { p.R(4, 6, 24, 20, '#f2e2b8').R(11, 6, 1, 20, '#d8c08a').R(20, 6, 1, 20, '#d8c08a').L(6, 22, 10, 14, '#c83a3a').L(10, 14, 16, 18, '#c83a3a').L(16, 18, 22, 10, '#c83a3a').R(21, 8, 4, 1, '#c83a3a').R(22, 7, 1, 3, '#c83a3a'); },
    water(p) { for (let k = 0; k < 7; k++) p.E(6 + (k * 7) % 22, 6 + Math.floor(k * 3.4), 2, 3, '#5aa2e6').D(6 + (k * 7) % 22, 5 + Math.floor(k * 3.4), '#cfe8ff'); p.E(16, 26, 12, 3, '#8ac0f0'); },
    comb(p) { p.R(5, 9, 22, 6, '#c8902a').R(5, 9, 22, 2, '#e8b85a'); for (let i = 0; i < 10; i++) p.R(6 + i * 2, 15, 1, 9, '#c8902a'); },
    candle(p) { p.R(12, 12, 8, 15, '#f6efe0').R(12, 12, 2, 15, '#ffffff').R(10, 27, 12, 2, '#c8a06a').E(16, 8, 2, 4, '#ff922b').D(16, 6, '#ffe066').R(15, 10, 2, 2, '#4a3a2a'); },
    chess(p) { p.R(4, 20, 24, 8, '#c8a06a'); for (let i = 0; i < 6; i++) p.R(4 + i * 4, 20 + (i % 2) * 4, 4, 4, '#6a4a2a'); p.E(12, 12, 3, 4, '#fbfbf4').R(10, 15, 5, 4, '#fbfbf4').E(21, 11, 3, 3, '#2a2a3a').R(19, 14, 5, 5, '#2a2a3a'); },
    pie(p) { p.E(16, 18, 12, 7, '#d8a05a').E(16, 16, 11, 5, '#c86a3a').S(12, [[16, 16], [15, 17], [15, 18], [14, 19], [14, 20]], '#f0c878').L(9, 15, 23, 15, '#e8b878').L(16, 11, 16, 20, '#e8b878'); },
    gem(p) { p.S(8, [[11, 21], [9, 23], [7, 25], [8, 24], [10, 22], [12, 20], [13, 19], [14, 18], [15, 17], [16, 16]], '#ff5a8a').R(11, 9, 3, 3, '#ffd0e0').L(7, 10, 25, 10, '#c83a6a'); },
    moon(p) { p.C(16, 16, 10, '#fff6c0').C(21, 13, 8, 'X').D(10, 14, '#e8d890').D(12, 20, '#e8d890'); },
    hourglass(p) { p.R(8, 4, 16, 3, '#8a5a2a').R(8, 25, 16, 3, '#8a5a2a').S(7, [[9, 22], [10, 21], [11, 20], [12, 19], [13, 18], [14, 17], [15, 16], [15, 16], [14, 17], [13, 18], [12, 19], [11, 20], [10, 21], [9, 22], [9, 22], [9, 22], [9, 22], [9, 22]], '#d8f0ff').S(9, [[11, 20], [12, 19], [13, 18], [14, 17], [15, 16]], '#f0c878').S(20, [[13, 18], [12, 19], [11, 20], [10, 21], [10, 21]], '#f0c878'); }
  };
  const OBJ_CACHE = {};
  function objURL(k) {
    if (OBJ_CACHE[k]) return OBJ_CACHE[k];
    const f = OBJ[k] || OBJ.sign, p = painter(32, 32);
    f(p); p.O();
    // 바닥 그림자 · 반짝 테두리
    const c2 = document.createElement('canvas'); c2.width = c2.height = 32; const x2 = c2.getContext('2d');
    x2.fillStyle = 'rgba(0,0,0,.18)'; x2.beginPath(); x2.ellipse(16, 29, 11, 2, 0, 0, 7); x2.fill(); x2.drawImage(p.c, 0, 0);
    return (OBJ_CACHE[k] = c2.toDataURL());
  }
  const PIX_BG = { banana: '#fff3c4', barrel: '#f0dcc0', rain: '#cfdcec', rocks: '#3a3442', bats: '#2a2236', wagon: '#e8dcc0', flowerpot: '#ffe8f0', note: '#e6f0fa', chicken: '#eaf6d8', boar: '#d8e8c8', sparkle: '#2e2a4a', arrowtrap: '#3a3442', wisp: '#1e1a2c', star: '#151a38', firework: '#151a38', books: '#f0e6d4', coin: '#fff3c4', potion: '#e6f6ec', carrot: '#ffeedd', tape: '#fff6d8', lantern: '#221a2a', scroll: '#f6ecd6', mushroom: '#e2f0d8', dice: '#e6e0f6', letter: '#e6f0fa', crystal: '#2a2438', yarn: '#ffe6f0', acorn: '#e8f0d8', scale: '#f6ecd6', leafcoin: '#e2f0d8', trophy: '#fff3c4', flag: '#e6f0fa', ear: '#fff1dc', clipboard: '#eef0f6', box: '#f6ecd6', furball: '#fff1dc', torch: '#221a2a', starmap: '#151a38', soup: '#ffeedd', bell: '#f6ecd6', feather: '#e6f6ff', hammer: '#3a2a22', cup: '#f0dcc0', key: '#f6ecd6', sign: '#e8f0d8', bone: '#2a2438', clover: '#e2f0d8', honey: '#fff3c4', map: '#f6ecd6', water: '#e6f0fa', comb: '#fff1dc', candle: '#221a2a', chess: '#f0e6d4', pie: '#ffeedd', gem: '#2a2438', moon: '#151a38', hourglass: '#f0e6d4' };
  function pixHTML(k, alt) {
    const bg = PIX_BG[k] || '#e8e2f2';
    return `<div class="pxobj" role="img" aria-label="${esc(alt || '')}" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 45%, ${bg} 0%, ${shadeC(bg, -0.18)} 100%);"><img alt="" src="${objURL(k)}" style="width:78%;height:78%;object-fit:contain;image-rendering:pixelated;image-rendering:crisp-edges"></div>`;
  }
  window.pixHTML = pixHTML; window.PIX_OBJ = OBJ;

  // 예전 돌발 이벤트 화면(제목만 있고 그림이 없던 것)에도 도트 사물 그림을 붙인다
  const TITLE_PIX = { '바나나 껍질': 'banana', '외침': 'banana', '굴러온 술통': 'barrel', '술통': 'barrel', '갑작스러운 소나기': 'rain', '소나기': 'rain', '무너지는 천장': 'rocks', '붕괴': 'rocks', '박쥐 떼': 'bats', '폭주 마차': 'wagon', '떨어진 화분': 'flowerpot', '날아온 쪽지': 'note', '닭 대탈출': 'chicken', '멧돼지 돌진': 'boar', '요정의 장난': 'sparkle', '함정 발판': 'arrowtrap', '어둠 속의 목소리': 'wisp', '메아리': 'wisp', '별똥별': 'star', '깜짝 축제': 'firework', '책 산사태': 'books', '하늘': 'coin', '행상인': 'potion', '떠돌이 행상인': 'potion', '도박사의 오류': 'coin', 'MBTI 도사': 'dice', '꺾이지 않는 연구자': 'hourglass', '브이로거': 'lantern', '잔소리 대마왕': 'scroll', '갑자기 뮤지컬': 'bell', '낭독': 'scroll', '지나가던 개발자': 'key' };
  // ---------------------------------------------------------------- 🎨 대화창 스킨: 상황마다 창 모양이 바뀐다
  //  stone 조형물 · paw 수인 · scroll 돌발 사물 · dungeon 던전/동굴 · night 밤 바깥 · royal 왕성/재판소 · default 기본
  const SKINS = ['stone', 'paw', 'scroll', 'dungeon', 'night', 'royal'];
  let curSkin = '';
  function pickSkin(turn) {
    if (!turn) return '';
    if (turn.skin) return turn.skin === 'default' ? '' : turn.skin;
    if (turn.isQuiz && !turn.casual) return '';
    const who = turn.who, loc = typeof locOf === 'function' ? locOf() : '';
    if (who && (/^bf_/.test(who) || ['haru', 'rei', 'momo'].includes(who))) return 'paw';
    if (who === 'ch_kage') return 'dungeon';
    if (loc === 'dungeon' || loc === 'cave') return 'dungeon';
    if (loc === 'hall') return 'royal';
    if ((loc === 'street' || loc === 'plaza' || loc === 'forest') && typeof nightAmount === 'function' && nightAmount() > .45) return 'night';
    if (window.EV_DLG && !who) return 'scroll';
    return '';
  }
  function applySkin(sk, fresh) {
    const d = document.getElementById('dlg'); if (!d) return;
    SKINS.forEach(k => d.classList.remove('skin-' + k));
    if (sk) d.classList.add('skin-' + sk);
    if (fresh) { d.classList.remove('skin-in'); void d.offsetWidth; d.classList.add('skin-in'); }
    curSkin = sk;
  }
  const baseOpenTurn = openTurn;
  window.openTurn = openTurn = function (turn) {
    safe(() => { if (turn && !turn.who && !turn.svg && turn.title && TITLE_PIX[turn.title] && (!turn.obj || turn.obj === 'sign')) turn.svg = pixHTML(TITLE_PIX[turn.title], turn.title); });
    const wasOpen = dlgOpen;
    safe(() => { if (turn) applySkin(wasOpen && !turn.skin ? curSkin : pickSkin(turn), !wasOpen); });
    return baseOpenTurn.apply(this, arguments);
  };
  (function skinCss() {
    const st = document.createElement('style');
    st.textContent = `
    #dlg.skin-in .dlg-right { animation: skIn .28s steps(4) both; }
    #dlg.skin-in.skin-paw .dlg-right { animation: skHop .4s steps(5) both; }
    #dlg.skin-in.skin-scroll .dlg-right { animation: skUnroll .35s steps(6) both; transform-origin: 50% 0; }
    #dlg.skin-in.skin-stone .dlg-right { animation: skDrop .32s steps(4) both; }
    @keyframes skIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
    @keyframes skHop { 0% { opacity: 0; transform: translateY(24px); } 60% { opacity: 1; transform: translateY(-6px); } 100% { transform: none; } }
    @keyframes skUnroll { from { opacity: 0; transform: scaleY(.2); } to { opacity: 1; transform: none; } }
    @keyframes skDrop { 0% { opacity: 0; transform: translateY(-18px); } 70% { opacity: 1; transform: translateY(3px); } 100% { transform: none; } }
    /* 조형물: 돌판 */
    #dlg.skin-stone { --pp: #cfcad8; --pp-hl: #eeeaf4; --pp-sh: #8a8498; --dk: #3a3648; --dk-hl: #5a5670; --dk-sh: #1e1c28; }
    #dlg.skin-stone #dlg-desc { background: #f2f0f6 !important; box-shadow: inset 0 0 0 3px #b8b2c8, inset 3px 3px 0 3px #ffffff !important; }
    #dlg.skin-stone .sec h5::before { background: #6a6488 !important; }
    #dlg.skin-stone .choice { background: #e8e4ee !important; }
    #dlg.skin-stone .dlg-top { background-image: repeating-linear-gradient(0deg, rgba(0,0,0,.035) 0 2px, transparent 2px 9px), repeating-linear-gradient(90deg, rgba(0,0,0,.03) 0 2px, transparent 2px 23px) !important; }
    /* 수인: 발바닥 수첩 */
    #dlg.skin-paw { --pp: #ffe3c4; --pp-hl: #fff3e2; --pp-sh: #d8a070; --dk: #6a3a2a; --dk-hl: #8a5a40; --dk-sh: #3a1a10; --wn: #d0603a; }
    #dlg.skin-paw #dlg-desc { background: #fffaf2 !important; box-shadow: inset 0 0 0 3px #f0c08a, inset 3px 3px 0 3px #ffffff !important;
      background-image: radial-gradient(circle at 12px 12px, rgba(208,96,58,.10) 3px, transparent 4px), radial-gradient(circle at 6px 4px, rgba(208,96,58,.10) 1.6px, transparent 2.4px), radial-gradient(circle at 12px 2px, rgba(208,96,58,.10) 1.6px, transparent 2.4px), radial-gradient(circle at 18px 4px, rgba(208,96,58,.10) 1.6px, transparent 2.4px) !important; background-size: 46px 40px !important; }
    #dlg.skin-paw .choice { background: #fff1e0 !important; }
    #dlg.skin-paw .dlg-top::after { content: '🐾'; position: absolute; right: 12px; top: 6px; font-size: 16px; opacity: .55; filter: grayscale(.2); }
    #dlg.skin-paw .dlg-top { position: relative; }
    /* 돌발 사물: 두루마리 */
    #dlg.skin-scroll { --pp: #f0dcae; --pp-hl: #fbeed0; --pp-sh: #b88a4a; --dk: #5a3a20; --dk-hl: #7a5a34; --dk-sh: #2a1808; --wn: #8a5a2a; }
    #dlg.skin-scroll #dlg-desc { background: #fbf2dc !important; background-image: repeating-linear-gradient(180deg, transparent 0 25px, rgba(138,90,42,.12) 25px 26px) !important; box-shadow: inset 0 0 0 3px #d8b878, inset 3px 3px 0 3px #fffaf0 !important; }
    #dlg.skin-scroll .choice { background: #f8ead0 !important; }
    #dlg.skin-scroll .dlg-top { border-top: 6px solid #8a5a2a !important; border-bottom: 6px solid #8a5a2a !important; }
    /* 던전 · 동굴: 어두운 돌 */
    #dlg.skin-dungeon { --pp: #3a3446; --pp-hl: #564e66; --pp-sh: #1e1a26; --dk: #1e1a26; --dk-hl: #3a3446; --dk-sh: #0e0c12; --wn: #c8902a; }
    #dlg.skin-dungeon #dlg-desc { background: #26222e !important; color: #efe6d6 !important; box-shadow: inset 0 0 0 3px #4a4458, inset 3px 3px 0 3px #322c3c !important; }
    #dlg.skin-dungeon #dlg-desc .txt, #dlg.skin-dungeon #dlg-desc b, #dlg.skin-dungeon .sec h5 { color: #efe6d6 !important; }
    #dlg.skin-dungeon .choice { background: #4a4258 !important; color: #f6ead0 !important; box-shadow: 0 -3px 0 0 #0b070e, 0 3px 0 0 #0b070e, -3px 0 0 0 #0b070e, 3px 0 0 0 #0b070e, 0 6px 0 0 #0b070e, inset 3px 3px 0 0 #6a6080, inset -3px -3px 0 0 #2a2434 !important; }
    #dlg.skin-dungeon .choice:hover { background: #5a5068 !important; }
    #dlg.skin-dungeon #dlg-input { background: #2a2432 !important; color: #f6ead0 !important; }
    #dlg.skin-dungeon .stat-sec, #dlg.skin-dungeon .stat-sec h5, #dlg.skin-dungeon #stat-toggle { background: #2e2838 !important; color: #e8dcc8 !important; }
    #dlg.skin-dungeon .dlg-top { background-image: radial-gradient(circle at 90% 0%, rgba(255,160,60,.16), transparent 45%) !important; }
    /* 밤 바깥: 남색 하늘 */
    #dlg.skin-night { --pp: #2c3260; --pp-hl: #444c88; --pp-sh: #151a3a; --dk: #151a3a; --dk-hl: #2c3260; --dk-sh: #080a1c; --wn: #e8c84a; }
    #dlg.skin-night #dlg-desc { background: #1c2148 !important; color: #eef0ff !important; box-shadow: inset 0 0 0 3px #3e468a, inset 3px 3px 0 3px #262c5c !important;
      background-image: radial-gradient(1.2px 1.2px at 20px 30px, #fff6c0, transparent), radial-gradient(1px 1px at 80px 10px, #fff, transparent), radial-gradient(1.2px 1.2px at 140px 50px, #fff6c0, transparent) !important; background-size: 170px 70px !important; }
    #dlg.skin-night #dlg-desc .txt, #dlg.skin-night #dlg-desc b, #dlg.skin-night .sec h5 { color: #eef0ff !important; }
    #dlg.skin-night .choice { background: #3a4278 !important; color: #f4f2ff !important; box-shadow: 0 -3px 0 0 #080a1c, 0 3px 0 0 #080a1c, -3px 0 0 0 #080a1c, 3px 0 0 0 #080a1c, 0 6px 0 0 #080a1c, inset 3px 3px 0 0 #5a64a8, inset -3px -3px 0 0 #222852 !important; }
    #dlg.skin-night .choice:hover { background: #4a5290 !important; }
    #dlg.skin-night #dlg-input { background: #1c2148 !important; color: #eef0ff !important; }
    #dlg.skin-night .stat-sec, #dlg.skin-night .stat-sec h5, #dlg.skin-night #stat-toggle { background: #222852 !important; color: #dcdcf4 !important; }
    /* 왕성 · 재판소: 포도주 + 금 */
    /* 어두운 대사창(밤 · 던전): 안쪽 밝은 카드(문제 · 공식 · 풀이)는 글씨를 다시 어둡게, 바탕에 바로 놓인 글씨는 밝게 */
    #dlg:is(.skin-night, .skin-dungeon) #dlg-desc :is(.quiz, .lesson, .sol, .fhint, .qrecap, .vex, .qbox),
    #dlg:is(.skin-night, .skin-dungeon) #dlg-desc :is(.quiz, .lesson, .sol, .fhint, .qrecap, .vex, .qbox) :is(b, .txt, span:not(.qch):not(.term), i, em, strong, li, p, div) { color: #2a1e30 !important; }
    #dlg:is(.skin-night, .skin-dungeon) #dlg-desc :is(.quiz, .lesson, .sol, .fhint, .qrecap, .qbox) .ex { color: #3e5a2e !important; }
    #dlg:is(.skin-night, .skin-dungeon) #dlg-desc :is(.quiz, .lesson, .sol, .fhint, .qrecap, .qbox) .hint { color: #6a4a10 !important; }
    #dlg:is(.skin-night, .skin-dungeon) #dlg-desc > .ex, #dlg:is(.skin-night, .skin-dungeon) #dlg-desc .txt .ex { color: #b8e8a0 !important; }
    #dlg:is(.skin-night, .skin-dungeon) #dlg-desc > .hint, #dlg:is(.skin-night, .skin-dungeon) #dlg-desc .txt .hint { color: #ffd88a !important; }
    #dlg:is(.skin-night, .skin-dungeon) #dlg-calc .cc-h b { color: #eef0ff !important; }
    #dlg.skin-royal { --pp: #f6e4e8; --pp-hl: #fff4f6; --pp-sh: #c8909c; --dk: #5a1a2a; --dk-hl: #8a2a40; --dk-sh: #2a0810; --wn: #c8902a; }
    #dlg.skin-royal #dlg-desc { background: #fffafa !important; box-shadow: inset 0 0 0 3px #e1b13d, inset 3px 3px 0 3px #fff8e0 !important; }
    #dlg.skin-royal .choice { background: #fbeef0 !important; }
    #dlg.skin-royal .dlg-top { background-image: linear-gradient(90deg, transparent 0 6px, rgba(225,177,61,.35) 6px 9px, transparent 9px calc(100% - 9px), rgba(225,177,61,.35) calc(100% - 9px) calc(100% - 6px), transparent calc(100% - 6px)) !important; }
    `;
    document.head.appendChild(st);
  })();

  // ======================================================================
  // 🐾 새 수인 인물들 (지도에 상주하지 않고 돌발 이벤트로만 나타난다)
  // ======================================================================
  // 수인도 기존 인물과 같은 그림체(주인공 그림 바탕 · buildHeroArt)로 그린다 — 예전엔 거친 chibi 도트로 따로 그려 어색했다
  const BEAST_BASE = { skin: '#fde4d2', type: 'tunic', cloth2: '#1c1c26' };
  const BEASTS = {
    bf_tora: { n: '토라', title: '호랑이 수인 · 짐꾼', bg: '#ffe2b8', look: { gender: 'm', beast: 'cat', fur: '#f08a2a', tailTip: '#2a1a1a', hair: '#f08a2a', hairStyle: 'spiky', eyeShape: 'big', eye: '#c8902a', mouthShape: 'fang', cloth: '#6a4a2a', accent: '#e1b13d' } },
    bf_nuri: { n: '누리', title: '너구리 수인 · 떠돌이 저울상', bg: '#e8e0d0', look: { gender: 'm', beast: 'fox', fur: '#7a6a5a', tailTip: '#2a2a2a', hair: '#5a4a3a', hairStyle: 'messy', eyeShape: 'sleepy', eye: '#3a2a1a', mouthShape: 'smile', cloth: '#4a5a3a', type: 'robe', accent: '#c8a83a', hat: 'cap', hatColor: '#3a3a2a' } },
    bf_kong: { n: '콩이', title: '강아지 수인 · 우편배달부', bg: '#e2f0ff', look: { gender: 'f', beast: 'wolf', fur: '#f2dcb0', tailTip: '#fff6e6', hair: '#e8c88a', hairStyle: 'bob', eyeShape: 'big', eye: '#3a6ad0', mouthShape: 'smile', cloth: '#3a6ad0', accent: '#e84a4a', hat: 'cap', hatColor: '#3a6ad0' } },
    bf_mio: { n: '미오', title: '고양이 수인 · 재단사', bg: '#f6e2ff', look: { gender: 'f', beast: 'cat', fur: '#3a3440', tailTip: '#f6f0ff', hair: '#2a2430', hairStyle: 'long', eyeShape: 'sparkle', eye: '#e8c83a', mouthShape: 'cat', cloth: '#8a4ac8', type: 'dress', accent: '#f0c8ff' } },
    bf_garo: { n: '가로', title: '늙은 늑대 수인 · 퇴역 교관', bg: '#dfe4ea', look: { gender: 'm', beast: 'wolf', fur: '#9a9aa8', tailTip: '#e8e8f0', hair: '#c8c8d0', hairStyle: 'short', eyeShape: 'sharp', eye: '#c8902a', mouthShape: 'flat', cloth: '#4a4a5a', accent: '#c83a3a', beard: '#c8c8d0', scar: true } },
    bf_sora: { n: '소라', title: '여우 수인 · 별점 견습생', bg: '#1e2650', look: { gender: 'f', beast: 'fox', fur: '#d8dcf0', tailTip: '#a8b8ff', hair: '#e8ecff', hairStyle: 'long', eyeShape: 'sparkle', eye: '#7a6ae8', mouthShape: 'smile', cloth: '#2a3a7a', type: 'robe', accent: '#ffe066', hat: 'wizard', hatColor: '#2a3a7a' } },
    bf_dodo: { n: '도도', title: '다람쥐 수인 · 도토리 수집가', bg: '#e8f0d8', look: { gender: 'm', beast: 'cat', fur: '#b0763a', tailTip: '#f4e2c0', hair: '#a06a30', hairStyle: 'messy', eyeShape: 'big', eye: '#2a1a1a', mouthShape: 'fang', cloth: '#4a7a3a', accent: '#e1b13d' } }
  };
  for (const id in BEASTS) {
    const b = BEASTS[id];
    NPCS[id] = { n: b.n, title: b.title, map: '_ev', mood: 'happy', aff: 0, look: Object.assign({}, BEAST_BASE, b.look), intro: '', again: [b.n + '이(가) 꼬리를 흔든다.'], acts: [{ t: '인사하고 지나간다', run: () => null }], beastEv: true };
  }
  // 사람 캐릭터 (돌발 이벤트 전용): 중2병 · 밈 말투
  const HUMANS = {
    ch_kage: { n: '카게로우', title: '자칭 흑염의 계승자 (본명 박민수)', bg: '#2a1a30', look: { gender: 'm', beast: 'cat', fur: '#1a1a22', hair: '#1a1a22', hairStyle: 'spiky', eyeShape: 'sharp', eye: '#d02a3a', mouthShape: 'smirk', cloth: '#22264a', cloth2: '#a82a3a', accent: '#a82a3a', skin: '#f2d6c2' } },
    ch_jei: { n: '제이', title: '밈 중독 청년 · 폼 미쳤다', bg: '#dff0ff', look: { gender: 'm', beast: 'cat', fur: '#f0dc7a', hair: '#f0dc7a', hairStyle: 'messy', eyeShape: 'big', eye: '#6a4a1a', mouthShape: 'grin', cloth: '#4a8ae8', cloth2: '#f6f6f6', accent: '#ffe066', skin: '#f6d6be' } }
  };
  for (const id in HUMANS) { const b = HUMANS[id]; BEASTS[id] = b; NPCS[id] = { n: b.n, title: b.title, map: '_ev', mood: 'happy', aff: 0, look: Object.assign({}, b.look), intro: '', again: [b.n + '이(가) 고개를 까딱한다.'], acts: [{ t: '인사하고 지나간다', run: () => null }] }; }
  // ----------------------------------------------------------------------
  // ⚠ 인물 일러스트 규칙: 인물 초상화는 절대 직접 그리지 않는다.
  //   제공된 일러스트만 쓴다 → assets/portraits/<id>.webp (게임이 자동으로 찾아 씀) 또는
  //   portraits_cut 아틀라스(PORTRAIT_IDS). 일러스트가 없는 인물은 「이름만 있는 빈 액자」로 보인다.
  //
  //   📌 아래 인물들의 초상화는 2026-12-13 제공받은 일러스트에서 잘라 넣었다 (발드리 포함, 배경 지운 판은 portraits/cut/):
  //      assets/portraits/bf_tora.webp   — 토라 (호랑이 수인 · 짐꾼)
  //      assets/portraits/bf_nuri.webp   — 누리 (너구리 수인 · 떠돌이 저울상)
  //      assets/portraits/bf_kong.webp   — 콩이 (강아지 수인 · 우편배달부)
  //      assets/portraits/bf_mio.webp    — 미오 (고양이 수인 · 재단사)
  //      assets/portraits/bf_garo.webp   — 가로 (늙은 늑대 수인 · 퇴역 교관)
  //      assets/portraits/bf_sora.webp   — 소라 (여우 수인 · 별점 견습생)
  //      assets/portraits/bf_dodo.webp   — 도도 (다람쥐 수인 · 도토리 수집가)
  //      assets/portraits/ch_kage.webp   — 카게로우 (중2병 · 본명 박민수)
  //      assets/portraits/ch_jei.webp    — 제이 (밈 말투 청년)
  //   (또는 NPCS[id].pic = '기존 일러스트 id' 로 제공된 그림을 빌려 쓸 수도 있다)
  //   ※ 지도 위를 걷는 작은 캐릭터(스프라이트)는 게임의 다른 주민들과 같은 방식으로 외모 값(look)에서 만들어진다.
  // ----------------------------------------------------------------------
  const basePortraitHTML = portraitHTML;
  function hasProvidedPortrait(id) {
    if (id === 'player') return true;
    const n = NPCS[id] || {}, cc = (typeof CUT_CAST !== 'undefined' && CUT_CAST[id]) || {};
    const pid = PORT_OVR[id] ? id : n.pic || cc.pic || id;
    return !!PORT_OVR[pid] || (typeof PORTRAIT_IDS !== 'undefined' && PORTRAIT_IDS.includes(pid));
  }
  function emptyFrame(id) {
    const n = (NPCS[id] && NPCS[id].n) || '';
    return `<div class="pf-empty" role="img" aria-label="${esc(n)}"><span>${esc(n)}</span><small>초상화 준비 중</small></div>`;
  }
  window.portraitHTML = portraitHTML = function (id, look, mood) {
    if (hasProvidedPortrait(id)) return basePortraitHTML.apply(this, arguments);
    // 몬스터(사람이 아님)는 몬스터 도트를 크게 보여 준다
    if (NPCS[id] && (NPCS[id].monster || (NPCS[id].look && NPCS[id].look.kind && /^(slime|ghost|golem|mimic|rock)$/.test(NPCS[id].look.kind)))) {
      try { if (!SPR[id]) SPR[id] = buildSprite(NPCS[id].look); const c = SPR[id][0][0]; return `<div class="pf-mon"><img alt="" src="${c.toDataURL()}"></div>`; } catch (e) {}
    }
    return emptyFrame(id); // 그림을 그려 넣지 않는다
  };
  (function pfCss() { const st = document.createElement('style'); st.textContent = `
    .pf-empty { width: 100%; height: 100%; min-height: 48px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; text-align: center;
      background: repeating-linear-gradient(135deg, rgba(255,255,255,.04) 0 6px, transparent 6px 12px), linear-gradient(180deg, #2e2638, #1a1422); box-shadow: inset 0 0 0 1px rgba(201,165,92,.35); }
    .pf-empty span { font: 900 clamp(11px, 2.2vmin, 15px) 'Galmuri11', sans-serif; color: #f2e6c8; letter-spacing: .04em; }
    .pf-mon { width: 100%; height: 100%; min-height: 48px; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle at 50% 60%, #3a3050, #16101e); }
    .pf-mon img { width: 72%; height: 72%; object-fit: contain; image-rendering: pixelated; filter: drop-shadow(0 3px 0 rgba(0,0,0,.4)); }
    .pf-empty small { font: 700 9.5px 'Galmuri11', sans-serif; color: rgba(242,230,200,.45); }`; document.head.appendChild(st); })();

  // ======================================================================
  // 🧭 지금 있는 곳의 성격
  // ======================================================================
  function locOf(m) {
    m = m || MAP; if (!m) return 'street';
    const id = m.id;
    if (id === 'town') { const d = PLAYER ? Math.hypot(PLAYER.x - m.cx, PLAYER.y - m.cy) : 99; return d < 10 ? 'plaza' : 'street'; }
    if (id === 'forest' || m.theme === 'forest') return 'forest';
    if (m.theme === 'cave') return 'cave';
    if (m.theme === 'dungeon') return 'dungeon';
    if (/^home_|^onsen$|^house$|^haunt$/.test(id) || m.homeDoor) return 'home';
    if (/^inn/.test(id) || id === 'advguild') return 'tavern';
    if (/^lib|^tower/.test(id)) return 'library';
    if (id === 'castle' || id === 'court1') return 'hall';
    if (id === 'temple') return 'temple';
    if (/guild|smithy|alch/.test(id)) return 'shop';
    return m.theme === 'interior' ? 'room' : 'street';
  }
  window.locOf = locOf;
  const night = () => typeof nightAmount === 'function' && nightAmount() > .3;
  const OUTDOOR = ['street', 'plaza', 'forest'];
  const PUBLIC_IN = ['tavern', 'library', 'shop', 'temple'];

  // 예전 이벤트: 장소에 안 어울리는 것을 걸러 낸다 (함수 본문에 든 단어로 알아본다)
  const LEGACY_PLACE = [
    [/굴러온 술통|누룽지/, ['street', 'plaza', 'tavern']],
    [/떠돌이 행상인/, ['street', 'plaza', 'forest', 'cave', 'dungeon']],
    [/바나나 껍질/, ['street', 'plaza', 'forest']],
    [/형님! 질문 있어요|질문 있어요/, ['street', 'plaza', 'forest', 'tavern', 'library', 'shop']],
    [/지나가던 개발자/, ['street', 'plaza', 'forest', 'cave', 'dungeon', 'tavern', 'library']],
    [/책 산사태/, ['library']]
  ];
  function evKey(e) {
    if (e._k) return e._k;
    if (e.key) return (e._k = e.key);
    const s = String(e.run); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    e._src = s; return (e._k = 'L' + (h >>> 0).toString(36));
  }
  function placeOK(e, m) {
    const loc = locOf(m);
    if (e.place) return e.place.includes(loc) && (!e.night || night()) && (!e.day || !night());
    evKey(e);
    for (const [re, allow] of LEGACY_PLACE) if (re.test(e._src || '')) return allow.includes(loc);
    // 예전 이벤트는 남의 집 · 왕성 · 재판소 안에서는 뜨지 않게
    if (loc === 'home' || loc === 'hall') return false;
    return true;
  }
  window.evPlaceOK = placeOK;

  // ======================================================================
  // 🎲 돌발 이벤트 고르기 (장소 · 최근 기록 · 보완 우선)
  // ======================================================================
  function hist() { S.evHist = S.evHist || []; return S.evHist; }
  function pickEvent() {
    const h = hist(), m = MAP;
    const pool = [];
    for (const e of EVENTS) {
      let ok = false; try { ok = e.where(m) && placeOK(e, m); } catch (er) { ok = false; }
      if (!ok) continue;
      let w = e.w || 1;
      if (e.comp) { const c = safe(() => e.comp()); if (!c) continue; w = e.compW || 5; }
      const k = evKey(e), i = h.lastIndexOf(k), ago = i < 0 ? 99 : h.length - i;
      if (ago <= 4) continue;            // 바로 얼마 전에 본 건 안 나온다
      if (ago <= 16) w *= .18;           // 조금 전에 본 건 드물게
      if (e.place) w *= 1.25;            // 새 이벤트(장소 맞춤)는 살짝 더 자주
      // 밤 · 광장 바깥: 몬스터는 더 자주, 사람(NPC) 이벤트는 덜 자주
      if (night() && ['street', 'forest'].includes(locOf(m))) { if (e.monster) w *= 2.2; else w *= .45; }
      // 인물이 나오는 돌발 이벤트는 아주 드물게 (몬스터 · 사물 이벤트는 그대로)
      if (e._person === undefined) { let src = ''; try { src = String(e.run); } catch (er) {} e._person = !e.monster && !e.dayEv && (!!e.parody || /come\(|who:\s*['"`]|npcTurn\(|appearEvent|walkIn\(|duo:|many:/.test(src)); }
      if (e._person) w *= .06;
      pool.push([e, w]);
    }
    if (!pool.length) return null;
    let r = Math.random() * pool.reduce((s, p) => s + p[1], 0);
    for (const [e, w] of pool) { r -= w; if (r <= 0) return e; }
    return pool[pool.length - 1][0];
  }
  window.maybeRandomEvent = maybeRandomEvent = function () {
    if (window.inPuzzleZone && window.inPuzzleZone()) return false; // 퍼즐 구간에서는 돌발 이벤트 없음
    if (!S || dlgOpen || panelOpen || cutOpen || EVT || transitioning || window._tutOpen || window._elseOn) return false;
    if (S.evOn === false) return false;
    S.evSteps = (S.evSteps || 0) + 1;
    if (S.evNext === undefined) S.evNext = 75 + (Math.random() * 50 | 0);
    if (S.evSteps < S.evNext) return false;
    if (window._lastBigEv && Date.now() - window._lastBigEv < 45000) return false; // 회상 · 편향단 직후엔 쉬어 가기
    // 한 번 고른 이벤트가 이 자리에서 시작을 못 하면(길이 막힘 등) 다른 걸로 몇 번 더 시도
    for (let tries = 0; tries < 4; tries++) {
      const ev = pickEvent(); if (!ev) break;
      const k = evKey(ev);
      let started = false; try { started = !!ev.run(); } catch (er) { console.warn(er); started = false; }
      if (started) {
        const h = hist(); h.push(k); if (h.length > 30) h.splice(0, h.length - 30);
        if (ev.comp && ev.compKey) { S.compCD = S.compCD || {}; S.compCD[ev.compKey] = S.steps + (ev.compGap || 350); }
        S.evSteps = 0; S.evNext = 95 + (Math.random() * 70 | 0); window._lastBigEv = Date.now();
        return true;
      }
    }
    S.evSteps = Math.max(0, S.evNext - 15);
    return false;
  };

  // 편향단: 바깥(성내 거리 · 광장 · 숲)에서만
  const baseMaybeBias = typeof maybeBias === 'function' ? maybeBias : null;
  if (baseMaybeBias) window.maybeBias = maybeBias = function () {
    if (window.inPuzzleZone && window.inPuzzleZone()) return false;
    if (!MAP || !OUTDOOR.includes(locOf(MAP))) return false;
    if (window._elseOn) return false;
    // 좁은 길목(성문 · 다리 · 골목)에서는 편향단이 설 자리가 없어 안 보인다 → 넓은 곳에 나올 때까지 미룬다
    if (S && S.biasNext !== undefined && (S.biasSteps || 0) + 1 >= S.biasNext) {
      let open = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const c = MAP.g[PLAYER.y + dy] && MAP.g[PLAYER.y + dy][PLAYER.x + dx]; if (c !== undefined && !SOLID.has(c) && !'D^v~'.includes(c)) open++; }
      if (open < 15) return false;
    }
    return baseMaybeBias.apply(this, arguments);
  };

  // ======================================================================
  // 🧰 이벤트 만들기 도우미
  // ======================================================================
  const nm = id => (NPCS[id] && NPCS[id].n) || id;
  const iga = id => nm(id) + josa(nm(id), '이', '가');
  const eunn = id => nm(id) + josa(nm(id), '은', '는');
  const GO = [{ t: '계속 간다', run: () => null }];
  // 인물 장면
  const T = (who, desc, choices, mood) => ({ who, mood: mood || 'happy', desc, choices });
  // 사물 장면 (도트 그림)
  const O = (title, obj, desc, choices, sub) => ({ title, sub: sub || (MAP ? MAP.name : ''), svg: pixHTML(obj, title), desc, choices: choices || GO });
  // 결과 장면
  function fin(who, desc, fx, mood, obj) {
    const f = fx ? applyFx(fx, NPCS[who] ? who : undefined) : undefined;
    if (who && NPCS[who]) return { who, mood: mood || 'happy', desc, fx: f, choices: GO };
    return { title: who || '결과', sub: MAP ? MAP.name : '', svg: pixHTML(obj || 'sign', who), desc, fx: f, choices: GO };
  }
  // 판정
  function roll(stat, dc, ok, ng) { return () => { const r = check(stat, dc); const t = (r.ok ? ok : ng)(r); t.roll = r.line; return t; }; }
  // 영구 능력치 변화
  function statUp(st, n) {
    S.stats[st] = (S.stats[st] || 5) + n; try { syncHUD(); } catch (e) {}
    AudioSys.sfx('level');
    return `📈 ${st} ${n > 0 ? '+' : ''}${n} (영구 · 지금 ${S.stats[st]})`;
  }
  function addFx(t, extra) { t.fx = (t.fx || []).concat(extra.filter(Boolean)); return t; }
  // 등장 방식
  const come = (id, words, fn, line) => { if (['haru', 'rei', 'momo'].includes(id) && MAP && MAP.id === 'town' && Math.abs(PLAYER.x - (MAP.cx + 26)) + Math.abs(PLAYER.y - MAP.cy) < 12) return false; return appearEvent(id, words, fn, line ? { line } : undefined); };
  const pop = (words, fn, shk) => popEvent(words, fn, shk || 0);
  const ADD = (o) => { EVENTS.push(Object.assign({ where: () => true }, o)); };
  const kt3 = ['haru', 'rei', 'momo'];
  const ktFar = () => !(MAP.id === 'town' && Math.abs(PLAYER.x - (MAP.cx + 26)) + Math.abs(PLAYER.y - MAP.cy) < 12);

  // ======================================================================
  // 🐾 수인 돌발 이벤트
  // ======================================================================
  // 1) 토라: 짐 더미 붕괴
  ADD({ key: 'bf_tora_crates', w: 2, place: ['street', 'plaza'], run: () => come('bf_tora', ['(우르르)', '「으앗, 비켜요오—!」'], () => T('bf_tora',
    '커다란 줄무늬 귀가 상자 더미 위로 삐죽 나와 있다. 호랑이 수인 짐꾼 토라가 상자 열두 개를 한 번에 들고 오다 휘청인다.\n「괘, 괜찮아요! 위에서부터 무거운 순서로 쌓았거든요!」\n…맨 위 상자에 「모루」라고 적혀 있다.', [
      { t: '무거운 걸 아래로 다시 쌓자고 한다', tag: '지능 11', run: roll('지능', 11, () => fin('bf_tora', '무게중심이 내려가자 더미가 거짓말처럼 안정된다.\n「우와… 무거운 게 아래면 안 넘어지는구나. 평균 높이가 내려가서 그런 거죠?」\n토라가 고맙다며 상자 하나에서 말린 고기를 꺼내 준다.', { item: 'bread', aff: 2, focus: 1 }), () => fin('bf_tora', '설명하는 사이 맨 위 모루가 미끄러졌다. 둘이 동시에 받았다. 손이 얼얼하다.\n「…그래도 형님 덕에 하나도 안 깨졌어요!」', { hp: -1, aff: 1 })) },
      { t: '반을 대신 들어 준다', tag: '힘 12', run: roll('힘', 12, () => fin('bf_tora', '여섯 개를 번쩍 들었다. 토라의 꼬리가 감탄으로 부풀어 오른다.\n「형님 힘 좋으시다! 저희 짐꾼 조합 들어오실래요? 월급은 생선으로 줘요!」', { gold: 7, aff: 2 }), () => fin('bf_tora', '두 개 들었는데 허리에서 소리가 났다. 토라가 조심스럽게 다시 가져간다.\n「…형님은 머리 쓰는 일 하세요.」', { status: { 피로: 2 }, aff: 1 })) },
      { t: '구경한다', run: () => fin('bf_tora', '토라는 결국 상자 열두 개를 하나도 안 떨어뜨리고 골목을 돌아 사라졌다.\n몇 초 뒤, 쾅. 「괜찮아요오—!」', { status: { 고양: 1 } }) }]), '토라가 상자 더미를 들고 휘청이며 다가온다.') });

  // ======================================================================
  // 🌙 밤의 몬스터 돌발 이벤트 — 광장 바깥(골목 · 숲)에서, 밤에만. 밤에는 사람 이벤트보다 자주
  //   (몬스터는 「인물」이 아니라 기존 몬스터 도트(slime · ghost · golem · mimic)로 그린다)
  // ======================================================================
  const MONS = {
    mon_shade: { n: '그림자 슬라임', title: '밤의 몬스터', look: { kind: 'slime', cloth: '#5a3a8a' } },
    mon_wisp: { n: '떠도는 이상치', title: '밤의 몬스터 · 유령', look: { kind: 'ghost' } },
    mon_moss: { n: '이끼 골렘', title: '밤의 몬스터 · 숲', look: { kind: 'golem' } },
    mon_box: { n: '골목 미믹', title: '밤의 몬스터 · 상자', look: { kind: 'mimic' } },
    mon_fire: { n: '도깨비불', title: '밤의 몬스터 · 홀림불', look: { kind: 'ghost', cloth: '#6ab0ff' } }
  };
  for (const id in MONS) NPCS[id] = Object.assign({ map: '_ev', mood: 'angry', aff: 0, intro: '', again: ['…'], acts: [{ t: '물러선다', run: () => null }], monster: true }, MONS[id]);
  const MON = (o) => ADD(Object.assign({ monster: true, night: true, w: 4 }, o));
  const mq = (id, head, ok, ng) => () => quizTurn({ ch: 0, who: id, head, after: good => good ? ok() : ng() });
  MON({ key: 'mon_shade', place: ['street', 'forest'], run: () => come('mon_shade', ['(뽀글뽀글…)', '(끈적—)'], () => T('mon_shade',
    '가로등 불빛이 닿지 않는 골목에서 보랏빛 슬라임 떼가 스멀스멀 기어 나온다. 하나, 둘… 그림자에 가려 몇 마리인지 셀 수가 없다.', [
      { t: '가장 큰 놈을 후려친다', tag: '힘 12', run: roll('힘', 12, () => fin('결과', '퍽! 대장 슬라임이 터지자 나머지가 흩어진다. 바닥에 동전이 반짝인다.', { gold: 12 }, null, 'coin'), () => fin('결과', '슬라임이 팔에 철썩 달라붙었다. 떼어 내느라 진땀을 뺐다.', { hp: -3, status: { 피로: 1 } }, null, 'sign')) },
      { t: '한 구역만 세어서 전체 수를 추정한다', tag: '📝 문제', run: mq('mon_shade', '<b>그림자 슬라임 떼</b> — 침착하게, 머리를 굴려 보자.\n', () => fin('결과', '「표본 한 구역에 4마리, 구역이 6개면 약 24마리!」 정확히 세는 소리에 슬라임들이 겁먹고 하수구로 줄행랑친다. 끈적한 젤리 병을 하나 떨어뜨렸다.', { item: 'potion', focus: 1 }, null, 'potion'), () => fin('결과', '계산이 꼬이는 사이 슬라임들이 발목을 휘감았다.', { hp: -2 }, null, 'sign')) },
      { t: '불빛 쪽으로 뛴다', tag: '민첩 11', run: roll('민첩', 11, () => fin('결과', '가로등 아래로 뛰어들었다. 빛을 싫어하는 슬라임들이 멈칫하더니 물러난다.', { status: { 고양: 1 } }, null, 'sign'), () => fin('결과', '미끄러져 넘어졌다. 슬라임 위로. 철푸덕.', { hp: -2, status: { 피로: 1 } }, null, 'sign')) }], 'angry'), '그림자 슬라임 떼가 길을 막는다') });
  MON({ key: 'mon_wisp', place: ['street', 'forest'], run: () => come('mon_wisp', ['(으스스…)', '「…3.4σ…」'], () => T('mon_wisp',
    '차가운 바람과 함께 반투명한 유령이 떠오른다.\n「나는… 평균에서 너무 멀다고… 표본에서 지워진 값… 너도… 나를 빼고 계산할 거냐…」', [
      { t: '「이상치도 자료야. 빼지 않아」', tag: '설득 12', run: roll('설득', 12, () => fin('결과', '유령의 얼굴이 조금 풀린다. 「…빼지 않는다고…」 유령은 달빛 속으로 흩어지고, 그 자리에 따뜻한 기운이 남았다.', { focus: 1, heal: 3 }, null, 'sign'), () => fin('결과', '「거짓말… 다들 그렇게 말했어…」 유령의 한기가 스친다.', { hp: -2, status: { 혼란: 1 } }, null, 'sign')) },
      { t: '유령이 얼마나 떨어져 있는지 계산해 준다', tag: '📝 문제', run: mq('mon_wisp', '<b>떠도는 이상치</b> — 「계산해 봐… 내가 얼마나 먼지…」\n', () => fin('결과', '「…그렇구나. 멀긴 해도, 나도 분포 안에 있었구나.」 유령이 고개를 숙이고 사라진다. 차가운 은화 몇 닢이 바닥에 떨어진다.', { gold: 15, focus: 1 }, null, 'coin'), () => fin('결과', '「틀렸어… 너도 나를 잘못 쟀어…」 유령이 비명을 지르며 사라진다. 귀가 먹먹하다.', { hp: -2 }, null, 'sign')) },
      { t: '소금을 뿌리고 뛴다', tag: '운 12', run: roll('운', 12, () => fin('결과', '마침 주머니에 소금이 있었다! 유령이 펄쩍 뛰며 물러난다.', { status: { 축복: 1 } }, null, 'sign'), () => fin('결과', '주머니에서 나온 건 설탕이었다. 유령이 오히려 좋아하며 따라온다…', { status: { 저주: 1 } }, null, 'sign')) }], 'sad'), '떠도는 이상치가 나타났다') });
  MON({ key: 'mon_moss', place: ['forest'], run: () => come('mon_moss', ['(쿵… 쿵…)', '(우르릉)'], () => T('mon_moss',
    '숲길 한가운데 이끼 덮인 바위가 일어선다. 이끼 골렘이다. 가슴팍 돌에 숫자가 빼곡히 새겨져 있다.\n「길을… 지나려면… 내 돌의 평균 무게를… 대라…」', [
      { t: '골렘의 물음에 답한다', tag: '📝 문제', run: mq('mon_moss', '<b>이끼 골렘</b> — 「틀리면… 돌을 하나 더 얹는다…」\n', () => fin('결과', '골렘이 천천히 고개를 끄덕이고 길가에 주저앉아 다시 바위가 된다. 이끼 사이에서 반짝이는 광석이 굴러 나왔다.', { gold: 18, item: 'potion' }, null, 'coin'), () => fin('결과', '골렘이 돌 하나를 툭 떨어뜨린다. 발등에.', { hp: -3 }, null, 'sign')) },
      { t: '온 힘으로 밀어낸다', tag: '힘 14', run: roll('힘', 14, () => fin('결과', '끄응—! 골렘이 길가로 밀려나 굴러간다. 팔이 저리지만 뿌듯하다.', { gold: 8, status: { 고양: 1 } }, null, 'sign'), () => fin('결과', '꿈쩍도 안 한다. 오히려 골렘이 하품을 했다.', { hp: -1, status: { 피로: 2 } }, null, 'sign')) },
      { t: '숲길을 돌아간다', run: () => fin('결과', '한참을 돌아갔다. 다리가 뻐근하다. 뒤에서 골렘이 섭섭하다는 듯 쿵 하고 앉는 소리가 들렸다.', { status: { 피로: 1 } }, null, 'sign') }], 'angry'), '이끼 골렘이 길을 막는다') });
  MON({ key: 'mon_box', place: ['street'], run: () => come('mon_box', ['(덜컥)', '(…킥킥)'], () => T('mon_box',
    '어두운 골목 끝에 보물 상자 하나가 덩그러니 놓여 있다. 이런 데 상자가 있을 리가… 뚜껑 틈으로 혀 같은 게 날름거린 것 같다.', [
      { t: '조심스럽게 연다', tag: '운 12', run: roll('운', 12, () => fin('결과', '진짜 상자였다! 안에는 누가 숨겨 둔 비상금이.', { gold: 20 }, null, 'box'), () => fin('결과', '미믹이었다! 손가락을 콱. 고드릭 아저씨 말이 맞았다.', { hp: -3 }, null, 'box')) },
      { t: '먼저 발로 찬다', tag: '힘 11', run: roll('힘', 11, () => fin('결과', '「캥!」 미믹이 뒤집혀 버둥거리더니 입에 물고 있던 동전을 뱉고 도망친다.', { gold: 10 }, null, 'coin'), () => fin('결과', '발가락만 아프다. 상자가 킥킥 웃으며 굴러간다.', { hp: -1 }, null, 'box')) },
      { t: '「미믹일 확률이 너무 높다」며 지나친다', run: () => fin('결과', '현명했다. 지나가는데 뒤에서 「쳇」 하는 소리가 들렸다.', { focus: 1 }, null, 'sign') }], 'angry'), '수상한 상자가 놓여 있다') });
  MON({ key: 'mon_fire', place: ['forest', 'street'], run: () => come('mon_fire', ['(화르륵…)', '(이리 와…)'], () => T('mon_fire',
    '푸른 도깨비불 셋이 춤추듯 떠다니며 숲 안쪽으로 손짓한다. 따라가면 보물이 있다는 소문도, 길을 잃는다는 소문도 있다.', [
      { t: '정신을 다잡고 흘리지 않는다', tag: '정신 13', run: roll('정신', 13, () => fin('결과', '눈을 감고 숫자를 센다. 하나, 둘… 도깨비불이 시시해하며 사그라든다. 머리가 맑아졌다.', { focus: 2 }, null, 'sign'), () => fin('결과', '정신을 차려 보니 엉뚱한 곳에 서 있다. 한참 헤맸다.', { status: { 혼란: 2, 피로: 1 } }, null, 'sign')) },
      { t: '따라간다', tag: '운 13', run: roll('운', 13, () => fin('결과', '도깨비불이 멈춘 곳, 나무 뿌리 아래 작은 항아리가 묻혀 있다!', { gold: 25, item: 'potion' }, null, 'box'), () => fin('결과', '도깨비불이 웃으며 사라졌다. 남은 건 진흙 웅덩이와 젖은 신발.', { hp: -2, status: { 피로: 1 } }, null, 'sign')) },
      { t: '등불을 켜서 쫓는다', run: () => fin('결과', '밝은 빛에 도깨비불이 놀라 흩어진다. 아무 일도 없었다. 그게 제일 좋은 일일지도.', {}, null, 'sign') }], 'happy'), '도깨비불이 손짓한다') });

  // 2) 토라: 꼬리가 문틈에 꼈다 (실내 공공장소)
  ADD({ key: 'bf_tora_tail', w: 1.5, place: ['tavern', 'shop', 'library', 'temple'], run: () => come('bf_tora', ['「아야야야…!」'], () => T('bf_tora',
    '문간에서 비명. 토라의 꼬리가 문틈에 끼어 있다. 덩치는 산만한데 눈물이 그렁그렁하다.\n「형님… 문이 저를 싫어해요… 들어올 때마다 이래요…」', [
      { t: '문을 살살 열어 꼬리를 빼 준다', tag: '민첩 10', run: roll('민첩', 10, () => fin('bf_tora', '꼬리가 쏙 빠졌다. 토라가 꼬리를 끌어안고 후후 분다.\n「형님은 생명의 은인이에요! 이거, 짐 나르다 주운 건데…」', { gold: 6, aff: 2 }), () => fin('bf_tora', '문을 잘못 밀었다. 꼬리가 한 번 더 끼었다.\n「아아아아!」 …결국 빠지긴 했다.', { aff: -1, status: { 죄책감: 2 } })) },
      { t: '「들어올 때마다 끼는 확률을 낮추려면… 꼬리를 먼저 넣어」', run: () => fin('bf_tora', '토라가 뒤로 걸어 들어와 본다. 꼬리가 먼저 들어오고, 문이 닫힌다. 이번엔 코가 꼈다.\n「…형님, 변수가 하나 더 있었어요.」', { aff: 1, focus: 1 }) },
      { t: '여관 주인을 부른다', run: () => fin('bf_tora', '누군가 문을 활짝 열어 준다. 토라가 연신 고개를 숙인다. 「다음 주에 문틀 넓혀 드릴게요! 제가 목수거든요! 아, 짐꾼이었지…」', { aff: 1 }) }]), '문간에서 토라가 울먹이며 손짓한다.') });

  // 3) 누리: 수상한 저울
  ADD({ key: 'bf_nuri_scale', w: 2, place: ['street', 'plaza', 'forest'], run: () => come('bf_nuri', ['(딸그락 딸그락)', '「싸요 싸~」'], () => {
    const t = O('누리의 저울', 'scale', '너구리 수인 누리가 접이식 좌판을 펼친다. 저울 위에 약초 한 줌.\n「손님, 이 약초 정확히 100그램! 저울로 열 번 재 봤어요. 평균 100그램!」\n…열 번 다 다른 손으로 눌러 가며 쟀다. 저울 바늘이 묘하게 떨린다.', [
      { t: '「열 번 다 같은 조건으로 다시 재 봐요」', tag: '설득 12', run: roll('설득', 12, () => fin('bf_nuri', '누리가 귀를 축 늘어뜨리고 손을 뗀다. 바늘이 82그램에서 멈춘다.\n「…표본이 편향됐었네요. 헤헤. 18그램만큼 덤 드릴게요.」', { item: 'herb', aff: 1 }, 'sly'), () => fin('bf_nuri', '「손님, 의심은 귀무가설부터 하셔야죠~」 누리가 말재간으로 넘긴다. 결국 약초를 비싸게 샀다.', { gold: -5, item: 'herb' }, 'sly')) },
      { t: '평균만 듣고 산다 (5골드)', run: () => S.gold < 5 ? fin('bf_nuri', '「돈 없으면 구경만~」') : fin('bf_nuri', '약초를 샀다. 집에 와서 재 보니… 아니, 이건 집에 와서 생각하자.', { gold: -5, item: 'herb' }, 'sly') },
      { t: '저울을 들어 바닥을 본다', tag: '민첩 13', run: roll('민첩', 13, () => fin('bf_nuri', '저울 바닥에 자석이 붙어 있다! 누리가 꼬리로 얼굴을 가린다.\n「…제가 졌어요. 이건 입막음 값.」', { gold: 10 }, 'surprise'), () => fin('bf_nuri', '손이 미끄러져 저울을 엎었다. 누리가 울상이다. 「손님 보상하세요~」', { gold: -3 }, 'sad')) }]);
    t.sub = '너구리 수인 · 떠돌이 저울상'; return t;
  }, '누리가 좌판을 끌고 다가온다.') });

  // 4) 누리: 나뭇잎 동전 (숲)
  ADD({ key: 'bf_nuri_leaf', w: 1.5, place: ['forest'], run: () => come('bf_nuri', ['(펑!)', '「어라라?」'], () => O('나뭇잎 동전', 'leafcoin', '펑! 연기 속에서 누리가 나타난다. 손바닥에 금화 세 닢.\n「손님, 환전해 드릴게요. 금화 세 닢에 3골드!」\n그런데 금화 하나 가장자리에 잎맥이 보인다.', [
    { t: '「셋 중 몇 개가 진짜야?」', run: () => { const k = 1 + (Math.random() * 3 | 0); return fin('bf_nuri', `누리가 한숨을 쉰다. 「…${k}개요. 변신술 성공률이 아직 1/3이라서요.」\n동전을 돌려주자 누리가 고맙다며 진짜만 골라 하나 준다.`, { gold: 2, aff: 1 }, 'sad'); } },
    { t: '셋 다 산다 (3골드)', tag: '운 12', run: roll('운', 12, () => fin('bf_nuri', '…셋 다 진짜였다! 누리가 더 놀란다. 「제 실력이 늘었나 봐요!」', { gold: 0, status: { 축복: 2 } }), () => fin('나뭇잎 동전', '집에 오니 동전 셋이 전부 떡갈나무 잎이 되어 있다. 하나는 벌레 먹었다.', { gold: -3 }, null, 'leafcoin')) },
    { t: '「변신 연습은 표본을 늘려서 해」', run: () => fin('bf_nuri', '「n을 늘리면… 성공률 추정이 정확해진다…?」 누리가 수첩을 꺼낸다. 「손님 학자셨어요?」', { aff: 2, focus: 1 }) }]), '연기 속에서 누리가 나타난다.') });

  // 5) 콩이: 편지 대소동
  ADD({ key: 'bf_kong_mail', w: 2, place: ['street', 'plaza'], run: () => come('bf_kong', ['(팔랑팔랑)', '「멍! 아니, 저기요!」'], () => O('흩어진 편지', 'letter', '강아지 수인 우편배달부 콩이가 넘어지면서 가방이 터졌다. 편지 수십 통이 바람에 흩어진다.\n「꼬리 흔들다가… 가방을 쳤어요… 기분이 너무 좋아서…」', [
    { t: '편지를 주워 동네별로 나눠 준다', tag: '지능 11', run: roll('지능', 11, () => fin('bf_kong', '광장 쪽이 제일 많다 — 최빈값! 그 순서로 정리하니 배달 경로가 반으로 줄었다.\n콩이가 꼬리를 프로펠러처럼 돌린다. 「형님은 천재 배달부예요!」', { gold: 6, aff: 2, focus: 1 }), () => fin('bf_kong', '정리하다 보니 편지 한 통이 내 이름이다. 「…세금 독촉장」. 못 본 척했다.', { aff: 1 })) },
    { t: '바람 방향을 보고 날아간 편지를 쫓는다', tag: '민첩 12', run: roll('민첩', 12, () => fin('bf_kong', '마지막 한 통을 지붕 끝에서 낚아챘다. 콩이가 박수를 치다 또 가방을 쳤다.', { gold: 4, aff: 2 }), () => fin('bf_kong', '편지 한 통이 분수에 빠졌다. 콩이가 말린다. 「…잉크가 번져서 다들 정규분포 모양이 됐어요.」', { aff: 1 })) },
    { t: '「꼬리를 묶고 다니면 되잖아」', run: () => fin('bf_kong', '콩이가 꼬리를 꼭 끌어안는다. 「그건 너무해요…」 귀가 납작해졌다.', { aff: -1 }, 'sad') }]), '콩이가 울상으로 손을 흔든다.') });

  // 6) 미오: 실타래 본능
  ADD({ key: 'bf_mio_yarn', w: 1.5, place: ['tavern', 'shop', 'street', 'plaza', 'room'], run: () => come('bf_mio', ['(데굴데굴)', '「…냥.」'], () => O('굴러가는 실타래', 'yarn', '분홍 실타래가 발치로 굴러온다. 그 뒤를 고양이 수인 재단사 미오가 네 발로 쫓아온다. 눈이 동그랗다.\n잠시 후 정신을 차린 미오가 벌떡 일어나 옷을 턴다.\n「…방금 건 못 본 거예요. 알겠죠?」', [
    { t: '실타래를 굴려 준다', run: () => fin('bf_mio', '미오의 동공이 커진다. 1초 참았다. 2초 참았다. 3초째에 달려들었다.\n…10분 뒤, 미오가 헝클어진 머리로 고맙다며 자투리 천을 준다. 「…재밌었어요.」', { aff: 2, status: { 고양: 3 } }) },
    { t: '「아무것도 못 봤어」', run: () => fin('bf_mio', '「…좋아요. 당신, 입이 무거운 표본이네요.」 미오가 꼬리를 한 번 감는다. 호감의 표시다.', { aff: 2 }) },
    { t: '「네 발로 뛰는 게 더 빠르던데?」', run: () => fin('bf_mio', '미오의 털이 쭈뼛 선다. 「…두 발 평균 속도랑 네 발 평균 속도는 비교하지 마세요.」 얼굴이 빨갛다.', { aff: -1 }, 'angry') }]), '미오가 실타래를 쫓아온다.') });

  // 7) 미오: 상자를 보면 들어가야 한다 (던전 · 동굴 · 실내)
  ADD({ key: 'bf_mio_box', w: 1.2, place: ['dungeon', 'cave', 'shop', 'tavern'], run: () => come('bf_mio', ['(부스럭)', '「…쉿.」'], () => O('상자 속의 미오', 'box', '구석의 빈 상자에 미오가 쏙 들어가 있다. 귀만 보인다.\n「…들어가야 했어요. 이유는 묻지 마요. 이건 본능의 영역이에요.」\n' + (locOf() === 'dungeon' ? '그런데 바로 옆 상자가 아주 미세하게 웃고 있다.' : '상자에 「깨지기 쉬움」이라고 적혀 있다.'), [
    { t: '옆 상자도 확인한다', tag: '정신 11', run: roll('정신', 11, () => fin('bf_mio', locOf() === 'dungeon' ? '옆 상자는 미믹이었다! 미오가 상자째 튀어 올라 미믹에게 하악질을 한다. 미믹이 동전을 토하고 도망갔다.' : '옆 상자엔 털실이 가득했다. 미오의 눈이 번쩍.\n「…같이 들어갈래요?」', { gold: 8, aff: 1 }), () => fin('bf_mio', '아무것도 없었다. 아마도. 미오가 귀를 쫑긋 세운다. 「…방금 상자가 숨 쉬지 않았어요?」', { status: { 혼란: 1 } })) },
    { t: '상자 뚜껑을 닫아 준다', run: () => fin('bf_mio', '어둠 속에서 골골골 소리가 난다. 매우 만족한 표본이다.\n잠시 후 뚜껑이 열리고 미오가 천 조각 하나를 내민다. 「…이용료예요. 반대로 줘야 하나?」', { aff: 2, heal: 3 }) },
    { t: '「그 상자 내 거야」', run: () => fin('bf_mio', '「…지금은 제 거예요.」 미오가 상자 안으로 더 깊이 숨는다. 대화 끝.', {}) }]), '상자 하나가 부스럭거린다.') });

  // 8) 가로: 던전 순찰
  ADD({ key: 'bf_garo_patrol', w: 2, place: ['dungeon', 'cave'], run: () => come('bf_garo', ['(철컥)', '「…누구냐.」'], () => T('bf_garo',
    '어둠 속에서 은빛 늑대 귀가 움직인다. 퇴역 교관 가로가 횃불을 들고 서 있다. 한쪽 눈에 오래된 흉터.\n「신참이군. 이 층은 바닥 돌이 셋 중 하나꼴로 함정이다. 셋 중 하나. 기억해 둬.」', [
      { t: '「그럼 두 칸 연속 안전할 확률은 4/9네요」', run: () => fin('bf_garo', '가로의 귀가 한 번 움찔한다. 「…독립이라고 가정하면 그렇지. 함정 설계자는 대개 독립이 아니게 놓지만.」\n그가 횃불 하나를 건넨다. 「계산할 줄 아는 놈은 오래 산다.」', { focus: 2, aff: 2, item: has('torch') ? undefined : 'torch' }, 'neutral') },
      { t: '함께 순찰한다', tag: '정신 12', run: roll('정신', 12, () => fin('bf_garo', '발소리를 맞춰 걸었다. 가로가 함정 셋을 짚어 준다. 끝에서 그가 짧게 말한다. 「…괜찮은 발걸음이다.」', { aff: 2, gold: 6, status: { 고양: 2 } }, 'neutral'), () => fin('bf_garo', '함정 하나를 밟았다. 가로가 목덜미를 잡아 당겼다. 「…셋 중 하나라고 했다.」', { hp: -2, aff: 1 }, 'neutral')) },
      { t: '「교관님 옛날 얘기 해 주세요」', run: () => fin('bf_garo', '가로가 한참 횃불을 본다.\n「…칙령 시절엔 꼬리 길이도 쟀다. 평균보다 길면 「표본 재조정」. 난 꼬리를 접고 다녔지.」\n그가 꼬리를 한 번 크게 흔든다. 「이젠 안 접는다.」', { aff: 3 }, 'sad') }], 'neutral'), '횃불 빛 속에서 가로가 걸어 나온다.') });

  // 9) 소라: 별점 (밤 · 바깥)
  ADD({ key: 'bf_sora_stars', w: 2, place: ['street', 'plaza', 'forest'], night: true, run: () => come('bf_sora', ['(반짝)', '「오늘 밤 운세 보실래요?」'], () => O('소라의 별점', 'starmap', '여우 수인 별점 견습생 소라가 별지도를 펼친다. 꼬리 끝이 별빛처럼 파랗게 빛난다.\n「제 별점 적중률은 50%예요! …동전 던지기랑 같다고 다들 그러는데, 그래도 50%예요!」', [
    { t: '운세를 본다', tag: '운 11', run: roll('운', 11, () => fin('bf_sora', '「오! 오늘 밤 당신 운은… 평균보다 1σ 위!」 정말로 발밑에서 동전이 반짝인다.', { gold: 5, status: { 축복: 3 } }), () => fin('bf_sora', '「음… 별이… 구름에 가렸네요. 결과 보류!」 결과 보류도 결과다.', {})) },
    { t: '「적중률을 검정해 보자. 몇 번 맞혔어?」', run: () => fin('bf_sora', '「스무 번 중에 열두 번이요!」\n「그럼 p = 0.5 귀무가설로는… 유의하지 않아. 아직 동전이랑 구별이 안 돼.」\n소라가 시무룩하다가 귀를 세운다. 「그럼 백 번 더 맞혀 볼게요! n을 키우면 되죠?」', { focus: 2, aff: 2 }) },
    { t: '같이 별을 센다', run: () => fin('bf_sora', '둘이 누워서 별을 셌다. 삼백까지 세다 소라가 잠들었다. 꼬리가 이불 대신 덮여 있다.', { heal: 6, aff: 1 }) }]), '별빛 아래 소라가 다가온다.') });

  // 10) 도도: 도토리 어디 묻었지 (숲)
  ADD({ key: 'bf_dodo_acorn', w: 2, place: ['forest'], run: () => come('bf_dodo', ['(사각사각)', '「어디였더라…」'], () => O('잊어버린 도토리', 'acorn', '다람쥐 수인 도도가 볼이 빵빵한 채 사방을 판다.\n「겨울 대비로 도토리 100개를 묻었는데요, 위치를 하나도 기억 못 해요!」\n파낸 구덩이가 벌써 스무 개. 도토리는 두 개.', [
    { t: '「지금까지 20번 파서 2개면, 성공률 약 10%야」', run: () => fin('bf_dodo', '「그럼 100개 다 찾으려면… 1000번?!」 도도가 기절할 뻔한다.\n「…근데 못 찾은 도토리는 나무가 된대요. 그럼 실패가 아니라 투자네요!」 긍정적인 표본이다.', { focus: 1, aff: 2 }) },
    { t: '같이 판다', tag: '운 11', run: roll('운', 11, () => fin('bf_dodo', '한 삽에 도토리 일곱 개! 그리고 누가 묻어 둔 동전 꾸러미까지.\n「형님 손은 황금 손이에요!」', { gold: 9, aff: 2 }), () => fin('bf_dodo', '판 자리에서 나온 건 지렁이 한 마리. 지렁이도 놀랐다.', { status: { 피로: 1 } })) },
    { t: '도토리 하나를 얻어 먹는다', run: () => fin('bf_dodo', '떫다. 매우 떫다. 도도가 웃는다. 「그건 작년 거예요!」', { hp: -1, aff: 1, status: { 고양: 1 } }) }]), '도도가 흙투성이로 다가온다.') });

  // 11) 하루: 동굴 · 던전 탐험 동아리 (꼬리표 원정)
  ADD({ key: 'kt_dungeon_trip', w: 1.6, place: ['cave', 'dungeon'], run: () => come('haru', ['「형니이임!」', '(메아리)'], () => T('haru',
    '어둠 속에서 익숙한 목소리. 하루가 횃불 대신 반딧불이 병을 들고 있다. 뒤에 레이와 모모가 손을 잡고 바들바들 떤다.\n「꼬리표 원정대예요! 던전의 「평균 깊이」를 재러 왔어요! …그런데 돌아가는 길을 몰라요!」', [
      { t: '출구까지 데려다준다', run: () => fin('haru', '셋이 꼬리로 당신 옷자락을 하나씩 잡고 따라온다. 출구 빛이 보이자 모모가 운다.\n하루: 「형님! 원정 보고서 공동 저자로 올릴게요!」 레이: 「…생명의 은인.」', { aff: 2, affs: { rei: 2, momo: 2 }, gold: 5 }) },
      { t: '「평균 깊이는 여러 지점에서 재야 해. 한 곳만 재면 안 돼」', run: () => fin('haru', '하루가 수첩을 본다. 「…저희 전부 입구에서만 쟀어요. 깊이 0미터.」\n레이: 「…평균 0.」 모모: 「아주 얕은 던전이네요 깡총!」\n…다시 재러 들어가려는 셋을 겨우 말렸다.', { focus: 2, aff: 1 }) },
      { t: '「무서우면 노래를 불러」', run: () => fin('haru', '셋이 꼬리표 동아리 노래를 부른다. 「♪ 분할표에 꼬리를 넣고~」 박쥐들이 다 도망갔다. 효과는 있었다.', { status: { 고양: 3 }, aff: 1 }) }]), '하루가 반딧불이 병을 흔들며 달려온다.') });

  // 12) 모모: 여관 당근 수프
  ADD({ key: 'kt_momo_soup', w: 1.6, place: ['tavern'], run: () => come('momo', ['「형님~!」', '(후루룩)'], () => O('당근 수프 사건', 'soup', '모모가 여관 구석에서 당근 수프 일곱 그릇을 앞에 두고 있다.\n「형님! 마르타 아줌마가 「한 그릇 평균 당근 3개」래서 확인 중이에요! 지금까지 세 보니까… 2, 3, 4, 3, 2, 4, 3!」', [
      { t: '「평균은 3이 맞네. 21 나누기 7」', run: () => fin('momo', '「와아! 아줌마는 정직하다깡총!」 모모가 마르타에게 엄지를 든다. 마르타가 국자로 엄지를 든다.\n모모가 한 그릇을 밀어 준다. 「형님 몫!」', { heal: 8, aff: 2 }) },
      { t: '「그래서 일곱 그릇 다 먹었어?」', run: () => fin('momo', '「…표본조사는 다 먹어야 하는 거 아니었어요?」 모모의 배가 둥글다.\n…다음엔 몇 숟갈만 떠도 된다고 알려 줬다.', { aff: 1, focus: 1 }) },
      { t: '수프값을 대신 낸다 (5골드)', run: () => S.gold < 5 ? fin('momo', '「괜찮아요 형님! 외상 달았어요!」 …마르타가 이쪽을 본다.') : fin('momo', '「히익, 형님 최고!」 모모가 당근 하나를 귀에 꽂아 준다. 장식인 것 같다.', { gold: -5, aff: 3 }) }]), '모모가 숟가락을 흔든다.') });

  // 13) 레이: 도서관에서 졸음
  ADD({ key: 'kt_rei_nap', w: 1.6, place: ['library'], run: () => come('rei', ['(쿨…)', '「…형님.」'], () => O('잠든 레이', 'books', '책상 위에 레이가 엎드려 자고 있다. 귀가 숨소리에 맞춰 까딱인다. 펼쳐진 책: 「t분포 입문」 3쪽.\n깨워 보니 레이가 눈을 비빈다. 「…자유도가… 자꾸 줄어들어서… 잠이 늘어나요.」', [
      { t: '「자유도는 n−1이야. 표본이 늘면 t분포가 정규분포에 가까워져」', run: () => fin('rei', '「…n이 크면… 정규분포.」 레이가 손바닥에 적는다. 「…형님 말은, 잠이 늘면 꿈이 정규분포에 가까워진다는…」\n「아니야.」\n「…네.」 꼬리가 살짝 흔들린다.', { focus: 2, aff: 2 }) },
      { t: '담요를 덮어 준다', run: () => fin('rei', '레이가 다시 잠든다. 잠꼬대로 「…H₀ 채택…」. 평화로운 기각역이다.\n일어난 뒤 책갈피 대신 쓰던 동전을 준다.', { aff: 2, gold: 3 }) },
      { t: '책을 같이 읽는다', tag: '지능 12', run: roll('지능', 12, () => fin('rei', '둘이 3쪽을 넘어 10쪽까지 읽었다. 레이 인생 최고 기록이다. 「…형님은 졸음을 기각해요.」', { aff: 3, focus: 1 }), () => fin('rei', '4쪽에서 둘 다 잠들었다. 사서가 담요 두 장을 덮어 주고 갔다.', { heal: 5, aff: 1 })) }]), '레이가 졸린 눈으로 손을 든다.') });

  // 14) 털갈이 시즌
  ADD({ key: 'kt_molting', w: 1.4, place: ['street', 'plaza'], run: () => come('haru', ['「에, 에취!」', '(털이 날린다)'], () => O('털갈이 시즌', 'furball', '바람이 불자 하얀 털뭉치가 눈처럼 날린다. 하루가 꼬리를 털 때마다 구름이 생긴다.\n「형님! 봄 털갈이예요! 동아리에서 「빠진 털 무게 분포」를 조사 중이에요! 에취!」\n당신 옷이 이미 반쯤 여우가 됐다.', [
      { t: '털을 모아 무게를 재 준다', run: () => fin('haru', '털뭉치 열 개의 무게를 쟀다. 대부분 비슷하고 하나만 엄청 크다. 「그건 레이 거예요. 레이는 한 번에 빠져요.」\n이상치를 찾았다. 털뭉치 하나를 기념품으로 받았다. 폭신하다.', { focus: 1, aff: 2, status: { 고양: 2 } }) },
      { t: '빗을 빌려준다', run: () => fin('haru', '「빗질이다!」 하루가 등을 내민다. 30초 만에 빗이 꼬리털에 파묻혔다. 빗은 돌아오지 않았다. 대신 하루가 쿠키를 준다.', { heal: 4, aff: 2 }) },
      { t: '재채기를 참는다', tag: '정신 12', run: roll('정신', 12, () => fin('haru', '꾹 참았다. 하루가 감탄한다. 「형님은 알레르기도 기각하시는구나!」', { aff: 1 }), () => fin('haru', '에취! 털구름이 두 배가 됐다. 지나가던 경비병이 눈사람이 됐다.', { status: { 혼란: 1 } })) }]), '털구름 속에서 하루가 손을 흔든다.') });

  // 15) 수인 달리기 시합 (내기) — 5명 · 6지선다
  ADD({ key: 'bf_race', w: 1.4, place: ['street', 'forest'], run: () => come('bf_tora', ['「준비—」', '「땅!!」', '(투다다다)'], () => {
    const R5 = [['토라', '호랑이', 8], ['콩이', '강아지', 5], ['하루', '여우', 4], ['도도', '다람쥐', 2], ['레이', '늑대', 1]];
    const tot = R5.reduce((a, r) => a + r[2], 0);
    const winner = () => { let r = Math.random() * tot; for (let i = 0; i < R5.length; i++) { r -= R5[i][2]; if (r <= 0) return i; } return 0; };
    const lines = ['토라가 결승선을 넘었다! 넘어서도 멈추지 못하고 담벼락을 뚫었다.', '콩이가 결승선 직전에 꼬리를 흔드느라 한 바퀴 돌았지만, 그래도 1등!', '하루가 「부장의 위엄!」을 외치며 1등. 외치느라 거의 졌다.', '도도가 볼에 도토리를 문 채로 1등. 가벼워서 빨랐다는 분석.', '레이가 이겼다. 다른 넷이 결승선 앞 나비를 쫓느라 멈췄다. 레이 본인이 제일 놀랐다.'];
    return Object.assign(O('수인 달리기 시합', 'flag', `출발선에 다섯이 웅크리고 있다. 심판은 모모. 「형님도 한 명 골라 걸어 보세요! 2골드!」\n지난 20번 기록: ${R5.map(r => `${r[0]} ${r[2]}승`).join(' · ')}`, R5.map((r, i) => ({ t: `${r[0]} (${r[1]})`, tag: `${r[2]}/20 · 배당 ×${Math.max(2, Math.round(tot / r[2]))}`, run: () => {
      if (S.gold < 2) return fin('momo', '「형님 지갑이 0이에요 깡총! 응원만 하세요!」');
      const w = winner(), pay = 2 * Math.max(2, Math.round(tot / r[2]));
      return fin(w === i ? 'momo' : '수인 달리기 시합', `${lines[w]}\n${w === i ? `🎉 적중! ${pay}골드!` : `…꽝. 지난 기록으로는 토라가 제일 유력했다(8/20 = 40%). 그게 꼭 이긴다는 뜻은 아니지만.`}`, w === i ? { gold: pay - 2 } : { gold: -2 }, 'happy', 'flag');
    } })).concat([{ t: '구경만 한다', run: () => { const w = winner(); return fin('수인 달리기 시합', lines[w] + '\n…걸었으면 좋았을 텐데. 아니, 안 걸어서 다행일지도.', {}, null, 'flag'); } }])), { many: true });
  }, '출발선 앞에서 토라가 손짓한다.') });

  // 16) 귀 쫑긋 대결
  ADD({ key: 'kt_ears', w: 1.2, place: ['street', 'plaza', 'forest', 'tavern'], run: () => come('rei', ['「…형님, 심판 해 주세요.」'], () => O('귀 쫑긋 대결', 'ear', '하루와 레이가 귀를 세우고 마주 서 있다.\n하루: 「누가 더 먼 소리를 듣나 대결이에요! 저는 저기 빵집 오븐 소리 들려요!」\n레이: 「…저는 형님 심장 소리. 지금 조금 빨라요.」', [
      { t: '「둘 다 열 번씩 해서 평균을 비교하자」', run: () => fin('rei', '열 번씩 했다. 하루 평균 87m, 레이 평균 85m. 하루가 환호하려는 순간—\n「차이가 표준오차보다 작아. 유의하지 않아.」\n둘 다 귀가 동시에 접혔다. 그리고 동시에 「무승부!」를 외치며 안긴다.', { focus: 2, affs: { haru: 1, rei: 1 } }) },
      { t: '「하루 승!」', run: () => fin('haru', '「와아아!」 하루가 꼬리를 휘두른다. 레이: 「…」 3초 뒤. 「…심장 소리 듣는 게 더 어려운데.」', { aff: 2, affs: { rei: -1 } }) },
      { t: '「레이 승!」', run: () => fin('rei', '레이의 귀가 새빨개진다. 「…감사합니다.」 하루가 다시 하자고 조른다. 열 판 더 했다.', { aff: 2, affs: { haru: -1 } }) }]), '레이가 소매를 잡아당긴다.') });

  // 17) 비 맞은 수인들 몸 털기
  ADD({ key: 'kt_shake', w: 1.2, place: ['street', 'plaza', 'forest'], run: () => come('bf_kong', ['(뚝뚝)', '「으으 추워…」'], () => O('물벼락', 'water', '소나기를 쫄딱 맞은 콩이와 토라가 처마 밑으로 뛰어든다. 바로 당신 옆에.\n두 사람이 동시에 몸을 부르르 턴다.', [
      { t: '피한다', tag: '민첩 13', run: roll('민첩', 13, () => fin('bf_kong', '휙! 물방울이 전부 빗나갔다. 콩이가 감탄한다. 「형님 반응속도 상위 5%!」', { aff: 1 }), () => fin('bf_kong', '정통으로 맞았다. 셋 다 젖었다. 셋 다 웃었다. 콩이가 수건을 준다.', { status: { 피로: 1, 고양: 2 }, aff: 2 })) },
      { t: '수건을 꺼내 닦아 준다', run: () => fin('bf_tora', '토라가 눈을 감고 머리를 내민다. 콩이도 줄을 선다. 수건이 두 장이 필요했다.\n「형님 손은 따뜻해요…」', { affs: { bf_kong: 2 }, aff: 2, heal: 2 }) },
      { t: '「털에 머금은 물의 양은 털 길이에 비례할까?」', run: () => fin('bf_kong', '셋이 비를 보며 진지하게 토론했다. 결론: 표본이 둘뿐이라 모른다. 비가 그쳤다.', { focus: 1 }) }]), '흠뻑 젖은 콩이가 뛰어온다.') });

  // 18) 꼬리표 설문조사 (편향 표본)
  ADD({ key: 'kt_survey', w: 1.4, place: ['street', 'plaza', 'tavern', 'shop'], run: () => come('haru', ['「설문조사 해 주세요!」'], () => O('꼬리표 설문조사', 'clipboard', '하루가 설문지를 들이민다.\n「「벨레스타 시민 90%는 꼬리를 좋아한다!」 이걸 증명하는 중이에요! 지금까지 응답자 열 명 중 아홉 명이 좋아한대요!」\n「…응답자 누구였어?」\n「동아리 부원이랑 수인 친구들이요!」', [
      { t: '「그건 표본이 편향됐어. 무작위로 골라야 해」', run: () => fin('haru', '「헉… 수인만 물어봤으니까 당연히 꼬리 좋아하겠네요?!」 하루가 설문지를 찢으려다 멈춘다.\n「그럼 형님이 첫 무작위 응답자! 꼬리 좋아하세요?」', { focus: 2, aff: 2 }) },
      { t: '「좋아해」라고 응답한다', run: () => fin('haru', '「10명 중 10명! 100%!」 하루가 광장으로 뛰어가 외친다. …편향된 표본에 한 표를 보탰다.', { aff: 2, status: { 죄책감: 2 } }) },
      { t: '「싫어해」라고 응답한다', run: () => fin('haru', '하루의 귀와 꼬리가 동시에 내려간다. 「…그래도 정직한 응답 감사합니다. 90.9%예요.」', { aff: -1, focus: 1 }, 'sad') }]), '하루가 설문지를 흔든다.') });

  // 19) 누리 vs 토라 다툼 (중재)
  ADD({ key: 'bf_dispute', w: 1.2, place: ['street', 'plaza', 'shop'], run: () => come('bf_nuri', ['「내 거라니까!」', '「아니라니까요!」'], () => O('생선 한 마리 분쟁', 'scale', '누리와 토라가 생선 한 마리를 양쪽에서 잡고 있다.\n토라: 「제가 먼저 봤어요!」 누리: 「제가 먼저 냄새 맡았거든?」\n둘이 동시에 당신을 본다. 「판결해 주세요!」', [
      { t: '「동전 던져서 정하자. 공정하게 1/2씩」', run: () => { const h = Math.random() < .5; return fin(h ? 'bf_tora' : 'bf_nuri', `동전이 ${h ? '앞면' : '뒷면'}. ${h ? '토라' : '누리'}의 승.\n진 쪽도 「…공정했으니까」 하고 순순히 물러난다. 둘이 반씩 나눠 먹기로 했다. 결국 동전은 왜 던졌나.`, { focus: 1, affs: { bf_tora: 1, bf_nuri: 1 } }); } },
      { t: '「증거가 없으면 원래 주인(생선 가게)에게」', tag: '설득 12', run: roll('설득', 12, () => fin('bf_nuri', '둘이 동시에 굳는다. …생선 가게 주인이 저쪽에서 달려오고 있다. 둘은 생선을 당신 손에 쥐여 주고 사라졌다. 가게 주인이 고맙다며 반을 준다.', { item: 'bread', gold: 4 }, 'surprise'), () => fin('bf_tora', '「그럼 생선이 불쌍하잖아요!」 논리가 이상한데 반박을 못 했다.', {})) },
      { t: '「내가 먹을게」', run: () => fin('bf_tora', '둘이 동시에 하악질을 한다. 도망쳤다. 생선 냄새가 옷에 뱄다.', { hp: -1 }, 'angry') }]), '누리와 토라가 다투며 다가온다.') });

  // 20) 미오의 재단: 꼬리 구멍 바지
  ADD({ key: 'bf_mio_tail', w: 1, place: ['shop', 'tavern', 'street'], run: () => come('bf_mio', ['(사각사각)', '「잠깐만요.」'], () => O('꼬리 구멍 위치', 'comb', '미오가 줄자를 목에 걸고 당신 엉덩이 쪽을 빤히 본다.\n「수인용 바지는 꼬리 구멍 위치를 평균으로 뚫어요. 그런데 평균에 딱 맞는 수인이 한 명도 없어요. 이상하죠?」', [
      { t: '「평균은 대표값일 뿐, 실제 누군가의 값이 아닐 수 있어」', run: () => fin('bf_mio', '미오의 꼬리가 물음표 모양이 된다. 「…그럼 구멍을 조절식으로 만들면 되겠네요.」\n그 자리에서 디자인을 그린다. 「특허 내면 지분 1% 드릴게요.」', { focus: 2, aff: 2 }) },
      { t: '「나는 꼬리가 없는데?」', run: () => fin('bf_mio', '「…알아요. 그냥 보고 있었어요.」 미오가 아무렇지 않게 떠난다. 아무렇지 않은 게 더 무섭다.', { status: { 혼란: 1 } }) }]), '미오가 줄자를 들고 다가온다.') });

  // ======================================================================
  // 🌑 중2병 카게로우 · 😎 밈 말투 제이
  // ======================================================================
  ADD({ key: 'ch_arm', w: 1.8, place: ['street', 'plaza', 'forest'], run: () => come('ch_kage', ['(망토 펄럭)', '「크큭…」'], () => T('ch_kage',
    '검은 망토 소년이 골목 그림자에서 천천히 걸어 나온다. 오른팔에 붕대가 칭칭. 한쪽 눈을 손으로 가린다.\n「크큭… 물러서라, 인간. 내 오른팔에 봉인된 흑염룡이… 너의 표준편차에 반응하고 있다…!」\n붕대 끝이 풀려 바람에 날린다. 본인이 급하게 다시 감는다.', [
      { t: '「크윽… 나의 사안(邪眼)도 반응한다…!」 맞장구친다', tag: '설득 11', run: roll('설득', 11, () => fin('ch_kage', '카게로우의 눈이 반짝인다. 「…설마, 같은 「어둠의 표본」인가.」\n그가 망토 안에서 검은 종이를 꺼낸다. 「흑염의 계약서다. 서명하면… 매달 1골드를 받는다.」 …받는 쪽이 당신이다.', { gold: 6, aff: 2 }, 'happy'), () => fin('ch_kage', '연기가 어설펐다. 카게로우가 실망한 듯 고개를 돌린다. 「…아직 각성하지 못했군. 언젠가 다시 만나자.」 귀가 빨갛다.', { aff: 1 })) },
      { t: '「3σ 너머가 보인다며? 그 바깥은 몇 퍼센트야?」', run: () => fin('ch_kage', '「…크큭, 그건… 0.3퍼센트. 선택받은 자들만의 영역이지.」\n「응, 양쪽 합쳐서 약 0.3%. 그건 이상치일 뿐이야.」\n「…이상치. 좋은 울림이다.」 카게로우가 수첩에 「이상치(아웃라이어)」라고 쓰고 별표를 세 개 친다.', { focus: 2, aff: 1 }) },
      { t: '붕대를 다시 감아 준다', run: () => fin('ch_kage', '붕대 아래는… 모기 물린 자국이었다. 꽤 많이.\n「…본 것은 잊어라. 이건 봉인의 각인이다.」 목소리가 떨린다. 연고를 발라 주자 작게 「…고맙다」.', { aff: 2, heal: 2 }) }], 'sly'), '그림자 속에서 카게로우가 걸어 나온다.') });

  ADD({ key: 'ch_skill', w: 1.4, place: ['tavern', 'library', 'street', 'plaza'], run: () => come('ch_kage', ['「…거기 너.」'], () => T('ch_kage',
    '카게로우가 탁자에 노트를 쾅 내려놓는다. 표지: 「흑염전서 제7권 (극비)」.\n「궁극기의 이름이 정해지지 않았다. 이름 없는 기술은 발동하지 않는 법… 네가 지어라.」\n노트 안에는 필살기 이름이 213개 지워져 있다.', [
      { t: '「흑염 · 표준정규 붕괴파(Z-Breaker)」', run: () => fin('ch_kage', '카게로우가 숨을 멈춘다. 「…Z. 표준화된 어둠.」 망토를 휙 젖힌다. 「채택이다!」\n…그가 처음으로 노트의 지워지지 않은 줄을 하나 만들었다.', { aff: 3, status: { 고양: 2 } }, 'happy') },
      { t: '「기각역 개방 · 알파 오메가」', run: () => fin('ch_kage', '「유의수준 α에서… 오메가까지…」 카게로우가 진지하게 연습 자세를 잡는다. 「그런데 오메가는 통계 기호인가?」\n「아니.」\n「…그래도 멋있으니까 둔다.」', { aff: 2, focus: 1 }) },
      { t: '「그냥 「하품」 어때」', run: () => fin('ch_kage', '「…하품.」 카게로우가 노트에 적었다가, 한참 보다가, 조용히 214번째 줄을 긋는다. 「…너는 아직 어둠을 모른다.」', { aff: -1 }, 'angry') }], 'neutral'), '카게로우가 노트를 들고 다가온다.') });

  ADD({ key: 'ch_dungeon', w: 1.4, place: ['dungeon', 'cave'], run: () => come('ch_kage', ['「크큭… 드디어 왔다…」', '(덜덜)'], () => T('ch_kage',
    '어둠 속에서 카게로우가 벽에 등을 붙이고 서 있다.\n「여기가… 내 흑염이 공명하는 성역… 크큭…」\n그때 박쥐 한 마리가 지나간다. 「끼아아악!!」 카게로우가 당신 뒤로 숨는다. 망토가 당신 소매를 꽉 쥐고 있다.', [
      { t: '「…무서우면 같이 가자」', run: () => fin('ch_kage', '「무, 무섭지 않다! 너를 호위하는 것뿐이다!」 출구까지 소매를 놓지 않았다.\n헤어질 때 그가 작게 말한다. 「…오늘 일은 「흑염전서」에 적지 않겠다. 그게 우리의 계약이다.」', { aff: 3, gold: 4 }) },
      { t: '「박쥐 한 마리 나올 확률이 몇이었는데 그렇게 놀라?」', run: () => fin('ch_kage', '「…높았다. 동굴이니까.」 정답이다. 그는 놀랄 만했다. 당신이 조금 미안해졌다.', { focus: 1, aff: 1 }) },
      { t: '「흑염룡한테 쫓아 달라고 해」', run: () => fin('ch_kage', '카게로우가 오른팔을 들고 외친다. 「깨어나라, 흑염룡!」\n…박쥐가 돌아와 그의 머리에 앉았다. 둘 다 그대로 굳었다.', { status: { 고양: 3 } }) }], 'surprise'), '카게로우가 벽에 붙어 떨고 있다.') });

  ADD({ key: 'jj_yoi', w: 1.8, place: ['street', 'plaza'], run: () => come('ch_jei', ['「요오오이~!」', '(셀카봉 휙)'], () => T('ch_jei',
    '노란 머리에 모자를 거꾸로 쓴 청년이 미끄러지듯 다가온다.\n「요오오이~ 형 폼 미쳤다 ㄹㅇ. 나 제이. 지금 「정규분포 챌린지」 찍는 중인데 형 한 번만 같이 가자 제발~」\n「종 모양으로 팔 올렸다 내리면 끝이야. 쉬움 그 자체. 갓벽.」', [
      { t: '같이 찍는다', tag: '민첩 10', run: roll('민첩', 10, () => fin('ch_jei', '팔이 완벽한 종 모양을 그렸다. 「와 미쳤다 미쳤다. 이건 알고리즘 탄다. 형 그냥 레전드임.」\n조회수 수익이라며 동전을 나눠 준다.', { gold: 6, aff: 2, status: { 고양: 2 } }), () => fin('ch_jei', '팔이 한쪽으로 치우쳤다. 「어… 형 이거 오른쪽으로 꼬리 긴데? 왜도 챌린지로 하자. 이것도 킹받아서 뜸 ㄹㅇ.」', { aff: 1 })) },
      { t: '「조회수 평균이 몇인데?」', run: () => fin('ch_jei', '「평균 만 회! …인데 영상 하나가 백만이고 나머지 아흔아홉 개는 백 회쯤?」\n「그럼 중앙값은 백이네.」\n「…형 그거 말하면 나 울어. 진짜 울어. 제제이야…」', { focus: 2, aff: 1 }, 'sad') },
      { t: '「요오오이~」로 받아친다', run: () => fin('ch_jei', '「요오오오오이~!!」 제이가 두 배로 받아친다. 지나가던 경비병까지 「…요이」.\n광장에 묘한 연대감이 생겼다.', { status: { 고양: 3 }, aff: 2 }) }]), '제이가 셀카봉을 흔들며 미끄러져 온다.') });

  ADD({ key: 'jj_streak', w: 1.6, place: ['street', 'plaza', 'tavern', 'shop'], run: () => come('ch_jei', ['「제제이야~」', '(짤랑)'], () => O('제이의 연승 동전', 'coin', '제이가 동전을 튕기며 다가온다.\n「형, 나 지금 앞면 여섯 번 연속 맞힘. 이 정도면 손에 신 들린 거 맞냐고. 이번에도 앞면 간다. 폼은 일시적이어도 클래스는 영원하다 이거야.」\n그가 전 재산을 걸 기세다.', [
      { t: '「동전은 기억 못 해. 다음도 1/2야」', tag: '설득 11', run: roll('설득', 11, () => fin('ch_jei', '「…아 ㄹㅇ? 독립시행?」 제이가 동전을 주머니에 넣는다. 「형 덕분에 내 지갑 살았다. 이건 찐이다.」\n밥값이라며 동전 하나를 준다.', { gold: 4, aff: 2, focus: 1 }), () => fin('ch_jei', '「에이 형 몰라~ 흐름이라는 게 있어.」 …뒷면. 「…제제이야…」', { aff: 1 }, 'sad')) },
      { t: '나도 앞면에 2골드', tag: '운 11', run: () => { if (S.gold < 2) return fin('ch_jei', '「형 지갑 텅장이네 ㅋㅋ 응원만 해 줘.」'); const r = check('운', 11); const t = fin('ch_jei', r.ok ? '앞면! 둘이 하이파이브. 「요오오이~!」 …그래도 이건 1/2였다는 걸 당신은 안다.' : '뒷면. 둘이 같이 하늘을 본다. 「…킹받네.」', r.ok ? { gold: 2 } : { gold: -2 }); t.roll = r.line; return t; } },
      { t: '「여섯 번 연속 맞힐 확률은 1/64. 근데 일곱 번째는 그냥 1/2」', run: () => fin('ch_jei', '「…잠깐 형 그거 너무 정확해서 무서운데?」 제이가 메모장에 「1/64 → 그다음 1/2」 적는다. 「이거 쇼츠로 찍으면 떡상각이다.」', { focus: 1, aff: 1 }) }]), '제이가 동전을 튕기며 다가온다.') });

  ADD({ key: 'jj_vs_kage', w: 1.2, place: ['street', 'plaza', 'forest'], run: () => come('ch_jei', ['「어 형!」', '「…크큭.」'], () => T('ch_jei',
    '제이와 카게로우가 골목 한가운데서 마주쳤다.\n제이: 「와 망토 폼 미쳤다. 형 그거 어디서 삼? ㄹㅇ 궁금.」\n카게로우: 「…이건 파는 물건이 아니다. 어둠이 스스로 나를 골랐을 뿐…」\n제이: 「요오오이~ 컨셉 장인이네.」 카게로우: 「컨셉이 아니다!!」\n둘이 동시에 당신을 본다.', [
      { t: '「둘 다 멋있어. 장르가 다를 뿐이야」', tag: '설득 12', run: roll('설득', 12, () => fin('ch_jei', '제이: 「…형 말 맞네. 어둠 장르 VS 밈 장르.」 카게로우: 「…같은 이상치였던 건가.」\n둘이 어색하게 주먹을 맞댄다. 「흑염 요이…」 「…요이.」', { aff: 2, affs: { ch_kage: 2 }, status: { 고양: 2 } }), () => fin('ch_kage', '「장르로 묶지 마라!」 「장르 맞는데?」 싸움이 길어졌다. 당신은 몰래 빠져나왔다.', {})) },
      { t: '제이 편을 든다', run: () => fin('ch_jei', '「역시 형은 알잖아~」 카게로우가 망토로 얼굴을 가리고 사라진다. 「…기억해 두겠다.」', { aff: 2, affs: { ch_kage: -1 } }) },
      { t: '카게로우 편을 든다', run: () => fin('ch_kage', '「…크큭. 역시 너는 어둠의 동지.」 제이: 「아 형 배신 ㄹㅇ…」 그래도 제이가 사진은 찍어 간다.', { aff: 2, affs: { ch_jei: -1 } }) }]), '골목 한가운데 두 사람이 마주 서 있다.') });

  // ======================================================================
  // ⚖ 보완 이벤트 — 모자란 걸 메워 준다 (조건이 맞을 때만, 그때는 잘 뜬다)
  // ======================================================================
  const STATS6 = ['힘', '민첩', '지능', '정신', '설득', '운'];
  const cd = k => { S.compCD = S.compCD || {}; return (S.compCD[k] || 0) <= (S.steps || 0); };
  function statInfo() {
    const v = STATS6.map(k => S.stats[k] || 5), avg = v.reduce((a, b) => a + b, 0) / 6;
    let lo = 0, hi = 0; v.forEach((x, i) => { if (x < v[lo]) lo = i; if (x > v[hi]) hi = i; });
    return { avg, lo: STATS6[lo], loV: v[lo], hi: STATS6[hi], hiV: v[hi] };
  }
  const STAT_HINT = { 힘: '상자를 밀고 무거운 걸 드는', 민첩: '피하고 붙잡는', 지능: '계산하고 추정하는', 정신: '버티고 집중하는', 설득: '말로 풀어내는', 운: '운에 맡기는' };
  function unreadLesson() { try { return learnOrder().find(id => LESSONS[id] && !S.read[id]) || Object.keys(LESSONS).find(id => !S.read[id]) || null; } catch (e) { return null; } }
  function signsLow() { const read = Object.keys(S.read || {}).length, exp = 2 + Math.floor((S.steps || 0) / 220); return read + 2 < exp && !!unreadLesson(); }
  function auraOwned() { const w = wardrobe(); return COSTUMES.filter(c => c.type === 'aura' && w[c.id]); }
  function auraLow() { return (S.steps || 0) > 300 && auraOwned().length <= 1 && COSTUMES.some(c => c.type === 'aura' && !wardrobe()[c.id]); }
  function lowStat() { const s = statInfo(); return (s.loV <= s.avg - 2.5 || s.loV <= 4) ? s : null; }
  function highStat() { const s = statInfo(); return (s.hiV >= s.avg + 4 && s.hiV - s.loV >= 6) ? s : null; }

  // 표지판을 덜 모았을 때: 콩이가 「떨어진 표지판 조각」을 배달
  ADD({ key: 'comp_sign', compKey: 'sign', compGap: 260, w: 0, comp: () => cd('sign') && signsLow(), compW: 7, place: ['street', 'plaza', 'forest', 'cave', 'dungeon', 'tavern', 'library', 'shop', 'temple', 'room'],
    run: () => come('bf_kong', ['「배달이요—!」', '(헉헉)'], () => {
      const id = unreadLesson(); if (!id) return fin('bf_kong', '「…어라, 배달할 게 없네요. 형님은 이미 다 읽으셨구나!」', {});
      const L = LESSONS[id];
      return T('bf_kong', `강아지 수인 우편배달부 콩이가 숨을 헐떡이며 판자 조각을 내민다.\n「형님 앞으로 온 배달이요! 바람에 떨어져 나온 표지판 조각인데요, 「아직 안 읽은 사람에게 전해 주세요」라고 써 있었어요!」\n조각 위쪽에 「${esc(L.t)}」라고 새겨져 있다.\n<span class="ex">📮 아직 못 읽은 표지판 내용을 지금 바로 읽을 수 있다. 도감에도 기록된다.</span>`, [
        { t: '받아서 읽는다', tag: '📖 도감 +1', run: () => { const t = lessonTurn(id); if (t) { t.svg = pixHTML('sign', '표지판 조각'); t.sub = '콩이가 배달한 표지판 조각 · ' + (t.sub || ''); } return t; } },
        { t: '콩이에게 배달비를 준다 (2골드) 그리고 읽는다', run: () => { const f = S.gold >= 2 ? applyFx({ gold: -2, aff: 2 }, 'bf_kong') : []; const t = lessonTurn(id); if (t) { t.svg = pixHTML('sign', '표지판 조각'); t.fx = f.concat(t.fx || []); } return t; } }]);
    }, '우편 가방을 멘 콩이가 달려온다.') });

  // 오라를 덜 모았을 때: 미오의 오라 재단
  ADD({ key: 'comp_aura', compKey: 'aura', compGap: 500, w: 0, comp: () => cd('aura') && auraLow(), compW: 5, place: ['street', 'plaza', 'tavern', 'shop', 'forest', 'library'],
    run: () => come('bf_mio', ['(사각사각)', '「…거기, 잠깐.」'], () => {
      const miss = COSTUMES.filter(c => c.type === 'aura' && !wardrobe()[c.id]);
      const pickA = miss.filter(c => !c.silly).length ? miss.filter(c => !c.silly) : miss;
      const a = rnd(pickA), b = rnd(miss.filter(c => c !== a)) || a;
      const give = c => { wardrobe()[c.id] = true; try { save(); } catch (e) {} return `✨ ${c.e} ${c.n} 획득! (가방 → 옷장에서 장착)`; };
      return T('bf_mio', `고양이 수인 재단사 미오가 당신 주위를 한 바퀴 돈다. 코를 킁킁.\n「…당신, 오라가 너무 밋밋해요. 몸에 아무것도 안 피어나잖아요. 재단사로서 못 참겠어요.」\n그녀가 반짝이는 천 두 장을 펼친다. 「하나 골라요. 오늘은 공짜. 대신 문제 하나 맞히면 둘 다.」`, [
        { t: `${a.e} ${a.n}을(를) 받는다`, run: () => addFx(fin('bf_mio', `미오가 천을 당신 어깨에 두르고 실로 꿰맨다. 바늘이 안 보일 만큼 빠르다.\n「${a.d}」\n「…어울리네요. 다음에 또 밋밋하면 혼나요.」`, { aff: 1 }), [give(a)]) },
        { t: '문제를 맞히고 둘 다 받는다', tag: '📝 정답 시 오라 2개', run: () => quizTurn({ who: 'bf_mio', casual: true, ch: 0, head: '「재단은 치수, 치수는 통계. 이 정도는 알아야죠.」', after: (ok, q) => { const t = fin('bf_mio', ok ? '「…정답. 둘 다 가져가요. 대신 자랑하고 다니세요. 미오 작품이라고.」' : `「아깝네요. 그래도 약속은 하나.」\n<span class="ex">해설: ${esc(q.ex)}</span>`, { aff: ok ? 2 : 1 }); return addFx(t, ok && b !== a ? [give(a), give(b)] : [give(a)]); } }) }]);
    }, '미오가 줄자를 휘감으며 다가온다.') });

  // 능력치 하나가 너무 낮을 때: 가로 교관의 특훈
  ADD({ key: 'comp_lowstat', compKey: 'lowstat', compGap: 420, w: 0, comp: () => cd('lowstat') && !!lowStat(), compW: 5, place: ['street', 'plaza', 'forest', 'cave', 'dungeon', 'tavern'],
    run: () => come('bf_garo', ['(철컥)', '「거기 서라, 신참.」'], () => {
      const s = lowStat(); if (!s) return fin('bf_garo', '「…괜찮아졌군. 가라.」', {}, 'neutral');
      const drills = { 힘: '모래주머니 든 채로 계단 오르기', 민첩: '떨어지는 나뭇잎 붙잡기', 지능: '눈 감고 표본평균 암산하기', 정신: '박쥐 떼 속에서 숨 고르기', 설득: '벽을 보고 귀무가설 변론하기', 운: '동전 백 번 던지고 웃기' };
      return T('bf_garo', `늙은 늑대 수인 가로가 당신을 위아래로 훑는다.\n「네 ${s.lo}은(는) ${s.loV}. 평균 ${s.avg.toFixed(1)}에서 한참 아래다. 분포가 한쪽으로 꺼져 있어. 그런 놈은 거기부터 무너진다.」\n「…오늘 하루만 봐 주지. 특훈이다. ${drills[s.lo]}.」\n<span class="ex">💡 ${s.lo}은(는) ${STAT_HINT[s.lo]} 선택지에 쓰인다. 특훈을 마치면 ${s.lo}이(가) 영구히 오른다.</span>`, [
        { t: `특훈을 받는다 (${s.lo} +1)`, run: () => addFx(fin('bf_garo', `숨이 턱까지 찼다. 가로가 처음으로 귀를 세우고 고개를 끄덕인다.\n「…됐다. 약한 데를 메우는 게 강해지는 지름길이다. 평균이 아니라 분산을 줄여라.」`, { status: { 피로: 2 }, aff: 2 }, 'neutral'), [statUp(s.lo, 1)]) },
        { t: '특훈 + 한 번 더 (HP −4, 확률로 +2)', tag: '정신 11', run: roll('정신', 11, () => addFx(fin('bf_garo', '「…독한 놈이군.」 가로가 웃는 걸 처음 봤다. 송곳니가 하나 없다.', { hp: -4, aff: 3 }, 'happy'), [statUp(s.lo, 2)]), () => addFx(fin('bf_garo', '두 번째 세트에서 쓰러졌다. 가로가 물을 끼얹는다. 「욕심은 다음에.」', { hp: -4, aff: 1 }, 'neutral'), [statUp(s.lo, 1)])) },
        { t: '「다음에 할게요」', run: () => fin('bf_garo', '「…약점은 기다려 주지 않는다.」 가로가 어둠 속으로 사라진다.', {}, 'neutral') }], 'neutral');
    }, '가로가 팔짱을 끼고 길을 막는다.') });

  // 능력치 하나만 너무 높을 때: 소라의 「균형 별점」 — 높은 능력치를 써서 낮은 쪽을 끌어올린다
  ADD({ key: 'comp_highstat', compKey: 'highstat', compGap: 520, w: 0, comp: () => cd('highstat') && !!highStat(), compW: 4, place: ['street', 'plaza', 'forest', 'tavern', 'library', 'temple'],
    run: () => come('bf_sora', ['(반짝)', '「어머, 별이 한쪽으로 쏠렸어요!」'], () => {
      const s = highStat(); if (!s) return fin('bf_sora', '「…별자리가 고르게 돌아왔네요!」', {});
      return O('균형의 별점', 'starmap', `여우 수인 별점 견습생 소라가 별지도와 당신 얼굴을 번갈아 본다.\n「당신 별자리, ${s.hi}(${s.hiV}) 별만 엄청 밝고 ${s.lo}(${s.loV}) 별은 꺼져 가요! 오른쪽으로 길게 치우친 분포예요!」\n「밝은 별빛을 조금 나눠 주면, 꺼진 별이 살아나요. 대신 밝은 별은 조금 흐려지고요.」\n<span class="ex">⚖ ${s.hi} −1 → ${s.lo} +2. 능력치 합은 오히려 1 늘어난다.</span>`, [
        { t: `별빛을 나눈다 (${s.hi} −1 · ${s.lo} +2)`, run: () => addFx(fin('bf_sora', `소라가 꼬리로 별지도를 쓸어내린다. 몸 한쪽이 가벼워지고, 다른 쪽에 불이 켜진다.\n「분산이 줄었어요! 이제 어느 판정이 와도 덜 무서울 거예요.」`, { aff: 2 }), [statUp(s.hi, -1), statUp(s.lo, 2)]) },
        { t: `${s.hi}을(를) 자랑한다`, run: () => fin('bf_sora', `「멋있긴 해요! 하지만 ${s.lo} 판정이 오면…」 소라가 손가락으로 X를 그린다. 「…그날 별점은 흉이에요.」`, { status: { 고양: 2 } }) },
        { t: '「흐리게는 말고, 꺼진 별만 살려 줘」', tag: '설득 13', run: roll('설득', 13, () => addFx(fin('bf_sora', '「…특별히요! 오늘 제 별점 적중률 기념!」 소라가 별가루를 한 줌 뿌린다.', { aff: 1 }), [statUp(s.lo, 1)]), () => fin('bf_sora', '「별은 공짜가 아니에요~」 소라가 혀를 쏙 내민다.', {})) }]);
    }, '소라가 별지도를 펼치며 다가온다.') });

  // HP가 바닥일 때: 토라의 생선구이 (던전 · 동굴에서 특히)
  ADD({ key: 'comp_hp', compKey: 'hp', compGap: 260, w: 0, comp: () => cd('hp') && S.hp <= Math.max(6, S.maxHp * .3) && !(S.items.potion > 0), compW: 4, place: ['dungeon', 'cave', 'forest', 'street'],
    run: () => come('bf_tora', ['(지글지글)', '「형님, 얼굴이 하얘요!」'], () => O('토라의 생선구이', 'pie', '토라가 등짐에서 작은 화로를 꺼내 생선을 굽는다. 냄새만으로 HP가 오르는 기분이다.\n「짐꾼은 언제나 비상식량을 들고 다녀요! 형님 HP가 평균보다 2σ 아래라서요!」', [
      { t: '감사히 먹는다', run: () => fin('bf_tora', '뜨겁고 짭짤하다. 몸에 힘이 돈다. 토라가 뿌듯하게 꼬리를 흔든다.', { heal: 14, aff: 2 }) },
      { t: '반을 나눠 먹는다', run: () => fin('bf_tora', '둘이 쪼그려 앉아 생선을 나눴다. 「같이 먹으면 맛이 두 배예요. 기댓값이요!」 …그건 기댓값이 아니다.', { heal: 8, aff: 3 }) }]), '토라가 화로를 들고 뛰어온다.') });

  // ======================================================================
  // 🏠 장소 맞춤 돌발 이벤트 (사람 없이 · 사물 도트 그림)
  // ======================================================================
  // 여관: 팔씨름
  ADD({ key: 'pl_arm', w: 2, place: ['tavern'], run: () => pop(['쾅!', '「한 판 붙자!」'], () => O('여관 팔씨름', 'cup', '탁자 위에 팔꿈치가 쾅. 덩치 큰 손님이 당신을 지목한다.\n「이 여관 팔씨름 승률표 봤나? 내가 47승 3패다!」\n벽에 분필로 적힌 표: 47 / 50.', [
    { t: '맞붙는다', tag: '힘 14', run: roll('힘', 14, () => fin('여관 팔씨름', '쾅! 손님 손등이 탁자에 닿았다. 여관이 뒤집어진다. 승률표가 47/51로 고쳐진다.', { gold: 10, status: { 고양: 3 } }, null, 'cup'), () => fin('여관 팔씨름', '1초 만에 졌다. 승률표가 48/51. 당신 이름 옆에 「표본 +1」.', { hp: -1 }, null, 'cup')) },
    { t: '「50판은 다 같은 상대였나요?」', tag: '설득 11', run: roll('설득', 11, () => fin('여관 팔씨름', '손님이 멈칫한다. 「…47승은 다 우리 동생이었는데.」 여관이 웃음바다가 된다. 손님이 머쓱해서 한 잔 산다.', { heal: 5, focus: 1 }, null, 'cup'), () => fin('여관 팔씨름', '「상관없어!」 결국 팔씨름을 했고 졌다.', { hp: -1 }, null, 'cup')) },
    { t: '응원만 한다', run: () => fin('여관 팔씨름', '다른 손님이 도전했다가 날아갔다. 맥주 거품이 머리에 튀었다.', { status: { 고양: 1 } }, null, 'cup') }]), 3) });
  // 여관 · 길드: 의뢰판 바람
  ADD({ key: 'pl_board', w: 1.5, place: ['tavern'], run: () => pop(['펄럭!', '(종이 날리는 소리)'], () => O('날아간 의뢰서', 'note', '문이 열리며 바람이 들이친다. 의뢰판의 종이들이 날린다. 하나가 발밑에 떨어진다.\n「급구: 주사위 공정성 감정. 600번 굴려서 각 눈이 몇 번?」', [
    { t: '「기대도수는 각 100번」이라고 적어 붙인다', run: () => fin('날아간 의뢰서', '의뢰인이 감탄하며 착수금을 줬다. 「나머지는 χ² 검정으로 해 주시면…」 나머지는 다음에.', { gold: 6, focus: 1 }, null, 'note') },
    { t: '도로 의뢰판에 꽂는다', run: () => fin('날아간 의뢰서', '착한 일. 접수원이 엄지를 든다.', { status: { 고양: 1 } }, null, 'note') }]), 0) });
  // 도서관: 쉿!
  ADD({ key: 'pl_shh', w: 2, place: ['library'], run: () => pop(['…', '「쉿!!!」'], () => O('도서관의 정적', 'candle', '발소리가 너무 컸나 보다. 사방에서 「쉿!」 소리가 정확히 동시에 울린다.\n가만 보니 사서 열두 명이 서로를 감시하며 소음을 데시벨 단위로 적고 있다.', [
    { t: '발끝으로 걷는다', tag: '민첩 11', run: roll('민첩', 11, () => fin('도서관의 정적', '소음 0데시벨. 사서들이 동시에 엄지를 든다. 소리 없이.', { focus: 1 }, null, 'candle'), () => fin('도서관의 정적', '발끝으로 걷다가 책장에 부딪혔다. 열두 개의 「쉿!」이 한 번 더.', { status: { 혼란: 1 } }, null, 'candle')) },
    { t: '「평균 소음이 몇 데시벨인데요?」 하고 속삭인다', run: () => fin('도서관의 정적', '사서들이 회의를 시작한다. 속삭임 회의가 점점 커진다. 결국 사서들이 서로에게 「쉿!」 한다.', { status: { 고양: 2 } }, null, 'candle') }]), 0) });
  // 도서관 · 탑: 펼쳐진 낡은 책
  ADD({ key: 'pl_oldbook', w: 1.2, place: ['library'], run: () => pop(['(사락…)'], () => O('저절로 넘어가는 책', 'scroll', '아무도 없는 책상에서 책장이 저절로 넘어간다. 멈춘 쪽에 붉은 잉크로 밑줄.\n「…표본에서 빠진 사람은 평균에 아무 말도 할 수 없다.」\n여백에 작은 글씨: 「그래서 우리는 기록한다. — R」', [
    { t: '「R」이 누군지 앞장을 넘겨 본다', tag: '지능 13', run: roll('지능', 13, () => fin('저절로 넘어가는 책', '앞장 대출 기록에 「로제」라는 이름이 반복된다. 날짜는 30년 전에서 멈춰 있다.\n…로제. 어디서 들어 본 이름이다.', { focus: 2 }, null, 'scroll'), () => fin('저절로 넘어가는 책', '앞장이 찢겨 있다. 누군가 일부러 뜯어낸 자국.', {}, null, 'scroll')) },
    { t: '책을 덮어 둔다', run: () => fin('저절로 넘어가는 책', '덮자마자 촛불이 한 번 흔들렸다. 바람은 없다.', {}, null, 'scroll') }]), 0) });
  // 왕성 · 재판소: 근위병 교대식
  ADD({ key: 'pl_guard', w: 2, place: ['hall'], run: () => pop(['척! 척! 척!', '「교대!」'], () => O('근위병 교대식', 'flag', '근위병들이 줄지어 들어온다. 한 줄에 정확히 7명, 키가 거의 똑같다.\n…아니, 맨 끝 한 명만 머리 하나가 작다. 그는 까치발을 들고 덜덜 떨고 있다.', [
    { t: '못 본 척해 준다', run: () => fin('근위병 교대식', '교대식이 끝나고 작은 근위병이 지나가며 속삭인다. 「…감사합니다. 저 이상치라 잘릴까 봐요.」\n그가 몰래 사탕 하나를 쥐여 준다.', { heal: 3, status: { 고양: 2 } }, null, 'flag') },
    { t: '「키가 다 같을 필요는 없잖아요」 하고 말한다', tag: '설득 13', run: roll('설득', 13, () => fin('근위병 교대식', '근위대장이 한참 당신을 본다. 「…칙령은 끝났지. 맞는 말이다.」 작은 근위병이 까치발을 내린다.', { focus: 1, status: { 고양: 3 } }, null, 'flag'), () => fin('근위병 교대식', '「의식 중이오!」 근위대장의 눈총. 조용히 물러섰다.', { status: { 의심받음: 2 } }, null, 'flag')) }]), 0) });
  // 신전: 종소리
  ADD({ key: 'pl_bell', w: 2, place: ['temple'], run: () => pop(['데엥—', '데엥—'], () => O('신전의 종', 'bell', '종이 울린다. 열두 번이어야 하는데 열세 번 울렸다.\n종지기 노인이 위에서 머리를 긁는다. 「…가끔 하나 더 쳐. 오차지, 오차.」', [
    { t: '눈을 감고 소원을 빈다', tag: '운 10', run: roll('운', 10, () => fin('신전의 종', '열세 번째 종소리가 유독 따뜻하게 울린다. 몸이 가벼워졌다.', { status: { 축복: 4 } }, null, 'bell'), () => fin('신전의 종', '소원 대신 저녁 메뉴를 생각해 버렸다.', {}, null, 'bell')) },
    { t: '「하루 평균 몇 번 더 치세요?」', run: () => fin('신전의 종', '「…한 번? 두 번? 세어 본 적 없어.」 노인이 처음으로 종 치는 횟수를 적기 시작한다.', { focus: 1 }, null, 'bell') }]), 0) });
  // 대장간 · 공방: 불똥 / 폭발
  ADD({ key: 'pl_spark', w: 2, place: ['shop'], run: () => pop(['깡! 깡!', '(불똥 튀는 소리)'], () => O(MAP.id === 'alch1' ? '플라스크 폭발' : '튀는 불똥', MAP.id === 'alch1' ? 'potion' : 'hammer', MAP.id === 'alch1' ? '펑! 작업대의 플라스크 하나가 보라색 연기를 뿜는다. 연기 속에서 글자가 떠오른다. 「Σ(O−E)²/E」.' : '모루에서 불똥이 소매로 튄다. 화끈!', [
    { t: '재빨리 턴다', tag: '민첩 11', run: roll('민첩', 11, () => fin('작업장', '무사하다. 주인이 「반사신경 좋네!」 하며 자투리 금속 조각(=동전)을 던져 준다.', { gold: 4 }, null, 'hammer'), () => fin('작업장', '앗 뜨거! 소매에 구멍이 났다. 구멍 모양이 정규분포 같다.', { hp: -2 }, null, 'hammer')) },
    { t: '연기 · 불똥 모양을 관찰한다', tag: '지능 12', run: roll('지능', 12, () => fin('작업장', '튀는 거리를 눈대중으로 재 보니 대부분 가까이, 가끔 멀리. 오른쪽으로 긴 꼬리 분포다. 집중력이 오른다.', { focus: 1 }, null, 'hammer'), () => fin('작업장', '관찰하다 눈썹이 그을렸다.', { hp: -1 }, null, 'hammer')) }]), 3) });
  // 민가: 저녁 식사 초대
  ADD({ key: 'pl_dinner', w: 2, place: ['home'], run: () => pop(['(달그락)', '「어머, 손님이네!」'], () => O('저녁 식사 초대', 'pie', '부엌에서 아주머니가 고개를 내민다. 식탁에 파이가 김을 낸다.\n「마침 잘 왔어요. 여덟 조각으로 잘랐는데 식구가 일곱이라 한 조각이 남거든요!」', [
    { t: '감사히 먹는다', run: () => fin('저녁 식사 초대', '따뜻한 사과파이. 식구들이 돌아가며 오늘 있었던 일을 이야기한다. 오래 앉아 있었다.', { heal: 10, status: { 고양: 3 } }, null, 'pie') },
    { t: '아이 숙제를 봐 준다', tag: '지능 11', run: roll('지능', 11, () => fin('저녁 식사 초대', '「주사위 두 개 합이 7일 확률」 — 6/36 = 1/6! 아이가 환호하고 엄마가 파이를 두 조각 준다.', { heal: 12, focus: 1 }, null, 'pie'), () => fin('저녁 식사 초대', '1/12라고 했다가 아이에게 정정당했다. 아이가 파이를 반 나눠 준다. 위로인 것 같다.', { heal: 6 }, null, 'pie')) },
    { t: '사양하고 나간다', run: () => fin('저녁 식사 초대', '「다음에 꼭 와요!」 등 뒤로 파이 냄새가 따라온다.', {}, null, 'pie') }]), 0) });
  // 민가: 잃어버린 열쇠
  ADD({ key: 'pl_key', w: 1.4, place: ['home'], run: () => pop(['「어디 갔지…」'], () => O('잃어버린 열쇠', 'key', '할아버지가 소파 쿠션을 전부 뒤집고 있다. 「열쇠가 없어졌어. 늘 두는 데가 세 군데인데…」\n「현관 고리 50%, 주머니 30%, 냉장고 20%(이유는 묻지 마).」', [
    { t: '확률이 높은 순서대로 찾는다', run: () => { const r = Math.random(), at = r < .5 ? '현관 고리' : r < .8 ? '주머니' : '냉장고'; return fin('잃어버린 열쇠', `현관 고리부터 봤다. ${at === '현관 고리' ? '바로 있었다!' : at === '주머니' ? '없다. 주머니를 보자 — 있었다!' : '없다. 주머니도 없다. …냉장고 문을 열자 치즈 옆에 열쇠가.'}\n할아버지가 고맙다며 사탕 단지를 통째로 내민다.`, { heal: 4, gold: 3, focus: 1 }, null, 'key'); } },
    { t: '냉장고부터 본다', run: () => fin('잃어버린 열쇠', '치즈만 있다. 할아버지가 웃는다. 「거긴 20%랬잖아.」 결국 현관에 있었다.', { status: { 고양: 1 } }, null, 'key') }]), 0) });
  // 동굴: 수정 공명
  ADD({ key: 'pl_crystal', w: 2, place: ['cave'], run: () => pop(['우우우웅…', '(수정이 운다)'], () => O('수정의 공명', 'crystal', '벽의 수정들이 낮게 울기 시작한다. 가까운 것은 높은 음, 먼 것은 낮은 음.\n귀를 기울이면 음 높이가 거리에 따라 거의 일직선으로 내려간다.', [
    { t: '「음 높이와 거리 사이에 음의 상관관계가 있다」', run: () => fin('수정의 공명', '말하자마자 수정들이 일제히 빛난다. 맞혔다는 듯이. 바닥에 수정 조각 하나가 떨어진다.', { focus: 2, gold: 5 }, null, 'crystal') },
    { t: '수정 하나를 두드려 본다', tag: '운 12', run: roll('운', 12, () => fin('수정의 공명', '맑은 소리! 수정이 떨어져 손에 들어왔다. 비싸 보인다.', { gold: 12 }, null, 'crystal'), () => fin('수정의 공명', '수정이 깨져 손가락을 베었다.', { hp: -2, status: { 출혈: 1 } }, null, 'crystal')) }]), 4) });
  // 던전: 갈림길
  ADD({ key: 'pl_fork', w: 2, place: ['dungeon'], run: () => pop(['(바람 소리)', '…'], () => O('세 갈래 바람', 'torch', '횃불이 흔들린다. 세 갈래 바람이 동시에 불어온다. 앞서 간 모험가가 벽에 적어 둔 기록:\n「왼쪽 바람 ━ 30번 중 21번 출구 / 오른쪽 ━ 4번 중 4번 출구」', [
    { t: '왼쪽 (21/30 = 70%, 표본이 많다)', run: () => fin('세 갈래 바람', '왼쪽을 따라가니 정말 바람이 맑아진다. 30번이나 확인된 길이다. 길에 떨어진 동전 하나.', { gold: 4, focus: 1 }, null, 'torch') },
    { t: '오른쪽 (4/4 = 100%!)', tag: '운 13', run: roll('운', 13, () => fin('세 갈래 바람', '…운 좋게 이번에도 맞았다. 하지만 n=4의 100%는 믿을 게 못 된다는 걸 알고 있다.', { gold: 6 }, null, 'torch'), () => fin('세 갈래 바람', '막다른 길. 4번의 운은 다섯 번째에 끝났다. 표본이 작으면 비율이 크게 흔들린다.', { hp: -2, focus: 1 }, null, 'torch')) },
    { t: '벽에 내 결과도 적어 둔다', run: () => fin('세 갈래 바람', '분필로 「+1」을 적었다. 다음 모험가의 표본이 하나 늘었다. 뿌듯하다.', { status: { 고양: 2 } }, null, 'torch') }]), 0) });
  // 던전 · 동굴: 낡은 지도 조각
  ADD({ key: 'pl_map', w: 1.2, place: ['dungeon', 'cave'], run: () => pop(['(바스락)'], () => O('낡은 지도 조각', 'map', '바닥에 지도 조각이 떨어져 있다. 빨간 선이 지그재그. 끝에 X 표시와 메모: 「여기 보물. 확실(p < 0.05)」', [
    { t: '지도를 따라간다', tag: '지능 12', run: roll('지능', 12, () => fin('낡은 지도 조각', 'X 자리의 돌을 들추자 작은 주머니! 「p < 0.05」는 진짜였다.', { gold: 10 }, null, 'map'), () => fin('낡은 지도 조각', 'X 자리엔 또 다른 메모: 「유의수준을 0.5로 했음. 미안.」', { status: { 혼란: 1 } }, null, 'map')) },
    { t: '접어서 챙긴다', run: () => fin('낡은 지도 조각', '나중에 길드에 팔면 되겠다. 지도 뒷면에 누군가의 이름: 「젠」.', { gold: 2 }, null, 'map') }]), 0) });
  // 숲: 버섯 고리
  ADD({ key: 'pl_ring', w: 1.5, place: ['forest'], run: () => pop(['(사르르…)'], () => O('버섯 고리', 'mushroom', '발밑에 빨간 버섯이 완벽한 원을 그리고 있다. 지름을 재면 정확히 3.14보… 아니, 걸음 수로 재니 6.28보다.\n원 안에 들어가면 무슨 일이 생길 것 같다.', [
    { t: '원 안으로 들어간다', tag: '운 11', run: roll('운', 11, () => fin('버섯 고리', '원 안이 따뜻하다. 피로가 씻겨 나간다. 어디선가 「까르르」.', { heal: 8, cure: ['피로', '혼란'] }, null, 'mushroom'), () => fin('버섯 고리', '원 안에서 세 바퀴 돌았다. 왜 돌았는지 모르겠다.', { status: { 혼란: 2 } }, null, 'mushroom')) },
    { t: '버섯 수를 센다', run: () => fin('버섯 고리', '정확히 22개. 원 둘레를 22로 나누면… 간격이 거의 같다. 누군가 일부러 심었다. 신비롭다.', { focus: 1 }, null, 'mushroom') }]), 0) });
  // 숲: 네잎클로버
  ADD({ key: 'pl_clover', w: 1.2, place: ['forest', 'street'], run: () => pop(['(살랑)'], () => O('네잎클로버?', 'clover', '풀밭에 네잎클로버가 하나 보인다. 아니, 자세히 보니 주변이 전부 네잎이다.\n「네잎은 1만 개 중 하나」라던데. 이 풀밭은 확률을 모르는 모양이다.', [
    { t: '하나 딴다', run: () => fin('네잎클로버?', '주머니에 넣었다. 운이 오르는 기분. 기분은 판정에 반영된다.', { status: { 축복: 3 } }, null, 'clover') },
    { t: '「이 풀밭은 모집단이 다른 거야」', run: () => fin('네잎클로버?', '그렇다. 다른 모집단에서 뽑으면 비율이 다를 수 있다. 머리가 맑아진다.', { focus: 1 }, null, 'clover') }]), 0) });
  // 거리 · 광장 (밤): 야경꾼의 등불
  ADD({ key: 'pl_lamp', w: 1.6, place: ['street', 'plaza'], night: true, run: () => pop(['(철컹 철컹)', '「불 조심~」'], () => O('야경꾼의 등불', 'lantern', '야경꾼이 등불을 들고 지나간다. 「요즘 밤마다 그림자가 하나씩 더 보여. 셀 때마다 하나 더.」\n그가 당신 그림자를 센다. 둘이다. 당신은 하나다.', [
    { t: '등불을 같이 든다', run: () => fin('야경꾼의 등불', '두 사람이 함께 걸으니 그림자가 정확히 둘이 됐다. 야경꾼이 안도한다. 「…오늘은 맞네.」', { status: { 고양: 2 }, focus: 1 }, null, 'lantern') },
    { t: '뒤돌아본다', tag: '정신 13', run: roll('정신', 13, () => fin('야경꾼의 등불', '아무것도 없다. 아마도. 마음이 단단해졌다.', { status: { 고양: 3 } }, null, 'lantern'), () => fin('야경꾼의 등불', '…무언가가 골목으로 쏙 들어갔다. 잠이 안 올 것 같다.', { status: { 저주: 1 } }, null, 'lantern')) }]), 0) });
  // 광장: 분수에 동전
  ADD({ key: 'pl_fountain', w: 1.6, place: ['plaza'], run: () => pop(['퐁당!'], () => O('분수의 동전', 'coin', '아이가 분수에 동전을 던진다. 「소원 비는 거예요! 동전 앞면이 위로 가면 이뤄진대요!」\n분수 바닥에 동전이 수백 개. 대충 봐도 앞면이 반쯤이다.', [
    { t: '나도 1골드 던진다', tag: '운 10', run: () => { if (S.gold < 1) return fin('분수의 동전', '던질 동전이 없다. 아이가 하나 빌려준다. 앞면!', { status: { 축복: 2 } }, null, 'coin'); const r = check('운', 10); const t = fin('분수의 동전', r.ok ? '앞면! 근데 이건 그냥 1/2… 아니, 기분은 소중하다.' : '뒷면. 확률 1/2의 결과일 뿐이다. 괜찮다.', r.ok ? { gold: -1, status: { 축복: 3 } } : { gold: -1 }, null, 'coin'); t.roll = r.line; return t; } },
    { t: '「바닥 동전 앞면 비율을 세 보자」', run: () => fin('분수의 동전', '아이와 함께 50개를 셌다. 앞면 26개, 비율 0.52. 「소원이 52% 이뤄지는 분수!」 아이가 신이 났다.', { focus: 1, status: { 고양: 1 } }, null, 'coin') }]), 0) });
  // 거리: 길 잃은 강아지 (수인 아님)
  ADD({ key: 'pl_puppy', w: 1.2, place: ['street'], run: () => pop(['멍멍!', '(꼬리 탁탁)'], () => O('따라오는 강아지', 'bone', '작은 강아지가 졸졸 따라온다. 목줄 이름표: 「표본이」.\n세 걸음 가면 세 걸음, 멈추면 멈춘다. 완벽한 상관계수 1.', [
    { t: '주인을 찾아 준다', tag: '설득 10', run: roll('설득', 10, () => fin('따라오는 강아지', '빵집 아이가 「표본아!」 하고 뛰어온다. 사례로 갓 구운 빵.', { item: 'bread', status: { 고양: 2 } }, null, 'bone'), () => fin('따라오는 강아지', '한참 헤매다 강아지가 스스로 집을 찾아갔다. 당신이 따라간 꼴이 됐다.', { status: { 피로: 1 } }, null, 'bone')) },
    { t: '쓰다듬는다', run: () => fin('따라오는 강아지', '배를 보여 준다. 세상의 분산이 0이 되는 기분.', { heal: 3, status: { 고양: 3 } }, null, 'bone') }]), 0) });

  // ======================================================================
  // 🎬 「한편, 그 무렵…」 — 다른 장소 · 과거에서 NPC끼리 나누는 짧은 컷씬
  //   장면: { id, cap, place, past, cast:[[id, 표시이름?]], lines:[[누가(번호), 대사, 감정?]], cond }
  // ======================================================================
  const PN = () => (S && S.name) || '모험가';
  const sc = () => Object.keys(S.read || {}).length;
  const ELSE = [
    { id: 'k_report', cap: '한편, 왕성 알현실에서…', place: 'castle', cast: [['stokas'], ['sigma']], lines: () => [
      [1, `폐하, 요즘 성내에서 소문이 자자한 그 모험가 말입니다. ${PN()}.`],
      [0, '음. 표지판을 읽고 다닌다는 그 자 말이냐.'],
      [1, `예. 지금까지 ${sc()}개를 읽었습니다. ${sc() >= 10 ? '이 속도면 도서관장이 긴장해야 할 판입니다.' : '…아직은 표본이 적습니다만.'}`],
      [0, '숫자로 사람을 재던 시절이 있었지. …이번엔 사람이 숫자를 읽는구나.', '!'],
      [1, '폐하?'], [0, '아무것도 아니다. 차나 한 잔 가져오너라.']] },
    { id: 'k_inn', cap: '한편, 여관 「신뢰구간 95%」 1층에서…', place: 'inn', cast: [['marta'], ['godric']], lines: () => [
      [1, '마르타, 한 잔 더… 그 모험가 녀석 봤어? 미궁에 들어갔다던데.'],
      [0, '외상값부터 갚고 말해. …봤지. 아침마다 빵을 두 개씩 사 가.'],
      [1, '두 개? 하나는 미믹 주려고 그러는 거야. 틀림없어. 상자가 빵을 좋아하거든.'],
      [0, '술 취한 소리 좀 그만해.'],
      [1, '…난 상자한테 손가락 두 개를 줬다고.', '…'],
      [0, '…그건 처음 듣는데.']] },
    { id: 'k_guild', cap: '한편, 모험가 길드 「표본의 잔」에서…', place: 'inn', cast: [['barg'], ['luna']], lines: () => [
      [1, `길드마스터님, ${PN()} 님 의뢰 처리 기록이에요.`],
      [0, '흠. 성공률이… 나쁘지 않군. 그런데 이걸로 실력을 판단하긴 일러.'],
      [1, '왜요? 높은데요.'],
      [0, '처리한 건수가 적으면 운으로도 높게 나와. n이 쌓여야 진짜 실력이 보이지.'],
      [1, '그럼 의뢰를 더 많이 드려야겠네요!', '♪'],
      [0, '…그 말 하려고 보여 준 거 아니다.']] },
    { id: 'k_club', cap: '한편, 꼬리표 동아리방에서…', place: 'room', cast: [['haru'], ['rei'], ['momo']], lines: () => {
      const lies = (S.kt && S.kt.lies) ? S.kt.lies.length : 0;
      return [[0, '제 37회 꼬리표 정기회의를 시작합니다! 안건: 형님!'], [2, '형님은 오늘도 멋졌어요 깡총!'],
        [1, lies ? `…형님이 알려 준 거, ${lies}개 해 봤는데… 다 이상하게 됐어요.` : '…형님이 알려 준 건 다 맞았어요. 전부.'],
        [0, lies ? '그건 우리가 응용을 잘못한 거야! 형님은 틀릴 리 없어!' : '역시 형님! 장부에 「정확도 100%」 적어!'],
        [2, '근데 언니, 장부가 또 하트로 꽉 찼어요.'], [1, '…회의 끝. 간식 시간.']];
    } },
    { id: 'k_bias', cap: '한편, 편향단 비밀 아지트에서…', place: 'cave', cond: () => flag('met_bruno'), cast: [['bia'], ['skew'], ['pinyang']], lines: () => [
      [2, '보고하라옹. 그 모험가 놈, 요즘 어떻다옹?'],
      [0, `표지판을 ${sc()}개나 읽었대요. ${sc() >= 8 ? '우리 논리가 안 먹혀요!' : '아직은 만만해요!'}`],
      [1, '방법이 있어. 우리 표본에서 그 녀석을 빼면 돼. 그럼 평균적으로 아무도 우리를 못 이겨!'],
      [2, '천재다옹!', '!'], [0, '…그거 원래 우리가 맨날 하던 거잖아.'],
      [2, '그러니까 천재다옹.']] },
    { id: 'k_forest', cap: '한편, 속삭이는 숲 깊은 곳에서…', place: 'forest', cast: [['silva'], ['fairy']], lines: () => [
      [1, '실바, 실바! 숲에 새 발자국이 생겼어. 사람 발자국!'],
      [0, `${PN()}이겠지. 나무들이 그 이름을 속삭이더라.`],
      [1, '버섯 고리에 들어가 볼까? 장난 좀 쳐도 돼?'],
      [0, '…반짝이 가루는 조금만. 지난번 모험가는 일주일 동안 재채기했어.'],
      [1, '그건 기대도수보다 조금 많았던 거야!', '♪']] },
    { id: 'k_tower', cap: '한편, 추정의 탑 2층 천문대에서…', place: 'library', cast: [['estima'], ['toby']], lines: () => [
      [1, '스승님! 별 100개 밝기 평균을 냈어요! …근데 99개는 어제 재고 1개는 오늘 쟀어요.'],
      [0, '조건이 다르면 같은 표본으로 묶으면 안 된단다.'],
      [1, '아… 그럼 오늘 99개를 더 재요?'],
      [0, '아니. 오늘은 별을 보면서 차를 마시자. 추정은 쉬는 것도 포함이다.'],
      [1, '스승님 그거 그냥 땡땡이잖아요.', '…']] },
    { id: 'k_prison', cap: '한편, 재판소 지하 감옥에서…', place: 'prison', cast: [['grim'], ['null']], lines: () => [
      [1, '…간수. 오늘은 누가 기각당했나.'],
      [0, '아무도. 요즘은 증거가 부족하면 다들 그냥 풀려나.'],
      [1, '…증거가 부족하면 채택. 그게 원래 규칙이었지.'],
      [0, '너도 그 규칙대로였으면 여기 없었겠지.'],
      [1, '……', '…'], [0, '…열쇠는 없다. 미안하다.']] },
    { id: 'k_smith', cap: '한편, 자유도 대장간에서…', place: 'smithy', cast: [['volkan'], ['leon']], lines: () => [
      [1, '볼칸 아저씨! 검 열 자루 무게가 다 달라요! 불량이에요!'],
      [0, '손으로 두드린 건 원래 조금씩 달라. 중요한 건 평균이 맞고 흩어짐이 작은 거다.'],
      [1, '흩어짐이 작다…'],
      [0, '네 돌격 각도처럼 말이다. 매번 1.96도씩 틀리잖냐.', '!'],
      [1, '그, 그건 신뢰구간이에요!']] },
    { id: 'k_temple', cap: '한편, 스토카 신전 종탑에서…', place: 'temple', cast: [['serena'], ['bellman']], lines: () => [
      [0, '할아버지, 오늘도 종이 한 번 더 울렸어요.'],
      [1, '세는 게 오래되면 숫자가 손에 붙어. 열셋은 내 손이 기억하는 숫자야.'],
      [0, '…열세 번째는 누구를 위해 치시는 건데요?'],
      [1, '이름을 못 부르는 아이들. 분수대 밑에 이름이 있는 아이들.', '…'],
      [0, '……그럼 내일도 한 번 더 치세요.']] },
    { id: 'k_lib', cap: '한편, 대도서관 열람실에서…', place: 'library', cast: [['monte'], ['minji']], lines: () => [
      [1, '관장님… 시험이 내일인데 신뢰구간이 하나도 기억 안 나요…'],
      [0, '오늘 밤새우면 내일 기억날 확률이 얼마나 될 것 같니?'],
      [1, '…높지 않을까요?'],
      [0, '어제도 밤새웠지. 그 전날도. 표본이 꽤 쌓였구나. 결과는?'],
      [1, '……자러 갈게요.', '…']] },
    { id: 'k_seo', cap: '한편, 광장에서 가장 먼 판자 친 집에서…', place: 'room', cast: [['seo'], ['pigeon']], cond: () => !!NPCS.seo, lines: () => [
      [0, '비둘기. 너 지금 몇 프레임으로 날갯짓하지?'],
      [1, '구구. 질문이 이상하오.'],
      [0, `방금 밖에서 ${PN()}이(가) 걷는 소리가 났어. 발소리 간격이 너무 일정해. 꼭… 누가 키를 누르고 있는 것처럼.`],
      [1, '구구. 나는 빵 부스러기에만 관심 있소.'],
      [0, '…너도 그렇게 짜여 있는 거야.', '!']] },
    { id: 'k_garo', cap: '한편, 동쪽 길목 뒤 공터에서…', place: 'street', cast: [['bf_garo'], ['haru']], lines: () => [
      [1, '가로 할아버지! 왜 꼬리를 그렇게 높이 들고 다니세요? 무거워 보여요.'],
      [0, '…옛날엔 접고 다녀야 했다. 평균보다 길면 데려갔거든.'],
      [1, '데려가요? 어디로요?'],
      [0, '…돌아온 놈이 없어서 모른다.', '…'],
      [1, '…그럼 저도 오늘부터 높이 들고 다닐게요. 할아버지 몫까지요!'],
      [0, '……그래라.']] },
    { id: 'k_market', cap: '한편, 밤의 노점 골목에서…', place: 'street', night: true, cast: [['bf_nuri'], ['bf_kong']], lines: () => [
      [1, '누리 아저씨, 저울 또 자석 붙였죠? 손님이 우체국에 편지 보냈어요. 「항의」라고.'],
      [0, '어허, 자석은 무게를 「보정」하는 거야. 보정.'],
      [1, '평균을 올리는 쪽으로만 보정하면 그건 편향이래요. 형님이 그랬어요.'],
      [0, '…요즘 그 형님이라는 사람 때문에 장사를 못 하겠네.', '…']] },
    { id: 'k_boss', cap: '한편, 분산의 미궁 최하층에서…', place: 'cave', cond: () => !(typeof qDone === 'function' && qDone('main')), cast: [['outlier'], ['skelly']], lines: () => [
      [1, '군주님! 위층에 모험가가 왔어요! 표지판을 읽으면서요!'],
      [0, '…평균의 개가 또 하나 왔군.'],
      [1, '근데 그 사람, 이상치들한테도 말을 걸어요. 저한테도요! 300년 만에!'],
      [0, '……', '…'],
      [0, '내려오면 알게 되겠지. 평균이 나를 어떻게 대하는지.']] },
    { id: 'k_rooftop', cap: '한편, 밤의 지붕 위에서…', place: 'street', night: true, cast: [['ch_kage'], ['ch_jei']], lines: () => [
      [0, '크큭… 이 시간이 되면 달이 내 사안을 깨운다…'],
      [1, '형 그거 그냥 졸려서 눈 빨간 거 아님? ㄹㅇ 궁금해서 그럼.'],
      [0, '…닥쳐라. 그리고 그 「ㄹㅇ」은 무슨 주문이냐.'],
      [1, '「리얼」이요. 진짜라는 뜻. 형 「크큭」이랑 비슷한 거임.', '♪'],
      [0, '……', '…'],
      [0, '…ㄹㅇ 크큭.'], [1, '요오오이~ 형 적응 빠르다!']] },
    // ---- 과거 ----
    { id: 'p_fountain', past: true, cap: '🕰 30년 전, 분수 광장에서…', place: 'plaza', cast: [['moa', '젊은 어머니'], ['bruno', '젊은 경비병']], lines: () => [
      [0, '토마는 말을 조금 더듬을 뿐이에요! 숫자가 뭐라고요!'],
      [1, '…칙령입니다. 3.4σ. 저도… 저도 명령을 받았을 뿐입니다.'],
      [0, '그럼 당신 아이였어도 태웠겠어요?', '!'],
      [1, '……', '…'],
      [1, '(수레가 떠난다. 경비병은 끝까지 고개를 들지 못한다.)']] },
    { id: 'p_ledger', past: true, cap: '🕰 30년 전, 측정소 사무실에서…', place: 'library', cast: [['grim', '측정관 에드거 그레이'], ['owen', '젊은 서기']], lines: () => [
      [1, '측정관님, 13번… 13번은 정말 적어야 합니까? 아직 일곱 살인데요.'],
      [0, '숫자는 나이를 묻지 않는다. 적어라.'],
      [1, '하지만 측정을 다시 하면, 이번엔 평균 안으로 들어올 수도…'],
      [0, '다시 잰다는 건 첫 번째가 틀렸다는 뜻이다. 칙령은 틀리지 않는다.', '…'],
      [1, '(서기의 펜이 13번 줄을 몇 번이고 눌러 쓴다. 종이가 찢어질 만큼.)']] },
    { id: 'p_sisters', past: true, cap: '🕰 30년 전, 왕성 서고에서…', place: 'library', cast: [['vivian', '어린 왕녀 로제'], ['elise', '서고 시녀']], lines: () => [
      [0, '언니 이름이 연대기에서 지워졌어. 누가 잉크를 덧칠했어.'],
      [1, '왕녀님, 그런 건 보시면 안 돼요…'],
      [0, '언니는 주사위 눈을 미리 맞혔어. 그게 왜 「제외」야? 그건 그냥… 운이 좋은 거잖아.'],
      [1, '……', '…'],
      [0, '내가 다 기록할 거야. 지워진 이름은 전부. 언젠가 누가 읽을 수 있게.', '!']] }
  ];
  window.ELSEWHERE_SCENES = ELSE;

  // ---------------------------------------------------------------- 배경 (도트)
  function drawBackdrop(x, kind, past, t) {
    const W = 192, H = 96, R = (a, b, c, d, col) => { x.fillStyle = col; x.fillRect(a, b, c, d); };
    const dither = (y0, y1, c1, c2) => { for (let y = y0; y < y1; y++) for (let i = (y % 2); i < W; i += 2) R(i, y, 1, 1, c2); };
    if (kind === 'castle') {
      R(0, 0, W, 64, '#4a2a3a'); R(0, 64, W, 32, '#7a6a7a'); for (let i = 0; i < W; i += 16) R(i, 64, 1, 32, '#6a5a6a');
      for (const px of [20, 60, 132, 172]) { R(px - 5, 6, 10, 58, '#c8b8a8'); R(px - 7, 4, 14, 4, '#e8d8c8'); R(px - 3, 8, 2, 54, '#e8d8c8'); }
      R(84, 0, 24, 46, '#a82a3a'); R(88, 6, 16, 3, '#e1b13d'); for (let i = 0; i < 8; i++) R(90 + i * 1.5, 30 - Math.round(8 * Math.exp(-((i - 3.5) ** 2) / 4)), 1, Math.round(8 * Math.exp(-((i - 3.5) ** 2) / 4)), '#e1b13d');
      R(80, 64, 32, 32, '#a82a3a'); R(82, 64, 2, 32, '#e1b13d'); R(108, 64, 2, 32, '#e1b13d');
    } else if (kind === 'inn' || kind === 'smithy') {
      R(0, 0, W, 60, kind === 'smithy' ? '#3a2a2a' : '#6a4a32'); for (let y = 4; y < 60; y += 8) R(0, y, W, 1, '#5a3a24');
      R(0, 60, W, 36, '#8a6040'); for (let i = 0; i < W; i += 12) R(i, 60, 1, 36, '#6a4a30');
      if (kind === 'smithy') { R(140, 30, 40, 30, '#5a4a4a'); R(146, 36, 28, 18, '#ff7a2a'); R(150, 40, 20, 10, '#ffd060'); R(30, 54, 26, 8, '#5a5a6a'); R(36, 46, 14, 8, '#7a7a8a'); }
      else { R(120, 40, 72, 22, '#5a3a20'); R(120, 40, 72, 3, '#8a5a30'); for (const bx of [130, 150, 170]) { R(bx, 22, 12, 18, '#a0602a'); R(bx, 26, 12, 2, '#6a6a7a'); } R(20, 10, 6, 10, '#ffd060'); R(18, 8, 10, 2, '#4a4a5a'); }
    } else if (kind === 'bamboo') {
      R(0, 0, W, 96, past ? '#2a3a22' : '#1e3a2a'); R(0, 0, W, 30, past ? '#3a4a3a' : '#2a4a5a');
      for (let i = 0; i < 26; i++) { const bx = (i * 29) % W, w = 3 + (i % 2); R(bx - 1, 0, w + 2, 80, '#16281a'); R(bx, 0, w, 80, i % 3 ? '#5aa84a' : '#6fbf5a'); R(bx, 0, 1, 80, '#9ae08a'); for (let y = (i * 7) % 12; y < 80; y += 12) R(bx - 1, y, w + 2, 1, '#2a5a2a'); }
      R(0, 76, W, 20, '#5a4a2a'); dither(76, 96, '#5a4a2a', '#6a5a32');
      for (let i = 0; i < 9; i++) { const sx = 60 + (i % 3) * 18, sy = 80 + Math.floor(i / 3) * 5; R(sx, sy, 14, 4, i % 2 ? '#7fe08a' : '#4a5a46'); }
    } else if (kind === 'mist') {
      R(0, 0, W, 96, '#22283a'); for (let i = 0; i < 7; i++) { const tx = i * 30 + 6; R(tx + 8, 24, 5, 56, '#2a2a30'); x.fillStyle = '#2a3a3a'; x.beginPath(); x.arc(tx + 10, 26, 15, 0, 7); x.fill(); }
      R(0, 76, W, 20, '#2a3a30');
      for (const [lx, on] of [[40, 1], [96, 1], [152, 0]]) { R(lx - 3, 58, 6, 18, '#4a4a54'); R(lx - 5, 54, 10, 4, '#5a5a66'); R(lx - 1, 61, 2, 5, on ? '#bfe8ff' : '#3a3a46'); if (on) { x.fillStyle = 'rgba(140,200,255,.25)'; x.beginPath(); x.arc(lx, 63, 12, 0, 7); x.fill(); } }
      x.fillStyle = 'rgba(210,220,240,.28)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(((t / 80 + i * 60) % (W + 80)) - 40, 50 + i * 10, 60, 8, 0, 0, 7); x.fill(); }
    } else if (kind === 'garden') {
      R(0, 0, W, 40, past ? '#c88a5a' : '#8ac0e8'); R(0, 30, W, 18, '#b8b0c8'); for (let i = 0; i < W; i += 10) R(i, 26, 6, 4, '#a49cb6');
      R(0, 48, W, 48, '#5aa845'); for (let i = 0; i < W; i += 16) R(i, 70, 14, 14, (i / 16) % 2 ? '#e8e4f0' : '#cfc8dc');
      for (const sx of [30, 70, 122, 162]) { R(sx - 4, 50, 8, 18, '#dcd8e6'); R(sx - 3, 44, 6, 6, '#dcd8e6'); R(sx - 6, 66, 12, 4, '#8e8a96'); }
      R(0, 60, W, 2, '#3a7a34');
    } else if (kind === 'forest') {
      R(0, 0, W, 96, '#1e3a2a'); R(0, 0, W, 40, '#2a4a6a'); for (let i = 0; i < 18; i++) R((i * 37) % W, (i * 13) % 30, 1, 1, '#fff6c0');
      for (let i = 0; i < 9; i++) { const tx = i * 24 - 4, th = 30 + (i * 17) % 20; R(tx + 8, 70 - th + 20, 5, th, '#4a3020'); x.fillStyle = i % 2 ? '#2a6a3a' : '#3a7a42'; x.beginPath(); x.arc(tx + 10, 60 - th + 22, 14, 0, 7); x.fill(); }
      R(0, 72, W, 24, '#3a6a2a'); dither(72, 96, '#3a6a2a', '#4a7a32'); for (let i = 0; i < 6; i++) { R(30 + i * 28, 80, 4, 3, '#e84a4a'); R(31 + i * 28, 83, 2, 2, '#f6efe0'); }
    } else if (kind === 'library') {
      R(0, 0, W, 96, '#3a2a2a'); for (let s = 0; s < 6; s++) { const bx = s * 32 + 2; R(bx, 6, 28, 62, '#5a3a24'); for (let r = 0; r < 5; r++) { R(bx + 2, 8 + r * 12, 24, 10, '#2a1a14'); for (let b = 0; b < 8; b++) R(bx + 3 + b * 3, 10 + r * 12 + (b % 3), 2, 8 - (b % 3), ['#c84a4a', '#3d7bd9', '#4aa84a', '#e1b13d', '#8a4ac8'][(b + r + s) % 5]); } }
      R(0, 70, W, 26, '#6a4a32'); R(60, 74, 72, 8, '#8a5a30'); R(92, 66, 6, 8, '#f6efe0'); R(94, 62, 2, 4, '#ffd060');
    } else if (kind === 'prison') {
      R(0, 0, W, 96, '#2a2a36'); for (let y = 0; y < 70; y += 8) for (let i = (y / 8) % 2 ? 0 : 8; i < W; i += 16) { R(i, y, 15, 7, '#3a3a4a'); }
      R(0, 70, W, 26, '#24242e'); for (let i = 120; i < 190; i += 8) R(i, 10, 3, 60, '#7a7a8a'); R(118, 10, 74, 3, '#7a7a8a'); R(118, 40, 74, 2, '#7a7a8a');
    } else if (kind === 'temple') {
      R(0, 0, W, 96, '#d8d0e8'); for (const px of [24, 70, 122, 168]) { R(px - 6, 4, 12, 66, '#f2ecf6'); R(px - 2, 4, 2, 66, '#fff'); }
      R(0, 70, W, 26, '#b8b0c8'); for (let i = 0; i < W; i += 16) for (let j = 70; j < 96; j += 8) R(i + ((j / 8) % 2) * 8, j, 8, 8, '#c8c0d8');
      R(88, 8, 16, 14, '#e1b13d'); R(86, 20, 20, 3, '#e1b13d'); R(95, 4, 2, 4, '#8a6a2a');
    } else if (kind === 'cave') {
      R(0, 0, W, 96, '#1a1622'); for (let i = 0; i < 40; i++) R((i * 53) % W, (i * 29) % 70, 6, 4, '#262030');
      R(0, 72, W, 24, '#2a2432'); for (const [cx, cy, c] of [[20, 66, '#7ae0ff'], [60, 70, '#b89aff'], [150, 64, '#9affc8'], [178, 70, '#7ae0ff']]) { R(cx, cy - 10, 4, 10, c); R(cx + 5, cy - 6, 3, 6, c); R(cx + 1, cy - 9, 1, 6, '#fff'); }
    } else if (kind === 'plaza' || kind === 'street') {
      R(0, 0, W, 40, past ? '#c8b898' : '#8ac8f0'); for (let h = 0; h < 6; h++) { const hx = h * 34 - 6; R(hx, 14, 30, 36, ['#e8d8c0', '#d8c8b0', '#f0e0c8'][h % 3]); R(hx - 2, 8, 34, 8, '#b84a3a'); R(hx + 6, 24, 6, 8, '#5a7ab8'); R(hx + 18, 24, 6, 8, '#5a7ab8'); R(hx + 12, 36, 7, 14, '#6a4a2a'); }
      R(0, 50, W, 46, '#a8a098'); for (let y = 50; y < 96; y += 6) for (let i = (y / 6) % 2 ? 0 : 6; i < W; i += 12) R(i, y, 11, 5, '#b8b0a8');
      if (kind === 'plaza') { x.fillStyle = '#cfc6b4'; x.beginPath(); x.ellipse(96, 78, 34, 10, 0, 0, 7); x.fill(); x.fillStyle = '#5aa2e6'; x.beginPath(); x.ellipse(96, 77, 30, 8, 0, 0, 7); x.fill(); R(93, 54, 6, 22, '#d8d0c0'); for (let i = -5; i <= 5; i++) { const hh = Math.round(6 * Math.exp(-i * i / 6)); R(96 + i, 53 - hh, 1, hh, '#e1b13d'); } if (past) { R(150, 62, 34, 14, '#7a5a3a'); x.fillStyle = '#5a4a3a'; x.beginPath(); x.arc(156, 78, 5, 0, 7); x.arc(178, 78, 5, 0, 7); x.fill(); } }
    } else { // room
      R(0, 0, W, 64, '#c8a878'); for (let i = 0; i < W; i += 24) R(i, 0, 2, 64, '#b89868'); R(0, 64, W, 32, '#8a6040'); R(140, 16, 30, 22, '#7ab8e8'); R(154, 16, 2, 22, '#5a4a3a'); R(140, 26, 30, 2, '#5a4a3a'); R(30, 44, 50, 6, '#6a4a2a'); R(34, 50, 4, 14, '#6a4a2a'); R(72, 50, 4, 14, '#6a4a2a');
    }
    if (EW.sc && EW.sc.night) { x.fillStyle = 'rgba(14,16,48,.55)'; x.fillRect(0, 0, W, H); for (let i = 0; i < 24; i++) R((i * 47) % W, (i * 17) % 36, 1, 1, '#fff6c0'); x.fillStyle = '#fff6c0'; x.beginPath(); x.arc(170, 14, 7, 0, 7); x.fill(); x.fillStyle = 'rgba(255,214,107,.35)'; for (let h = 0; h < 6; h++) x.fillRect(h * 34 + 6, 24, 6, 8); }
    if (past) { const id = x.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const g = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; d[i] = Math.min(255, g * 1.08 + 20); d[i + 1] = g * .92 + 8; d[i + 2] = g * .7; } x.putImageData(id, 0, 0); }
  }

  // ---------------------------------------------------------------- 재생기
  (function css() {
    const st = document.createElement('style');
    st.textContent = `
    #elsewhere { position: fixed; inset: 0; z-index: 60; display: none; background: rgba(6,4,10,.88); font-family: inherit; }
    #elsewhere.on { display: block; animation: ewIn .45s ease; }
    @keyframes ewIn { from { opacity: 0 } to { opacity: 1 } }
    #elsewhere .ew-wrap { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: min(94vw, 760px, calc((100vh - 230px) * 2), calc((100dvh - 230px) * 2)); min-width: min(94vw, 260px); max-height: calc(100dvh - 12px); }
    #elsewhere .ew-cap { color: #ffe9a8; font-weight: 900; font-size: 15px; letter-spacing: -.3px; margin: 0 0 8px 4px; text-shadow: 0 2px 0 #000; }
    #elsewhere.past .ew-cap { color: #e8c89a; }
    #elsewhere canvas { display: block; width: 100%; aspect-ratio: 2 / 1; image-rendering: pixelated; image-rendering: crisp-edges; border: 3px solid #2a1d2b; box-shadow: 0 0 0 3px #e8d8b8, 0 12px 40px rgba(0,0,0,.6); background: #000; }
    #elsewhere.past canvas { box-shadow: 0 0 0 3px #b8a078, 0 12px 40px rgba(0,0,0,.6); filter: contrast(1.05); }
    #elsewhere .ew-box { margin-top: 12px; background: #fbf4e4; border: 3px solid #2a1d2b; box-shadow: 4px 4px 0 #2a1d2b; padding: 12px 16px 14px; min-height: 92px; position: relative; display: flex; gap: 12px; }
    #elsewhere.past .ew-box { background: #f0e4c8; }
    #elsewhere .ew-pic { flex: 0 0 72px; height: 72px; border: 2px solid #2a1d2b; overflow: hidden; background: #e8e2f2; position: relative; }
    #elsewhere .ew-pic > * { width: 100% !important; height: 100% !important; }
    #elsewhere .ew-pic .dlgpic { background-size: 800% 800%; }
    #elsewhere .ew-name { font-weight: 900; color: #7a2a3a; font-size: 14px; margin-bottom: 4px; }
    #elsewhere .ew-text { font-size: 15.5px; line-height: 1.65; color: #23243e; font-weight: 600; white-space: pre-wrap; }
    #elsewhere .ew-hint { position: absolute; right: 10px; bottom: 6px; font-size: 11px; color: #8a7a6a; animation: ewBlink 1s steps(2) infinite; }
    #elsewhere .ew-skip { position: absolute; right: 0; top: -4px; }
    @keyframes ewBlink { 50% { opacity: 0 } }
    @media (max-width: 640px) { #elsewhere .ew-pic { flex-basis: 56px; height: 56px; } #elsewhere .ew-text { font-size: 14px; } }
    /* 휴대폰 가로 등 낮은 화면: 아래 대사창까지 한 화면에 들어오게 (장면을 줄인다) */
    @media (max-height: 600px) { #elsewhere .ew-wrap { width: min(94vw, 720px, calc((100vh - 150px) * 2), calc((100dvh - 150px) * 2)); } #elsewhere canvas { border-width: 2px; box-shadow: 0 0 0 2px #e8d8b8, 0 8px 24px rgba(0,0,0,.6); } #elsewhere .ew-cap { font-size: 12px; margin-bottom: 4px; } #elsewhere .ew-box { margin-top: 6px; min-height: 0; padding: 6px 10px 16px; } #elsewhere .ew-pic { flex-basis: 44px; height: 44px; } #elsewhere .ew-text { font-size: 12.5px; line-height: 1.5; } #elsewhere .ew-name { font-size: 12px; margin-bottom: 2px; } #elsewhere .ew-skip { top: -6px; transform: scale(.85); transform-origin: right center; } }
    @media (max-height: 380px) { #elsewhere .ew-wrap { width: min(94vw, 640px, calc((100vh - 128px) * 2), calc((100dvh - 128px) * 2)); } #elsewhere .ew-box { padding: 5px 8px 14px; gap: 8px; } #elsewhere .ew-pic { flex-basis: 36px; height: 36px; } }`;
    document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'elsewhere';
    d.innerHTML = '<div class="ew-wrap"><button class="ew-skip skipbtn" type="button" aria-label="건너뛰기"><span class="sk-t">건너뛰기</span><svg class="sk-ic" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 1h2v1h1v1h1v1h1v2H5v1H4v1H3v1H1zM7 1h2v1h1v1h1v1h1v2h-1v1h-1v1H9v1H7z" fill="currentColor"/><path d="M12 1h1.5v8H12z" fill="currentColor"/></svg><kbd>Esc</kbd></button><div class="ew-cap"></div><canvas width="192" height="96"></canvas><div class="ew-box"><div class="ew-pic"></div><div><div class="ew-name"></div><div class="ew-text"></div></div><div class="ew-hint">▼ 클릭 · Enter</div></div></div>';
    document.body.appendChild(d);
  })();
  const EW = { on: false, sc: null, lines: null, i: 0, raf: 0, emote: null, emoteT: 0 };
  function ewCast(i) { const c = EW.sc.cast[i]; return { id: c[0], name: c[1] || nm(c[0]) }; }
  const SEPIA = new WeakMap();
  function sepiaOf(c) {
    let o = SEPIA.get(c); if (o) return o;
    o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.hd = c.hd;
    const g = o.getContext('2d'); g.drawImage(c, 0, 0);
    try { const d = g.getImageData(0, 0, o.width, o.height), a = d.data; for (let i = 0; i < a.length; i += 4) { const r = a[i], gg = a[i + 1], b = a[i + 2]; const sr = .393 * r + .769 * gg + .189 * b, sg = .349 * r + .686 * gg + .168 * b, sb = .272 * r + .534 * gg + .131 * b; a[i] = Math.min(255, r * .25 + sr * .75); a[i + 1] = Math.min(255, gg * .25 + sg * .75); a[i + 2] = Math.min(255, b * .25 + sb * .75); } g.putImageData(d, 0, 0); } catch (e) { return c; }
    SEPIA.set(c, o); return o;
  }
  function ewDraw(t) {
    if (!EW.on) return;
    const el = document.getElementById('elsewhere'), cv = el.querySelector('canvas'), x = cv.getContext('2d', { willReadFrequently: true });
    x.imageSmoothingEnabled = false;
    try { drawBackdrop(x, EW.sc.place, EW.sc.past, t); } catch (e) { x.fillStyle = '#2a1e2a'; x.fillRect(0, 0, 192, 96); }
    const n = EW.sc.cast.length, spk = EW.lines[EW.i] ? EW.lines[EW.i][0] : -1;
    for (let i = 0; i < n; i++) {
      try {
      const { id } = ewCast(i);
      // 스프라이트가 아직 없으면 그 자리에서 만든다 (회상에서 인물이 안 보이는 문제)
      if (!SPR[id] && NPCS[id] && NPCS[id].look && typeof buildSprite === 'function') { try { SPR[id] = buildSprite(NPCS[id].look); } catch (e) {} }
      const spr = SPR[id]; if (!spr) continue;
      const dir = n === 1 ? 0 : i < n / 2 ? 2 : 1;
      const fr = (spk === i && Math.floor(t / 220) % 2) ? 1 : 0;
      let c = spr[dir] && spr[dir][fr] || spr[0][0]; if (!c || !c.width) c = spr[0][0]; if (!c || !c.width) continue; const hd = c.hd || 1;
      const k = Math.max(1, Math.round(44 / (c.height / hd))) / hd;
      const w = c.width * k, h = c.height * k;
      const cx = n === 1 ? 96 : 46 + i * (100 / Math.max(1, n - 1)), by = 86 - (spk === i ? Math.round(Math.abs(Math.sin(t / 160))) : 0);
      x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(cx, 87, w * .32, 2.5, 0, 0, 7); x.fill();
      // 회상은 빛바랜 색 — ctx.filter는 일부 브라우저에서 그림이 통째로 사라져서 직접 물들인다
      x.drawImage(EW.sc.past ? sepiaOf(c) : c, Math.round(cx - w / 2), Math.round(by - h), Math.round(w), Math.round(h));
      if (spk === i) { x.fillStyle = '#fff'; x.fillRect(Math.round(cx - 1), Math.round(by - h - 7), 3, 3); x.fillStyle = '#2a1d2b'; x.fillRect(Math.round(cx), Math.round(by - h - 4), 1, 2); }
      const em = EW.lines[EW.i] && EW.lines[EW.i][2];
      if (spk === i && em && t - EW.emoteT < 1400) { x.font = 'bold 10px sans-serif'; x.fillStyle = '#fff'; x.fillRect(Math.round(cx + w / 4), Math.round(by - h - 14), 12, 11); x.fillStyle = '#2a1d2b'; x.fillText(em, Math.round(cx + w / 4 + 3), Math.round(by - h - 5)); }
      } catch (e) { /* 한 사람 그리다 실패해도 나머지는 그린다 */ }
    }
    EW.raf = requestAnimationFrame(ewDraw);
  }
  let ewTyping = null;
  function ewShow() {
    const el = document.getElementById('elsewhere');
    const L = EW.lines[EW.i]; if (!L) return ewEnd();
    const who = ewCast(L[0]);
    el.querySelector('.ew-name').textContent = who.name;
    el.querySelector('.ew-pic').innerHTML = safe(() => portraitHTML(who.id, NPCS[who.id] && NPCS[who.id].look, 'neutral')) || '';
    const tx = el.querySelector('.ew-text'), full = String(L[1]);
    clearInterval(ewTyping); let k = 0; tx.textContent = '';
    ewTyping = setInterval(() => { k += 2; tx.textContent = full.slice(0, k); if (k >= full.length) { clearInterval(ewTyping); ewTyping = null; } }, 22);
    EW.emoteT = performance.now();
    try { AudioSys.sfx('blip'); } catch (e) {}
  }
  function ewNext() {
    if (!EW.on) return;
    if (EW.cardOn) { hideCard(); return; }
    if (ewTyping) { clearInterval(ewTyping); ewTyping = null; document.querySelector('#elsewhere .ew-text').textContent = String(EW.lines[EW.i][1]); return; }
    EW.i++; if (EW.i >= EW.lines.length) return ewEnd(); ewShow();
  }
  function ewEnd() {
    const el = document.getElementById('elsewhere');
    EW.on = false; cancelAnimationFrame(EW.raf); clearInterval(ewTyping); ewTyping = null;
    EW.cardOn = false; clearTimeout(cardT); { const cc = el.querySelector('.ew-card'); if (cc) cc.classList.remove('on'); }
    el.classList.remove('on', 'past');
    window._elseOn = false; cutOpen = false;
    try { $('#hud').style.opacity = ''; } catch (e) {}
    S.elseSeen = S.elseSeen || {}; S.elseSeen[EW.sc.id] = (S.elseSeen[EW.sc.id] || 0) + 1;
    if (typeof diaryAdd === 'function') safe(() => diaryAdd('scene', EW.sc.cap));
    try { save(); } catch (e) {}
  }
  function playElsewhere(sc) {
    if (!sc) return false;
    for (const c of sc.cast) if (!NPCS[c[0]] || !SPR[c[0]]) return false;
    EW.sc = sc; EW.lines = sc.lines(); EW.i = 0; EW.on = true;
    window._elseOn = true; cutOpen = true; try { clearHeld(); } catch (e) {}
    try { $('#hud').style.opacity = '.25'; } catch (e) {}
    const el = document.getElementById('elsewhere');
    el.classList.toggle('past', !!sc.past); el.classList.add('on');
    el.querySelector('.ew-cap').textContent = sc.cap;
    try { AudioSys.sfx('secret'); } catch (e) {}
    ewShow(); EW.raf = requestAnimationFrame(ewDraw);
    return true;
  }
  window.playElsewhere = id => playElsewhere(ELSE.find(s => s.id === id));
  (function bindEW() {
    const el = document.getElementById('elsewhere');
    el.addEventListener('click', e => { if (e.target.closest('.ew-skip')) { e.stopPropagation(); return ewEnd(); } ewNext(); });
    window.addEventListener('keydown', e => {
      if (!EW.on) return;
      if (['Enter', ' ', 'e', 'E', 'z', 'Z'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); ewNext(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); ewEnd(); }
      else e.stopImmediatePropagation();
    }, true);
  })();
  function pickScene() {
    const seen = S.elseSeen || {};
    let pool = ELSE.filter(s => { try { return !s.cond || s.cond(); } catch (e) { return false; } }).filter(s => s.cast.every(c => NPCS[c[0]] && SPR[c[0]]));
    // 그 장소 근처에서만: 과거 회상 · 지역 이야기
    pool = pool.filter(s => typeof window.sceneHere !== 'function' || window.sceneHere(s));
    if (!pool.length) return null;
    // 같은 회상 · 장면은 다시 나오지 않는다 (한 번 본 건 벨폰 「회상 앨범」에서 다시 볼 수 있다)
    pool = pool.filter(s => !seen[s.id]);
    if (!pool.length) return null;
    // 이곳에서만 볼 수 있는 장면(회상 · 지역 이야기)이 있으면 그쪽을 더 자주
    const local = pool.filter(s => s.past || s.maps);
    if (local.length && Math.random() < .6) return rnd(local);
    return rnd(pool);
  }
  function maybeElsewhere(bonus) {
    if (window.inPuzzleZone && window.inPuzzleZone()) return false;
    if (!S || S.evOn === false || S.elseOn === false) return false;
    if (dlgOpen || panelOpen || cutOpen || EVT || transitioning || window._tutOpen || window._raidOn || EW.on) return false;
    if (!flag('met_bruno')) return false; // 튜토리얼 끝난 뒤부터
    S.elseSteps = (S.elseSteps || 0) + 1 + (bonus || 0);
    if (S.elseNext === undefined) S.elseNext = 110 + (Math.random() * 60 | 0);
    if (S.elseSteps < S.elseNext) {
      // 아직 못 본 회상이 일어난 곳 근처라면, 걸음마다 조금씩 확률로 먼저 재생
      if (S.elseSteps < 35 || Math.random() > .025 || typeof window.sceneHere !== 'function') return false;
      const seen0 = S.elseSeen || {};
      if (!ELSE.some(s => (s.past || s.maps) && !seen0[s.id] && window.sceneHere(s) && s.cast.every(c => NPCS[c[0]] && SPR[c[0]]))) return false;
    }
    const sc = pickScene(); if (!sc) return false;
    S.elseSteps = 0; S.elseNext = 160 + (Math.random() * 100 | 0); S.elseLast = sc.id; window._lastBigEv = Date.now();
    clearHeld(); window._evtLock = Date.now() + 1200;
    setTimeout(() => { if (!dlgOpen && !cutOpen && !transitioning && !EVT) playElsewhere(sc); }, 500);
    return true;
  }
  window.maybeElsewhere = maybeElsewhere;

  // ======================================================================
  // 🗿 랜드마크 조형물 — 지역마다 개성 있는 조형물 (도트)
  //   발자리(§)는 못 지나가는 칸. 바라보고 E로 조사. 하루 한 번 작은 축복.
  // ======================================================================
  SOLID.add('§');
  const LM_CH = '§';
  const LANDMARKS = [
    // ---- 성내 (지역마다 하나씩)
    { id: 'lm_bell', map: 'town', at: m => [m.cx + 9, 9], fw: 3, fh: 3, n: '정규의 종탑', sub: '북문 앞 · 종 모양 동상',
      d: '북문 앞, 커다란 종이 공중에 떠 있는 것 같은 청동 동상. 가까이서 보니 종의 단면이 정확히 정규분포 곡선이다.\n받침돌: 「가운데에 가장 많이, 양 끝에 가장 적게. 그러나 양 끝에도 누군가는 있다.」',
      buff: { status: { 고양: 3 } }, buffT: '종을 손바닥으로 두드리자 낮은 소리가 오래 울린다. 마음이 가운데로 모인다.', lesson: '정규분포: 평균 근처 값이 가장 흔하고, 평균에서 멀수록 드물다. μ±1σ 안에 약 68%, ±2σ 안에 약 95%.',
      draw(p) { p.R(14, 38, 20, 8, '#8a8494').R(12, 44, 24, 4, '#6a6478').R(16, 40, 16, 2, '#a8a0b0'); for (let i = -14; i <= 14; i++) { const h = Math.round(28 * Math.exp(-i * i / 50)); p.R(24 + i, 38 - h, 1, h, i < -3 ? '#b07a3a' : i > 3 ? '#8a5a2a' : '#c88a4a'); } p.R(20, 12, 3, 22, '#e0aa6a').R(23, 4, 2, 6, '#5a4a3a').C(24, 3, 2, '#e1b13d').R(10, 36, 28, 2, '#e1b13d'); } },
    { id: 'lm_dice', map: 'town', at: m => [m.cx + 9, 62], fw: 2, fh: 3, n: '주사위 오벨리스크', sub: '남문 앞 · 기념비',
      d: '남문 앞에 정육면체 주사위 세 개가 탑처럼 쌓여 있다. 각 주사위는 다른 면이 위를 향한다: 1, 3, 6.\n비문: 「같은 주사위도 매번 다른 얼굴을 보인다. 그래서 우리는 한 번이 아니라 여러 번을 본다.」',
      buff: { status: { 축복: 3 } }, buffT: '가장 위 주사위를 쓰다듬었다. 손끝이 짜릿하다. 오늘은 운이 따를 것 같다.', lesson: '주사위 한 개의 기댓값은 3.5. 여러 번 던질수록 평균이 3.5에 가까워진다(큰 수의 법칙).',
      draw(p) { const die = (x0, y0, s, pips, c) => { p.R(x0, y0, s, s, c).R(x0, y0, s, 2, '#ffffff').R(x0, y0 + s - 2, s, 2, '#cfc8bc'); pips.forEach(([a, b]) => p.R(x0 + a, y0 + b, 2, 2, '#2a2a3a')); }; p.R(2, 42, 28, 6, '#8a8494'); die(4, 26, 16, [[3, 3], [11, 3], [7, 7], [3, 11], [11, 11], [3, 7]], '#f6f0e4'); die(6, 12, 14, [[3, 3], [6, 6], [9, 9]], '#f0eadc'); die(9, 2, 10, [[4, 4]], '#e8e0d0'); p.R(13, 6, 2, 2, '#c83a3a'); } },
    { id: 'lm_tails', map: 'town', at: m => [m.cx + 23, m.cy + 3], fw: 3, fh: 2, n: '세 꼬리 석상', sub: '동쪽 길목 · 수인 거리의 상징',
      d: '꼬리 세 개가 서로 감기며 하늘로 솟은 석상. 여우, 늑대, 고양이 꼬리다. 받침돌에 「꼬리표」 셋이 몰래 새긴 듯한 낙서: 「형님 왔다 감」.\n정식 비문: 「길이를 재지 마라. 그저 흔들게 하라. — 칙령 폐지 기념」',
      buff: { heal: 6, status: { 고양: 2 } }, buffT: '석상 꼬리 끝이 반들반들하다. 다들 만지고 지나가나 보다. 당신도 만졌다. 기분이 폭신해진다.', lesson: '이상치(outlier)는 「틀린 값」이 아니라 「드문 값」이다. 무작정 빼면 자료가 거짓말을 한다.',
      draw(p) { p.R(4, 26, 40, 6, '#8a8494').R(6, 24, 36, 3, '#a8a0b0'); const tail = (x0, col, tip, sw) => { for (let y = 0; y < 22; y++) { const xx = x0 + Math.round(Math.sin(y / 4 + sw) * 3); p.R(xx, 23 - y, 5 - (y > 16 ? 1 : 0), 1, y > 17 ? tip : col); } }; tail(10, '#f0c878', '#fff4e6', 0); tail(21, '#5a5a66', '#c8c8d0', 1.5); tail(32, '#f3a6bf', '#ffe6ee', 3); } },
    { id: 'lm_hist', map: 'town', at: m => [m.cx - 28, m.cy + 6], fw: 3, fh: 2, n: '히스토그램 화단', sub: '서쪽 주택가 · 동네 정원',
      d: '높이가 다른 꽃기둥 일곱 개가 나란히 서 있다. 가운데가 제일 높고 양옆으로 낮아진다. 서쪽 주민들이 「우리 동네 키 분포」를 꽃으로 심었다고 한다.\n맨 오른쪽 기둥 하나만 유난히 높다. 팻말: 「바르그 씨」.',
      buff: { heal: 8 }, buffT: '꽃향기를 깊이 들이마셨다. 몸이 가뿐하다.', lesson: '히스토그램: 자료를 구간으로 나눠 구간별 개수를 막대로 그린 것. 모양을 보면 치우침과 이상치가 보인다.',
      draw(p) { p.R(2, 26, 44, 6, '#7a5a3a').R(2, 26, 44, 2, '#9a7a4a'); [6, 10, 16, 20, 14, 8, 18].forEach((h, i) => { const x0 = 4 + i * 6; p.R(x0, 26 - h, 5, h, '#4aa84a').R(x0, 26 - h, 5, 2, ['#ff7ab0', '#ffe066', '#e84a4a', '#7ae0ff', '#ff9a3a', '#c8a8ff', '#ff7ab0'][i]); }); } },
    { id: 'lm_scale', map: 'town', at: m => [m.cx + 16, m.cy - 9], fw: 3, fh: 3, n: '공정의 저울', sub: '상회 거리 · 상인 조합 기념물',
      d: '거대한 청동 저울. 양쪽 접시에 각각 「관측」과 「기대」라고 새겨져 있다. 바람이 불면 아주 조금 흔들리다가 다시 균형을 찾는다.\n받침: 「차이가 작으면 우연, 크면 의심하라. 그 경계는 미리 정해 두어라.」',
      buff: { focus: 1 }, buffT: '저울이 균형을 찾는 걸 한참 바라봤다. 머리가 맑아진다.', lesson: 'χ² 적합도 검정: Σ(관측−기대)²/기대가 크면 「우연이라 보기 어렵다」. 기준(유의수준)은 미리 정한다.',
      draw(p) { p.R(22, 8, 4, 32, '#8a6a3a').R(16, 40, 16, 6, '#6a6478').R(6, 8, 36, 3, '#c8902a').C(24, 7, 3, '#e1b13d'); p.L(8, 11, 4, 24, '#c8a83a').L(8, 11, 12, 24, '#c8a83a').L(40, 11, 36, 22, '#c8a83a').L(40, 11, 44, 22, '#c8a83a'); p.E(8, 26, 7, 2, '#e1b13d').E(40, 24, 7, 2, '#e1b13d').R(4, 22, 3, 3, '#7ac84a').R(38, 20, 4, 3, '#e84a4a'); } },
    // ---- 숲
    { id: 'lm_oak', map: 'forest', at: () => [24, 21], fw: 3, fh: 3, n: '나이테 고목', sub: '속삭이는 숲 · 천 년 된 그루터기',
      d: '어마어마하게 큰 그루터기. 나이테 사이 간격이 해마다 다르다. 넓은 해는 비가 많았고, 좁은 해는 가물었다.\n누군가 나이테를 세어 놓은 표를 못으로 박아 두었다. 「평균 간격 2.1mm · 표준편차 0.6mm」',
      buff: { heal: 6, cure: ['피로'] }, buffT: '그루터기에 기대 앉았다. 숲이 조용히 숨 쉬는 소리가 들린다.', lesson: '표준편차: 값들이 평균에서 평균적으로 얼마나 떨어져 있는지. 나이테 간격이 들쭉날쭉할수록 크다.',
      draw(p) { p.E(24, 34, 21, 10, '#6a4a2a').E(24, 30, 20, 9, '#8a6a3a'); [16, 12, 8, 4].forEach((r, i) => p.E(24, 30, r, r * .45, i % 2 ? '#b08a5a' : '#c8a070')); p.C(24, 30, 1.5, '#6a4a2a').R(4, 34, 4, 8, '#5a3a20').R(40, 34, 4, 8, '#5a3a20').R(30, 18, 2, 8, '#4aa84a').E(31, 17, 3, 2, '#5ac85a'); } },
    { id: 'lm_cairn', map: 'forest', at: () => [37, 12], fw: 2, fh: 3, n: '랜덤워크 돌탑', sub: '숲길 갈림목 · 길 잃은 자들의 탑',
      d: '길 잃은 사람들이 돌을 하나씩 얹고 간 탑. 기울었는데 안 무너진다.\n맨 아래 돌: 「앞이면 오른쪽, 뒤면 왼쪽으로 갔다가 결국 여기로 돌아왔다. — 레이」',
      buff: { status: { 축복: 2 } }, buffT: '돌 하나를 주워 맨 위에 얹었다. 탑이 아주 조금 흔들리고 멈췄다.', lesson: '랜덤워크: 매번 무작위로 한 걸음씩. 오래 걸으면 출발점에서 평균적으로 √n 걸음쯤 멀어진다.',
      draw(p) { p.R(2, 40, 28, 6, '#6a6478'); [[6, 32, 20, 9], [8, 24, 16, 8], [10, 17, 13, 7], [12, 11, 10, 6], [14, 6, 7, 5], [16, 2, 5, 4]].forEach(([x0, y0, w, h], i) => p.E(x0 + w / 2 + (i % 2 ? 1 : -1), y0 + h / 2, w / 2, h / 2, ['#9a94a8', '#8a8498', '#a8a2b6', '#7a7488', '#b0aac0', '#8a8498'][i])); p.R(9, 35, 3, 1, '#c8c2d6'); } },
    // ---- 동굴 · 던전
    { id: 'lm_crys', map: 'cave', at: () => [21, 22], fw: 3, fh: 2, n: '산점도 수정 군락', sub: '이상치 동굴 · 빛나는 수정밭',
      d: '수정들이 비스듬한 띠 모양으로 자라 있다. 왼쪽 아래에서 오른쪽 위로 갈수록 크다. 딱 하나, 띠에서 멀리 떨어진 커다란 수정이 혼자 빛난다.\n감리의 낙서: 「저놈이 이상치. 근데 제일 비싸다.」',
      buff: { focus: 1 }, buffT: '외따로 떨어진 수정을 만지자 차갑고 맑은 빛이 손바닥에 남는다.', lesson: '산점도: 두 변수를 점으로 찍은 그림. 점들이 오른쪽 위로 모이면 양의 상관. 띠에서 멀리 떨어진 점은 이상치.',
      draw(p) { p.R(0, 26, 48, 6, '#3a3442'); const cr = (x0, h, c) => { p.R(x0, 26 - h, 3, h, c).R(x0 + 1, 26 - h + 1, 1, h - 2, '#ffffff'); }; [[3, 4], [9, 6], [15, 8], [21, 10], [27, 13], [33, 15], [39, 18]].forEach(([x0, h], i) => cr(x0, h, i % 2 ? '#7ae0ff' : '#9affc8')); cr(10, 22, '#ff7ab0'); p.R(9, 3, 5, 2, '#ffd0e0'); } , light: 'y' },
    { id: 'lm_varscale', map: 'dun1', at: () => [28, 20], fw: 2, fh: 2, n: '기울어진 분산의 저울', sub: '분산의 미궁 · 오래된 석상',
      d: '한쪽으로 크게 기운 돌 저울. 무거운 쪽 접시에 「(x−μ)²」라고 새겨져 있다. 멀리 떨어진 값일수록 제곱이 되어 더 무겁게 내려앉는다.\n아래 작은 글씨: 「멀리 간 하나가, 가까운 열을 이긴다.」',
      buff: { status: { 고양: 2 }, heal: 3 }, buffT: '기운 접시를 손으로 받쳐 보았다. 꿈쩍도 않는다. 그래도 왠지 힘이 난다.', lesson: '분산 = 편차 제곱의 평균. 제곱 때문에 평균에서 멀리 떨어진 값 하나가 분산을 크게 키운다.',
      draw(p) { p.R(14, 6, 4, 22, '#7a7488').R(8, 26, 16, 6, '#6a6478'); p.L(3, 4, 29, 14, '#a8a2b6').L(3, 5, 29, 15, '#8a8498'); p.E(4, 10, 4, 2, '#9a94a8').E(28, 20, 4, 2, '#9a94a8').R(26, 16, 5, 3, '#c83a3a'); }, light: 'L' },
    { id: 'lm_arch', map: 'dunW', at: () => [28, 12], fw: 3, fh: 2, n: '신뢰구간 아치', sub: '추정의 지하수로 · 물길 위 아치',
      d: '물길 위에 두 기둥이 서 있고 그 사이를 아치가 잇는다. 왼쪽 기둥에 「하한」, 오른쪽에 「상한」. 아치 한가운데 「x̄」.\n물속 어딘가에 「μ」라고 새긴 돌이 있다는데, 그게 아치 아래에 있는지는 아무도 모른다.',
      buff: { focus: 1 }, buffT: '아치 아래로 지나가는 물소리가 일정하다. 집중이 잘 된다.', lesson: '95% 신뢰구간: 같은 방법으로 구간을 100번 만들면 약 95번은 μ를 포함한다. 이번 구간이 μ를 포함할 「확률」을 말하는 건 아니다.',
      draw(p) { p.R(2, 8, 6, 24, '#8a8498').R(40, 8, 6, 24, '#8a8498'); for (let i = 0; i <= 38; i++) { const y = Math.round(10 - 8 * Math.sin(i / 38 * Math.PI)); p.R(5 + i, y, 1, 4, '#a8a2b6'); } p.R(22, 2, 4, 4, '#ffe066'); p.R(2, 30, 44, 2, '#5aa2e6'); }, light: 'y' },
    { id: 'lm_stele', map: 'dunS', at: () => [10, 10], fw: 2, fh: 2, n: '기각의 비석', sub: '검정의 폐성채 · 이름 없는 비석',
      d: '금이 간 비석. 위쪽에 「H₀」, 그 위에 칼로 그은 줄. 그 아래 수많은 날짜.\n맨 아래 한 줄만 새것이다: 「다시 검정해 주길 바라며.」',
      buff: { cure: ['저주', '혼란'] }, buffT: '비석 앞에 잠시 고개를 숙였다. 어깨가 가벼워진다.', lesson: '귀무가설 기각은 「증거가 충분하다」는 뜻. 제1종 오류(α): 참인 H₀를 잘못 기각할 확률.',
      draw(p) { p.R(6, 4, 20, 26, '#7a7488').R(8, 2, 16, 3, '#8a8498').R(4, 28, 24, 4, '#5a5468'); p.R(12, 8, 8, 2, '#c8c2d6').R(10, 13, 12, 1, '#c8c2d6').R(10, 16, 12, 1, '#c8c2d6').R(10, 19, 9, 1, '#c8c2d6').L(9, 6, 23, 11, '#c83a3a').L(18, 20, 22, 28, '#3a3442'); }, light: 'L' },
    { id: 'lm_brazier', map: 'dunE', at: () => [16, 14], fw: 2, fh: 2, n: 'χ² 화로', sub: '범주의 화염 미궁 · 꺼지지 않는 불',
      d: '네모난 화로에 칸이 아홉 개. 칸마다 불꽃 높이가 다르다. 관측과 기대가 다른 칸일수록 불이 높게 솟는다.\n불꽃 사이로 숫자가 피어오른다: 「Σ」',
      buff: { status: { 고양: 3 } }, buffT: '화로 앞에서 손을 녹였다. 뜨겁지 않은 불이다.', lesson: '분할표의 기대도수 = (행 합 × 열 합) ÷ 전체 합. 관측과 기대의 차이가 클수록 χ²가 커진다.',
      draw(p) { p.R(2, 16, 28, 14, '#5a5468').R(2, 16, 28, 2, '#8a8498'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) p.R(4 + i * 9, 19 + j * 5, 7, 4, '#2a2432'); [10, 4, 14].forEach((h, i) => { p.E(8 + i * 9, 16 - h / 2, 3, h / 2, '#ff922b').E(8 + i * 9, 16 - h / 3, 1.5, h / 3, '#ffe066'); }); }, light: 'L' },
    // ---- 실내
    { id: 'lm_crest', map: 'castle', at: m => [Math.floor(m.w / 2) - 5, m.h - 4], fw: 2, fh: 2, n: '왕가의 문장 석상', sub: '왕성 · 벨레스타 왕가 문장',
      d: '방패 위에 종 모양 곡선과 저울이 새겨진 왕가 문장. 방패 가장자리 두 군데가 정으로 쪼아 지워져 있다. 꼭 이름 두 개가 있던 자리처럼.',
      buff: { focus: 1 }, buffT: '문장의 지워진 자리를 손끝으로 쓸었다. 거친 감촉이 오래 남는다.', lesson: '표본에서 일부를 「빼고」 평균을 내면, 그건 그 집단의 평균이 아니게 된다(선택 편향).',
      draw(p) { p.R(4, 26, 24, 6, '#8a8494'); p.S(2, [[6, 25], [6, 25], [6, 25], [6, 25], [6, 25], [6, 25], [6, 25], [6, 25], [6, 25], [6, 25], [6, 25], [7, 24], [7, 24], [8, 23], [9, 22], [10, 21], [11, 20], [13, 18], [14, 17], [15, 16]], '#a82a3a'); for (let i = -6; i <= 6; i++) { const h = Math.round(7 * Math.exp(-i * i / 10)); p.R(16 + i, 12 - h, 1, h, '#e1b13d'); } p.R(9, 14, 14, 1, '#e1b13d').R(5, 4, 3, 3, '#c8c2d6').R(24, 4, 3, 3, '#c8c2d6'); } },
    { id: 'lm_trophy', map: 'advguild', at: m => [m.w - 4, m.h - 4], fw: 2, fh: 2, n: '「표본의 잔」 트로피', sub: '모험가 길드 · 길드 상징',
      d: '거대한 금 술잔. 잔 안쪽에 길드원들의 이름이 빼곡하게 새겨져 있다. 맨 아래 빈칸이 하나. 받침: 「다음 표본은 너다」.',
      buff: { gold: 3 }, buffT: '잔을 닦아 주었다. 접수원 루나가 수고비라며 동전을 준다.', lesson: '표본은 모집단을 대표해야 한다. 한 명만 보고 길드 전체를 판단하지 말 것(n ≥ 30 권장).',
      draw(p) { p.S(2, [[4, 27], [4, 27], [5, 26], [5, 26], [6, 25], [7, 24], [8, 23], [10, 21], [12, 19], [13, 18]], '#e1b13d').R(8, 3, 3, 5, '#fff4c0').R(14, 12, 4, 10, '#c8902a').R(8, 22, 16, 3, '#e1b13d').R(6, 25, 20, 6, '#6a4a2a'); } },
    { id: 'lm_globe', map: 'libB', at: m => [Math.floor(m.w / 2), 5], fw: 2, fh: 2, n: '지식의 천구의', sub: '도서관 지하 서고 · 별자리 천구의',
      d: '청동 고리 안에서 유리 구슬이 천천히 돈다. 구슬 안의 별들은 하나하나가 이 도서관 책 한 권이라고 한다. 오늘 밤 가장 밝은 별은 「t분포 입문」.',
      buff: { focus: 1 }, buffT: '천구의를 한 바퀴 돌렸다. 머릿속 책장이 정리되는 느낌.', lesson: '표본이 작고 σ를 모르면 정규분포 대신 t분포(자유도 n−1)를 쓴다. n이 커지면 t분포는 정규분포에 가까워진다.',
      draw(p) { p.R(10, 26, 12, 4, '#6a4a2a').R(14, 22, 4, 4, '#8a6a3a'); p.C(16, 12, 10, '#2a3a7a').C(16, 12, 8, '#3a5ab8'); [[12, 8], [19, 10], [14, 15], [21, 16], [17, 6]].forEach(([a, b]) => p.D(a, b, '#ffe066')); p.E(16, 12, 12, 3, 'X').E(16, 12, 12, 2, 'X'); p.L(4, 12, 28, 12, '#c8902a'); } },
    { id: 'lm_idol', map: 'temple', at: m => [2, m.h - 4], fw: 2, fh: 2, n: '스토카 여신상', sub: '신전 · 우연의 여신',
      d: '두 손에 주사위를 든 작은 여신상. 눈을 감고 웃는다. 발치에 공양된 동전들이 정확히 앞면 반, 뒷면 반.',
      buff: { status: { 축복: 3 } }, buffT: '여신상 앞에 손을 모았다. 주사위가 미소 짓는 것 같다.', lesson: '확률은 「한 번의 결과」를 맞히는 게 아니라 「많이 반복했을 때의 비율」을 말한다.',
      draw(p) { p.R(6, 26, 20, 6, '#c8c0d8'); p.E(16, 18, 6, 9, '#f2ecf6').C(16, 7, 4, '#f2ecf6').R(9, 14, 3, 3, '#fbfbf4').R(20, 14, 3, 3, '#fbfbf4').D(10, 15, '#2a2a3a').D(21, 15, '#2a2a3a').R(13, 2, 6, 2, '#e1b13d'); } }
  ];
  window.LANDMARKS = LANDMARKS;
  const LM_IMG = {};
  function lmImage(lm) {
    if (LM_IMG[lm.id]) return LM_IMG[lm.id];
    const p = painter(lm.fw * 16, lm.fh * 16); lm.draw(p); p.O();
    return (LM_IMG[lm.id] = p.c);
  }
  // 빈 바닥 찾기 + 길을 막지 않는지 확인
  function placeLandmarks() {
    LANDMARKS.forEach(lm => {
      const m = MAPS[lm.map]; if (!m || !m.g) return;
      m.landmarks = m.landmarks || [];
      if (m.landmarks.some(l => l.id === lm.id)) return;
      const plain = m.theme === 'town' || m.theme === 'forest' ? '.' : (m.id === 'temple' ? 'M' : '_');
      const at = (x, y) => (m.g[y] || [])[x];
      const busy = new Set();
      for (const id in NPCS) { const n = NPCS[id]; if (n.map !== m.id) continue; if (n.at) busy.add(n.at.join(',')); if (n.rel && m.cx != null) busy.add((m.cx + n.rel[0]) + ',' + (m.cy + n.rel[1])); }
      if (m.slots) Object.values(m.slots).forEach(p => busy.add(p.join(',')));
      if (m.start) busy.add(m.start.join(','));
      if (m.arrive) Object.values(m.arrive).forEach(p => busy.add(p[0] + ',' + p[1]));
      (m.landmarks || []).forEach(l => { for (let j = -1; j <= l.fh; j++) for (let i = -1; i <= l.fw; i++) busy.add((l.x + i) + ',' + (l.y + j)); });
      const pass = (x, y, blk) => { const c = at(x, y); return c !== undefined && !SOLID.has(c) && !(blk && blk.has(x + ',' + y)); };
      const seeds = [];
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if ('D^vE'.includes(at(x, y))) seeds.push([x, y]);
      if (m.start) seeds.push(m.start);
      (m.edgeWarps || []).forEach(e => { if (e.side === 'W' || e.side === 'E') for (let y = e.y0; y <= e.y1; y++) seeds.push([e.side === 'W' ? 1 : m.w - 2, y]); else for (let x = e.x0; x <= e.x1; x++) seeds.push([x, e.side === 'N' ? 1 : m.h - 2]); });
      const reach = blk => { const seen = new Set(), q = []; const push = (x, y) => { const k = x + ',' + y; if (!seen.has(k) && (pass(x, y, blk) || 'D^vE'.includes(at(x, y)))) { seen.add(k); q.push([x, y]); } }; seeds.forEach(([x, y]) => { const k = x + ',' + y; if (!seen.has(k)) { seen.add(k); q.push([x, y]); } }); while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) continue; if (blk && blk.has(nx + ',' + ny)) continue; if (!pass(nx, ny, blk) && !'D^vE'.includes(at(nx, ny))) continue; push(nx, ny); } } return seen; };
      const base = reach(null);
      const [ax, ay] = lm.at(m);
      const cands = [];
      for (let y = 1; y < m.h - lm.fh; y++) for (let x = 1; x < m.w - lm.fw; x++) cands.push([x, y, (x - ax) ** 2 + (y - ay) ** 2]);
      cands.sort((a, b) => a[2] - b[2]);
      for (const [x, y, d2] of cands) {
        if (d2 > 30 * 30) break;
        let ok = true;
        for (let j = 0; j < lm.fh && ok; j++) for (let i = 0; i < lm.fw && ok; i++) if (at(x + i, y + j) !== plain || !base.has((x + i) + ',' + (y + j))) ok = false;
        // 둘레 한 칸: 문 · 계단 · 표지판 · 상자 · 인물 자리 없음
        for (let j = -1; j <= lm.fh && ok; j++) for (let i = -1; i <= lm.fw && ok; i++) { const c = at(x + i, y + j); if (c && 'D^vSCEgQ'.includes(c)) ok = false; if (busy.has((x + i) + ',' + (y + j))) ok = false; }
        // 앞(아래쪽 가운데)은 걸어서 설 수 있어야 조사 가능
        if (ok && !pass(x + (lm.fw >> 1), y + lm.fh)) ok = false;
        if (!ok) continue;
        const blk = new Set(); for (let j = 0; j < lm.fh; j++) for (let i = 0; i < lm.fw; i++) blk.add((x + i) + ',' + (y + j));
        const after = reach(blk);
        if (after.size !== base.size - blk.size) continue; // 다른 곳이 막히면 안 된다
        for (let j = 0; j < lm.fh; j++) for (let i = 0; i < lm.fw; i++) m.g[y + j][x + i] = LM_CH;
        m.landmarks.push({ id: lm.id, x, y, fw: lm.fw, fh: lm.fh });
        break;
      }
    });
  }
  function stampLandmarks(m) { (m && m.landmarks || []).forEach(l => { for (let j = 0; j < l.fh; j++) for (let i = 0; i < l.fw; i++) if (m.g[l.y + j]) m.g[l.y + j][l.x + i] = LM_CH; }); }
  function lmAt(x, y) { return (MAP && MAP.landmarks || []).find(l => x >= l.x && x < l.x + l.fw && y >= l.y && y < l.y + l.fh) || null; }
  function lmTurn(pl) {
    const lm = LANDMARKS.find(l => l.id === pl.id); if (!lm) return null;
    const svg = `<div class="pxobj" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%, #fff6e0, #d8c8a8)"><img alt="" src="${lmImage(lm).toDataURL()}" style="width:86%;height:86%;object-fit:contain;image-rendering:pixelated"></div>`;
    const day = Math.floor((S.time || 0) / DAY); S.lmDay = S.lmDay || {};
    const used = S.lmDay[lm.id] === day;
    S.lmSeen = S.lmSeen || {}; const first = !S.lmSeen[lm.id]; S.lmSeen[lm.id] = true;
    const seenN = Object.keys(S.lmSeen).length, LMN = Object.values(MAPS).reduce((a, m) => a + ((m.landmarks || []).length), 0);
    const fx = first ? [`🗿 랜드마크 발견 ${seenN}/${LMN}`] : [];
    if (first && seenN === LMN) { fx.push(...applyFx({ gold: 60, focus: 2 })); fx.push('🏆 모든 랜드마크를 둘러봤다!'); }
    return { title: lm.n, sub: lm.sub, svg, skin: 'stone', desc: lm.d, fx, choices: [
      { t: used ? '오늘은 이미 손을 얹었다' : '조형물에 손을 얹는다', tag: used ? '내일 다시' : '하루 한 번 · 작은 축복', run: () => { if (used) return { title: lm.n, sub: lm.sub, svg, skin: 'stone', desc: '오늘은 이미 축복을 받았다. 조형물이 조용하다.', choices: GO }; S.lmDay[lm.id] = day; return { title: lm.n, sub: lm.sub, svg, skin: 'stone', desc: lm.buffT, fx: applyFx(lm.buff), choices: GO }; } },
      { t: '새겨진 뜻을 곱씹어 본다', run: () => ({ title: lm.n, sub: '📐 조형물에 담긴 개념', svg, skin: 'stone', desc: `<div class="lesson">${esc(lm.lesson)}</div>`, choices: GO }) }] };
  }
  window.landmarkTurn = id => { const l = (MAP.landmarks || []).find(x => x.id === id); return l ? lmTurn(l) : null; };

  // ---------------------------------------------------------------- 엔진에 끼우기
  const baseBuild = buildAllMaps;
  window.buildAllMaps = buildAllMaps = function () { const r = baseBuild.apply(this, arguments); safe(placeLandmarks); return r; };
  const baseMods = applyMapMods;
  window.applyMapMods = applyMapMods = function (m) { const r = baseMods.apply(this, arguments); safe(() => stampLandmarks(m)); return r; };
  const baseLayer = renderMapLayer;
  window.renderMapLayer = renderMapLayer = function (map) {
    const cv = baseLayer.apply(this, arguments);
    safe(() => { const x = cv.getContext('2d'); (map.landmarks || []).forEach(l => { const lm = LANDMARKS.find(q => q.id === l.id); if (!lm) return; x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse((l.x + l.fw / 2) * TS, (l.y + l.fh) * TS - 2, l.fw * 7, 3, 0, 0, 7); x.fill(); x.drawImage(lmImage(lm), l.x * TS, l.y * TS); }); });
    return cv;
  };
  const baseLoad = loadMap;
  window.loadMap = loadMap = function (id) {
    const r = baseLoad.apply(this, arguments);
    safe(() => { (MAP.landmarks || []).forEach(l => { const lm = LANDMARKS.find(q => q.id === l.id); if (lm && (MAP.dark || lm.light)) MAP.lights.push([l.x + (l.fw >> 1), l.y + (l.fh >> 1), lm.light || 'y']); }); });
    // 맵을 옮기면 「한편…」 장면이 조금 더 빨리 다가온다
    if (S) S.elseSteps = (S.elseSteps || 0) + 8;
    return r;
  };
  const baseInteract = interact;
  window.interact = interact = function () {
    if (!(dlgOpen || panelOpen || transitioning || cutOpen || window._tutOpen || (typeof eventLocked === 'function' && eventLocked()))) {
      const [fx, fy] = frontTile(); const l = lmAt(fx, fy);
      if (l && MAP.g[fy][fx] === LM_CH) { openTurn(lmTurn(l)); return; }
    }
    return baseInteract.apply(this, arguments);
  };
  // 걸음마다: 「한편…」 장면 차례인지 확인
  const baseArrive = onArrive;
  window.onArrive = onArrive = function () {
    const r = baseArrive.apply(this, arguments);
    safe(() => { if (!dlgOpen && !cutOpen && !EVT && !transitioning) maybeElsewhere(0); });
    return r;
  };

  // ======================================================================
  // 🛠 길 막힘 방지 — 돌발 이벤트로 잠깐 나온 인물이 남아서 길을 막지 않게
  // ======================================================================
  setInterval(() => {
    if (!S || !MAP || typeof ACTORS === 'undefined') return;
    // 이벤트가 끝났는데 남아 있는 임시 인물 정리
    for (let i = ACTORS.length - 1; i >= 0; i--) { const a = ACTORS[i]; if (a.temp && !a.cineTemp && (!EVT || EVT.a !== a) && !dlgOpen && !cutOpen && !transitioning && !(typeof CINE !== 'undefined' && CINE && CINE.on) && !window._raidOn && (!a._born || Date.now() - a._born > 4000)) ACTORS.splice(i, 1); else if (a.temp && !a._born) a._born = Date.now(); }
    // 이벤트가 20초 넘게 멈춰 있으면 풀어 준다 (주인공이 못 움직이는 상태 방지)
    if (EVT && EVT.phase !== 'talk') { EVT._t = EVT._t || Date.now(); if (Date.now() - EVT._t > 20000) { const a = EVT.a, i = ACTORS.indexOf(a); if (i >= 0) ACTORS.splice(i, 1); EVT = null; window._evtLock = 0; } }
  }, 1000);

  // ======================================================================
  // 🏠 건물 · 조형물 뒤로 지나가기 + 뒤에 선 사람은 비쳐 보이기
  // ======================================================================
  const ROOFSET = new Set(typeof ROOFCH !== 'undefined' ? ROOFCH : []);
  function overCell(x, y, m) {
    m = m || MAP; const row = m && m.g[y]; if (!row) return false; const c = row[x];
    if (m.theme === 'town' && ROOFSET.has(c)) return true;
    if (c === LM_CH) { const l = (m.landmarks || []).find(l => x >= l.x && x < l.x + l.fw && y >= l.y && y < l.y + l.fh); return !!l && y < l.y + l.fh - 1; }
    return false;
  }
  window.overCell = overCell; window._dbgFront = () => FRONT;
  const baseWalk = walkable;
  window.walkable = walkable = function (x, y, ign) {
    if (baseWalk.apply(this, arguments)) return true;
    if (!overCell(x, y)) return false;
    if (!ign && ACTORS.some(a => a.x === x && a.y === y)) return false;
    return true;
  };
  // 앞 레이어: 지붕 칸 + 조형물 그림
  let FRONT = null;
  function buildFront() {
    if (!MAP || typeof LAYER === 'undefined' || !LAYER) return (FRONT = null);
    const W = MAP.w, H = MAP.h, cv = document.createElement('canvas'); cv.width = W * TS; cv.height = H * TS;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    const mask = new Uint8Array(W * H); let any = false;
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
      const c = MAP.g[yy][xx];
      if (MAP.theme === 'town' && ROOFSET.has(c)) { x.drawImage(LAYER, xx * TS, yy * TS, TS, TS, xx * TS, yy * TS, TS, TS); mask[yy * W + xx] = 1; any = true; }
    }
    (MAP.landmarks || []).forEach(l => { const lm = LANDMARKS.find(q => q.id === l.id); if (!lm) return; x.drawImage(lmImage(lm), l.x * TS, l.y * TS); for (let j = 0; j < l.fh; j++) for (let i = 0; i < l.fw; i++) mask[(l.y + j) * W + l.x + i] = 1; any = true; });
    FRONT = any ? { cv, mask, map: MAP, layer: LAYER } : null; buildFront._layer = LAYER;
  }
  function drawEnt(ctx, a, t, alpha) {
    const spr = a.spr; if (!spr || !spr[a.dir]) return;
    const frm = spr[a.dir][a.fr || 0] || spr[a.dir][0]; if (!frm) return;
    const bob = (a.bob ? Math.sin(t / 300) * 2 : 0) - (a.hop ? Math.sin(Math.min(1, a.hop) * Math.PI) * 4 : 0) - (a.jz || 0);
    const hd = frm.hd || 1, w = frm.width / hd, h = frm.height / hd;
    ctx.save(); ctx.globalAlpha = alpha;
    if (hd > 1) ctx.drawImage(frm, Math.round((a.px + 8 - w / 2) * hd) / hd, Math.round((a.py + 16 - h + bob) * hd) / hd, w, h);
    else ctx.drawImage(frm, Math.round(a.px + 8 - w / 2), Math.round(a.py + 16 - h + bob));
    ctx.restore();
  }
  window.drawFrontLayer = function (ctx, t, ents) {
    // 지도 그림(LAYER)이 다시 그려지면 지붕 레이어도 다시 (환각의 날이 끝난 뒤 부서진 지붕이 남던 문제)
    if (!FRONT || FRONT.map !== MAP || FRONT.layer !== LAYER) { if (FRONT || buildFront._layer !== LAYER) safe(buildFront); if (!FRONT) return; }
    ctx.drawImage(FRONT.cv, 0, 0);
    const W = MAP.w, M = FRONT.mask, inM = (x, y) => x >= 0 && y >= 0 && x < W && y < MAP.h && M[y * W + x];
    (ents || []).forEach(a => {
      const fx = Math.round(a.px / TS), fy = Math.round(a.py / TS);
      if (overCell(fx, fy)) {
        // 뒤에 있다: 실루엣 + 반투명
        drawEnt(ctx, a, t, .5);
        if (a === PLAYER) { ctx.save(); ctx.globalAlpha = .35 + .15 * Math.sin(t / 200); ctx.fillStyle = '#fff6c0'; ctx.fillRect(a.px + 7, a.py - 14, 2, 2); ctx.restore(); }
      } else {
        // 앞에 서 있는데 머리가 지붕 · 조형물 칸에 걸치면 다시 위에 그린다
        let touch = false; for (let j = 0; j <= 2 && !touch; j++) for (let i = -1; i <= 1 && !touch; i++) if (inM(fx + i, fy - j)) touch = true;
        if (touch) drawEnt(ctx, a, t, 1);
      }
    });
  };

  // ======================================================================
  // 🦘 성내 네 모서리 점핑 트랩
  // ======================================================================
  const PAD_DEF = [{ id: 'NW', n: '북서쪽', at: m => [12, 12] }, { id: 'NE', n: '북동쪽', at: m => [m.w - 13, 12] }, { id: 'SW', n: '남서쪽', at: m => [12, m.h - 13] }, { id: 'SE', n: '남동쪽', at: m => [m.w - 13, m.h - 13] }];
  function placePads() {
    const m = MAPS.town; if (!m || m.jumpPads) return;
    const at = (x, y) => (m.g[y] || [])[x];
    // 출발점에서 걸어갈 수 있는 칸만
    const seen = new Set(), q = [m.start || [m.cx, m.cy]]; seen.add(q[0].join(','));
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k)) continue; const c = at(nx, ny); if (c === undefined || SOLID.has(c)) continue; seen.add(k); q.push([nx, ny]); } }
    const used = [];
    m.jumpPads = PAD_DEF.map(d => {
      const [ax, ay] = d.at(m); let best = null, bd = 1e9;
      for (let y = 2; y < m.h - 2; y++) for (let x = 2; x < m.w - 2; x++) {
        if (at(x, y) !== '.' || !seen.has(x + ',' + y)) continue;
        let ok = true; for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) { const c = at(x + i, y + j); if (c === undefined || 'DESC^vg§'.includes(c)) ok = false; }
        if (!ok) continue; const dd = (x - ax) ** 2 + (y - ay) ** 2; if (dd < bd) { bd = dd; best = [x, y]; }
      }
      return best ? { id: d.id, n: d.n, x: best[0], y: best[1] } : null;
    }).filter(Boolean);
  }
  function padArt() {
    const p = painter(16, 16);
    p.E(8, 9, 7, 5, '#5a5468').E(8, 8, 6, 4, '#8a8498').E(8, 8, 4, 2.5, '#e8604a').E(8, 7.5, 2.5, 1.5, '#ffb070').R(7, 2, 2, 4, '#ffe066').S(1, [[8, 8], [7, 9], [6, 10]], '#ffe066');
    p.O(); return p.c;
  }
  let PAD_IMG = null;
  const baseLayer2 = renderMapLayer;
  window.renderMapLayer = renderMapLayer = function (map) {
    const cv = baseLayer2.apply(this, arguments);
    safe(() => { if (!map.jumpPads) return; PAD_IMG = PAD_IMG || padArt(); const x = cv.getContext('2d'); map.jumpPads.forEach(pd => x.drawImage(PAD_IMG, pd.x * TS, pd.y * TS)); });
    return cv;
  };
  function padTurn(pd) {
    const m = MAPS.town, others = m.jumpPads.filter(o => o !== pd);
    return { title: '점핑 트랩 · ' + pd.n + ' 모서리', sub: '성내 네 모서리를 잇는 용수철 발판', svg: `<div class="pxobj" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#fff3c4,#e8c88a)"><img alt="" src="${(PAD_IMG = PAD_IMG || padArt()).toDataURL()}" style="width:70%;height:70%;image-rendering:pixelated"></div>`,
      skin: 'scroll', many: true,
      desc: '발밑에서 「끼이잉…」 용수철 감기는 소리. 발판에 화살표 네 개가 새겨져 있다.\n「성벽 수리공 전용. 착지 확률 99.7%(±3σ). 나머지 0.3%는 책임지지 않음.」\n어느 모서리로 날아갈까?',
      choices: others.map(o => ({ t: `🦘 ${o.n} 모서리로 점프`, tag: `${Math.round(Math.hypot(o.x - pd.x, o.y - pd.y))}칸`, run: () => { setTimeout(() => jumpTo(pd, o), 80); return null; } })).concat([{ t: '그냥 내려선다', kind: 'ignore', run: () => null }]) };
  }
  let jumping = false;
  function jumpTo(from, to) {
    if (jumping) return; jumping = true;
    clearHeld(); window._evtLock = Date.now() + 2600;
    const sx = PLAYER.px, sy = PLAYER.py, tx = to.x * TS, ty = to.y * TS, dist = Math.hypot(tx - sx, ty - sy);
    const D = Math.min(1700, 700 + dist * .9), H = Math.min(110, 40 + dist * .08), t0 = performance.now();
    try { AudioSys.sfx('door'); } catch (e) {} shake(4);
    PLAYER.moving = 0; PLAYER.dir = Math.abs(tx - sx) > Math.abs(ty - sy) ? (tx > sx ? 2 : 1) : (ty > sy ? 0 : 3);
    const step = now => {
      const k = Math.min(1, (now - t0) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      PLAYER.px = sx + (tx - sx) * e; PLAYER.py = sy + (ty - sy) * e; PLAYER.jz = Math.sin(k * Math.PI) * H; PLAYER.fr = 1;
      if (k < 1) return requestAnimationFrame(step);
      PLAYER.jz = 0; PLAYER.x = to.x; PLAYER.y = to.y; PLAYER.px = tx; PLAYER.py = ty; PLAYER.fr = 0; PLAYER._pad = to.id;
      shake(8); try { AudioSys.sfx('hit'); } catch (e) {} floatText('착지!', '#ffe066');
      S.padJumps = (S.padJumps || 0) + 1; if (S.padJumps === 10) toast('🦘 점핑 트랩 10회 — 성벽 수리공도 이렇게는 안 뛴다.');
      window._evtLock = 0; jumping = false; try { save(); } catch (e) {}
    };
    requestAnimationFrame(step);
  }
  // 점프 중에는 주인공을 공중에 띄워 그린다 (엔진의 그리기는 jz를 모르므로 그림자 위치만 원래대로)
  const baseRender = typeof render === 'function' ? render : null;
  if (baseRender) window.render = render = function (t) {
    if (!PLAYER || !PLAYER.jz) return baseRender.apply(this, arguments);
    const py = PLAYER.py; PLAYER.py = py - PLAYER.jz; try { return baseRender.apply(this, arguments); } finally { PLAYER.py = py; }
  };

  // ======================================================================
  // 🙊 돌발 이벤트를 무시하면: 인물 성격대로 한마디
  // ======================================================================
  const IGNORE_LINES = {
    haru: ['「형님… 바쁘시구나. 괜찮아요! 다음엔 꼭이요!」 꼬리가 축 처진다.', '「앗, 형님! …가셨다. 장부에 「형님 바쁨」 적어 둘게요.」'],
    rei: ['「…네.」 3초 뒤. 「…형님 뒷모습도 괜찮아요.」', '레이가 아무 말 없이 고개를 꾸벅한다. 꼬리가 한 번, 아주 작게 흔들린다.'],
    momo: ['「흥, 당근 안 줄 거예요 깡총!」 …그래도 손은 흔든다.', '「형님 미워! …거짓말이에요. 다음에 봬요 깡총!」'],
    bf_tora: ['「아, 바쁘시구나… 짐 들어 드릴 수도 있었는데…」 토라가 큰 몸을 움츠린다.'],
    bf_nuri: ['「어허, 손님~ 이런 기회 다시 없어요~ 다음엔 두 배 가격!」', '「안 사면 손해인 걸 모르시네~ 기대손실이 얼마나 큰데!」'],
    bf_kong: ['「멍… 아니, 넵! 다음 배달 때 봬요!」 꼬리가 반만 흔들린다.'],
    bf_mio: ['「…흥. 관심 없는 척하는 것도 귀엽네요.」', '「…다음엔 줄자로 묶어 둘 거예요.」'],
    bf_garo: ['「…도망치는 놈은 두 번 도망친다.」', '「…신참. 등 뒤는 늘 조심해라.」'],
    bf_sora: ['「별점 보류! 오늘 당신 운세는 「무관심」이에요~」'],
    bf_dodo: ['「도토리 반 개도 안 줄 거예요!」 볼이 빵빵해진다.'],
    ch_kage: ['「크큭… 나의 어둠이 두려운 건가. 현명한 판단이다.」 망토가 바람에… 안 펄럭인다.', '「…흥. 운명은 다시 우리를 만나게 할 것이다. (내일 이 시간에 또 여기 있을게)」'],
    ch_jei: ['「아 형 읽씹 ㄹㅇ…? 킹받네. 다음엔 꼭 같이 찍자 요이~」', '「제제이야… 형 오늘 폼 안 좋네. 괜찮아 그럴 수 있어.」'],
    fin: ['「쳇, 재미없긴. 주머니는 조심해~」'], leon: ['「다음엔 꼭 대련해 주세요! 돌격 각도 고쳐 올게요!」'],
    pigeon: ['「구구. 무관심도 하나의 표본이오.」'], mimic: ['「…쳇.」 상자가 아주 작게 말했다.'], lyra: ['「♪ 지나가는 그대여~ 박수는 외상으로~ ♪」'],
    skelly: ['「300년 기다렸는데 또 기다리라고? 괜찮아, 시간은 많아! 덜그럭!」'], toby: ['「앗… 혼자 풀어 볼게요… (훌쩍)」'], nurungji: ['누룽지가 꼬리로 당신 발목을 한 번 탁 친다. 고양이식 「흥」이다.'],
    godric: ['「…상자 조심하라니까! 상자가 웃는다고!」'], prime: ['「…2, 3, 5, 7번째 골목. 혼자 갈래요.」'], fairy: ['「까르르~ 다음엔 반짝이 두 배!」'], kai: ['「뽀글… 무시당했다… 뽀글…」'], lost: ['「…다들 그냥 지나가더라. 익숙해.」']
  };
  window.ignoreReaction = function (turn) {
    if (!turn || turn._reacted || !window.EV_DLG) return null;
    const who = turn.who; if (!who || !NPCS[who]) return null;
    const list = IGNORE_LINES[who] || [`${iga(who)} 아쉬운 듯 당신 뒷모습을 바라본다.`, `「…그냥 가는 거야?」 ${iga(who)} 작게 중얼거린다.`];
    return { who, mood: /흥|킹받|쳇|미워/.test(list[0]) ? 'angry' : 'sad', desc: rnd(list), noIgnore: true, _reacted: true, choices: [{ t: '손을 흔들고 지나간다', run: () => null }] };
  };

  // ======================================================================
  // 🎲 2지선다 · 6지선다 이벤트
  // ======================================================================
  ADD({ key: 'duo_fork', w: 1.6, place: ['street', 'forest'], run: () => pop(['(바람에 표지판이 삐걱)'], () => Object.assign(O('확실 vs 도박 갈림길', 'sign', '갈림길 표지판 두 개.\n← 「확실한 길: 끝에 3골드가 놓여 있음」\n→ 「도박의 길: 반반 확률로 8골드 또는 0골드」\n둘 중 하나만 갈 수 있다.', [
    { t: '← 확실한 3골드', run: () => fin('확실 vs 도박 갈림길', '3골드를 주웠다. 확실하다. 기댓값 3.', { gold: 3 }, null, 'coin') },
    { t: '→ 50% 확률의 8골드', run: () => { const w = Math.random() < .5; return fin('확실 vs 도박 갈림길', (w ? '8골드! ' : '…텅 비었다. ') + '기댓값은 0.5×8 = 4로 더 컸지만, 그만큼 흔들린다(분산이 크다).', w ? { gold: 8, focus: 1 } : { focus: 1 }, null, 'coin'); } }]), { duo: true })) });
  ADD({ key: 'duo_doors', w: 1.6, place: ['dungeon'], run: () => pop(['(철컥)', '…'], () => Object.assign(O('두 개의 문', 'key', '빨간 문과 파란 문. 벽에 앞선 모험가들의 기록이 있다.\n「빨간 문: 10명 중 7명 무사」 「파란 문: 1000명 중 600명 무사」\n비율은 빨간 문이 높다. 그런데 표본 크기가…', [
    { t: '🟥 빨간 문 (7/10)', tag: '운 11', run: roll('운', 11, () => fin('두 개의 문', '무사히 통과! 하지만 10명짜리 기록의 70%는 실제로 꽤 흔들릴 수 있는 값이었다.', { gold: 6 }, null, 'key'), () => fin('두 개의 문', '함정이었다. n=10의 70%는 믿기엔 표본이 작았다.', { hp: -3, focus: 1 }, null, 'key')) },
    { t: '🟦 파란 문 (600/1000)', run: () => fin('두 개의 문', '60%지만 1000명의 기록이라 단단한 추정이다. 조심조심 지나가니 무사했다. 신뢰구간이 좁은 쪽을 골랐다.', { gold: 4, focus: 1 }, null, 'key') }]), { duo: true })) });
  ADD({ key: 'duo_guild', w: 1.2, place: ['street', 'plaza', 'tavern'], run: () => come('ch_jei', ['「형!」', '「…크큭.」'], () => Object.assign(T('ch_jei', '제이와 카게로우가 각자 전단을 내민다.\n제이: 「형, 「떡상 크루」 들어와. 매일 챌린지 찍음. 분위기 갓벽.」\n카게로우: 「…「흑염 결사」에 들어와라. 매일 밤 어둠을 수련한다. 간식 있음.」\n둘이 동시에 노려본다. 「골라.」', [
    { t: '😎 떡상 크루', run: () => fin('ch_jei', '「요오오이~ 역시 형은 알아!」 가입 기념 셀카를 찍었다. 카게로우가 화면 구석에 몰래 찍혔다.', { aff: 2, affs: { ch_kage: -1 }, status: { 고양: 2 } }) },
    { t: '🌑 흑염 결사', run: () => fin('ch_kage', '「…크큭. 역시 너는 어둠의 동지.」 가입 선물로 붕대 한 롤을 받았다. 새것이다.', { aff: 2, affs: { ch_jei: -1 }, heal: 4 }) }]), { duo: true })) });
  ADD({ key: 'many_dice', w: 1.6, place: ['tavern', 'plaza'], run: () => pop(['(달그락 달그락)', '「자, 걸어!」'], () => {
    const sums = [2, 4, 6, 7, 9, 12];
    return Object.assign(O('주사위 두 개의 합', 'dice', '노름판 아저씨가 주사위 두 개를 컵에 넣고 흔든다. 「합을 맞히면 판돈의 두 배! 한 번에 2골드!」\n칠판에 적힌 숫자: 2, 4, 6, 7, 9, 12.', sums.map(v => ({ t: `합 ${v}`, tag: v === 7 ? '6/36' : v === 2 || v === 12 ? '1/36' : v === 4 ? '3/36' : v === 6 ? '5/36' : '4/36', run: () => {
      if (S.gold < 2) return fin('주사위 두 개의 합', '「돈 없으면 구경만~」 구경해 보니 7이 제일 자주 나왔다.', { focus: 1 }, null, 'dice');
      const a = 1 + (Math.random() * 6 | 0), b = 1 + (Math.random() * 6 | 0), win = a + b === v;
      return fin('주사위 두 개의 합', `${a} + ${b} = ${a + b}. ${win ? '🎉 적중!' : '꽝.'}\n${v === 7 ? '7은 (1,6)(2,5)(3,4)(4,3)(5,2)(6,1) 여섯 가지라 가장 흔한 합이다. 좋은 선택이었다.' : '합 7이 나올 확률이 6/36으로 가장 높다. 양 끝(2, 12)은 1/36뿐.'}`, win ? { gold: 2 } : { gold: -2 }, null, 'dice');
    } }))), { many: true });
  }) });
  ADD({ key: 'many_fest', w: 1.2, place: ['plaza'], run: () => pop(['(웅성웅성)', '「투표하세요~」'], () => Object.assign(O('광장 축제 투표', 'clipboard', '광장에 투표함이 놓였다. 「다음 달 축제 주제를 골라 주세요!」\n이미 들어간 표를 세 보니 「종 모양 빵 축제」가 압도적이다. 표를 넣은 사람이 전부 빵집 식구라는 소문이 있다.', [
    { t: '🔔 종 모양 빵 축제', run: () => fin('광장 축제 투표', '빵집 아저씨가 윙크한다. 공짜 빵 하나. 편향된 투표에 한 표를 보탰다.', { item: 'bread' }, null, 'clipboard') },
    { t: '🎲 주사위 굴리기 대회', run: () => fin('광장 축제 투표', '도박사 아저씨가 감격한다. 「드디어 내 시대가!」', { status: { 고양: 2 } }, null, 'clipboard') },
    { t: '🐾 수인 달리기 대회', run: () => fin('광장 축제 투표', '어디선가 「형님 최고!」 세 목소리가 겹친다.', { affs: { haru: 1 }, status: { 고양: 2 } }, null, 'clipboard') },
    { t: '🌑 어둠의 가면무도회', run: () => fin('광장 축제 투표', '골목 그림자에서 「크큭…」 감격한 웃음소리가 들린다.', { affs: { ch_kage: 2 } }, null, 'clipboard') },
    { t: '📊 히스토그램 그리기 대회', run: () => fin('광장 축제 투표', '도서관장이 지나가다 엄지를 든다. 이 표는 아마 유일한 한 표일 것이다.', { focus: 1 }, null, 'clipboard') },
    { t: '「투표자가 빵집 식구뿐이면 무효예요」', tag: '설득 12', run: roll('설득', 12, () => fin('광장 축제 투표', '투표가 다시 열렸다. 이번엔 무작위로 뽑은 시민 50명. 결과는… 그래도 빵 축제였다. 빵은 강하다.', { focus: 2 }, null, 'clipboard'), () => fin('광장 축제 투표', '「빵 싫어하세요?」 사람들이 이상하게 본다.', { status: { 의심받음: 1 } }, null, 'clipboard')) }]), { many: true })) });

  // ======================================================================
  // 🧱 건물 경계선 + 낡은 벽 (금 · 변색 · 이끼 · 덩굴 · 풀)
  // ======================================================================
  const STRUCT_CH = new Set(['W', 'w', 'D', 'E'].concat(typeof ROOFCH !== 'undefined' ? ROOFCH : []));
  function weatherTown(map, cv) {
    const rects = map.rects; if (!rects || !rects.length) return;
    const x = cv.getContext('2d'), at = (i, j) => (map.g[j] || [])[i];
    const owner = new Map(); rects.forEach((r, k) => { for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) owner.set((r.x + i) + ',' + (r.y + j), k); });
    const own = (i, j) => { const k = owner.get(i + ',' + j); return k === undefined || !STRUCT_CH.has(at(i, j)) ? -1 : k; };
    const P = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(a), Math.round(b), w, h); };
    rects.forEach((r, k) => {
      if (own(r.x, r.y + r.h - 1) !== k) return; // 다른 건물에 덮였으면 건너뛴다
      const R = rng(r.x * 9173 + r.y * 4127 + 7), X0 = r.x * TS, Y0 = r.y * TS, W = r.w * TS, H = r.h * TS, wallY = (r.y + r.h - 2) * TS;
      // ---- 경계: 옆 건물과 붙은 면은 어두운 골목 틈 + 빛 받는 모서리
      for (let j = 0; j < r.h; j++) {
        const L = own(r.x - 1, r.y + j), Rr = own(r.x + r.w, r.y + j), py = (r.y + j) * TS;
        if (L >= 0 && L !== k) { P(X0, py, 2, TS, 'rgba(20,12,24,.85)'); P(X0 + 2, py, 1, TS, 'rgba(255,248,230,.35)'); }
        if (Rr >= 0 && Rr !== k) { P(X0 + W - 2, py, 2, TS, 'rgba(20,12,24,.85)'); P(X0 + W - 3, py, 1, TS, 'rgba(0,0,0,.25)'); }
      }
      for (let i = 0; i < r.w; i++) {
        const U = own(r.x + i, r.y - 1), Dn = own(r.x + i, r.y + r.h), px = (r.x + i) * TS;
        if (U >= 0 && U !== k) { P(px, Y0, TS, 2, 'rgba(20,12,24,.85)'); P(px, Y0 + 2, TS, 1, 'rgba(255,248,230,.3)'); }
        if (Dn >= 0 && Dn !== k) P(px, Y0 + H - 1, TS, 1, 'rgba(20,12,24,.7)');
      }
      // 처마 그림자 (지붕과 벽 사이)
      P(X0, wallY, W, 2, 'rgba(20,12,24,.28)');
      // 건물마다 벽 색을 살짝 다르게 (똑같아 보이지 않게)
      const tint = ['rgba(120,80,40,.10)', 'rgba(60,90,140,.08)', 'rgba(140,60,60,.08)', 'rgba(90,120,60,.08)', 'rgba(0,0,0,0)'][Math.floor(R() * 5)];
      P(X0, wallY + 2, W, TS * 2 - 2, tint);
      if (R() > .62) return; // 약 40%는 깨끗한 새 건물
      const doorX = (r.x + r.dx) * TS;
      const wallCell = () => { for (let n = 0; n < 6; n++) { const i = Math.floor(R() * r.w), px = (r.x + i) * TS; if (Math.abs(px - doorX) > 4) return [px, wallY + Math.floor(R() * 2) * TS]; } return null; };
      const kinds = ['crack', 'stain', 'vine', 'moss', 'grass', 'crack', 'stain', 'vine'];
      const n = 1 + Math.floor(R() * 3);
      for (let q = 0; q < n; q++) {
        const kind = kinds[Math.floor(R() * kinds.length)];
        if (kind === 'crack') { const c = wallCell(); if (!c) continue; let cx = c[0] + 3 + Math.floor(R() * 10), cy = c[1] + 2; for (let s = 0; s < 6 + R() * 5; s++) { P(cx, cy, 1, 1, 'rgba(40,28,30,.85)'); if (R() < .3) P(cx + 1, cy, 1, 1, 'rgba(255,255,255,.25)'); cx += R() < .5 ? -1 : 1; cy += 1; if (R() < .25) { P(cx + 1, cy, 1, 1, 'rgba(40,28,30,.7)'); } } P(c[0] + 2 + Math.floor(R() * 10), c[1] + 13, 3, 2, 'rgba(120,110,100,.6)'); }
        else if (kind === 'stain') { const c = wallCell(); if (!c) continue; const col = R() < .5 ? '90,70,40' : '70,90,60'; x.fillStyle = `rgba(${col},.22)`; x.beginPath(); x.ellipse(c[0] + 8, c[1] + 10, 6 + R() * 6, 4 + R() * 3, 0, 0, 7); x.fill(); x.fillStyle = `rgba(${col},.16)`; for (let s = 0; s < 4; s++) x.fillRect(c[0] + 4 + R() * 9, c[1] + 12 + R() * 4, 1, 2 + R() * 3); }
        else if (kind === 'vine') {
          const i = Math.floor(R() * r.w), px = (r.x + i) * TS + 3 + Math.floor(R() * 10); if (Math.abs(px - doorX - 8) < 6) continue;
          let vx = px; const top = wallY - 4 - Math.floor(R() * 6), bot = wallY + TS * 2 - 3;
          for (let vy = top; vy < bot; vy++) { P(vx, vy, 1, 1, '#2f7a32'); if (R() < .28) { P(vx + (R() < .5 ? -2 : 1), vy, 2, 2, R() < .5 ? '#4aa84a' : '#5fc455'); } if (R() < .18) vx += R() < .5 ? -1 : 1; if (R() < .06 && vy > wallY + 6) break; }
        }
        else if (kind === 'moss') { const i = Math.floor(R() * r.w), px = (r.x + i) * TS, py = Y0 + Math.floor(R() * Math.max(1, r.h - 2)) * TS; for (let s = 0; s < 14; s++) P(px + R() * 14, py + R() * 12, 1 + (R() < .3 ? 1 : 0), 1, R() < .5 ? 'rgba(80,140,60,.75)' : 'rgba(110,170,70,.7)'); }
        else if (kind === 'grass') { const gy = (r.y + r.h) * TS; for (let i = 0; i < r.w; i++) { const px = (r.x + i) * TS; if (Math.abs(px - doorX) < 2 || R() < .4) continue; if (STRUCT_CH.has(at(r.x + i, r.y + r.h)) || SOLID.has(at(r.x + i, r.y + r.h) || '#')) continue; for (let s = 0; s < 3; s++) { const gx = px + 2 + R() * 12; P(gx, gy - 3, 1, 3, '#3f8f3a'); P(gx + 1, gy - 2, 1, 2, '#5fb84f'); } } }
      }
    });
  }
  const baseLayer3 = renderMapLayer;
  window.renderMapLayer = renderMapLayer = function (map) {
    const cv = baseLayer3.apply(this, arguments);
    if (map && map.theme === 'town') safe(() => weatherTown(map, cv));
    return cv;
  };

  // ======================================================================
  // 🎞 회상 · 「한편」 장면 앞 타이틀 카드 (날짜 · 장소 · 「누가 무엇을 했다」) + 과거 장면 추가
  // ======================================================================
  const MORE_PAST = [
    { id: 'p_wagon', past: true, place: 'forest', cast: [['leon', '경비병 하르트'], ['prime', '수레 안의 아이']], lines: () => [
      [0, '(숲길. 수레바퀴가 진흙에 빠졌다. 경비병이 수레 뒤를 민다.)'],
      [1, '아저씨. 우리 어디 가요? 엄마가 금방 온댔어요.'],
      [0, '…조용히 해. 소리가 새면 안 된대.'],
      [1, '(아이가 경비병의 손등을 꽉 문다.)', '!'],
      [0, '……놓아줄 뻔했다. 놓아줬어야 했는데.', '…']] },
    { id: 'p_trial', past: true, place: 'castle', cast: [['hypo', '칙령기 판관'], ['fin', '빵집 심부름꾼 노엘']], lines: () => [
      [0, '사건번호 0412. 증거: 빵집 주인의 진술 한 건. 표본 크기 1.'],
      [1, '저 안 훔쳤어요! 진짜예요! 창고에 가 보세요!'],
      [0, '칙령 시행기 특별 기준, 유의수준 0.10. …귀무가설을 기각한다.'],
      [1, '기각이 뭔데요? 저 집에 갈 수 있어요?', '…'],
      [0, '(판관은 대답하지 않았다. 다음 날, 빵은 창고에서 나왔다.)']] },
    { id: 'p_letter', past: true, place: 'room', cast: [['vivian', '왕비'], ['sigma', '젊은 시종']], lines: () => [
      [0, '이 편지를 전하께 드려라. …아니, 기다려.'],
      [1, '왕비 마마?'],
      [0, '아리아를 태우던 날, 그분은 「한 명의 분산으로 왕국의 평균을 지킨다」고 하셨지.'],
      [0, '…이 편지는 촛대 밑에 두어라. 읽지 않으실 테니.', '…'],
      [1, '(시종은 그 편지가 30년 동안 펼쳐지지 않으리라는 걸 아직 몰랐다.)']] },
    { id: 'p_bell13', past: true, place: 'temple', cast: [['bellman', '젊은 종지기'], ['moa', '분수 앞의 어머니']], lines: () => [
      [1, '종지기 양반. 종을 한 번만 더 쳐 줄 수 있어요?'],
      [0, '열두 번이 규칙입니다. 왜요?'],
      [1, '우리 토마를 위해서요. 이름을 부를 수 없으니까… 종소리라도.'],
      [0, '……', '…'],
      [0, '(그날 밤, 종은 처음으로 열세 번 울렸다. 그 뒤로 한 번도 빠진 적이 없다.)']] },
    { id: 'p_tail', past: true, place: 'street', cast: [['bf_garo', '젊은 늑대 가로'], ['bruno', '측정 관리']], lines: () => [
      [1, '다음. 수인 남성, 꼬리 길이 측정.'],
      [0, '(가로가 꼬리를 다리 사이로 말아 넣는다.)'],
      [1, '꼬리 펴. …평균보다 2.8σ. 아슬아슬하군. 다음 달에 다시 잰다.'],
      [0, '…다음 달엔 꼬리를 자르고 오면 되나.', '!'],
      [1, '(관리는 펜을 멈췄다가, 「측정 불가」라고 적었다.)']] },
    { id: 'p_repeal', past: true, place: 'castle', cast: [['stokas', '젊은 국왕'], ['aegis', '근위대장']], lines: () => [
      [0, '정규화 칙령 폐지문이다. 서명하겠다.'],
      [1, '폐하, 귀족들이 반발할 겁니다. 「평균이 무너진다」고요.'],
      [0, '무너질 평균이었으면 처음부터 거짓이었던 거다.'],
      [0, '…딸 둘을 잃고서야 알았지.', '…'],
      [1, '(그날 이후 왕은 웃는 횟수를 세지 않는다. 아무도 세지 않는다.)']] },
    { id: 'p_founding', past: true, place: 'cave', cast: [['outlier', '젊은 기사'], ['skelly', '견습 석공']], lines: () => [
      [1, '기사님! 첫 돌 놓을게요! 이 미궁, 진짜 아무나 못 나가게 만드는 거죠?'],
      [0, '…아니. 여긴 「평균에서 밀려난 자」들이 숨을 곳이다.'],
      [1, '그럼 이름은 뭐로 해요? 「분산의 미궁」 어때요? 멋있잖아요!'],
      [0, '…좋다. 평균이 우리를 버렸으니, 우리는 흩어짐으로 살아남는다.', '!'],
      [1, '(석공은 그로부터 300년 동안 그 자리를 떠나지 않았다. 뼈만 남을 때까지도.)']] },
    { id: 'p_inn', past: true, place: 'inn', cast: [['marta', '젊은 마르타'], ['godric', '젊은 고드릭']], lines: () => [
      [1, '여관 이름 정했어? 「황금 맥주잔」 어때?'],
      [0, '아니. 「신뢰구간 95%」.'],
      [1, '…그게 뭔데?'],
      [0, '100명이 와서 자면 95명은 만족하고 나간다는 뜻이야.', '♪'],
      [1, '나머지 5명은?'], [0, '너처럼 외상을 달겠지.']] },
    { id: 'p_club', past: true, place: 'room', cast: [['haru', '조금 더 작았던 하루'], ['rei', '레이'], ['momo', '모모']], lines: () => [
      [0, '사흘 고민했어! 동아리 이름은… 「꼬리표」!'],
      [2, '꼬리랑… 분할표? 언니 천재다깡총!'],
      [1, '…분할표가 뭔데.'],
      [0, '몰라! 근데 표잖아! 우리 꼬리도 표에 넣으면 되지!', '!'],
      [1, '……좋아요. …부장.'], [2, '(그날, 장부 첫 장에 하트가 세 개 그려졌다.)']] },
    { id: 'p_kage', past: true, place: 'room', cast: [['ch_kage', '열네 살 박민수'], ['ch_jei', '옆집 형 제이']], lines: () => [
      [0, '형… 나 오른팔에 모기 물렸는데 너무 가려워.'],
      [1, '붕대 감아 ㄱㄱ. 그럼 안 긁잖아.'],
      [0, '(붕대를 감은 팔을 거울에 비춰 본다.) …크큭.', '!'],
      [1, '…? 방금 뭐임?'],
      [0, '형, 이제부터 나를 「카게로우」라고 불러 줘.'], [1, '요오오이… 이건 레전드의 시작이다.']] },
    { id: 'p_jei', past: true, place: 'plaza', cast: [['ch_jei', '처음 수정구를 산 제이'], ['pigeon', '피존 2세']], lines: () => [
      [0, '안녕하세요 여러분! 첫 영상입니다! 오늘은 분수 앞에서…'],
      [1, '구구.'],
      [0, '…조회수 1. 좋아요 1. 누구지? 첫 구독자님 사랑해요!'],
      [1, '구구. (발로 수정구를 톡 누른다.)', '♪'],
      [0, '(그는 아직도 그 첫 구독자가 비둘기라는 걸 모른다.)']] },
    { id: 'p_bet', past: true, place: 'library', cast: [['estima', '젊은 에스티마'], ['monte', '젊은 몬테']], lines: () => [
      [1, '내기하자. 도서관 책 평균 쪽수, 10권만 보고 맞힐 수 있어?'],
      [0, '10권으로는 구간이 넓어. 100권 보여 주면 ±5쪽으로 맞혀 주지.'],
      [1, '그럼 1권이면?'],
      [0, '그럼 그 책 한 권 쪽수를 말해 주는 거지. 그건 추정이 아니야.', '!'],
      [1, '…내가 졌다. 차 한 잔 살게.'], [0, '(그 차 한 잔이 25년째 이어지고 있다.)']] }
  ];
  MORE_PAST.forEach(sc => ELSE.push(sc));
  // ---- 길목 지역의 이야기 (왕실 정원 · 대나무숲 · 안개숲) — 출연진은 모두 기존 인물(제공된 일러스트) ----
  const RG_DONE = k => !!(S && S.rg && S.rg[k]);
  [
    { id: 'p_garden', cap: '🕰 30년 전, 왕실 정원에서…', past: true, place: 'garden', maps: ['gateN', 'castle'], cast: [['vivian', '어린 왕녀 로제'], ['aegis', '젊은 근위병']], lines: () => [
      [0, '(정원의 석상 앞. 어린 왕녀가 조각칼로 받침돌에 숫자를 새기고 있다.)'],
      [1, '왕녀님, 석상에 낙서를 하시면 정원사가 울어요.'],
      [0, '낙서 아니야. 기록이야. 1, 3… 그리고 20.'],
      [1, '20만 너무 크네요. 평균이 확 올라가겠는데요.'],
      [0, '응. 언니도 그랬어. 혼자 너무 커서… 다들 언니만 빼면 「정상」이 된대.', '…'],
      [0, '그래서 여기 새겨 둘 거야. 빼면 평균은 예뻐지지만, 그건 거짓말이니까.', '!'],
      [1, '……(근위병은 칼집을 고쳐 잡고, 아무도 정원에 들어오지 못하게 문 앞에 선다.)']] },
    { id: 'k_garden', cap: '한편, 왕실 정원에서…', place: 'garden', maps: ['gateN', 'castle'], cast: [['sigma'], ['vivian']], lines: () => RG_DONE('statueDone') ? [
      [0, '왕녀님, 비밀 정원 문이 열렸습니다. 누군가 석상 순서를 맞혔습니다.'],
      [1, '평균 순서로? …중앙값 순서로 만졌으면 안 열렸을 텐데.'],
      [0, '예. 성직자 석상의 20 때문에 다들 거기서 틀립니다.'],
      [1, '그 20을 빼지 않고 계산한 사람이구나. …다행이다.', '!']] : [
      [0, '왕녀님, 정원 석상 받침돌의 숫자를 지우자는 건의가 또 올라왔습니다. 「미관상」이랍니다.'],
      [1, '안 돼. 그 숫자는 내가 일곱 살 때 새긴 거야.'],
      [0, '…성직자 석상의 20 말씀이시군요.'],
      [1, '응. 그건 빼면 안 되는 숫자야. 누가 그걸 알아볼 때까지는.']] },
    { id: 'p_bamboo', cap: '🕰 30년 전, 대나무숲에서…', past: true, place: 'bamboo', maps: ['bambooW'], cast: [['silva', '숲지기 실바'], ['fairy', '어린 요정 피오']], lines: () => [
      [0, '(새벽. 대나무숲이 바람에 운다. 엘프가 아이 셋을 대나무 사이로 숨긴다.)'],
      [1, '실바, 수레가 서쪽 길로 돌아오고 있어! 횃불이 세 개!'],
      [0, '괜찮아. 이 숲은 바람이 불면 발소리를 다 먹어 버려.'],
      [1, '그럼 아이들은 언제 나와?'],
      [0, '공터의 죽순 아홉 개가 전부 빛나면. 그게 「이제 안전하다」는 신호야.', '!'],
      [1, '…하나만 밟아도 옆에 것까지 뒤집히잖아. 아이들이 그걸 풀 수 있을까?'],
      [0, '풀 수 있어. 숫자로 자기를 재던 어른들보다는 훨씬 잘.']] },
    { id: 'k_bamboo', cap: '한편, 바람 우는 대나무숲에서…', place: 'bamboo', maps: ['bambooW'], cast: [['silva'], ['fairy']], lines: () => RG_DONE('sproutDone') ? [
      [1, '실바! 공터 죽순이 아홉 개 다 빛나! 삼십 년 만이야!'],
      [0, '…누가 풀었구나. 그 신호를.'],
      [1, '이번엔 숨을 사람이 없는데도?'],
      [0, '그래서 더 좋아. 이제 그건 그냥 놀이가 된 거야.', '!']] : [
      [1, '실바, 요즘 대나무숲에 발자국이 늘었어. 마을 쪽에서 오는 모험가야.'],
      [0, '죽순 공터 쪽으로 갔어?'],
      [1, '응. 밟을 때마다 「으악, 또 뒤집혔어!」 하던데.'],
      [0, '후후. 한 칸은 다섯 칸을 바꾼다. 순서보다 「어느 칸을 몇 번」이 중요하지.']] },
    { id: 'p_lantern', cap: '🕰 30년 전, 안개숲 입구에서…', past: true, place: 'mist', maps: ['mistS'], cast: [['hans', '젊은 등불지기 한스'], ['bruno', '젊은 경비병']], lines: () => [
      [1, '(밤. 안개숲 입구. 경비병이 횃불을 들고 서 있다.)'],
      [1, '등불지기. 오늘 밤 수레 행렬이 남쪽 폐성채로 간다. 세 등불을 전부 켜라. 명령이다.'],
      [0, '…안개가 짙은 밤엔 등불을 켜야 길을 잃지 않지요.'],
      [0, '(등불지기가 첫 번째 등불의 심지를 손가락으로 눌러 끈다.)', '!'],
      [1, '무, 무슨 짓이야!'],
      [0, '이 안개에선 수레도 길을 잃고, 수레에서 뛰어내린 아이도 길을 잃지요. 공평하게.'],
      [1, '……(경비병은 한참 서 있다가 자기 횃불을 진흙에 꽂아 끈다.)', '…'],
      [1, '…나는 오늘 밤 아무것도 못 봤다.']] },
    { id: 'k_mist', cap: '한편, 남문 초소에서…', place: 'mist', maps: ['mistS', 'town'], cast: [['bruno'], ['hans']], lines: () => RG_DONE('mistDone') ? [
      [1, '브루노, 남쪽 숲 안개가 걷혔어. 등불 셋이 다 켜졌더라고.'],
      [0, '…그 등불은 물음에 답해야 켜지잖아. 삼십 년 동안 아무도 못 켰는데.'],
      [1, '그 모험가야. 숫자를 「재는」 게 아니라 「읽는」 녀석.'],
      [0, '(경비대장이 오래 남문 쪽을 바라본다.) …그날 밤 꺼 줘서 고마웠다, 한스.', '…']] : [
      [1, '브루노, 남쪽 안개숲 등불에 또 불씨가 하나 붙었다가 꺼졌어.'],
      [0, '누가 물음에 틀린 모양이군.'],
      [1, '그 등불, 원래 내가 끄던 거잖아. 이제는 켜 주는 사람을 기다리고 있지.'],
      [0, '…그날 밤 이야기는 하지 말자. 아직은.']] }
  ].forEach(sc => ELSE.push(sc));
  // 과거 회상은 그 일이 있었던 곳 근처에서만 (건물 안이거나, 마을에서 그 건물 문 가까이)
  const SCENE_NEAR = {
    p_fountain: { town: 'plaza' }, p_jei: { town: 'plaza' }, p_kage: { town: 'any' }, p_tail: { town: 'east' }, p_club: { town: 'any' },
    p_ledger: { maps: ['court1', 'courtB'], door: ['court1'] }, p_trial: { maps: ['court1', 'courtB'], door: ['court1'] },
    p_sisters: { maps: ['castle', 'gateN'] }, p_letter: { maps: ['castle', 'gateN'] }, p_repeal: { maps: ['castle', 'gateN'] },
    p_wagon: { maps: ['forest', 'mistS', 'bambooW'] }, p_bell13: { maps: ['temple'], door: ['temple'] },
    p_founding: { maps: ['dun1', 'dun2', 'cave'] }, p_inn: { maps: ['inn1', 'inn2'], door: ['inn1'] }, p_bet: { maps: ['lib1', 'libB', 'tower1', 'tower2'], door: ['lib1', 'tower1'] }
  };
  function sceneHere(sc) {
    if (!MAP) return false;
    if (sc.maps && !SCENE_NEAR[sc.id]) return sc.maps.includes(MAP.id);
    const n = SCENE_NEAR[sc.id]; if (!n) return !sc.past; // 「한편」 장면은 어디서나, 장소를 모르는 회상은 재생하지 않음
    if (n.maps && n.maps.includes(MAP.id)) return true;
    if (MAP.id === 'town') {
      if (n.town === 'any') return true;
      if (n.town === 'plaza') return Math.hypot(PLAYER.x - MAP.cx, PLAYER.y - MAP.cy) < 14;
      if (n.town === 'east') return PLAYER.x > MAP.cx + 8;
      if (n.door && typeof BUILDINGS !== 'undefined') return BUILDINGS.some(b => n.door.includes(b.map) && b.door && Math.abs(b.door[0] - PLAYER.x) + Math.abs(b.door[1] - PLAYER.y) <= 10);
    }
    return false;
  }
  window.sceneHere = sceneHere;
  const META = {
    k_report: ['같은 시각', '왕성 알현실', '국왕과 서기가 모험가의 표지판 수를 셌다'],
    k_inn: ['같은 날 저녁', '여관 「신뢰구간 95%」 1층', '고드릭이 마르타에게 상자 이야기를 늘어놓았다'],
    k_guild: ['같은 날 오후', '모험가 길드 「표본의 잔」', '바르그와 루나가 의뢰 성공률을 따졌다'],
    k_club: ['방과 후', '꼬리표 동아리방', '꼬리표 셋이 「형님」 안건으로 회의를 열었다'],
    k_bias: ['같은 시각', '편향단 비밀 아지트', '편향단이 모험가를 표본에서 빼자고 모의했다'],
    k_forest: ['해 질 녘', '속삭이는 숲 깊은 곳', '실바와 피오가 새 발자국을 발견했다'],
    k_tower: ['같은 날 밤', '추정의 탑 2층 천문대', '에스티마가 토비의 별 평균을 고쳐 주었다'],
    k_prison: ['같은 시각', '재판소 지하 감옥', '간수 그림과 유령 눌이 기각을 이야기했다'],
    k_smith: ['같은 날 낮', '자유도 대장간', '볼칸이 레온에게 흩어짐을 가르쳤다'],
    k_temple: ['같은 날 저녁', '스토카 신전 종탑', '세레나가 열세 번째 종의 비밀을 들었다'],
    k_lib: ['시험 전날 밤', '대도서관 열람실', '몬테가 민지의 밤샘 표본을 지적했다'],
    k_seo: ['같은 시각', '판자 친 집', '세오가 비둘기에게 프레임을 물었다'],
    k_garo: ['같은 날 오후', '동쪽 길목 뒤 공터', '가로가 하루에게 꼬리를 접던 시절을 말했다'],
    k_market: ['같은 날 밤', '노점 골목', '콩이가 누리의 자석 저울을 고발했다'],
    k_boss: ['같은 시각', '분산의 미궁 최하층', '스켈리가 군주에게 모험가 소식을 전했다'],
    k_rooftop: ['같은 날 밤', '광장 옆 지붕 위', '카게로우가 「ㄹㅇ」이라는 주문을 배웠다'],
    p_fountain: ['벨레스타력 212년 3월 8일 · 새벽', '분수 광장', '젊은 어머니가 수레를 막아섰다'],
    p_ledger: ['벨레스타력 212년 3월 · 오후', '측정소 사무실', '측정관 그레이가 13번 줄을 적게 했다'],
    p_sisters: ['벨레스타력 212년 가을', '왕성 서고', '어린 로제가 지워진 언니 이름을 찾았다'],
    p_wagon: ['벨레스타력 212년 3월 10일 · 밤', '숲길', '경비병 하르트가 수레 속 아이에게 손을 물렸다'],
    p_trial: ['벨레스타력 213년 겨울', '검정 재판소', '판관이 n = 1의 증거로 노엘을 기각했다'],
    p_letter: ['벨레스타력 212년 늦봄', '왕비의 방', '왕비가 끝내 부치지 못한 편지를 썼다'],
    p_bell13: ['벨레스타력 212년 3월 · 밤', '스토카 신전 종탑', '젊은 종지기가 처음으로 열세 번째 종을 쳤다'],
    p_tail: ['벨레스타력 211년 가을', '동쪽 수인 거리', '측정 관리가 가로의 꼬리 길이를 쟀다'],
    p_repeal: ['벨레스타력 222년 봄', '왕성 집무실', '국왕이 정규화 칙령 폐지문에 서명했다'],
    p_founding: ['약 300년 전', '분산의 미궁 · 첫 번째 방', '기사와 견습 석공이 미궁의 첫 돌을 놓았다'],
    p_inn: ['약 40년 전', '여관 1층 (공사 중)', '마르타가 여관 이름을 「신뢰구간 95%」로 정했다'],
    p_club: ['작년 봄', '빈 교실', '하루가 사흘 고민 끝에 동아리 이름을 지었다'],
    p_kage: ['3년 전 여름', '박민수의 방', '박민수가 처음으로 붕대를 감고 「크큭」 했다'],
    p_jei: ['작년 가을', '분수 광장', '제이의 첫 영상에 비둘기가 좋아요를 눌렀다'],
    p_bet: ['약 25년 전', '대도서관', '에스티마와 몬테가 표본 크기로 내기를 했다'],
    p_garden: ['벨레스타력 212년 봄 · 해 질 녘', '왕실 정원 석상 앞', '어린 로제가 석상 받침돌에 「20」을 새겼다'],
    k_garden: ['같은 시각', '왕실 정원', '시그마와 비비안이 석상의 숫자를 지키기로 했다'],
    p_bamboo: ['벨레스타력 212년 3월 11일 · 새벽', '바람 우는 대나무숲', '숲지기 실바가 아이 셋을 대나무 사이에 숨겼다'],
    k_bamboo: ['같은 날 아침', '바람 우는 대나무숲', '실바와 피오가 죽순 공터의 발자국을 세었다'],
    p_lantern: ['벨레스타력 212년 3월 10일 · 밤', '달그림자 안개숲 입구', '등불지기 한스가 수레 행렬 앞에서 등불을 껐다'],
    k_mist: ['같은 날 저녁', '남문 초소', '브루노와 한스가 안개숲 등불 이야기를 했다']
  };
  (function cardCss() {
    const st = document.createElement('style');
    st.textContent = `
    #elsewhere .ew-card { position: absolute; inset: 0; z-index: 5; display: none; align-items: center; justify-content: center; flex-direction: column; gap: 10px; background: #0a080e; cursor: pointer; text-align: center; padding: 20px; }
    #elsewhere.past .ew-card { background: radial-gradient(circle at 50% 45%, #3a2c1c, #120c08 75%); }
    #elsewhere .ew-card.on { display: flex; }
    #elsewhere .ew-card .c-kind { font-size: 12px; letter-spacing: 6px; color: #8a7a6a; opacity: 0; animation: ewc .6s .1s forwards; }
    #elsewhere .ew-card .c-date { font-size: clamp(15px, 2.6vw, 20px); font-weight: 900; color: #ffe9a8; opacity: 0; animation: ewc .6s .45s forwards; }
    #elsewhere.past .ew-card .c-date { color: #e8c89a; }
    #elsewhere .ew-card .c-where { font-size: clamp(12px, 1.9vw, 14px); color: #c8bca8; opacity: 0; animation: ewc .6s .9s forwards; }
    #elsewhere .ew-card .c-title { margin-top: 10px; max-width: min(90vw, 620px); font-size: clamp(16px, 3.2vw, 24px); font-weight: 900; color: #fff; line-height: 1.45; padding: 10px 18px; border-top: 2px solid rgba(255,233,168,.35); border-bottom: 2px solid rgba(255,233,168,.35); opacity: 0; animation: ewc .7s 1.35s forwards; word-break: keep-all; }
    #elsewhere .ew-card .c-hint { position: absolute; bottom: 18px; font-size: 11px; color: #6a6070; animation: ewBlink 1s steps(2) infinite; }
    @keyframes ewc { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }`;
    document.head.appendChild(st);
    const c = document.createElement('div'); c.className = 'ew-card'; document.getElementById('elsewhere').appendChild(c);
    c.addEventListener('click', e => { e.stopPropagation(); hideCard(); });
  })();
  let cardT = 0;
  function hideCard() { const c = document.querySelector('#elsewhere .ew-card'); if (!c || !c.classList.contains('on')) return false; c.classList.remove('on'); clearTimeout(cardT); EW.cardOn = false; ewShow(); return true; }
  const basePlay = playElsewhere;
  playElsewhere = function (sc) {
    const ok = basePlay(sc); if (!ok) return ok;
    const m = META[sc.id] || [sc.past ? '어느 옛날' : '같은 시각', (sc.cap || '').replace(/^.*?, |에서…$/g, ''), ''];
    const c = document.querySelector('#elsewhere .ew-card');
    c.innerHTML = `<div class="c-kind">${sc.past ? '— 회 상 —' : '— 한 편 —'}</div><div class="c-date">${esc(m[0])}</div><div class="c-where">📍 ${esc(m[1])}</div>${m[2] ? `<div class="c-title">「${esc(m[2])}」</div>` : ''}<div class="c-hint">클릭 · Enter</div>`;
    c.classList.add('on'); EW.cardOn = true;
    document.querySelector('#elsewhere .ew-text').textContent = ''; clearInterval(ewTyping); ewTyping = null;
    cardT = setTimeout(hideCard, sc.past ? 3600 : 2600);
    return ok;
  };
  window.playElsewhere = id => playElsewhere(ELSE.find(s => s.id === id));
  // 카드가 떠 있을 때 Enter · 클릭은 카드만 넘긴다
  window.addEventListener('keydown', e => { if (EW.on && EW.cardOn && ['Enter', ' ', 'e', 'E', 'z', 'Z'].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); hideCard(); } }, true);
  // 점핑 트랩 · 앞 레이어 · 패드 배치를 맵 만들기에 끼운다
  const baseBuild2 = buildAllMaps;
  window.buildAllMaps = buildAllMaps = function () { const r = baseBuild2.apply(this, arguments); safe(placePads); return r; };
  const baseArrive2 = onArrive;
  window.onArrive = onArrive = function () {
    const r = baseArrive2.apply(this, arguments);
    safe(() => {
      if (!MAP || MAP.id !== 'town' || !MAP.jumpPads || jumping) return;
      const pd = MAP.jumpPads.find(p => p.x === PLAYER.x && p.y === PLAYER.y);
      if (!pd) { PLAYER._pad = null; return; }
      if (PLAYER._pad === pd.id || dlgOpen || cutOpen || EVT || transitioning) return;
      PLAYER._pad = pd.id; clearHeld(); openTurn(padTurn(pd));
    });
    return r;
  };
  const baseLoad2 = loadMap;
  window.loadMap = loadMap = function () { const r = baseLoad2.apply(this, arguments); FRONT = null; return r; };

  // ======================================================================
  // 📱 벨폰 — 위쪽 버튼들을 가로 태블릿 모양 「폰」 안의 앱으로 모은다
  //   · 위에는 📱 버튼과 골드만 남는다 (단축키 M · J · Q 등은 그대로)
  //   · P 키 또는 📱 버튼으로 열고, Esc · 바깥 클릭으로 닫는다
  // ======================================================================
  const APPS = [
    { id: 'msg', n: '벨스타그램', c: '#d62976', badgeFn: () => (window.MSGR && window.MSGR.unread()) || '' },
    { id: '_calc', n: '계산기', c: '#5b97e0' },
    { id: '_esc', n: '비상 탈출', c: '#e84a4a' },
    { id: '_noti', n: '알림', c: '#e85a5a', badgeFn: () => (window.NOTI && window.NOTI.unread()) || '' },
    { id: '_star', n: '기말 별', c: '#f0b43a', badgeFn: () => (window.FINALS && window.FINALS.left()) || '' },
    { id: 'map', n: '지도', c: '#4a9ad8' }, { id: 'quest', n: '퀘스트', c: '#d8904a', badge: 'hud-qn' }, { id: 'diary', n: '일기', c: '#8a6ad8', badge: 'hud-dyn' },
    { id: 'bag', n: '가방', c: '#c8783a' }, { id: 'info', n: '내 정보', c: '#4aa878' }, { id: 'event', n: '이벤트', c: '#e85a7a', badge: 'hud-ev' },
    { id: '_album', n: '회상 앨범', c: '#a87a4a', ic: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/>' },
    { id: '_lm', n: '조형물 도감', c: '#7a7488', ic: '<path d="M8 21h8"/><path d="M10 21V11h4v10"/><path d="M12 3 7 9h10z"/>' },
    { id: 'settings', n: '설정', c: '#5a5a6a' }
  ];
  (function phoneCss() {
    const st = document.createElement('style');
    st.textContent = `
    #hud .topbar .icons > .ib[data-panel="info"], #hud .topbar .icons > .ib[data-panel="event"] { display: none !important; }
    #hud .topbar .ib-phone { position: relative; }
    #hud .topbar .ib-phone .ph-dot { position: absolute; right: 3px; top: 3px; z-index: 3; min-width: 15px; height: 15px; padding: 0 3px; background: #e84a5a; color: #fff; font: 900 10px/15px 'Galmuri11', sans-serif; text-align: center; box-shadow: 0 0 0 2px #2b1a24; }
    #phone { position: fixed; inset: 0; z-index: 58; display: none; align-items: center; justify-content: center; background: rgba(10,6,14,.55); }
    #phone.on { display: flex; animation: phIn .22s steps(4); }
    @keyframes phIn { from { opacity: 0; transform: translateY(18px) scale(.96); } to { opacity: 1; transform: none; } }
    #phone .ph-body { position: relative; width: min(94vw, 1040px, calc((100vh - 24px) * 1.62)); aspect-ratio: 16 / 10; max-height: calc(100vh - 16px); padding: clamp(10px, 2.2vmin, 18px) clamp(24px, 4.5vmin, 40px);
      background: linear-gradient(180deg, rgba(220,245,255,.96) 0%, rgba(150,215,245,.92) 48%, rgba(90,180,230,.94) 52%, rgba(170,230,255,.96) 100%);
      box-shadow: 0 0 0 2px #1a4a7a, inset 0 0 0 2px rgba(255,255,255,.9), inset 0 -6px 12px rgba(30,100,170,.35), 0 16px 30px rgba(0,30,70,.45); border-radius: 22px; display: flex; }
    #phone .ph-body::before { content: ''; position: absolute; left: clamp(9px, 1.8vmin, 15px); top: 50%; width: 7px; height: 7px; margin-top: -3px; background: radial-gradient(circle at 35% 35%, #fff, #4a8ac8 60%, #1a3a6a); border-radius: 50%; }
    #phone .ph-body::after { content: ''; position: absolute; right: clamp(7px, 1.5vmin, 13px); top: 50%; width: 12px; height: 36px; margin-top: -18px; border-radius: 8px; background: linear-gradient(180deg, #fff, #b8d8f0); box-shadow: 0 0 0 1.5px #3a7ab8, inset 0 -3px 4px rgba(30,100,170,.35); }
    #phone .ph-screen { position: relative; flex: 1; min-width: 0; overflow: hidden; border-radius: 6px; display: flex; flex-direction: column;
      background: #8ad8ff var(--wall) center / cover no-repeat; image-rendering: pixelated; box-shadow: inset 0 0 0 2px rgba(20,60,110,.8), inset 0 0 18px rgba(255,255,255,.35); }
    #phone .ph-screen::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 42%; background: linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0)); pointer-events: none; }
    #phone .ph-bar { position: relative; z-index: 1; display: flex; justify-content: space-between; align-items: center; padding: 5px 12px; font: 700 12px 'Galmuri11', sans-serif; color: #0a3a6a; text-shadow: 0 1px 0 rgba(255,255,255,.8); background: linear-gradient(180deg, rgba(255,255,255,.75), rgba(210,240,255,.45)); box-shadow: inset 0 -1px 0 rgba(255,255,255,.9), 0 1px 0 rgba(20,80,140,.25); flex: none; }
    #phone .ph-bar b { font-weight: 900; }
    #phone .ph-home { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; padding: clamp(12px, 3.4vmin, 30px) clamp(18px, 4.4vmin, 44px) clamp(8px, 2vmin, 16px); gap: 6px; }
    #phone .ph-grid { flex: 1; min-height: 0; overflow: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(clamp(62px, 11vmin, 92px), 1fr)); align-content: start; gap: clamp(10px, 2.6vmin, 22px) clamp(6px, 1.6vmin, 14px); padding-top: clamp(2px, 1.5vmin, 12px); }
    #phone .ph-dock { flex: none; align-self: center; display: flex; gap: clamp(10px, 2.6vmin, 22px); padding: clamp(5px, 1.2vmin, 9px) clamp(12px, 2.6vmin, 22px); background: linear-gradient(180deg, rgba(255,255,255,.62), rgba(200,235,255,.35) 50%, rgba(160,215,245,.45) 51%, rgba(220,245,255,.55)); border-radius: 20px; box-shadow: 0 0 0 1.5px rgba(255,255,255,.9), 0 0 0 2.5px rgba(40,110,180,.45), 0 4px 10px rgba(0,50,100,.25); }
    #phone .app { display: flex; flex-direction: column; align-items: center; gap: 5px; background: none; border: 0; cursor: pointer; padding: 2px; color: #fff; font: 700 clamp(9.5px, 1.5vmin, 11.5px) 'Galmuri11', sans-serif; text-shadow: 0 1px 0 #0a4a8a, 0 0 4px rgba(0,60,120,.8); position: relative; }
    #phone .app .ico { position: relative; width: clamp(36px, 7.2vmin, 52px); aspect-ratio: 1; display: flex; align-items: center; justify-content: center; border-radius: 23%; overflow: hidden;
      background: radial-gradient(120% 90% at 50% 110%, var(--g1) 0%, transparent 60%), linear-gradient(180deg, var(--g1) 0%, var(--g2) 100%);
      box-shadow: 0 0 0 1.5px rgba(255,255,255,.95), 0 0 0 3px rgba(80,120,160,.55), 0 4px 8px rgba(0,40,90,.35), inset 0 -4px 8px rgba(255,255,255,.35); transition: transform .1s; }
    #phone .app .ico::before { content: ''; position: absolute; left: 8%; right: 8%; top: 4%; height: 46%; border-radius: 40% 40% 50% 50% / 55% 55% 45% 45%; background: linear-gradient(180deg, rgba(255,255,255,.92), rgba(255,255,255,.18)); pointer-events: none; z-index: 2; }
    #phone .app .ico::after { content: ''; position: absolute; right: 14%; bottom: 10%; width: 14%; height: 8%; border-radius: 50%; background: rgba(255,255,255,.6); pointer-events: none; z-index: 2; }
    #phone .app .ico img { position: relative; z-index: 1; width: 68%; height: 68%; image-rendering: pixelated; image-rendering: crisp-edges; filter: drop-shadow(0 2px 0 rgba(0,0,0,.25)); }
    #phone .app .lbl { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    #phone .app:hover .ico { transform: translateY(-2px) scale(1.04); } #phone .app:active .ico { transform: scale(.92); }
    #phone .app .bdg { position: absolute; top: -2px; right: calc(50% - clamp(28px, 5.4vmin, 38px)); min-width: 17px; height: 17px; padding: 0 4px; background: #e84a5a; color: #fff; font: 900 10px/17px 'Galmuri11', sans-serif; border-radius: 9px; box-shadow: 0 0 0 2px #2b1a24; text-shadow: none; }
    #phone .ph-sub { position: relative; flex: 1; min-height: 0; display: none; flex-direction: column; background: rgba(240,250,255,.88); color: #12345a; }
    #phone .ph-sub.on { display: flex; }
    #phone .ph-sub header { display: flex; align-items: center; gap: 8px; padding: 7px 10px; background: linear-gradient(180deg, #7ad0ff, #1a8ae8 50%, #0a6ad0 51%, #3aa0f0); color: #fff; text-shadow: 0 1px 0 #0a3a7a; font: 900 13px 'Galmuri11', sans-serif; flex: none; }
    #phone .ph-sub header button { white-space: nowrap; background: linear-gradient(180deg, #fff, #cfe8ff); color: #0a4a8a; border-radius: 10px !important; box-shadow: 0 0 0 1px #0a4a8a; border: 0; padding: 3px 9px; cursor: pointer; font: 800 12px 'Galmuri11', sans-serif; }
    #phone .ph-list { flex: 1; min-height: 0; overflow: auto; padding: 8px; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 6px; align-content: start; }
    #phone .ph-item { text-align: left; background: linear-gradient(180deg, #fff, #e4f4ff); border: 0; border-radius: 8px; box-shadow: 0 0 0 1.5px #5aa0d8, 0 2px 4px rgba(0,60,120,.2); padding: 7px 9px; cursor: pointer; font: 700 12px/1.4 'Galmuri11', sans-serif; color: #2b1a24; }
    #phone .ph-item small { display: block; color: #8a7a6a; font-size: 10.5px; }
    #phone .ph-item.lock { opacity: .5; cursor: default; background: #e0ecf4; }
    #phone .ph-close { position: absolute; top: 6px; right: 8px; z-index: 2; }
    #phone .ph-screen { position: relative; }
    #phone .ph-closebtn { position: absolute; top: 30px; right: 10px; z-index: 6; display: inline-flex; align-items: center; gap: 4px; border: 0; cursor: pointer; padding: 4px 10px 4px 7px; border-radius: 14px;
      background: rgba(255,255,255,.88); color: #0a3a6a; font: 900 11px 'Galmuri11', sans-serif; box-shadow: 0 0 0 1.5px rgba(10,58,106,.35), 0 2px 6px rgba(0,0,0,.18); }
    #phone .ph-closebtn span { display: inline-flex; width: 16px; height: 16px; align-items: center; justify-content: center; border-radius: 50%; background: #ff5a4a; color: #fff; font-size: 10px; }
    #phone .ph-closebtn:hover { background: #fff; }
    #phone .ph-sub.on ~ .ph-closebtn, #phone .ph-sub.on + .ph-closebtn { top: 34px; }
    #phone .ph-homebar { position: absolute; left: 50%; bottom: 3px; transform: translateX(-50%); z-index: 6; width: 34%; max-width: 160px; height: 16px; border: 0; padding: 0; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; }
    #phone .ph-homebar i { display: block; width: 100%; height: 5px; border-radius: 3px; background: rgba(10,40,80,.45); }
    #phone .ph-homebar:hover i { background: rgba(10,40,80,.7); }
    @media (max-height: 420px) { #phone .ph-bar { padding: 3px 10px; font-size: 10.5px; } }
    #phone .ph-dock .app .lbl { font-size: clamp(9px, 1.5vmin, 11px); }
    /* ---- 폰에서 연 앱 창 ---- */
    #panel .ph-homebtn, #panel .ph-pbar { display: none; }
    #phone.instant.on { animation: none !important; }
    #panel.phonemode, #panel.phonemode .pbox { animation: none !important; transition: none !important; }
    #phone .ph-body { height: calc(min(94vw, 1040px, calc((100vh - 24px) * 1.62)) / 1.6); min-height: 0; }
    #panel.phonemode .pbox { width: min(94vw, 1040px, calc((100vh - 24px) * 1.62)) !important; max-width: none !important; aspect-ratio: auto !important; height: calc(min(94vw, 1040px, calc((100vh - 24px) * 1.62)) / 1.6) !important; min-height: 0 !important; max-height: calc(100vh - 16px) !important;
      display: flex !important; flex-direction: column !important; padding: clamp(10px, 2.2vmin, 18px) clamp(24px, 4.5vmin, 40px) !important; border: 0 !important; border-radius: 22px !important; overflow: hidden;
      background: linear-gradient(180deg, rgba(220,245,255,.97) 0%, rgba(150,215,245,.94) 48%, rgba(90,180,230,.95) 52%, rgba(170,230,255,.97) 100%) !important;
      box-shadow: 0 0 0 2px #1a4a7a, inset 0 0 0 2px rgba(255,255,255,.9), inset 0 -6px 12px rgba(30,100,170,.35), 0 16px 30px rgba(0,30,70,.45) !important; }
    #panel.phonemode .ph-pbar { display: flex; justify-content: space-between; align-items: center; flex: none; padding: 4px 12px; border-radius: 6px 6px 0 0; font: 700 11.5px 'Galmuri11', sans-serif; color: #0a3a6a;
      background: linear-gradient(180deg, rgba(255,255,255,.9), rgba(210,240,255,.75)); box-shadow: inset 0 0 0 2px rgba(20,60,110,.8); }
    #panel.phonemode .phead { flex: none; display: flex !important; align-items: center; gap: 8px; margin: 0 !important; padding: 6px 10px !important; border-radius: 0 !important;
      background: linear-gradient(180deg, #7ad0ff, #1a8ae8 50%, #0a6ad0 51%, #3aa0f0) !important; color: #fff !important; box-shadow: inset 2px 0 0 rgba(20,60,110,.8), inset -2px 0 0 rgba(20,60,110,.8) !important; }
    #panel.phonemode .phead #panel-title { flex: 1; font: 900 14px 'Galmuri11', sans-serif !important; color: #fff !important; text-shadow: 0 1px 0 #0a3a7a !important; background: none !important; box-shadow: none !important; }
    #panel.phonemode .ph-homebtn { display: inline-block; flex: none; white-space: nowrap; width: auto !important; min-width: max-content !important; height: auto !important; line-height: 1.3 !important; background: linear-gradient(180deg, #fff, #cfe8ff) !important; color: #0a4a8a !important; border: 0 !important; border-radius: 10px !important; padding: 3px 10px !important;
      font: 800 12px 'Galmuri11', sans-serif !important; cursor: pointer; box-shadow: 0 0 0 1px #0a4a8a !important; }
    #panel.phonemode #panel-close { background: linear-gradient(180deg, #ffb0b8, #e8404a) !important; color: #fff !important; border: 0 !important; border-radius: 50% !important; width: 24px !important; height: 24px !important; min-height: 0 !important; padding: 0 !important; box-shadow: 0 0 0 1.5px #fff, 0 0 0 2.5px #8a1a2a !important; font-size: 12px !important; line-height: 24px !important; }
    #panel.phonemode #panel-body { flex: 1 1 0; min-height: 0; overflow-y: auto !important; max-height: none !important; margin: 0 !important; padding: 10px 12px !important; border-radius: 0 0 6px 6px;
      background: rgba(250,252,255,.97) !important; box-shadow: inset 0 0 0 2px rgba(20,60,110,.8) !important; }
    /* 휴대폰 · 낮은 화면: 비율을 풀고 거의 화면 가득, 베젤 얇게 */
    @media (max-height: 560px), (max-width: 760px) {
      #phone .ph-body, #panel.phonemode .pbox { width: calc(100vw - 16px) !important; height: calc(100vh - 12px) !important; max-height: none !important; aspect-ratio: auto !important; padding: 7px 22px !important; border-radius: 16px !important; }
      #phone .ph-body::before { left: 8px; } #phone .ph-body::after { right: 6px; width: 9px; height: 28px; margin-top: -14px; }
      #panel.phonemode .pbox { zoom: 1 !important; max-width: none !important; margin: 0 !important; }
      #panel.phonemode #panel-body { zoom: .78; padding: 14px 22px 18px !important; }
      #phone .ph-grid { grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 10px 8px; }
      #phone .app .ico { width: 38px; } #phone .app { font-size: 9.5px; gap: 4px; }
    }
    /* 여백: 폰 안 앱 내용은 조금 작게, 가장자리는 넉넉하게 */
    #panel.phonemode #panel-body { zoom: .88; padding: 18px 30px 22px !important; }
    #panel.phonemode .phead #panel-title { font-size: 12.5px !important; letter-spacing: .02em; }
    #panel.phonemode .bg-grid { grid-template-columns: repeat(auto-fill, minmax(78px, 1fr)) !important; gap: 10px !important; }
    #panel.phonemode .bg-cell { max-height: 92px; }
    #panel.phonemode .ph-pbar { font-size: 10.5px; padding: 3px 14px; }
    #panel.phonemode .phead { padding: 5px 12px !important; }
    #panel.phonemode .ph-homebtn { font-size: 11px !important; padding: 2px 9px !important; }
    #panel.phonemode #panel-close { width: 20px !important; height: 20px !important; line-height: 20px !important; font-size: 10px !important; }
    @media (max-height: 560px), (max-width: 760px) { #panel.phonemode #panel-body { zoom: .78; padding: 14px 22px 18px !important; } }
    @media (max-height: 420px) { #panel.phonemode .ph-pbar { padding: 2px 10px; font-size: 10px; } #panel.phonemode .phead { padding: 3px 8px !important; } #panel.phonemode #panel-body { padding: 6px 8px !important; } }`;
    document.head.appendChild(st);
    // 📱 버튼
    const icons = document.querySelector('#hud .topbar .icons');
    if (icons) {
      const b = document.createElement('button'); b.className = 'ib ib-phone'; b.type = 'button'; b.title = '벨폰 (P)';
      b.innerHTML = '<i><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M18 12h.01"/></svg></i>벨폰<span class="ph-dot" style="display:none"></span>';
      icons.insertBefore(b, icons.firstChild);
      b.addEventListener('click', e => { e.stopPropagation(); openPhone(); });
    }
    const ph = document.createElement('div'); ph.id = 'phone';
    ph.innerHTML = '<div class="ph-body"><div class="ph-screen"><div class="ph-bar"><span>📶 <b>BELLA</b>-net</span><span class="ph-clock"></span><span class="ph-bat">🔋</span></div><div class="ph-home"></div><div class="ph-sub"><header><button type="button" class="ph-back">← 홈</button><span class="ph-title"></span></header><div class="ph-list"></div></div></div></div>';
    document.body.appendChild(ph);
    ph.addEventListener('click', e => { if (e.target === ph) closePhone(); });
    // 닫기: 화면 오른쪽 위 ✕ + 아래 홈 바 (모바일은 폰이 화면을 꽉 채워서 바깥을 누를 수 없다)
    { const scr = ph.querySelector('.ph-screen');
      const x = document.createElement('button'); x.type = 'button'; x.className = 'ph-closebtn'; x.setAttribute('aria-label', '벨폰 닫기'); x.innerHTML = '<span>✕</span><b>닫기</b>';
      x.addEventListener('click', e => { e.stopPropagation(); closePhone(); }); scr.appendChild(x);
      const hb = document.createElement('button'); hb.type = 'button'; hb.className = 'ph-homebar'; hb.setAttribute('aria-label', '벨폰 닫기'); hb.innerHTML = '<i></i>';
      hb.addEventListener('click', e => { e.stopPropagation(); closePhone(); }); scr.appendChild(hb); }
    ph.querySelector('.ph-back').addEventListener('click', () => { try { AudioSys.sfx('back'); } catch (e) {} showHome(); });
    // 폰 · 폰 안 앱 창의 버튼은 누를 때마다 「톡」
    const tapFx = e => { const b = e.target.closest('button, .ph-item, [data-tab], [data-sel], a'); if (!b || b.closest('.app') || b.classList.contains('ph-back') || b.classList.contains('ph-homebtn')) return; try { AudioSys.sfx('tap'); } catch (er) {} };
    ph.addEventListener('click', tapFx, true);
    document.getElementById('panel').addEventListener('click', e => { if (document.getElementById('panel').classList.contains('phonemode') && !e.target.closest('#panel-close')) tapFx(e); }, true);
  })();
  // ---- 앱 아이콘 도트 그림 (24×24, 외곽선 자동)
  const APP_GLYPH = {
    _esc(p) { p.R(4, 4, 16, 16, '#ffffff').R(5, 5, 14, 14, '#e84a4a').R(10.5, 7, 3, 7, '#ffffff').R(10.5, 15.5, 3, 2.5, '#ffffff'); },
    _calc(p) { p.R(5, 2, 14, 20, '#ffffff').R(7, 4, 10, 4, '#2d66b0').R(7, 10, 2, 2, '#2d66b0').R(11, 10, 2, 2, '#2d66b0').R(15, 10, 2, 2, '#f08a3a').R(7, 14, 2, 2, '#2d66b0').R(11, 14, 2, 2, '#2d66b0').R(15, 14, 2, 6, '#ffd84d').R(7, 18, 6, 2, '#2d66b0'); },
    _noti(p) { p.E(12, 11, 6.5, 7, '#ffe14a').R(5.5, 11, 13, 6, '#ffe14a').R(4, 16, 16, 2.5, '#f0b400').C(12, 20, 2, '#f0b400').R(11, 2.5, 2, 2.5, '#f0b400').R(8.5, 7, 2, 3, '#fff8c0'); },
    _star(p) { const pts = [[12, 2], [14.6, 8.6], [21.6, 9], [16.2, 13.4], [18, 20.4], [12, 16.6], [6, 20.4], [7.8, 13.4], [2.4, 9], [9.4, 8.6]]; const inside = (x, y) => { let c = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [xa, ya] = pts[a], [xb, yb] = pts[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) c = !c; } return c; }; for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (inside(x + .5, y + .5)) p.R(x, y, 1, 1, y < 11 ? '#fff8c0' : '#ffe14a'); p.R(10, 8, 2, 2, '#ffffff'); },
    msg(p) { p.R(5, 3, 14, 2, '#fff').R(5, 19, 14, 2, '#fff').R(3, 5, 2, 14, '#fff').R(19, 5, 2, 14, '#fff').R(4, 4, 2, 2, '#fff').R(18, 4, 2, 2, '#fff').R(4, 18, 2, 2, '#fff').R(18, 18, 2, 2, '#fff').C(12, 12, 4.6, '#fff').C(12, 12, 2.8, 'X').R(15, 6, 2, 2, '#fff'); },
    map(p) { p.S(5, [[3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8], [3, 8]], '#f6efe0').R(9, 4, 6, 14, '#e8dcc0').R(15, 5, 6, 14, '#f6efe0').L(4, 15, 8, 10, '#5aa84a').L(8, 10, 13, 13, '#5aa84a').L(13, 13, 19, 8, '#5aa84a').C(16, 7, 3.2, '#e84a4a').S(10, [[15, 17], [16, 16], [16, 16]], '#e84a4a').D(16, 6, '#fff'); },
    quest(p) { p.R(5, 4, 14, 16, '#f2e2b8').E(5, 12, 2, 8, '#d8c08a').E(19, 12, 2, 8, '#d8c08a').R(11, 6, 2, 8, '#c83a3a').R(11, 16, 2, 2, '#c83a3a'); },
    diary(p) { p.R(4, 3, 14, 18, '#8a4ac8').R(4, 3, 3, 18, '#6a2aa8').R(8, 6, 8, 2, '#f0e0ff').R(8, 10, 6, 1, '#d8c0f0').L(13, 20, 21, 9, '#ffd84a').L(14, 20, 22, 9, '#e8a83a').R(20, 7, 2, 2, '#ff8a9a').D(13, 21, '#2a1d2b'); },
    bag(p) { p.R(5, 7, 14, 14, '#c8783a').R(5, 7, 14, 3, '#a85a2a').E(12, 6, 4, 3, 'X').S(3, [[9, 15], [8, 9], [15, 16], [8, 8], [16, 16]], '#8a4a1a').R(9, 12, 6, 5, '#e8a060').R(11, 13, 2, 2, '#ffd84a'); },
    info(p) { p.R(2, 5, 20, 14, '#f6f6f0').R(2, 5, 20, 3, '#4aa878').C(8, 12, 2.5, '#f0c8a0').E(8, 16, 4, 2, '#3a6ad0').R(13, 11, 7, 1, '#8a8a9a').R(13, 14, 5, 1, '#8a8a9a').R(13, 16, 6, 1, '#8a8a9a'); },
    event(p) { p.R(4, 9, 16, 12, '#ff6a8a').R(4, 9, 16, 3, '#ff8aa8').R(11, 9, 2, 12, '#ffe066').R(4, 13, 16, 2, '#ffe066').E(9, 7, 3, 2, '#ffe066').E(15, 7, 3, 2, '#ffe066').R(11, 6, 2, 3, '#e8b030'); },
    _album(p) { p.R(3, 5, 13, 14, '#f6f0e0').R(5, 7, 9, 8, '#c89a6a').C(9, 10, 1.5, '#ffe8a0').L(5, 14, 9, 11, '#7a5a3a').L(9, 11, 13, 14, '#7a5a3a').R(9, 3, 13, 14, '#fbf6ea').R(11, 5, 9, 8, '#8ac0e8').C(17, 8, 1.8, '#fff6c0').S(10, [[11, 19], [11, 19], [11, 19]], '#5aa84a'); },
    _lm(p) { p.R(6, 18, 12, 3, '#8a8494').R(8, 16, 8, 2, '#a8a0b0'); for (let i = -5; i <= 5; i++) { const h = Math.round(11 * Math.exp(-i * i / 9)); p.R(12 + i, 16 - h, 1, h, i < 0 ? '#e0aa6a' : '#c88a4a'); } p.R(11, 2, 2, 3, '#5a4a3a').R(19, 3, 1, 3, '#fff6a0').R(18, 4, 3, 1, '#fff6a0'); },
    settings(p) { p.C(12, 12, 8, '#b8bcc8'); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.R(Math.round(12 + Math.cos(a) * 8.5) - 1.5, Math.round(12 + Math.sin(a) * 8.5) - 1.5, 3, 3, '#b8bcc8'); } p.C(12, 12, 4, '#6a6e7a').C(12, 12, 2, 'X').R(7, 8, 2, 2, '#e8ecf4'); }
  };
  // 프루티거 에어로 · Y2K: 물방울처럼 맑은 아쿠아 · 라임 · 오렌지 · 핑크
  const APP_BG = { map: ['#8ff0ff', '#0a8ae8'], quest: ['#fff09a', '#ff9a1a'], diary: ['#e8c8ff', '#9a4af0'], bag: ['#ffd8a0', '#e87a2a'], info: ['#c8ff8a', '#2ab84a'], event: ['#ffc8e0', '#ff3a8a'], _album: ['#fff0c0', '#d8902a'], msg: ['#ffc46a', '#c8308a'], _noti: ['#ffb0a0', '#e04a4a'], _calc: ['#bfe0ff', '#2d66b0'], _esc: ['#ffb0b0', '#c82a2a'], _star: ['#3a3a8a', '#0a0a30'], _lm: ['#d8f4ff', '#4a8ac8'], settings: ['#f0f4fa', '#8a98b0'] };
  // 배경화면 (도트): 하늘 · 뭉게구름 · 초록 언덕 · 물방울
  let WALL = null;
  function wallURL() {
    if (WALL) return WALL;
    const W = 192, H = 120, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e8af0'); g.addColorStop(.55, '#8ad8ff'); g.addColorStop(.75, '#e8fbff'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // 빛줄기
    x.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(150, -10); x.lineTo(20 + i * 30, H); x.lineTo(34 + i * 30, H); x.closePath(); x.fill(); }
    // 구름
    const cloud = (cx, cy, k) => { x.fillStyle = '#ffffff'; [[0, 0, 9], [8, -4, 8], [16, 0, 9], [7, 3, 8]].forEach(([a, b, r]) => { x.beginPath(); x.arc(cx + a * k, cy + b * k, r * k, 0, 7); x.fill(); }); x.fillStyle = 'rgba(160,210,255,.6)'; x.fillRect(cx - 8 * k, cy + 6 * k, 32 * k, 2); };
    cloud(30, 22, 1); cloud(128, 14, .8); cloud(165, 40, .6);
    // 언덕
    x.fillStyle = '#5ad83a'; x.beginPath(); x.ellipse(50, H + 18, 120, 44, 0, 0, 7); x.fill();
    x.fillStyle = '#8af050'; x.beginPath(); x.ellipse(170, H + 22, 110, 40, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(60, H - 18, 60, 6, -.1, 0, 7); x.fill();
    // 물방울
    const bub = (bx, by, r) => { x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 1; x.beginPath(); x.arc(bx, by, r, 0, 7); x.stroke(); x.fillStyle = 'rgba(255,255,255,.18)'; x.fill(); x.fillStyle = '#fff'; x.fillRect(Math.round(bx - r * .5), Math.round(by - r * .5), 2, 2); };
    [[96, 60, 7], [110, 44, 4], [80, 76, 3], [150, 70, 5], [20, 62, 4], [176, 92, 3]].forEach(b => bub(...b));
    // 반짝
    x.fillStyle = '#fff'; [[60, 40], [140, 30], [104, 90]].forEach(([a, b]) => { x.fillRect(a, b - 2, 1, 5); x.fillRect(a - 2, b, 5, 1); });
    return (WALL = c.toDataURL());
  }
  const GLYPH_URL = {};
  function glyphURL(id) { if (GLYPH_URL[id]) return GLYPH_URL[id]; const f = APP_GLYPH[id]; if (!f) return ''; const p = painter(24, 24); f(p); p.O(); return (GLYPH_URL[id] = p.c.toDataURL()); }
  function appIcon(a) { const g = APP_BG[a.id] || [a.c, shadeC(a.c, -0.3)]; return `<span class="ico" style="--g1:${g[0]};--g2:${g[1]}"><img alt="" src="${glyphURL(a.id)}"></span>`; }
  const btnSvg = id => { const b = document.querySelector(`#hud .icons [data-panel="${id}"] svg`); return b ? b.outerHTML : ''; };
  function badgeOf(a) { if (a.badgeFn) { const v = a.badgeFn(); return v ? String(v) : ''; } if (!a.badge) return ''; const el = document.getElementById(a.badge); if (!el || el.style.display === 'none') return ''; const t = (el.textContent || '').trim(); return t && t !== '0' ? t : ''; }
  function showHome() {
    const ph = document.getElementById('phone');
    ph.querySelector('.ph-sub').classList.remove('on'); const home = ph.querySelector('.ph-home'); home.style.display = '';
    const DOCK = ['msg', 'map', 'quest', 'bag', 'diary'];
    const tile = (a, dock) => { const bd = badgeOf(a); return `<button class="app" type="button" data-app="${a.id}">${appIcon(a)}<span class="lbl">${esc(a.n)}</span>${bd ? `<span class="bdg">${esc(bd)}</span>` : ''}</button>`; };
    home.innerHTML = `<div class="ph-grid">${APPS.filter(a => !DOCK.includes(a.id)).map(a => tile(a)).join('')}</div><div class="ph-dock">${DOCK.map(id => tile(APPS.find(a => a.id === id), true)).join('')}</div>`;
    home.querySelectorAll('.app').forEach(b => b.addEventListener('click', () => launch(b.dataset.app)));
  }
  function subPage(title, items) {
    const ph = document.getElementById('phone');
    ph.querySelector('.ph-home').style.display = 'none';
    const sub = ph.querySelector('.ph-sub'); sub.classList.add('on'); sub.querySelector('.ph-title').textContent = title;
    const list = sub.querySelector('.ph-list'); list.classList.remove('mg-host', 'mg-chathost'); list.innerHTML = items.map((it, i) => `<button class="ph-item ${it.lock ? 'lock' : ''}" type="button" data-i="${i}">${it.html}</button>`).join('') || '<div style="padding:10px">아직 아무것도 없다.</div>';
    list.querySelectorAll('.ph-item').forEach(b => b.addEventListener('click', () => { const it = items[+b.dataset.i]; if (it && !it.lock && it.run) it.run(); }));
  }
  function launch(id) {
    try { AudioSys.sfx('app'); } catch (e) {}
    if (window.PHONE_EXT && window.PHONE_EXT[id]) return window.PHONE_EXT[id]();
    if (id === '_album') {
      const seen = S.elseSeen || {};
      return subPage(`🎞 회상 앨범 · ${Object.keys(seen).length}/${ELSE.length}`, ELSE.map(sc => { const m = META[sc.id] || ['', '', sc.cap]; const ok = !!seen[sc.id]; return { lock: !ok, html: ok ? `${sc.past ? '🕰' : '📍'} 「${esc(m[2] || sc.cap)}」<small>${esc(m[0])} · ${esc(m[1])}</small>` : `🔒 아직 보지 못한 장면<small>${sc.past ? '과거의 기억' : '어딘가의 이야기'}</small>`, run: () => { closePhone(); setTimeout(() => playElsewhere(sc), 150); } }; }));
    }
    if (id === '_lm') {
      const seen = S.lmSeen || {}, placed = []; for (const k in MAPS) (MAPS[k].landmarks || []).forEach(l => placed.push([k, l]));
      return subPage(`🗿 조형물 도감 · ${Object.keys(seen).length}/${placed.length}`, placed.map(([k, l]) => { const lm = LANDMARKS.find(q => q.id === l.id); const ok = !!seen[l.id]; return { lock: true, html: ok ? `🗿 ${esc(lm.n)}<small>${esc(MAPS[k].name)} · ${esc(lm.sub)}</small>` : `❔ ???<small>${esc(MAPS[k].name)} 어딘가</small>` }; }));
    }
    const b = document.querySelector(`#hud .icons [data-panel="${id}"]`); if (!b) return;
    // 폰 화면 그대로 앱 창으로 바꿔 끼운다 (닫혔다 열리는 깜빡임 없음)
    setPhoneMode(true);
    quiet(['open', 'close'], () => b.click());
    if (!panelOpen) { setPhoneMode(false); return; }
    const ph = document.getElementById('phone'); ph.classList.remove('on'); window._phoneOn = false;
  }
  // 엔진 기본 열림/닫힘 소리를 잠깐 끈다 (벨폰 전용 소리를 쓰려고)
  function quiet(names, fn) { const o = AudioSys.sfx; AudioSys.sfx = n => (names.includes(n) ? undefined : o.call(AudioSys, n)); try { return fn(); } finally { AudioSys.sfx = o; } }
  // 폰에서 연 앱: 패널을 폰 화면 모양으로 (← 홈 버튼으로 폰 홈 복귀)
  function setPhoneMode(on) {
    const p = document.getElementById('panel'); if (!p) return;
    p.classList.toggle('phonemode', !!on);
    let hb = p.querySelector('.ph-homebtn');
    if (on && !hb) {
      hb = document.createElement('button'); hb.type = 'button'; hb.className = 'ph-homebtn'; hb.textContent = '← 홈';
      hb.addEventListener('click', e => { e.stopPropagation(); try { AudioSys.sfx('back'); } catch (er) {} openPhone({ instant: true, silent: true }); });
      const head = p.querySelector('.phead'); head.insertBefore(hb, head.firstChild);
      const bar = document.createElement('div'); bar.className = 'ph-pbar'; p.querySelector('.pbox').insertBefore(bar, p.querySelector('.pbox').firstChild);
    }
    if (on) { const bar = p.querySelector('.ph-pbar'); const clk = (window.hudClockText ? hudClockText() : ((document.querySelector('#hud .locbox .l1') || {}).textContent || '')).trim().replace(/\s+/g, ' ').replace(/\s*[\d,]+\s*G?$/, '').replace(/(\d{1,2}:\d{2})\s*/, '$1 · ').slice(0, 28); if (bar) bar.innerHTML = `<span>📶 <b>BELLA</b>-net</span><span>${esc(clk)}</span><span>🔋</span>`; }
  }
  const baseClosePanel = closePanel;
  window.closePanel = closePanel = function () { const r = baseClosePanel.apply(this, arguments); safe(() => setPhoneMode(false)); return r; };
  function openPhone(opt) {
    opt = opt || {};
    if (!S || dlgOpen || cutOpen || transitioning || window._elseOn) return;
    // 벨폰을 얻는 이야기를 아직 안 봤으면 그것부터 (phonestory.js)
    if (!opt.instant && typeof window.PHONE_STORY === 'function' && window.PHONE_STORY()) return;
    const ph0 = document.getElementById('phone'); ph0.classList.toggle('instant', !!opt.instant);
    if (panelOpen) try { quiet(['open', 'close'], () => closePanel()); } catch (e) {}
    clearHeld(); const ph = document.getElementById('phone');
    const clk = (window.hudClockText ? hudClockText() : ((document.querySelector('#hud .locbox .l1') || {}).textContent || '')).replace(/[0-9]+G?\s*$/, '');
    ph.querySelector('.ph-clock').textContent = clk.trim().replace(/\s+/g, ' ').replace(/\s*[\d,]+\s*G?$/, '').replace(/(\d{1,2}:\d{2})\s*/, '$1 · ').slice(0, 28);
    ph.querySelector('.ph-screen').style.setProperty('--wall', `url(${wallURL()})`);
    showHome(); ph.classList.add('on'); window._phoneOn = true; window._tutOpen = window._tutOpen || false;
    if (!opt.silent) try { AudioSys.sfx('phone_on'); } catch (e) {}
  }
  function closePhone() { const ph = document.getElementById('phone'); if (!ph.classList.contains('on')) return; ph.classList.remove('on'); window._phoneOn = false; try { AudioSys.sfx('phone_off'); } catch (e) {} }
  window.openPhone = openPhone; window.closePhone = closePhone;
  window.PHONE_API = { showHome, launch, subPage, appsRefresh: () => { try { if (window._phoneOn && document.querySelector('#phone .ph-home').style.display !== 'none') showHome(); } catch (e) {} } };
  window.addEventListener('keydown', e => {
    const tag = (e.target && e.target.tagName) || ''; if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (window._phoneOn) { if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { e.preventDefault(); e.stopImmediatePropagation(); closePhone(); } else if (!/^F\d/.test(e.key)) { e.stopImmediatePropagation(); } return; }
    if ((e.key === 'p' || e.key === 'P') && S && !dlgOpen && !cutOpen && !panelOpen && !window._elseOn) { e.preventDefault(); openPhone(); }
  }, true);
  // 폰이 열려 있으면 주인공이 걷지 않게
  const baseCanWalk = typeof canWalkNow === 'function' ? canWalkNow : null;
  if (baseCanWalk) window.canWalkNow = canWalkNow = function () { return !window._phoneOn && baseCanWalk.apply(this, arguments); };
  // 알림 점: 앱 배지 합계
  setInterval(() => { const dot = document.querySelector('#hud .ib-phone .ph-dot'); if (!dot) return; let n = 0; APPS.forEach(a => { const v = badgeOf(a); if (v) n += parseInt(v, 10) || 1; }); dot.style.display = n ? '' : 'none'; dot.textContent = n > 9 ? '9+' : n; }, 1500);

  // ======================================================================
  // 🗺 지도: 드래그로 이동 · 휠/핀치 확대 · 검은 배경 · 실내는 원래 픽셀 크기로 선명하게
  // ======================================================================
  (function mapCss() {
    const st = document.createElement('style');
    st.textContent = `
    #panel-body.pb-map { display: flex; flex-direction: column; gap: 8px; }
    #panel.map-wide:not(.phonemode) .pbox { width: min(900px, 94vw) !important; max-width: none !important; }
    .mapv { position: relative; height: clamp(230px, 60vh, 560px); background: #07060a; overflow: hidden; cursor: grab; touch-action: none; user-select: none; -webkit-user-select: none;
      box-shadow: inset 0 0 0 2px #2a1d2b, inset 0 0 40px rgba(0,0,0,.8); border-radius: 4px; }
    #panel.phonemode #panel-body.pb-map .mapv { flex: 1 1 auto; height: auto; min-height: 180px; }
    .mapv.drag { cursor: grabbing; }
    .mapv .mv-in { position: absolute; left: 0; top: 0; transform-origin: 0 0; will-change: transform; }
    .mapv .mv-cv { display: block; image-rendering: pixelated; image-rendering: crisp-edges; box-shadow: 0 0 0 1px rgba(255,255,255,.08), 0 0 30px rgba(0,0,0,.9); }
    .mapv .mv-ov { position: absolute; inset: 0; pointer-events: none; }
    .mapv .mk { position: absolute; transform: translate(-50%, -50%) scale(var(--inv, 1)); transform-origin: 50% 50%; white-space: nowrap; }
    .mapv .mk.me { width: 14px; height: 14px; background: #ffd84d; border-radius: 50%; box-shadow: 0 0 0 2px #2a1d2b, 0 0 0 4px rgba(255,216,77,.45); animation: mvPulse 1.2s ease-in-out infinite; z-index: 3; }
    @keyframes mvPulse { 50% { box-shadow: 0 0 0 2px #2a1d2b, 0 0 0 9px rgba(255,216,77,0); } }
    .mapv .mk.npc { width: 7px; height: 7px; background: #fff; border-radius: 50%; box-shadow: 0 0 0 1.5px #2a1d2b; opacity: .9; }
    .mapv .mk.lbl.school { background: rgba(40,70,150,.88); box-shadow: 0 0 0 1.5px #ffe14a; z-index: 2; }
    .mapv .mk.lbl { transform: translate(-50%, -130%) scale(var(--inv, 1)); font: 800 11px 'Galmuri11', sans-serif; color: #fff; padding: 2px 6px; border-radius: 4px; background: rgba(20,14,28,.72); box-shadow: 0 0 0 1px rgba(255,236,170,.35); }
    .mapv .mk.lm { font: 800 10px 'Galmuri11', sans-serif; color: #ffe9a8; background: rgba(40,30,60,.78); padding: 1px 5px; border-radius: 99px; box-shadow: 0 0 0 1px #c9a55c; }
    .mapv .mk.pad { font: 800 10px 'Galmuri11', sans-serif; color: #fff; background: rgba(232,96,74,.85); padding: 1px 5px; border-radius: 99px; box-shadow: 0 0 0 1px #fff; }
    .mapv .mv-ui { position: absolute; right: 8px; top: 8px; display: flex; flex-direction: column; gap: 6px; z-index: 5; }
    .mapv .mv-ui button { width: 30px !important; height: 30px !important; min-height: 0 !important; padding: 0 !important; margin: 0 !important; display: grid; place-items: center; border: 0 !important; border-radius: 8px !important; cursor: pointer;
      background: linear-gradient(180deg, rgba(60,48,78,.95), rgba(26,20,34,.95)) !important; color: #f6e6b8 !important; font: 900 16px/1 'Galmuri11', sans-serif !important; box-shadow: 0 0 0 1.5px #c9a55c, 0 0 0 3px #1a1018 !important; }
    .mapv .mv-name { position: absolute; left: 10px; top: 8px; z-index: 5; font: 900 12px 'Galmuri11', sans-serif; color: #ffe9a8; background: rgba(20,14,28,.75); padding: 4px 9px; border-radius: 6px; box-shadow: 0 0 0 1px rgba(201,165,92,.6); pointer-events: none; }
    .mapv .mv-comp { position: absolute; left: 10px; bottom: 10px; z-index: 5; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; pointer-events: none;
      background: radial-gradient(circle, rgba(40,30,54,.9) 55%, rgba(201,165,92,.9) 56% 60%, rgba(20,14,28,.9) 61%); color: #ffd84d; font: 900 11px 'Galmuri11', sans-serif; }
    .mapv .mv-comp::before { content: ''; position: absolute; top: 4px; left: 50%; margin-left: -3px; border: 3px solid transparent; border-bottom: 9px solid #e84a4a; }
    .mapv .mv-hint { position: absolute; right: 10px; bottom: 8px; z-index: 5; font: 700 10px 'Galmuri11', sans-serif; color: rgba(255,255,255,.55); pointer-events: none; }
    .mv-leg { display: flex; flex-wrap: wrap; gap: 6px; font: 700 11px 'Galmuri11', sans-serif; color: #6a5440; }
    .mv-leg span { padding: 3px 8px; border-radius: 99px; background: rgba(0,0,0,.06); box-shadow: inset 0 0 0 1px rgba(74,47,34,.18); }
    @media (max-width: 760px), (max-height: 480px) { .mapv .mv-ui button { width: 26px !important; height: 26px !important; font-size: 14px !important; } .mapv .mv-hint { display: none; } .mv-leg { font-size: 10px; } }`;
    document.head.appendChild(st);
  })();
  function mapView() {
    const body = document.getElementById('panel-body'); if (!body || typeof LAYER === 'undefined' || !LAYER) return;
    const m = MAP, W = LAYER.width, H = LAYER.height;
    const exits = m.id === 'town' ? '북문 → 왕성 · 서문 → 추정의 지하수로 · 남문 → 검정의 폐성채 · 동문 → 숲' : '';
    body.classList.add('pb-map');
    body.innerHTML = `<div class="mapv"><div class="mv-in"><canvas class="mv-cv"></canvas><div class="mv-ov"></div></div>
      <div class="mv-name">📍 ${esc(m.name)}</div><div class="mv-comp">N</div>
      <div class="mv-ui"><button type="button" data-z="in" aria-label="확대">+</button><button type="button" data-z="out" aria-label="축소">−</button><button type="button" data-z="me" aria-label="내 위치">◎</button></div>
      <div class="mv-hint">드래그로 이동 · 휠로 확대</div></div>
      <div class="mv-leg"><span>🟡 나</span><span>⚪ 사람들</span>${m.landmarks && m.landmarks.length ? '<span>🗿 조형물</span>' : ''}${m.jumpPads ? '<span>🦘 점핑 트랩</span>' : ''}${m.id === 'town' && window.SCHOOL_ID ? '<span>🏫 학당</span>' : ''}${exits ? `<span>${exits}</span>` : ''}</div>`;
    const view = body.querySelector('.mapv'), inner = view.querySelector('.mv-in'), cv = view.querySelector('.mv-cv'), ov = view.querySelector('.mv-ov');
    cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(LAYER, 0, 0);
    inner.style.width = W + 'px'; inner.style.height = H + 'px';
    // 표시
    const mk = (cls, x, y, html) => { const d = document.createElement('div'); d.className = 'mk ' + cls; d.style.left = x + 'px'; d.style.top = y + 'px'; if (html) d.innerHTML = html; ov.appendChild(d); };
    ACTORS.forEach(a => mk('npc', a.x * TS + 8, a.y * TS + 8));
    if (m.id === 'town' && typeof BUILDINGS !== 'undefined') BUILDINGS.forEach(b => { if (b.id === 'house' || !b.door || !b.name) return; mk('lbl', b.door[0] * TS + 8, b.door[1] * TS, esc(b.name)); });
    // 🏫 학당 (민가 하나가 학당이 된 것 · school.js)
    if (m.id === 'town' && window.SCHOOL_ID && MAPS[window.SCHOOL_ID] && MAPS[window.SCHOOL_ID].homeDoor) { const d = MAPS[window.SCHOOL_ID].homeDoor; mk('lbl school', d[0] * TS + 8, d[1] * TS, '🏫 벨레스타 학당'); }
    (m.landmarks || []).forEach(l => { const lm = LANDMARKS.find(q => q.id === l.id); if (!lm) return; const seen = S.lmSeen && S.lmSeen[l.id]; mk('lm', (l.x + l.fw / 2) * TS, (l.y + l.fh) * TS + 4, seen ? '🗿 ' + esc(lm.n) : '🗿 ???'); });
    (m.jumpPads || []).forEach(p => mk('pad', p.x * TS + 8, p.y * TS + 8, '🦘'));
    mk('me', PLAYER.x * TS + 8, PLAYER.y * TS + 8);
    // 배율: 실내처럼 작은 지도는 원래 픽셀 크기(최대 2배)로 선명하게, 큰 지도는 내 주변을 보기 좋게
    let vw = view.clientWidth, vh = view.clientHeight;
    const fit = Math.min(vw / W, vh / H);
    const minS = Math.min(fit, 1) * .85, maxS = 3;
    let s = fit >= 1 ? Math.min(2, Math.max(1, Math.floor(fit * 2) / 2)) : Math.max(fit, Math.min(1, .75));
    let x = 0, y = 0;
    const clamp = () => {
      const cw = W * s, ch = H * s;
      x = cw <= vw ? (vw - cw) / 2 : Math.min(0, Math.max(vw - cw, x));
      y = ch <= vh ? (vh - ch) / 2 : Math.min(0, Math.max(vh - ch, y));
    };
    const apply = () => { clamp(); inner.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) scale(${s})`; ov.style.setProperty('--inv', (1 / s).toFixed(4)); };
    const centerOn = (px, py) => { x = vw / 2 - px * s; y = vh / 2 - py * s; apply(); };
    const zoomAt = (k, cx, cy) => { const ns = Math.max(minS, Math.min(maxS, s * k)); const mx = (cx - x) / s, my = (cy - y) / s; s = ns; x = cx - mx * s; y = cy - my * s; apply(); };
    centerOn(PLAYER.x * TS + 8, PLAYER.y * TS + 8);
    // 드래그 · 핀치
    const pts = new Map(); let last = null, pinch = 0;
    view.addEventListener('pointerdown', e => { if (e.target.closest('.mv-ui')) return; view.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); view.classList.add('drag'); last = [e.clientX, e.clientY]; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    view.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = view.getBoundingClientRect(); if (pinch) zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d; return; }
      x += e.clientX - last[0]; y += e.clientY - last[1]; last = [e.clientX, e.clientY]; apply();
    });
    const up = e => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) view.classList.remove('drag'); else last = [...pts.values()][0]; };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('wheel', e => { e.preventDefault(); const r = view.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    view.querySelector('.mv-ui').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; try { AudioSys.sfx('tap'); } catch (er) {} if (b.dataset.z === 'in') zoomAt(1.3, vw / 2, vh / 2); else if (b.dataset.z === 'out') zoomAt(1 / 1.3, vw / 2, vh / 2); else { s = Math.max(s, 1); centerOn(PLAYER.x * TS + 8, PLAYER.y * TS + 8); } });
    // 창 크기가 바뀌면 다시 맞춤
    const ro = new ResizeObserver(() => { const nw = view.clientWidth, nh = view.clientHeight; if (!nw || !nh) return; x += (nw - vw) / 2; y += (nh - vh) / 2; vw = nw; vh = nh; apply(); });
    ro.observe(view);
  }
  const baseOpenPanel = openPanel;
  window.openPanel = openPanel = function (kind) {
    const b = document.getElementById('panel-body'); if (b) b.classList.remove('pb-map');
    const pn = document.getElementById('panel'); if (pn) pn.classList.toggle('map-wide', kind === 'map');
    const r = baseOpenPanel.apply(this, arguments);
    if (kind === 'map' && panelOpen) safe(mapView);
    return r;
  };

  // ======================================================================
  // 🎮 상단 HUD 픽셀아트: 마름모 보석 버튼 · 9칸 판(받침) · 도트 금화 · 도트 아이콘 (모두 정수 배율)
  // ======================================================================
  (function pixelHud() {
    // 마름모 보석 틀 (20×20 → 화면 40px)
    function gem(c) {
      const p = painter(20, 20), half = y => (y < 10 ? y + 1 : 20 - y);
      const layer = (k, col) => { for (let y = k; y < 20 - k; y++) { const w = half(y) - k; if (w <= 0) continue; p.R(10 - w, y, 2 * w, 1, col); } };
      layer(0, c.o); layer(1, c.rim); layer(2, c.f2); layer(3, c.f1);
      for (let y = 3; y < 10; y++) { const w = half(y) - 3; if (w > 1) p.R(10 - w, y, Math.max(1, w - 1), 1, c.f2); } // 위쪽 밝은 면
      for (let y = 1; y < 10; y++) { const w = half(y) - 1; p.D(10 - w, y, c.hl); }                                 // 왼위 빛
      for (let y = 10; y < 19; y++) { const w = half(y) - 1; if (w > 0) p.D(9 + w, y, c.sh); }                      // 오른아래 그늘
      p.D(7, 6, '#ffffff').D(8, 5, c.hl);
      return p.c.toDataURL();
    }
    // 9칸 판 (24×24, 조각 8px)
    function plate(fill, rim) {
      const p = painter(24, 24);
      p.R(1, 0, 22, 24, '#120c18').R(0, 1, 24, 22, '#120c18');
      p.R(2, 1, 20, 22, rim).R(1, 2, 22, 20, rim);
      p.R(2, 2, 20, 20, '#3a2e48').R(3, 3, 18, 18, fill);
      p.R(2, 1, 20, 1, '#ffe9a8').R(1, 2, 1, 20, '#e8cf8a'); // 빛
      p.R(2, 22, 20, 1, '#7a5a2a').R(22, 2, 1, 20, '#8a6a32'); // 그늘
      for (let x = 4; x < 20; x += 2) p.D(x, 4, 'rgba(255,255,255,.07)');
      return p.c.toDataURL();
    }
    // 동그란 판 (16×16 → 32px)
    function round(fill) {
      const p = painter(16, 16);
      p.C(8, 8, 8, '#120c18').C(8, 8, 7, '#c9a55c').C(8, 8, 6, '#3a2e48').C(8, 8, 5, fill).D(4, 4, '#ffe9a8').D(5, 3, '#ffe9a8').D(3, 5, '#ffe9a8');
      return p.c.toDataURL();
    }
    // 금화 (16×16 → 32px)
    function coin() {
      const p = painter(16, 16);
      p.C(8, 8, 7.5, '#5a3a08').C(8, 8, 6.5, '#e1a52a').C(8, 8, 5.5, '#ffd84d').C(8, 8, 3.5, '#f0b432');
      p.R(7, 5, 2, 6, '#b5781c').R(6, 6, 1, 1, '#b5781c').R(9, 9, 1, 1, '#b5781c').R(4, 4, 2, 1, '#fff8d0').D(4, 5, '#fff8d0').D(11, 11, '#a8701a');
      return p.c.toDataURL();
    }
    // 벨폰 아이콘 (24×24)
    APP_GLYPH.phone = p => { p.R(3, 6, 18, 12, '#e8f6ff').R(4, 7, 14, 10, '#4ab0f0').R(5, 8, 6, 3, '#bfeaff').R(19, 11, 1, 2, '#8a98b0').R(3, 6, 18, 1, '#ffffff'); };
    // 시안용 틀들 (18×18 → 36px)
    function medal() { const p = painter(18, 18); p.C(9, 9, 9, '#120c18').C(9, 9, 8, '#c9a55c').C(9, 9, 7, '#7a5a2a').C(9, 9, 6, '#2a2036').C(9, 9, 5, '#3a2e4c'); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; p.D(Math.round(9 + Math.cos(a) * 7.6), Math.round(9 + Math.sin(a) * 7.6), '#ffe9a8'); } p.D(5, 4, '#ffffff').D(4, 5, '#ffe9a8'); return p.c.toDataURL(); }
    function wood16() { const p = painter(16, 16); p.R(1, 0, 14, 16, '#120c18').R(0, 1, 16, 14, '#120c18').R(1, 1, 14, 14, '#6a4022').R(2, 2, 12, 12, '#9a6232'); for (let y = 5; y < 14; y += 4) p.R(2, y, 12, 1, '#7a4a26'); p.R(2, 2, 12, 1, '#c88a4a').R(2, 2, 1, 12, '#b07840').R(2, 13, 12, 1, '#5a3418').D(3, 3, '#e8e0d0').D(12, 3, '#e8e0d0').D(3, 12, '#e8e0d0').D(12, 12, '#e8e0d0'); return p.c.toDataURL(); }
    function plank(W = 56) { const p = painter(W, 16); p.R(1, 0, W - 2, 16, '#120c18').R(0, 1, W, 14, '#120c18').R(1, 1, W - 2, 14, '#6a4022').R(2, 2, W - 4, 12, '#9a6232'); for (let y = 5; y < 14; y += 4) p.R(2, y, W - 4, 1, '#7a4a26'); p.R(2, 2, W - 4, 1, '#c88a4a').R(2, 2, 1, 12, '#b07840').R(2, 13, W - 4, 1, '#5a3418').D(3, 3, '#e8e0d0').D(W - 4, 3, '#e8e0d0').D(3, 12, '#e8e0d0').D(W - 4, 12, '#e8e0d0'); return p.c.toDataURL(); }
    function wood() { const p = painter(18, 18); p.R(1, 0, 16, 18, '#120c18').R(0, 1, 18, 16, '#120c18').R(1, 1, 16, 16, '#6a4022').R(2, 2, 14, 14, '#9a6232'); for (let y = 4; y < 16; y += 4) p.R(2, y, 14, 1, '#7a4a26'); p.R(2, 2, 14, 1, '#c88a4a').R(2, 2, 1, 14, '#b07840').R(2, 15, 14, 1, '#5a3418').D(3, 3, '#e8e0d0').D(14, 3, '#e8e0d0').D(3, 14, '#e8e0d0').D(14, 14, '#e8e0d0'); return p.c.toDataURL(); }
    function bubble() { const p = painter(18, 18); p.C(9, 9, 9, '#0a3a6a').C(9, 9, 8, '#e8f8ff').C(9, 9, 7, '#3aa8f0').C(9, 10, 5.5, '#5ac0ff').E(9, 5.5, 5, 2.5, '#bfeaff').R(5, 4, 3, 1, '#ffffff').D(12, 13, '#bfeaff').D(13, 12, '#bfeaff'); return p.c.toDataURL(); }
    // 가로로 긴 나무 팻말 (24×24, 9칸 조각 8px) — 재화 칸
    function woodPlate() { const p = painter(24, 24); p.R(1, 0, 22, 24, '#120c18').R(0, 1, 24, 22, '#120c18').R(1, 1, 22, 22, '#6a4022').R(2, 2, 20, 20, '#9a6232');
      for (let y = 6; y < 22; y += 5) p.R(2, y, 20, 1, '#7a4a26'); p.R(2, 2, 20, 1, '#c88a4a').R(2, 2, 1, 20, '#b07840').R(2, 21, 20, 1, '#5a3418').R(21, 2, 1, 20, '#6a4022');
      p.D(4, 4, '#e8e0d0').D(19, 4, '#e8e0d0').D(4, 19, '#e8e0d0').D(19, 19, '#e8e0d0').D(5, 5, '#5a3418').D(20, 5, '#5a3418').D(5, 20, '#5a3418').D(20, 20, '#5a3418'); return p.c.toDataURL(); }
    // 전체화면 도트 글리프 (24×24): 0 = 네 모서리 바깥으로, 1 = 안쪽으로
    function fsGlyph(off) { const p = painter(24, 24), c = '#fff3d8';
      const corner = (x, y, dx, dy) => { if (!off) { p.R(Math.min(x, x + dx * 6), y, 7, 2, c).R(x, Math.min(y, y + dy * 6), 2, 7, c); } else { const ix = x + dx * 5, iy = y + dy * 5; p.R(Math.min(ix, ix - dx * 6), iy, 7, 2, c).R(ix, Math.min(iy, iy - dy * 6), 2, 7, c); } };
      corner(3, 3, 1, 1); corner(19, 3, -1, 1); corner(3, 19, 1, -1); corner(19, 19, -1, -1); p.O(); return p.c.toDataURL(); }
    const V = {
      gem: gem({ o: '#120c18', rim: '#c9a55c', f1: '#2a2036', f2: '#3e3150', hl: '#ffe9a8', sh: '#7a5a2a' }),
      gemH: gem({ o: '#120c18', rim: '#ffe08a', f1: '#3a2e4c', f2: '#54446a', hl: '#ffffff', sh: '#a8803a' }),
      gemB: gem({ o: '#0a1830', rim: '#9ae0ff', f1: '#1a6ac0', f2: '#3a9ae8', hl: '#ffffff', sh: '#0a4a8a' }),
      plate: plate('#241a30', '#c9a55c'), round: round('#2a2036'), coin: coin(), medal: medal(), wood: wood(), bubble: bubble(), woodPlate: woodPlate(), wood16: wood16(), plank: plank(), plankS: plank(48), fsOn: fsGlyph(0), fsOff: fsGlyph(1)
    };
    const st = document.createElement('style');
    st.textContent = `
    #hud .topbar .icons { --px-gem: url(${V.gem}); --px-gemh: url(${V.gemH}); position: relative; z-index: 2; gap: 0 !important; align-items: flex-start !important;
      padding: 0 !important; border: 0 !important; background: none !important; }
    #hud .topbar .icons .ib { width: 54px !important; padding: 0 !important; }
    #hud .topbar .icons .ib > i { transform: none !important; width: 40px !important; height: 40px !important; margin: 0 0 1px !important; border-radius: 0 !important; box-shadow: none !important;
      background: var(--px-gem) center / 40px 40px no-repeat !important; image-rendering: pixelated; }
    body[data-hudv="gem"] #hud .topbar .icons .ib:hover > i { background-image: var(--px-gemh) !important; transform: translateY(-1px) !important; box-shadow: none !important; }
    #hud .topbar .icons .ib:active > i { transform: translateY(1px) !important; }
    #hud .topbar .icons .ib > i > svg, #hud .topbar .icons .ib > i > .ic { display: none !important; }
    #hud .topbar .icons .ib > i::after { content: ''; width: 24px; height: 24px; background: var(--glyph) center / 24px 24px no-repeat; image-rendering: pixelated; }
    #hud .topbar .icons .ib-phone > i { background-image: url(${V.gemB}) !important; }
    #hud .topbar .icons .ib { font: 400 11px/1 'Galmuri11', sans-serif !important; letter-spacing: 0 !important;
      text-shadow: 1px 0 0 #120c18, -1px 0 0 #120c18, 0 1px 0 #120c18, 0 -1px 0 #120c18, 1px 1px 0 #120c18, -1px 1px 0 #120c18, 1px -1px 0 #120c18, -1px -1px 0 #120c18 !important; }
    #hud .topbar .icons .ib[data-panel="settings"] { width: 40px !important; padding-top: 4px !important; }
    #hud .topbar .icons .ib[data-panel="settings"] > i { width: 32px !important; height: 32px !important; background: url(${V.round}) center / 32px 32px no-repeat !important; clip-path: none !important; border-radius: 0 !important; }
    #hud .topbar .icons .ib[data-panel="settings"] > i::after { width: 24px; height: 24px; }
    #hud .topbar .icons .ib[data-panel="settings"]:hover > i { transform: rotate(0) translateY(-1px) !important; }
    /* 알림 숫자: 도트 빨간 뱃지 */
    #hud .topbar .icons .ib #hud-qn:not(:empty), #hud .topbar .icons .ib #hud-dyn:not([style*="none"]), #hud .topbar .icons .ib .ph-dot:not([style*="none"]) {
      top: -2px !important; right: 4px !important; border-radius: 0 !important; background: #e0284f !important; font: 400 10px/14px 'Galmuri11', sans-serif !important; height: 14px !important; min-width: 14px !important;
      box-shadow: 0 0 0 1px #ffe9e9, 0 0 0 2px #120c18, 1px 1px 0 2px #120c18 !important; }
    /* 금화 칸: 9칸 판 + 도트 금화 */
    #hud .topbar .icons > .goldbox { height: 32px !important; min-width: 0; margin: 7px 6px 0 6px !important; padding: 0 12px 0 36px !important; border-radius: 0 !important; background: none !important; box-shadow: none !important;
      border: 0 !important; font: 400 16px/1 'Galmuri11', sans-serif !important; color: #ffe9a8 !important; letter-spacing: .04em;
      text-shadow: 1px 0 0 #120c18, -1px 0 0 #120c18, 0 1px 0 #120c18, 0 -1px 0 #120c18, 1px 1px 0 #120c18, -1px 1px 0 #120c18, 1px -1px 0 #120c18, -1px -1px 0 #120c18, 2px 2px 0 rgba(0,0,0,.35) !important; image-rendering: pixelated; }
    #hud .topbar .icons > .goldbox::before { content: '' !important; left: -4px !important; top: 50% !important; width: 32px !important; height: 32px !important; margin-top: -16px !important; border-radius: 0 !important; box-shadow: none !important;
      background: url(${V.coin}) center / 32px 32px no-repeat !important; image-rendering: pixelated; }
    #hud .topbar .icons > .goldbox::after { display: none !important; }
    #fs-btn { border-radius: 0 !important; background: none !important; box-shadow: none !important; box-sizing: border-box; width: 34px !important; height: 34px !important; border: 8px solid transparent !important; border-image: url(${V.plate}) 8 fill / 8px / 0 stretch !important; image-rendering: pixelated; color: #ffe9a8 !important; opacity: 1 !important; }
    #fs-btn svg { width: 14px !important; height: 14px !important; margin: -4px; }
    /* ---- 시안 B: 둥근 메달 · C: 나무 팻말 · D: 아쿠아 물방울 · E: 아이콘만 ---- */
    body[data-hudv="medal"] #hud .topbar .icons .ib:not([data-panel="settings"]) > i { width: 36px !important; height: 36px !important; margin: 2px 0 3px !important; background: url(${V.medal}) center / 36px 36px no-repeat !important; }
    /* ---- C: 나무 팻말 (확정) — 버튼 · 설정 · 재화 모두 같은 2배 도트, 같은 높이 ---- */
    body[data-hudv="wood"] #hud .topbar .icons .ib { width: 62px !important; color: #fff3d8 !important; font-size: 12.5px !important; }
    body[data-hudv="wood"] #hud .topbar .icons .ib > i { width: 48px !important; height: 48px !important; margin: 0 0 4px !important; background: url(${V.wood16}) center / 48px 48px no-repeat !important; }
    body[data-hudv="wood"] #hud .topbar .icons .ib > i::after { width: 30px !important; height: 30px !important; background-size: 30px 30px !important; }
    body[data-hudv="wood"] #hud .topbar .icons .ib[data-panel="settings"], body[data-hudv="wood"] #hud .topbar .icons .ib.ib-fs { width: 62px !important; padding-top: 0 !important; }
    body[data-hudv="wood"] #hud .topbar .icons > .goldbox {
      position: fixed !important; left: 50% !important; top: calc(8px + env(safe-area-inset-top)) !important; transform: translateX(-50%); z-index: 3;
      box-sizing: border-box; width: 168px !important; min-width: 0 !important; height: 48px !important; margin: 0 !important; padding: 0 16px 0 46px !important;
      border: 0 !important; border-image: none !important; background: url(${V.plank}) center / 168px 48px no-repeat !important; justify-content: center; color: #fff3d8 !important; font-size: 20px !important; pointer-events: auto; }
    body[data-hudv="wood"] #hud .topbar .icons > .goldbox::before { left: 6px !important; width: 36px !important; height: 36px !important; margin-top: -18px !important; background-size: 36px 36px !important; }
    @media (max-width: 560px) { body[data-hudv="wood"] #hud .topbar .icons > .goldbox { position: relative !important; left: auto !important; top: auto !important; transform: none; margin: 0 2px !important; } }
    /* 화면 위쪽 옅은 검은 그라데이션: 마을 글씨가 버튼 이름표와 겹쳐 보이지 않게 (버튼은 가리지 않음) */
    #hud::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 116px; background: linear-gradient(180deg, rgba(8,5,12,.55) 0%, rgba(8,5,12,.28) 55%, rgba(8,5,12,0) 100%); pointer-events: none; z-index: 0; }
    #hud .topbar { z-index: 1; }
    @media (max-width: 560px) { #hud::before { height: 160px; } }
    body[data-hudv="aqua"] #hud .topbar .icons .ib:not([data-panel="settings"]) > i { width: 36px !important; height: 36px !important; margin: 2px 0 3px !important; background: url(${V.bubble}) center / 36px 36px no-repeat !important; }
    body[data-hudv="aqua"] #hud .topbar .icons .ib { text-shadow: 1px 0 0 #0a3a6a, -1px 0 0 #0a3a6a, 0 1px 0 #0a3a6a, 0 -1px 0 #0a3a6a, 1px 1px 0 #0a3a6a, -1px 1px 0 #0a3a6a, 1px -1px 0 #0a3a6a, -1px -1px 0 #0a3a6a !important; }
    body[data-hudv="bare"] #hud .topbar .icons .ib:not([data-panel="settings"]) > i { width: 36px !important; height: 30px !important; margin: 4px 0 2px !important; background: none !important; }
    body[data-hudv="bare"] #hud .topbar .icons .ib > i::after { filter: drop-shadow(1px 0 0 #120c18) drop-shadow(-1px 0 0 #120c18) drop-shadow(0 1px 0 #120c18) drop-shadow(0 -1px 0 #120c18) drop-shadow(2px 2px 0 rgba(0,0,0,.4)); }
    body[data-hudv="bare"] #hud .topbar .icons .ib:hover > i::after { filter: drop-shadow(1px 0 0 #ffe08a) drop-shadow(-1px 0 0 #ffe08a) drop-shadow(0 1px 0 #ffe08a) drop-shadow(0 -1px 0 #ffe08a); }
    body[data-hudv]:not([data-hudv="gem"]) #hud .topbar .icons .ib:hover > i { filter: brightness(1.18); }
    /* 위치 상자도 같은 판으로 */
    #hud .topbar .locbox { border-radius: 0 !important; }
    @media (max-width: 760px), (max-height: 480px) {
      #hud .topbar .icons .ib { width: 48px !important; font-size: 10px !important; }
      #hud .topbar .icons > .goldbox { height: 30px !important; padding: 0 10px 0 32px !important; font-size: 13px !important; margin-top: 8px !important; }
      /* 나무 팻말: 모바일에서는 상단바 축소(.78)를 되돌리고 손가락 크기 팻말(42px)로 */
      body[data-hudv="wood"] #hud .topbar .icons { zoom: 1.2821; }
      body[data-hudv="wood"] #hud .topbar .icons .ib { width: 50px !important; font-size: 12px !important; }
      body[data-hudv="wood"] #hud .topbar .icons .ib > i { width: 42px !important; height: 42px !important; margin: 0 0 3px !important; background-size: 42px 42px !important; }
      body[data-hudv="wood"] #hud .topbar .icons .ib > i::after { width: 26px !important; height: 26px !important; background-size: 26px 26px !important; }
      body[data-hudv="wood"] #hud .topbar .icons .ib[data-panel="settings"], body[data-hudv="wood"] #hud .topbar .icons .ib.ib-fs { width: 50px !important; }
      body[data-hudv="wood"] #hud .topbar .icons > .goldbox { width: 126px !important; height: 42px !important; margin: 0 !important; padding: 0 12px 0 38px !important; font-size: 16px !important;
        background: url(${V.plankS}) center / 126px 42px no-repeat !important; }
      body[data-hudv="wood"] #hud .topbar .icons > .goldbox::before { left: 6px !important; width: 30px !important; height: 30px !important; margin-top: -15px !important; background-size: 30px 30px !important; }
    }
    /* 세로 휴대폰: 재화 팻말은 첫 줄 가운데, 버튼 7개는 그 아래 한 줄 */
    @media (max-width: 560px) {
      body[data-hudv="wood"] #hud .topbar .icons { flex-wrap: wrap !important; justify-content: center !important; row-gap: 6px; max-width: 100%; }
      body[data-hudv="wood"] #hud .topbar .icons > .goldbox { order: -1 !important; flex: 0 0 126px; margin: 0 calc((100% - 126px) / 2) 6px !important; }
      body[data-hudv="wood"] #hud .topbar .icons .ib, body[data-hudv="wood"] #hud .topbar .icons .ib[data-panel="settings"], body[data-hudv="wood"] #hud .topbar .icons .ib.ib-fs { width: 47px !important; }
    }
    /* 전체화면: 나무 팻말 버튼으로 버튼 줄 오른쪽 끝에 */
    #hud .topbar .icons > .ib.ib-fs { order: 9; }
    #hud .topbar .icons .ib.ib-fs > i { --glyph: url(${V.fsOn}); display: grid; place-items: center; }
    body.is-fs #hud .topbar .icons .ib.ib-fs > i { --glyph: url(${V.fsOff}); }
    body:not([data-hudv="gem"]) #fs-btn { display: none !important; }
    body:not([data-hudv="gem"]).fs-pad #hud .topbar .locbox { margin-left: 0 !important; }`;
    document.head.appendChild(st);
    // 상단 버튼 디자인 시안: gem(보석 마름모) · medal(둥근 메달) · wood(나무 팻말) · aqua(아쿠아 물방울) · bare(아이콘만)
    try { document.body.dataset.hudv = localStorage.getItem('belesta_hudv') || 'wood'; } catch (e) { document.body.dataset.hudv = 'wood'; }
    window.setHudStyle = v => { document.body.dataset.hudv = v; try { localStorage.setItem('belesta_hudv', v); } catch (e) {} };
    // 재화 팻말 세로 위치를 버튼 팻말과 정확히 맞춘다 (모바일 HUD 확대·축소 고려)
    // 재화 팻말: 버튼 팻말과 같은 높이 줄 · 화면 가로 가운데. 버튼이나 위치 상자와 겹치면 그 사이 빈칸 가운데로, 그래도 안 되면 버튼 줄 안으로
    function alignGold() {
      const g = document.querySelector('#hud .topbar .icons > .goldbox'), t = document.querySelector('#hud .topbar .icons .ib[data-panel="map"] > i');
      const icons = [...document.querySelectorAll('#hud .topbar .icons .ib')], loc = document.querySelector('#hud .topbar .locbox');
      if (!g || !t) return;
      ['top', 'left', 'transform', 'position'].forEach(k => g.style.removeProperty(k));
      if (document.body.dataset.hudv !== 'wood' || getComputedStyle(g).position !== 'fixed') return;
      const gr = g.getBoundingClientRect(), tr = t.getBoundingClientRect(), cssH = parseFloat(getComputedStyle(g).height) || 32; if (!gr.height || !tr.height) return;
      const z = gr.height / cssH, W = gr.width, vw = window.innerWidth;
      const iL = Math.min(...icons.map(b => b.getBoundingClientRect()).filter(r => r.width > 0).map(r => r.left)), lR = loc ? loc.getBoundingClientRect().right : 0, gap = 10;
      let x = vw / 2 - W / 2;
      if (x + W > iL - gap || x < lR + gap) {
        if (iL - lR - 2 * gap >= W) x = Math.max(lR + gap, Math.min(iL - gap - W, (lR + iL) / 2 - W / 2));
        else { g.style.setProperty('position', 'relative', 'important'); g.style.setProperty('left', 'auto', 'important'); g.style.setProperty('top', 'auto', 'important'); g.style.setProperty('transform', 'none', 'important'); return; }
      }
      const cur = parseFloat(getComputedStyle(g).top) || 0;
      g.style.setProperty('transform', 'none', 'important');
      g.style.setProperty('left', (x / z).toFixed(1) + 'px', 'important');
      g.style.setProperty('top', (cur + (tr.top - gr.top) / z).toFixed(1) + 'px', 'important');
    }
    // 전체화면 팻말 버튼 (원래 왼쪽 위 단추의 동작을 그대로 씀)
    (function fsTile() {
      const row = document.querySelector('#hud .topbar .icons'), orig = document.getElementById('fs-btn'); if (!row || row.querySelector('.ib-fs')) return;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ib ib-fs'; b.innerHTML = '<i></i><span class="ib-l">전체</span>';
      const sync = () => { const on = !!(document.fullscreenElement || document.webkitFullscreenElement); document.body.classList.toggle('is-fs', on); b.querySelector('.ib-l').textContent = on ? '창모드' : '전체'; b.title = on ? '전체화면 끝내기' : '전체화면'; };
      b.addEventListener('click', e => { e.stopPropagation(); try { typeof sfx === 'function' && sfx('tap'); } catch (er) {} if (orig) orig.click(); else { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen && d.documentElement.requestFullscreen().catch(() => {}); } });
      document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);
      row.appendChild(b); sync(); setTimeout(alignGold, 50);
    })();
    window.addEventListener('resize', () => setTimeout(alignGold, 60)); setInterval(alignGold, 1500); setTimeout(alignGold, 300);
    // 버튼마다 도트 아이콘
    const map = { map: 'map', quest: 'quest', diary: 'diary', bag: 'bag', settings: 'settings' };
    document.querySelectorAll('#hud .topbar .icons .ib').forEach(b => { const id = b.classList.contains('ib-phone') ? 'phone' : map[b.dataset.panel]; const i = b.querySelector(':scope > i'); if (id && i) { delete GLYPH_URL[id]; i.style.setProperty('--glyph', `url(${glyphURL(id)})`); i.style.display = 'grid'; i.style.placeItems = 'center'; } });
  })();

  // ---- 글씨 대비 지킴이: 대사창 · 패널 · 컷씬 · 계산기에서 배경과 너무 비슷한 글씨를 자동으로 밝게/어둡게 ----
  (function contrastGuard() {
    const parse = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return null; const v = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; };
    const lum = c => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
    const ratio = (a, b) => { const A = lum(a), B = lum(b); return (Math.max(A, B) + .05) / (Math.min(A, B) + .05); };
    function bgOf(el) { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; /* 그라데이션 · 그림 바탕은 판단 불가 → 건드리지 않음 */ const c = parse(cs.backgroundColor); if (c && c.a >= .6) return c; } return null; }
    const DARK = { r: 42, g: 30, b: 48 }, LIGHT = { r: 244, g: 240, b: 255 };
    function scan(root) {
      if (!root || root.offsetParent === null && getComputedStyle(root).position !== 'fixed') return;
      const els = root.querySelectorAll('*');
      for (const el of els) {
        if (el.dataset.cgFixed === '1') continue;
        let hasText = false; for (const n of el.childNodes) if (n.nodeType === 3 && n.textContent.trim()) { hasText = true; break; }
        if (!hasText) continue;
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < .3) continue;
        if (cs.backgroundClip === 'text' || cs.webkitBackgroundClip === 'text') continue;
        const fg = parse(cs.color), bg = bgOf(el); if (!fg || !bg || fg.a < .4) continue;
        if (ratio(fg, bg) >= 2.6) continue;
        const pick = ratio(DARK, bg) >= ratio(LIGHT, bg) ? '#2a1e30' : '#f4f0ff';
        el.style.setProperty('color', pick, 'important'); el.dataset.cgFixed = '1';
      }
    }
    const roots = () => ['#dlg', '#panel', '#elsewhere', '#cut', '#dlg-calc'].map(q => document.querySelector(q)).filter(Boolean);
    let t = 0; const run = () => { clearTimeout(t); t = setTimeout(() => { try { roots().forEach(scan); } catch (e) {} }, 120); };
    const mo = new MutationObserver(muts => { for (const m of muts) { if (m.type === 'attributes' && m.attributeName === 'class') document.querySelectorAll('[data-cg-fixed="1"]').forEach(e => { e.style.removeProperty('color'); delete e.dataset.cgFixed; }); } run(); });
    const start = () => roots().forEach(r => mo.observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }));
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
    window.contrastScan = () => roots().forEach(scan);
  })();
})();
