/* =========================================================================
 * 벨레스타 연대기 — 오늘의 날 연출 · 환각의 날 · 예지 자판기 (dayfx.js)
 *  · 날이 바뀌면: 어제의 날이 「끝나는」 카드 → 오늘의 날이 「시작되는」 카드 (날마다 색 · 아이콘 · 문구가 다르다)
 *  · 👁 환각의 날: 사람이 아무도 없고, 건물은 부서져 있고, 바닥엔 피가 흥건하다. 하루 종일 화면이 붉다.
 *      모든 글자가 깨지고, 일러스트엔 노이즈가 낀다. 잠을 자고 일어나면(다음 날) 모두 원래대로.
 *      다음 날 마을 사람들은 아무 일도 없었다고 한다. (dayevents.js 의 아침 알림)
 *  · 🔮 예지 자판기: 광장 분수 옆. 동전을 넣고 「내일이 무슨 날이 될지」 고른다. 오늘을 평범하게 되돌리는 버튼도 있다.
 *  ※ 인물 그림은 새로 그리지 않는다. 자판기 · 핏자국 · 균열은 사물/바닥 도트.
 * ========================================================================= */
'use strict';
(function () {
  const D = () => window.DAY_DEFS || {};
  const cur = () => (S && S.dayEv && S.dayEv.id) || 'none';
  const isH = () => !!(S && cur() === 'halluc' && !titleOn());
  const titleOn = () => { const t = document.getElementById('title'); return !!(t && t.classList.contains('open')); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const THEME = { none: ['#ffe9a8', '#f0b43a'], cabbage: ['#c8f0a0', '#4aa84a'], party: ['#ffc8e0', '#e84a8a'], festival: ['#fff0a0', '#e8903a'], meteor: ['#8aa0ff', '#2a2a6a'], pigeon: ['#e0e4ec', '#7a8aa0'], rain: ['#a8d0f0', '#3a6aa8'], market: ['#ffe0b0', '#c8783a'], lucky: ['#c8ffb0', '#3a9a4a'], calm: ['#d0f4e0', '#4aa88a'], onsen: ['#ffd8c8', '#d86a4a'], study: ['#e0d4ff', '#6a4ab8'], halluc: ['#3a0006', '#000000'] };
  const ENDLINE = { none: '평범한 하루가 저문다.', cabbage: '양배추들이 밭으로 돌아갔다. 사각사각…', party: '여관의 불이 하나둘 꺼진다.', festival: '노점이 접히고 광장이 조용해진다.', meteor: '마지막 별똥별이 사라졌다.', pigeon: '비둘기들이 둥지로 돌아갔다. 구구.', rain: '빗소리가 멎었다.', market: '떠돌이 상인이 다음 마을로 떠났다.', lucky: '행운이 조용히 등을 돌린다.', calm: '편향단의 소풍이 끝났다. …내일은 조심하자.', onsen: '온천의 김이 잦아든다.', study: '도서관 서가가 다시 잠긴다.', halluc: '…꿈에서 깨어났다. 아직, 312년이 아니다.' };

  // ======================================================================
  // 🎬 날 시작 · 끝 카드
  // ======================================================================
  const CQ = []; let showing = false;
  function queueCards(prev, now, real) {
    if (!real) return;
    if (prev && D()[prev]) CQ.push(['end', prev]);
    if (D()[now]) CQ.push(['start', now]);
  }
  window.DAY_FX = { changed: (prev, now, real) => { queueCards(prev, now, real); applyHalluc(); }, busy: () => showing || CQ.length > 0 };
  function freeToShow() { return S && MAP && typeof started !== 'undefined' && started && !titleOn() && !dlgOpen && !cutOpen && !transitioning && !document.querySelector('.sleep-fade') && !window._tutOpen; }
  setInterval(() => { try { if (!showing && CQ.length && freeToShow()) playCard(CQ.shift()); } catch (e) { showing = false; } }, 300);
  function playCard([kind, id]) {
    const d = D()[id] || {}, th = THEME[id] || THEME.none, c = gameClock();
    showing = true; window._dayCard = true; try { clearHeld(); } catch (e) {}
    const el = document.createElement('div'); el.className = `dcard ${kind} d-${id}`;
    el.style.setProperty('--a', th[0]); el.style.setProperty('--b', th[1]);
    const big = kind === 'start' ? `${c.ord}일째 아침` : '하루의 끝';
    const line = kind === 'start' ? (id === 'halluc' ? '…?' : esc(d.desc || '')) : esc(ENDLINE[id] || '하루가 끝났다.');
    el.innerHTML = `<div class="dc-sky"></div><div class="dc-band"><div class="dc-ic">${d.ic || '🌤'}</div><small>${big}</small><b>${kind === 'start' ? '오늘은 「' + esc(d.n || '') + '」' : '「' + esc(d.n || '') + '」 끝'}</b><p>${line}</p></div>${id === 'halluc' ? '<div class="dc-static"></div>' : ''}${kind === 'start' && id !== 'halluc' ? Array.from({ length: 14 }, (_, i) => `<i class="dc-p" style="--x:${(i * 71) % 100}%;--dl:${(i % 7) * .12}s">${d.ic || '✦'}</i>`).join('') : ''}`;
    document.body.appendChild(el);
    try { AudioSys.sfx(kind === 'start' ? (id === 'halluc' ? 'hit' : 'level') : 'close'); } catch (e) {}
    const dur = kind === 'start' ? 2900 : 2100;
    setTimeout(() => el.classList.add('out'), dur);
    setTimeout(() => { el.remove(); showing = false; window._dayCard = CQ.length > 0; if (!CQ.length) window._dayCard = false; }, dur + 600);
    el.onclick = () => { el.classList.add('out'); };
  }

  // ======================================================================
  // 👁 환각의 날
  // ======================================================================
  function applyHalluc() {
    const on = isH();
    document.body.classList.toggle('halluc', on);
    try { if (window.AudioSys && AudioSys.eerie) AudioSys.eerie(on); } catch (e) {}
    if (on) { emptyActors(); glitchAll(); } else restoreText();
    if (on !== applyHalluc._was && typeof MAP !== 'undefined' && MAP) { const was = applyHalluc._was; applyHalluc._was = on; try { renderMapDirty = true; } catch (e) {} if (was && !on) { try { spawnActors(); } catch (e) {} } } // 깨어나면 사람들이 돌아온다
  }
  setInterval(() => { try { if (S) applyHalluc(); } catch (e) {} }, 1500);
  // 사람이 아무도 없다 (몬스터 · 편향단 · 돌발 인물 포함 전부)
  function emptyActors() { if (typeof ACTORS === 'undefined') return; for (let i = ACTORS.length - 1; i >= 0; i--) { const a = ACTORS[i]; if (a !== PLAYER) ACTORS.splice(i, 1); } }
  if (typeof spawnActors === 'function') { const _sa = spawnActors; window.spawnActors = spawnActors = function () { const r = _sa.apply(this, arguments); try { if (isH()) emptyActors(); } catch (e) {} return r; }; }
  ['maybeRandomEvent', 'maybeBias', 'maybeElsewhere', 'maybeQuizEncounter'].forEach(k => {
    if (typeof window[k] !== 'function') return; const f = window[k];
    window[k] = function () { if (isH()) return false; return f.apply(this, arguments); };
    try { if (k === 'maybeRandomEvent') maybeRandomEvent = window[k]; if (k === 'maybeBias') maybeBias = window[k]; if (k === 'maybeQuizEncounter') maybeQuizEncounter = window[k]; } catch (e) {}
  });
  // 이날은 아무도 만나지 않는다: 사람이 나오는 대화 · 컷씬은 열리지 않는다 (꿈 이야기 장면만 예외)
  if (typeof openTurn === 'function') { const _ot = openTurn; window.openTurn = openTurn = function (t) {
    // 이날은 잠(침대) · 예지 자판기 · 꿈 이야기 말고는 아무것도 할 수 없다: 편지 · 표지판 · 상자 · 문제 · 퀘스트 모두 「읽을 수 없다」
    try { if (isH() && t && !t.hzKeep && !t.isDeath && !t._vm && !t._bed && t.obj !== 'bed' && !(t.who && NPCS[t.who])) {
      const k = t.isQuiz ? '문제가 적힌 종이' : (t.title || '무언가');
      return _ot.call(this, { obj: t.obj || 'scroll', title: String(k).slice(0, 24), sub: '읽을 수 없다', noIgnore: true,
        desc: '글자가 꿈틀거리며 번진다. 아무리 들여다봐도 읽을 수 없다.\n손을 대자 종이도, 자물쇠도, 문고리도 모래처럼 흩어졌다가 제자리로 돌아온다.\n\n<span class="ex">오늘은 아무것도 할 수 없을 것 같다. 침대에서 잠들면 깨어날 수 있을 것 같다.</span>',
        choices: [{ t: '물러선다', run: () => null }] });
    } } catch (e) {}
    try { if (isH() && t && !t.hzKeep && !t.isDeath && t.who && NPCS[t.who] && !NPCS[t.who].monster) {
      // 사람 대신 「아무도 없다」 창 (부른 쪽이 창을 기다리다 멈추지 않게, 창은 열고 닫히게 한다)
      try { EVT = null; window._evtLock = 0; } catch (e) {}
      return _ot.call(this, { obj: 'candle', title: '…', sub: '아무도 없다', hzKeep: true, noIgnore: true, desc: '누군가 부른 것 같아 돌아보았다.\n…아무도 없다. 바닥의 붉은 자국만 조금 더 번져 있다.', choices: [{ t: '…', run: () => null }] });
    } } catch (e) {}
    return _ot.apply(this, arguments); }; }
  // 혹시 멈춘 상태가 남으면 풀어 준다 (창이 없는데 이벤트 잠금이 걸려 있을 때)
  let stuckT = 0;
  setInterval(() => { try { if (!isH() || dlgOpen || cutOpen || transitioning || panelOpen) { stuckT = 0; return; } if ((typeof EVT !== 'undefined' && EVT) || (window._evtLock || 0) > Date.now() + 4000) { if (++stuckT > 3) { EVT = null; window._evtLock = 0; stuckT = 0; } } else stuckT = 0; } catch (e) {} }, 1000);
  if (typeof playCut === 'function') { const _pc = playCut; window.playCut = playCut = function () { if (isH()) return; return _pc.apply(this, arguments); }; }
  // 이날이 지날 때까지 퀘스트는 진행되지 않는다 (제3막 「붉은 꿈」만 예외)
  ['setQ', 'doneQ'].forEach(k => { if (typeof window[k] !== 'function') return; const f = window[k]; const w = function (id) { if (isH() && id !== 'main3') return null; return f.apply(this, arguments); }; window[k] = w; try { if (k === 'setQ') setQ = w; else doneQ = w; } catch (e) {} });
  // 침대는 쓸 수 있다 (여관 침대도 주인 없이 그냥 잔다)
  if (typeof restTurn === 'function') { const _rt = restTurn; window.restTurn = restTurn = function () { if (isH()) { const t = simple('침대', 'bed', '여관에 아무도 없다. 주인 없는 침대가 정돈된 채 놓여 있다. 이불이 차갑다.', [{ t: '푹 자고 아침에 일어난다', tag: '🌅 꿈에서 깨기', run: () => sleepTillMorning(true) }, { t: '그만둔다', run: () => null }]); t._bed = true; return t; } return _rt.apply(this, arguments); }; }
  // 퀘스트 글자는 깨지지 않게 (진행은 해야 하니까)
  if (typeof openPanel === 'function') { const _op = openPanel; window.openPanel = openPanel = function (kind) { const b = document.getElementById('panel-body'); if (b) b.classList.toggle('hz-keep', kind === 'quest'); const r = _op.apply(this, arguments); return r; }; }
  // 무너진 건물 · 피 웅덩이: 지도 그림 위에 덧칠
  if (typeof renderMapLayer === 'function') {
    const _rl = renderMapLayer;
    renderMapLayer = window.renderMapLayer = function (map) {
      const cv = _rl.apply(this, arguments);
      try { if (isH() && map && !map._clip && /^(town|forest|interior)$/.test(map.theme)) ruin(cv, map); } catch (e) { console.warn('[halluc]', e); }
      return cv;
    };
  }
  function rnd(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
  function ruin(cv, map) {
    const x = cv.getContext('2d'), r = rnd(map.w * 131 + map.h * 7 + (map.id || '').length * 977);
    const solid = c => typeof SOLID !== 'undefined' && SOLID.has(c);
    for (let ty = 0; ty < map.h; ty++) for (let tx = 0; tx < map.w; tx++) {
      const c = map.g[ty][tx], px = tx * TS, py = ty * TS;
      if (c === '~' || c === 'T' || c === 'l') continue;
      if (!solid(c)) {
        if (r() < .06) {        // 피 웅덩이
          const w = 5 + r() * 9, h = 3 + r() * 4, cx = px + 3 + r() * 10, cy = py + 4 + r() * 8;
          x.fillStyle = 'rgba(90,0,6,.85)'; x.beginPath(); x.ellipse(cx, cy, w, h, r() * 3, 0, 7); x.fill();
          x.fillStyle = 'rgba(150,8,16,.9)'; x.beginPath(); x.ellipse(cx - 1, cy - 1, w * .7, h * .6, 0, 0, 7); x.fill();
          x.fillStyle = 'rgba(220,60,60,.6)'; x.fillRect(Math.round(cx - w * .3), Math.round(cy - h * .3), 2, 1);
          for (let k = 0; k < 4; k++) { x.fillStyle = 'rgba(120,0,10,.85)'; x.fillRect(Math.round(cx + (r() - .5) * w * 3), Math.round(cy + (r() - .5) * h * 3), 1 + (r() * 2 | 0), 1); }
        } else if (r() < .05) { // 끌린 핏자국
          x.fillStyle = 'rgba(110,0,8,.7)'; const len = 8 + r() * 14; for (let k = 0; k < len; k++) x.fillRect(Math.round(px + 2 + k), Math.round(py + 8 + Math.sin(k / 3) * 2), 1, 2);
        } else if (r() < .05) { // 잔해
          x.fillStyle = '#3a3238'; for (let k = 0; k < 5; k++) x.fillRect(Math.round(px + r() * 14), Math.round(py + r() * 14), 2, 2);
        }
      } else if (r() < .22) {   // 부서진 벽 · 지붕: 균열과 구멍
        x.fillStyle = 'rgba(10,4,6,.9)';
        let cx = px + r() * 16, cy = py; for (let k = 0; k < 14; k++) { x.fillRect(Math.round(cx), Math.round(cy), 1, 1); cx += (r() - .5) * 3; cy += 1.2; }
        if (r() < .45) { x.fillStyle = '#08030a'; x.beginPath(); x.moveTo(px + 3, py + 5); x.lineTo(px + 12, py + 3); x.lineTo(px + 14, py + 11); x.lineTo(px + 7, py + 14); x.lineTo(px + 2, py + 10); x.closePath(); x.fill(); x.fillStyle = 'rgba(120,0,10,.5)'; x.fillRect(px + 5, py + 12, 2, 4); }
        if (r() < .3) { x.fillStyle = 'rgba(30,10,12,.55)'; x.fillRect(px, py, 16, 16); }
      }
    }
    // 전체를 붉고 어둡게
    x.fillStyle = 'rgba(70,0,8,.28)'; x.fillRect(0, 0, cv.width, cv.height);
  }
  // 모든 글자가 깨진다 (원래 글자는 기억해 두었다가 깨어나면 되돌린다)
  const ORIG = new Map(); let obs = null;
  const JUNK = '▓▒░█#@%&?!ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣ뷁궯쀍똟';
  const MARKS = ['̶', '̴', '̷', '̸', '̕', '̡', '̢'];
  function glitch(t) {
    let out = '', h = 7;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i]; h = (h * 31 + ch.charCodeAt(0) + i) >>> 0;
      if (/\s/.test(ch)) { out += ch; continue; }
      const v = h % 100;
      if (v < 26) out += JUNK[(h >>> 8) % JUNK.length];
      else if (v < 34) out += ch + ch;   // 더듬거리듯 겹친 글자
      else out += ch;
    }
    return out;
  }
  const SKIP = 'SCRIPT,STYLE,TEXTAREA,INPUT,OPTION,CANVAS,svg';
  function okNode(n) { const p = n.parentElement; if (!p) return false; if (SKIP.includes(p.tagName)) return false; if (p.closest('.dcard,#title,#loading,.tst-more,.hz-keep,#phone,.ph-pop,.noti-pop,#hud .icons,#hud .locbox,.fs-goal,.choice.quest,[data-kind="quest"]')) return false;
    if (/^\s*[📜📍🗺✅🎯]/u.test((p.closest('.tst') || p).textContent || '')) return false; return !!n.data.trim(); }
  function gNode(n) {
    if (!okNode(n)) return;
    const prev = ORIG.get(n);
    if (prev && prev.g === n.data) return;            // 이미 깨진 그대로
    const orig = prev ? (n.data.startsWith(prev.g) ? prev.o + n.data.slice(prev.g.length) : n.data) : n.data;
    const g = glitch(orig); ORIG.set(n, { o: orig, g }); n.data = g;
  }
  function walk(root) { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; const list = []; while ((n = w.nextNode())) list.push(n); list.forEach(gNode); }
  function glitchAll() {
    if (!obs) {
      walk(document.body);
      obs = new MutationObserver(ms => { if (!isH()) return; for (const m of ms) { if (m.type === 'characterData') gNode(m.target); else m.addedNodes.forEach(a => { if (a.nodeType === 3) gNode(a); else if (a.nodeType === 1) walk(a); }); } });
      obs.observe(document.body, { subtree: true, childList: true, characterData: true });
    }
  }
  function restoreText() {
    if (obs) { obs.disconnect(); obs = null; }
    if (!ORIG.size) return;
    ORIG.forEach((v, n) => { try { if (n.isConnected && n.data === v.g) n.data = v.o; } catch (e) {} });
    ORIG.clear();
  }
  // 벨스타그램 · 메신저 알림도 오지 않는다 (사람이 없으니까)
  // (messenger.js 의 blocked() 가 todayEvent 를 본다)

  // ======================================================================
  // 🔮 예지 자판기 (광장 분수 옆)
  // ======================================================================
  let VM = null;
  function placeVM() {
    if (VM || typeof MAPS === 'undefined' || !MAPS.town) return;
    const m = MAPS.town, solid = c => SOLID.has(c);
    const free = (x, y) => m.g[y] && m.g[y][x] && !solid(m.g[y][x]) && !'D^v'.includes(m.g[y][x]);
    const cands = [];
    for (let r = 3; r <= 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const x = m.cx + dx, y = m.cy + dy;
      if (!free(x, y) || !free(x, y + 1) || !free(x - 1, y) || !free(x + 1, y) || !free(x, y - 1)) continue;
      if ((m.npcs || []).some(n => n.x === x && n.y === y)) continue;
      cands.push([x, y, Math.abs(dx - 4) + Math.abs(dy)]);
    }
    cands.sort((a, b) => a[2] - b[2]);
    if (!cands.length) return;
    VM = { x: cands[0][0], y: cands[0][1] };
    if (Array.isArray(m.g[VM.y])) m.g[VM.y][VM.x] = 'K'; else m.g[VM.y] = m.g[VM.y].slice(0, VM.x) + 'K' + m.g[VM.y].slice(VM.x + 1);
    (m.labels = m.labels || []).push({ x: VM.x, y: VM.y - 2, text: '🔮 예지 자판기' });
  }
  if (typeof loadMap === 'function') { const _lm = loadMap; window.loadMap = loadMap = function () { try { placeVM(); } catch (e) {} return _lm.apply(this, arguments); }; }
  // 자판기 그림 (도트, 16×28)
  let VMC = null;
  function vmCanvas() {
    if (VMC) return VMC;
    const c = document.createElement('canvas'); c.width = 16; c.height = 28; const x = c.getContext('2d');
    const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
    R(1, 2, 14, 26, '#1a0e22'); R(2, 3, 12, 24, '#6a3ab8'); R(2, 3, 12, 2, '#9a6ae8'); R(13, 5, 1, 22, '#4a2a88');
    R(3, 6, 10, 9, '#120a1e'); R(4, 7, 8, 7, '#2a1a4a');                 // 유리창
    x.fillStyle = '#c8a0ff'; x.beginPath(); x.arc(8, 10.5, 3, 0, 7); x.fill(); R(7, 9, 1, 1, '#ffffff'); R(6, 13, 4, 1, '#ffe14a'); // 수정 구슬
    R(3, 16, 10, 2, '#ffe14a'); R(4, 16, 8, 1, '#fff6a0');                // 「예지」 간판
    R(4, 19, 3, 3, '#e84a8a'); R(9, 19, 3, 3, '#4ae8c8');                 // 버튼
    R(6, 23, 4, 1, '#0a0410'); R(5, 25, 6, 2, '#120a1e');                 // 동전 투입구 · 배출구
    R(0, 27, 16, 1, 'rgba(0,0,0,.35)');
    return (VMC = c);
  }
  function drawVM(ctx, t) {
    if (!VM || !MAP || MAP.id !== 'town') return;
    const px = VM.x * TS, py = VM.y * TS + 16 - 28;
    ctx.drawImage(vmCanvas(), px, py);
    const gl = .35 + .25 * Math.sin(t / 300); ctx.fillStyle = `rgba(200,160,255,${gl})`; ctx.fillRect(px + 5, py + 8, 6, 5);
    if (Math.floor(t / 700) % 2) { ctx.fillStyle = '#fff6a0'; ctx.fillRect(px + 14, py + 1, 1, 3); ctx.fillRect(px + 13, py + 2, 3, 1); }
  }
  const hookFront = () => { const base = window.drawFrontLayer; if (base && base._vm) return; const f = function (ctx, t) { if (typeof base === 'function') base.apply(this, arguments); try { if (VM && PLAYER && PLAYER.y < VM.y) drawVM(ctx, t); } catch (e) {} }; /* 주인공이 자판기 뒤에 있을 때만 앞에 덧그림 */ f._vm = true; window.drawFrontLayer = f; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(hookFront, 50)); else setTimeout(hookFront, 50);
  setInterval(() => { try { if (window.drawFrontLayer && !window.drawFrontLayer._vm) hookFront(); } catch (e) {} }, 2000);

  // 땅 위(사람보다 먼저) 그리기
  if (typeof drawPuzzles === 'function') { const _dp = drawPuzzles; drawPuzzles = window.drawPuzzles = function (ctx, t) { const r = _dp.apply(this, arguments); try { drawVM(ctx, t); } catch (e) {} return r; }; }
  const PRICE = 20, RESET = 30;
  function vmTurn(page) {
    page = page || 0;
    const d = D(), nx = S.dayNext && d[S.dayNext];
    const ids = Object.keys(d);
    return { _vm: true, obj: 'crystal', svg: typeof window.pixHTML === 'function' ? window.pixHTML('crystal', '예지 자판기') : undefined, title: '🔮 예지 자판기', sub: `동전 ${PRICE}G · 내일을 고르세요`, noIgnore: true, many: true,
      desc: `보라색 자판기가 웅웅 울린다. 유리창 속 수정 구슬이 빙글빙글 돈다.\n「띠링♪ 내일의 운명을 판매합니다. 1회 ${PRICE}G. 환불 불가. 부작용: 내일이 옴.」\n${nx ? `\n<span class="ex">📌 이미 예약된 내일: ${nx.ic} ${esc(nx.n)}</span>` : ''}${cur() !== 'none' && cur() !== 'halluc' ? `\n<span class="ex">🔄 「오늘 되감기」(${RESET}G): 오늘을 평범한 하루로 바꾼다.</span>` : ''}\n<span class="ex">💰 가진 돈: ${S.gold}G</span>`,
      // 선택지는 한 화면에 4개씩 (다음 목록으로 넘겨 본다)
      choices: ids.slice(page * 4, page * 4 + 4).map(k => ({ t: `${d[k].ic} 내일은 「${d[k].n}」`, tag: `${PRICE}G`, run: () => buy(k) }))
        .concat([{ t: `▶ 다른 날 보기 (${page + 1}/${Math.ceil(ids.length / 4)})`, kind: 'normal', run: () => vmTurn((page + 1) % Math.ceil(ids.length / 4)) }])
        .concat(cur() !== 'none' && cur() !== 'halluc' ? [{ t: '🔄 오늘 되감기 (오늘을 평범하게)', tag: `${RESET}G`, run: rewind }] : [{ t: '그만둔다', kind: 'ignore', run: () => null }]) };
  }
  function buy(k) {
    const d = D()[k];
    if (S.gold < PRICE) return { _vm: true, obj: 'crystal', title: '🔮 예지 자판기', noIgnore: true, desc: '「띠링… 잔액이 부족합니다. 운명은 외상이 안 됩니다.」', choices: [{ t: '돌아선다', run: () => null }] };
    S.gold -= PRICE; try { syncHUD(); } catch (e) {}
    S.dayNext = k; try { save(); AudioSys.sfx('coin'); } catch (e) {}
    const odd = k === 'halluc' ? '\n자판기 화면이 잠깐 붉게 번쩍였다. 「…정말요? 그날은 소문이 아닙니다. 312년의 하루를 빌려 오는 겁니다.」라는 글자가 스쳐 지나갔다.' : '';
    return { _vm: true, obj: 'crystal', title: '🔮 예지 완료', noIgnore: true, desc: `덜컹! 배출구에서 작은 캡슐이 굴러 나온다. 안에 쪽지가 들어 있다.\n\n<b>「내일은 ${d.ic} ${esc(d.n)}」</b>${odd}\n\n<span class="ex">💡 다음 날 아침 6시에 그날이 된다. (자고 일어나도 된다)</span>`, choices: [{ t: '캡슐을 주머니에 넣는다', run: () => null }] };
  }
  function rewind() {
    if (cur() === 'halluc') return { _vm: true, obj: 'crystal', title: '🔮 예지 자판기', noIgnore: true, desc: '「띠…링…」 화면에 붉은 글자가 번진다. 「이 날은 되감을 수 없습니다. 시간이 멈춰 있습니다. 침대에서 잠드세요.」', choices: [{ t: '물러선다', run: () => null }] };
    if (S.gold < RESET) return { _vm: true, obj: 'crystal', title: '🔮 예지 자판기', noIgnore: true, desc: '「잔액 부족. 시간은 비쌉니다.」', choices: [{ t: '돌아선다', run: () => null }] };
    const was = cur(); S.gold -= RESET; try { syncHUD(); } catch (e) {}
    S.dayEv.id = 'none'; S.dayEv.told = true; try { save(); } catch (e) {}
    CQ.push(['end', was]); CQ.push(['start', 'none']);
    setTimeout(() => { try { applyHalluc(); renderMapDirty = true; if (typeof spawnActors === 'function' && MAP) loadMap(MAP.id, PLAYER.x, PLAYER.y); } catch (e) {} }, 300);
    return null;
  }
  if (typeof puzzleInteract === 'function') {
    const _pi = puzzleInteract;
    window.puzzleInteract = puzzleInteract = function () {
      try { if (VM && MAP && MAP.id === 'town') { const [fx, fy] = frontTile(); if (fx === VM.x && fy === VM.y) { try { AudioSys.sfx('select'); } catch (e) {} openTurn(vmTurn()); return true; } } } catch (e) { console.warn(e); }
      return _pi.apply(this, arguments);
    };
  }
  window.PROPHECY_VM = { pos: () => VM, open: () => openTurn(vmTurn()) };

  // ======================================================================
  // 스타일
  // ======================================================================
  const NOISE = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const im = x.createImageData(64, 64); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255 | 0; im.data[i] = v; im.data[i + 1] = v * .4; im.data[i + 2] = v * .4; im.data[i + 3] = Math.random() < .5 ? 120 : 0; } x.putImageData(im, 0, 0); return c.toDataURL(); })();
  const st = document.createElement('style');
  st.textContent = `
  .dcard { position: fixed; inset: 0; z-index: 95; display: flex; align-items: center; justify-content: center; pointer-events: auto; cursor: pointer; animation: dcIn .5s ease-out both; }
  .dcard.out { animation: dcOut .55s ease-in forwards; }
  @keyframes dcIn { from { opacity: 0; } } @keyframes dcOut { to { opacity: 0; } }
  .dcard .dc-sky { position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 50%, color-mix(in srgb, var(--a) 70%, transparent), color-mix(in srgb, var(--b) 92%, #000 0%) 75%); }
  .dcard.end .dc-sky { background: linear-gradient(180deg, rgba(10,6,20,.2), color-mix(in srgb, var(--b) 55%, #0a0614) 70%); }
  .dcard .dc-band { position: relative; width: 100%; padding: 22px 16px; text-align: center; color: #fff; background: linear-gradient(90deg, transparent, rgba(0,0,0,.45) 20%, rgba(0,0,0,.45) 80%, transparent); box-shadow: 0 2px 0 rgba(255,255,255,.25), 0 -2px 0 rgba(255,255,255,.25); animation: dcBand .6s cubic-bezier(.2,1.2,.4,1) both; font-family: 'Galmuri11', sans-serif; }
  @keyframes dcBand { from { transform: scaleX(0); } }
  .dcard .dc-ic { font-size: clamp(34px, 7vmin, 60px); animation: dcPop .7s .2s cubic-bezier(.2,1.6,.4,1) both; } @keyframes dcPop { from { transform: scale(0) rotate(-30deg); } }
  .dcard small { display: block; font-weight: 800; font-size: clamp(11px, 2vmin, 14px); opacity: .85; letter-spacing: 2px; }
  .dcard b { display: block; font-weight: 900; font-size: clamp(20px, 4.6vmin, 38px); margin: 4px 0 6px; text-shadow: 0 3px 0 rgba(0,0,0,.45); animation: dcTxt .5s .25s steps(5) both; } @keyframes dcTxt { from { opacity: 0; letter-spacing: 12px; } }
  .dcard p { margin: 0 auto; max-width: 640px; font-size: clamp(12px, 2.2vmin, 15px); line-height: 1.6; opacity: .92; animation: dcTxt2 .5s .55s both; } @keyframes dcTxt2 { from { opacity: 0; transform: translateY(6px); } }
  .dcard .dc-p { position: absolute; top: -40px; left: var(--x); font-style: normal; font-size: 22px; animation: dcFall 2.6s var(--dl) linear both; } @keyframes dcFall { to { transform: translateY(110vh) rotate(260deg); } }
  .dcard.end b { color: #ffe9c8; } .dcard.end .dc-ic { filter: grayscale(.5); }
  .dcard.d-halluc .dc-sky { background: #000; } .dcard.d-halluc .dc-band { background: rgba(80,0,8,.6); color: #ff4a4a; } .dcard.d-halluc b { animation: dcShake .12s steps(2) infinite; }
  .dcard.end.d-halluc .dc-sky { background: #fff; animation: dcWake 2.2s ease-out both; } .dcard.end.d-halluc .dc-band { background: rgba(0,0,0,.25); color: #fff; } .dcard.end.d-halluc b { animation: none; }
  @keyframes dcWake { 0% { background: #fff; } 60% { background: #ffe9c8; } 100% { background: rgba(0,0,0,.35); } }
  @keyframes dcShake { 0% { transform: translate(-2px, 1px); } 100% { transform: translate(2px, -1px); } }
  .dcard .dc-static { position: absolute; inset: 0; background: url(${NOISE}); background-size: 128px; opacity: .5; mix-blend-mode: screen; animation: hzNoise .2s steps(3) infinite; }
  /* 👁 환각의 날 */
  body.halluc::after { content: ''; position: fixed; inset: 0; z-index: 6; pointer-events: none; background: radial-gradient(ellipse at 50% 50%, rgba(160,0,10,.22) 30%, rgba(40,0,4,.75) 100%); mix-blend-mode: multiply; animation: hzPulse 4s ease-in-out infinite; }
  body.halluc::before { content: ''; position: fixed; inset: 0; z-index: 7; pointer-events: none; background: repeating-linear-gradient(0deg, rgba(0,0,0,.12) 0 2px, transparent 2px 4px), rgba(200,0,20,.12); }
  @keyframes hzPulse { 50% { opacity: .78; } }
  body.halluc #game { filter: saturate(.6) contrast(1.15) sepia(.35) hue-rotate(-28deg); }
  body.halluc #dlg-portrait, body.halluc .mg-av, body.halluc .tw-por, body.halluc .ig-sf-in, body.halluc #cut-left, body.halluc .dlgpic-wrap { position: relative; }
  body.halluc #dlg-portrait img, body.halluc #dlg-portrait .dlgpic, body.halluc .mg-av > *, body.halluc .ig-sf-in > *, body.halluc #cut-left .cutpic, body.halluc img.ovr { filter: contrast(1.6) saturate(.2) sepia(.5) hue-rotate(-40deg) brightness(.85); animation: hzJit .18s steps(2) infinite; }
  body.halluc #dlg-portrait::after, body.halluc .mg-av::after, body.halluc .ig-sf-in::after, body.halluc #cut-left::after { content: ''; position: absolute; inset: 0; z-index: 3; pointer-events: none; background: url(${NOISE}); background-size: 96px; opacity: .75; mix-blend-mode: screen; animation: hzNoise .16s steps(3) infinite; }
  @keyframes hzNoise { 0% { background-position: 0 0; } 33% { background-position: 37px 19px; } 66% { background-position: -23px 41px; } 100% { background-position: 11px -17px; } }
  @keyframes hzJit { 0% { transform: translate(0,0); } 50% { transform: translate(1px,-1px); clip-path: inset(10% 0 30% 0); } 100% { transform: translate(-1px,1px); } }
  body.halluc #toast .tst, body.halluc #dlg .dlg-box, body.halluc #dlg-desc { text-shadow: 1px 0 rgba(255,0,0,.6), -1px 0 rgba(0,255,255,.35); }
  /* 벨폰(테블릿)은 환각의 날에도 멀쩡히 읽힌다 */
  body.halluc #phone .mg-av > *, body.halluc #phone .ig-sf-in > * { filter: none !important; } body.halluc #phone .mg-av::after, body.halluc #phone .ig-sf-in::after { display: none !important; }
  @media (prefers-reduced-motion: reduce) { body.halluc *, .dcard, .dcard * { animation-duration: .01s !important; animation-iteration-count: 1 !important; } }`;
  document.head.appendChild(st);
})();
