/* battle.js — 일반 모드 전투: 포켓몬스터처럼 기술을 골라 공격을 주고받는 턴제 전투
 *  · 문제(quizTurn)가 나올 자리에 「승부」가 열린다. 이기면 정답, 지면 오답과 같은 결과로 이어진다
 *  · 인장 시험 · 연속 문제(중첩 전투)도 한 판씩 이어진다: after(이김, 문제)를 엔진과 같은 모양으로 부른다
 *    (예전엔 after(이김)만 불러 문제 정보가 없어서 다음 판이나 인장 지급이 멈췄다)
 *  · 레이드처럼 제한 시간이 흐르는 전투는 승부하는 동안 시간이 멈춘다
 *  · 인물 그림은 새로 그리지 않는다: 기존 도트 캐릭터(걷기 스프라이트)만 쓴다
 */
(function () {
  'use strict';
  const isN = () => typeof isNormalMode === 'function' ? isNormalMode() : (typeof S !== 'undefined' && S && S.mode === 'normal');
  const BT = { on: false };
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const sfx = n => { try { AudioSys.sfx(n); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const josa = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b; };

  function enemyURL(who) {
    try { if (who && NPCS[who]) { if (!SPR[who]) SPR[who] = buildSprite(NPCS[who].look); return SPR[who][0][0].toDataURL(); } } catch (e) {}
    try { if (!SPR.__slime) SPR.__slime = buildSprite({ kind: 'slime', cloth: '#7ac84a' }); return SPR.__slime[0][0].toDataURL(); } catch (e) { return ''; }
  }
  function heroURL() { try { return spriteURL(playerLook(), 3, 0, 4); } catch (e) { return ''; } }

  const MOVES = [
    { id: 'slash', n: '베기', ic: '⚔', pw: [6, 8], zone: .2, gold: .06, speed: 1.0, d: '넓은 칸 · 맞히기 쉽다' },
    { id: 'heavy', n: '회심의 일격', ic: '💥', pw: [10, 13], zone: .1, gold: .035, speed: 1.45, d: '좁은 칸 · 세지만 어렵다' },
    { id: 'guard', n: '방어 자세', ic: '🛡', d: '받는 피해를 크게 줄이고 다음 공격 +3' },
    { id: 'potion', n: '회복약', ic: '🧪', d: '체력 10 회복', uses: 2 }
  ];
  const FOE = [
    { n: '몸통박치기', pw: [4, 6], acc: 90 },
    { n: '세게 치기', pw: [7, 9], acc: 65 },
    { n: '노려보기', glare: true }
  ];

  function battle(o, done) {
    if (BT.on) return; BT.on = true;
    window._evtLock = Date.now() + 864e5; try { dlgOpen = true; } catch (e) {} window.BATTLE_BGM = true; try { AudioSys.play('battle', false, true); } catch (e) {} // 승부 중에는 걷기 · 돌발 이벤트 · 다른 대화가 끼어들지 않게
    const who = o.who && NPCS[o.who] ? o.who : null;
    const name = who ? NPCS[who].n : (o.title || '야생 슬라임');
    const me = (S && S.name) || '모험가';
    const tier = Math.max(1, Math.min(3, ((o.ch || 0) % 3) + 1));
    const P = { hp: 30, max: 30, guard: false, bonus: 0, glare: 0, pot: 2 };
    const lv = Math.max(5, (S && S.lv) || (S && S.level) || 5);
    const E = { hp: 16 + tier * 6, max: 16 + tier * 6, lv: lv + tier - 1 };
    const rbI = setInterval(() => { const rb = window._raidRB; if (rb && rb.limitAt) rb.limitAt += 250; }, 250); // 제한 시간 멈춤
    const ov = document.createElement('div'); ov.id = 'pkb';
    ov.innerHTML = `<div class="pk">
      <div class="pk-field">
        <div class="pk-info e"><div class="pk-nm"><b>${esc(name)}</b><small>Lv.${E.lv}</small></div><div class="pk-bar"><em>HP</em><span><i></i></span></div></div>
        <div class="pk-mon e"><img alt="" src="${enemyURL(who)}"><div class="pk-hit"></div></div>
        <div class="pk-mon p"><img alt="" src="${heroURL()}"><div class="pk-hit"></div></div>
        <div class="pk-info p"><div class="pk-nm"><b>${esc(me)}</b><small>Lv.${lv}</small></div><div class="pk-bar"><em>HP</em><span><i></i></span></div><div class="pk-num"></div></div>
      </div>
      <div class="pk-bottom"><div class="pk-msg"></div><div class="pk-menu"></div></div>
    </div>`;
    document.body.appendChild(ov);
    const $ = s => ov.querySelector(s), msg = $('.pk-msg'), menu = $('.pk-menu');
    let sel = 0, busy = true, over = false;

    function bars() {
      const pe = Math.max(0, E.hp / E.max), pp = Math.max(0, P.hp / P.max);
      const col = r => r > .5 ? 'g' : r > .2 ? 'y' : 'r';
      const ei = $('.pk-info.e i'), pi = $('.pk-info.p i');
      ei.style.width = pe * 100 + '%'; ei.className = col(pe); pi.style.width = pp * 100 + '%'; pi.className = col(pp);
      $('.pk-num').textContent = `${Math.max(0, P.hp)} / ${P.max}`;
    }
    function renderMenu() {
      menu.innerHTML = MOVES.map((m, i) => {
        const left = m.id === 'potion' ? P.pot : null, off = left === 0;
        return `<button type="button" class="pk-mv${i === sel ? ' on' : ''}${off ? ' off' : ''}" data-i="${i}" ${off ? 'disabled' : ''}><span class="ic">${m.ic}</span><b>${m.n}</b><small>${left !== null ? `남은 ${left}` : m.zone ? (m.id === 'heavy' ? '타이밍 어려움' : '타이밍 쉬움') : '버티기'}</small></button>`;
      }).join('');
    }
    function setBusy(b) { busy = b; ov.classList.toggle('busy', b); if (!b) { msg.innerHTML = `<b>${esc(me)}</b>${josa(me, '은', '는')} 무엇을 할까?`; renderMenu(); } }
    // 한 줄씩 차례로 보여 준다 (누르면 빨리 넘어감)
    let skip = null;
    function say(text, ms) {
      return new Promise(res => { msg.innerHTML = text; let t = setTimeout(go, ms || 950); function go() { clearTimeout(t); skip = null; res(); } skip = go; });
    }
    const wait = ms => new Promise(r => setTimeout(r, ms));
    function anim(side, cls) { const el = $('.pk-mon.' + side); el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

    // 타이밍 막대: 움직이는 표시가 가운데 금색이면 급소, 초록이면 명중, 그 밖이면 빗나감
    function timing(m) {
      return new Promise(res => {
        menu.innerHTML = `<div class="pk-tm"><div class="pk-bar2"><div class="z g" style="left:${(.5 - m.zone) * 100}%;width:${m.zone * 200}%"></div><div class="z c" style="left:${(.5 - m.gold) * 100}%;width:${m.gold * 200}%"></div><i class="cur"></i></div><button type="button" class="pk-go">${m.ic} 지금! <small>Space · 클릭</small></button></div>`;
        msg.innerHTML = `<b>${esc(me)}</b>의 ${m.n}! 표시가 가운데에 올 때 눌러라!`;
        const cur = menu.querySelector('.cur'); let pos = Math.random() * .3, dir = 1, last = 0, raf = 0, fin = false;
        const sp = m.speed * (1 + (tier - 1) * .15);
        const step = t => { if (fin) return; const dt = last ? Math.min(50, t - last) : 16; last = t; pos += dir * sp * dt / 1000; if (pos > 1) { pos = 1; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } cur.style.left = pos * 100 + '%'; raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step);
        const hit = () => { if (fin) return; fin = true; cancelAnimationFrame(raf); TM.hit = null; const d = Math.abs(pos - .5); { const tm = menu.querySelector('.pk-tm'); if (tm) tm.classList.add('done'); } setTimeout(() => res(d <= m.gold ? 'crit' : d <= m.zone ? 'hit' : 'miss'), 180); };
        TM.hit = hit;
        menu.querySelector('.pk-go').addEventListener('click', e => { e.stopPropagation(); hit(); });
        menu.querySelector('.pk-bar2').addEventListener('pointerdown', e => { e.stopPropagation(); hit(); });
      });
    }
    const TM = { hit: null };
    async function playerTurn(m) {
      if (m.id === 'potion') {
        P.pot--; const h = Math.min(10, P.max - P.hp); P.hp += h; sfx('ok'); bars();
        await say(`<b>${esc(me)}</b>${josa(me, '은', '는')} 회복약을 마셨다! 체력이 ${h} 회복됐다.`); return;
      }
      if (m.id === 'guard') { P.guard = true; P.bonus = 3; sfx('click'); await say(`<b>${esc(me)}</b>${josa(me, '은', '는')} 방어 자세를 취했다!`); return; }
      busy = false; ov.classList.remove('busy'); ov.classList.add('aim');
      const r = await timing(m);
      busy = true; ov.classList.add('busy'); ov.classList.remove('aim'); menu.innerHTML = '';
      anim('p', 'lunge'); await wait(220);
      if (r === 'miss') { sfx('fail'); await say('그러나 빗나갔다!'); P.bonus = 0; return; }
      const crit = r === 'crit';
      let dmg = R(m.pw[0], m.pw[1]) + P.bonus - P.glare; P.bonus = 0; P.glare = 0;
      dmg = Math.max(1, Math.round(dmg * (crit ? 1.5 : 1)));
      E.hp = Math.max(0, E.hp - dmg); sfx('hit'); anim('e', 'hurt'); bars();
      if (crit) await say(m.id === 'heavy' ? '급소에 맞았다! 효과가 굉장했다!' : '급소에 맞았다!', 800);
      else if (m.id === 'heavy') await say('효과가 굉장했다!', 800);
      else await wait(450);
    }
    async function foeTurn() {
      const pool = E.hp < E.max * .4 ? [0, 1, 1, 2] : [0, 0, 1, 2];
      const f = FOE[pool[R(0, pool.length - 1)]];
      await say(`<b>${esc(name)}</b>의 ${f.n}!`, 650);
      anim('e', 'lunge'); await wait(220);
      if (f.glare) { P.glare = 2; sfx('click'); await say(`${esc(me)}의 다음 공격이 약해졌다…`); P.guard = false; return; }
      if (R(1, 100) > f.acc) { await say(`${esc(me)}${josa(me, '은', '는')} 재빨리 피했다!`); P.guard = false; return; }
      let dmg = R(f.pw[0], f.pw[1]) + Math.max(0, tier - 1);
      if (P.guard) dmg = Math.max(1, Math.round(dmg * .3));
      P.hp = Math.max(0, P.hp - dmg); sfx('fail'); anim('p', 'hurt'); ov.classList.remove('shake'); void ov.offsetWidth; ov.classList.add('shake'); bars();
      if (P.guard) await say('방어 자세로 피해를 줄였다!', 800); else await wait(450);
      P.guard = false;
    }
    async function choose(i) {
      if (busy || over) return; const m = MOVES[i]; if (!m || (m.id === 'potion' && P.pot <= 0)) return;
      setBusy(true); menu.innerHTML = '';
      await playerTurn(m);
      if (E.hp <= 0) return finish(true);
      await foeTurn();
      if (P.hp <= 0) return finish(false);
      setBusy(false);
    }
    async function finish(win) {
      over = true;
      if (win) { anim('e', 'faint'); sfx('level'); await say(`<b>${esc(name)}</b>${josa(name, '은', '는')} 쓰러졌다!`, 1000); await say(`<b>${esc(me)}</b>${josa(me, '이', '가')} 승부에서 이겼다!`, 1000); }
      else { anim('p', 'faint'); await say(`<b>${esc(me)}</b>${josa(me, '은', '는')} 눈앞이 깜깜해졌다…`, 1100); }
      close(); done(win);
    }
    function close() {
      BT.on = false; clearInterval(rbI); window._evtLock = 0; window.BATTLE_BGM = false; try { if (!document.querySelector('#dlg.open')) dlgOpen = false; } catch (e) {} document.removeEventListener('keydown', key, true); ov.remove();
    }
    function key(e) {
      if (!BT.on) return;
      const k = e.key;
      if (TM.hit) { if (k === 'Enter' || k === ' ' || k === 'z' || k === 'Z') { e.preventDefault(); e.stopPropagation(); TM.hit(); } return; }
      if (busy) { if (k === 'Enter' || k === ' ' || k === 'z' || k === 'Z') { e.preventDefault(); e.stopPropagation(); if (skip) skip(); } return; }
      if (/^[1-4]$/.test(k)) { e.preventDefault(); e.stopPropagation(); sel = +k - 1; choose(sel); return; }
      if (k === 'Enter' || k === ' ' || k === 'z' || k === 'Z') { e.preventDefault(); e.stopPropagation(); choose(sel); return; }
      let h = true;
      if (false) {}
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') sel = sel % 2 ? sel - 1 : sel;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') sel = sel % 2 ? sel : sel + 1;
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') sel = sel >= 2 ? sel - 2 : sel;
      else if (k === 'ArrowDown' || k === 's' || k === 'S') sel = sel >= 2 ? sel : sel + 2;
      else h = false;
      if (h) { e.preventDefault(); e.stopPropagation(); if (!busy) renderMenu(); }
    }
    menu.addEventListener('click', e => { if (TM.hit) return; const b = e.target.closest('.pk-mv'); if (b) { e.stopPropagation(); sel = +b.dataset.i; choose(sel); } });
    $('.pk-msg').addEventListener('click', e => { e.stopPropagation(); if (busy && skip) skip(); });
    document.addEventListener('keydown', key, true);
    BT.abort = () => { if (!BT.on) return; over = true; close(); };
    bars();
    (async () => {
      await wait(250);
      await say(who ? `<b>${esc(name)}</b>${josa(name, '이', '가')} 승부를 걸어왔다!` : `앗! <b>${esc(name)}</b>${josa(name, '이', '가')} 튀어나왔다!`, 1100);
      setBusy(false);
    })();
  }
  window.pkBattle = battle;
  window.swordCombat = battle;
  window.BATTLE_ABORT = () => { try { BT.abort && BT.abort(); } catch (e) {} };

  // 일반 모드의 문제 자리 → 승부
  if (typeof quizTurn === 'function') {
    const _qt = quizTurn;
    window.quizTurn = quizTurn = function (o) {
      if (!isN()) return _qt.apply(this, arguments);
      o = o || {};
      let q = o.q; try { if (!q) q = pickQuiz(o.ch); } catch (e) {}
      const head = (o.head || '').replace(/\n+$/, '');
      const fin = win => {
        let nt = null;
        try { nt = o.after ? o.after(win, q) : null; } catch (e) { console.warn('[battle] after', e); }
        if (nt && typeof nt === 'object') {
          // 해설 대신 결과 한 줄만 (일반 모드엔 문제 풀이가 없다)
          nt.help = null;
          setTimeout(() => { try { openTurn(nt); } catch (e) { console.warn(e); } }, 60);
        }
      };
      return { who: o.who, obj: o.obj || 'sign', title: o.title, sub: o.sub, svg: o.svg, mood: 'angry', noIgnore: true, _battle: true,
        desc: `${head ? head + '\n' : ''}<b>⚔ 승부가 벌어진다!</b>\n<span class="ex">💡 기술을 고르고, 움직이는 표시가 가운데에 올 때 눌러 공격한다. 금색이면 급소!</span>`,
        choices: [
          { t: '승부한다', tag: '⚔ 전투', run: () => { setTimeout(() => battle(o, fin), 60); return null; } },
          { t: '물러선다', kind: 'ignore', run: () => { try { const nt = o.after ? o.after(false, q) : null; if (nt) nt.help = null; return nt; } catch (e) { console.warn(e); return null; } } }
        ] };
    };
  }

  const st = document.createElement('style'); st.id = 'battle-css';
  st.textContent = `
  #pkb { position: fixed; inset: 0; z-index: 85; display: flex; align-items: center; justify-content: center; background: rgba(6,4,10,.72); padding: max(10px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); font-family: 'Galmuri11', sans-serif; animation: pkIn .35s ease-out both; }
  @keyframes pkIn { from { opacity: 0; } }
  #pkb * { border-radius: 0 !important; box-sizing: border-box; }
  #pkb .pk { width: min(760px, 100%); height: min(500px, 100%); display: flex; flex-direction: column; background: #f4ecd8; box-shadow: 0 0 0 3px #1a1220, 0 0 0 6px #c9a25a, 0 0 0 9px #1a1220, 0 16px 40px rgba(0,0,0,.6); overflow: hidden; }
  #pkb .pk-field { position: relative; flex: 1; min-height: 0; background: linear-gradient(180deg, #bfe0f0 0%, #e6f2e0 55%, #cfe6b4 56%, #b6d696 100%); overflow: hidden; }
  #pkb .pk-mon { position: absolute; display: flex; align-items: flex-end; justify-content: center; }
  #pkb .pk-mon::before { content: ''; position: absolute; left: 50%; bottom: -6%; width: 130%; height: 22%; transform: translateX(-50%); border-radius: 50% !important; background: radial-gradient(ellipse at center, rgba(90,120,60,.55), rgba(90,120,60,.15) 60%, transparent 72%); }
  #pkb .pk-mon img { position: relative; height: 100%; image-rendering: pixelated; filter: drop-shadow(0 2px 0 rgba(0,0,0,.25)); }
  #pkb .pk-mon.e { right: 12%; top: 12%; height: 34%; aspect-ratio: 1; }
  #pkb .pk-mon.p { left: 10%; bottom: 4%; height: 42%; aspect-ratio: 1; }
  #pkb .pk-mon.lunge img { animation: pkLunge .32s ease-out 1; }
  #pkb .pk-mon.e.lunge img { animation-name: pkLungeE; }
  @keyframes pkLunge { 40% { transform: translate(16%, -10%); } }
  @keyframes pkLungeE { 40% { transform: translate(-16%, 10%); } }
  #pkb .pk-mon.hurt img { animation: pkHurt .5s steps(2) 1; } @keyframes pkHurt { 0%, 100% { opacity: 1; } 25%, 75% { opacity: .15; } 50% { opacity: 1; transform: translateX(5%); } }
  #pkb .pk-mon.faint img { animation: pkFaint .7s ease-in forwards; } @keyframes pkFaint { to { transform: translateY(60%); opacity: 0; } }
  #pkb .pk-info { position: absolute; min-width: 0; width: min(46%, 300px); padding: 8px 12px 9px; background: #fbf6e6; color: #2a1d14; box-shadow: 0 0 0 2px #3a2a1a, 4px 4px 0 2px rgba(0,0,0,.18); }
  #pkb .pk-info.e { left: 5%; top: 8%; }
  #pkb .pk-info.p { right: 5%; bottom: 8%; }
  #pkb .pk-nm { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; white-space: nowrap; }
  #pkb .pk-nm b { font-size: 15px; overflow: hidden; text-overflow: ellipsis; min-width: 0; } #pkb .pk-nm small { font-size: 12px; flex: none; }
  #pkb .pk-bar { display: flex; align-items: center; gap: 6px; margin-top: 6px; }
  #pkb .pk-bar em { font: 900 10px 'Galmuri11', sans-serif; font-style: normal; color: #f2c766; background: #3a2a1a; padding: 1px 4px; }
  #pkb .pk-bar span { position: relative; flex: 1; height: 8px; background: #4a3a2a; box-shadow: 0 0 0 2px #3a2a1a; }
  #pkb .pk-bar i { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; transition: width .6s ease-out, background .3s; }
  #pkb .pk-bar i.g { background: linear-gradient(#7ee08a 0 50%, #3fb45a 50%); } #pkb .pk-bar i.y { background: linear-gradient(#ffe27a 0 50%, #e0a82a 50%); } #pkb .pk-bar i.r { background: linear-gradient(#ff8a7a 0 50%, #d83a3a 50%); }
  #pkb .pk-num { margin-top: 4px; text-align: right; font: 700 12px 'Galmuri11', sans-serif; font-variant-numeric: tabular-nums; }
  #pkb .pk-bottom { flex: none; height: clamp(92px, 26%, 128px); display: flex; background: #2a1d2e; box-shadow: inset 0 3px 0 #1a1220; }
  #pkb .pk-msg { flex: 1; min-width: 0; margin: 8px; padding: 12px 16px; background: #fbf6e6; color: #2a1d14; box-shadow: 0 0 0 3px #c9a25a, inset 0 0 0 2px #fff; font-size: clamp(13px, min(2.2vw, 3.6vh), 16px); line-height: 1.6; cursor: default; overflow: hidden; }
  #pkb .pk-msg b { color: #8a2a2a; }
  #pkb.busy .pk-msg { cursor: pointer; }
  #pkb .pk-menu { flex: 0 0 auto; width: min(52%, 380px); margin: 8px 8px 8px 0; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 6px; }
  #pkb .pk-menu:empty { display: none; }
  #pkb .pk-mv { min-width: 0; display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: 6px; align-items: center; text-align: left; padding: 4px 10px; border: 0; cursor: pointer; font-family: inherit; color: #2a1d14; background: linear-gradient(#fdf4dc, #ecd8a8); box-shadow: inset 0 0 0 2px #7a5420, inset 0 -3px 0 #c9a25a; }
  #pkb .pk-mv .ic { grid-row: 1 / 3; font-size: 18px; } #pkb .pk-mv b { font-size: 13.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } #pkb .pk-mv small { font-size: 10.5px; color: #6a4a28; white-space: nowrap; }
  #pkb .pk-mv.on, #pkb .pk-mv:hover { background: linear-gradient(#fff3c4, #f2c766); box-shadow: inset 0 0 0 2px #3a2208, inset 0 -3px 0 #b8863a, 0 0 0 2px #fff6d0; }
  #pkb .pk-mv.on b::before { content: '▶ '; color: #8a2a2a; }
  #pkb .pk-mv.off { opacity: .4; cursor: default; }
  #pkb .pk-tm { grid-column: 1 / 3; grid-row: 1 / 3; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
  #pkb .pk-bar2 { position: relative; height: 22px; background: #4a3a2a; box-shadow: 0 0 0 2px #1a1220, 0 0 0 4px #c9a25a; cursor: pointer; }
  #pkb .pk-bar2 .z { position: absolute; top: 0; bottom: 0; } #pkb .pk-bar2 .z.g { background: #3fb45a; } #pkb .pk-bar2 .z.c { background: #ffd84a; box-shadow: 0 0 8px #ffd84a; }
  #pkb .pk-bar2 .cur { position: absolute; top: -5px; bottom: -5px; width: 4px; margin-left: -2px; background: #fff; box-shadow: 0 0 0 1px #000, 0 0 8px #fff; }
  #pkb .pk-tm.done .pk-bar2 { filter: brightness(1.3); }
  #pkb .pk-go { flex: none; padding: 7px 10px; border: 0; cursor: pointer; font: 900 14px 'Galmuri11', sans-serif; color: #3a2006; background: linear-gradient(#f0cf78, #c89440); box-shadow: inset 0 0 0 2px #7a5420, inset 0 -3px 0 #a8742c; }
  #pkb .pk-go small { font-size: 10px; opacity: .75; margin-left: 4px; }
  #pkb.shake .pk-field { animation: pkShake .3s steps(3) 1; } @keyframes pkShake { 33% { transform: translate(-5px, 2px); } 66% { transform: translate(5px, -2px); } }
  @media (max-height: 480px) {
    #pkb { padding: 6px; } #pkb .pk { height: 100%; }
    #pkb .pk-info { padding: 5px 9px 6px; } #pkb .pk-nm b { font-size: 13px; } #pkb .pk-nm small { font-size: 11px; } #pkb .pk-bar { margin-top: 4px; } #pkb .pk-num { margin-top: 2px; font-size: 11px; }
    #pkb .pk-bottom { height: 86px; } #pkb .pk-msg { margin: 6px; padding: 8px 12px; font-size: 13px; line-height: 1.5; } #pkb .pk-menu { margin: 6px 6px 6px 0; gap: 5px; }
    #pkb .pk-mv { padding: 2px 8px; } #pkb .pk-tm { gap: 6px; } #pkb .pk-bar2 { height: 18px; } #pkb .pk-go { padding: 4px 8px; font-size: 12.5px; } #pkb .pk-mv .ic { font-size: 15px; } #pkb .pk-mv b { font-size: 12px; } #pkb .pk-mv small { font-size: 9.5px; }
  }
  @media (max-width: 560px) { #pkb .pk-menu { width: 58%; } #pkb .pk-msg { padding: 8px 10px; } }`;
  document.head.appendChild(st);
})();
