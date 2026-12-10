/* =========================================================================
 * 👗 의상 도트 덧그리기 (그림 도트 주인공 전용)
 *  · 그림 도트(heroart.js)는 한 장짜리 일러스트라서 옷 색만 바뀌고 모양은 그대로였다.
 *  · 여기서 의상마다 모자 · 얼굴 장식 · 갑옷/로브/드레스 · 소품을 칸 단위로 덧그린다.
 *  · chibi.js 의 buildHeroArt 가 주인공(npc 아님)을 만들 때 costumeDress() 를 부른다.
 *  · 위로 솟는 모자를 위해 위쪽 10칸, 좌우 2칸씩 여백을 붙인다 (발 위치는 그대로).
 * ========================================================================= */
'use strict';
const CD_OUT = '#22161a';
const CD_PAD_T = 10, CD_PAD_X = 2;

function cdAnchors(g, cat) {
  const h = g.length, w = g[0].length;
  const rowHas = (y, s) => { for (let x = 0; x < w; x++) if (s.includes(cat[y][x])) return true; return false; };
  const ext = y => { let a = -1, b = -1; for (let x = 0; x < w; x++) if (g[y][x]) { if (a < 0) a = x; b = x; } return [a, b]; };
  let y0 = 0; for (let y = 0; y < h; y++) if (rowHas(y, 'H')) { y0 = y; break; }
  let bodyTop = Math.min(h - 8, y0 + 18); for (let y = y0 + 14; y < h; y++) if (rowHas(y, 'CN')) { bodyTop = y; break; }
  let belt = -1; for (let y = h - 1; y >= bodyTop; y--) if (rowHas(y, 'A')) { belt = y; break; }
  if (belt < 0) { for (let y = h - 1; y >= bodyTop; y--) { let n = 0; for (let x = 0; x < w; x++) if ('CN'.includes(cat[y][x])) n++; if (n >= 4) { belt = y; break; } } }
  if (belt < bodyTop + 3) belt = Math.min(h - 6, bodyTop + 6);
  const hr = Math.min(bodyTop - 1, y0 + 8), [hx0, hx1] = ext(hr);
  const cx = (hx0 + hx1 + 1) / 2;
  const eyes = []; for (let y = y0; y < bodyTop; y++) for (let x = 0; x < w; x++) if (cat[y][x] === 'E') eyes.push([x, y]);
  const ye = eyes.length ? Math.round(eyes.reduce((s, e) => s + e[1], 0) / eyes.length) : Math.round(y0 + (bodyTop - y0) * .62);
  const eL = eyes.filter(e => e[0] < cx), eR = eyes.filter(e => e[0] >= cx);
  const mid = a => a.length ? Math.round(a.reduce((s, e) => s + e[0], 0) / a.length) : null;
  return { w, h, y0, bodyTop, belt, hx0, hx1, cx, ye, exL: mid(eL), exR: mid(eR), ext };
}

function costumeDress(g0, P, look, V) {
  const id = look._costume; if (!id || id === 'travel') return g0;
  const needsEarStrip = ['hood', 'helmet'].includes(look.hat) || id === 'ghost_sheet';
  if (needsEarStrip && typeof heroStripEars === 'function') heroStripEars(g0, P);
  // 여백 붙이기
  const h0 = g0.length, w0 = g0[0].length, W = w0 + CD_PAD_X * 2, H = h0 + CD_PAD_T;
  const g = [], cat = [];
  for (let y = 0; y < H; y++) { g.push(new Array(W).fill(null)); cat.push(new Array(W).fill('.')); }
  for (let y = 0; y < h0; y++) for (let x = 0; x < w0; x++) { g[y + CD_PAD_T][x + CD_PAD_X] = g0[y][x]; cat[y + CD_PAD_T][x + CD_PAD_X] = g0[y][x] ? P.cat[y][x] : '.'; }
  const A = cdAnchors(g, cat);
  const side = V === 'S', back = V === 'B', front = V === 'F';
  const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < W && y < H) ? g[y][x] : null;
  // 모양 하나를 채우고 둘레에 외곽선
  const shape = (pts, fill, outline = true) => {
    const k = new Set(pts.map(([x, y]) => Math.round(x) + ',' + Math.round(y)));
    pts.forEach(([x, y]) => {
      x = Math.round(x); y = Math.round(y);
      const edge = outline && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !k.has((x + dx) + ',' + (y + dy)));
      set(x, y, edge ? CD_OUT : (typeof fill === 'function' ? fill(x, y) : fill));
    });
  };
  const rect = (x0, y0, x1, y1) => { const p = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) p.push([x, y]); return p; };
  const ell = (cx, cy, rx, ry) => { const p = []; for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1) p.push([x, y]); } return p; };
  const recolorCat = (cats, col, y0 = 0, y1 = H - 1) => { for (let y = y0; y <= y1; y++) for (let x = 0; x < W; x++) if (cats.includes(cat[y][x]) && g[y][x]) { const L = lum(g[y][x]); g[y][x] = L < 70 ? CD_OUT : shade(col, L > 170 ? .25 : L > 120 ? 0 : -.3); } };
  const lum = c => { const r = parseInt(c.slice(1, 3), 16), gg = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16); return (r + gg + b) / 3; };
  const { y0, bodyTop, belt, hx0, hx1, cx, ye } = A;
  const headW = hx1 - hx0 + 1;
  const hc = look.hatColor || look.cloth || '#6a4a3a', ac = look.accent || '#e1b13d', cl = look.cloth || '#4f7fd6';

  // ---------------- 몸: 갑옷 · 로브 · 드레스 ----------------
  const legTop = belt + 1, foot = H - 1;
  const legRows = []; for (let y = legTop; y <= foot; y++) { const [a, b] = A.ext(y); legRows.push([y, a, b]); }
  if (look.type === 'armor') {
    // 다리: 정강이 보호대
    legRows.forEach(([y, a, b]) => { if (a < 0) return; for (let x = a + 1; x < b; x++) if (g[y][x]) set(x, y, y === foot - 1 ? shade(cl, -.4) : x === a + 1 ? shade(cl, .3) : x >= b - 1 ? shade(cl, -.28) : (y - legTop) % 4 === 1 ? shade(cl, .12) : cl); });
    // 어깨 보호대
    const [ta, tb] = A.ext(bodyTop + 1);
    if (ta >= 0) { shape(ell(ta + .5, bodyTop + 1.5, 2.2, 2), shade(cl, .2)); shape(ell(tb + .5, bodyTop + 1.5, 2.2, 2), shade(cl, .2)); set(ta, bodyTop + 1, shade(cl, .6)); set(tb, bodyTop + 1, shade(cl, .6)); }
    // 가슴판 하이라이트 · 리벳
    if (!back) for (let y = bodyTop + 2; y < belt; y++) set(A.cx + (side ? 1 : -2), y, shade(cl, .55));
    if (id === 'cardboard') { for (let x = 0; x < W; x++) if (cat[bodyTop + 3] && cat[bodyTop + 3][x] && 'CN'.includes(cat[bodyTop + 3][x])) set(x, bodyTop + 3, '#e8d7a8'); if (front) { set(cx - 1, bodyTop + 4, '#c03030'); set(cx, bodyTop + 4, '#c03030'); } }
    else for (let y = bodyTop + 3; y < belt; y += 2) if (!back) set(A.cx + (side ? 3 : 2), y, ac);
  }
  if (look.type === 'robe' || look.type === 'dress') {
    // 허리에서 발목까지 살짝 퍼지는 치마폭. 왼쪽 밝게 · 오른쪽 어둡게 + 세로 주름 + 밑단 장식 (신발은 보이게)
    const low = look.type === 'dress' ? (look.cloth2 || cl) : cl;
    const yEnd = foot - 2;
    const [ba, bb] = A.ext(belt);
    if (ba >= 0) {
      const pts = [], span = {};
      for (let y = belt; y <= yEnd; y++) {
        const t = (y - belt) / Math.max(1, yEnd - belt), fl = look.type === 'dress' ? .3 + t * 1.6 : t * .9;
        const x0 = Math.round(ba + 1 - fl + (side ? 1 : 0)), x1 = Math.round(bb - 1 + fl); span[y] = [x0, x1];
        for (let x = x0; x <= x1; x++) pts.push([x, y]);
      }
      shape(pts, (x, y) => {
        const [x0, x1] = span[y], r = (x - x0) / Math.max(1, x1 - x0);
        if (y === yEnd - 1) return shade(ac, r > .6 ? -.25 : 0);           // 밑단 장식
        if (y === belt) return shade(low, -.35);                              // 허리 주름
        let c = r < .28 ? shade(low, .16) : r > .68 ? shade(low, -.24) : low;  // 빛 방향
        if (y > belt + 1 && (x - x0) % 3 === 2 && r > .1 && r < .9) c = shade(c, -.14); // 세로 주름
        if (id === 'wizard' && (x * 5 + y * 3) % 13 === 0) c = '#ffe680';     // 별무늬
        return c;
      });
      if (look.type === 'robe' && front) for (let y = bodyTop + 1; y < yEnd - 1; y++) set(cx - .5, y, shade(ac, -.1)); // 앞섶
    }
  }
  // 망토 (왕족 · 비둘기 왕 · 기사): 등 뒤로
  if (id === 'royal' || id === 'pigeon_king' || id === 'knight') {
    const capeC = id === 'knight' ? '#2f5aa8' : id === 'pigeon_king' ? '#6a6f88' : '#9a1a22';
    const [ta, tb] = A.ext(bodyTop);
    if (back) { const p = []; for (let y = bodyTop; y <= foot - 1; y++) { const t = (y - bodyTop) / (foot - bodyTop); for (let x = Math.round(ta - t * 2); x <= Math.round(tb + t * 2); x++) p.push([x, y]); } shape(p, (x, y) => (x + y) % 5 === 0 ? shade(capeC, -.2) : capeC); }
    else if (side) { const p = []; for (let y = bodyTop; y <= foot - 1; y++) { const t = (y - bodyTop) / (foot - bodyTop); for (let x = Math.round(tb - 1); x <= Math.round(tb + 1 + t * 3); x++) if (!get(x, y) || x > tb) p.push([x, y]); } shape(p, capeC); }
    else { set(ta - 1, bodyTop + 1, CD_OUT); set(tb + 1, bodyTop + 1, CD_OUT); for (let y = bodyTop + 2; y < belt + 3; y++) { set(ta - 1, y, capeC); set(tb + 1, y, capeC); } }
  }
  // 깃 (털 칼라 · 리본)
  if (look.collar) { const [ta, tb] = A.ext(bodyTop); if (ta >= 0) shape(rect(ta, bodyTop - 1, tb, bodyTop), (x, y) => (x + y) % 2 ? look.collar : shade(look.collar, -.12)); }
  // 해적 코트 자락 · 금단추
  if (id === 'pirate') {
    const [ba, bb] = A.ext(belt); const p = []; for (let y = belt; y <= belt + 3; y++) { p.push([ba - (y - belt > 1 ? 1 : 0), y], [ba + 1, y], [bb - 1, y], [bb + (y - belt > 1 ? 1 : 0), y]); if (back) for (let x = ba; x <= bb; x++) p.push([x, y]); } shape(p, cl);
    if (front) for (let y = bodyTop + 2; y < belt; y += 2) { set(cx - 3, y, '#f0c040'); set(cx + 2, y, '#f0c040'); }
  }
  // 사냥꾼 화살통 (등)
  if (id === 'hunter' && !front) {
    const qx = back ? cx + 2 : A.ext(bodyTop + 2)[1] - 1, p = [];
    for (let i = 0; i < 9; i++) { p.push([qx + i * .35, bodyTop - 2 + i], [qx + 1 + i * .35, bodyTop - 2 + i], [qx + 2 + i * .35, bodyTop - 2 + i]); }
    shape(p, '#8a5a32');
    ['#f4f1ea', '#c03030', '#f4f1ea'].forEach((c, i) => { set(qx + i, bodyTop - 3, c); set(qx + i, bodyTop - 4, c); });
  }
  // 발명가 공구 벨트
  if (id === 'engineer' && !back) { const [ba, bb] = A.ext(belt); for (let x = ba + 1; x < bb; x++) set(x, belt, '#5a3a22'); set(cx + 2, belt + 1, '#b8bcc8'); set(cx + 2, belt + 2, '#b8bcc8'); set(cx + 3, belt + 2, '#b8bcc8'); }
  // 가슴 무늬
  if (front && id === 'xbar_tee') { const x = Math.round(cx) - 2, y = bodyTop + 2; [[0, 0], [1, 0], [2, 0], [0, 2], [2, 2], [1, 3], [0, 4], [2, 4]].forEach(([dx, dy]) => set(x + dx, y + dy, ac)); }
  if (front && id === 'normal_pj') { const x = Math.round(cx) - 3, y = bodyTop + 4; [[0, 3], [1, 2], [2, 1], [3, 0], [4, 1], [5, 2], [6, 3]].forEach(([dx, dy]) => set(x + dx, y + dy, '#3a5aa8')); }
  if (front && id === 'priest') { const x = Math.round(cx) - 1, y = bodyTop + 2; [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]].forEach(([dx, dy]) => set(x + dx, y + dy, ac)); }
  if (front && id === 'outlier') { set(cx - 1, bodyTop + 1, '#e1b13d'); set(cx, bodyTop + 1, '#e1b13d'); set(cx - .5, bodyTop + 2, '#e1b13d'); }
  if (id === 'banana') { // 다리까지 노랗게
    legRows.forEach(([y, a, b]) => { if (a < 0) return; for (let x = a + 1; x < b; x++) if (g[y][x]) set(x, y, y >= foot - 1 ? '#8a6a2a' : cl); });
    if (!back) for (let y = bodyTop + 1; y < foot - 2; y += 3) set(cx + (side ? 2 : 3), y, '#c9a92a');
  }
  if (id === 'watermelon') { if (!back) for (let y = bodyTop + 2; y < belt; y += 2) { set(cx - 3 + (y % 4), y, CD_OUT); set(cx + 1 + (y % 4), y, CD_OUT); } }
  if (id === 'unicorn') { const [ba, bb] = A.ext(bodyTop + 1); if (back || side) for (let y = A.y0 + 4; y < bodyTop + 2; y++) set((back ? cx : bb) + Math.sin(y / 2) * 1.2, y, ['#ff9ad5', '#9ad8ff', '#fff08a', '#b8a0ff'][y % 4]); }

  // ---------------- 얼굴 ----------------
  if (look.mask && !back) { for (let y = ye + 2; y < bodyTop; y++) for (let x = 0; x < W; x++) if (cat[y][x] === 'S' && g[y][x]) set(x, y, lum(g[y][x]) < 90 ? CD_OUT : look.mask); }
  if (id === 'pirate' && !back) { // 안대
    const ex = side ? A.exL ?? A.exR : (A.exR ?? cx + 3);
    if (ex != null) { shape(rect(ex - 1, ye - 1, ex + 1, ye + 1), '#111'); for (let x = A.hx0; x <= A.hx1; x++) if (Math.abs(x - ex) > 1 && get(x, ye - 3)) set(x, ye - 3 + (x < ex ? 1 : 0) * 0, '#111'); }
  }
  if (look.glasses && !back) {
    const shades = look.eye === '#111111' || id === 'outlier';
    const lens = ex => { const p = side ? rect(ex - 1, ye - 1, ex + 2, ye + 1) : rect(ex - 2, ye - 1, ex + 1, ye + 1); p.forEach(([x, y]) => { const edge = x === p[0][0] || y === ye - 1 || y === ye + 1 || x === p[p.length - 1][0]; set(x, y, edge ? (shades ? '#111' : '#3a2a20') : shades ? ((x + y) % 3 ? '#1a1a24' : '#6a6a80') : g[y][x] || '#dfeaf2'); }); };
    if (front) { const l = A.exL ?? cx - 4, r = A.exR ?? cx + 4; lens(l); lens(r); for (let x = l + 2; x <= r - 3; x++) set(x, ye - 1, shades ? '#111' : '#3a2a20'); }
    else lens(A.exL ?? A.exR ?? Math.round(A.hx0 + 4));
  }
  if (look.goggles) {
    const by = y0 + 5;
    for (let x = A.hx0 + 1; x <= A.hx1 - 1; x++) if (get(x, by)) set(x, by, '#3a2a1a');
    if (!back) (front ? [cx - 4, cx + 3] : [Math.round(A.hx0 + 4)]).forEach(x => { shape(ell(x + .5, by + .5, 2.2, 2), '#7ad8e8'); set(x, by, '#e8fbff'); });
  }

  // ---------------- 머리 ----------------
  const hat = look.hat, hid = look.hatId || id;
  const top = y0, L = hx0, R = hx1;
  if (hat === 'hood') { // 머리 전체를 감싸는 후드 (얼굴만 열림)
    const p = []; for (let y = top - 1; y < bodyTop; y++) for (let x = 0; x < W; x++) { const c = cat[y][x]; if ((c === 'H' || c === 'F' || c === '-' && g[y][x]) && y < ye - 1 || (c === 'H' || c === 'F')) p.push([x, y]); }
    ell(cx, top + 5, headW / 2 + .5, 6.5).forEach(q => p.push(q));
    if (back) for (let y = top; y < bodyTop; y++) for (let x = 0; x < W; x++) if (g[y][x]) p.push([x, y]);
    shape(p, (x, y) => { const r = (x - L) / Math.max(1, R - L); return r > .72 ? shade(hc, -.22) : (r < .35 && y < top + 4) ? shade(hc, .22) : y > ye ? shade(hc, -.1) : hc; });
    if (hid === 'chicken') { [[0, 0], [1, -1], [2, 0], [3, -1], [4, 0]].forEach(([dx, dy]) => { set(cx - 2 + dx, top - 2 + dy, '#e03a3a'); set(cx - 2 + dx, top - 1, '#e03a3a'); }); if (!back) { const bx = side ? A.hx0 + 1 : cx - 1; shape(rect(bx, ye + 2, bx + 2, ye + 3), '#f0a030'); } }
    if (hid === 'banana') { set(cx, top - 2, '#6a4a1a'); set(cx, top - 3, '#6a4a1a'); set(cx + 1, top - 4, '#6a4a1a'); }
  }
  if (id === 'ghost_sheet') { // 온몸을 덮는 이불
    const p = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x]) p.push([x, y]);
    ell(cx, top + 6, headW / 2 + .5, 7).forEach(q => p.push(q));
    const wavy = p.filter(([x, y]) => !(y >= foot - 1 && (x % 3 === 0)));
    shape(wavy, (x, y) => (y > belt && (x % 4 === 1)) ? '#d8d8e8' : '#f4f4f8');
    if (!back) (front ? [A.exL ?? cx - 4, A.exR ?? cx + 3] : [A.exL ?? A.hx0 + 4]).forEach(x => { set(x, ye, '#111'); set(x, ye + 1, '#111'); });
  }
  if (hat === 'helmet') {
    const p = ell(cx, top + 5, headW / 2 + .4, 6.2).filter(([, y]) => y <= ye - 2);
    shape(p, (x, y) => { const r = (x - L) / Math.max(1, R - L), b = r > .72 ? shade(hc, -.22) : hc; return hid === 'watermelon' ? ((x % 3 === 0) ? '#1f5a22' : b) : (x === Math.round(cx - headW / 4) && y < ye - 3 ? shade(hc, .5) : b); });
    if (hid === 'watermelon') for (let x = L; x <= R; x++) if (get(x, ye - 2)) set(x, ye - 2, '#e03a4a');
    if (hid === 'pot') { // 손잡이
      shape(rect(L - 2, top + 4, L, top + 5), '#2a2a30'); shape(rect(R, top + 4, R + 2, top + 5), '#2a2a30');
      set(cx, top - 1, '#2a2a30'); set(cx - 1, top - 1, '#2a2a30');
    }
  }
  if (hat === 'wizard') {
    const brimY = top + 3, p = [];
    for (let x = L - 2; x <= R + 2; x++) { p.push([x, brimY], [x, brimY + 1]); }
    const coneH = 13, baseW = headW * .62;
    for (let i = 0; i < coneH; i++) { const y = brimY - 1 - i, half = baseW / 2 * (1 - i / coneH), bend = i > coneH * .6 ? (i - coneH * .6) * .7 : 0; for (let x = Math.round(cx - half + bend); x <= Math.round(cx + half + bend); x++) p.push([x, y]); }
    shape(p, (x, y) => y === brimY - 1 || y === brimY - 2 ? (look.hatBand || ac) : y >= brimY ? shade(hc, -.15) : ((x * 3 + y * 5) % 11 === 0 ? '#ffe680' : hc));
  }
  if (hat === 'hunter') {
    const p = ell(cx, top + 3, headW / 2 - .5, 4).filter(([, y]) => y <= top + 4);
    for (let x = L - 1; x <= R + 1; x++) p.push([x, top + 4]);
    shape(p, (x, y) => y === top + 3 ? shade(hc, -.3) : hc);
    const fx = cx + (side ? -4 : 4); for (let i = 0; i < 6; i++) { set(fx + i * .6, top - i, '#c03030'); set(fx + 1 + i * .6, top - i, i > 3 ? '#f4f1ea' : '#e04a4a'); }
  }
  if (hat === 'crown') {
    const cw = Math.max(8, Math.round(headW * .5)), x0 = Math.round(cx - cw / 2), p = rect(x0, top - 1, x0 + cw - 1, top + 1);
    for (let i = 0; i <= 2; i++) { const sx = x0 + Math.round(i * (cw - 1) / 2); p.push([sx, top - 2], [sx, top - 3]); if (i === 1) p.push([sx, top - 4]); }
    shape(p, (x, y) => y === top ? '#ffe680' : '#f0c040');
    if (!back) set(cx - .5, top, '#d02a3a');
  }
  if (hat === 'halo') { const p = ell(cx, top - 4, headW * .38, 1.6); p.forEach(([x, y]) => { const dx = (x + .5 - cx) / (headW * .38 - 1.2), dy = (y + .5 - (top - 4)) / .6; if (dx * dx + dy * dy > 1) set(x, y, '#ffe066'); }); }
  if (hat === 'band') {
    const by = top + 5; for (let x = L; x <= R; x++) if (get(x, by) && get(x, by - 1)) { set(x, by, look.hatBand || ac); set(x, by + 1, shade(look.hatBand || ac, -.3)); }
    if (!front) { const tx = back ? cx : R; for (let i = 1; i <= 5; i++) { set(tx + (back ? i * .5 : i), by + i * .5, look.hatBand || ac); set(tx + (back ? -i * .5 : i), by + 1 + i * .5, look.hatBand || ac); } }
    if (front) shape(rect(cx - 1, by, cx + 1, by + 1), '#d9d9e0');
  }
  if (hat === 'bandana') {
    const p = ell(cx, top + 4, headW / 2 + .2, 5).filter(([, y]) => y <= top + 5);
    shape(p, (x, y) => (x * 7 + y * 3) % 9 === 0 ? '#f4f1ea' : hc);
    const kx = side || back ? (back ? cx : R) : R - 1; shape([[kx, top + 5], [kx + 1, top + 6], [kx + 2, top + 7], [kx + 1, top + 7], [kx, top + 6]], hc);
  }
  if (hat === 'cap') { // 잠옷 고깔 (옆으로 늘어진)
    const p = ell(cx, top + 3, headW / 2 - .5, 3.5).filter(([, y]) => y <= top + 4);
    for (let i = 0; i < 9; i++) { const half = 3.2 * (1 - i / 9) + .4; for (let x = Math.round(cx + i * 1.1 - half); x <= Math.round(cx + i * 1.1 + half); x++) p.push([x, top - 1 - Math.min(i, 4) + Math.max(0, i - 5)]); }
    shape(p, (x, y) => (x + y) % 4 === 0 ? '#f4f1ea' : hc);
    shape(ell(cx + 10, top + 1.5, 1.8, 1.8), '#f4f1ea');
  }
  // ---- 이상한 모자들 ----
  if (hat === 'duck') { // 머리 위 고무오리
    const bx = Math.round(cx) - 4, by = top - 6;
    shape(ell(bx + 4.5, by + 4, 5, 3.2), (x, y) => y < by + 3 && x < bx + 4 ? '#fff4a0' : '#ffd23a');
    shape(ell(bx + 7.5, by + .5, 2.8, 2.6), '#ffd23a');
    shape(rect(bx + 10, by + 1, bx + 11, by + 1), '#f08a20');
    if (!back) set(bx + 8, by, '#111');
  }
  if (hat === 'propeller') { // 프로펠러 비니
    const p = ell(cx, top + 3, headW / 2 - .5, 4).filter(([, y]) => y <= top + 4);
    shape(p, (x, y) => ['#e8403a', '#ffd23a', '#3a8ae8', '#3fb06a'][Math.floor((x - L) / 3) % 4]);
    shape(rect(Math.round(cx) - .5, top - 3, Math.round(cx) - .5, top - 1), '#5a5a66', false);
    shape(rect(Math.round(cx) - 5, top - 4, Math.round(cx) + 4, top - 4), '#e8403a');
  }
  if (hat === 'fish') { // 머리에 얹힌 생선
    const y0 = top + 1, x0 = L - 1, x1 = R + 1;
    const p = []; for (let x = x0; x <= x1; x++) { const k = (x - x0) / (x1 - x0), h = Math.round(Math.sin(k * Math.PI) * 2.4); for (let y = y0 - h; y <= y0 + h; y++) p.push([x, y]); }
    [[x1 + 1, y0 - 2], [x1 + 1, y0 + 2], [x1 + 2, y0 - 3], [x1 + 2, y0 + 3], [x1 + 1, y0 - 1], [x1 + 1, y0 + 1]].forEach(q => p.push(q));
    shape(p, (x, y) => y > y0 ? '#9fb8c8' : (x + y) % 3 ? '#6a8aa8' : '#8fb0d0');
    if (!back) { set(x0 + 2, y0 - 1, '#fff'); set(x0 + 2, y0, '#111'); }
  }
  if (hat === 'toast') { // 식빵 한 장
    const x0 = Math.round(cx - headW * .32), x1 = Math.round(cx + headW * .32), y0 = top - 6;
    const p = []; for (let y = y0; y <= top + 2; y++) for (let x = x0; x <= x1; x++) { const dy = y - y0; if (dy < 3 && (x - x0 < 3 - dy || x1 - x < 3 - dy)) continue; p.push([x, y]); }
    shape(p, (x, y) => (x === x0 + 1 || x === x1 - 1 || y === y0 + 1) ? '#c8803a' : '#f6dfa8');
    if (!back) { set(cx - 2, top - 2, '#2a1d2b'); set(cx + 1, top - 2, '#2a1d2b'); set(cx - 1, top, '#c03a3a'); set(cx, top, '#c03a3a'); }
  }
  if (hat === 'horns') { // 유니콘 뿔
    const p = []; for (let i = 0; i < 8; i++) { const half = 1.3 * (1 - i / 8); for (let x = Math.round(cx - .5 - half); x <= Math.round(cx - .5 + half); x++) p.push([x, top + 1 - i]); }
    shape(p, (x, y) => y % 2 ? shade(hc, -.15) : hc);
    if (!back) { set(cx - 4, top + 1, '#ff9ad5'); set(cx + 3, top + 1, '#9ad8ff'); }
  }
  return g;
}
