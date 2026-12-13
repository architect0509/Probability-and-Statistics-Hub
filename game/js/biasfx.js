/* =========================================================================
 * 벨레스타 연대기 — 편향단 퇴장 연출 (biasfx.js)
 *  · 편향단(바이아 · 스큐 · 피냥)이 등장 컷씬이 끝나도 사라지지 않고, 문제를 다 풀 때까지 그 자리에 남는다
 *    (예전에는 컷씬이 끝나자마자 걸어 나가 버려서, 문제를 풀기도 전에 아무도 없었다)
 *  · 이기면: 지도 위 「도트 캐릭터」가 하늘로 슝 날아가 별이 되어 반짝 (짧은 컷씬, 위아래 검은 띠)
 *    지면 · 도망치면: 낄낄 웃으며 걸어 나간다
 *  · 예전의 일러스트 퇴장 연출(.exit-win / .exit-lose)은 끈다
 * ========================================================================= */
'use strict';
(function () {
  const GANG = ['bia', 'skew', 'pinyang'];
  let pending = null, idle = 0;
  const gangActors = () => (typeof ACTORS !== 'undefined' ? ACTORS.filter(a => a.biasGang) : []);

  // 1) 등장 컷씬이 끝날 때 편향단은 남긴다
  if (typeof biasEncounter === 'function') {
    const _be = biasEncounter;
    biasEncounter = window.biasEncounter = function () { window._biasKeep = true; pending = null; return _be.apply(this, arguments); };
  }
  if (typeof cineCleanup === 'function') {
    const _cc = cineCleanup;
    cineCleanup = window.cineCleanup = function () {
      try {
        if (window._biasKeep && typeof CINE !== 'undefined' && CINE.cast) {
          GANG.forEach(id => { const c = CINE.cast[id]; if (!c || !c.a) return; const a = c.a; a.biasGang = true; a.wander = 0; a.t = 1e12; a.cineTemp = true; delete CINE.cast[id]; });
          window._biasKeep = false; idle = 0;
        }
      } catch (e) { console.warn('[biasfx]', e); }
      return _cc.apply(this, arguments);
    };
  }
  // 2) 결과가 나오면 퇴장 방식을 정해 두고, 결과 창을 닫은 뒤에 연출
  if (typeof biasResult === 'function') {
    const _br = biasResult;
    biasResult = window.biasResult = function (win) { pending = win ? 'fly' : 'run'; return _br.apply(this, arguments); };
  }
  setInterval(() => {
    try {
      const g = gangActors(); if (!g.length) { pending = null; idle = 0; return; }
      // 편향단 쪽을 바라보게: 문제 푸는 동안은 가만히
      const busy = dlgOpen || cutOpen || transitioning || window._raidOn || (typeof RB !== 'undefined' && RB);
      if (busy) { idle = 0; return; }
      if (++idle < 2) return; idle = 0;
      if (pending === 'fly') flyAway(g); else runOff(g);   // 도망쳐서 결과가 없을 때도 걸어 나간다
      pending = null;
    } catch (e) { console.warn('[biasfx]', e); }
  }, 400);

  // 화면 위 위치 (지도 좌표 → 화면 좌표)
  function screenBox(a) {
    const cv = document.getElementById('game'); if (!cv || typeof cam === 'undefined') return null;
    const r = cv.getBoundingClientRect(), z = cam.zoom || 1;
    const f = (a.spr || SPR[a.id]) && (a.spr || SPR[a.id])[0] && (a.spr || SPR[a.id])[0][1];
    const w = (f ? f.width : 16) * z, h = (f ? f.height : 24) * z;
    const cx = r.left + (a.px + 8 - cam.x) * z, by = r.top + (a.py + 15 - cam.y) * z;
    return { x: cx - w / 2, y: by - h, w, h, f };
  }
  function removeActor(a) { const i = ACTORS.indexOf(a); if (i >= 0) ACTORS.splice(i, 1); }

  // 3) 🌟 하늘로 슝 → 별이 되어 반짝
  function flyAway(g) {
    const box = document.createElement('div'); box.className = 'bfx';
    box.innerHTML = '<i class="bfx-bar t"></i><i class="bfx-bar b"></i><div class="bfx-line">편향단은 또 기각당했다아아아~!!</div>';
    document.body.appendChild(box);
    try { clearHeld(); } catch (e) {}
    window._biasFx = true;
    try { AudioSys.sfx('hit'); } catch (e) {}
    g.forEach((a, i) => {
      const b = screenBox(a); removeActor(a); if (!b) return;
      const img = document.createElement('img'); img.className = 'bfx-spr'; img.alt = '';
      try { img.src = b.f ? b.f.toDataURL() : ''; } catch (e) {}
      const tx = (innerWidth * (.62 + i * .14)) - b.x, ty = (innerHeight * .09 + 40 + i * 18) - b.y - b.h / 2;
      img.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;--tx:${tx}px;--ty:${ty}px;--d:${i * .18}s`;
      box.appendChild(img);
      // 별이 되는 자리
      const st = document.createElement('div'); st.className = 'bfx-star';
      st.style.cssText = `left:${innerWidth * (.62 + i * .14) + b.w / 2}px;top:calc(9vh + ${40 + i * 18}px);--d:${1.25 + i * .18}s`;
      st.innerHTML = '<b></b><span>반짝!</span>';
      box.appendChild(st);
      setTimeout(() => { try { AudioSys.sfx('jump'); } catch (e) {} }, 180 + i * 180);
      setTimeout(() => { try { AudioSys.sfx('secret'); } catch (e) {} }, 1300 + i * 180);
    });
    setTimeout(() => { try { AudioSys.sfx('level'); } catch (e) {} }, 1900);
    setTimeout(() => { box.classList.add('out'); }, 3300);
    setTimeout(() => { box.remove(); window._biasFx = false; }, 3800);
  }
  // 4) 낄낄거리며 걸어 나가기
  function runOff(g) {
    g.forEach((a, i) => {
      a.biasGang = false; a.removeAfter = true;
      try { const s = typeof entrySpot === 'function' ? entrySpot() : null; if (s && typeof cineWalk === 'function') cineWalk(a, s[0], s[1], 120); else removeActor(a); } catch (e) { removeActor(a); }
      setTimeout(() => removeActor(a), 6000);
    });
    try { toast('「크하하하! 다음에 또 오지~!」 편향단이 골목으로 사라진다.'); } catch (e) {}
  }
  // 걷는 동안 이 연출 중이면 멈춤
  if (typeof canWalkNow === 'function') { const _cw = canWalkNow; window.canWalkNow = canWalkNow = function () { return !window._biasFx && _cw.apply(this, arguments); }; }

  const st = document.createElement('style');
  st.textContent = `
  .exit-win:not(.shadow), .exit-lose { display: none !important; }
  .bfx { position: fixed; inset: 0; z-index: 70; pointer-events: none; overflow: hidden; }
  .bfx.out { opacity: 0; transition: opacity .5s; }
  .bfx-bar { position: absolute; left: 0; right: 0; height: 9vh; background: #000; animation: bfxBar .35s ease-out both; } .bfx-bar.t { top: 0; } .bfx-bar.b { bottom: 0; transform-origin: bottom; }
  @keyframes bfxBar { from { transform: scaleY(0); } }
  .bfx-bar.t { transform-origin: top; }
  .bfx-line { position: absolute; left: 50%; bottom: 2.4vh; transform: translateX(-50%); color: #ffe14a; font: 900 clamp(14px, 2.6vmin, 22px) 'Galmuri11', sans-serif; text-shadow: 0 2px 0 #5a2a00; white-space: nowrap; opacity: 0; animation: bfxTxt .4s 1.6s steps(4) forwards; }
  @keyframes bfxTxt { to { opacity: 1; } }
  .bfx-spr { position: absolute; image-rendering: pixelated; transform-origin: 50% 60%; animation: bfxFly 1.25s var(--d) cubic-bezier(.5,0,.75,.2) both; }
  @keyframes bfxFly {
    0% { transform: translate(0,0) rotate(0) scale(1); }
    18% { transform: translate(0,-18px) rotate(-10deg) scale(1.05); }
    100% { transform: translate(var(--tx), var(--ty)) rotate(720deg) scale(.15); opacity: .9; }
  }
  .bfx-star { position: absolute; width: 0; height: 0; }
  .bfx-star b { position: absolute; left: -14px; top: -14px; width: 28px; height: 28px; opacity: 0; animation: bfxTw 1.4s var(--d) steps(1) both;
    background: conic-gradient(from 0deg, transparent 0 40deg, #fff6a0 40deg 50deg, transparent 50deg 130deg, #fff6a0 130deg 140deg, transparent 140deg 220deg, #fff6a0 220deg 230deg, transparent 230deg 310deg, #fff6a0 310deg 320deg, transparent 320deg);
    clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); background: #fff6a0; box-shadow: 0 0 12px #ffe14a; image-rendering: pixelated; }
  .bfx-star span { position: absolute; left: 16px; top: -20px; white-space: nowrap; color: #fff; font: 900 12px 'Galmuri11', sans-serif; text-shadow: 0 0 6px #ffe14a, 0 1px 0 #000; opacity: 0; animation: bfxTw2 1.2s calc(var(--d) + .1s) both; }
  @keyframes bfxTw { 0% { opacity: 1; transform: scale(.3); } 15% { transform: scale(1.4); } 30% { transform: scale(.9); } 45% { transform: scale(1.3); } 60% { transform: scale(1) rotate(45deg); } 80% { transform: scale(1.2); } 100% { opacity: 1; transform: scale(1); } }
  @keyframes bfxTw2 { 0% { opacity: 0; transform: translateY(6px); } 30% { opacity: 1; transform: none; } 100% { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .bfx-spr { animation-duration: .01s; } }`;
  document.head.appendChild(st);
  window.BIAS_FX = { flyAway: () => flyAway(gangActors()), runOff: () => runOff(gangActors()) };
})();
