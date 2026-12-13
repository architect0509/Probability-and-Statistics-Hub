/* =========================================================================
 * 벨레스타 연대기 — 몬스터를 피해 가는 던전 (dungeons.js)
 *  · 방 여러 개가 문으로 이어져 있고, 몬스터가 정해진 길을 왔다 갔다 순찰한다
 *  · 몬스터에 닿으면: 확통 모드 → 문제 하나 (맞히면 몬스터가 잠시 기절)
 *                     일반 모드 → 검 전투 (이기면 쓰러뜨림)
 *    지면 HP가 깎이고 마지막 체크포인트(푸른 불꽃)로 돌아간다
 *  · 끝에 보물 상자, 처음 자리의 포털로 나간다
 *  · 입구: 마을 「하수도 맨홀」, 왕실 정원 「지하 납골당」, 안개숲 「골짜기 동굴」, 대나무숲 「바람굴」
 * ========================================================================= */
'use strict';
(function () {
  const DG = [
    { id: 'dg_sewer', name: '슬라임 하수도', theme: 'cave', music: 'cave', from: 'town', mon: 'dg_slime', look: { kind: 'slime', cloth: '#6ac04a' }, mname: '하수도 슬라임', rooms: 3, lanes: 2, speed: 330, seed: 11, reward: { gold: 60, item: 'potion' } },
    { id: 'dg_crypt', name: '왕성 지하 납골당', theme: 'dungeon', music: 'prison', from: 'gateN', mon: 'dg_bones', look: { kind: 'ghost' }, mname: '납골당 망령', rooms: 4, lanes: 3, speed: 290, seed: 23, reward: { gold: 90, item: 'potion', focus: 1 } },
    { id: 'dg_hollow', name: '안개 골짜기 동굴', theme: 'cave', music: 'cave', from: 'mistS', mon: 'dg_golem', look: { kind: 'golem' }, mname: '동굴 골렘', rooms: 4, lanes: 3, speed: 360, seed: 37, reward: { gold: 100, item: 'potion', focus: 1 } },
    { id: 'dg_wind', name: '대나무 바람굴', theme: 'cave', music: 'temple', from: 'bambooW', mon: 'dg_wisp', look: { kind: 'ghost', cloth: '#7ae0a0' }, mname: '바람 정령', rooms: 5, lanes: 3, speed: 250, seed: 51, reward: { gold: 140, item: 'potion', focus: 2 } }
  ];
  DG.forEach(d => { NPCS[d.mon] = { n: d.mname, title: d.name + '의 몬스터', map: '_ev', mood: 'angry', aff: 0, look: d.look, intro: '', again: ['…'], acts: [{ t: '물러선다', run: () => null }], monster: true }; });

  // ---------------------------------------------------------------- 지도 만들기
  function rng(seed) { let s = seed * 9301 + 49297; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function build(d) {
    const RW = 10, W = d.rooms * (RW + 1) + 1, H = 15, r = rng(d.seed);
    const g = []; for (let y = 0; y < H; y++) { g.push([]); for (let x = 0; x < W; x++) g[y].push(x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : '_'); }
    const mons = [], checks = [], doors = [];
    for (let k = 1; k < d.rooms; k++) { const wx = k * (RW + 1); for (let y = 1; y < H - 1; y++) g[y][wx] = '#'; const dy = 2 + Math.floor(r() * (H - 5)); g[dy][wx] = '_'; g[dy + 1][wx] = '_'; doors.push([wx, dy]); checks.push([wx + 1, dy]); }
    for (let k = 0; k < d.rooms; k++) {
      const x0 = k * (RW + 1) + 1, x1 = x0 + RW - 1;
      const lanes = k === 0 ? 1 : d.lanes;
      const used = new Set();
      for (let l = 0; l < lanes; l++) {
        const vert = (l + k) % 2 === 0;
        if (vert) { let lx; let tries = 0; do { lx = x0 + 2 + Math.floor(r() * (RW - 4)); } while ((used.has('x' + lx) || used.has('x' + (lx - 1)) || used.has('x' + (lx + 1))) && tries++ < 20); used.add('x' + lx);
          mons.push({ ax: 'y', fixed: lx, a: 1, b: H - 2, pos: 1 + Math.floor(r() * (H - 3)), dirn: r() < .5 ? 1 : -1 }); }
        else { let ly; let tries = 0; do { ly = 2 + Math.floor(r() * (H - 4)); } while ((used.has('y' + ly) || used.has('y' + (ly - 1)) || used.has('y' + (ly + 1))) && tries++ < 20); used.add('y' + ly);
          mons.push({ ax: 'x', fixed: ly, a: x0, b: x1, pos: x0 + Math.floor(r() * RW), dirn: r() < .5 ? 1 : -1 }); }
      }
      // 엄폐물(기둥 · 바위): 순찰길과 문 앞은 비운다
      for (let i = 0; i < 5; i++) { const px = x0 + 1 + Math.floor(r() * (RW - 2)), py = 2 + Math.floor(r() * (H - 4));
        if (mons.some(m => (m.ax === 'y' && m.fixed === px) || (m.ax === 'x' && m.fixed === py))) continue;
        if (doors.some(([dx, dy]) => Math.abs(dx - px) <= 1 && Math.abs(dy - py) <= 2)) continue;
        if (k === 0 && px <= x0 + 2) continue; g[py][px] = d.theme === 'dungeon' ? 'j' : 'x'; }
    }
    const start = [1, Math.floor(H / 2)], goal = [W - 3, Math.floor(H / 2)];
    g[start[1]][start[0]] = 'K'; // 나가는 포털
    g[goal[1]][goal[0]] = '_';
    // 길이 이어졌는지 확인 (막혔으면 엄폐물을 지운다)
    const ok = () => { const seen = new Set([start + '']), q = [[start[0] + 1, start[1]]]; seen.add(q[0] + ''); while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b, k = nx + ',' + ny; if (seen.has(k) || !g[ny] || '#jxK'.includes(g[ny][nx])) continue; seen.add(k); q.push([nx, ny]); } } return seen.has(goal + ''); };
    if (!ok()) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ('jx'.includes(g[y][x])) g[y][x] = '_';
    g[goal[1]][goal[0]] = 'C';
    const m = { id: d.id, name: d.name, theme: d.theme, dark: true, music: d.music, w: W, h: H, g, signs: {}, chests: {}, slots: {}, npcSlots: [], labels: [], seed: d.seed * 17,
      arrive: { [d.from]: [start[0] + 1, start[1], 2] }, edgeWarps: [], _reach: true, fit: 13, dg: { def: d, mons, checks, start: [start[0] + 1, start[1]], portal: start, goal } };
    m.chests[goal[0] + ',' + goal[1]] = d.id + '_chest';
    CHESTS[d.id + '_chest'] = Object.assign({ note: `${d.name} 끝의 보물 상자. 몬스터를 피해 여기까지 온 자에게.` }, d.reward);
    return m;
  }
  // 입구 자리: 그 지도에서 길로 이어진 빈 칸 하나 (주어진 기준점에서 가까운 곳)
  function placeGate(d) {
    const m = MAPS[d.from]; if (!m) return;
    const want = { town: [m.cx - 9, m.cy + 7], gateN: [4, 16], mistS: [8, 24], bambooW: [16, 20] }[d.from] || [m.w >> 1, m.h >> 1];
    const free = (x, y) => m.g[y] && '.,=s_M'.includes(m.g[y][x]) && m.g[y + 1] && '.,=s_M'.includes(m.g[y + 1][x]);
    let best = null, bd = 1e9;
    for (let y = 2; y < m.h - 3; y++) for (let x = 2; x < m.w - 2; x++) if (free(x, y)) { const dd = Math.abs(x - want[0]) + Math.abs(y - want[1]); if (dd < bd) { bd = dd; best = [x, y]; } }
    if (!best) return;
    m.g[best[1]][best[0]] = 'K'; m.dgGates = m.dgGates || []; m.dgGates.push({ x: best[0], y: best[1], to: d.id });
    MAPS[d.id].arrive[d.from] = MAPS[d.id].dg.start.concat([2]);
    m.arrive = m.arrive || {}; m.arrive[d.id] = [best[0], best[1] + 1, 0];
    (m.labels = m.labels || []).push({ x: best[0], y: best[1] - 1, text: '⚠ ' + d.name });
  }
  if (typeof buildExtraMaps === 'function') { const _b = buildExtraMaps; window.buildExtraMaps = buildExtraMaps = function () { _b.apply(this, arguments); DG.forEach(d => { MAPS[d.id] = build(d); }); DG.forEach(placeGate); }; }

  // ---------------------------------------------------------------- 몬스터 움직이기
  const RT = { mons: [], map: null, last: 0, hitLock: 0 }; window._dgRT = RT;
  function spawn() {
    const m = MAP; RT.map = m ? m.id : null; RT.mons = [];
    if (!m || !m.dg) return;
    const d = m.dg.def, beat = (S.dgBeat && S.dgBeat[m.id]) || {};
    if (!SPR[d.mon]) { try { SPR[d.mon] = buildSprite(d.look); } catch (e) {} }
    m.dg.mons.forEach((p, i) => {
      if (beat[i]) return;
      const x = p.ax === 'x' ? p.pos : p.fixed, y = p.ax === 'y' ? p.pos : p.fixed;
      RT.mons.push({ i, p, x, y, px: x * TS, py: y * TS, fx: x, fy: y, dir: p.dirn, t: 0, stun: 0, speed: d.speed * (0.85 + ((i * 37) % 30) / 100) });
    });
    if (!S.dgCk) S.dgCk = {}; S.dgCk[m.id] = S.dgCk[m.id] || m.dg.start.slice();
  }
  const pass = (m, x, y) => m.g[y] && !'#jxK'.includes(m.g[y][x]) && m.g[y][x] !== 'C';
  function step(now) {
    const m = MAP; if (!m || !m.dg) { RT.mons = []; RT.map = null; return; }
    if (RT.map !== m.id) spawn();
    const dt = RT.last ? Math.min(60, now - RT.last) : 16; RT.last = now;
    const frozen = dlgOpen || cutOpen || transitioning || panelOpen || window._phoneOn || document.getElementById('combat');
    for (const a of RT.mons) {
      if (a.stun > 0) { a.stun -= dt; continue; }
      if (frozen) continue;
      a.t += dt;
      const k = Math.min(1, a.t / a.speed);
      a.px = (a.fx + (a.x - a.fx) * k) * TS; a.py = (a.fy + (a.y - a.fy) * k) * TS;
      if (k >= 1) {
        a.fx = a.x; a.fy = a.y; a.t = 0;
        const p = a.p; let nx = a.x, ny = a.y;
        if (p.ax === 'x') nx += a.dir; else ny += a.dir;
        const lim = p.ax === 'x' ? nx : ny;
        if (lim < p.a || lim > p.b || !pass(m, nx, ny)) { a.dir *= -1; nx = a.x; ny = a.y; if (p.ax === 'x') nx += a.dir; else ny += a.dir; if (!pass(m, nx, ny)) { nx = a.x; ny = a.y; } }
        a.x = nx; a.y = ny;
      }
    }
    // 체크포인트
    const ck = m.dg.checks.find(([x, y]) => x === PLAYER.x && y === PLAYER.y);
    if (ck && S.dgCk && (S.dgCk[m.id][0] !== ck[0] || S.dgCk[m.id][1] !== ck[1])) { S.dgCk[m.id] = ck.slice(); try { AudioSys.sfx('secret'); } catch (e) {} toast('🔥 체크포인트! 몬스터에게 지면 여기서 다시 시작해요.'); }
    // 닿았는지
    if (!frozen && now > RT.hitLock) {
      for (const a of RT.mons) {
        if (a.stun > 0) continue;
        if (Math.abs(a.px - PLAYER.px) < 11 && Math.abs(a.py - PLAYER.py) < 11) { RT.hitLock = now + 1500; contact(a); break; }
      }
    }
  }
  function contact(a) {
    const m = MAP, d = m.dg.def;
    try { AudioSys.sfx('hit'); } catch (e) {} if (typeof shake === 'function') shake(4);
    const back = () => { const c = (S.dgCk && S.dgCk[m.id]) || m.dg.start; PLAYER.x = c[0]; PLAYER.y = c[1]; PLAYER.px = c[0] * TS; PLAYER.py = c[1] * TS; PLAYER.moving = 0; if (typeof snapCam === 'function') snapCam(); };
    openTurn(quizTurn({ who: d.mon, title: d.mname, head: `<b>${d.mname}에게 붙잡혔다!</b>\n`, after: ok => {
      if (ok) {
        if (isNormalModeSafe()) { S.dgBeat = S.dgBeat || {}; S.dgBeat[m.id] = S.dgBeat[m.id] || {}; S.dgBeat[m.id][a.i] = 1; RT.mons = RT.mons.filter(x => x !== a); save(); return { title: d.mname, desc: `${d.mname}을(를) 쓰러뜨렸다! 이 방은 조금 더 안전해졌다.`, choices: [], fx: applyFx({ gold: 5 }) }; }
        a.stun = 6000; return { title: d.mname, desc: `정답! ${d.mname}이(가) 어지러워 휘청거린다. 6초 동안 지나갈 수 있다!`, choices: [] };
      }
      back(); return { title: d.mname, desc: '힘에 밀려 쓰러졌다… 정신을 차려 보니 마지막 체크포인트다.', choices: [], fx: applyFx({ hp: -3 }) };
    } }));
  }
  const isNormalModeSafe = () => typeof window.isNormalMode === 'function' && window.isNormalMode();
  (function loop(t) { try { step(t); } catch (e) {} requestAnimationFrame(loop); })(0);

  // ---------------------------------------------------------------- 그리기
  function drawGate(ctx, x, y, t, label) {
    const px = x * TS, py = y * TS;
    ctx.fillStyle = '#3a3440'; ctx.fillRect(px - 1, py - 4, 18, 20); ctx.fillStyle = '#5a5464'; ctx.fillRect(px, py - 3, 16, 3); ctx.fillRect(px, py - 3, 3, 18); ctx.fillRect(px + 13, py - 3, 3, 18);
    ctx.fillStyle = '#07040c'; ctx.fillRect(px + 3, py, 10, 15);
    ctx.fillStyle = `rgba(160,80,255,${.25 + .15 * Math.sin(t / 300)})`; ctx.fillRect(px + 3, py + 2, 10, 13);
    ctx.fillStyle = '#8a8496'; for (let i = 0; i < 3; i++) ctx.fillRect(px + 5, py + 4 + i * 4, 6, 1); // 사다리
  }
  function drawPortal(ctx, x, y, t) {
    const px = x * TS + 8, py = y * TS + 9;
    for (let r = 7; r > 0; r -= 2) { ctx.fillStyle = `rgba(${120 + r * 10},${180 + r * 6},255,${.25 + .1 * Math.sin(t / 200 + r)})`; ctx.beginPath(); ctx.ellipse(px, py, r, r * 1.2, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.fillRect(px - 1 + Math.round(Math.sin(t / 150) * 3), py - 2, 1, 1);
  }
  function drawFlame(ctx, x, y, t, on) {
    const px = x * TS + 8, py = y * TS + 12, f = Math.sin(t / 120 + x) * 1.2;
    ctx.fillStyle = '#3a3440'; ctx.fillRect(px - 3, py, 6, 3);
    ctx.fillStyle = on ? '#7ad0ff' : '#4a6a8a'; ctx.fillRect(px - 2, py - 5, 4, 5); ctx.fillStyle = on ? '#e0f6ff' : '#6a8aaa'; ctx.fillRect(px - 1 + Math.round(f * .5), py - 7, 2, 3);
    if (on) { const g = ctx.createRadialGradient(px, py - 3, 0, px, py - 3, 14); g.addColorStop(0, 'rgba(120,200,255,.35)'); g.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(px - 14, py - 17, 28, 28); }
  }
  if (typeof drawPuzzles === 'function') {
    const _dp = drawPuzzles;
    window.drawPuzzles = drawPuzzles = function (ctx, t) {
      _dp.apply(this, arguments);
      const m = MAP; if (!m) return;
      (m.dgGates || []).forEach(g => drawGate(ctx, g.x, g.y, t));
      if (m.dg) { drawPortal(ctx, m.dg.portal[0], m.dg.portal[1], t); const ck = S.dgCk && S.dgCk[m.id]; m.dg.checks.forEach(([x, y]) => drawFlame(ctx, x, y, t, ck && ck[0] === x && ck[1] === y)); }
    };
  }
  // 몬스터는 다른 물체 위에 (앞 레이어)
  function drawMons(ctx, t) {
    const m = MAP; if (!m || !m.dg) return; const d = m.dg.def, spr = SPR[d.mon]; if (!spr) return;
    for (const a of RT.mons) {
      const c = spr[0][0], hd = c.hd || 1, w = c.width / hd, h = c.height / hd;
      if (a.stun > 0 && Math.floor(t / 120) % 2) continue;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(a.px + 8, a.py + 14, 6, 2.5, 0, 0, 7); ctx.fill();
      const bob = Math.round(Math.sin(t / 160 + a.i) * 1);
      ctx.drawImage(c, Math.round(a.px + 8 - w / 2), Math.round(a.py + 15 - h + bob), w, h);
      if (a.stun > 0) { ctx.fillStyle = '#ffe27a'; for (let i = 0; i < 3; i++) { const ang = t / 200 + i * 2.1; ctx.fillRect(Math.round(a.px + 8 + Math.cos(ang) * 6), Math.round(a.py + 15 - h - 2 + Math.sin(ang) * 2), 2, 2); } }
    }
  }
  const hookFront = () => { const base = window.drawFrontLayer; if (base && base._dg) return; const f = function (ctx, t, ents) { if (typeof base === 'function') base.apply(this, arguments); try { drawMons(ctx, t); } catch (e) {} }; f._dg = true; window.drawFrontLayer = f; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookFront); else hookFront();

  // ---------------------------------------------------------------- 들어가기 · 나가기
  function dgInteract() {
    const m = MAP; if (!m) return false;
    const [fx, fy] = frontTile();
    const g = (m.dgGates || []).find(q => q.x === fx && q.y === fy);
    if (g) { const d = DG.find(x => x.id === g.to), done = S.flags && S.flags['dg_clear_' + d.id];
      openTurn({ title: d.name, obj: 'gate', desc: `낡은 입구 아래로 사다리가 이어진다. 안쪽에서 ${d.mname}의 기척이 느껴진다.${done ? '\n<span class="ex">✔ 이미 끝까지 가 본 곳이다.</span>' : ''}\n<span class="ex">💡 순찰하는 몬스터를 피해 끝의 보물 상자까지 가자. 닿으면 ${isNormalModeSafe() ? '전투' : '문제'}! 푸른 불꽃은 체크포인트.</span>`,
        choices: [{ t: '내려간다', tag: '⚠ 던전', run: () => { S.dgCk = S.dgCk || {}; delete S.dgCk[d.id]; if (S.dgBeat) delete S.dgBeat[d.id]; warpTo(d.id); return null; } }, { t: '그만둔다', kind: 'ignore', run: () => null }] });
      return true; }
    if (m.dg && fx === m.dg.portal[0] && fy === m.dg.portal[1]) { const d = m.dg.def; openTurn({ title: '귀환 포털', obj: 'crystal', desc: '푸른 빛이 소용돌이친다. 들어가면 입구로 돌아간다.', choices: [{ t: '돌아간다', run: () => { warpTo(d.from); return null; } }, { t: '계속 탐험한다', kind: 'ignore', run: () => null }] }); return true; }
    return false;
  }
  if (typeof puzzleInteract === 'function') { const _pi = puzzleInteract; window.puzzleInteract = puzzleInteract = function () { try { if (dgInteract()) return true; } catch (e) { console.warn(e); } return _pi.apply(this, arguments); }; }
  // 보물 상자를 열면 완료 표시
  setInterval(() => { try { const m = MAP; if (!m || !m.dg) return; const k = m.dg.goal; if (S.opened && Object.keys(S.opened).some(x => x.indexOf(m.id + ':') === 0) && !S.flags['dg_clear_' + m.id]) { S.flags['dg_clear_' + m.id] = 1; toast(`🏆 ${m.name} 돌파! 포털로 돌아가자.`); save(); } } catch (e) {} }, 1500);
  // 던전 안에서는 돌발 이벤트 · 편향단 · 회상 없음 (퍼즐 구간처럼)
  if (typeof window.inPuzzleZone === 'function') { const _iz = window.inPuzzleZone; window.inPuzzleZone = function () { return !!(MAP && MAP.dg) || _iz(); }; }
})();
