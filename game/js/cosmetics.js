/* =========================================================================
 * 벨레스타 연대기 — 펫 · 오라 그리기 (cosmetics.js)
 *  · 펫: 주인공이 지나온 길을 따라 한 칸쯤 뒤에서 졸졸 (y 순서에 맞춰 앞/뒤로 그림)
 *  · 오라: 주인공 몸 주위에 계속 피어나는 효과
 *  장착 상태는 S.equip = { hat, pet, aura } (costume.js)
 * ========================================================================= */
'use strict';
const PET = { x: 0, y: 0, trail: [], map: null, last: 0, hop: 0, face: 1, moving: false, ph: 0 };
const AURA = { parts: [], last: 0, acc: 0, lastKey: '' };
function petReset() { PET.trail = []; PET.map = null; }

function petUpdate(t) {
  const dt = Math.min(60, PET.last ? t - PET.last : 16); PET.last = t;
  const tx = PLAYER.px + 8, ty = PLAYER.py + 14;
  if (PET.map !== MAP.id || !PET.trail.length) { PET.map = MAP.id; PET.trail = [[tx, ty]]; PET.x = tx - 10; PET.y = ty; }
  const L = PET.trail[PET.trail.length - 1];
  if (Math.hypot(L[0] - tx, L[1] - ty) > 1.5) { PET.trail.push([tx, ty]); if (PET.trail.length > 60) PET.trail.shift(); }
  // 지나온 길에서 약 18px 뒤 지점을 목표로
  let need = 18, gx = PET.trail[0][0], gy = PET.trail[0][1];
  for (let i = PET.trail.length - 1; i > 0; i--) { const a = PET.trail[i], b = PET.trail[i - 1], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (need <= d) { const k = need / d; gx = a[0] + (b[0] - a[0]) * k; gy = a[1] + (b[1] - a[1]) * k; break; } need -= d; gx = b[0]; gy = b[1]; }
  // 주인공에게 너무 붙지 않게: 목표가 14px보다 가까우면 지금 방향 그대로 14px 떨어진 자리
  { const ox = gx - tx, oy = gy - ty, od = Math.hypot(ox, oy); if (od < 14) { let vx = PET.x - tx, vy = PET.y - ty, vd = Math.hypot(vx, vy); if (vd < .5) { vx = -PET.face; vy = 0; vd = 1; } gx = tx + vx / vd * 14; gy = ty + vy / vd * 14 * .6; } }
  const dx = gx - PET.x, dy = gy - PET.y, dist = Math.hypot(dx, dy);
  PET.moving = dist > .8;
  const sp = Math.min(1, dt / 120); PET.x += dx * sp; PET.y += dy * sp;
  if (Math.abs(dx) > .3) PET.face = dx > 0 ? 1 : -1;
  PET.ph += dt / 1000;
  return dt;
}
// layer: 'back' (주인공보다 뒤) / 'front'
function drawPetLayer(ctx, t, layer) {
  if (!S || !MAP || !PLAYER) return;
  const id = S.equip && S.equip.pet;
  if (layer === 'back') { if (id) petUpdate(t); }
  if (id) { const behind = PET.y < PLAYER.py + 14; if ((layer === 'back') === behind) drawPet(ctx, id, t); }
  if (layer === 'front') drawAura(ctx, t);
}

// ---------- 펫 그림 (16px 안팎의 도트) ----------
function drawPet(ctx, id, t) {
  const x = Math.round(PET.x), y = Math.round(PET.y), f = PET.face, mv = PET.moving;
  const step = mv ? Math.floor(t / 140) % 2 : 0, bob = mv ? (step ? -1 : 0) : (Math.sin(t / 500) > .6 ? -1 : 0);
  const R = (dx, dy, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(f > 0 ? x + dx : x - dx - w, y + dy, w, h); };
  const O = '#2a1d2b';
  const shadow = (w = 5) => { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 1, w, 1.6, 0, 0, 7); ctx.fill(); };
  ctx.save();
  switch (id) {
    case 'pet_cat': {
      shadow(5); const b = bob;
      R(-5, -6 + b, 9, 5, O); R(-4, -5 + b, 7, 3, '#f0a040'); R(-4, -3 + b, 7, 1, '#c87a2a');     // 몸
      R(2, -10 + b, 5, 5, O); R(3, -9 + b, 3, 3, '#f0a040'); R(2, -11 + b, 1, 1, O); R(6, -11 + b, 1, 1, O); // 머리·귀
      R(5, -8 + b, 1, 1, O); R(3, -7 + b, 1, 1, '#ff9ab0');
      const tw = Math.sin(t / 250) > 0 ? -1 : 0; R(-7, -8 + tw + b, 2, 1, O); R(-6, -9 + tw + b, 1, 2, '#f0a040'); // 꼬리
      R(-4, -1, 1, 1 + (step ? 0 : 1), O); R(2, -1, 1, 1 + (step ? 1 : 0), O);
      break;
    }
    case 'pet_chick': {
      shadow(4); const b = mv ? bob * 2 : bob;
      R(-4, -8 + b, 8, 7, O); R(-3, -7 + b, 6, 5, '#ffd84a'); R(-2, -7 + b, 2, 1, '#fff4a0');
      R(1, -6 + b, 1, 1, O); R(3, -5 + b, 2, 1, '#f08a20'); R(-3, -4 + b, 2, 1, '#f2b830');
      R(-2, -1, 1, 1 + step, '#f08a20'); R(1, -1, 1, 2 - step, '#f08a20');
      break;
    }
    case 'pet_slime': {
      const sq = Math.sin(t / (mv ? 120 : 320)), w = 6 + sq * 1, h = 6 - sq * 1.2;
      shadow(5); ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(x, y - h / 2 - .5, w + 1, h / 2 + 1, 0, Math.PI, 0); ctx.lineTo(x + w + 1, y); ctx.lineTo(x - w - 1, y); ctx.fill();
      ctx.fillStyle = '#6fd86a'; ctx.beginPath(); ctx.ellipse(x, y - h / 2 - .5, w, h / 2, 0, Math.PI, 0); ctx.lineTo(x + w, y - .5); ctx.lineTo(x - w, y - .5); ctx.fill();
      ctx.fillStyle = '#c8ffb0'; ctx.fillRect(x - w + 2, y - h + 1, 2, 1);
      R(1, -h / 2 - 1, 1, 2, O); R(3, -h / 2 - 1, 1, 2, O);
      break;
    }
    case 'pet_ghost': {
      const fy = y - 6 + Math.sin(t / 400) * 2; ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(x, y + 1, 4, 1.3, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = .9; ctx.fillStyle = '#f6f4ff'; ctx.beginPath(); ctx.arc(x, fy - 3, 5, Math.PI, 0); ctx.lineTo(x + 5, fy + 3); for (let i = 0; i < 5; i++) ctx.lineTo(x + 5 - i * 2.5 - 1.25, fy + 3 + ((i + Math.floor(t / 200)) % 2 ? -1.5 : 0)); ctx.lineTo(x - 5, fy + 3); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = O; ctx.fillRect(x + f * 1 - 1, fy - 4, 1, 2); ctx.fillRect(x + f * 3 - 1, fy - 4, 1, 2); ctx.fillStyle = '#ff9ab0'; ctx.fillRect(x + f * 2 - 1, fy - 1, 1, 1);
      break;
    }
    case 'pet_dragon': {
      const fy = -7 + Math.sin(t / 300) * 1.5, wing = Math.sin(t / 90) > 0;
      shadow(4);
      R(-4, fy - 3, 8, 6, O); R(-3, fy - 2, 6, 4, '#9b74e6'); R(-2, fy, 4, 1, '#d8c8ff');
      R(3, fy - 6, 4, 4, O); R(4, fy - 5, 2, 2, '#9b74e6'); R(5, fy - 5, 1, 1, '#fff'); R(4, fy - 7, 1, 1, '#ffd84a');
      if (wing) { R(-4, fy - 7, 4, 3, O); R(-3, fy - 6, 3, 2, '#c3a6ff'); } else { R(-5, fy - 4, 4, 2, O); R(-4, fy - 4, 3, 1, '#c3a6ff'); }
      R(-7, fy, 3, 1, O); R(-8, fy - 1, 1, 1, '#9b74e6');
      if (Math.sin(t / 1300) > .97) { R(8, fy - 5, 2, 1, '#ffb040'); R(10, fy - 6, 1, 1, '#ff6a3a'); }
      break;
    }
    case 'pet_dice': {
      shadow(5); const face = (Math.floor((PET.x + PET.y) / 10) % 6 + 6) % 6 + 1, b = mv ? bob * 2 : 0;
      R(-4, -10 + b, 9, 9, O); R(-3, -9 + b, 7, 7, '#fffdf6'); R(-3, -3 + b, 7, 1, '#e6dcc8');
      const P = { 1: [[0, 0]], 2: [[-2, -2], [2, 2]], 3: [[-2, -2], [0, 0], [2, 2]], 4: [[-2, -2], [2, -2], [-2, 2], [2, 2]], 5: [[-2, -2], [2, -2], [0, 0], [-2, 2], [2, 2]], 6: [[-2, -2], [2, -2], [-2, 0], [2, 0], [-2, 2], [2, 2]] }[face];
      P.forEach(([px, py]) => { ctx.fillStyle = face === 1 ? '#d02a3a' : O; ctx.fillRect(x + px, y - 6 + py + b, 1, 1); });
      R(-3, -1, 1, 1 + step, O); R(2, -1, 1, 2 - step, O);
      break;
    }
    case 'pet_bell': {
      shadow(6); const w = 7, wig = Math.sin(t / 160) * (mv ? .8 : .3);
      ctx.strokeStyle = O; ctx.lineWidth = 1.2; ctx.fillStyle = '#9fd0ff';
      ctx.beginPath(); ctx.moveTo(x - w, y - 1);
      for (let i = -w; i <= w; i++) { const z = i / 2.6; ctx.lineTo(x + i, y - 1 - 9 * Math.exp(-z * z / 2) + (i === 0 ? wig : 0)); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = O; ctx.fillRect(x - 2, y - 7, 1, 1); ctx.fillRect(x + 1, y - 7, 1, 1); ctx.fillStyle = '#ff9ab0'; ctx.fillRect(x - 1, y - 5, 2, 1);
      ctx.strokeStyle = 'rgba(42,29,43,.6)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y - 1); ctx.stroke();
      break;
    }
    case 'pet_potato': {
      shadow(5); const b = bob;
      ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(x, y - 5 + b, 6, 5, .15 * f, 0, 7); ctx.fill();
      ctx.fillStyle = '#c99a5a'; ctx.beginPath(); ctx.ellipse(x, y - 5 + b, 5, 4, .15 * f, 0, 7); ctx.fill();
      R(-3, -7 + b, 1, 1, '#9a6a3a'); R(-1, -3 + b, 1, 1, '#9a6a3a'); R(3, -8 + b, 1, 1, '#9a6a3a');
      R(1, -7 + b, 1, 1, O); R(3, -7 + b, 1, 1, O);
      R(0, -5 + b, 5, 1, '#3a2a1a'); R(-1, -4 + b, 2, 1, '#3a2a1a'); R(4, -4 + b, 2, 1, '#3a2a1a');   // 콧수염
      R(-3, -1, 1, 1 + step, O); R(2, -1, 1, 2 - step, O);
      break;
    }
    case 'pet_pigeon': {
      shadow(4); const peck = !mv && Math.sin(t / 260) > .7 ? 2 : 0;
      R(-4, -7, 8, 6, O); R(-3, -6, 6, 4, '#8a8f9a'); R(-3, -3, 6, 1, '#6a6f7a');
      R(2, -10 + peck, 4, 4, O); R(3, -9 + peck, 2, 2, '#9aa0ac'); R(3, -7 + peck, 2, 1, '#5ac0a0');
      R(4, -9 + peck, 1, 1, '#ff6a3a'); R(6, -8 + peck, 1, 1, '#e0a030');
      R(-6, -6, 2, 2, '#6a6f7a');
      R(-2, -1, 1, 1 + step, '#e0806a'); R(1, -1, 1, 2 - step, '#e0806a');
      break;
    }
    case 'pet_rock': {
      // 절대 움직이는 모습을 보여 주지 않는다: 이동 중엔 그대로, 멈추면 어느새 옆에
      shadow(5);
      ctx.fillStyle = O; ctx.beginPath(); ctx.ellipse(x, y - 4, 6, 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a8a92'; ctx.beginPath(); ctx.ellipse(x, y - 4, 5, 3.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#a8a8b2'; ctx.fillRect(x - 3, y - 6, 2, 1);
      const look = Math.sin(t / 900) > 0 ? 1 : 0;
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, y - 6, 3, 3); ctx.fillRect(x + 1, y - 6, 3, 3);
      ctx.fillStyle = O; ctx.fillRect(x - 3 + look + (f > 0 ? 1 : 0), y - 5, 1, 1); ctx.fillRect(x + 1 + look + (f > 0 ? 1 : 0), y - 5, 1, 1);
      break;
    }
  }
  ctx.restore();
}

// ---------- 오라 ----------
const AURA_SPEC = {
  aura_sparkle: { rate: 90, make: (x, y) => ({ kind: 'star', x: x + rr(-9, 9), y: y + rr(-22, 0), vx: 0, vy: -.004, life: 900, c: ['#fff6c0', '#ffd84d', '#ffffff', '#c3e8ff'][rr(0, 4) | 0] }) },
  aura_heart: { rate: 260, make: (x, y) => ({ kind: 'heart', x: x + rr(-8, 8), y: y - rr(6, 18), vx: rr(-.004, .004), vy: -.014, life: 1400, c: ['#ff6b9a', '#ff9ac0', '#ffb3d0'][rr(0, 3) | 0] }) },
  aura_snow: { rate: 120, make: (x, y) => ({ kind: 'snow', x: x + rr(-11, 11), y: y - 30, vx: rr(-.004, .004), vy: .012, life: 2200, c: '#ffffff' }) },
  aura_fire: { rate: 70, make: (x, y) => ({ kind: 'fire', x: x + rr(-6, 6), y: y + rr(-1, 1), vx: rr(-.003, .003), vy: -.02, life: 600, c: '' }) },
  aura_notes: { rate: 420, make: (x, y) => ({ kind: 'note', x: x + rr(-6, 8), y: y - 20, vx: .01, vy: -.01, life: 1800, c: ['#9b74e6', '#5b97e0', '#e8604a'][rr(0, 3) | 0], g: ['♪', '♫', '♩'][rr(0, 3) | 0] }) },
  aura_sigma: { rate: 380, make: (x, y) => ({ kind: 'glyph', x: x + rr(-14, 14), y: y - rr(14, 26), vx: 0, vy: -.006, life: 2000, c: ['#3d7bd9', '#7a2a3a', '#2f7a45', '#8a5ad0'][rr(0, 4) | 0], g: ['Σ', 'μ', 'σ', '√', 'x̄', 'p̂', 'χ²', 'H₀'][rr(0, 8) | 0] }) },
  aura_flies: { rate: 0 },
  aura_rain: { rate: 60, make: (x, y) => ({ kind: 'rain', x: x + rr(-7, 7), y: y - 30, vx: 0, vy: .09, life: 300, c: '#8fb8e8' }) },
  aura_bread: { rate: 0, walk: true, make: (x, y) => ({ kind: 'crumb', x: x + rr(-4, 4), y: y - rr(2, 8), vx: rr(-.01, .01), vy: .02, life: 1400, ground: y + 1, c: ['#e0b060', '#c8803a', '#f6dfa8'][rr(0, 3) | 0] }) }
};
function rr(a, b) { return a + Math.random() * (b - a); }
function drawAura(ctx, t) {
  const id = S.equip && S.equip.aura;
  const dt = Math.min(60, AURA.last ? t - AURA.last : 16); AURA.last = t;
  const x = PLAYER.px + 8, y = PLAYER.py + 15;
  const sp = id && AURA_SPEC[id];
  if (sp && sp.make && sp.rate) { AURA.acc += dt; while (AURA.acc > sp.rate) { AURA.acc -= sp.rate; if (AURA.parts.length < 60) AURA.parts.push(sp.make(x, y)); } }
  if (sp && sp.walk) { const key = PLAYER.x + ',' + PLAYER.y; if (key !== AURA.lastKey) { AURA.lastKey = key; for (let i = 0; i < 3; i++) AURA.parts.push(sp.make(x, y)); } }
  ctx.save();
  // 먹구름 · 파리 떼는 항상 붙어 다님
  if (id === 'aura_rain') {
    const cy = y - 34 + Math.sin(t / 600); ctx.fillStyle = '#5a6070';
    [[-6, 0, 5], [0, -2, 6], [6, 0, 5], [0, 2, 6]].forEach(([dx, dy, r]) => { ctx.beginPath(); ctx.arc(x + dx, cy + dy, r, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#7a8090'; ctx.beginPath(); ctx.arc(x - 2, cy - 3, 3, 0, 7); ctx.fill();
  }
  if (id === 'aura_flies') {
    for (let i = 0; i < 4; i++) { const a = t / (180 + i * 37) + i * 1.7; ctx.fillStyle = '#1a1220'; ctx.fillRect(x + Math.cos(a) * (7 + i) + Math.sin(a * 2.3) * 3, y - 18 + Math.sin(a * 1.4) * 6, 1.4, 1.4); if (Math.sin(t / 40 + i) > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x + Math.cos(a) * (7 + i) + Math.sin(a * 2.3) * 3 - 1, y - 19 + Math.sin(a * 1.4) * 6, 1, 1); } }
  }
  AURA.parts = AURA.parts.filter(p => (p.life -= dt) > 0);
  AURA.parts.forEach(p => {
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.ground && p.y > p.ground) { p.y = p.ground; p.vx = 0; p.vy = 0; }
    const a = Math.min(1, p.life / 400);
    ctx.globalAlpha = a; ctx.fillStyle = p.c;
    switch (p.kind) {
      case 'star': { const s = (Math.sin(p.life / 90) + 1) * 1.2 + .5; ctx.fillRect(p.x - s, p.y - .5, s * 2, 1); ctx.fillRect(p.x - .5, p.y - s, 1, s * 2); break; }
      case 'heart': ctx.fillRect(p.x - 2, p.y - 1, 2, 2); ctx.fillRect(p.x + 1, p.y - 1, 2, 2); ctx.fillRect(p.x - 1, p.y + 1, 3, 1); ctx.fillRect(p.x, p.y + 2, 1, 1); ctx.fillRect(p.x - 2, p.y, 5, 1); break;
      case 'snow': ctx.fillRect(p.x, p.y, 1.5, 1.5); break;
      case 'fire': { const k = 1 - p.life / 600; ctx.fillStyle = k < .3 ? '#fff2a0' : k < .6 ? '#ffb040' : '#e8503a'; ctx.fillRect(p.x - 1, p.y, 2, 2); break; }
      case 'rain': ctx.fillRect(p.x, p.y, 1, 3); break;
      case 'crumb': ctx.fillRect(p.x, p.y, 1.5, 1.5); break;
      case 'note': case 'glyph': ctx.font = `900 ${p.kind === 'note' ? 8 : 6}px 'Pretendard Variable', sans-serif`; ctx.textAlign = 'center'; ctx.fillText(p.g, p.x + Math.sin(p.life / 200) * 2, p.y); break;
    }
  });
  ctx.restore();
}
