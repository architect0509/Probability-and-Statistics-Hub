/* pages.js — 긴 설명은 여러 번에 나눠서
 *  · 대사(desc)가 길고 문단이 셋 이상이면, 문단 몇 개씩 끊어 보여 준다
 *  · 중간 페이지의 선택지는 「(이해했어.)」 같은 한마디 하나 → 누르면 이어서 설명
 *  · 마지막 페이지에서 원래 선택지가 나온다. 문제 · 전투 · 직접 입력 중심 장면 · 특수 장면은 나누지 않는다
 */
(function () {
  'use strict';
  if (typeof openTurn !== 'function') return;
  const NEXT = ['(이해했어.)', '(응, 그래서?)', '(계속 들어 본다)', '(고개를 끄덕인다)', '(알겠어. 계속해 줘)', '(…그다음은?)'];
  const MAXC = 230; // 한 페이지에 담을 글자 수(태그 뺀 길이) 기준
  const plain = s => s.replace(/<[^>]+>/g, '');
  function balanced(h) {
    const st = []; const re = /<\/?([a-zA-Z0-9]+)[^>]*?(\/?)>/g; let m;
    while ((m = re.exec(h))) { const tag = m[1].toLowerCase(); if (m[2] === '/' || /^(br|img|hr|input|wbr)$/.test(tag)) continue; if (m[0][1] === '/') { if (st.pop() !== tag) return false; } else st.push(tag); }
    return !st.length;
  }
  function split(desc) {
    const paras = desc.split(/\n{2,}/).filter(p => p.trim()); if (paras.length < 3) return null;
    if (!paras.every(balanced)) return null;
    const pages = []; let cur = [];
    for (const p of paras) {
      const len = plain(cur.concat(p).join('\n\n')).length;
      if (cur.length && len > MAXC) { pages.push(cur.join('\n\n')); cur = [p]; } else cur.push(p);
    }
    if (cur.length) { // 마지막 조각이 너무 짧으면 앞 페이지에 붙인다 (힌트 한 줄만 따로 남지 않게)
      const last = cur.join('\n\n'); if (pages.length && plain(last).length < 60) pages[pages.length - 1] += '\n\n' + last; else pages.push(last);
    }
    return pages.length >= 2 ? pages : null;
  }
  const skip = t => !t || typeof t !== 'object' || typeof t.desc !== 'string' || t._pg || t.isQuiz || t._battle || t.isDeath || t.hzKeep || t._vm || t._bed || t.noPage || t.help || t.bossbar || /bossbar|class="quiz|<table|<form|<input|<button/.test(t.desc) || plain(t.desc).length < MAXC + 40;
  const _ot = openTurn;
  window.openTurn = openTurn = function (t) {
    try {
      if (!skip(t)) {
        const pages = split(t.desc);
        if (pages) {
          const make = k => {
            const last = k === pages.length - 1;
            const pg = Object.assign({}, t, { desc: pages[k] + `\n<small class="pg-n">${k + 1} / ${pages.length}</small>`, _pg: true });
            if (k > 0) { delete pg.fx; delete pg.roll; }
            if (!last) { pg.choices = [{ t: NEXT[(k + (t.title || '').length) % NEXT.length], run: () => make(k + 1) }]; delete pg.free; delete pg.freeHint; pg.noIgnore = true; }
            return pg;
          };
          return _ot.call(this, make(0));
        }
      }
    } catch (e) { console.warn('[pages]', e); }
    return _ot.apply(this, arguments);
  };
  const st = document.createElement('style'); st.textContent = `#dlg-desc .pg-n { display: block; margin-top: 6px; text-align: right; font-size: 10px; opacity: .55; letter-spacing: .1em; }`; document.head.appendChild(st);
})();
