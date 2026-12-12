/* =========================================================================
 * 벨레스타 연대기 — 생동감 (ambient.js)
 *  화면 곳곳에서 저절로 움직이는 것들. 게임 규칙에는 영향 없음, 보기만.
 *   · 마을/숲(낮): 새 떼 · 나비 · 구름 그림자 · 굴뚝 연기 · 분수 물방울 · 물결 반짝임 · 걸을 때 흙먼지
 *   · 밤: 가로등 불빛 일렁임 · 등불 주위 나방
 *   · 실내: 창으로 드는 빛줄기 (낮)
 *   · 동굴/던전: 떨어지는 물방울 · 박쥐
 * ========================================================================= */
'use strict';
const AMB = { last: 0, map: null, birds: [], flies: [], clouds: [], puffs: [], drips: [], bats: [], chim: [], lastP: null, tBird: 4000, tBat: 6000 };
const ambRnd = (a, b) => a + Math.random() * (b - a);

function ambReset() {
  AMB.map = MAP.id; AMB.birds = []; AMB.flies = []; AMB.clouds = []; AMB.puffs = []; AMB.drips = []; AMB.bats = []; AMB.lastP = null;
  // 굴뚝: 지붕 맨 윗줄에서 집마다 한 곳쯤 (자리 고정)
  AMB.chim = [];
  if (MAP.theme === 'town' && typeof ROOFCH !== 'undefined') {
    for (let y = 1; y < MAP.h; y++) for (let x = 1; x < MAP.w - 1; x++) {
      const c = MAP.g[y][x]; if (!ROOFCH.includes(c) || ROOFCH.includes(MAP.g[y - 1][x])) continue;
      if (ROOFCH.includes(MAP.g[y][x - 1]) && ROOFCH.includes(MAP.g[y][x + 1]) && ((x * 37 + y * 11) % 9) === 0) AMB.chim.push({ x: x * 16 + 8, y: y * 16 + 2, ph: Math.random() * 1000 });
    }
  }
}
function ambOutdoor() { return MAP.theme === 'town' || MAP.theme === 'forest'; }

function drawAmbient(ctx, t, vx0, vy0, vx1, vy1) {
  if (!MAP || !S) return;
  if (AMB.map !== MAP.id) ambReset();
  const dt = Math.min(60, AMB.last ? t - AMB.last : 16); AMB.last = t;
  const night = typeof nightAmount === 'function' ? nightAmount() : 0, day = night < .25;
  const X0 = vx0 * 16, Y0 = vy0 * 16, X1 = vx1 * 16, Y1 = vy1 * 16;
  const tile = (x, y) => (MAP.g[y] && MAP.g[y][x]) || '#';
  ctx.save();

  // ---------- 물결 반짝임 (물 타일) ----------
  for (let y = Math.max(0, vy0); y <= Math.min(MAP.h - 1, vy1); y++) for (let x = Math.max(0, vx0); x <= Math.min(MAP.w - 1, vx1); x++) {
    if (tile(x, y) !== '~') continue;
    const k = Math.sin(t / 380 + x * 1.7 + y * 2.3); if (k < .86) continue;
    const a = (k - .86) / .14; ctx.fillStyle = `rgba(255,255,255,${a * .85})`;
    const sx = x * 16 + ((x * 7 + y * 3) % 11) + 2, sy = y * 16 + ((x * 5 + y * 9) % 10) + 3;
    ctx.fillRect(sx, sy, 3, 1); if (a > .6) ctx.fillRect(sx + 1, sy - 1, 1, 3);
  }

  if (ambOutdoor()) {
    // ---------- 굴뚝 연기 ----------
    AMB.chim.forEach(c => {
      if (c.x < X0 - 40 || c.x > X1 + 40 || c.y < Y0 - 60 || c.y > Y1 + 40) return;
      for (let i = 0; i < 5; i++) {
        const k = ((t + c.ph) / 2600 + i / 5) % 1, a = Math.sin(k * Math.PI) * (night > .3 ? .22 : .34);
        ctx.fillStyle = `rgba(${night > .3 ? '200,205,225' : '245,240,235'},${a})`;
        ctx.beginPath(); ctx.ellipse(c.x + Math.sin(t / 900 + i + c.ph) * 3 + k * 10, c.y - k * 34, 2.5 + k * 5, 2 + k * 3.5, 0, 0, 7); ctx.fill();
      }
    });
    // ---------- 분수 물방울 ----------
    (MAP.decor || []).forEach(d => {
      if (d.kind !== 'fountain') return;
      const fx = (d.x + 1.5) * 16, fy = (d.y + .9) * 16;
      for (let i = 0; i < 10; i++) {
        const k = ((t / 900) + i / 10) % 1, ang = i * 2.4 + Math.floor(t / 900 + i / 10) * 1.3;
        const r = 4 + k * 15, px = fx + Math.cos(ang) * r, py = fy - 10 - Math.sin(k * Math.PI) * 9 + k * 12;
        ctx.fillStyle = `rgba(210,240,255,${(1 - k) * .9})`; ctx.fillRect(px, py, 1.5, 1.5);
      }
    });
    // ---------- 나비 (낮, 꽃 근처) ----------
    if (day && AMB.flies.length < 7 && Math.random() < dt / 900) {
      for (let tries = 0; tries < 12; tries++) {
        const x = Math.floor(ambRnd(vx0, vx1)), y = Math.floor(ambRnd(vy0, vy1));
        if (tile(x, y) === ',') { AMB.flies.push({ x: x * 16 + 8, y: y * 16 + 4, hx: x * 16 + 8, hy: y * 16 + 4, ph: Math.random() * 9, life: ambRnd(9000, 16000), c: ['#ffd166', '#ff8fb3', '#9fd8ff', '#ffffff', '#c3a6ff'][Math.random() * 5 | 0] }); break; }
      }
    }
    AMB.flies = AMB.flies.filter(f => (f.life -= dt) > 0);
    AMB.flies.forEach(f => {
      f.ph += dt / 1000;
      f.x = f.hx + Math.sin(f.ph * 1.3) * 14 + Math.sin(f.ph * 3.1) * 4; f.y = f.hy + Math.sin(f.ph * 1.9) * 7 - 6;
      const flap = Math.sin(t / 60 + f.ph * 7) > 0, a = Math.min(1, f.life / 800);
      ctx.globalAlpha = a; ctx.fillStyle = f.c;
      if (flap) { ctx.fillRect(f.x - 2, f.y - 1, 2, 2); ctx.fillRect(f.x + 1, f.y - 1, 2, 2); } else { ctx.fillRect(f.x - 1, f.y - 2, 1, 3); ctx.fillRect(f.x + 1, f.y - 2, 1, 3); }
      ctx.fillStyle = '#3a2a2a'; ctx.fillRect(f.x, f.y - 1, 1, 2); ctx.globalAlpha = 1;
    });
    // ---------- 새 떼 (낮) ----------
    AMB.tBird -= dt;
    if (day && AMB.tBird <= 0) {
      AMB.tBird = ambRnd(9000, 18000);
      const dir = Math.random() < .5 ? 1 : -1, n = 3 + (Math.random() * 3 | 0), y = ambRnd(Y0 + 20, Y1 - 60), x = dir > 0 ? X0 - 30 : X1 + 30, vy = ambRnd(-.012, .012);
      for (let i = 0; i < n; i++) AMB.birds.push({ x: x - dir * i * 9, y: y + (i % 2 ? 6 : -6) * Math.ceil(i / 2), vx: dir * ambRnd(.075, .09), vy, ph: Math.random() * 6 });
    }
    AMB.birds = AMB.birds.filter(b => b.x > X0 - 80 && b.x < X1 + 80);
    AMB.birds.forEach(b => {
      b.x += b.vx * dt; b.y += b.vy * dt;
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(b.x + 18, b.y + 40, 4, 1);   // 땅 그림자
      const up = Math.sin(t / 110 + b.ph) > 0; ctx.fillStyle = '#2e2433';
      ctx.fillRect(b.x, b.y, 1, 1);
      if (up) { ctx.fillRect(b.x - 2, b.y - 1, 2, 1); ctx.fillRect(b.x + 1, b.y - 1, 2, 1); ctx.fillRect(b.x - 3, b.y - 2, 1, 1); ctx.fillRect(b.x + 3, b.y - 2, 1, 1); }
      else { ctx.fillRect(b.x - 2, b.y, 2, 1); ctx.fillRect(b.x + 1, b.y, 2, 1); ctx.fillRect(b.x - 3, b.y + 1, 1, 1); ctx.fillRect(b.x + 3, b.y + 1, 1, 1); }
    });
    // ---------- 구름 그림자 ----------
    if (day && AMB.clouds.length < 2 && Math.random() < dt / 6000) AMB.clouds.push({ x: X0 - 160, y: ambRnd(Y0, Y1), w: ambRnd(70, 130), h: ambRnd(30, 50), v: ambRnd(.008, .014) });
    AMB.clouds = AMB.clouds.filter(c => c.x < X1 + 200);
    AMB.clouds.forEach(c => {
      c.x += c.v * dt;
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.w); g.addColorStop(0, 'rgba(20,30,60,.10)'); g.addColorStop(1, 'rgba(20,30,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(c.x, c.y, c.w, c.h, 0, 0, 7); ctx.fill();
    });
    // ---------- 밤: 가로등 일렁임 + 나방 ----------
    if (night > .2) {
      for (let y = Math.max(0, vy0); y <= Math.min(MAP.h - 1, vy1); y++) for (let x = Math.max(0, vx0); x <= Math.min(MAP.w - 1, vx1); x++) {
        if (tile(x, y) !== 'L') continue;
        const lx = x * 16 + 8, ly = y * 16 - 2, fl = .75 + .25 * Math.sin(t / 90 + x * 3) * Math.sin(t / 233 + y);
        const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 22); g.addColorStop(0, `rgba(255,214,120,${.38 * fl * night})`); g.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = g; ctx.fillRect(lx - 22, ly - 22, 44, 44);
        for (let m = 0; m < 2; m++) { const a = t / (420 + m * 130) + x + m * 2; ctx.fillStyle = `rgba(255,245,210,${.8 * night})`; ctx.fillRect(lx + Math.cos(a) * (6 + m * 3), ly + Math.sin(a * 1.3) * 5, 1, 1); }
      }
    }
    // ---------- 걸을 때 흙먼지 ----------
    const P = PLAYER; if (P) {
      const key = P.x + ',' + P.y;
      if (AMB.lastP && AMB.lastP !== key && P.moving > 0) for (let i = 0; i < 2; i++) AMB.puffs.push({ x: P.px + 8 - P.mdx * 6 + ambRnd(-3, 3), y: P.py + 15, life: 420, vx: -P.mdx * .01 + ambRnd(-.01, .01) });
      AMB.lastP = key;
    }
  }

  // ---------- 실내: 창빛 (낮) ----------
  if (MAP.theme === 'interior' && day && !MAP.dark) {
    const W = MAP.w * 16, k = .5 + .5 * Math.sin(t / 2400);
    for (let i = 0; i < 3; i++) {
      const bx = W * (.2 + i * .3) + Math.sin(t / 3000 + i) * 6;
      ctx.fillStyle = `rgba(255,236,180,${.05 + .03 * k})`;
      ctx.beginPath(); ctx.moveTo(bx, 32); ctx.lineTo(bx + 14, 32); ctx.lineTo(bx + 54, MAP.h * 16); ctx.lineTo(bx + 30, MAP.h * 16); ctx.closePath(); ctx.fill();
    }
  }

  // ---------- 동굴 · 던전: 물방울 + 박쥐 ----------
  if (MAP.theme === 'cave' || MAP.theme === 'dungeon') {
    if (Math.random() < dt / 700) AMB.drips.push({ x: ambRnd(X0, X1), y: ambRnd(Y0, Y1 - 60), v: 0, life: 1400, fall: ambRnd(30, 70) });
    AMB.drips = AMB.drips.filter(d => (d.life -= dt) > 0);
    AMB.drips.forEach(d => {
      if (d.fall > 0) { d.v += dt * .0006; const s = d.v * dt; d.y += s; d.fall -= s; ctx.fillStyle = 'rgba(170,210,255,.8)'; ctx.fillRect(d.x, d.y, 1, 2); }
      else { const k = 1 - d.life / 1400; ctx.strokeStyle = `rgba(170,210,255,${.6 * (1 - k)})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.ellipse(d.x, d.y + 2, 1 + k * 5, .5 + k * 2, 0, 0, 7); ctx.stroke(); }
    });
    AMB.tBat -= dt;
    if (AMB.tBat <= 0) { AMB.tBat = ambRnd(7000, 14000); const dir = Math.random() < .5 ? 1 : -1; for (let i = 0; i < 2 + (Math.random() * 2 | 0); i++) AMB.bats.push({ x: dir > 0 ? X0 - 20 - i * 14 : X1 + 20 + i * 14, y: ambRnd(Y0 + 10, Y1 - 40), vx: dir * ambRnd(.11, .15), ph: Math.random() * 9 }); }
    AMB.bats = AMB.bats.filter(b => b.x > X0 - 80 && b.x < X1 + 80);
    AMB.bats.forEach(b => {
      b.x += b.vx * dt; const y = b.y + Math.sin(t / 160 + b.ph) * 6, up = Math.sin(t / 50 + b.ph) > 0;
      ctx.fillStyle = '#1a1220'; ctx.fillRect(b.x - 1, y, 3, 2); ctx.fillStyle = '#ff5d7a'; ctx.fillRect(b.x, y, 1, 1);
      ctx.fillStyle = '#1a1220'; if (up) { ctx.fillRect(b.x - 4, y - 2, 3, 1); ctx.fillRect(b.x + 2, y - 2, 3, 1); } else { ctx.fillRect(b.x - 4, y + 1, 3, 1); ctx.fillRect(b.x + 2, y + 1, 3, 1); }
    });
  }

  // 흙먼지 그리기
  AMB.puffs = AMB.puffs.filter(p => (p.life -= dt) > 0);
  AMB.puffs.forEach(p => { const k = 1 - p.life / 420; p.x += p.vx * dt; ctx.fillStyle = `rgba(230,214,180,${.55 * (1 - k)})`; ctx.beginPath(); ctx.ellipse(p.x, p.y - k * 3, 1.2 + k * 2.5, .8 + k * 1.4, 0, 0, 7); ctx.fill(); });
  ctx.restore();
}
