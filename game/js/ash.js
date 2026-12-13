/* ash.js — 👁 환각의 날: 꽃 · 나비 · 새 · 굴뚝 연기 같은 생동감 대신 잿가루가 흩날린다
 *  · 바깥(마을 · 숲): 잿빛 가루가 천천히 떨어지며 흔들리고, 가끔 꺼져 가는 불씨가 섞인다. 꽃밭은 잿더미로 덮인다
 *  · 건물 안도 공기 중에 잿가루가 조금 떠다닌다
 */
(function () {
  'use strict';
  const isH = () => typeof S !== 'undefined' && S && S.dayEv && S.dayEv.id === 'halluc';
  let ash = [], last = 0, mapId = null;
  function draw(ctx, t, vx0, vy0, vx1, vy1) {
    const dt = last ? Math.min(60, t - last) : 16; last = t;
    if (mapId !== MAP.id) { ash = []; mapId = MAP.id; }
    const X0 = vx0 * 16, Y0 = vy0 * 16, X1 = (vx1 + 1) * 16, Y1 = (vy1 + 1) * 16, out = MAP.theme === 'town' || MAP.theme === 'forest';
    // 꽃밭 → 잿더미
    if (out) for (let y = Math.max(0, vy0); y <= Math.min(MAP.h - 1, vy1); y++) for (let x = Math.max(0, vx0); x <= Math.min(MAP.w - 1, vx1); x++) {
      if ((MAP.g[y] && MAP.g[y][x]) !== ',') continue;
      ctx.fillStyle = 'rgba(70,66,64,.85)'; ctx.fillRect(x * 16 + 1, y * 16 + 3, 14, 11);
      ctx.fillStyle = 'rgba(120,114,108,.8)'; ctx.fillRect(x * 16 + 3 + (x * 3 % 5), y * 16 + 5, 3, 1); ctx.fillRect(x * 16 + 8, y * 16 + 9 + (y % 3), 4, 1);
      if ((x * 7 + y * 13) % 11 === 0) { const g = .5 + .5 * Math.sin(t / 400 + x); ctx.fillStyle = `rgba(255,${90 + 60 * g | 0},40,${.5 + .4 * g})`; ctx.fillRect(x * 16 + 7, y * 16 + 8, 2, 1); }
    }
    const want = out ? 95 : 22;
    while (ash.length < want) ash.push(spawn(X0, Y0, X1, Y1, true));
    for (const p of ash) {
      p.life += dt; p.y += p.vy * dt; p.x += (Math.sin(t / p.sw + p.ph) * .012 + p.vx) * dt;
      if (p.life > p.max || p.y > Y1 + 8 || p.x < X0 - 16 || p.x > X1 + 16) { Object.assign(p, spawn(X0, Y0, X1, Y1, false)); continue; }
      const a = Math.min(1, p.life / 500, (p.max - p.life) / 700);
      if (p.ember) { const g = .5 + .5 * Math.sin(t / 120 + p.ph); ctx.fillStyle = `rgba(255,${110 + 80 * g | 0},50,${a * (.5 + .5 * g)})`; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
      else { ctx.fillStyle = `rgba(${p.c},${p.c - 4},${p.c - 8},${a * .8})`; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s === 2 ? 1 : 1); if (p.s === 2) ctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) + 1, 1, 1); }
    }
  }
  function spawn(X0, Y0, X1, Y1, any) {
    return { x: X0 + Math.random() * (X1 - X0), y: any ? Y0 + Math.random() * (Y1 - Y0) : Y0 - 6 - Math.random() * 30, vy: .006 + Math.random() * .01, vx: -.004 + Math.random() * .006,
      sw: 500 + Math.random() * 900, ph: Math.random() * 9, life: 0, max: 6000 + Math.random() * 7000, s: Math.random() < .55 ? 2 : 1, c: 130 + (Math.random() * 100 | 0), ember: Math.random() < .07 };
  }
  if (typeof drawAmbient === 'function') {
    const _da = drawAmbient;
    window.drawAmbient = drawAmbient = function (ctx, t, vx0, vy0, vx1, vy1) {
      if (!isH() || !MAP) return _da.apply(this, arguments);
      try { ctx.save(); draw(ctx, t, vx0, vy0, vx1, vy1); ctx.restore(); } catch (e) {}
    };
  }
})();
