/* windows.js — 실내 뒷벽 창문: 바깥 상황이 그대로 비친다
 *  · 낮 하늘 · 노을 · 밤(별 · 달) · 새벽, 소나기의 날엔 빗줄기, 유성의 날 밤엔 별똥별, 환각의 날엔 붉게 일렁임
 *  · 낮에는 창문 아래 바닥에 햇빛이 비스듬히 떨어진다
 *  · 지하(어두운 방)에는 창문이 없다. 지도 데이터는 건드리지 않고 그 위에 그린다
 */
(function () {
  'use strict';
  const T = 16, cache = {};
  function spots(m) {
    if (cache[m.id]) return cache[m.id];
    const out = [];
    if (m.theme === 'interior' && !m.dark && m.g && m.g.length > 4) {
      const w = m.w || m.g[0].length, row = y => m.g[y] || [];
      const wall = x => row(0)[x] === '#' && row(1)[x] === '#';
      const n = Math.max(1, Math.round((w - 4) / 5));
      for (let k = 0; k < n; k++) {
        let x = Math.round(2 + (k + .5) * (w - 4) / n - .5);
        if (!wall(x)) { if (wall(x + 1)) x++; else if (wall(x - 1)) x--; else continue; }
        if (out.some(o => Math.abs(o - x) < 3)) continue;
        out.push(x);
      }
    }
    return (cache[m.id] = out);
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  function sky(p) { // [위, 아래] 색
    if (p < .45) return ['#7cc4f4', '#cdeeff'];
    if (p < .52) { const t = (p - .45) / .07; return [mix('#7cc4f4', '#6a5aa8', t), mix('#cdeeff', '#f6a35a', t)]; }
    if (p < .62) { const t = (p - .52) / .1; return [mix('#6a5aa8', '#141a3a', t), mix('#f6a35a', '#2a2a5a', t)]; }
    if (p < .9) return ['#0c1230', '#1c2650'];
    const t = (p - .9) / .1; return [mix('#141a3a', '#7cc4f4', t), mix('#2a2a5a', '#f6c08a', t)];
  }
  function mix(a, b, t) { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = s => Math.round(lerp((A >> s) & 255, (B >> s) & 255, Math.max(0, Math.min(1, t)))); return `rgb(${c(16)},${c(8)},${c(0)})`; }
  function draw(ctx, t) {
    if (typeof MAP === 'undefined' || !MAP || typeof S === 'undefined' || !S) return;
    const xs = spots(MAP); if (!xs.length) return;
    const p = typeof dayPhase === 'function' ? dayPhase() : .3, ev = S.dayEv && S.dayEv.id;
    const night = p >= .55 && p < .92, rain = ev === 'rain', hz = ev === 'halluc';
    let [top, bot] = sky(p);
    if (rain) { top = night ? '#151a26' : '#5a6878'; bot = night ? '#232a3a' : '#8a98a8'; }
    if (hz) { const f = .5 + .5 * Math.sin(t / 380); top = '#3a0608'; bot = mix('#7a1010', '#c02020', f); }
    xs.forEach((x, i) => {
      const X = x * T + 3, Y = 1 * T + 2, W = 10, H = 10;
      // 햇빛 (낮 · 맑을 때)
      if (!night && !rain && !hz) {
        const a = p < .45 ? .16 : Math.max(0, .16 * (1 - (p - .45) / .1));
        if (a > 0) { ctx.fillStyle = `rgba(255,236,170,${a})`; ctx.beginPath(); ctx.moveTo(X + 1, Y + H + 2); ctx.lineTo(X + W - 1, Y + H + 2); ctx.lineTo(X + W + 6, Y + H + 26); ctx.lineTo(X + 4, Y + H + 26); ctx.closePath(); ctx.fill(); }
      }
      // 틀
      ctx.fillStyle = '#3a2414'; ctx.fillRect(X - 2, Y - 2, W + 4, H + 4);
      ctx.fillStyle = '#7a5232'; ctx.fillRect(X - 1, Y - 1, W + 2, H + 2);
      // 유리 (하늘)
      const g = ctx.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, top); g.addColorStop(1, bot);
      ctx.fillStyle = g; ctx.fillRect(X, Y, W, H);
      ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip(); // 유리 안에서만
      const sd = (MAP.id.length * 7 + i * 13);
      if (night && !rain && !hz) {
        ctx.fillStyle = '#fff6d0';
        for (let k = 0; k < 4; k++) { const sx = X + ((sd * (k + 3) * 7) % (W - 1)), sy = Y + ((sd * (k + 5) * 3) % (H - 4)); if ((Math.floor(t / 600) + k + i) % 5) ctx.fillRect(sx, sy, 1, 1); }
        if (i === 0) { ctx.fillStyle = '#fff2b0'; ctx.fillRect(X + 6, Y + 2, 3, 3); ctx.fillStyle = top; ctx.fillRect(X + 7, Y + 2, 2, 2); }
        if (ev === 'meteor') { const ph = ((t / 900) + i * .37) % 1; if (ph < .35) { const q = ph / .35; ctx.fillStyle = '#fff'; for (let k = 0; k < 3; k++) ctx.fillRect(Math.round(X + W - q * W - k), Math.round(Y + q * 6 + k * .5), 1, 1); } }
      } else if (!rain && !hz && p < .5) {
        // 구름 한 점
        const cx = X + ((t / 260 + sd * 3) % (W + 6)) - 4; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillRect(Math.round(cx), Y + 3, 4, 1); ctx.fillRect(Math.round(cx) + 1, Y + 2, 2, 1);
      }
      if (rain) {
        ctx.fillStyle = night ? 'rgba(160,180,220,.55)' : 'rgba(225,235,250,.75)';
        for (let k = 0; k < 5; k++) { const rx = X + ((k * 3 + sd) % W), ry = Y + ((t / 40 + k * 7 + sd) % (H + 3)) - 3; ctx.fillRect(rx, Math.round(ry), 1, 2); }
      }
      if (hz && Math.random() < .04) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(X, Y + Math.floor(Math.random() * H), W, 1); }
      ctx.restore();
      // 창살 + 유리 반짝임 + 창턱
      ctx.fillStyle = '#7a5232'; ctx.fillRect(X + 4, Y, 2, H); ctx.fillRect(X, Y + 4, W, 2);
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(X + 1, Y + 1, 1, 2);
      ctx.fillStyle = '#9a6a3e'; ctx.fillRect(X - 3, Y + H + 1, W + 6, 2); ctx.fillStyle = '#3a2414'; ctx.fillRect(X - 3, Y + H + 3, W + 6, 1);
    });
  }
  if (typeof drawPuzzles === 'function') {
    const _dp = drawPuzzles;
    window.drawPuzzles = drawPuzzles = function (ctx, t) { const r = _dp.apply(this, arguments); try { draw(ctx, t); } catch (e) {} return r; };
  }
})();
