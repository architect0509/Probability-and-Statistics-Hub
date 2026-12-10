/* =========================================================================
 * 벨레스타 연대기 — 대사 속 확통 용어 풀이 (마우스를 올리거나 누르면 뜸)
 * k: 찾을 낱말들, d: 개념, e: 쉬운 예시
 * ========================================================================= */
'use strict';
const GLOSS = [
  { id: 'sd', t: '표준편차 (σ, s)', k: ['표준편차'], d: '값들이 평균에서 평균적으로 얼마나 떨어져 있는지. 분산에 루트를 씌운 값이라 단위가 원래 자료와 같다.', e: '빵 무게가 평균 100g, 표준편차 2g이면 대부분 98~102g 근처. 표준편차 20g이면 들쭉날쭉한 빵집.' },
  { id: 'var', t: '분산 (σ², s²)', k: ['분산'], d: '평균과의 차이를 제곱해서 평균 낸 값. 퍼짐 정도를 나타낸다.', e: '시험 점수 70, 80, 90의 평균은 80. 차이는 −10, 0, 10 → 제곱 평균 = 200/3 ≈ 66.7.' },
  { id: 'mean', t: '평균 (μ, x̄)', k: ['표본평균', '모평균', '평균'], d: 'μ는 모집단 전체의 평균(보통 모름), x̄는 뽑은 표본의 평균(계산 가능). x̄로 μ를 추측한다.', e: '학교 전체 학생 키 평균이 μ. 30명만 재서 낸 평균이 x̄.' },
  { id: 'prop', t: '모비율 · 표본비율 (p, p̂)', k: ['모비율', '표본비율', '비율'], d: 'p는 모집단에서 어떤 특성을 가진 비율, p̂ = X/n은 표본에서 센 비율.', e: '1000명 중 430명이 찬성 → p̂ = 0.43. 전국민의 진짜 찬성 비율이 p.' },
  { id: 'pop', t: '모집단 · 표본', k: ['모집단', '표본'], d: '모집단은 알고 싶은 전체, 표본은 실제로 조사한 일부. 표본으로 모집단을 추측하는 게 통계.', e: '국 전체(모집단)를 다 먹어 보지 않고 한 숟갈(표본)만 맛본다. 단, 잘 저어야(무작위) 한다.' },
  { id: 'ci', t: '신뢰구간', k: ['신뢰구간', '구간추정'], d: '모수가 들어 있을 것으로 보는 범위. 「점추정 ± 오차한계」 꼴.', e: '「키 평균은 170±2cm (95%)」 → 168~172cm. 같은 방법으로 100번 만들면 약 95번이 진짜 평균을 포함.' },
  { id: 'cl', t: '신뢰수준 (1−α)', k: ['신뢰수준', '95%', '99%', '90%'], d: '구간을 만드는 방법이 모수를 잡아낼 확률. 높일수록 구간이 넓어진다.', e: '그물로 물고기 잡기. 99% 확실히 잡으려면 그물(구간)을 더 크게 던져야 한다.' },
  { id: 'moe', t: '오차한계 (E)', k: ['오차한계', '오차범위'], d: '임계값 × 표준오차. 신뢰구간의 반폭.', e: '여론조사 「오차범위 ±3%p」 = 1.96 × √(p̂(1−p̂)/n) ≈ 0.03.' },
  { id: 'se', t: '표준오차 (SE)', k: ['표준오차'], d: '추정량(예: x̄)이 표본마다 얼마나 흔들리는지의 표준편차. σ/√n.', e: '한 명 키는 ±10cm로 흔들려도, 100명 평균은 ±1cm만 흔들린다 (10/√100).' },
  { id: 'pe', t: '점추정', k: ['점추정', '추정값', '추정량'], d: '모수를 숫자 하나로 추측하는 것. x̄로 μ를, p̂로 p를 추정한다.', e: '「반 평균 키는 아마 168cm」처럼 한 값으로 찍기.' },
  { id: 'df', t: '자유도 (df)', k: ['자유도'], d: '마음대로 정할 수 있는 값의 개수. 평균을 하나 추정할 때마다 하나씩 줄어든다.', e: '세 수의 평균이 10이면 앞의 두 수는 아무거나 가능하지만 마지막 수는 저절로 정해진다 → 자유도 2.' },
  { id: 't', t: 't분포', k: ['t분포', 't검정', 't값'], d: '모분산을 모르고 표본이 작을 때 쓰는 분포. 정규분포보다 꼬리가 두껍고, 자유도가 크면 정규분포에 가까워진다.', e: '친구 5명 키만으로 반 평균을 추정 → s도 불안하니 더 넉넉한 t분포를 쓴다.' },
  { id: 'z', t: '정규분포 · Z', k: ['정규분포', '표준정규', 'Z값', 'Z 값'], d: '평균 중심의 종 모양 분포. Z = (값 − 평균)/표준편차로 바꾸면 표준정규분포.', e: '키 175cm, 평균 170, 표준편차 5 → Z = 1. 「평균보다 표준편차 하나만큼 크다」.' },
  { id: 'chi', t: '카이제곱 (χ²)', k: ['카이제곱', 'χ²'], d: '관측도수와 기대도수가 얼마나 어긋나는지를 Σ(O−E)²/E로 잰 값. 항상 0 이상, 기각역은 오른쪽.', e: '주사위 60번에 6이 25번 나왔다면 기대 10번과 크게 어긋나 χ²가 커진다 → 수상한 주사위.' },
  { id: 'alpha', t: '유의수준 (α)', k: ['유의수준'], d: '귀무가설이 맞는데도 기각해 버릴 위험을 어디까지 허용할지 정한 값. 보통 5%, 1%.', e: '「무죄인 사람을 유죄로 할 확률은 5%까지만 참겠다」는 법원의 기준.' },
  { id: 'pv', t: 'p값', k: ['p값', 'p-value', 'p 값'], d: '귀무가설이 참이라고 할 때, 지금 같은 결과(혹은 더 극단)가 나올 확률. α보다 작으면 기각.', e: '동전을 10번 던져 10번 앞면. 공정한 동전이라면 그럴 확률 ≈ 0.001 → p값이 아주 작으니 「이 동전 수상하다」.' },
  { id: 'h0', t: '귀무가설 (H₀)', k: ['귀무가설', 'H₀'], d: '「차이 없다 / 효과 없다」는 기본 가정. 증거로 뒤집을 대상.', e: '재판의 「피고는 무죄다」. 증거가 충분해야 뒤집힌다.' },
  { id: 'h1', t: '대립가설 (H₁)', k: ['대립가설', 'H₁'], d: '연구자가 보이고 싶은 주장. 귀무가설이 기각되면 채택된다.', e: '「새 약이 효과가 있다」, 「이 주사위는 6이 더 잘 나온다」.' },
  { id: 'rej', t: '기각 · 채택', k: ['기각역', '기각', '채택'], d: '검정통계량이 기각역에 들어가면 H₀를 기각. 채택은 「H₀가 맞다」는 증명이 아니라 「뒤집을 증거가 부족」하다는 뜻.', e: '증거 부족으로 풀려났다고 무죄가 증명된 건 아니다.' },
  { id: 'e1', t: '제1종 · 제2종 오류', k: ['제1종 오류', '제2종 오류', '1종 오류', '2종 오류'], d: '제1종(α): H₀가 참인데 기각. 제2종(β): H₀가 거짓인데 채택.', e: '1종 = 화재 아닌데 경보 울림, 2종 = 진짜 불났는데 경보 안 울림.' },
  { id: 'pw', t: '검정력 (1−β)', k: ['검정력'], d: 'H₀가 거짓일 때 제대로 기각할 확률. 표본이 클수록 커진다.', e: '실력 좋은 탐지견일수록 숨긴 물건을 잘 찾는다 = 검정력이 높다.' },
  { id: 'ts', t: '검정통계량', k: ['검정통계량'], d: '표본 결과를 하나의 숫자(Z, t, χ² 등)로 바꾼 것. 이 값으로 기각 여부를 판단.', e: 'Z = (95 − 100)/2 = −2.5 → 「평균보다 표준오차 2.5개만큼 작다」.' },
  { id: 'tail', t: '양측 · 단측 검정', k: ['양측검정', '단측검정', '우측검정', '좌측검정', '양측', '단측'], d: '대립가설이 ≠이면 양측(양쪽 꼬리), > 이나 < 이면 단측(한쪽 꼬리).', e: '「무게가 다르다」 → 양측. 「무게가 덜 나간다(사기다)」 → 좌측.' },
  { id: 'cv', t: '임계값', k: ['임계값', '1.96', '1.645', '2.576'], d: '기각역의 경계가 되는 값. 신뢰수준·유의수준에 따라 정해진다.', e: '양측 5% → ±1.96, 단측 5% → 1.645, 양측 1% → ±2.576.' },
  { id: 'exp', t: '기대도수 · 관측도수', k: ['기대도수', '관측도수'], d: '관측도수(O)는 실제로 센 수, 기대도수(E)는 가설이 맞다면 나왔어야 할 수.', e: '공정한 주사위 60번 → 각 눈 기대도수 10. 실제로 센 게 관측도수.' },
  { id: 'ct', t: '분할표', k: ['분할표'], d: '두 범주형 변수를 행과 열로 놓고 개수를 센 표. 기대도수 = 행합 × 열합 ÷ 전체.', e: '학력(행) × 만족도(열) 표.' },
  { id: 'ind', t: '독립성 검정', k: ['독립성 검정', '독립성'], d: '한 집단에서 두 변수를 함께 조사해 서로 관련이 있는지 본다.', e: '회사원 300명의 학력과 직무 만족도가 관련 있을까?' },
  { id: 'hom', t: '동질성 검정', k: ['동질성 검정', '동질성'], d: '여러 집단에서 따로 뽑아, 한 변수의 비율이 집단마다 같은지 본다.', e: '서울·부산·광주에서 각각 200명씩 뽑아 지지 후보 비율이 같은지.' },
  { id: 'gof', t: '적합도 검정', k: ['적합도 검정', '적합도'], d: '관측된 분포가 가설로 정한 분포와 맞는지 본다. 자유도 = 범주 수 − 1.', e: '주사위가 정말 1/6씩 나오는지, 혈액형 비율이 알려진 비율과 같은지.' },
  { id: 'pool', t: '합동분산 · 합동비율', k: ['합동분산', '합동비율'], d: '두 집단이 같은 분산(또는 비율)을 가진다고 보고, 두 표본을 합쳐 더 정확히 추정한 값.', e: '두 반 점수 분산이 같다고 보고 두 반 자료를 섞어 분산 하나를 구함.' },
  { id: 'pair', t: '쌍체비교 (짝지은 자료)', k: ['쌍체', '짝지은', '대응표본'], d: '같은 대상을 두 번 잰 자료. 차이 d 하나의 표본으로 보고 t검정.', e: '다이어트 전후 몸무게. 사람마다 「전 − 후」를 구해서 평균이 0인지 본다.' },
  { id: 'out', t: '이상치', k: ['이상치', '아웃라이어'], d: '다른 값들과 동떨어진 값. 평균과 표준편차를 크게 흔든다.', e: '반 평균 용돈 3만 원인데 한 명이 300만 원 → 평균이 확 뛴다.' },
  { id: 'clt', t: '중심극한정리', k: ['중심극한정리'], d: '표본이 충분히 크면(n ≥ 30 정도) 원래 분포가 무엇이든 표본평균은 정규분포에 가까워진다.', e: '주사위 하나는 평평한 분포지만, 30개 평균을 여러 번 내 보면 종 모양이 된다.' },
  { id: 'bias', t: '편향 · 불편추정량', k: ['불편추정량', '편향'], d: '추정량의 기대값이 모수와 같으면 불편(편향 없음). s²에서 n−1로 나누는 이유.', e: '저울이 항상 1kg 더 나오면 편향. 들쭉날쭉해도 평균적으로 맞으면 불편.' },
  { id: 'bin', t: '이항분포', k: ['이항분포'], d: '성공 확률 p인 시행을 n번 할 때 성공 횟수의 분포. 평균 np, 분산 np(1−p).', e: '동전 10번 던져 앞면 개수. 평균 5개.' },
  { id: 'poi', t: '포아송 분포', k: ['포아송'], d: '일정 시간·공간에서 드물게 일어나는 사건의 횟수 분포. 평균 = 분산 = λ.', e: '1시간 동안 가게에 오는 손님 수, 한 페이지의 오타 수.' }
];
const GLOSS_RE = (() => {
  const all = []; GLOSS.forEach(g => g.k.forEach(k => all.push([k, g.id])));
  all.sort((a, b) => b[0].length - a[0].length);
  const map = {}; all.forEach(([k, id]) => { map[k] = id; });
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return { re: new RegExp(all.map(a => esc(a[0])).join('|'), 'g'), map };
})();
const GLOSS_BY = Object.fromEntries(GLOSS.map(g => [g.id, g]));

// 요소 안의 글자에서 용어를 찾아 밑줄 표시 (같은 용어는 한 번만)
function glossify(root) {
  if (!root) return;
  const seen = new Set(), walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walker.nextNode()) { const n = walker.currentNode; if (n.parentElement && n.parentElement.closest('.term, code, button, .symleg, .lore-doc')) continue; nodes.push(n); }
  nodes.forEach(node => {
    const txt = node.nodeValue; GLOSS_RE.re.lastIndex = 0;
    let m, last = 0, frag = null;
    while ((m = GLOSS_RE.re.exec(txt))) {
      const id = GLOSS_RE.map[m[0]]; if (seen.has(id)) continue; seen.add(id);
      frag = frag || document.createDocumentFragment();
      frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
      const sp = document.createElement('span'); sp.className = 'term'; sp.dataset.g = id; sp.textContent = m[0]; frag.appendChild(sp);
      last = m.index + m[0].length;
    }
    if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); node.parentNode.replaceChild(frag, node); }
  });
}
// 말풍선
(function initGlossTip() {
  const tip = document.createElement('div'); tip.id = 'gtip'; document.body.appendChild(tip);
  let cur = null;
  const show = el => {
    const g = GLOSS_BY[el.dataset.g]; if (!g) return; cur = el;
    tip.innerHTML = `<div class="gt-t">📘 ${g.t}</div><div class="gt-d">${g.d}</div><div class="gt-e"><b>예시</b> ${g.e}</div>`;
    if (typeof mathify === 'function') mathify(tip);
    tip.classList.add('on');
    if (typeof diaryGloss === 'function') diaryGloss(el.dataset.g);
    const r = el.getBoundingClientRect(), tw = Math.min(320, window.innerWidth - 16);
    tip.style.width = tw + 'px';
    let x = r.left + r.width / 2 - tw / 2; x = Math.max(8, Math.min(window.innerWidth - tw - 8, x));
    tip.style.left = x + 'px';
    const h = tip.offsetHeight;
    tip.style.top = (r.top - h - 10 > 8 ? r.top - h - 10 : r.bottom + 10) + 'px';
  };
  const hide = () => { tip.classList.remove('on'); cur = null; };
  document.addEventListener('mouseover', e => { const t = e.target.closest && e.target.closest('.term'); if (t) show(t); else if (cur && !e.target.closest('#gtip')) hide(); });
  document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.term'); if (t) { e.stopPropagation(); if (cur === t) hide(); else show(t); } else if (cur) hide(); }, true);
  window.addEventListener('scroll', hide, true);
})();
