// =========================================================================
// 🌑 은근한 공포 — 귀여운 분위기와 어울리지 않게, 아주 가끔
//  1) NPC가 드물게 맥락 없는 한마디를 하고, 다음에 말을 걸면 「그런 말 안 했다」고 한다
//  2) 걷다 보면 아주 가끔 화면 가장자리에 사람 그림자가 스쳤다 사라진다
//  3) 새벽 3시대에 켜 두면 한 번, 누군가 같이 있는 듯한 말이 뜬다
//  4) 아주 가끔 상태 문구가 한 글자씩 어긋났다 돌아온다
// =========================================================================
'use strict';
(function () {
  const WHISPERS = [
    '「…너도 들었어? 벽 안에서 누가 숫자를 세. 하나, 둘, 셋… 열둘에서 꼭 멈춰.」',
    '「뒤에 있는 사람은 친구야? …아, 아니다. 아무도 없네.」',
    '「밤에 우물 들여다보지 마. 물에 비친 게 너보다 늦게 웃어.」',
    '「어제 너 여기 왔었잖아. 아니라고? …그럼 그건 누구였지.」',
    '「표본이 하나 늘었대. 아무도 안 넣었는데.」',
    '「네 이름, 장부에서 봤어. 날짜가 내일이던데.」',
    '「쉿. 지금은 말하면 안 돼. 듣고 있어.」'
  ];
  const DENY = [
    '「…아까? 난 그런 말 안 했는데. 오늘 너 처음 보는 거야.」',
    '「무슨 소리야? 나 하루 종일 여기서 아무 말도 안 했어.」',
    '「…그거 내 목소리였어? 이상하네.」'
  ];
  const SKIP = new Set(['easy', 'bia', 'skew', 'pinyang', 'seo', 'nobody']);

  // 1) NPC 대사 끼어들기 (만난 적 있는 인물, 약 2.5%, 하루 한 번까지)
  const baseNpcTurn = npcTurn;
  npcTurn = function (id, pre, extra) {
    const t = baseNpcTurn.apply(this, arguments);
    try {
      if (!t || SKIP.has(id) || !S || !S.flags) return t;
      const key = 'creep_said_' + id;
      if (S.flags[key] === 1) {            // 지난번에 이상한 말을 했던 사람
        S.flags[key] = 2;
        t.desc = DENY[Math.random() * DENY.length | 0] + '\n\n— ' + t.desc;
        return t;
      }
      const day = new Date().toDateString();
      if (!pre && S.flags['met_' + id] && S.creepDay !== day && Math.random() < 0.025) {
        S.creepDay = day; S.flags[key] = 1;
        t.desc = WHISPERS[Math.random() * WHISPERS.length | 0];
        setTimeout(() => { try { cutFx('glitch'); } catch (e) {} }, 350);
      }
    } catch (e) {}
    return t;
  };

  // 2) 화면 가장자리의 그림자
  const shade = document.createElement('div');
  shade.id = 'creep-shade';
  shade.innerHTML = '<svg viewBox="0 0 40 120" aria-hidden="true"><ellipse cx="20" cy="16" rx="11" ry="13"/><path d="M6 34 Q20 26 34 34 L37 120 L3 120 Z"/></svg>';
  document.body.appendChild(shade);
  let nextAt = 0;
  function busy() { return typeof started === 'undefined' || !started || dlgOpen || panelOpen || cutOpen || (typeof EVT !== 'undefined' && EVT) || document.hidden; }
  function showShade() {
    const left = Math.random() < .5;
    shade.className = left ? 'l' : 'r';
    shade.style.top = (18 + Math.random() * 50) + '%';
    void shade.offsetWidth; shade.classList.add('on');
    setTimeout(() => shade.classList.remove('on'), 520);
  }
  setInterval(() => {
    if (busy() || !S) return;
    const now = Date.now();
    if (!nextAt) { nextAt = now + (6 + Math.random() * 8) * 60000; return; }
    if (now < nextAt) return;
    const dark = (MAP && (MAP.dark || MAP.theme === 'dungeon' || MAP.theme === 'cave')) || (typeof isNight === 'function' && isNight());
    nextAt = now + (dark ? 5 : 9) * 60000 + Math.random() * 6 * 60000;
    showShade();
  }, 4000);

  // 3) 새벽 3시대 (현실 시간) — 세션당 한 번
  let late = false;
  setInterval(() => {
    if (late || busy()) return;
    const h = new Date().getHours();
    if (h === 3) { late = true; try { toast('이 시간에 공부하는 사람은 너 혼자가 아니야. 뒤는 돌아보지 마.'); } catch (e) {} }
  }, 20000);

  // 4) HUD 글자가 잠깐 어긋남 (아주 드물게)
  setInterval(() => {
    if (busy() || Math.random() > 0.04) return;
    const el = document.querySelector('#hud .topbar b, #hud .topbar .nm, #hud-name');
    if (!el || !el.textContent || el.dataset.creep) return;
    const orig = el.textContent; el.dataset.creep = '1';
    el.textContent = orig.split('').reverse().join('');
    setTimeout(() => { el.textContent = orig; delete el.dataset.creep; }, 180);
  }, 60000);
})();
