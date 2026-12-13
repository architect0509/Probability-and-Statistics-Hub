/* =========================================================================
 * 벨레스타 연대기 — 벨레스타 학당 · 「발드리 선생님의 산수 교실」 (school.js)
 *  (호러 학교 게임 「발디의 수학교실」을 패러디한 미니게임)
 *  · 마을 민가 하나가 학당이 된다. 교실에 흩어진 공책 7권을 찾아 밟으면 빠른 문제 하나
 *  · 틀리면 발드리 선생님이 자로 손바닥을 「탁! 탁!」 치며 쫓아온다. 틀릴수록 빨라진다
 *  · 붙잡히면 학당에서 추방 (그날은 다시 못 들어간다). 7권을 다 풀면 졸업장과 보상
 *  · 계산보다 쉽고 빨리 풀 수 있는 문제 위주
 *  ※ 발드리 선생님은 새 인물이라 제공된 초상화가 없다 → 대화창엔 빈 액자 (그리지 않음)
 * ========================================================================= */
'use strict';
(function () {
  NPCS.baldri = { n: '발드리 선생님', title: '벨레스타 학당 산수 선생님', map: '_ev', mood: 'happy', aff: 0,
    look: { gender: 'm', beast: 'cat', fur: '#f0d8a8', hair: '#f0d8a8', cloth: '#3a8a4a', hairStyle: 'messy', accent: '#2a4a8a', eye: '#3a3a8a', eyeShape: 'big', glasses: false }, // 제공 일러스트(assets/portraits/baldri.webp)에 맞춘 도트
    intro: '', again: ['「학당에 온 걸 환영해요! 공책을 찾아 볼까요?」'], acts: [{ t: '인사한다', run: () => null }] };
  // 학당이 될 민가: 광장 북동쪽에서 가장 가까운 집 (온천 · 판자 집 제외)
  function makeSchool() {
    const W = 31, H = 17, g = [];
    for (let y = 0; y < H; y++) { g.push([]); for (let x = 0; x < W; x++) g[y].push('_'); }
    for (let x = 0; x < W; x++) { g[0][x] = g[H - 1][x] = '#'; g[6][x] = '#'; g[9][x] = '#'; }
    for (let y = 0; y < H; y++) { g[y][0] = g[y][W - 1] = '#'; if (y !== 7 && y !== 8) [6, 14, 22].forEach(x => g[y][x] = '#'); }
    [3, 10, 18, 26].forEach(x => { g[6][x] = '_'; g[9][x] = '_'; });
    // 책상
    [[1, 5], [7, 13], [15, 21], [23, 29]].forEach(([a, b]) => { for (let x = a + 1; x < b; x += 2) { g[2][x] = 'n'; g[4][x] = 'n'; g[11][x] = 'n'; g[13][x] = 'n'; } });
    const dx = 15; g[H - 1][dx] = 'D';
    const rows = g.map(r => r.join(''));
    const m = roomFromRows('school', { name: '벨레스타 학당', theme: 'interior', music: 'house', npcs: [], signs: [], rows });
    m.school = { books: [[3, 3], [10, 1], [18, 5], [27, 3], [4, 14], [11, 12], [26, 14]], hall: [15, 7] };
    m.fit = 15; m.desc = '복도에 「뛰지 마시오」, 「정답은 하나」라고 적힌 종이가 붙어 있다. 어디선가 자가 손바닥을 치는 소리가… 기분 탓이겠지.';
    return m;
  }
  if (typeof buildHomes === 'function') {
    const _bh = buildHomes;
    window.buildHomes = buildHomes = function () {
      _bh.apply(this, arguments);
      const T = MAPS.town; if (!T) return;
      const homes = Object.keys(MAPS).filter(k => /^home_/.test(k) && MAPS[k].homeDoor && !(typeof SEO_DOOR !== 'undefined' && SEO_DOOR && MAPS[k].homeDoor[0] === SEO_DOOR[0] && MAPS[k].homeDoor[1] === SEO_DOOR[1]));
      if (!homes.length) return;
      const want = [T.cx + 12, T.cy - 8];
      homes.sort((a, b) => { const A = MAPS[a].homeDoor, B = MAPS[b].homeDoor; return (Math.abs(A[0] - want[0]) + Math.abs(A[1] - want[1])) - (Math.abs(B[0] - want[0]) + Math.abs(B[1] - want[1])); });
      const id = homes[0], old = MAPS[id], m = makeSchool();
      m.id = id; m.homeDoor = old.homeDoor; m.exitTo = 'town';
      let dx = 0, dy = 0; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.g[j][i] === 'D') { dx = i; dy = j; }
      m.arrive = { town: [dx, dy - 1, 3] };
      MAPS[id] = m; window.SCHOOL_ID = id;
      (T.labels = T.labels || []).push({ x: old.homeDoor[0], y: old.homeDoor[1] - 1, text: '🏫 벨레스타 학당' });
    };
  }

  // ---------------------------------------------------------------- 문제 (쉽고 빠르게)
  const R = n => Math.floor(Math.random() * n);
  function q() {
    const k = R(8);
    if (k === 0) { const a = 1 + R(9), b = 1 + R(9); return [`${a} + ${b} = ?`, a + b]; }
    if (k === 1) { const a = 5 + R(10), b = 1 + R(5); return [`${a} − ${b} = ?`, a - b]; }
    if (k === 2) { const a = 2 + R(4), b = 2 + R(4); return [`${a} × ${b} = ?`, a * b]; }
    if (k === 3) return ['동전 1개를 던질 때 경우의 수는?', 2];
    if (k === 4) return ['주사위 눈 1~6 중 짝수는 몇 개?', 3];
    if (k === 5) { const a = 1 + R(5) * 2, d = 1 + R(3); return [`${a}, ${a + d}, ${a + 2 * d} 의 평균은?`, a + d]; }
    if (k === 6) { const v = [2 + R(3), 6 + R(3), 9 + R(4)]; return [`${v[2]}, ${v[0]}, ${v[1]} 중 가운데 크기의 수는?`, v[1]]; }
    const a = 2 + R(4); return [`${a}의 두 배는?`, a * 2];
  }
  function opts(ans) { const s = new Set([ans]); while (s.size < 3) { const d = ans + [-2, -1, 1, 2, 3][R(5)]; if (d >= 0) s.add(d); } return [...s].sort(() => Math.random() - .5); }

  // ---------------------------------------------------------------- 상태
  const SC = { on: false, got: new Set(), wrong: 0, chase: null, last: 0, slapAt: 0, quiz: false };
  window._school = SC;
  const inSchool = () => !!(MAP && MAP.school);
  function enter() {
    SC.on = true; SC.got = new Set(); SC.wrong = 0; SC.chase = null; SC.quiz = false;
    if (!SPR.baldri) { try { SPR.baldri = buildSprite(NPCS.baldri.look); } catch (e) {} }
    setTimeout(() => { if (inSchool()) openTurn({ who: 'baldri', mood: 'happy', desc: '「어서 와요, 벨레스타 학당에! 나는 산수 선생님 발드리예요.\n교실 곳곳에 <b>공책 7권</b>이 있어요. 공책을 밟으면 문제가 나와요. 다 풀면 졸업장을 줄게요!\n…아, 하나만 약속해요. <b>틀리지 마요.</b>」\n<span class="ex">💡 틀리면 선생님이 쫓아온다. 붙잡히면 학당에서 추방! 문제는 쉽지만 빨리 풀자.</span>', choices: [{ t: '네, 선생님!', kind: 'friendly', run: () => null }], noIgnore: true }); }, 700);
  }
  function slap() { try { AudioSys.sfx('slap'); } catch (e) { try { AudioSys.sfx('hit'); } catch (e2) {} } }
  function expel() {
    SC.on = false; SC.chase = null;
    S.flags['school_ban_' + gameClock().n] = 1;
    try { AudioSys.sfx('fail'); } catch (e) {} if (typeof shake === 'function') shake(8);
    const fl = document.createElement('div'); fl.className = 'school-caught'; fl.innerHTML = '<b>붙잡혔다!</b><span>「복도에서 뛰지 말라고 했죠?」</span>'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 1800);
    setTimeout(() => { warpTo('town'); setTimeout(() => toast('🏫 학당에서 추방당했다! 오늘은 다시 들어갈 수 없다… 내일 다시 도전하자.'), 700); }, 900);
  }
  function graduate() {
    SC.chase = null; const first = !S.flags.school_grad; S.flags.school_grad = 1;
    try { AudioSys.sfx('level'); } catch (e) {}
    openTurn(Object.assign({ who: 'baldri', mood: 'happy', desc: `「…훌륭해요! 공책 7권을 전부 풀었네요.」\n발드리 선생님이 자를 내려놓고 박수를 친다. 처음으로 진짜 웃는 것 같다.\n\n<b>🎓 벨레스타 학당 졸업장</b>을 받았다!${first ? '' : '\n(두 번째 졸업장이다. 선생님이 조금 감동한 눈치다.)'}`, choices: [{ t: '감사합니다, 선생님!', kind: 'friendly', run: () => null }], noIgnore: true }, { fx: applyFx(first ? { gold: 60, focus: 2, item: 'potion' } : { gold: 20 }) }));
    save();
  }
  function ask(i) {
    SC.quiz = true; const [text, ans] = q(), os = opts(ans);
    const ov = document.createElement('div'); ov.id = 'bquiz';
    ov.innerHTML = `<div class="bq-box"><div class="bq-head"><b>📓 공책 ${SC.got.size + 1} / 7</b><span>빨리!</span></div><div class="bq-q">${text}</div><div class="bq-opts">${os.map((o, k) => `<button type="button" data-v="${o}"><small>${k + 1}</small>${o}</button>`).join('')}</div><div class="bq-time"><i></i></div></div>`;
    document.body.appendChild(ov);
    const T0 = performance.now(), LIM = 9000; let done = false;
    const bar = ov.querySelector('.bq-time i');
    const tick = () => { if (done) return; const k = 1 - (performance.now() - T0) / LIM; bar.style.width = Math.max(0, k * 100) + '%'; if (k <= 0) return finish(false); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    const finish = ok => { if (done) return; done = true; document.removeEventListener('keydown', key, true); ov.classList.add(ok ? 'ok' : 'ng'); try { AudioSys.sfx(ok ? 'select' : 'fail'); } catch (e) {}
      setTimeout(() => { ov.remove(); SC.quiz = false; SC.got.add(i);
        if (!ok) { SC.wrong++; if (!SC.chase) { const h = MAP.school.hall; SC.chase = { x: h[0], y: h[1], fx: h[0], fy: h[1], px: h[0] * TS, py: h[1] * TS, t: 0 }; toast('📏 탁! 탁! 발드리 선생님이 화가 났다! 도망쳐!'); } else toast('📏 탁탁탁! 선생님이 더 빨라졌다!'); slap(); }
        else toast(`📓 정답! (${SC.got.size}/7)`);
        if (SC.got.size >= 7) graduate();
      }, 450); };
    const key = e => { const n = +e.key; if (n >= 1 && n <= 3) { e.preventDefault(); e.stopPropagation(); finish(os[n - 1] === ans); } };
    document.addEventListener('keydown', key, true);
    ov.querySelectorAll('button').forEach(b => b.onclick = e => { e.stopPropagation(); finish(+b.dataset.v === ans); });
  }

  // ---------------------------------------------------------------- 쫓아오기 (길 찾기)
  function nextStep(m, sx, sy, tx, ty) {
    const W = m.w, H = m.h, prev = new Map(), q = [[sx, sy]]; prev.set(sx + ',' + sy, null);
    const ok = (x, y) => m.g[y] && m.g[y][x] !== undefined && !SOLID.has(m.g[y][x]) && m.g[y][x] !== 'D';
    while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b, k = nx + ',' + ny; if (nx < 0 || ny < 0 || nx >= W || ny >= H || prev.has(k) || !ok(nx, ny)) continue; prev.set(k, [x, y]); q.push([nx, ny]); } }
    let cur = [tx, ty], p = prev.get(tx + ',' + ty); if (p === undefined) return null;
    while (p && !(p[0] === sx && p[1] === sy)) { cur = p; p = prev.get(p[0] + ',' + p[1]); }
    return cur;
  }
  function loop(now) {
    try {
      if (inSchool()) {
        if (!SC.on) {
          if (S.flags['school_ban_' + gameClock().n]) { if (!SC.kicked) { SC.kicked = true; setTimeout(() => { warpTo('town'); toast('🏫 「오늘은 안 돼요.」 문이 굳게 닫혀 있다. 내일 다시 오자.'); }, 300); } }
          else enter();
        }
        const m = MAP, dt = SC.last ? Math.min(60, now - SC.last) : 16; SC.last = now;
        const frozen = dlgOpen || cutOpen || transitioning || SC.quiz || panelOpen || window._phoneOn;
        // 공책 밟기
        if (!frozen && SC.on) { const i = m.school.books.findIndex(([x, y], k) => x === PLAYER.x && y === PLAYER.y && !SC.got.has(k)); if (i >= 0) ask(i); }
        // 선생님
        const c = SC.chase;
        if (c && !frozen && SC.on) {
          const spd = Math.max(140, 520 - SC.wrong * 75);
          c.t += dt; const k = Math.min(1, c.t / spd);
          c.px = (c.fx + (c.x - c.fx) * k) * TS; c.py = (c.fy + (c.y - c.fy) * k) * TS;
          if (k >= 1) { c.fx = c.x; c.fy = c.y; c.t = 0; const n = nextStep(m, c.x, c.y, PLAYER.x, PLAYER.y); if (n) { c.x = n[0]; c.y = n[1]; } if (now - SC.slapAt > 420) { SC.slapAt = now; slap(); } }
          if (Math.abs(c.px - PLAYER.px) < 10 && Math.abs(c.py - PLAYER.py) < 10) expel();
        }
      } else { SC.on = false; SC.chase = null; SC.kicked = false; }
    } catch (e) { console.warn('school', e); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // ---------------------------------------------------------------- 그리기
  function drawBooks(ctx, t) {
    const m = MAP; if (!m || !m.school) return;
    m.school.books.forEach(([x, y], k) => { if (SC.got.has(k)) return; const px = x * TS, py = y * TS + Math.round(Math.sin(t / 300 + k) * 1.5);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(px + 4, y * TS + 13, 9, 2);
      ctx.fillStyle = '#1a1a2a'; ctx.fillRect(px + 3, py + 3, 10, 10); ctx.fillStyle = ['#e84a4a', '#4a8ae8', '#4ac86a', '#e8c84a', '#a84ae8', '#e88a4a', '#4ac8c8'][k]; ctx.fillRect(px + 4, py + 4, 8, 8);
      ctx.fillStyle = '#fff'; ctx.fillRect(px + 6, py + 6, 4, 1); ctx.fillRect(px + 6, py + 8, 3, 1); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(px + 4, py + 4, 1, 8); });
    const c = SC.chase, spr = SPR.baldri;
    if (c && spr) { const fr = spr[0][Math.floor(t / 120) % 2 + 1] || spr[0][0], hd = fr.hd || 1, w = fr.width / hd, h = fr.height / hd;
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(c.px + 8, c.py + 14, 6, 2.5, 0, 0, 7); ctx.fill();
      ctx.drawImage(fr, Math.round(c.px + 8 - w / 2), Math.round(c.py + 15 - h), w, h);
      // 자 (손바닥 치는 동작)
      const up = Math.floor(t / 210) % 2; ctx.fillStyle = '#c8a050'; ctx.fillRect(Math.round(c.px + 12), Math.round(c.py + (up ? -2 : 3)), 2, 9); ctx.fillStyle = '#6a4a20'; ctx.fillRect(Math.round(c.px + 12), Math.round(c.py + (up ? -2 : 3)), 2, 1);
      if (up) { ctx.fillStyle = '#fff'; ctx.font = 'bold 6px sans-serif'; ctx.fillText('탁!', Math.round(c.px + 14), Math.round(c.py - 4)); } }
  }
  const hookFront = () => { const base = window.drawFrontLayer; if (base && base._sc) return; const f = function (ctx, t) { if (typeof base === 'function') base.apply(this, arguments); try { drawBooks(ctx, t); } catch (e) {} }; f._sc = true; Object.keys(base || {}).forEach(k => f[k] = base[k]); window.drawFrontLayer = f; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(hookFront, 0)); else setTimeout(hookFront, 0);
  // 학당 안에서는 돌발 이벤트 없음 · 밤 귀가 대상에서도 빠짐
  if (typeof window.inPuzzleZone === 'function') { const _iz = window.inPuzzleZone; window.inPuzzleZone = function () { return !!(MAP && MAP.school) || _iz(); }; }

  const st = document.createElement('style');
  st.textContent = `
  #bquiz { position: fixed; inset: 0; z-index: 82; display: flex; align-items: center; justify-content: center; background: rgba(10,6,14,.45); }
  #bquiz .bq-box { width: min(360px, 90vw); padding: 14px 16px; background: #fdf6e0; color: #2a1e10; font-family: 'Galmuri11', sans-serif; box-shadow: 0 0 0 3px #1a1a2a, 0 0 0 6px #3a8a4a, 0 0 0 9px #1a1a2a, 0 16px 40px rgba(0,0,0,.5);
    background-image: repeating-linear-gradient(0deg, transparent 0 21px, rgba(90,140,220,.25) 21px 22px); }
  #bquiz .bq-head { display: flex; justify-content: space-between; font-size: 12px; } #bquiz .bq-head span { color: #c83a3a; font-weight: 900; animation: bqBlink .5s steps(2) infinite; }
  @keyframes bqBlink { 50% { opacity: .2; } }
  #bquiz .bq-q { margin: 14px 0 12px; font: 900 22px/1.3 'Galmuri11', sans-serif; text-align: center; }
  #bquiz .bq-opts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  #bquiz .bq-opts button { border: 0; cursor: pointer; padding: 10px 0; background: #fff; color: #1a1a2a; font: 900 20px 'Galmuri11', sans-serif; box-shadow: 0 0 0 2px #1a1a2a, 0 3px 0 #1a1a2a; position: relative; }
  #bquiz .bq-opts button small { position: absolute; top: 2px; left: 5px; font-size: 9px; opacity: .5; } #bquiz .bq-opts button:active { transform: translateY(2px); box-shadow: 0 0 0 2px #1a1a2a; }
  #bquiz .bq-time { height: 6px; margin-top: 12px; background: #e8dcc0; } #bquiz .bq-time i { display: block; height: 100%; width: 100%; background: linear-gradient(90deg, #c83a3a, #e8a83a); }
  #bquiz.ok .bq-box { box-shadow: 0 0 0 3px #1a1a2a, 0 0 0 6px #ffd84a, 0 0 0 9px #1a1a2a; } #bquiz.ng .bq-box { animation: cbShake .3s steps(3) 1; box-shadow: 0 0 0 3px #1a1a2a, 0 0 0 6px #c83a3a, 0 0 0 9px #1a1a2a; }
  .school-caught { position: fixed; inset: 0; z-index: 95; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; background: #0a0000; color: #ff4a3a; font-family: 'Galmuri11', sans-serif; animation: scIn .2s steps(2) 1; }
  .school-caught b { font-size: 40px; letter-spacing: .1em; text-shadow: 3px 3px #3a0000; } .school-caught span { color: #f2e6c8; font-size: 14px; }
  @keyframes scIn { from { opacity: 0; } }`;
  document.head.appendChild(st);
})();
