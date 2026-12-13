/* commute.js — 마을 사람들이 실시간으로 건물에 들어가고 나온다
 *  · 낮(07~21시) 마을에서 10~20초마다, 화면 근처를 배회하던 사람 하나가 가까운 건물 문까지 걸어가 안으로 들어간다
 *  · 들어간 사람은 게임 시간으로 1~3시간 그 건물 안에 있다 (그 건물에 들어가 보면 만날 수 있다)
 *  · 시간이 되면 문에서 걸어 나와 원래 자리로 돌아간다 (마을에 있으면 실제로 걸어 나오는 모습이 보인다)
 *  · 퀘스트 길안내가 가리키는 사람 · 행사날 몰려간 사람 · 밤 · 환각의 날 · 대화 중에는 움직이지 않는다
 */
(function () {
  'use strict';
  const HOUR = () => (typeof DAY !== 'undefined' ? DAY : 480) / 24;
  const IN = () => { S.inside = S.inside || {}; return S.inside; };
  const hh = () => { try { return gameClock().hh; } catch (e) { return 12; } };
  const quiet = () => !S || !MAP || (S.dayEv && S.dayEv.id === 'halluc') || (typeof dlgOpen !== 'undefined' && dlgOpen) || (typeof cutOpen !== 'undefined' && cutOpen) || (typeof transitioning !== 'undefined' && transitioning);
  const guideNpc = () => { try { return GUIDE && GUIDE.target && GUIDE.target.npc; } catch (e) { return null; } };
  const homeOf = id => { const n = NPCS[id], m = MAPS.town; if (!n || !m) return null; if (n.at) return n.at; if (n.rel) return [m.cx + n.rel[0], m.cy + n.rel[1]]; return null; };
  function bfs(sx, sy, goal, max) { // goal(x,y) → 경로(시작 제외) 또는 null
    const m = MAP, seen = new Set([sx + ',' + sy]), q = [[sx, sy, null]]; let hit = null;
    for (let i = 0; i < q.length && i < 4000; i++) { const [x, y] = q[i]; if (i && goal(x, y)) { hit = q[i]; break; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k)) continue; seen.add(k); if (!walkable(nx, ny, true) || 'D^v'.includes(m.g[ny][nx])) continue; q.push([nx, ny, q[i]]); } }
    if (!hit) return null; const path = []; for (let n = hit; n && n[2]; n = n[2]) path.unshift([n[0], n[1]]); return path.length <= max ? path : null;
  }
  // 경로를 한 칸씩 걷게 한다 (엔진의 걷기 애니메이션 사용)
  function stepWalk() {
    if (!MAP || MAP.id !== 'town') return;
    for (let i = ACTORS.length - 1; i >= 0; i--) {
      const a = ACTORS[i]; if (!a.path || a.moving > 0 || (typeof dlgOpen !== 'undefined' && dlgOpen)) continue;
      if (!a.path.length) { const done = a.onArrive; a.path = null; if (done) done(a); continue; }
      const [nx, ny] = a.path[0];
      if ((PLAYER.x === nx && PLAYER.y === ny) || ACTORS.some(b => b !== a && b.x === nx && b.y === ny)) { a._blk = (a._blk || 0) + 1; if (a._blk > 12) { a.path = null; a.wander = a._w || 2; } continue; }
      a._blk = 0; a.path.shift();
      const dx = nx - a.x, dy = ny - a.y; a.dir = dy > 0 ? 0 : dx < 0 ? 1 : dx > 0 ? 2 : 3; a.x = nx; a.y = ny; a.mdx = dx; a.mdy = dy; a.moving = 260;
    }
  }
  setInterval(() => { try { stepWalk(); } catch (e) {} }, 120);

  function startEnter() {
    if (!MAP || MAP.id !== 'town' || typeof BUILDINGS === 'undefined') return;
    const g = guideNpc(), vw = 14, vh = 9;
    const cand = ACTORS.filter(a => NPCS[a.id] && NPCS[a.id].map === 'town' && a.wander && !a.path && !a.crowd && !a.temp && a.id !== g && !NPCS[a.id].monster && !['troll', 'pebble', 'mimic'].includes(a.id) && Math.abs(a.x - PLAYER.x) < vw && Math.abs(a.y - PLAYER.y) < vh);
    if (!cand.length) return;
    const a = cand[Math.floor(Math.random() * cand.length)];
    const doors = BUILDINGS.filter(b => b.door && MAPS[b.map] && MAPS[b.map].theme === 'interior');
    let best = null;
    for (const b of doors) { const [dx, dy] = b.door; const p = bfs(a.x, a.y, (x, y) => x === dx && y === dy + 1, 26); if (p && (!best || p.length < best.p.length)) best = { b, p }; }
    if (!best) return;
    a._w = a.wander; a.wander = 0; a.path = best.p;
    a.onArrive = act => { // 문 안으로
      const [dx, dy] = best.b.door; act.dir = 3; act.x = dx; act.y = dy; act.mdx = 0; act.mdy = -1; act.moving = 260;
      setTimeout(() => { const k = ACTORS.indexOf(act); if (k >= 0) ACTORS.splice(k, 1); try { AudioSys.sfx('door'); } catch (e) {} }, 300);
      IN()[act.id] = { map: best.b.map, until: S.time + HOUR() * (1 + Math.random() * 2), door: [dx, dy] }; try { save(); } catch (e) {}
    };
  }
  function exits() {
    const L = IN(); for (const id of Object.keys(L)) {
      const x = L[id]; if (S.time < x.until && !(hh() >= 21 || hh() < 7)) continue;
      delete L[id];
      if (MAP && MAP.id === x.map) { const k = ACTORS.findIndex(a => a.id === id); if (k >= 0) ACTORS.splice(k, 1); continue; }
      if (!MAP || MAP.id !== 'town' || (hh() >= 21 || hh() < 7)) continue;
      const h = homeOf(id), [dx, dy] = x.door; if (!h || ACTORS.some(a => a.id === id)) continue;
      if (!SPR[id]) { try { SPR[id] = buildSprite(NPCS[id].look); } catch (e) { continue; } }
      try { AudioSys.sfx('door'); } catch (e) {}
      const a = { id, x: dx, y: dy, px: dx * TS, py: dy * TS, dir: 0, moving: 0, fr: 0, wander: 0, home: h.slice(), t: 3000, spr: SPR[id], big: !!NPCS[id].big, _w: NPCS[id].wander || 2 };
      ACTORS.push(a);
      const save0 = MAP.g[dy][dx]; const p = bfs(dx, dy + 1, (xx, yy) => xx === h[0] && yy === h[1], 60) || [];
      a.path = [[dx, dy + 1]].concat(p); a.onArrive = act => { act.wander = act._w || 2; act.home = [act.x, act.y]; };
    }
  }
  window.COMMUTE = { enter: () => startEnter(), exits: () => exits() };
  let nextEnter = Date.now() + 8000;
  setInterval(() => {
    try {
      if (quiet()) return;
      exits();
      if (MAP.id !== 'town' || hh() < 7 || hh() >= 21) return;
      if (Date.now() > nextEnter) { nextEnter = Date.now() + 10000 + Math.random() * 10000; startEnter(); }
    } catch (e) { console.warn('[commute]', e); }
  }, 1000);
  // 지도를 새로 그릴 때: 건물 안에 있는 사람은 마을에서 빼고, 그 건물 안에 둔다
  if (typeof spawnActors === 'function') {
    const _sa = spawnActors;
    window.spawnActors = spawnActors = function () {
      const r = _sa.apply(this, arguments);
      try {
        if (!S || !MAP) return r; const L = IN();
        if (MAP.id === 'town') { for (let i = ACTORS.length - 1; i >= 0; i--) if (L[ACTORS[i].id]) ACTORS.splice(i, 1); }
        else for (const id of Object.keys(L)) {
          if (L[id].map !== MAP.id || ACTORS.some(a => a.id === id)) continue;
          if (!SPR[id]) { try { SPR[id] = buildSprite(NPCS[id].look); } catch (e) { continue; } }
          const free = []; for (let y = 1; y < MAP.h - 1; y++) for (let x = 1; x < MAP.w - 1; x++) { const c = MAP.g[y][x]; if (!SOLID.has(c) && c !== 'D' && !ACTORS.some(a => a.x === x && a.y === y) && !(PLAYER.x === x && PLAYER.y === y)) free.push([x, y]); }
          if (!free.length) continue; const [x, y] = free[Math.floor(Math.random() * free.length)];
          ACTORS.push({ id, x, y, px: x * TS, py: y * TS, dir: 0, moving: 0, fr: 0, wander: 2, home: [x, y], t: Math.random() * 3000, spr: SPR[id], big: false, visitor: true });
        }
      } catch (e) { console.warn('[commute]', e); }
      return r;
    };
  }
})();
