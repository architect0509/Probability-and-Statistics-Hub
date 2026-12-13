/* crowd.js — 그날의 행사에 사람들이 몰린다 + 밤에는 몇몇이 잠들어 있다
 *  · ♨ 온천의 날(08~21시): 광장 사람들 여럿이 벨레스타 대온천에
 *  · 📚 도서관 개방의 날(09~18시): 대도서관에
 *  · 🎉 여관 파티의 날(17~23시): 여관 1층에
 *  · 🛒 떠돌이 장터의 날(08~19시) · 🎪 분수 축제의 날(10~18시): 범주 상회(상점)에 손님이 북적
 *    → 행사장에 간 사람은 그동안 광장(마을)에서 보이지 않는다. 지금 퀘스트 길안내가 가리키는 사람은 데려가지 않는다
 *  · 🌙 밤(22~06시): 실내에 있는 사람 중 일부는 그날그날 무작위로 잠들어 있다(머리 위 Zzz). 말을 걸면 깨울지 고른다
 */
(function () {
  'use strict';
  const EV = {
    onsen: { map: 'onsen', from: 8, to: 21, n: 11 },
    study: { map: 'lib1', from: 9, to: 18, n: 8 },
    party: { map: 'inn1', from: 17, to: 23, n: 10 },
    market: { map: 'guild', from: 8, to: 19, n: 8 },   // 떠돌이 장터의 날: 범주 상회도 북적
    festival: { map: 'guild', from: 10, to: 18, n: 5 }
  };
  const KEEP = new Set(['owen', 'bruno', 'moa', 'saira', 'troll', 'pebble', 'mimic', 'pigeon']); // 광장의 기준이 되는 사람들은 자리를 지킨다
  const hs = s => { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const clk = () => (typeof gameClock === 'function' ? gameClock() : { hh: 12, n: 0 });
  function active() {
    if (typeof S === 'undefined' || !S || !S.dayEv) return null;
    const e = EV[S.dayEv.id]; if (!e) return null;
    const h = clk().hh; return (h >= e.from && h < e.to) ? e : null;
  }
  function guideNpc() { try { return (typeof GUIDE !== 'undefined' && GUIDE.target && GUIDE.target.npc) || null; } catch (e) { return null; } }
  function crowdList(e) {
    const g = guideNpc(), day = clk().n;
    const pool = Object.keys(NPCS).filter(id => { const n = NPCS[id]; return n && n.map === 'town' && !n.monster && !n.guard && !KEEP.has(id) && id !== g && n.look && (!n.when || n.when()); });
    return pool.sort((a, b) => hs(day + a + S.dayEv.id) - hs(day + b + S.dayEv.id)).slice(0, e.n);
  }
  function freeTiles(m) {
    const out = []; for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) { const c = m.g[y][x]; if (SOLID.has(c) || c === 'D' || c === 'v' || c === '^') continue; if (ACTORS.some(a => a.x === x && a.y === y)) continue; out.push([x, y]); }
    return out;
  }
  // 밤: 실내 사람 중 일부는 잠든다
  const isNight = () => { const h = clk().hh; return h >= 22 || h < 6; };
  function sleepers() {
    if (!MAP || MAP.theme !== 'interior' || !isNight() || (S.dayEv && S.dayEv.id === 'halluc')) return;
    const day = clk().n;
    for (const a of ACTORS) { if (!NPCS[a.id] || NPCS[a.id].monster) continue; if (hs(day + ':' + a.id) % 100 < 45) { a.sleep = true; a.wander = 0; a.moving = 0; } }
  }
  function after() {
    if (!S || !MAP) return;
    const e = active();
    if (e) {
      const list = crowdList(e);
      if (MAP.id === e.map) {
        const free = freeTiles(MAP).sort((p, q) => hs(p + '') - hs(q + ''));
        list.forEach((id, k) => { if (ACTORS.some(a => a.id === id) || !free[k]) return; if (!SPR[id]) { try { SPR[id] = buildSprite(NPCS[id].look); } catch (er) { return; } }
          const [x, y] = free[k]; ACTORS.push({ id, x, y, px: x * TS, py: y * TS, dir: 0, moving: 0, fr: 0, wander: 2, home: [x, y], t: Math.random() * 3000, spr: SPR[id], big: false, crowd: true }); });
      } else if (MAP.id === 'town') {
        for (let i = ACTORS.length - 1; i >= 0; i--) if (list.includes(ACTORS[i].id)) ACTORS.splice(i, 1);
      }
    }
    sleepers();
    MAP._crowdKey = key();
  }
  const key = () => { const e = active(); return (e ? S.dayEv.id : '-') + '|' + (isNight() ? 'n' : 'd'); };
  if (typeof spawnActors === 'function') {
    const _sa = spawnActors;
    window.spawnActors = spawnActors = function () { const r = _sa.apply(this, arguments); try { after(); } catch (e) { console.warn('[crowd]', e); } return r; };
  }
  // 시간이 지나 행사가 시작 · 끝나거나 밤이 되면 다시 배치 (대화 중엔 기다림)
  setInterval(() => {
    try {
      if (!S || !MAP || (typeof dlgOpen !== 'undefined' && dlgOpen) || (typeof cutOpen !== 'undefined' && cutOpen) || (typeof transitioning !== 'undefined' && transitioning)) return;
      if (MAP._crowdKey !== undefined && MAP._crowdKey !== key() && (MAP.id === 'town' || MAP.theme === 'interior')) spawnActors();
    } catch (e) {}
  }, 3000);
  // 잠든 사람 머리 위 Zzz
  const hookFront = () => {
    const base = window.drawFrontLayer; if (base && base._zz) return;
    const f = function (ctx, t) { if (typeof base === 'function') base.apply(this, arguments);
      try { for (const a of ACTORS) { if (!a.sleep) continue; for (let i = 0; i < 3; i++) { const k = ((t / 1400) + i / 3) % 1; ctx.globalAlpha = Math.sin(k * Math.PI) * .9; ctx.fillStyle = '#e8f0ff'; ctx.font = `bold ${5 + i}px sans-serif`; ctx.fillText('z', Math.round(a.px + 11 + k * 6 + i), Math.round(a.py - 8 - k * 10)); } ctx.globalAlpha = 1; } } catch (e) {} };
    f._zz = true; window.drawFrontLayer = f; try { drawFrontLayer = f; } catch (e) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookFront); else hookFront();
  setTimeout(hookFront, 1500);
  // 잠든 사람에게 말 걸기
  if (typeof npcTurn === 'function') {
    const _nt = npcTurn;
    window.npcTurn = npcTurn = function (id) {
      const a = typeof ACTORS !== 'undefined' && ACTORS.find(x => x.id === id && x.sleep);
      if (!a) return _nt.apply(this, arguments);
      const args = arguments, nm = (NPCS[id] && NPCS[id].n) || '누군가';
      const mumble = ['「…으음… 5분만…」', '「쿠울… 평균이… 냠냠…」', '「…아직 아침 아니잖아…」', '「…zzZ…」', '「…거기… 내 빵…」'][hs(id) % 5];
      return { who: id, title: nm, sub: '잠들어 있다', desc: `${nm}${(c => c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이' : '가')(nm.charCodeAt(nm.length - 1))} 쌔근쌔근 자고 있다.\n${mumble}`,
        choices: [{ t: '조용히 지나간다', run: () => null },
          { t: '살짝 흔들어 깨운다', tag: '호감 −1', run: () => { a.sleep = false; a.wander = 1; try { if (S.aff) S.aff[id] = (S.aff[id] !== undefined ? S.aff[id] : (NPCS[id].aff || 0)) - 1; } catch (e) {} const t = _nt.apply(this, args); if (t && typeof t.desc === 'string') t.desc = '「…으, 으응? 뭐야, 이 밤에…」 눈을 비비며 일어난다.\n\n' + t.desc; return t; } }] };
    };
  }
})();
