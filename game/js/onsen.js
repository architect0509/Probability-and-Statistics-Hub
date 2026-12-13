/* onsen.js — 벨레스타 대온천: 탕에 들어갈 수 있다
 *  · 대온천의 물(~)은 걸어 들어갈 수 있다. 물에 들어가면 몸 아래쪽이 물에 잠겨 보이고, 김이 오른다
 *  · 탕 안에 있으면 몇 초마다 체력이 조금씩 찬다 (한 번 들어갈 때 처음 한 번은 「♨ 따끈하다…」)
 *  · 행사날 몰려온 사람들 중 몇은 탕 안에 들어가 있다
 */
(function () {
  'use strict';
  const inPool = (x, y) => typeof MAP !== 'undefined' && MAP && MAP.onsen && MAP.g[y] && MAP.g[y][x] === '~';
  if (typeof walkable === 'function') {
    const _w = walkable;
    window.walkable = walkable = function (x, y, ignoreActors) {
      if (inPool(x, y)) { if (!ignoreActors && typeof ACTORS !== 'undefined' && ACTORS.some(a => a.x === x && a.y === y)) return false; return true; }
      return _w.apply(this, arguments);
    };
  }
  // 물에 잠긴 모습 + 김
  function drawSoak(ctx, t, px, py, k) {
    const y0 = py + 9;
    ctx.fillStyle = 'rgba(120,190,230,.78)'; ctx.fillRect(px + 1, y0, 14, 7);
    ctx.fillStyle = 'rgba(230,248,255,.85)'; const w = Math.round(Math.sin(t / 260 + k) * 1.5);
    ctx.fillRect(px + 1 + w, y0, 5, 1); ctx.fillRect(px + 9 - w, y0, 5, 1);
    for (let i = 0; i < 2; i++) { const q = ((t / 1600) + i * .5 + k * .13) % 1; ctx.fillStyle = `rgba(255,255,255,${.35 * Math.sin(q * Math.PI)})`; ctx.fillRect(Math.round(px + 4 + i * 6 + Math.sin(q * 6 + k) * 2), Math.round(py - 2 - q * 12), 2, 2); }
  }
  const hookFront = () => {
    const base = window.drawFrontLayer; if (base && base._ons) return;
    const f = function (ctx, t) { if (typeof base === 'function') base.apply(this, arguments);
      try { if (!MAP || !MAP.onsen) return;
        if (inPool(PLAYER.x, PLAYER.y)) drawSoak(ctx, t, PLAYER.px, PLAYER.py, 0);
        ACTORS.forEach((a, k) => { if (inPool(a.x, a.y)) drawSoak(ctx, t, a.px, a.py, k + 1); });
      } catch (e) {} };
    f._ons = true; window.drawFrontLayer = f; try { drawFrontLayer = f; } catch (e) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookFront); else hookFront();
  setTimeout(hookFront, 1600);
  // 탕 안: 체력 회복
  let was = false, tick = 0;
  setInterval(() => {
    try {
      if (typeof S === 'undefined' || !S || !MAP || !MAP.onsen) { was = false; return; }
      const on = inPool(PLAYER.x, PLAYER.y);
      if (on && !was) { try { toast('♨ 따끈하다… 몸이 사르르 녹는다'); } catch (e) {} try { AudioSys.sfx('splash'); } catch (e) {} }
      was = on;
      if (on && ++tick % 3 === 0 && S.hp < S.maxHp) { S.hp = Math.min(S.maxHp, S.hp + 1); try { if (typeof updateHud === 'function') updateHud(); } catch (e) {} }
    } catch (e) {}
  }, 1000);
  // 몰려온 사람 일부를 탕 안으로
  if (typeof spawnActors === 'function') {
    const _sa = spawnActors;
    window.spawnActors = spawnActors = function () {
      const r = _sa.apply(this, arguments);
      try {
        if (MAP && MAP.onsen) {
          const pool = []; for (let y = 0; y < MAP.h; y++) for (let x = 0; x < MAP.w; x++) if (MAP.g[y][x] === '~' && !ACTORS.some(a => a.x === x && a.y === y)) pool.push([x, y]);
          ACTORS.filter(a => a.crowd).forEach((a, k) => { if (k % 2 || !pool.length) return; const [x, y] = pool.splice((k * 7919) % pool.length, 1)[0]; a.x = x; a.y = y; a.px = x * TS; a.py = y * TS; a.home = [x, y]; a.wander = 1; });
        }
      } catch (e) {}
      return r;
    };
  }
})();
