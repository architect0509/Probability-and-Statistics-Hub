/* hudfx.js — 왼쪽 위 상태 창(locbox) 다듬기
 *  · 상자 테두리 대신 왼쪽에서 오른쪽으로 옅어지는 어두운 띠
 *  · 왼쪽 큰 칸에 「DAY / 날짜 숫자」, 오른쪽에 장소 이름 · 시각 · 얇은 체력 막대
 *  · 그 아래 줄(상태 · 퀘스트 안내 · 오늘의 날 · 기말 별)은 왼쪽 세로선 위 작은 마름모 표시로 이어 붙인다
 *  · 기존 요소(#hud-clock, #loc-name, .hpbar …)는 그대로 옮겨 쓰므로 엔진의 갱신 코드는 바뀌지 않는다
 */
(function () {
  'use strict';
  function build() {
    const lb = document.querySelector('#hud .locbox'); if (!lb || lb.classList.contains('hx')) return !!lb;
    // 시계 칸은 엔진이 게임 시작 뒤에야 만든다 → 없으면 여기서 미리 만들어 둔다 (엔진은 같은 id를 찾아 쓴다)
    if (!document.getElementById('hud-clock')) { const te = document.getElementById('hud-time'); if (te) { const ck = document.createElement('span'); ck.id = 'hud-clock'; te.after(ck); } }
    const clock = document.getElementById('hud-clock'), loc = document.getElementById('loc-name'), hp = lb.querySelector('.hpbar'), tm = document.getElementById('hud-time');
    if (!clock || !loc || !hp) return false;
    const head = document.createElement('div'); head.className = 'hx-head';
    head.innerHTML = '<div class="hx-day"><small>DAY</small><b class="hx-n">1</b></div><div class="hx-main"><div class="hx-yr"></div><div class="hx-r1"></div><div class="hx-r2"></div></div>';
    const r1 = head.querySelector('.hx-r1'), r2 = head.querySelector('.hx-r2');
    r1.appendChild(loc);
    const g2 = lb.querySelector('.l1 .g2'); if (g2) r1.appendChild(g2);
    if (tm) r2.appendChild(tm);
    r2.appendChild(clock); r2.appendChild(hp);
    const info = document.createElement('div'); info.className = 'hx-info';
    const q = document.createElement('div'); q.className = 'hx-q';
    lb.insertBefore(info, lb.firstChild); info.appendChild(head);
    const stt = document.getElementById('hud-status'); if (stt) info.appendChild(stt);
    lb.appendChild(q);
    const adopt = () => { ['#hud-guide', '.dayev', '.finstar'].forEach(sel => { const e = lb.querySelector(':scope > ' + sel); if (e) q.appendChild(e); });
      const order = ['#hud-guide', '.dayev', '.finstar']; order.forEach(sel => { const e = q.querySelector(':scope > ' + sel); if (e) q.appendChild(e); }); };
    adopt(); new MutationObserver(adopt).observe(lb, { childList: true });
    lb.classList.add('hx');
    const n = head.querySelector('.hx-n');
    const yr = head.querySelector('.hx-yr');
    const sync = () => { const m = /(\d+)\s*일째/.exec(clock.textContent || ''); if (m && n.textContent !== m[1]) n.textContent = m[1];
      try { const t = window.belDate ? belDate() : ''; if (yr.textContent !== t) yr.textContent = t; } catch (e) {} };
    sync(); new MutationObserver(sync).observe(clock, { childList: true, subtree: true, characterData: true });
    window.hudClockText = () => (clock.textContent || '').trim() + ' ' + (loc.textContent || '').trim();
    return true;
  }
  // 벨레스타력: 게임 첫날 = 311년 3월 1일 (환각 속 전쟁은 312년)
  window.belYear = () => { try { const c = gameClock(), M = typeof GAME_MONTH_DAYS !== 'undefined' ? GAME_MONTH_DAYS : 30; return 311 + Math.floor((c.n + 2 * M) / (12 * M)); } catch (e) { return 311; } };
  window.belDate = () => { try { const c = gameClock(); return `벨레스타력 ${belYear()}년 · ${c.month}월 ${c.date}일 (${c.wd})`; } catch (e) { return ''; } };
  build(); setInterval(() => { try { build(); if (!document.getElementById('hudfx-css')) document.head.appendChild(st); } catch (e) {} }, 1000); // 언제든 새 모양 유지 (시작 화면에 오래 머물러도)

  const st = document.createElement('style'); st.id = 'hudfx-css';
  const L = 'html body #hud .locbox.hx';
  st.textContent = `
  ${L} { position: relative; width: 330px !important; max-width: 48vw !important; min-width: 0 !important; margin: 0 !important; padding: 0 !important; display: flex !important; flex-direction: column !important; align-items: stretch; gap: 6px !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; background: none !important; font-family: inherit; }
  ${L} .hx-info, ${L} .hx-q { position: relative; padding: 10px 44px 10px 0; background: linear-gradient(90deg, rgba(12,9,16,.88) 0%, rgba(12,9,16,.78) 70%, rgba(12,9,16,0) 100%); }
  ${L} .hx-q { padding: 2px 44px 9px 0; background: linear-gradient(90deg, rgba(12,9,16,.74) 0%, rgba(12,9,16,.62) 70%, rgba(12,9,16,0) 100%); }
  ${L} .hx-q { display: flex; flex-direction: column; align-items: stretch; } ${L} .hx-q > .dayev, ${L} .hx-q > .finstar { display: flex !important; align-self: flex-start; }
  ${L} .hx-q:empty { display: none; }
  ${L} .hx-info::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: #f2c766; }
  ${L} .hx-q::before { content: ''; position: absolute; left: 14px; top: 14px; bottom: 14px; width: 1px; background: linear-gradient(rgba(242,199,102,.55), rgba(242,199,102,.08)); }
  ${L} .hx-q > .l1 { display: none !important; }
  ${L} .hx-head { display: flex; align-items: stretch; gap: 10px; padding-left: 10px; }
  ${L} .hx-info > #hud-status { margin: 6px 0 0 10px !important; } ${L} .hx-info > #hud-status:empty { display: none !important; }
  ${L} .hx-day { position: relative; flex: 0 0 48px; height: 48px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(255,244,214,.1); box-shadow: inset 0 0 0 1px rgba(242,199,102,.35); line-height: 1; }
  ${L} .hx-day small { font-size: 9px; letter-spacing: .18em; padding-left: .18em; color: rgba(242,199,102,.85); font-weight: 700; }
  ${L} .hx-day .hx-n { margin-top: 3px; font-size: 22px; font-weight: 900; color: #fff6dc; font-variant-numeric: tabular-nums; }
  ${L} .hx-r2 #hud-time { flex: 0 0 13px !important; width: 13px !important; height: 13px !important; display: flex !important; align-items: center; justify-content: center; margin: 0 -3px 0 0 !important; background: none !important; box-shadow: none !important; }
  ${L} .hx-r2 #hud-time img.pxi, ${L} .hx-r2 #hud-time svg { width: 12px !important; height: 12px !important; }
  ${L} .hx-main { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
  ${L} .hx-yr { font-size: 10px; font-weight: 700; letter-spacing: .04em; color: rgba(242,199,102,.85); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: -2px; text-shadow: 0 1px 2px rgba(0,0,0,.7); }
  ${L} .hx-r1 { display: flex; align-items: baseline; gap: 8px; min-width: 0; }
  ${L} #loc-name { flex: 1; min-width: 0; font-size: 14px !important; font-weight: 800; color: #fff6dc !important; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 1px 2px rgba(0,0,0,.7); }
  ${L} #loc-name::before { display: none !important; }
  ${L} .hx-r1 .g2 { flex: none; font-size: 11px; }
  ${L} .hx-r2 { display: flex; align-items: center; gap: 8px; min-width: 0; }
  ${L} #hud-clock { flex: none; margin: 0 !important; font-size: 11px !important; font-weight: 700; color: rgba(232,220,255,.8) !important; font-variant-numeric: tabular-nums; white-space: nowrap; }
  ${L} #hud-clock b { display: none !important; }
  ${L} .hpbar { flex: 1; min-width: 0; height: 5px !important; margin: 0 !important; border: 0 !important; border-radius: 0 !important; overflow: visible !important; background: rgba(255,255,255,.12) !important; box-shadow: none !important; position: relative; }
  ${L} #hud-hp { height: 100% !important; border-radius: 0 !important; background: linear-gradient(90deg, #e0485a, #ff7a6b) !important; box-shadow: 0 0 6px rgba(255,100,100,.45) !important; }
  ${L} #hud-hptxt { position: absolute !important; right: 0 !important; left: auto !important; top: auto !important; bottom: 7px !important; transform: none !important; width: auto !important; font-size: 9.5px !important; line-height: 1 !important; font-weight: 700; color: rgba(255,220,214,.85) !important; text-shadow: 0 1px 2px #000 !important; letter-spacing: .02em; }
  /* 아래 줄들: 왼쪽 세로선 + 마름모 */
  ${L} .hx-q > * { position: relative; margin: 7px 0 0 10px !important; }
  ${L} .hx-q > #hud-guide::before, ${L} .hx-q > .dayev::before, ${L} .hx-q > .finstar::before { content: ''; position: absolute !important; left: 0 !important; right: auto !important; top: 7px; width: 7px; height: 7px; transform: rotate(45deg); background: #1a1220; box-shadow: 0 0 0 1px rgba(242,199,102,.7); }
  ${L} .hx-q > #hud-guide { padding: 0 !important; background: none !important; border: 0 !important; box-shadow: none !important; }
  ${L} .hx-q > #hud-guide::before { background: #f2c766; box-shadow: 0 0 8px rgba(242,199,102,.7); }
  ${L} #hud-guide .gd-h > svg, ${L} #hud-guide .gd-h > img.pxi { display: none !important; }
  ${L} #hud-guide .gd-t { flex: 0 1 auto !important; font-size: 12px !important; font-weight: 700; color: #ffe9a8 !important; text-shadow: 0 1px 2px rgba(0,0,0,.7); }
  ${L} #hud-guide .gd-d { padding: 1px 6px !important; font-size: 10px !important; font-weight: 700; color: #1a1220 !important; background: rgba(159,232,255,.9) !important; box-shadow: none !important; border-radius: 0 !important; }
  ${L} #hud-guide .gd-n { margin: 3px 0 0 0 !important; font-size: 10.5px !important; color: rgba(220,210,235,.75) !important; }
  ${L} #hud-guide small.gh { border-top: 1px solid rgba(255,255,255,.08) !important; color: rgba(216,203,228,.8) !important; }
  ${L} .hx-q > .dayev { padding: 0 !important; background: none !important; border: 0 !important; box-shadow: none !important; font-size: 11.5px !important; color: rgba(240,230,250,.82) !important; }
  ${L} .hx-q > .finstar { width: auto !important; padding: 0 !important; background: none !important; border: 0 !important; box-shadow: none !important; text-align: left; font-size: 11.5px !important; font-weight: 700; color: #f6d27a !important; text-shadow: 0 1px 2px rgba(0,0,0,.7); cursor: pointer; }
  ${L} .hx-q > .finstar::before { top: 6px; background: #f6d27a; }
  ${L} .hx-q > .dayev *, ${L} .hx-q > .finstar * { background: none !important; box-shadow: none !important; }
  ${L} .hx-q > #hud-guide, ${L} .hx-q > .dayev, ${L} .hx-q > .finstar { padding-left: 20px !important; }
  ${L} .hx-q > #hud-guide::after { display: none !important; }
  @media (max-width: 900px), (max-height: 600px) {
    ${L} { width: 272px !important; max-width: 46vw !important; gap: 4px !important; }
    ${L} .hx-q::before { left: 12px; top: 10px; bottom: 10px; }
    ${L} .hx-info { padding: 7px 26px 7px 0; } ${L} .hx-q { padding: 1px 26px 7px 0; } ${L} .hx-head { padding-left: 8px; }
    ${L} .hx-head { gap: 8px; }
    ${L} .hx-day { flex-basis: 38px; height: 38px; } ${L} .hx-day small { font-size: 8px; } ${L} .hx-day .hx-n { font-size: 17px; margin-top: 2px; }
    ${L} .hx-main { gap: 4px; } ${L} .hx-yr { font-size: 9px; } ${L} #loc-name { font-size: 12.5px !important; }
    ${L} .hx-q > * { margin: 5px 0 0 9px !important; }
    ${L} .hx-q > #hud-guide::before, ${L} .hx-q > .dayev::before, ${L} .hx-q > .finstar::before { top: 5px; width: 6px; height: 6px; }
    ${L} .hx-q > #hud-guide, ${L} .hx-q > .dayev, ${L} .hx-q > .finstar { padding-left: 17px !important; }
    ${L} #hud-guide .gd-t { font-size: 11px !important; } ${L} .hx-q > .dayev, ${L} .hx-q > .finstar { font-size: 10.5px !important; }
  }`;
  document.head.appendChild(st);
})();
