/* =========================================================================
 * 벨레스타 연대기 — 텍스트 스크램블 (scramble.js)
 *  · 글자가 무작위 기호로 촤라락 돌다가 제자리에 맞춰지는 연출
 *  · 로딩 문구 · 로딩 팁 · 장소 이름 배너 · 오늘의 날 카드 · 편향단 퇴장 · 습격 경고 등에 자동으로 붙는다
 *  · window.scrambleText(요소, 새 글자, { dur }) 로 직접 쓸 수도 있다
 * ========================================================================= */
'use strict';
(function () {
  const GLY = '!<>-_\\/[]{}—=+*^?#%&@$▓▒░ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ0123456789';
  const RUN = new WeakMap();
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function scrambleText(el, text, opt) {
    if (!el) return;
    text = text == null ? el.textContent : String(text);
    const old = RUN.get(el); if (old) cancelAnimationFrame(old.raf);
    if (reduce() || !text.trim()) { el.textContent = text; return; }
    const dur = (opt && opt.dur) || Math.min(900, 260 + text.length * 22);
    const from = (opt && opt.from != null ? opt.from : el.textContent) || '';
    const n = Math.max(from.length, text.length), q = [];
    for (let i = 0; i < n; i++) { const st = Math.random() * dur * .45, en = st + dur * (.3 + Math.random() * .55); q.push({ a: from[i] || '', b: text[i] || '', st, en, ch: '' }); }
    const t0 = performance.now(), job = { raf: 0, busy: true }; RUN.set(el, job);
    const tick = now => {
      const t = now - t0; let out = '', done = 0;
      for (const c of q) {
        if (t >= c.en) { out += c.b; done++; }
        else if (t >= c.st) { if (!c.ch || Math.random() < .3) c.ch = /\s/.test(c.b) ? ' ' : GLY[Math.random() * GLY.length | 0]; out += c.ch; }
        else out += c.a;
      }
      job.busy = true; el.textContent = out; job.busy = false;
      if (done < q.length) job.raf = requestAnimationFrame(tick); else { job.busy = true; el.textContent = text; job.busy = false; RUN.delete(el); }
    };
    job.raf = requestAnimationFrame(tick);
  }
  window.scrambleText = scrambleText;
  // 내용이 코드로 바뀌는 요소: 바뀔 때마다 스크램블
  const LIVE = ['#banner'];   // 로딩창 글자(#load-msg · #load-tip)는 효과 없이 그대로 보여 준다
  const lastText = new WeakMap();
  function watchLive(el) {
    if (!el || el._scrW) return; el._scrW = true;
    const mo = new MutationObserver(() => { if (document.body.classList.contains('halluc')) return; /* 환각의 날: 글자 깨짐과 서로 되풀이되지 않게 */ const j = RUN.get(el); if (j && j.busy) return; if (j) return; const t = el.textContent; if (t === lastText.get(el)) return; const prev = lastText.get(el) || ''; lastText.set(el, t); scrambleText(el, t, { from: prev }); });
    mo.observe(el, { childList: true, characterData: true, subtree: true });
  }
  // 새로 나타나는 연출 요소: 처음 한 번 스크램블
  const ONCE = '.dcard b, .dcard small, .bfx-line, .exit-line, .stg-in b, .stg-in span, .bfx-star span, .tst-tx, .st-title, .story-card h2, .story-card h3, .rg-title, #cut-name, .nm-title, .ld-title';
  function scanAdded(node) {
    if (node.nodeType !== 1) return;
    const list = node.matches && node.matches(ONCE) ? [node] : [];
    if (node.querySelectorAll) node.querySelectorAll(ONCE).forEach(e => list.push(e));
    list.forEach(e => { if (e._scrOnce || e.children.length) return; e._scrOnce = true; const t = e.textContent; e.textContent = ''; setTimeout(() => scrambleText(e, t, { from: '' }), 30); });
  }
  function boot() {
    LIVE.forEach(s => watchLive(document.querySelector(s)));
    new MutationObserver(ms => { for (const m of ms) m.addedNodes.forEach(scanAdded); LIVE.forEach(s => { const e = document.querySelector(s); if (e && !e._scrW) watchLive(e); }); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
