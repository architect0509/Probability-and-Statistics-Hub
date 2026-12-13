/* =========================================================================
 * 벨레스타 연대기 — 문제 도우미
 *  · 개념 문제(「［ ? ］ 자리에 들어갈 개념은?」): 「개념 예제」 창 — 그 개념을 쓰는 공식 문제와 풀이를 글로
 *  · 계산 문제: 대사창 오른쪽에 계산기 (괄호 · √ · 거듭제곱 · 계승 · π · z값 바로 넣기 · 답칸에 넣기)
 * ========================================================================= */
'use strict';

// ---------------- 개념 예제 창 ----------------
function conceptExamples(name) {
  if (typeof QUIZ === 'undefined') return [];
  const list = QUIZ.filter(q => !/^cq_/.test(q.id) && !q.only && typeof QUIZ_HELP !== 'undefined' && QUIZ_HELP[q.id] && QUIZ_HELP[q.id].s && QUIZ_HELP[q.id].s.length >= 2)
    .filter(q => { try { return conceptsFor(q).some(c => c.t === name); } catch (e) { return false; } });
  // 숫자를 계산하는 문제를 먼저
  return list.sort((a, b) => (isNumAns(b) ? 1 : 0) - (isNumAns(a) ? 1 : 0));
}
function openConceptSheet(name, k = 0) {
  const c = (typeof HUB_CONCEPTS !== 'undefined' ? HUB_CONCEPTS : []).find(x => x.t === name); if (!c) return;
  const ex = conceptExamples(name), q = ex.length ? ex[k % ex.length] : null, h = q ? QUIZ_HELP[q.id] : null;
  const ez = typeof easyFor === 'function' ? easyFor({ q: c.t, a: c.t, ex: c.d, concept: c.t }) : null;
  let body = `<div class="cs-def"><span class="cs-tag">${c.ch}장 · 개념</span><b>${esc(c.t)}</b><p>${esc(c.d)}</p>${c.e ? `<div class="cs-e"><i>예</i> ${esc(c.e)}</div>` : ''}</div>`;
  if (q) {
    body += `<div class="cs-q"><div class="cs-h"><span class="cs-ic">${CS_IC.q}</span>이 개념을 쓰는 문제 ${ex.length > 1 ? `<small>${k % ex.length + 1} / ${ex.length}</small>` : ''}</div><p>${esc(q.q).replace(/\n/g, '<br>')}</p></div>`;
    body += `<div class="cs-s"><div class="cs-h"><span class="cs-ic">${CS_IC.s}</span>풀이</div><div class="cs-f">${esc(h.f)}</div><ol>${h.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="cs-a">정답 <b>${esc(q.a)}</b></div></div>`;
  } else {
    body += `<div class="cs-q"><div class="cs-h"><span class="cs-ic">${CS_IC.s}</span>한 줄 정리</div><p>${esc(c.d.split(/(?<=[.다])\s/)[0])}</p></div>`;
  }
  if (ez) body += `<div class="cs-z"><b>쉽게 말하면</b> ${esc(ez.x).replace(/\n/g, ' ')}</div>`;
  const old = document.getElementById('ui-sheet'); if (old) old.remove();
  const w = document.createElement('div'); w.id = 'ui-sheet';
  w.innerHTML = `<div class="us-card" role="dialog" aria-modal="true"><div class="us-top"><span class="us-ic">${CS_IC.book}</span><h3>개념 예제</h3><button class="us-x" aria-label="닫기">${CS_IC.x}</button></div><div class="us-body">${body}</div><div class="us-btns">${ex.length > 1 ? '<button class="us-next">다른 예제 보기</button>' : ''}<button class="us-ok">문제로 돌아가기</button></div></div>`;
  document.body.appendChild(w);
  requestAnimationFrame(() => w.classList.add('on'));
  try { AudioSys.sfx('open'); } catch (e) {}
  if (typeof symbolize === 'function') try { symbolize(w.querySelector('.us-body')); } catch (e) {}
  const close = () => { document.removeEventListener('keydown', key, true); w.classList.remove('on'); setTimeout(() => w.remove(), 180); try { AudioSys.sfx('close'); } catch (e) {} };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } };
  document.addEventListener('keydown', key, true);
  w.querySelector('.us-x').onclick = close; w.querySelector('.us-ok').onclick = close;
  const nx = w.querySelector('.us-next'); if (nx) nx.onclick = () => { document.removeEventListener('keydown', key, true); w.remove(); openConceptSheet(name, k + 1); };
  w.onclick = e => { if (e.target === w) close(); };
}
const _csi = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CS_IC = {
  book: _csi('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
  q: _csi('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>'),
  s: _csi('<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
  x: _csi('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'),
  calc: _csi('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01"/><path d="M12 11h.01"/><path d="M16 11h.01"/><path d="M8 15h.01"/><path d="M12 15h.01"/><path d="M16 15h.01"/><path d="M8 19h.01"/><path d="M12 19h4"/>')
};

// ---------------- 계산기 ----------------
function isNumAns(q) {
  if (!q || q.concept) return false;
  if (typeof q.num === 'number') return true;
  const a = String(q.a).trim().replace(/^(약|≈)\s*/, '');
  return /^[−\-+]?\d[\d,]*(\.\d+)?\s*[%a-zA-Z가-힣²]{0,4}$/.test(a) || [q.a].concat(q.w || []).every(x => /^(약\s*|≈\s*)?[−\-+]?\d/.test(String(x).trim()));
}
const CALC = { expr: '', ans: 0, last: null, _key: null };
// 계산기 입력은 「다른 문제」가 나올 때만 비운다 (자세한 풀이 · 공식 힌트를 눌러 대화창이 다시 그려져도 그대로)
function calcResetFor(q) { const k = q ? String(q.id || q.q || '') : ''; if (CALC._key !== k) { CALC.expr = ''; CALC._key = k; } }
function calcEval(src) {
  const s = src.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
  let i = 0;
  const peek = () => s[i], eat = ch => { if (s[i] === ch) { i++; return true; } return false; };
  const num = () => { const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (!m) return null; i += m[0].length; return parseFloat(m[0]); };
  const fact = n => { if (n < 0 || n !== Math.floor(n) || n > 170) throw 0; let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; };
  function primary() {
    if (eat('(')) { const v = expr(); eat(')'); return v; }
    if (eat('√')) return Math.sqrt(unaryNoSign());
    if (eat('π')) return Math.PI;
    if (s.startsWith('Ans', i)) { i += 3; return CALC.ans; }
    const v = num(); if (v === null) throw 0; return v;
  }
  function postfix() { let v = primary(); for (;;) { if (eat('!')) v = fact(v); else if (eat('%')) v = v / 100; else if (eat('²')) v = v * v; else break; } return v; }
  function unaryNoSign() { return postfix(); }
  function power() { const b = postfix(); if (eat('^')) return Math.pow(b, unary()); return b; }
  function unary() { if (eat('-')) return -unary(); if (eat('+')) return unary(); return power(); }
  function term() {
    let v = unary();
    for (;;) {
      if (eat('*')) v *= unary(); else if (eat('/')) v /= unary();
      else if (peek() && /[(\d.√π]|A/.test(peek())) v *= unary(); // 2(3+4), 2π 같은 곱셈 생략
      else break;
    }
    return v;
  }
  function expr() { let v = term(); for (;;) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else break; } return v; }
  const v = expr(); if (i < s.length) throw 0;
  return v;
}
const calcFmt = v => { if (!isFinite(v)) return '정의 안 됨'; const r = Math.abs(v) >= 1e9 || (Math.abs(v) < 1e-6 && v !== 0) ? v.toExponential(4) : String(+v.toPrecision(10)); return r; };
function calcHTML() {
  const K = [['C', 'fn'], ['⌫', 'fn'], ['(', 'op'], [')', 'op'], ['÷', 'op'],
    ['√', 'op'], ['x²', 'op'], ['^', 'op'], ['π', 'op'], ['×', 'op'],
    ['7'], ['8'], ['9'], ['!', 'op'], ['−', 'op'],
    ['4'], ['5'], ['6'], ['%', 'op'], ['+', 'op'],
    ['1'], ['2'], ['3'], ['Ans', 'op'], ['=', 'eq'],
    ['0', 'wide'], ['.'], ['±', 'fn']];
  return `<div class="cc-h"><span class="cc-ic">${CS_IC.calc}</span><b>계산기</b><button class="cc-hide" title="계산기 접기/펼치기" aria-expanded="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg></button></div>
  <div class="cc-screen"><textarea class="cc-in" rows="1" spellcheck="false" autocomplete="off" placeholder="식을 누르거나 입력" aria-label="계산식"></textarea><div class="cc-out">0</div></div>
  <div class="cc-z"><span>z값</span><button data-k="1.645">1.645</button><button data-k="1.96">1.96</button><button data-k="2.576">2.576</button></div>
  <div class="cc-keys">${K.map(([k, c]) => `<button class="cc-k ${c || 'n'}" data-k="${k}">${k}</button>`).join('')}</div>
  <button class="cc-put">계산 결과를 답칸에 넣기</button>`;
}
function calcMount() {
  let el = document.getElementById('dlg-calc');
  if (!el) {
    el = document.createElement('div'); el.id = 'dlg-calc'; el.innerHTML = calcHTML();
    document.getElementById('dlg').appendChild(el);
    const inp = el.querySelector('.cc-in'), out = el.querySelector('.cc-out');
    // 커서 위치 기억: 식 중간을 눌러 커서를 옮긴 뒤 버튼을 누르면 그 자리에 들어간다
    let selA = null, selB = null;                 // null = 맨 끝
    const remember = () => { if (document.activeElement !== inp) return; selA = inp.selectionStart; selB = inp.selectionEnd; if (selA === inp.value.length && selB === selA) selA = selB = null; };
    ['select', 'keyup', 'click', 'input', 'focus', 'pointerup'].forEach(ev => inp.addEventListener(ev, () => setTimeout(remember, 0)));
    // 휴대폰: 입력칸을 눌러도 키보드가 올라오지 않게 (커서만 옮기고 입력은 계산기 버튼으로)
    if (matchMedia('(pointer: coarse)').matches) inp.inputMode = 'none';
    // 식이 길어지면 줄을 바꿔 입력칸이 세로로 늘어난다
    const grow = () => { inp.style.height = 'auto'; inp.style.height = Math.min(inp.scrollHeight, 120) + 'px'; };
    const show = (caret) => {
      inp.value = CALC.expr; grow();
      if (caret !== undefined) { const c = Math.max(0, Math.min(CALC.expr.length, caret)); selA = selB = c === CALC.expr.length ? null : c; try { inp.setSelectionRange(c, c); } catch (e) {} if (document.activeElement === inp) { /* 커서가 보이도록 */ } }
      let v = null; try { if (CALC.expr.trim()) v = calcEval(CALC.expr); } catch (e) {}
      out.textContent = CALC.expr.trim() ? (v === null ? '…' : '= ' + calcFmt(v)) : '0'; out.classList.toggle('err', v === null && !!CALC.expr.trim()); CALC.last = v; markMatch(v);
    };
    const press = k => {
      try { AudioSys.sfx('blip'); } catch (e) {}
      const t = CALC.expr, a = selA === null ? t.length : Math.min(selA, t.length), b = selB === null ? t.length : Math.min(Math.max(selB, a), t.length);
      if (k === 'C') { CALC.expr = ''; return show(0); }
      if (k === '=') { if (CALC.last !== null && isFinite(CALC.last)) { CALC.ans = CALC.last; CALC.expr = calcFmt(CALC.last); } return show(CALC.expr.length); }
      if (k === '±') { CALC.expr = /^−\(.*\)$/.test(t) ? t.slice(2, -1) : t ? `−(${t})` : '−'; return show(CALC.expr.length); }
      if (k === '⌫') {
        if (b > a) { CALC.expr = t.slice(0, a) + t.slice(b); return show(a); }
        if (a === 0) return show(0);
        const n = t.slice(0, a).endsWith('Ans') ? 3 : 1;
        CALC.expr = t.slice(0, a - n) + t.slice(a); return show(a - n);
      }
      const ins = k === 'x²' ? '²' : k;
      CALC.expr = t.slice(0, a) + ins + t.slice(b);
      show(a + ins.length);
    };
    el.querySelectorAll('[data-k]').forEach(b => {
      // 버튼을 눌러도 입력칸 커서(포커스)가 사라지지 않게
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (document.activeElement !== inp) { try { inp.focus({ preventScroll: true }); const c = selA === null ? inp.value.length : selA; inp.setSelectionRange(c, selB === null ? c : selB); } catch (err) {} } });
      b.onclick = () => press(b.dataset.k);
    });
    // 글자로 쓴 기호를 바꿔 줌: 루트 → √, 파이 → π, 제곱 → ² (sqrt · pi 도)
    const WORDS = [[/루트|sqrt/gi, '√'], [/파이|pi/gi, 'π'], [/제곱/g, '²'], [/곱하기/g, '×'], [/나누기/g, '÷'], [/더하기/g, '+'], [/빼기/g, '−']];
    const normalize = () => {
      let v = inp.value, c = inp.selectionStart;
      for (const [re, to] of WORDS) v = v.replace(re, (m, off) => { if (off < c) c -= m.length - to.length; return to; });
      if (v !== inp.value) { inp.value = v; try { inp.setSelectionRange(c, c); } catch (e) {} }
    };
    inp.addEventListener('compositionend', () => setTimeout(() => { normalize(); CALC.expr = inp.value; selA = inp.selectionStart; selB = inp.selectionEnd; show(); }, 0));
    inp.oninput = e => { if (!(e && e.isComposing)) normalize(); grow(); CALC.expr = inp.value; selA = inp.selectionStart; selB = inp.selectionEnd; show(); };
    inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); press('='); } if (e.key === 'Escape') inp.blur(); };
    el.querySelector('.cc-put').onclick = () => { if (CALC.last === null || !isFinite(CALC.last)) return; const di = document.getElementById('dlg-input'); if (di) { di.value = calcFmt(+CALC.last.toPrecision(4)); di.focus(); } try { AudioSys.sfx('select'); } catch (e) {} };
    const toggle = () => { const open = !el.classList.contains('collapsed'); try { localStorage.setItem(window.innerWidth <= 760 || window.innerHeight <= 560 ? 'belesta_calc2_m' : 'belesta_calc2', open ? '0' : '1'); } catch (e) {} el.classList.toggle('collapsed', open); try { document.getElementById('dlg').classList.toggle('calc-open', !el.classList.contains('collapsed')); } catch (e) {} el.querySelector('.cc-hide').setAttribute('aria-expanded', open ? 'false' : 'true'); try { AudioSys.sfx('blip'); } catch (e) {} if (typeof fitDlg === 'function') fitDlg(); };
    el.querySelector('.cc-h').onclick = e => { if (e.target.closest('.cc-hide') || e.target === el.querySelector('.cc-h') || e.target.closest('b, .cc-ic')) toggle(); };
    el._show = show;
  }
  return el;
}
// 계산 결과와 가까운 선택지를 살짝 표시
function markMatch(v) {
  document.querySelectorAll('#dlg-choices .choice').forEach(b => b.classList.remove('calc-match'));
  if (v === null || !isFinite(v)) return;
  const box = document.getElementById('dlg-choices'); if (!box || !box._choices) return;
  box._choices.forEach((c, i) => { const n = parseFloat(String(c.t).replace(/−/g, '-').replace(/[^\d.\-]/g, '')); if (isFinite(n) && Math.abs(n - v) <= Math.max(.005, Math.abs(n) * .006)) { const b = box.children[i]; if (b) b.classList.add('calc-match'); } });
}
// openTurn 마지막에 불린다: 계산 문제면 계산기, 개념 문제면 「개념 예제」 버튼
function quizToolsSync(turn) {
  const d = document.getElementById('dlg'); if (!d) return;
  const q = turn && turn.isQuiz && turn.help && turn.help.q;
  const numQ = !!(q && isNumAns(q));
  // 작은 화면(휴대폰)에서는 기본으로 접어 두고, 펼치면 대사창 위에 떠 있게 (상황 묘사를 가리지 않게)
  const small = window.innerWidth <= 760 || window.innerHeight <= 560, KEY = small ? 'belesta_calc2_m' : 'belesta_calc2';
  let want = true; try { const v = localStorage.getItem(KEY); if (v != null) want = v !== '0'; } catch (e) {}
  const el = numQ ? calcMount() : document.getElementById('dlg-calc');
  d.classList.toggle('with-calc', numQ);
  d.classList.toggle('calc-open', numQ && want);
  if (el) { el.style.display = numQ ? '' : 'none'; el.classList.toggle('collapsed', !want); const hb = el.querySelector('.cc-hide'); if (hb) hb.setAttribute('aria-expanded', want ? 'true' : 'false'); if (numQ) { calcResetFor(q); el._show(); } }
  // 도구 줄 버튼
  const help = document.getElementById('dlg-help'); if (!help) return;
  if (q && q.concept && !help.querySelector('.cex')) { const b = document.createElement('button'); b.className = 'tool cex'; b.innerHTML = toolBtnHTML('ex', '개념 예제', '문제 · 풀이'); b.onclick = () => openConceptSheet(q.concept); help.insertBefore(b, help.firstChild); }
  if (typeof fitDlg === 'function') fitDlg();
}
if (typeof TOOL_IC !== 'undefined') {
  TOOL_IC.calc = '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 11h.01"/><path d="M12 11h.01"/><path d="M16 11h.01"/><path d="M8 15h.01"/><path d="M12 15h.01"/><path d="M16 15h.01"/>';
  TOOL_IC.ex = '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/><path d="M6 8h2"/><path d="M6 12h2"/><path d="M16 8h2"/><path d="M16 12h2"/>';
}
