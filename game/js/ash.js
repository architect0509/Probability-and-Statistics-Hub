/* ash.js — 👁 환각의 날: 꽃 · 나비 · 새 · 굴뚝 연기 같은 생동감 대신 잿가루가 흩날린다
 *  · 바깥(마을 · 숲): 잿빛 가루가 천천히 떨어지며 흔들리고, 가끔 꺼져 가는 불씨가 섞인다. 꽃밭은 잿더미로 덮인다
 *  · 건물 안도 공기 중에 잿가루가 조금 떠다닌다
 *  · 환각의 날 = 312년 대분산 전쟁으로 마을 사람 모두가 몰살당한 미래의 잔상. 그날 사람들의 마지막 목소리가
 *    가끔 화면에 떠오른다(「지키지 못해서 미안해…」). 이 글자는 깨지지 않는다(hz-keep)
 */
(function () {
  'use strict';
  const isH = () => typeof S !== 'undefined' && S && S.dayEv && S.dayEv.id === 'halluc';
  let ash = [], last = 0, mapId = null;
  function draw(ctx, t, vx0, vy0, vx1, vy1) {
    const dt = last ? Math.min(60, t - last) : 16; last = t;
    if (mapId !== MAP.id) { ash = []; mapId = MAP.id; }
    const X0 = vx0 * 16, Y0 = vy0 * 16, X1 = (vx1 + 1) * 16, Y1 = (vy1 + 1) * 16, out = MAP.theme === 'town' || MAP.theme === 'forest';
    // 꽃밭 → 잿더미
    if (out) for (let y = Math.max(0, vy0); y <= Math.min(MAP.h - 1, vy1); y++) for (let x = Math.max(0, vx0); x <= Math.min(MAP.w - 1, vx1); x++) {
      if ((MAP.g[y] && MAP.g[y][x]) !== ',') continue;
      ctx.fillStyle = 'rgba(70,66,64,.85)'; ctx.fillRect(x * 16 + 1, y * 16 + 3, 14, 11);
      ctx.fillStyle = 'rgba(120,114,108,.8)'; ctx.fillRect(x * 16 + 3 + (x * 3 % 5), y * 16 + 5, 3, 1); ctx.fillRect(x * 16 + 8, y * 16 + 9 + (y % 3), 4, 1);
      if ((x * 7 + y * 13) % 11 === 0) { const g = .5 + .5 * Math.sin(t / 400 + x); ctx.fillStyle = `rgba(255,${90 + 60 * g | 0},40,${.5 + .4 * g})`; ctx.fillRect(x * 16 + 7, y * 16 + 8, 2, 1); }
    }
    const want = out ? 95 : 22;
    while (ash.length < want) ash.push(spawn(X0, Y0, X1, Y1, true));
    for (const p of ash) {
      p.life += dt; p.y += p.vy * dt; p.x += (Math.sin(t / p.sw + p.ph) * .012 + p.vx) * dt;
      if (p.life > p.max || p.y > Y1 + 8 || p.x < X0 - 16 || p.x > X1 + 16) { Object.assign(p, spawn(X0, Y0, X1, Y1, false)); continue; }
      const a = Math.min(1, p.life / 500, (p.max - p.life) / 700);
      if (p.ember) { const g = .5 + .5 * Math.sin(t / 120 + p.ph); ctx.fillStyle = `rgba(255,${110 + 80 * g | 0},50,${a * (.5 + .5 * g)})`; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }
      else { ctx.fillStyle = `rgba(${p.c},${p.c - 4},${p.c - 8},${a * .8})`; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s === 2 ? 1 : 1); if (p.s === 2) ctx.fillRect(Math.round(p.x) + 1, Math.round(p.y) + 1, 1, 1); }
    }
  }
  function spawn(X0, Y0, X1, Y1, any) {
    return { x: X0 + Math.random() * (X1 - X0), y: any ? Y0 + Math.random() * (Y1 - Y0) : Y0 - 6 - Math.random() * 30, vy: .006 + Math.random() * .01, vx: -.004 + Math.random() * .006,
      sw: 500 + Math.random() * 900, ph: Math.random() * 9, life: 0, max: 6000 + Math.random() * 7000, s: Math.random() < .55 ? 2 : 1, c: 130 + (Math.random() * 100 | 0), ember: Math.random() < .07 };
  }
  // ---- 속삭임
  const WH = ['지키지 못해서 미안해…', '미안해… 정말 미안해', '약속했잖아. 꼭 돌아온다고', '여기 있었어. 우리 다, 여기에', '그날도 하늘이 이렇게 붉었어', '네 이름을 불렀는데… 들렸어?', '도망쳐. 이번엔 늦지 마',
    '불이… 분수까지 왔어', '괜찮아. 아직 아무도 몰라', '기억해 줘. 우리가 있었다는 걸', '312년. 잊지 마', '손을 놓지 말았어야 했는데', '종소리가… 멈췄어', '다음엔 지켜 줄게. 꼭',
    // 전쟁으로 마을 사람 모두가 쓰러진 미래(312년 대분산 전쟁)의 메아리
    '종을 쳐! 전쟁이야!', '애들부터 성 안으로…! 서둘러!', '성문이… 성문이 뚫렸어요!', '할미가 막아 주마. 어서 가거라', '광장에 아무도 없어. 이제, 아무도', '아무도… 남지 않았어',
    '빵 굽는 냄새가 그리워', '이 마을, 정말 좋아했는데', '내일 같이 가자고 했잖아…', '여관 불은… 누가 꺼 줄까',
    // 살려 달라는 비명
    '살려 주세요…', '누구 없어요? 제발…', '여기 사람 있어요! 여기…!', '문 좀 열어 줘… 제발', '엄마, 어디 있어?', '아파… 너무 아파', '숨이… 안 쉬어져', '불이야! 불이야!', '제발, 아이만이라도…', '살려 줘… 살려…',
    // 후회
    '그때 도망쳤어야 했는데', '한 번만 더 안아 줄걸', '왜 아무도 오지 않았지', '미안하다는 말도 못 했어', '조금만 더 빨랐다면…', '괜찮다고 거짓말했어', '내일이 올 줄 알았어', '그 손을 왜 놓았을까'];
  // 작은 조각들 (화면 곳곳에 희미하게)
  const FRAG = ['살려', '제발', '미안해', '여기…', '엄마', '아파', '왜', '도와줘', '지켜 줘', '…누구', '숨', '불', '기다려', '같이 가'];
  const wst = document.createElement('style');
  wst.textContent = `.hz-wh { position: fixed; left: 50%; top: 34%; z-index: 60; transform: translate(-50%, -50%); max-width: 86vw; pointer-events: none; text-align: center; white-space: nowrap;
    font: 700 clamp(15px, 2.4vw, 22px) 'Galmuri11', serif; letter-spacing: .12em; color: #ffe6e0; text-shadow: 0 0 8px rgba(255,40,40,.75), 0 0 22px rgba(120,0,0,.8), 0 2px 0 #000; opacity: 0; filter: blur(3px); transition: opacity 1.6s ease, filter 1.6s ease, letter-spacing 5s ease; }
  .hz-wh.on { opacity: .82; filter: blur(.6px); letter-spacing: .2em; } .hz-wh.out { opacity: 0; filter: blur(5px); }
  .hz-wh::after { content: attr(data-t); position: absolute; left: 0; right: 0; top: 0; transform: translate(3px, 2px); opacity: .35; filter: blur(2.5px); color: #ff9a8a; } /* 먹먹한 잔향 */
  .hz-fr { position: fixed; z-index: 59; pointer-events: none; font: 400 clamp(10px, 1.3vw, 13px) 'Galmuri11', serif; color: rgba(255,200,190,.0); text-shadow: 0 0 6px rgba(160,0,0,.8); filter: blur(1.4px); transition: color 2.2s ease, filter 2.2s ease; white-space: nowrap; }
  .hz-fr.on { color: rgba(255,210,200,.42); filter: blur(.8px); } .hz-fr.out { color: rgba(255,200,190,0); filter: blur(3px); }
  @media (max-width: 520px) { .hz-wh { white-space: normal; } }`;
  document.head.appendChild(wst);
  let nextW = 0, order = [];
  function whisperNoise() { try { if (AudioSys && AudioSys.sfx) AudioSys.sfx('secret'); } catch (e) {} }
  function whisper() {
    if (!order.length) order = WH.map((_, i) => i).sort(() => Math.random() - .5);
    const el = document.createElement('div'); el.className = 'hz-wh hz-keep'; el.setAttribute('data-noglitch', '1'); const tx = WH[order.pop()]; el.textContent = tx; el.setAttribute('data-t', tx);
    document.body.appendChild(el);
    const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) setTimeout(frag, 600 + i * 900 + Math.random() * 700);
    requestAnimationFrame(() => el.classList.add('on'));
    setTimeout(() => el.classList.add('out'), 4800); setTimeout(() => el.remove(), 6800);
  }
  function frag() {
    const f = document.createElement('div'); f.className = 'hz-fr hz-keep'; f.textContent = FRAG[Math.floor(Math.random() * FRAG.length)] + (Math.random() < .5 ? '…' : '');
    f.style.left = (8 + Math.random() * 80) + 'vw'; f.style.top = (14 + Math.random() * 66) + 'vh'; document.body.appendChild(f);
    requestAnimationFrame(() => f.classList.add('on')); setTimeout(() => f.classList.add('out'), 2600 + Math.random() * 1500); setTimeout(() => f.remove(), 5600);
  }
  let nextF = 0;
  setInterval(() => { try { if (!isH() || (typeof cutOpen !== 'undefined' && cutOpen)) return; const now = Date.now(); if (now > nextF) { frag(); nextF = now + 5000 + Math.random() * 9000; } } catch (e) {} }, 1000);
  setInterval(() => {
    try {
      if (!isH() || typeof MAP === 'undefined' || !MAP) { nextW = 0; return; }
      const now = Date.now(); if (!nextW) { nextW = now + 6000 + Math.random() * 5000; return; }
      if (now < nextW) return;
      if ((typeof cutOpen !== 'undefined' && cutOpen) || document.querySelector('.hz-wh, .dcard')) { nextW = now + 4000; return; }
      whisper(); nextW = now + 16000 + Math.random() * 16000;
    } catch (e) {}
  }, 1000);
  if (typeof drawAmbient === 'function') {
    const _da = drawAmbient;
    window.drawAmbient = drawAmbient = function (ctx, t, vx0, vy0, vx1, vy1) {
      if (!isH() || !MAP) return _da.apply(this, arguments);
      try { ctx.save(); draw(ctx, t, vx0, vy0, vx1, vy1); ctx.restore(); } catch (e) {}
    };
  }
})();
