/* =========================================================================
 * 벨레스타 연대기 — 능력치 도우미 (stattips.js)
 *  · 판정이 붙은 선택지 옆에 지금 능력치로 성공할 확률(%)을 보여 준다
 *  · 판정에 실패하면 그 능력치를 키우는 방법을 한 줄로 알려 준다
 *  · 「내 정보」에 능력치별로 쓰이는 곳과 키우는 법을 정리해 둔다
 *  · 「성장」 선택지에 그 능력치가 어디에 쓰이는지 붙인다
 * ========================================================================= */
'use strict';

const STAT_INFO = {
  힘: { use: '대련 · 밀기 · 힘쓰는 일', tips: [
    '퀘스트를 끝내면 나오는 「성장」에서 힘을 고른다 (최대 HP도 +2)',
    '대장간 볼칸에게 자유도 광석을 주고 t-검을 만든다 (힘 +2)',
    '피로 상태면 힘 −1 · 신전 세레나에게 기도하면 풀린다'] },
  민첩: { use: '몰래 하기 · 훔치기 · 피하기', tips: [
    '「성장」에서 민첩을 고른다',
    '광장의 견습 기사 레온과 대련해 이기면 검정력 훈장 (민첩 +1)',
    '피로 상태면 민첩 −2 · 신전 세레나에게 기도하면 풀린다'] },
  지능: { use: '지적하기 · 분석 · 외우기', tips: [
    '「성장」에서 지능을 고른다',
    '혼란 상태면 지능 −2 · 신전 치료(8골드)로 풀린다',
    '표지판을 소리 내어 외우면(지능 11) 집중력이 1 오른다'] },
  정신: { use: '버티기 · 기도 · 어두운 곳', tips: [
    '「성장」에서 정신을 고른다 (최대 HP도 +2)',
    '슬라임 젤리 (정신 +1): 연금술 공방 지하의 카이를 진정시키거나 키아라 가게에서 45골드',
    '고양 상태면 정신 +2 · 광장 리라의 노래(2골드)나 키아라의 수상한 물약',
    '어두운 곳에서는 횃불이 있으면 +2'] },
  설득: { use: '흥정 · 부탁 · 뇌물', tips: [
    '「성장」에서 설득을 고른다',
    '고양 상태면 설득 +1 · 광장 리라의 노래(2골드)',
    '호감도가 아주 낮은 상대에게는 더 어렵다 · 먼저 이야기를 나누고 부탁을 들어 주자',
    '의심받음 상태면 설득 −3 · 상태가 풀린 뒤에 다시 시도하자'] },
  운: { use: '도박 · 운세 · 줍기', tips: [
    '모아 할멈의 분수에 동전을 던져 행운의 동전을 받는다 (운 +1)',
    '네잎 클로버를 찾는다 (운 +1)',
    '축복 상태면 운 +2 · 세레나에게 기도하거나 데이지에게 꽃을 산다',
    '저주 상태면 운 −3 · 신전 치료로 풀린다'] }
};
const STAT_COMMON_TIP = '판정 직전에 「집중 사용」을 켜면 +3. 집중력은 표지판 외우기, 이지 쌤, 문제 풀이로 모인다.';

// 지금 능력치로 난이도 dc를 넘길 확률 (d20: 20은 무조건 성공, 1은 무조건 실패)
function statChance(stat, dc, withFocus) {
  if (!S || !S.stats || S.stats[stat] === undefined) return null;
  let mod = statVal(stat) - 5;
  if (MAP && MAP.dark && stat === '정신' && has('torch')) mod += 2;
  if (withFocus) mod += 3;
  let ok = 0;
  for (let r = 1; r <= 20; r++) if (r === 20 || (r !== 1 && r + mod >= dc)) ok++;
  return ok * 5;
}
function chanceClass(p) { return p >= 60 ? 'hi' : p >= 35 ? 'mid' : 'lo'; }

function paintChances() {
  const armed = typeof focusArmed !== 'undefined' && focusArmed && S.focus > 0;
  document.querySelectorAll('#dlg-choices .choice .tag').forEach(tag => {
    const old = tag.querySelector('.pct'); if (old) old.remove();
    const m = tag.textContent.match(/^(힘|민첩|지능|정신|설득|운)(?:\s*판정)?\s*(\d+)/);
    if (!m) return;
    const p = statChance(m[1], +m[2], armed); if (p == null) return;
    const em = document.createElement('em'); em.className = 'pct ' + chanceClass(p);
    em.textContent = `성공 ${p}%`; em.title = `${m[1]} ${statVal(m[1])} 기준${armed ? ' · 집중 +3 포함' : ''}`;
    tag.appendChild(em);
  });
}

(function patchStats() {
  const baseOpenTurn = openTurn;
  openTurn = function (turn) { const r = baseOpenTurn.apply(this, arguments); try { paintChances(); } catch (e) {} return r; };
  const baseSync = syncFocusBtn;
  syncFocusBtn = function () { const r = baseSync.apply(this, arguments); try { paintChances(); } catch (e) {} return r; };

  const baseCheck = check;
  check = function (stat, dc) {
    const r = baseCheck.apply(this, arguments);
    if (!r.ok && STAT_INFO[stat]) {
      const need = dc - (statVal(stat) - 5);
      const tip = STAT_INFO[stat].tips[Math.floor(Math.random() * STAT_INFO[stat].tips.length)];
      r.line += `<span class="stip">${need > 15 ? `지금 ${stat}(으)로는 쉽지 않다. ` : ''}${stat} 올리는 법: ${tip}</span>`;
    }
    return r;
  };

  const baseGrow = growTurn;
  growTurn = function (g) {
    const t = baseGrow.apply(this, arguments);
    (t.choices || []).forEach(c => { const st = STATS.find(s => c.t.startsWith(s)); if (st && STAT_INFO[st]) c.tag = STAT_INFO[st].use; });
    return t;
  };

  const baseOpen = openPanel;
  openPanel = function (kind) {
    const r = baseOpen.apply(this, arguments);
    if (kind === 'info') {
      try {
        const body = document.getElementById('panel-body'), h4s = [...body.querySelectorAll('h4')];
        const anchor = h4s.find(h => h.textContent.startsWith('판정 규칙'));
        const box = document.createElement('div'); box.className = 'stx';
        box.innerHTML = `<h4>능력치 키우는 법</h4><p class="stx-c">${esc(STAT_COMMON_TIP)}</p>` + STATS.map(st => {
          const I = STAT_INFO[st], v = statVal(st), p = statChance(st, 12);
          return `<details class="stx-r"><summary><b>${st}</b><span class="stx-v">${v}</span><span class="stx-u">${esc(I.use)}</span><span class="stx-p ${chanceClass(p)}">난이도 12 성공 ${p}%</span></summary><ul>${I.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
        }).join('');
        if (anchor) anchor.before(box); else body.appendChild(box);
      } catch (e) { console.warn('stattips', e); }
    }
    return r;
  };
})();
