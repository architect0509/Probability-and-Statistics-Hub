// =========================================================================
// 🎁 이벤트 센터 — 연속 출석 · 학기 패스 · 주간 레이드 · 편향단 습격 · 병맛 돌발 이벤트
//   · HUD 「이벤트」 버튼 → 출석 / 패스 / 레이드 탭
//   · 학기 패스 XP: 정답 +10 (오답 +2), 출석 +30, 편향단 습격 승리 +40, 주간 레이드 +30 + 피해/20
// =========================================================================
'use strict';
(function () {
  // ---------------------------------------------------------------- 공통
  const DAY_MS = 864e5;
  const ymd = d => { d = d || new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / DAY_MS);
  function weekKey(d) { d = d || new Date(); const m = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)); return ymd(m); } // 그 주 월요일
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const sfx = n => { try { AudioSys.sfx(n); } catch (e) {} };
  // 인물 그림: 한 장짜리 시트(assets/portraits_cut.webp, 8×8칸)에서 잘라 쓴다
  function atl(pid, cls, style) {
    const i = typeof PORTRAIT_IDS !== 'undefined' ? PORTRAIT_IDS.indexOf(pid) : -1;
    const pos = i >= 0 ? `background-position:${(i % 8) / 7 * 100}% ${Math.floor(i / 8) / 7 * 100}%;` : '';
    return `<div class="atl ${cls || ''}" style="${pos}${style || ''}"></div>`;
  }
  const fxToast = out => { if (out && out.length) toast(out.join('  ')); };
  function giveCostume(id) {
    const w = wardrobe(); const c = COSTUMES.find(x => x.id === id);
    if (!c) return applyFx({ gold: 80 });
    if (w[id]) return applyFx({ gold: 80 }).concat([`(이미 가진 ${c.n} → 골드로 대신)`]);
    w[id] = true; return [`👗 ${c.e} ${c.n} 획득! (가방 → 옷장)`];
  }
  function grant(r) {
    let out = [];
    if (r.gold) out = out.concat(applyFx({ gold: r.gold }));
    if (r.focus) out = out.concat(applyFx({ focus: r.focus }));
    if (r.items) out = out.concat(applyFx({ items: r.items }));
    if (r.costume) out = out.concat(giveCostume(r.costume));
    save(); return out;
  }
  const rewardText = r => [r.gold && `🪙 ${r.gold}`, r.focus && `🎯 집중 +${r.focus}`, r.items && Object.keys(r.items).map(k => `${ITEMS[k].e}×${r.items[k]}`).join(' '), r.costume && (() => { const c = COSTUMES.find(x => x.id === r.costume); return c ? `${c.e} ${c.n}` : ''; })()].filter(Boolean).join(' · ');
  const rewardIcon = r => r.costume ? (COSTUMES.find(x => x.id === r.costume) || {}).e || '👗' : r.items ? ITEMS[Object.keys(r.items)[0]].e : r.focus ? '🎯' : '🪙';

  Object.assign(ACHS, {
    att7: ['개근상', '7일 연속 출석했다'],
    att30: ['출석 요정', '30일 연속 출석했다'],
    pass30: ['학기 패스 마스터', '학기 패스 30레벨을 달성했다'],
    raidKill: ['그림자 사냥꾼', '주간 레이드 보스를 쓰러뜨렸다'],
    biasPerfect: ['논파의 신', '방패 하나 잃지 않고 편향단 습격을 막았다']
  });

  // ================================================================ 📅 연속 출석
  const ATT_REWARDS = [
    { gold: 20 }, { items: { potion: 1 } }, { gold: 40 }, { focus: 2 }, { items: { herb: 1, potion: 1 } }, { gold: 70 },
    { costume: null, gold: 100 } // 7일째: 아직 없는 치장품 하나 (다 있으면 골드)
  ];
  const ATT_COSTUMES = ['hat_duck', 'pet_potato', 'aura_bread', 'hat_toast', 'pet_rock', 'hat_melon', 'aura_flies', 'hat_chicken'];
  function att() { S.att = S.att || { last: null, streak: 0, best: 0, total: 0 }; return S.att; }
  function attStatus() {
    const a = att(), today = ymd();
    if (a.last === today) return { claimed: true, day: ((a.streak - 1) % 7) + 1, streak: a.streak };
    const cont = a.last && daysBetween(a.last, today) === 1;
    const streak = cont ? a.streak + 1 : 1;
    return { claimed: false, day: ((streak - 1) % 7) + 1, streak, broke: !!a.last && !cont && a.streak > 1 };
  }
  function claimAttendance() {
    const st = attStatus(); if (st.claimed) return [];
    const a = att(); a.last = ymd(); a.streak = st.streak; a.total++; a.best = Math.max(a.best, a.streak);
    let r = Object.assign({}, ATT_REWARDS[st.day - 1]);
    if (st.day === 7) { const w = wardrobe(); const left = ATT_COSTUMES.filter(id => !w[id]); r = left.length ? { costume: pick(left) } : { gold: 100 }; }
    const out = grant(r).concat(passXP(30, true));
    if (a.streak >= 7) ach('att7'); if (a.streak >= 30) ach('att30');
    sfx('level'); save(); return out;
  }

  // ================================================================ 🎟 학기 패스
  const PASS = { name: '시즌 1 · 겨울 학기 패스', ends: '2027-02-28', per: 100, max: 30 };
  const PASS_REWARDS = [null,
    { gold: 30 }, { items: { potion: 1 } }, { gold: 40 }, { focus: 2 }, { costume: 'hat_propeller' },
    { gold: 50 }, { items: { herb: 1 } }, { items: { potion: 2 } }, { gold: 60 }, { costume: 'pet_chick' },
    { gold: 70 }, { focus: 3 }, { items: { potion: 1, herb: 1 } }, { gold: 80 }, { costume: 'aura_notes' },
    { gold: 90 }, { items: { herb: 2 } }, { focus: 3 }, { gold: 100 }, { costume: 'hat_crown' },
    { gold: 110 }, { items: { potion: 2 } }, { focus: 4 }, { gold: 120 }, { costume: 'pet_dragon' },
    { gold: 130 }, { items: { potion: 3 } }, { focus: 5 }, { gold: 150 }, { costume: 'aura_sigma' }];
  function pass() { S.pass = S.pass || { xp: 0, claimed: {} }; return S.pass; }
  const passLv = () => Math.min(PASS.max, Math.floor(pass().xp / PASS.per));
  function passXP(n, quiet) {
    if (!S || !n) return [];
    const before = passLv(); pass().xp = Math.min(PASS.max * PASS.per, pass().xp + n); const after = passLv();
    if (after > before) {
      if (!quiet) setTimeout(() => { toast(`🎟 학기 패스 ${after}레벨 달성! 이벤트 창에서 보상을 받자`); sfx('level'); }, 500);
      if (after >= PASS.max) ach('pass30');
      return [`🎟 패스 XP +${n} → ${after}레벨!`];
    }
    return quiet ? [`🎟 패스 XP +${n}`] : [];
  }
  window.passXP = passXP;
  const passClaimable = () => { const lv = passLv(), c = pass().claimed; let n = 0; for (let i = 1; i <= lv; i++) if (!c[i]) n++; return n; };
  function claimPass(lv) {
    const p = pass(); if (lv > passLv() || p.claimed[lv]) return [];
    p.claimed[lv] = true; sfx('coin'); return grant(PASS_REWARDS[lv]);
  }

  // 정답·오답마다 패스 XP (모든 문제 공통)
  const baseQuizTurn = quizTurn;
  quizTurn = function (o) {
    const after = o.after;
    if (typeof after === 'function') o.after = function (ok, q) { try { passXP(ok ? 10 : 2); } catch (e) {} return after.apply(this, arguments); };
    return baseQuizTurn.call(this, o);
  };

  // ================================================================ ⚔ 전투 HUD (편향단 습격 · 주간 레이드 공용)
  const stage = document.createElement('div'); stage.id = 'fxstage'; document.body.appendChild(stage);
  const br = document.createElement('div'); br.id = 'br';
  br.innerHTML = `<div class="br-vig"></div><div class="br-box">
    <div class="br-top"><div class="br-pic"></div>
      <div class="br-info"><div class="br-row"><b class="br-name"></b><span class="br-wave"></span></div>
        <div class="br-hp"><i class="br-hp-lag"></i><i class="br-hp-now"></i><span class="br-hp-t"></span></div>
        <div class="br-row br-sub"><span class="br-shields"></span><span class="br-combo"></span></div></div></div>
    <div class="br-timer"><i></i><span></span></div></div><div class="br-pops"></div>`;
  document.body.appendChild(br);
  const $b = s => br.querySelector(s);
  let RB = null; // 진행 중인 전투
  function hud() {
    if (!RB) return;
    const e = RB.enemy();
    $b('.br-pic').innerHTML = atl(e.pic);
    $b('.br-pic').className = 'br-pic' + (e.shadow ? ' shadow' : '');
    $b('.br-name').textContent = e.n;
    $b('.br-wave').textContent = RB.waveText();
    const pct = Math.max(0, e.hp / e.max * 100);
    $b('.br-hp-now').style.width = pct + '%'; setTimeout(() => { if (RB) $b('.br-hp-lag').style.width = pct + '%'; }, 380);
    $b('.br-hp-t').textContent = RB.hpText ? RB.hpText() : `${Math.max(0, Math.ceil(e.hp))} / ${e.max}`;
    $b('.br-shields').innerHTML = RB.shields === undefined ? '' : Array.from({ length: RB.maxShields }, (_, i) => `<i class="${i < RB.shields ? 'on' : ''}">🛡</i>`).join('');
    $b('.br-combo').innerHTML = RB.combo > 1 ? `<b>${RB.combo}</b> COMBO` : '';
    br.classList.toggle('rage', !!RB.rage);
  }
  function pop(txt, cls) { const el = document.createElement('div'); el.className = 'br-pop ' + (cls || ''); el.textContent = txt; el.style.left = (38 + Math.random() * 24) + '%'; $b('.br-pops').appendChild(el); setTimeout(() => el.remove(), 1300); }
  function flash(cls) { br.classList.remove('hit', 'hurt'); void br.offsetWidth; br.classList.add(cls); }
  setInterval(() => {
    if (!RB) return;
    if (!dlgOpen && RB.started && Date.now() - RB.started > 1500 && !RB.ending) { endBattle(true); return; } // 창을 닫으면 포기
    br.classList.toggle('notimer', !!RB.noTimer);
    if (RB.noTimer) return; // 편향단 습격: 제한 시간 없음
    const now = Date.now(), lim = RB.limitAt, left = Math.max(0, lim - now), tot = RB.limitTotal;
    const bar = $b('.br-timer i'); bar.style.width = (left / tot * 100) + '%';
    br.classList.toggle('hurry', left < (RB.mode === 'weekly' ? 15000 : 6000));
    $b('.br-timer span').textContent = (left / 1000).toFixed(RB.mode === 'weekly' ? 0 : 1) + 's';
    if (left <= 0 && !RB.ending) {
      if (RB.mode === 'weekly') { RB.ending = true; openTurn(weeklyResult()); return; }
      if (RB.waiting && curTurn && curTurn.isQuiz && curTurn.free) { RB.waiting = false; RB.timeout = true; openTurn(curTurn.free('시간 초과')); }
    }
  }, 100);
  function startBattle(rb) { RB = rb; RB.started = Date.now(); br.classList.add("on"); hud(); window._raidOn = true; window._raidRB = rb; }
  function endBattle(abort) {
    if (!RB) return; const r = RB; RB = null; window._raidOn = false; window._raidRB = null;
    br.classList.remove('on', 'rage', 'hurry');
    if (abort && r.onAbort) r.onAbort();
  }

  // 등장·퇴장 연출용 큰 글자 카드
  function sting(cls, big, small, ms) {
    const el = document.createElement('div'); el.className = 'stg ' + cls;
    el.innerHTML = `<div class="stg-in"><b>${big}</b>${small ? `<span>${small}</span>` : ''}</div>`;
    stage.appendChild(el); setTimeout(() => el.remove(), ms || 1700); return el;
  }

  // ================================================================ 😈 편향단 습격 (리뉴얼)
  const BIAS_WAVES = () => [
    { id: 'skew', n: '스큐', pic: 'alpha', hp: 1, max: 1, limit: 20, taunt: '「오른쪽으로 치우친 내 논리를 받아라!」' },
    { id: 'bia', n: '바이아', pic: 'kiara', hp: 1, max: 1, limit: 18, taunt: '「표본은 고르는 맛이야! 반박해 봐!」' },
    { id: 'pinyang', n: '피냥 · 편향단 보스', pic: 'pivalu', hp: 1, max: 1, limit: 15, boss: true, taunt: '「p값은 0.049가 될 때까지 돌리는 거다옹!」' }
  ];
  function alarm(then) {
    sfx('hit'); setTimeout(() => sfx('hit'), 260); setTimeout(() => sfx('hit'), 520);
    document.body.classList.add('raid-alarm');
    const el = sting('alarm', '⚠ 편향단 습격 ⚠', 'BIAS RAID · 모든 시민은 논리를 장전하라', 2300);
    el.insertAdjacentHTML('afterbegin', '<div class="tape t1"></div><div class="tape t2"></div>');
    shake(8);
    setTimeout(() => { document.body.classList.remove('raid-alarm'); then(); }, 2200);
  }
  if (typeof biasEncounter === 'function') {
    const baseEnc = biasEncounter;
    biasEncounter = function () {
      if (!S || !flag('met_bruno')) return false;
      clearHeld(); window._evtLock = Date.now() + 3000;
      alarm(() => baseEnc());
      return true;
    };
  }
  if (typeof biasDuelTurn === 'function') {
    const baseDuel = biasDuelTurn;
    biasDuelTurn = function (plot) {
      const t = baseDuel(plot);
      t.desc = `<b>😈 편향단 습격 — 「${plot.k}」</b>\n「자, 우리의 완벽한 통계를 반박할 수 있으면 해 봐!」\n\n<span class="ex">⚔ 습격 전투: 스큐 → 바이아 → 보스 피냥. 한 명당 한 문제, 모두 3문제. 시간 제한은 없다! 맞히면 격파, 틀리면 🛡 방패가 깨진다. 방패 2개가 모두 깨지면(2문제 틀리면) 패배.</span>`;
      t.choices[0] = { t: '⚔ 습격을 막아 낸다 (1인 1문제 · 3문제)', tag: '📝 승리 시 🪙+25~40 · 패스 XP+40', run: () => biasRaid(plot) };
      return t;
    };
  }
  function biasRaid(plot) {
    const waves = BIAS_WAVES();
    const rb = { mode: 'bias', noTimer: true, wave: 0, waves, shields: 2, maxShields: 2, combo: 0, maxCombo: 0, t0: Date.now(), right: 0,
      enemy() { return this.waves[this.wave]; }, waveText() { return `WAVE ${this.wave + 1}/3`; },
      onAbort() { finishBias(false, true); } };
    startBattle(rb);
    sting('wave', 'WAVE 1', waves[0].taunt, 1500);
    return nextBias(null);
  }
  function nextBias(prefix) {
    const rb = RB, e = rb.enemy();
    rb.waiting = true; rb.timeout = false;
    hud();
    const t = quizTurn({ who: e.id, ch: 0, fast: true, head: `<b>😈 ${e.n}</b> · WAVE ${rb.wave + 1}/3\n${e.taunt}`, after: (ok, q) => onBiasAnswer(ok, q) });
    if (prefix) t.desc = t.desc + `<div class="br-fb">${prefix}</div>`;
    return t;
  }
  function onBiasAnswer(ok, q) {
    const rb = RB; if (!rb) return null;
    rb.waiting = false;
    const e = rb.enemy(); let line;
    if (ok) {
      rb.combo++; rb.maxCombo = Math.max(rb.maxCombo, rb.combo); rb.right++;
      const crit = rb.combo >= 2; e.hp = 0;
      flash('hit'); shake(crit ? 10 : 6); sfx('hit');
      pop(crit ? `논파!! ${rb.combo}연속` : '반박!', crit ? 'crit' : '');
      line = crit ? `💥 <b>논파!!</b> ${rb.combo}연속 정답 — ${e.n}의 논리가 산산조각 난다!` : `⚔ 반박 성공! ${e.n}의 논리가 무너진다!`;
    } else {
      rb.combo = 0; rb.shields--;
      flash('hurt'); shake(7); sfx('fail');
      pop(rb.timeout ? '시간 초과!' : '🛡 깨짐!', 'bad');
      line = rb.timeout ? `⏱ <b>시간 초과!</b> ${e.n}: 「느려 터졌다옹!」 방패가 깨졌다.` : `🛡 방패가 깨졌다! ${e.n}: 「크크, 그게 반박이냐?」`;
    }
    line += `\n<span class="br-ex">💬 ${esc(vLine(e.id, ok, ''))} — ${esc(q.ex)}</span>`;
    hud();
    // 1인 1문제: 맞히든 틀리든 다음 웨이브로. 방패 2개가 다 깨지면(2문제 틀리면) 패배
    if (rb.shields <= 0) return finishBias(false, false, line);
    if (rb.wave >= rb.waves.length - 1) return finishBias(true, false, line);
    rb.wave++; const ne = rb.enemy();
    setTimeout(() => sting('wave', `WAVE ${rb.wave + 1}${ne.boss ? ' · BOSS' : ''}`, ne.taunt, 1500), 150);
    return nextBias(line + (ok ? `\n\n<b>✨ ${e.n} 격파!</b> 「크윽… 기억해 둬라!」` : `\n\n${e.n}: 「크크, 다음 타자 나와라!」`));
  }
  function finishBias(win, abort, line) {
    const rb = RB; endBattle(false);
    if (abort) { biasResult(false); return null; }
    const secs = Math.round((Date.now() - rb.t0) / 1000);
    biasResult(win);
    let fx = [];
    if (win) {
      fx = applyFx({ gold: 25 + rb.shields * 5 }).concat(passXP(40, true));
      if (rb.shields === rb.maxShields) ach('biasPerfect');
      blastOff();
    } else { fx = passXP(10, true); runAway(); }
    const card = `<div class="br-result ${win ? 'win' : 'lose'}"><b>${win ? '🏆 습격 저지!' : '💸 습격 실패…'}</b><span>⏱ ${secs}초 · 최대 콤보 ${rb.maxCombo} · 남은 방패 ${Math.max(0, rb.shields)}/2 · 정답 ${rb.right}</span></div>`;
    const t = npcTurn(win ? 'bia' : 'pinyang', `${card}\n${line || ''}\n\n${win ? '「편향단은 또 기각당했다아아아~!!」 세 사람이 하늘 저편으로 날아간다. ☆ 반짝!' : '「크하하! 편향의 승리다옹! 지갑은 접수!」 보라색 연기와 함께 웃음소리가 멀어진다.'}`);
    t.fx = fx; t.mood = win ? 'surprise' : 'sly'; t.choices = [{ t: win ? '하늘을 향해 손을 흔든다' : '주먹을 불끈 쥔다', run: () => null }];
    return t;
  }
  // 퇴장 연출 — 이기면 하늘로 날아가며 ☆, 지면 돈자루 들고 줄행랑
  function blastOff() {
    const el = document.createElement('div'); el.className = 'exit-win';
    el.innerHTML = ['kiara', 'alpha', 'pivalu'].map((p, i) => atl(p, 'fly', `--i:${i}`)).join('') +
      '<div class="boom">💥</div><div class="twinkle">☆</div><div class="exit-line">편향단은 또 기각당했다아아아~!!</div>' +
      Array.from({ length: 26 }, (_, i) => `<i class="cf" style="--x:${Math.random() * 100}%;--d:${Math.random() * .8}s;--h:${i * 37 % 360}"></i>`).join('');
    stage.appendChild(el); setTimeout(() => sfx('level'), 300); setTimeout(() => sfx('secret'), 1500); setTimeout(() => el.remove(), 3600);
  }
  function runAway() {
    const el = document.createElement('div'); el.className = 'exit-lose';
    el.innerHTML = ['kiara', 'alpha', 'pivalu'].map((p, i) => `<div class="runner" style="--i:${i}">${atl(p, 'face')}<span>${i === 2 ? '💰' : ''}</span></div>`).join('') +
      '<div class="smoke"></div><div class="exit-line">크하하하하! 다음에 또 오지~!</div>';
    stage.appendChild(el); setTimeout(() => el.remove(), 3200);
  }

  // ================================================================ 🗓 주간 레이드 — 「3σ 너머의 그림자」
  const RAID = { n: '3σ 너머의 그림자', pic: 'outlier', hp: 3000, time: 90, perDay: 3,
    tiers: [{ at: 750, r: { gold: 40, items: { potion: 1 } } }, { at: 1500, r: { gold: 80, focus: 2 } }, { at: 2250, r: { gold: 120, items: { herb: 1, potion: 1 } } }, { at: 3000, r: { gold: 200, costume: 'pet_ghost' } }] };
  const WEAK_CH = [7, 8, 9, 10];
  function raid() {
    const wk = weekKey();
    if (!S.raid || S.raid.week !== wk) S.raid = { week: wk, dmg: 0, best: 0, runs: {}, claimed: {} };
    return S.raid;
  }
  const weakCh = () => WEAK_CH[Math.floor(new Date(raid().week).getTime() / (7 * DAY_MS)) % WEAK_CH.length];
  const runsLeft = () => RAID.perDay - (raid().runs[ymd()] || 0);
  const raidClaimable = () => RAID.tiers.filter((t, i) => raid().dmg >= t.at && !raid().claimed[i]).length;
  function weeklyStart() {
    if (runsLeft() <= 0) { toast('오늘 도전 횟수를 모두 썼어요. 내일 다시!'); return; }
    if (raid().dmg >= RAID.hp) { toast('이번 주 그림자는 이미 쓰러졌다. 다음 주 월요일에 다시 나타난다.'); return; }
    closePanel();
    raid().runs[ymd()] = (raid().runs[ymd()] || 0) + 1; save();
    const boss = { id: 'outlier', n: RAID.n, pic: RAID.pic, shadow: true, hp: RAID.hp - raid().dmg, max: RAID.hp };
    const rb = { mode: 'weekly', boss, combo: 0, maxCombo: 0, dealt: 0, right: 0, tries: 0, rage: boss.hp <= RAID.hp / 2,
      enemy() { return this.boss; }, waveText() { return `WEEKLY RAID · 약점 ${weakCh()}장`; },
      hpText() { return `${Math.max(0, Math.ceil(this.boss.hp))} / ${RAID.hp}`; },
      onAbort() { finishWeekly(true); } };
    sting('weekly', 'WEEKLY RAID', `${RAID.n} · ${RAID.time}초 타임어택 · 약점 ${weakCh()}장 ×2`, 2000);
    shake(6); sfx('hit');
    setTimeout(() => {
      rb.limitTotal = RAID.time * 1000; rb.limitAt = Date.now() + rb.limitTotal;
      startBattle(rb);
      openTurn(nextWeekly(null));
    }, 1900);
  }
  function nextWeekly(prefix) {
    const rb = RB; rb.waiting = true; rb.qAt = Date.now();
    const ch = Math.random() < .5 ? weakCh() : 0;
    const t = quizTurn({ who: 'outlier', ch, fast: true, head: `<b>🗓 ${RAID.n}</b> · 콤보 ${rb.combo} · 누적 피해 ${rb.dealt}\n${pick(['「평균의 개여… 더 빨리.」', '「3σ 밖으로 끌어내 주마.」', '「시간은 나의 편이다.」', '「틀려라. 틀려라. 틀려라.」'])}`, after: (ok, q) => onWeeklyAnswer(ok, q) });
    if (prefix) t.desc = t.desc + `<div class="br-fb">${prefix}</div>`;
    return t;
  }
  function onWeeklyAnswer(ok, q) {
    const rb = RB; if (!rb || rb.ending) return null;
    rb.tries++;
    let line;
    if (ok) {
      rb.combo++; rb.maxCombo = Math.max(rb.maxCombo, rb.combo); rb.right++;
      const fast = Date.now() - rb.qAt < 8000, weak = q.ch === weakCh();
      const mult = Math.min(2.5, 1 + .25 * (rb.combo - 1)) * (weak ? 2 : 1) * (rb.rage ? 1.2 : 1);
      const dmg = Math.round((100 + (fast ? 40 : 0)) * mult);
      rb.dealt += dmg; rb.boss.hp -= dmg;
      flash('hit'); shake(weak ? 10 : 6); sfx('hit');
      pop(`−${dmg}${weak ? ' 약점!' : ''}${fast ? ' ⚡' : ''}`, weak ? 'crit' : '');
      line = `⚔ <b>${dmg}</b> 피해!${weak ? ' 약점 공격 ×2!' : ''}${fast ? ' ⚡ 속공 보너스' : ''} (콤보 ×${mult.toFixed(2)})`;
      if (!rb.rage && rb.boss.hp <= RAID.hp / 2) { rb.rage = true; sting('rage', '광폭화', '그림자가 분노한다! 피해 ×1.2 · 남은 시간 −5초', 1600); rb.limitAt -= 5000; }
    } else {
      rb.combo = 0; rb.limitAt -= 5000;
      flash('hurt'); shake(5); sfx('fail'); pop('−5초', 'bad');
      line = '💢 빗나갔다! 콤보 초기화 · 남은 시간 −5초';
    }
    line += `\n<span class="br-ex">💬 ${esc(q.ex)}</span>`;
    hud();
    if (rb.boss.hp <= 0) { rb.ending = true; return weeklyResult(line); }
    return nextWeekly(line);
  }
  function weeklyResult(line) {
    const rb = RB; if (!rb) return null; endBattle(false);
    return finishWeekly(false, rb, line);
  }
  function finishWeekly(abort, rb, line) {
    rb = rb || {}; const R0 = raid();
    const dealt = Math.min(rb.dealt || 0, RAID.hp - R0.dmg); R0.dmg += dealt; R0.best = Math.max(R0.best, rb.dealt || 0);
    const killed = R0.dmg >= RAID.hp;
    const fx = passXP(30 + Math.floor((rb.dealt || 0) / 20), true);
    if (killed) { ach('raidKill'); blastShadow(); } else sting('end', 'TIME UP', `이번 도전 피해 ${rb.dealt || 0}`, 1500);
    save();
    if (abort) { toast(`🗓 레이드 중단 · 피해 ${dealt} 기록됨`); return null; }
    const pct = Math.min(100, R0.dmg / RAID.hp * 100);
    const card = `<div class="br-result ${killed ? 'win' : ''}"><b>${killed ? '🏆 그림자 토벌!' : '🗓 주간 레이드 결과'}</b><span>이번 피해 ${rb.dealt || 0} · 정답 ${rb.right || 0}/${rb.tries || 0} · 최대 콤보 ${rb.maxCombo || 0}</span><span>주간 누적 ${R0.dmg} / ${RAID.hp} (${pct.toFixed(0)}%) · 남은 도전 ${runsLeft()}회</span></div>`;
    const t = { who: 'outlier', mood: killed ? 'surprise' : 'angry', desc: `${card}\n${line || ''}\n\n${killed ? '그림자가 비명을 지르며 3σ 너머로 흩어진다. 「…다음 주에… 다시…」' : '그림자가 웃는다. 「시간 끝. 다음에 또 와라, 평균의 개여.」'}${raidClaimable() ? '\n\n<span class="ex">🎁 받을 수 있는 레이드 보상이 있다! 이벤트 창 → 주간 레이드</span>' : ''}`,
      fx, choices: [{ t: '이벤트 창 열기', run: () => { setTimeout(() => openEvents('raid'), 50); return null; } }, { t: '숨을 고른다', run: () => null }] };
    return t;
  }
  function blastShadow() {
    const el = document.createElement('div'); el.className = 'exit-win shadow';
    el.innerHTML = atl('outlier', 'fly', '--i:1') + `<div class="boom">💥</div><div class="twinkle">✦</div><div class="exit-line">WEEKLY RAID CLEAR</div>` +
      Array.from({ length: 34 }, (_, i) => `<i class="cf" style="--x:${Math.random() * 100}%;--d:${Math.random() * .8}s;--h:${i * 37 % 360}"></i>`).join('');
    stage.appendChild(el); setTimeout(() => sfx('level'), 300); setTimeout(() => el.remove(), 3600);
  }

  // ================================================================ 🎁 이벤트 창
  let tab = 'att';
  function openEvents(t) {
    if (dlgOpen) return; if (t) tab = t;
    panelOpen = true; try { clearHeld(); } catch (e) {}
    const p = $('#panel'); if (!p.classList.contains('open')) sfx('open'); p.classList.add('open');
    $('#panel-title').textContent = '🎁 이벤트';
    const body = $('#panel-body');
    const dot = n => n ? '<i class="evd"></i>' : '';
    const seg = `<div class="lp-seg ev-seg"><button data-evt="att" class="${tab === 'att' ? 'on' : ''}">📅 출석${dot(!attStatus().claimed)}</button><button data-evt="pass" class="${tab === 'pass' ? 'on' : ''}">🎟 학기 패스${dot(passClaimable())}</button><button data-evt="raid" class="${tab === 'raid' ? 'on' : ''}">🗓 주간 레이드${dot(raidClaimable())}</button></div>`;
    body.innerHTML = seg + (tab === 'att' ? attHTML() : tab === 'pass' ? passHTML() : raidHTML());
    body.querySelectorAll('[data-evt]').forEach(b => b.onclick = () => { tab = b.dataset.evt; sfx('select'); openEvents(); });
    const on = (sel, fn) => body.querySelectorAll(sel).forEach(b => b.onclick = fn);
    on('[data-att]', () => { fxToast(claimAttendance()); openEvents(); });
    on('[data-pass]', e => { fxToast(claimPass(+e.currentTarget.dataset.pass)); openEvents(); });
    on('[data-passall]', () => { let out = []; for (let i = 1; i <= passLv(); i++) out = out.concat(claimPass(i)); fxToast(out.slice(0, 6)); openEvents(); });
    on('[data-raid]', () => weeklyStart());
    on('[data-tier]', e => { const i = +e.currentTarget.dataset.tier; if (raid().dmg >= RAID.tiers[i].at && !raid().claimed[i]) { raid().claimed[i] = true; fxToast(grant(RAID.tiers[i].r)); } openEvents(); });
    const cur = body.querySelector('.pass-cell.next, .pass-cell.can'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    syncDot();
  }
  window.openEvents = openEvents;
  function attHTML() {
    const st = attStatus(), a = att();
    const cells = ATT_REWARDS.map((r, i) => {
      const d = i + 1, done = st.claimed ? d <= st.day : d < st.day, today = d === st.day;
      const label = d === 7 ? '👗 치장품' : rewardText(r);
      return `<div class="att-cell ${done ? 'done' : ''} ${today && !st.claimed ? 'today' : ''} ${d === 7 ? 'big' : ''}"><small>${d}일째</small><b>${d === 7 ? '🎁' : rewardIcon(r)}</b><span>${label}</span>${done ? '<em>✔</em>' : ''}</div>`;
    }).join('');
    return `<div class="ev-hero att-hero"><div><div class="lp-k">연속 출석</div><div class="ev-big">🔥 ${st.claimed ? a.streak : st.streak - 1}<small>일째</small></div><div class="ev-sub">최고 ${a.best || 0}일 · 누적 ${a.total || 0}일${st.broke ? ' · <b class="warn">연속이 끊겼어요! 다시 1일부터</b>' : ''}</div></div>
      ${st.claimed ? '<button class="ev-btn done" disabled>오늘 출석 완료 ✔</button>' : '<button class="ev-btn" data-att>오늘 출석 체크!</button>'}</div>
      <div class="att-grid">${cells}</div>
      <div class="lp-tip">💡 하루라도 빠지면 연속이 1일로 돌아가요. 7일째마다 아직 없는 치장품 하나! 출석하면 학기 패스 XP +30.</div>`;
  }
  function passHTML() {
    const p = pass(), lv = passLv(), inLv = p.xp - lv * PASS.per, left = daysBetween(ymd(), PASS.ends);
    const cells = PASS_REWARDS.slice(1).map((r, i) => {
      const L = i + 1, got = p.claimed[L], can = L <= lv && !got;
      return `<div class="pass-cell ${got ? 'got' : can ? 'can' : L === lv + 1 ? 'next' : ''} ${r.costume ? 'rare' : ''}"><small>Lv ${L}</small><b>${rewardIcon(r)}</b><span>${rewardText(r)}</span>${can ? `<button data-pass="${L}">받기</button>` : got ? '<em>✔</em>' : '<em>🔒</em>'}</div>`;
    }).join('');
    return `<div class="ev-hero pass-hero"><div style="flex:1"><div class="lp-k">${PASS.name}</div><div class="ev-big">Lv ${lv}<small> / ${PASS.max}</small></div>
      <div class="lp-track lp-track-big"><i style="width:${lv >= PASS.max ? 100 : inLv}%;background:linear-gradient(90deg,#ffd84d,#ff9a3c)"></i></div>
      <div class="ev-sub">${lv >= PASS.max ? '최고 레벨 달성! 🎓' : `다음 레벨까지 ${PASS.per - inLv} XP`} · 시즌 종료까지 ${Math.max(0, left)}일</div></div>
      ${passClaimable() ? `<button class="ev-btn" data-passall>모두 받기 (${passClaimable()})</button>` : ''}</div>
      <div class="pass-row">${cells}</div>
      <div class="lp-tip">🎟 XP 얻는 법 — 정답 +10 · 오답 +2 · 출석 +30 · 편향단 습격 승리 +40 · 주간 레이드 +30 + (피해 ÷ 20). 5레벨마다 치장품!</div>`;
  }
  function raidHTML() {
    const R0 = raid(), pct = Math.min(100, R0.dmg / RAID.hp * 100), killed = R0.dmg >= RAID.hp;
    const nextMon = new Date(R0.week + 'T00:00:00'); nextMon.setDate(nextMon.getDate() + 7);
    const dleft = daysBetween(ymd(), ymd(nextMon));
    const tiers = RAID.tiers.map((t, i) => { const ok = R0.dmg >= t.at, got = R0.claimed[i];
      return `<div class="tier ${ok ? 'ok' : ''} ${got ? 'got' : ''}" style="left:${t.at / RAID.hp * 100}%"><b>${rewardIcon(t.r)}</b><span>${t.at === RAID.hp ? '처치' : Math.round(t.at / RAID.hp * 100) + '%'}</span>${ok && !got ? `<button data-tier="${i}">받기</button>` : got ? '<em>✔</em>' : ''}</div>`; }).join('');
    return `<div class="ev-hero raid-hero"><div class="raid-pic">${atl('outlier')}</div><div style="flex:1;min-width:0">
      <div class="lp-k">WEEKLY RAID · ${dleft}일 뒤 초기화</div><div class="ev-big raid-name">${RAID.n}</div>
      <div class="ev-sub">⏱ ${RAID.time}초 타임어택 · 이번 주 약점 <b>${weakCh()}장</b> (피해 ×2) · 오늘 남은 도전 <b>${Math.max(0, runsLeft())}/${RAID.perDay}</b></div></div></div>
      <div class="raid-hp"><i style="width:${100 - pct}%"></i><span>${killed ? '토벌 완료!' : `남은 체력 ${RAID.hp - R0.dmg} / ${RAID.hp}`}</span></div>
      <div class="raid-tiers">${tiers}</div>
      <button class="ev-btn wide ${killed || runsLeft() <= 0 ? 'done' : ''}" data-raid ${killed || runsLeft() <= 0 ? 'disabled' : ''}>${killed ? '이번 주 토벌 완료 — 다음 주 월요일에 다시' : runsLeft() <= 0 ? '오늘 도전 끝 — 내일 다시' : '⚔ 레이드 도전!'}</button>
      <div class="lp-tip">⚔ 정답마다 피해 100 · 8초 안에 맞히면 ⚡+40 · 콤보마다 ×0.25 (최대 ×2.5) · 약점 장 ×2 · 체력 절반 아래면 광폭화(×1.2, 시간 −5초). 틀리면 콤보 초기화에 −5초. 이번 주 최고 기록 ${R0.best}.</div>`;
  }
  // HUD 버튼의 빨간 점
  function syncDot() { const d = document.getElementById('hud-ev'); if (!d || !S) return; const n = (!attStatus().claimed ? 1 : 0) + passClaimable() + raidClaimable(); d.style.display = n ? '' : 'none'; d.textContent = n || ''; }
  setInterval(() => { try { syncDot(); } catch (e) {} }, 2500);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-panel="event"]'); if (b) { e.stopPropagation(); openEvents(); } }, true);

  // 하루 첫 접속: 출석 창 자동으로 열기
  const baseStart = startGame;
  startGame = function () {
    const r = baseStart.apply(this, arguments);
    let tries = 0;
    const iv = setInterval(() => {
      if (++tries > 120) return clearInterval(iv);
      if (!S || !S.flags || !S.flags.met_bruno || dlgOpen || panelOpen || cutOpen || window._tutOpen) return;
      clearInterval(iv);
      if (!attStatus().claimed) { tab = 'att'; openEvents(); }
    }, 1500);
    return r;
  };


  // ================================================================ 🚶 돌발 이벤트: 인물이 실제로 걸어 나와서 시작
  //  · 인물이 있는 이벤트는 그 인물이 화면 밖에서 걸어와 앞에 멈춘 뒤 대화가 열린다
  //  · NPC가 아닌 지나가는 인물은 EVENT_CAST에 생김새만 두고, 필요할 때 도트를 만든다
  const EVENT_CAST = {
    ev_goose: { n: '킹받는 거위', title: '꽥' , goose: true },
    ev_mbti: { pic: 'grim', n: 'MBTI 도사', title: '16유형 감별사', look: { hair: '#3a2a4a', cloth: '#6a3aa8', type: 'robe', cloth2: '#c8a8f0', hat: 'wizard', hatColor: '#4a2a7a', skin: '#f2d2b6', eye: '#3a2a4a' } },
    ev_gambler: { pic: 'hassan', n: '도박사 아저씨', title: '올인 전문가', look: { hair: '#4a3a2a', cloth: '#8a2a2a', cloth2: '#e8d8b8', hat: 'cap', hatColor: '#2a2a2a', skin: '#e6b894', beard: '#3a2a1a', eye: '#2a1a1a' } },
    ev_research: { pic: 'bayes', n: '꺾이지 않는 연구자', title: 'p = 0.051', look: { hair: '#2a2a2a', cloth: '#f2f2ee', type: 'robe', cloth2: '#c8d8e8', skin: '#f0d0b0', eye: '#2a2a3a' } },
    ev_dev: { pic: 'nobody', n: '지나가던 개발자', title: '버그 아니고 기능', look: { hair: '#1a1a1a', cloth: '#3a4a5a', hat: 'hood', hatColor: '#2e3a48', skin: '#e8c8a8', eye: '#1a1a1a' } },
    ev_vlog: { pic: 'neil', n: '브이로거', title: '구독 · 좋아요', look: { hair: '#c86a2a', cloth: '#e84a6a', cloth2: '#fff0f0', hat: 'cap', hatColor: '#ff3a3a', skin: '#f6d6be', eye: '#3a2a1a' } },
    ev_aunt: { pic: 'saira', n: '잔소리 대마왕', title: '엄친아 홍보대사', look: { hair: '#6a3a5a', hairStyle: 'bob', cloth: '#b84a8a', type: 'dress', cloth2: '#f6d6e6', skin: '#f2d0b8', eye: '#3a2a2a' } },
    ev_shell: { pic: 'hypo', n: '야바위꾼', title: '컵 세 개의 달인', look: { hair: '#2a2a2a', cloth: '#2a4a3a', cloth2: '#e8d8a8', hat: 'cap', hatColor: '#c8a83a', skin: '#e8c0a0', eye: '#1a1a1a' } },
    ev_peddler: { pic: 'hans', n: '떠돌이 행상인', title: '어디서 나타났지?', look: { hair: '#5a4a3a', cloth: '#6a5a3a', type: 'robe', cloth2: '#c8b088', hat: 'hood', hatColor: '#5a4a2a', skin: '#e2b894', beard: '#5a4a3a', eye: '#2a1a1a' } }
  };
  function gooseSprite() {
    const G = ['....oo....', '...owwo...', '...owko...', '..oowwy...', '...ow.....', '...ow.....', '.ooowoo...', 'owwwwwwo..', 'owwwwwwwo.', 'owwwwwwwo.', '.owwwwwo..', '..oyyoo...', '..y..y....'];
    const C = { o: '#2b1a24', w: '#fbfbf4', k: '#111', y: '#f09a1a' };
    const mk = (flip, up) => { const c = document.createElement('canvas'); c.width = 10; c.height = 14; const x = c.getContext('2d');
      G.forEach((row, yy) => [...row].forEach((ch, xx) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(flip ? 9 - xx : xx, yy + (up ? 0 : 1), 1, 1); } })); c.hd = 0.8; return c; };
    return [0, 1, 2, 3].map(d => [mk(d !== 2, false), mk(d !== 2, true), mk(d !== 2, false)]);
  }
  function ensureSprite(id) {
    if (SPR[id]) return true;
    const c = EVENT_CAST[id]; if (!c) return false;
    try { SPR[id] = c.goose ? gooseSprite() : buildSprite(Object.assign({ skin: '#f2d2b6' }, c.look)); } catch (e) { return false; }
    if (typeof CUT_CAST !== 'undefined' && !CUT_CAST[id]) CUT_CAST[id] = { n: c.n, title: c.title, look: c.look, pic: c.pic };
    return true;
  }
  // 거위 초상: 24×24 도트 (인물 아님 → 직접 그림)
  let _gp = null;
  function goosePortrait() {
    if (_gp) return _gp;
    const G = [
      '........................',
      '........................',
      '.........oooo...........',
      '........owwwwo..........',
      '.......owwwwwwo.........',
      '.......owwkwwwoo........',
      '.......owwkwwwyyo.......',
      '.......owwwwwwyyyo......',
      '.......owwwwwoyyyyo.....',
      '........owwwwooooo......',
      '........owwwwo..........',
      '........owwwwo..........',
      '........owwwwo..........',
      '.......owwwwwo..........',
      '.......owwwwwwoooo......',
      '......owwwwwwwwwwwoo....',
      '.....owwwwwwwwwwwwwwo...',
      '....owwwwwwwwwggwwwwwo..',
      '....owwwwwwwwggwwwwwwo..',
      '...owwwwwwwwwwwwwwwwwwo.',
      '...owwwwwwwwwwwwwwwwwwo.',
      '...ooooooooooooooooooooo',
      '........................',
      '........................'];
    const C = { o: '#2b1a24', w: '#fbfbf4', g: '#d8d8cc', k: '#111', y: '#f09a1a' };
    const cv = document.createElement('canvas'); cv.width = cv.height = 24; const x = cv.getContext('2d');
    G.forEach((row, yy) => [...row].forEach((ch, xx) => { if (C[ch]) { x.fillStyle = C[ch]; x.fillRect(xx, yy, 1, 1); } }));
    x.fillStyle = '#fff'; x.fillRect(10, 5, 1, 1); // 눈 하이라이트 대신 째려보는 흰자
    return (_gp = cv.toDataURL());
  }
  // 대화창 그림: 인물은 절대 새로 그리지 않고 이미 있는 일러스트만 쓴다 (없으면 그림 없이)
  function castPic(id) {
    if (NPCS[id]) return portraitHTML(id, NPCS[id].look, 'happy');
    const c = EVENT_CAST[id]; if (!c) return null;
    if (c.goose) return `<img class="ovr" alt="" style="image-rendering:pixelated;width:100%;height:100%;object-fit:contain;background:#bfe3f2" src="${goosePortrait()}">`;
    if (!c.pic) return null;
    if (typeof PORTRAIT_IDS !== 'undefined' && PORTRAIT_IDS.includes(c.pic)) { const i = PORTRAIT_IDS.indexOf(c.pic); return `<div class="dlgpic" role="img" aria-label="${esc(c.n)}" style="background-position:${(i % 8) / 7 * 100}% ${Math.floor(i / 8) / 7 * 100}%"></div>`; }
    return null;
  }
  // id의 인물이 걸어와서 이벤트 시작. 길이 막혀 있으면 그 자리에서 바로 시작
  function appearEvent(id, words, turnFn, opts) {
    if (window._raidOn) return false;
    // 대화창 그림도 걸어온 그 인물로 (사물 그림 대신)
    const baseFn = turnFn;
    turnFn = () => { const t = baseFn(); try { if (t && !t.who && !t.svg) { const pic = castPic(id); if (pic) t.svg = pic; } } catch (e) {} return t; };
    if (ensureSprite(id) && typeof runnerEvent === 'function') {
      const n = (NPCS[id] && NPCS[id].n) || (EVENT_CAST[id] && EVENT_CAST[id].n) || '누군가';
      if (runnerEvent(id, words, turnFn, Object.assign({ soft: true, line: `${n}${josa(n, '이', '가')} 다가와 당신 앞에 멈춰 선다.` }, opts || {}))) return true;
    }
    return popEvent(words, turnFn, 3);
  }
  window.appearEvent = appearEvent;

  // ================================================================ 🤪 병맛 돌발 이벤트
  // 각각 자기만의 「등장 카드」(sting)가 있다
  const MEME_ACTOR = { goose: 'ev_goose', mbti: 'ev_mbti', gamble: 'ev_gambler', jjk: 'ev_research', dev: 'ev_dev', vlog: 'ev_vlog', musical: 'moa', jansori: 'ev_aunt' };
  function memeEvent(style, big, small, words, turnFn, shk) {
    sting('meme ' + style, big, small, 1500);
    const id = MEME_ACTOR[style];
    return id ? appearEvent(id, words, turnFn) : popEvent(words, turnFn, shk || 3);
  }
  const TOWN = m => m.theme === 'town', OUT = m => m.theme === 'town' || m.theme === 'forest', ANY = m => m.theme !== 'interior';
  const res = (title, txt, fx, roll) => Object.assign(simple(title, 'sign', txt), { fx: applyFx(fx || {}), roll });
  const ck = (title, stat, dc, okT, ngT, okFx, ngFx) => () => { const r = check(stat, dc); return res(title, r.ok ? okT : ngT, r.ok ? okFx : ngFx, r.line); };
  EVENTS.push(
    // 1) 킹받는 거위
    { w: 2, where: OUT, run: () => memeEvent('goose', '꽥!!!', 'HONK · 킹받는 거위 출현', ['꽥!!', '꽤애애액!!!', '(퍼덕퍼덕)'], () => R('킹받는 거위', 'sign', '어디선가 거위가 나타나 당신의 주머니를 부리로 쪼더니 동전 하나를 물고 달아난다.\n멈춰서 뒤돌아본다. 눈이 웃고 있다. 킹받는다.', [
      { t: '전력으로 쫓아간다', tag: '민첩 13', run: ck('킹받는 거위', '민첩', 13, '거위를 잡았다! 거위가 동전을 뱉고… 하나 더 뱉는다. 어디서 났지?', '거위가 갑자기 멈췄다. 당신이 넘어졌다. 거위가 꽥 하고 웃는다.', { gold: 6 }, { gold: -3, status: { 혼란: 1 } }) },
      { t: '더 크게 「꽤애액!!」 한다', tag: '설득 12', run: ck('킹받는 거위', '설득', 12, '거위가 얼어붙는다. 서열이 정리됐다. 거위가 동전을 내려놓고 고개를 숙인다. 존경받는 기분.', '거위가 두 배로 크게 꽥 한다. 동네 거위가 다 모였다. 도망쳤다.', { gold: 3, status: { 고양: 3 } }, { hp: -2 }) },
      { t: '거위의 경로는 랜덤워크라고 예측한다', tag: '지능 13', run: ck('킹받는 거위', '지능', 13, '랜덤워크의 기댓값 위치는 출발점! 가만히 서 있었더니 거위가 정말 돌아왔다. 동전을 회수했다.', '랜덤워크는 맞는데… 이 거위는 편향된 랜덤워크였다. 오른쪽으로만 간다.', { gold: 3, focus: 1 }, {}) }]), 5) },
    // 2) 너 T야?
    { w: 2, where: TOWN, run: () => memeEvent('mbti', '너 T야?', 'MBTI 도사 등장 · 16유형 감별 중', ['(카드 촤라락)', '「잠깐! 너 MBTI 뭐야?」'], () => R('MBTI 도사', 'sign', '보라색 망토의 남자가 앞을 막는다. 「16유형 비율은 정확히 1/16씩이지! 내 이론은 완벽해!」\n그가 당신 얼굴을 빤히 본다. 「…근데 너 혹시 T야?」', [
      { t: '「응, 나 T야. 그게 왜?」', run: () => res('MBTI 도사', '「…방금 그 말투. 완전 T다.」 도사가 상처받은 얼굴로 돌아선다. 「공감 좀 해 주지…」 어쩐지 이긴 기분이다.', { status: { 고양: 2 } }) },
      { t: 'F 모드로 공감해 준다', tag: '설득 11', run: ck('MBTI 도사', '설득', 11, '「헉, 너 F구나…!」 도사가 감동해서 운세 쿠폰(동전)을 준다.', '「…그 공감, 영혼이 없는데? T 맞잖아!」', { gold: 6, heal: 2 }, {}) },
      { t: '「16유형이 균등한지는 적합도 검정을 해 봐야죠」', run: () => res('MBTI 도사', '도사가 바닥에 주저앉는다. 「…관측도수를 세 봐야 한다고…? 내 13년이…」\n그가 당신 말을 받아 적는다. 「χ² = Σ (O − E)² / E…」', { focus: 2 }) }]), 0) },
    // 3) 도박사의 오류 아저씨
    { w: 2, where: TOWN, run: () => memeEvent('gamble', '올인!!!', '앞면 5연속… 이번엔 뒷면이다?!', ['짤랑짤랑!', '「이번엔 무조건 뒷면이야!!」'], () => R('도박사의 오류', 'sign', '노점 앞에서 아저씨가 핏발 선 눈으로 동전을 쥐고 있다.\n「앞면이 다섯 번 연속 나왔어! 이제 뒷면 나올 차례야! 전 재산 건다!!」', [
      { t: '「동전은 기억력이 없어요」 하고 말린다', tag: '설득 12', run: ck('도박사의 오류', '설득', 12, '「…독립시행…? 매번 1/2…?」 아저씨가 지갑을 도로 넣는다. 고맙다며 국밥값을 준다.', '「너는 몰라! 흐름이라는 게 있어!」 아저씨가 올인한다. …앞면.', { gold: 8 }, {}) },
      { t: '나도 뒷면에 5골드 건다', tag: '운 11', run: () => { const r = check('운', 11); return res('도박사의 오류', r.ok ? '뒷면! 둘이 얼싸안고 운다. 근데 이건 그냥 1/2였다. 교훈은 없다.' : '앞면. 여섯 번 연속. 아저씨와 같이 하늘을 본다. 확률은 여전히 1/2다.', r.ok ? { gold: 5 } : { gold: -5 }, r.line); } },
      { t: '앞면 6연속 확률을 계산해 준다', run: () => res('도박사의 오류', '「6연속은 (1/2)⁶ = 1/64… 근데 이미 5번 나온 다음의 6번째는 그냥 1/2예요.」\n아저씨가 처음 듣는 얘기라는 표정을 짓는다. 주변 사람들이 박수를 친다.', { focus: 1, status: { 고양: 2 } }) }]), 2) },
    // 4) 중꺾마
    { w: 1, where: TOWN, run: () => memeEvent('jjk', '중꺾마', '중요한 건 꺾이지 않는 마음', ['(비장한 BGM)', '「한 번만… 한 번만 더…!」'], () => R('꺾이지 않는 연구자', 'sign', '땀에 젖은 연구자가 같은 실험을 또 돌리고 있다.\n「p = 0.051… 0.052… 0.051… 한 번만 더 하면 0.049가 나올 거야! 중요한 건 꺾이지 않는 마음이야!」', [
      { t: '「표본을 늘려서 처음부터 다시 설계해요」', tag: '지능 12', run: ck('꺾이지 않는 연구자', '지능', 12, '「…미리 정한 n으로… 한 번만…?」 연구자가 처음으로 실험 계획서를 쓴다. 고맙다며 실험용 물약을 준다.', '「설계…? 그게 뭔데…」 연구자는 다시 버튼을 누른다.', { items: { potion: 1 } }, {}) },
      { t: '「마음은 안 꺾여도 α는 꺾으면 안 돼요」', run: () => res('꺾이지 않는 연구자', '연구자가 멈칫한다. 「…α는 미리 정한 거니까…」 그가 노트에 크게 적는다. 「꺾이지 않는 α」. 뭔가 잘못 이해한 것 같지만 일단 좋은 방향이다.', { focus: 1 }) },
      { t: '「그냥 α를 0.06으로 바꿔요ㅋ」', run: () => { setTimeout(() => sting('meme police', '삐용삐용', 'p-hacking 단속반 출동', 1300), 200); return res('꺾이지 않는 연구자', '어디선가 박형사가 나타나 당신 어깨를 잡는다. 「방금 기준 바꾸라고 했지? 교사범이다.」\n벌금을 냈다. 연구자는 이미 도망갔다.', { gold: -6 }); } }]), 0) },
    // 5) 지나가던 개발자
    { w: 1, where: ANY, run: () => { try { cutFx('glitch'); } catch (e) {} return memeEvent('dev', '[DEBUG] EVENT_404', '이 이벤트는 아직 구현 중입니다…', ['(키보드 타닥타닥)', '「어… 이거 보이시면 안 되는데」'], () => R('지나가던 개발자', 'sign', '허공에 네모난 창이 열리고 후드티 차림의 사람이 노트북을 든 채 반쯤 튀어나온다.\n「아… 이거 버그 아니고 기능입니다. 진짜로요.」 그가 황급히 뭔가를 타이핑한다.', [
      { t: '「버그 제보합니다」', run: () => res('지나가던 개발자', '「오, 제보 감사합니다! 패치는… 다음 주에…」 그가 감사 표시로 디버그 동전을 던져 준다. 동전에 「TODO」라고 새겨져 있다.', { gold: 12 }) },
      { t: '「패치 노트 언제 나와요?」', run: () => res('지나가던 개발자', '「…곧요.」 개발자의 눈이 흔들린다. 그는 「곧」이 얼마나 긴지 신뢰구간으로 말해 주지 않았다.', { status: { 고양: 1 } }) },
      { t: '「이 세계… 시뮬레이션이에요?」', run: () => res('지나가던 개발자', '타이핑하던 손이 멈춘다.\n「…세오한테 들었어요?」\n대답을 기다리기 전에 창이 닫힌다. 공기 중에 픽셀 몇 개가 늦게 사라진다.', { focus: 1 }) }])); } },
    // 6) 브이로거
    { w: 2, where: TOWN, run: () => memeEvent('vlog', '● REC', '구독 · 좋아요 · 알림 설정까지!', ['「안녕하세요 여러분~!」', '(셀카봉 휙)'], () => R('브이로거', 'sign', '셀카봉을 든 청년이 당신 얼굴에 수정구를 들이민다.\n「여러분! 지금 벨레스타에서 진짜 모험가를 만났습니다! 리액션 한번 부탁드려요!」', [
      { t: '브이 포즈를 취한다', run: () => res('브이로거', '「캬~ 이게 바로 썸네일이죠!」 영상이 광장 수정구 인기 1위에 올랐다. 사람들이 알아본다. 쑥스럽다.', { status: { 고양: 4 } }) },
      { t: '출연료를 요구한다', tag: '설득 13', run: ck('브이로거', '설득', 13, '「…광고 수익 나면 드릴게요.」 놀랍게도 그 자리에서 선불로 준다.', '「저희 채널 평균 조회수가 1만이라서요~」 …근데 중앙값은 12회였다.', { gold: 10 }, {}) },
      { t: '「평균 조회수 말고 중앙값을 말해요」', run: () => res('브이로거', '청년이 굳는다. 「…영상 하나가 터져서 평균만 높은 걸 어떻게…」\n그는 오늘 처음으로 솔직한 브이로그를 찍었다. 조회수가 더 잘 나왔다.', { focus: 1 }) }]), 0) },
    // 7) 갑자기 뮤지컬
    { w: 1, where: TOWN, run: () => memeEvent('musical', '♪ 갑자기 뮤지컬 ♪', '광장 전체가 노래하기 시작했다', ['♪ 평균~ 평균~', '♬ 표본평균~ (짝짝)'], () => R('갑자기 뮤지컬', 'sign', '분수가 솟구치고 조명이 켜진다. 모아 할멈이 앞치마를 펄럭이며 독창을 시작한다.\n「♪ 많이~ 던지면~ 가운데로~ 모이는 게~ 인생이야~」\n광장 사람들이 일제히 군무를 춘다. 모두가 당신을 본다. 당신 파트다.', [
      { t: '목청껏 부른다', tag: '설득 11', run: ck('갑자기 뮤지컬', '설득', 11, '「♪ 그것은~ 중심극한~ 정리~!」 기립박수. 누가 꽃다발 대신 동전을 던진다.', '음 이탈. 음악이 뚝 끊긴다. 모두가 아무 일 없었다는 듯 흩어진다. 아무도 그 얘기를 다시 하지 않는다.', { gold: 8, status: { 고양: 4 } }, { status: { 혼란: 1 } }) },
      { t: '박자에 맞춰 군무를 춘다', tag: '민첩 12', run: ck('갑자기 뮤지컬', '민첩', 12, '완벽한 칼군무. 리라가 눈물을 흘린다. 「드디어 내 화음이 완성됐어…」', '왼발 오른발이 엉켰다. 맨 앞줄에서.', { heal: 5, affs: { lyra: 2 } }, { hp: -1 }) },
      { t: '조용히 지나간다', run: () => res('갑자기 뮤지컬', '당신이 지나가자 노래가 뚝 멈춘다. 다들 평범하게 장을 본다. …방금 그건 뭐였지?', {}) }]), 0) },
    // 8) 엄친아 잔소리
    { w: 2, where: TOWN, run: () => memeEvent('jansori', '…그래서 몇 점 받았니?', '명절도 아닌데 친척 어른 출현', ['「어머, 너 많이 컸다?」', '(볼 꼬집)'], () => {
      const pct = (() => { try { const all = QUIZ.filter(q => q.ch >= 7 && !q.gen && !q.only); return Math.round(all.filter(q => S.solvedQ[q.id]).length / all.length * 100); } catch (e) { return 0; } })();
      return R('잔소리 대마왕', 'sign', `처음 보는 아주머니가 당신 볼을 꼬집는다. 「어머, 너 확통 공부한다며? 옆집 엄친아는 이번에 A+ 받았다더라~ 넌 진도 몇 퍼센트니?」`, [
        { t: `「저 진도 ${pct}%예요」 하고 솔직히 말한다`, run: () => res('잔소리 대마왕', pct >= 50 ? `「${pct}%?! …어머, 엄친아보다 높네?」 아주머니가 당황해서 용돈을 쥐여 준다.` : `「${pct}%? 어휴~ 그래도 꾸준히 하면 돼~」 의외로 따뜻하다. 귤 하나를 받았다.`, pct >= 50 ? { gold: 15 } : { heal: 4 }) },
        { t: '「엄친아는 표본이 1명이잖아요」', run: () => res('잔소리 대마왕', '「…뭐?」 아주머니가 처음으로 말문이 막힌다. 「표본… 1명…」 생존 편향과 선택 편향에 대해 5분간 설명했다. 아주머니가 수첩에 적는다.', { focus: 1 }) },
        { t: '「아 저 약속이…!」 하고 도망친다', tag: '민첩 10', run: ck('잔소리 대마왕', '민첩', 10, '골목으로 탈출 성공. 뒤에서 「밥은 먹고 다니니~?!」 소리가 들린다.', '「어딜 가~」 붙잡혔다. 30분간 엄친아 일대기를 들었다.', {}, { status: { 피로: 2 } }) }]);
    }, 0) }
  );
})();
