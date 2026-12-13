/* dungeonfx.js — 던전마다 특색 + 끝의 「처음으로」 포털
 *  · 던전마다 바닥 장식 · 떠다니는 입자 · 화면 색감이 다르다
 *      슬라임 하수도: 초록 웅덩이 · 물방울 · 기포 / 납골당: 뼛조각 · 촛불 · 차가운 먼지
 *      안개 골짜기 동굴: 빛나는 수정 · 먼지 / 대나무 바람굴: 풀 · 날리는 댓잎
 *      추정의 지하수로: 물웅덩이 · 물방울 / 검정의 폐성채: 돌무더기 · 잿빛 먼지
 *      범주의 화염 미궁: 용암 틈 · 불티 / 이상치 동굴: 빛버섯 / 분산의 미궁: 보랏빛 룬 (최하층은 붉게)
 *  · 던전 끝(입구에서 가장 먼 곳, 보물 상자 던전은 상자 옆)에 금빛 포털 → 들어가면 던전 입구 자리로
 */
(function () {
  'use strict';
  const FX = {
    dg_sewer: { tint: 'rgba(70,150,50,.10)', decor: 'slime', part: ['drip', 'bubble'], pc: '#9ae070' },
    dg_crypt: { tint: 'rgba(80,110,170,.12)', decor: 'bones', part: ['dust'], pc: '#cfe0ff' },
    dg_hollow: { tint: 'rgba(60,120,150,.10)', decor: 'crystal', part: ['dust'], pc: '#bff4ff' },
    dg_wind: { tint: 'rgba(80,160,110,.08)', decor: 'grass', part: ['leaf'], pc: '#8fe0a0' },
    dunW: { tint: 'rgba(40,100,170,.10)', decor: 'puddle', part: ['drip'], pc: '#a8d8ff' },
    dunS: { tint: 'rgba(120,110,100,.10)', decor: 'rubble', part: ['dust'], pc: '#d8d0c0' },
    dunE: { tint: 'rgba(200,80,20,.12)', decor: 'lava', part: ['ember'], pc: '#ffb040' },
    cave: { tint: 'rgba(60,90,130,.08)', decor: 'mushroom', part: ['dust'], pc: '#c8f0ff' },
    dun1: { tint: 'rgba(110,60,170,.10)', decor: 'rune', part: ['dust'], pc: '#d8b8ff' },
    dun2: { tint: 'rgba(170,30,50,.14)', decor: 'rune', part: ['ember'], pc: '#ff6a6a', rcol: '#ff5a6a' }
  };
  const EXCLUDE = new Set(['alchB', 'courtB']);
  const isDun = m => m && !EXCLUDE.has(m.id) && (m.dg || m.theme === 'cave' || m.theme === 'dungeon');
  const T = 16;
  const SOL = c => (typeof SOLID !== 'undefined' && SOLID.has(c)) || c === 'D';
  function hash(a, b, s) { let h = (a * 374761393 + b * 668265263 + s * 1442695041) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return (h ^ (h >>> 16)) >>> 0; }

  // ---- 바닥 장식 (지도마다 한 번 계산)
  const DEC = {};
  function decor(m) {
    if (DEC[m.id]) return DEC[m.id];
    const f = FX[m.id], out = []; if (!f) return (DEC[m.id] = out);
    const s = m.id.length * 31 + (m.seed || 7);
    for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
      const c = m.g[y][x]; if (SOL(c)) continue;
      if (hash(x, y, s) % 100 < 5) out.push([x, y, hash(y, x, s)]);
    }
    return (DEC[m.id] = out);
  }
  function drawDecor(ctx, m, t) {
    const f = FX[m.id]; if (!f) return;
    for (const [x, y, h] of decor(m)) {
      const X = x * T + 2 + (h % 8), Y = y * T + 4 + ((h >> 3) % 7);
      switch (f.decor) {
        case 'slime': ctx.fillStyle = 'rgba(110,200,70,.55)'; ctx.fillRect(X - 2, Y + 2, 8, 3); ctx.fillRect(X - 1, Y + 1, 6, 5); ctx.fillStyle = 'rgba(200,255,160,.7)'; ctx.fillRect(X, Y + 2, 2, 1); break;
        case 'puddle': ctx.fillStyle = 'rgba(90,150,220,.45)'; ctx.fillRect(X - 2, Y + 2, 8, 3); ctx.fillRect(X - 1, Y + 1, 6, 5); if ((Math.floor(t / 700) + h) % 6 === 0) { ctx.fillStyle = 'rgba(220,240,255,.6)'; ctx.fillRect(X + 1, Y + 3, 3, 1); } break;
        case 'bones': ctx.fillStyle = '#e8e0cc'; ctx.fillRect(X, Y + 3, 6, 1); ctx.fillRect(X - 1, Y + 2, 2, 3); ctx.fillRect(X + 5, Y + 2, 2, 3);
          if (h % 4 === 0) { const fl = (Math.sin(t / 90 + h) + 1) / 2; ctx.fillStyle = '#e8dcb0'; ctx.fillRect(X + 9, Y, 2, 4); ctx.fillStyle = fl > .5 ? '#ffd860' : '#ff9a30'; ctx.fillRect(X + 9, Y - 2, 2, 2); ctx.fillStyle = `rgba(255,210,120,${.12 + fl * .1})`; ctx.fillRect(X + 5, Y - 5, 10, 10); } break;
        case 'crystal': { const gl = .5 + .5 * Math.sin(t / 500 + h); ctx.fillStyle = `rgba(140,230,255,${.18 * gl})`; ctx.fillRect(X - 3, Y - 4, 12, 11); ctx.fillStyle = '#7ad8f0'; ctx.fillRect(X + 2, Y - 2, 2, 6); ctx.fillRect(X, Y + 1, 2, 3); ctx.fillRect(X + 4, Y + 1, 2, 3); ctx.fillStyle = '#e0faff'; ctx.fillRect(X + 2, Y - 2, 1, 2); break; }
        case 'grass': ctx.fillStyle = '#4a9a50'; ctx.fillRect(X, Y + 2, 1, 3); ctx.fillRect(X + 2, Y, 1, 5); ctx.fillRect(X + 4, Y + 1, 1, 4); ctx.fillStyle = '#7ad080'; ctx.fillRect(X + 2, Y, 1, 1); break;
        case 'rubble': ctx.fillStyle = '#6a6460'; ctx.fillRect(X, Y + 2, 4, 3); ctx.fillRect(X + 4, Y + 3, 3, 2); ctx.fillStyle = '#8a847c'; ctx.fillRect(X, Y + 2, 2, 1); break;
        case 'lava': { const gl = .6 + .4 * Math.sin(t / 300 + h); ctx.fillStyle = `rgba(255,${Math.round(110 + 60 * gl)},40,.85)`; ctx.fillRect(X, Y + 2, 5, 1); ctx.fillRect(X + 4, Y + 3, 4, 1); ctx.fillRect(X + 2, Y + 1, 1, 1); ctx.fillStyle = `rgba(255,120,30,${.12 * gl})`; ctx.fillRect(X - 3, Y - 2, 14, 9); break; }
        case 'mushroom': { const gl = .5 + .5 * Math.sin(t / 650 + h); ctx.fillStyle = `rgba(140,255,200,${.15 * gl})`; ctx.fillRect(X - 3, Y - 3, 11, 10); ctx.fillStyle = '#d8f0e0'; ctx.fillRect(X + 1, Y + 2, 1, 3); ctx.fillStyle = '#5ae0a8'; ctx.fillRect(X - 1, Y, 5, 2); ctx.fillRect(X, Y - 1, 3, 1); break; }
        case 'rune': { const gl = .35 + .65 * Math.max(0, Math.sin(t / 800 + h)); ctx.globalAlpha = gl * .8; ctx.fillStyle = f.rcol || '#b080ff'; ctx.fillRect(X, Y, 6, 1); ctx.fillRect(X, Y + 5, 6, 1); ctx.fillRect(X, Y, 1, 6); ctx.fillRect(X + 5, Y, 1, 6); ctx.fillRect(X + 2, Y + 2, 2, 2); ctx.globalAlpha = 1; break; }
      }
    }
  }
  // ---- 떠다니는 입자 (보이는 화면 안에서만)
  let parts = [], pMap = null;
  function drawParts(ctx, m, t, dt) {
    const f = FX[m.id]; if (!f) return;
    if (pMap !== m.id) { parts = []; pMap = m.id; }
    const vw = (typeof CW !== 'undefined' ? CW : 960) / cam.zoom, vh = (typeof CH !== 'undefined' ? CH : 540) / cam.zoom, x0 = cam.x, y0 = cam.y;
    const want = 26;
    while (parts.length < want) { const k = f.part[parts.length % f.part.length]; parts.push({ k, x: x0 + Math.random() * vw, y: y0 + Math.random() * vh, a: 0, life: 0, max: 3000 + Math.random() * 4000, v: Math.random() }); }
    for (const p of parts) {
      p.life += dt; p.a = Math.min(1, p.life / 600, (p.max - p.life) / 600);
      if (p.k === 'dust') { p.x += Math.sin(t / 1300 + p.v * 9) * dt * .004; p.y -= dt * .003; }
      else if (p.k === 'ember') { p.y -= dt * (.012 + p.v * .01); p.x += Math.sin(t / 300 + p.v * 9) * dt * .006; }
      else if (p.k === 'leaf') { p.x += dt * (.03 + p.v * .02); p.y += Math.sin(t / 250 + p.v * 9) * dt * .01; }
      else if (p.k === 'bubble') { p.y -= dt * .008; p.x += Math.sin(t / 200 + p.v * 9) * dt * .003; }
      else if (p.k === 'drip') { p.y += dt * (.05 + p.v * .03); }
      if (p.life > p.max || p.x < x0 - 20 || p.x > x0 + vw + 20 || p.y < y0 - 20 || p.y > y0 + vh + 20) { Object.assign(p, { x: x0 + Math.random() * vw, y: p.k === 'drip' ? y0 + Math.random() * vh * .6 : y0 + Math.random() * vh, life: 0, max: p.k === 'drip' ? 500 + Math.random() * 500 : 3000 + Math.random() * 4000 }); continue; }
      ctx.globalAlpha = Math.max(0, p.a) * (p.k === 'dust' ? .55 : .85);
      ctx.fillStyle = p.k === 'ember' ? (p.v > .5 ? '#ffd060' : f.pc) : p.k === 'drip' ? 'rgba(190,225,255,.9)' : f.pc;
      if (p.k === 'leaf') { ctx.fillRect(Math.round(p.x), Math.round(p.y), 3, 1); ctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) - 1, 1, 1); }
      else if (p.k === 'drip') ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 2);
      else if (p.k === 'bubble') { ctx.strokeStyle = f.pc; ctx.lineWidth = 1; ctx.strokeRect(Math.round(p.x) + .5, Math.round(p.y) + .5, 2, 2); }
      else ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
    ctx.globalAlpha = 1;
  }
  // ---- 화면 색감
  const tint = document.createElement('div'); tint.id = 'dgtint'; document.body.appendChild(tint);
  const st = document.createElement('style'); st.textContent = `#dgtint { position: fixed; inset: 0; z-index: 3; pointer-events: none; opacity: 0; transition: opacity .8s, background .8s; } #dgtint.on { opacity: 1; }`; document.head.appendChild(st);

  // ---- 끝의 포털
  const PORT = {}; // mapId → { x, y, start:[x,y,dir] }
  function bfsFar(m, sx, sy) {
    const seen = new Uint8Array(m.w * m.h), q = [[sx, sy, 0]]; seen[sy * m.w + sx] = 1; let far = null, fd = -1;
    for (let i = 0; i < q.length; i++) { const [x, y, d] = q[i];
      const free4 = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !SOL(m.g[y + b] && m.g[y + b][x + a])).length;
      if (d > fd && free4 >= 1 && !(m.g[y][x] === 'K')) { far = [x, y]; fd = d; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b; if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) continue; const k = ny * m.w + nx; if (seen[k] || SOL(m.g[ny][nx])) continue; seen[k] = 1; q.push([nx, ny, d + 1]); } }
    return fd > 6 ? far : null;
  }
  function setup(m) {
    if (PORT[m.id] || !isDun(m)) return;
    const start = m.dg ? [m.dg.start[0], m.dg.start[1], 2] : [PLAYER.x, PLAYER.y, PLAYER.dir];
    let pos = null;
    if (m.dg && m.dg.goal) { const [gx, gy] = m.dg.goal; if (!SOL(m.g[gy][gx + 1])) pos = [gx + 1, gy]; }
    if (!pos) pos = bfsFar(m, start[0], start[1]);
    if (!pos) return;
    m.g[pos[1]][pos[0]] = 'K'; // 단단한 물체(앞에서 E로 사용)
    PORT[m.id] = { x: pos[0], y: pos[1], start };
  }
  function drawPortal(ctx, p, t) {
    const cx = p.x * T + 8, cy = p.y * T + 8;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 14); g.addColorStop(0, 'rgba(255,226,140,.55)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 14, cy - 14, 28, 28);
    ctx.fillStyle = '#3a2208'; ctx.fillRect(cx - 6, cy + 5, 12, 2);
    for (let i = 0; i < 10; i++) { const a = t / 300 + i * .628, r = 3 + (i % 3) * 1.6; ctx.fillStyle = i % 2 ? '#ffe9a8' : '#f2b84a'; ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy - 1 + Math.sin(a) * r * .8), 1 + (i % 2), 1 + (i % 2)); }
    ctx.fillStyle = '#fff6d8'; ctx.fillRect(cx - 1, cy - 2, 2, 2);
    if (Math.floor(t / 400) % 2) { ctx.fillStyle = '#ffe9a8'; ctx.fillRect(cx - 1, cy - 12 + Math.round(Math.sin(t / 200) * 1), 2, 2); }
  }
  // ---- 그리기 연결
  let lastT = 0;
  if (typeof drawPuzzles === 'function') {
    const _dp = drawPuzzles;
    window.drawPuzzles = drawPuzzles = function (ctx, t) {
      const r = _dp.apply(this, arguments);
      try {
        const m = MAP; if (isDun(m)) { const dt = lastT ? Math.min(60, t - lastT) : 16; lastT = t; drawDecor(ctx, m, t); const p = PORT[m.id]; if (p) drawPortal(ctx, p, t); drawParts(ctx, m, t, dt); }
      } catch (e) {}
      return r;
    };
  }
  // ---- 사용: 포털 앞에서 E
  function portalInteract() {
    const m = MAP, p = m && PORT[m.id]; if (!p) return false;
    const [fx, fy] = frontTile(); if (fx !== p.x || fy !== p.y) return false;
    openTurn({ title: '처음으로 가는 포털', obj: 'crystal', desc: '던전 끝에서 금빛 소용돌이가 천천히 돈다. 손을 대면 던전 입구 자리로 돌아간다.\n<span class="ex">💡 처음부터 다시 둘러보거나, 입구 쪽 출구로 나갈 때 편하다.</span>',
      choices: [{ t: '처음으로 돌아간다', tag: '✨ 포털', run: () => { goStart(p); return null; } }, { t: '그만둔다', kind: 'ignore', run: () => null }] });
    return true;
  }
  function goStart(p) {
    const ov = document.getElementById('fade'); if (ov) ov.classList.add('on');
    try { AudioSys.sfx('secret'); } catch (e) {}
    setTimeout(() => {
      PLAYER.x = p.start[0]; PLAYER.y = p.start[1]; PLAYER.px = PLAYER.x * T; PLAYER.py = PLAYER.y * T; PLAYER.dir = p.start[2] != null ? p.start[2] : PLAYER.dir; PLAYER.moving = 0;
      try { snapCam(); } catch (e) {} if (ov) ov.classList.remove('on'); try { save(); } catch (e) {}
      try { toast('✨ 던전 입구로 돌아왔다'); } catch (e) {}
    }, 280);
  }
  if (typeof puzzleInteract === 'function') { const _pi = puzzleInteract; window.puzzleInteract = puzzleInteract = function () { try { if (portalInteract()) return true; } catch (e) { console.warn(e); } return _pi.apply(this, arguments); }; }
  // ---- 지도 바뀜 감지: 포털 자리 · 색감
  let cur = null;
  setInterval(() => {
    try {
      const m = typeof MAP !== 'undefined' ? MAP : null; const id = m ? m.id : null;
      if (id !== cur && !(typeof transitioning !== 'undefined' && transitioning)) { cur = id; if (m) setup(m); const f = m && isDun(m) && FX[m.id]; tint.style.background = f ? f.tint : 'transparent'; tint.classList.toggle('on', !!f); }
    } catch (e) {}
  }, 200);
})();
