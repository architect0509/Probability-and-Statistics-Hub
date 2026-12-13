// =========================================================================
// 🎥 카메라 포커스 — 평소엔 플레이어를 따라가지만, 상황에 따라 부드럽게 다른 곳을 비춘다
//   · 돌발 이벤트로 누가 달려오면: 플레이어와 그 인물 사이로 천천히 이동
//   · NPC와 대화 중: 둘 사이 + 대사창에 가리지 않게 살짝 위로
//   · 처음 들어온 곳에 아직 인사 안 한 인물이 있으면: 가끔 그쪽을 잠깐 비췄다가 돌아옴
//   · 다른 스크립트에서 camLook(대상, 시간)으로 직접 요청 가능 (대상: NPC 아이디 · [타일x, 타일y] · 함수)
//   · 컷씬(CINE)이 카메라를 쓰는 동안은 손대지 않는다
// =========================================================================
'use strict';
(function () {
  const SLOW = { pan: 360, zoom: 380 };   // 기본(120)보다 훨씬 느긋하게
  let req = null, owned = false, relT = 0, lastMap = null;

  const actorOf = id => (typeof ACTORS !== 'undefined') ? ACTORS.find(a => a.id === id && !a.hidden) : null;
  const near = (a, tiles) => a && Math.abs(a.px - PLAYER.px) + Math.abs(a.py - PLAYER.py) <= tiles * TS;
  const mid = a => [(a.px + PLAYER.px) / 2 + 8, (a.py + PLAYER.py) / 2 + 4];

  function resolve(t) {
    if (typeof t === 'function') return t();
    if (typeof t === 'string') { const a = actorOf(t); return a ? [a.px + 8, a.py + 4] : null; }
    if (Array.isArray(t)) return [t[0] * TS + 8, t[1] * TS + 8];
    if (t && t.px !== undefined) return [t.px + 8, t.py + 4];
    return null;
  }
  // 외부용: camLook('haru', 2000) · camLook([30, 12], 1500) · camLook(() => [x, y], 1000, .1)
  window.camLook = function (target, ms, off) { req = { target, until: performance.now() + (ms || 1800), off: off || 0 }; };
  window.camRelease = function () { req = null; };

  // 처음 와 본 곳: 아직 만나지 않은 인물을 가끔 비춰 준다
  function mapPeek() {
    if (!MAP || MAP.id === lastMap) return;
    lastMap = MAP.id;
    S.flags = S.flags || {};
    const key = 'cam_seen_' + MAP.id;
    if (S.flags[key]) return;
    S.flags[key] = true;
    if (Math.random() < .35) return;
    setTimeout(() => {
      if (busy() || !MAP) return;
      const cand = ACTORS.filter(a => !a.temp && NPCS[a.id] && !S.flags['met_' + a.id] && near(a, 14) && !near(a, 3));
      if (!cand.length) return;
      const a = cand[Math.floor(Math.random() * cand.length)];
      req = { target: a.id, until: performance.now() + 1700, off: 0, peek: true };
    }, 900);
  }
  const busy = () => dlgOpen || panelOpen || cutOpen || transitioning || (typeof CINE !== 'undefined' && CINE.on);

  function tick() {
    requestAnimationFrame(tick);
    if (typeof PLAYER === 'undefined' || !MAP || (typeof titleMode !== 'undefined' && titleMode)) return;
    if (typeof CINE !== 'undefined' && CINE.on) { owned = false; req = null; return; } // 컷씬이 주인
    try { mapPeek(); } catch (e) {}
    let want = null, off = 0;
    const now = performance.now();
    if (typeof EVT !== 'undefined' && EVT && EVT.a) {
      want = mid(EVT.a); off = dlgOpen ? .16 : 0;                     // 달려오는 인물
    } else if (req && now < req.until) {
      if (req.peek && (dlgOpen || panelOpen || PLAYER.moving)) req = null; // 움직이면 바로 돌려줌
      else { want = resolve(req.target); off = req.off; }
    } else if (dlgOpen && curTurn && curTurn.who && curTurn.who !== 'player') {
      const a = actorOf(curTurn.who);
      if (a && near(a, 7)) { want = mid(a); off = .16; }              // 대화 상대
    }
    if (req && now >= req.until) req = null;
    if (want) {
      CAM_FOCUS = [want[0], want[1], off]; CAM_SPEED = SLOW; owned = true; relT = 0;
    } else if (owned) {
      CAM_FOCUS = null; owned = false; relT = now + 1400;             // 돌아올 때도 천천히
    } else if (relT && now > relT) { relT = 0; CAM_SPEED = null; }
  }
  requestAnimationFrame(tick);

  // ================================================================ 🦋 시선 유도 (조작은 그대로)
  //  · 가만히 8초 넘게 서 있으면, 다음 목적지 쪽으로 작은 나비가 화면 가장자리까지 팔랑 날아간다
  //  · 화살표나 문구 없이, 움직임과 작은 소리만으로 「저쪽인가?」 눈치채게
  const BF = [['.yy.yy.', 'yyyoyyy', '.yyoyy.', '..yoy..'], ['.......', '..yoy..', '.yyoyy.', '..yoy..']];
  const bfURL = BF.map(rows => { const c = document.createElement('canvas'); c.width = 9; c.height = 6; const x = c.getContext('2d');
    const col = { y: '#ffe08a', o: '#2b1a24', e: '#2b1a24' };
    rows.forEach((r, yy) => [...r].forEach((ch, xx) => { if (col[ch]) { x.fillStyle = col[ch]; x.fillRect(xx + 1, yy + 1, 1, 1); } }));
    return c.toDataURL(); });
  let idle = 0, lastP = '', lastNudge = 0;
  window.camNudge = () => nudge();
  function nudge() {
    if (typeof S !== 'undefined' && S && S.dayEv && S.dayEv.id === 'halluc') return; // 환각의 날엔 나비 없음
    const p = GUIDE.path, tgt = p[Math.min(p.length - 1, 10)];
    const cv = document.getElementById('game'); if (!cv) return;
    const r = cv.getBoundingClientRect();
    const sx = r.left + (PLAYER.px + 8 - cam.x) * cam.zoom, sy = r.top + (PLAYER.py + 4 - cam.y) * cam.zoom;
    let dx = (tgt[0] * TS + 8) - (PLAYER.px + 8), dy = (tgt[1] * TS + 8) - (PLAYER.py + 4); const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
    const dist = Math.min(Math.abs(dx) > .01 ? (dx > 0 ? innerWidth - sx : sx) / Math.abs(dx) : 1e9, Math.abs(dy) > .01 ? (dy > 0 ? innerHeight - sy : sy) / Math.abs(dy) : 1e9) + 30;
    const el = document.createElement('img'); el.className = 'nudge-bf'; el.src = bfURL[0]; el.alt = '';
    el.style.cssText = `position:fixed;left:${sx}px;top:${sy - 18}px;width:27px;height:18px;margin:-9px 0 0 -13px;image-rendering:pixelated;z-index:30;pointer-events:none;`;
    document.body.appendChild(el);
    let f = 0; const flap = setInterval(() => { f ^= 1; el.src = bfURL[f]; }, 110);
    const steps = 9, kf = [];
    for (let i = 0; i <= steps; i++) { const t = i / steps, wob = Math.sin(t * Math.PI * 5) * 10; kf.push({ transform: `translate(${dx * dist * t - dy * wob}px, ${dy * dist * t + dx * wob - Math.sin(t * Math.PI) * 14}px)`, opacity: t > .85 ? (1 - t) / .15 : Math.min(1, t * 6) }); }
    const an = el.animate(kf, { duration: 2600 + dist * 2, easing: 'ease-in-out' });
    an.onfinish = () => { clearInterval(flap); el.remove(); };
    try { AudioSys.sfx('blip'); } catch (e) {}
  }
  setInterval(() => {
    if (typeof PLAYER === 'undefined' || !MAP || (typeof titleMode !== 'undefined' && titleMode) || typeof started !== 'undefined' && !started) return;
    const k = PLAYER.x + ',' + PLAYER.y + ',' + MAP.id;
    if (k !== lastP || busy() || (typeof EVT !== 'undefined' && EVT)) { idle = 0; lastP = k; return; }
    idle += 500;
    const now = performance.now();
    if (idle >= 8000 && now - lastNudge > 30000 && typeof GUIDE !== 'undefined' && GUIDE.path && GUIDE.path.length > 4 && S.guide !== 'off' && !document.hidden) { lastNudge = now; idle = 0; try { nudge(); } catch (e) {} }
  }, 500);
})();
