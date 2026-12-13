/* =========================================================================
 * 벨레스타 연대기 — 퀴즈 공식 힌트 · 자세한 풀이 · 공식 표지판
 * ========================================================================= */
'use strict';

// 퀴즈별: f = 쓰는 공식, s = 단계별 풀이
const QUIZ_HELP = {
  q9r1: { f: '분할표 자유도 = (r − 1)(c − 1)', s: ['행 2, 열 2', '(2 − 1)(2 − 1) = 1'] },
  q9r2: { f: '적합도 기대도수 E = n × p₀', s: ['선호가 같다면 p₀ = 1/5', '100 × 1/5 = 20'] },
  q9r3: { f: 'χ²₀ = Σ (nᵢ − eᵢ)² / eᵢ', s: ['nᵢ − eᵢ = 15, 0, −10, 0, −5', '제곱: 225, 0, 100, 0, 25 → 합 350', '350 / 20 = 17.5'] },
  q9r4: { f: 'χ²₀ > χ²(α, k − 1) 이면 H₀ 기각', s: ['자유도 5 − 1 = 4, χ²(0.05, 4) = 9.49', '17.5 > 9.49 → H₀ 기각', '5%로 선호도에 차이가 있다'] },
  q9r5: { f: 'χ² = Σ (O − E)² / E ~ χ²(k − 1)', s: ['(50 − 50)² / 50 = 0', '(47 − 50)² / 50 = 9/50,  (53 − 50)² / 50 = 9/50', '18 / 50 = 0.36'] },
  q9r6: { f: '자유도 = (k − 1)(r − 1)', s: ['정당선호도 3단계, 투표 여부 2가지', '(3 − 1)(2 − 1) = 2'] },
  q9r7: { f: 'E = 행 합 × 열 합 / 전체', s: ['약함 행 합 431, 투표함 열 합 975, 전체 1275', '975 × 431 / 1275 ≈ 329.6'] },
  q9r8: { f: 'p값 < α 이면 H₀ 기각', s: ['유의확률 0.0001 은 0.01 보다 훨씬 작다', '1%에서도 귀무가설 기각', '정당선호도에 따라 투표율이 다르다'] },
  q9r9: { f: 'E = n × p₀', s: ['5범주가 모두 같다면 p₀ = 1/5', '100 × 1/5 = 20'] },
  q9r10: { f: 'χ² = Σ (O − E)² / E', s: ['차이: 38, −11, −2, −12, −13', '제곱합: 1444 + 121 + 4 + 144 + 169 = 1882', '1882 / 20 = 94.1'] },
  q9r11: { f: 'χ²₀ > χ²(α, k − 1) 이면 H₀ 기각', s: ['자유도 5 − 1 = 4, 기각치 9.488', '94.1 > 9.488 → 귀무가설 기각'] },
  q10a: { f: 'x̄ = Σx / n,  ȳ = Σy / n', s: ['15 / 5 = 3', '19 / 5 = 3.8'] },
  q10b: { f: 'b₁ = Sxy / Sxx = (Σxy − n·x̄·ȳ) / (Σx² − n·x̄²)', s: ['Sxy = 64 − 5 × 3 × 3.8 = 64 − 57 = 7', 'Sxx = 55 − 5 × 3² = 55 − 45 = 10', 'b₁ = 7 / 10 = 0.7'] },
  q10c: { f: 'b₀ = ȳ − b₁·x̄', s: ['0.7 × 3 = 2.1', '3.8 − 2.1 = 1.7'] },
  q10d: { f: 'ŷ = b₀ + b₁x', s: ['합계: Σx = 15, Σy = 19, Σxy = 64, Σx² = 55', 'b₁ = 7 / 10 = 0.7', 'b₀ = 3.8 − 0.7 × 3 = 1.7 → ŷ = 1.7 + 0.7x'] },
  q10e: { f: 'ŷ = b₀ + b₁x 에 x 대입', s: ['0.7 × 6 = 4.2', '1.7 + 4.2 = 5.9'] },
  q10f: { f: 'b₀ = ȳ − b₁·x̄', s: ['ŷ = b₀ + b₁x = ȳ + b₁(x − x̄)', 'x = x̄ 이면 ŷ = ȳ → 점 (x̄, ȳ)를 지난다'] },
  q7a: { f: '오차한계 E = z(α/2) × σ/√n   (95% → z = 1.96)', s: ['σ를 아니까 Z를 쓴다. 95%면 z(0.025) = 1.96', '표준오차 σ/√n = 0.021/√100 = 0.021/10 = 0.0021', '오차한계 = 1.96 × 0.0021 = 0.004116 ≈ 0.0041'] },
  q7b: { f: '모비율 구간: p̂ ± z·√(p̂(1−p̂)/n)', s: ['p̂ = 430/1000 = 0.43', '표준오차 = √(0.43 × 0.57 / 1000) = √0.0002451 ≈ 0.01566', '하한 = 0.43 − 1.96 × 0.01566 = 0.43 − 0.0307 ≈ 0.399'] },
  q7c: { f: 'σ 모름 + n < 30 → t분포, 자유도 = n − 1', s: ['모분산을 모르면 표본표준편차 s를 대신 쓴다', '표본이 작으면 s의 흔들림까지 반영해야 해서 정규분포 대신 t분포', '자유도 = n − 1 = 10 − 1 = 9'] },
  q7d: { f: '폭 = 2 × z(α/2) × σ/√n', s: ['95% → z = 1.96, 99% → z = 2.576', '임계값 z가 커지면 폭도 그만큼 커진다', '더 확신하려면 그물(구간)을 더 넓게 던져야 한다'] },
  q7e: { f: '폭 ∝ 1/√n', s: ['폭을 1/2로 → 1/√n을 1/2로 → √n을 2배로', '√n이 2배가 되려면 n은 2² = 4배'] },
  q7f: { f: '오차한계 E = z·√(p̂(1−p̂)/n)', s: ['p̂ = 30/100 = 0.3, 1 − p̂ = 0.7', '√(0.3 × 0.7 / 100) = √0.0021 ≈ 0.0458', 'E = 1.96 × 0.0458 ≈ 0.0898'] },
  q7g: { f: '90% → 양쪽 꼬리 5%씩 → z(0.05)', s: ['신뢰수준 90%이면 바깥 10%를 양쪽에 나눈다', '한쪽 꼬리 넓이 0.05인 z값 = 1.645', '(95% → 1.96, 99% → 2.576도 같이 외워 두자)'] },
  q7h: { f: '점추정값 = p̂₁ − p̂₂', s: ['p̂_A = 72/1000 = 0.072', 'p̂_B = 28/800 = 0.035', '차 = 0.072 − 0.035 = 0.037'] },
  q7i: { f: 'n ≥ z²·p̂(1−p̂) / E²   (p̂ 모르면 0.5)', s: ['비율을 모르면 p̂(1−p̂)가 가장 큰 0.5 × 0.5 = 0.25를 쓴다', '1.96² × 0.25 / 0.03² = 3.8416 × 0.25 / 0.0009 = 1067.1', '사람은 0.1명을 조사할 수 없으니 무조건 올림 → 1068'] },
  q7j: { f: '「95%」는 방법의 성공률이다', s: ['μ는 정해진 값이라 확률적으로 움직이지 않는다', '움직이는 건 표본마다 달라지는 구간', '같은 방법으로 구간을 100번 만들면 약 95번이 μ를 포함한다'] },
  q7k: { f: '상한 = x̄ + z·σ/√n', s: ['σ/√n = 4/√64 = 4/8 = 0.5', '1.96 × 0.5 = 0.98', '상한 = 50 + 0.98 = 50.98'] },
  q8a: { f: '제1종 오류(α): H₀ 참인데 기각 / 제2종 오류(β): H₀ 거짓인데 채택', s: ['「참인데 기각」 = 무고한 사람을 유죄로', '그 확률의 상한이 유의수준 α'] },
  q8b: { f: '기각역 위치 = 대립가설 부등호 방향', s: ['H₁: μ > μ₀ → 표본평균이 충분히 클 때 기각', '그래서 오른쪽 꼬리 (우측검정), 5%면 Z > 1.645'] },
  q8c: { f: 'Z = (x̄ − μ₀) / (σ/√n)', s: ['σ/√n = 12/√36 = 12/6 = 2', 'x̄ − μ₀ = 95 − 100 = −5', 'Z = −5/2 = −2.5'] },
  q8d: { f: '양측 α=0.05 → 양쪽에 0.025씩 → z(0.025)', s: ['양측검정은 α를 반으로 나눠 양쪽 꼬리에 둔다', '꼬리 넓이 0.025인 z값 = 1.96 → 기각역 |Z| > 1.96'] },
  q8e: { f: '검정력 = 1 − β', s: ['β = H₀가 거짓인데 채택할 확률(놓칠 확률)', '검정력 = 제대로 잡아낼 확률 = 1 − β'] },
  q8f: { f: '짝지은 자료 → d = x − y,  t = d̄ / (s_d/√n), 자유도 n−1', s: ['같은 사람을 두 번 잰 값은 서로 독립이 아니다', '차이 d 하나의 표본으로 바꿔 한 표본 t검정을 한다 → 쌍체비교'] },
  q8g: { f: 'Z = (p̂ − p₀) / √(p₀(1−p₀)/n)', s: ['p̂ = 87/125 = 0.696', '표준오차 = √(0.75 × 0.25 / 125) = √0.0015 ≈ 0.0387', 'Z = (0.696 − 0.75)/0.0387 = −0.054/0.0387 ≈ −1.39'] },
  q8h: { f: '검정: 표준오차에 p₀ / 추정: 표준오차에 p̂', s: ['검정은 「H₀가 참이라면?」에서 시작한다', '그래서 분모에 가설값 p₀를 넣는다'] },
  q8i: { f: 'p̄ = (X₁ + X₂) / (n₁ + n₂)', s: ['H₀: p₁ = p₂ 이면 두 집단은 같은 비율 하나를 공유한다', '그 공통 비율을 두 표본을 합쳐서 추정 → 합동비율'] },
  q8j: { f: 'p값 < α 이면 기각, 아니면 채택', s: ['p값 0.03, α 0.01', '0.03 > 0.01 이므로 1% 기준으로는 충분히 드물지 않다 → 기각 못함', '(α가 0.05였다면 기각)'] },
  q8k: { f: '합동분산 t검정 자유도 = n₁ + n₂ − 2', s: ['각 표본에서 평균을 하나씩 추정하느라 자유도 2개를 잃는다', '20 + 15 − 2 = 33'] },
  q8l: { f: 'χ²₀ = (n − 1)s² / σ₀² = Σ(x − x̄)² / σ₀²', s: ['(n−1)s²는 편차 제곱합 Σ(x − x̄)²과 같다 = 40', 'χ²₀ = 40 / 2.25 ≈ 17.8', '자유도 5의 χ²(0.05) = 11.07보다 크니 기각'] },
};

// 공식 표지판 (맵 곳곳에 자동 배치)
const FORMULA_LESSONS = {
  f_table: { t: '⭐ 임계값 비석', ch: 7, x: 'z(0.05) = 1.645   z(0.025) = 1.96   z(0.005) = 2.576\n단측 5% → 1.645 / 양측 5% → 1.96 / 양측 1% → 2.576 / 단측 1% → 2.33\n\nt(0.025, 9) = 2.262   t(0.025, 8) = 2.306   t(0.05, 9) = 1.833\nχ²(0.05, 1) = 3.84   χ²(0.05, 2) = 5.991   χ²(0.05, 4) = 9.488\nχ²(0.05, 5) = 11.07  χ²(0.01, 6) = 16.81\n\n(비석 아래 낙서: 「이거 외우면 시험 반은 끝」)' },
  f_ci_z: { t: '공식 석판 · 모평균 구간 (σ 앎)', ch: 7, x: 'x̄ − z(α/2)·σ/√n  ≤  μ  ≤  x̄ + z(α/2)·σ/√n\n\n대표본(n ≥ 30)이면 σ 대신 s 써도 됨' },
  f_ci_t: { t: '공식 석판 · 모평균 구간 (소표본)', ch: 7, x: 'x̄ ± t(α/2, n−1) · s/√n\n\n교재의 S(n으로 나눔)를 쓰면  x̄ ± t · S/√(n−1)\n두 식은 같은 값이다' },
  f_ci_p: { t: '공식 석판 · 모비율 구간', ch: 7, x: 'p̂ ± z(α/2) · √( p̂(1 − p̂) / n )\n\n뉴스의 「오차범위 ±3%p」 = z × 표준오차' },
  f_ci_diff: { t: '공식 석판 · 두 평균·비율 차의 구간', ch: 7, x: '(x̄₁ − x̄₂) ± z · √( σ₁²/n₁ + σ₂²/n₂ )\n(p̂₁ − p̂₂) ± z · √( p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂ )\n\n차를 구해도 분산은 더한다. 구간에 0이 없으면 차이가 있다.' },
  f_n: { t: '공식 석판 · 필요한 표본 크기', ch: 7, x: '평균: n ≥ ( z·σ / E )²\n비율: n ≥ z² · p̂(1−p̂) / E²   (모르면 p̂ = 0.5)\n\n결과는 무조건 올림' },
  f_var: { t: '공식 석판 · 모분산', ch: 7, x: '(n−1)s²/σ² ~ χ²(n−1)\n구간: (n−1)s²/χ²(α/2)  ≤ σ² ≤  (n−1)s²/χ²(1−α/2)\n검정: χ²₀ = (n−1)s²/σ₀²' },
  f_z_test: { t: '공식 석판 · 평균의 검정', ch: 8, x: 'Z = (x̄ − μ₀) / (σ/√n)     (σ 앎 · 대표본)\nt = (x̄ − μ₀) / (s/√n), 자유도 n−1     (소표본)\n\n양측: |Z| > 1.96 / 우측: Z > 1.645 / 좌측: Z < −1.645 (5%)' },
  f_p_test: { t: '공식 석판 · 비율의 검정', ch: 8, x: 'Z = (p̂ − p₀) / √( p₀(1 − p₀)/n )\n\n두 비율:  p̄ = (X₁ + X₂)/(n₁ + n₂)\nZ = (p̂₁ − p̂₂) / √( p̄(1−p̄)(1/n₁ + 1/n₂) )' },
  f_two: { t: '공식 석판 · 두 평균의 검정', ch: 8, x: 'σ 앎·대표본: Z = (x̄₁ − x̄₂) / √( σ₁²/n₁ + σ₂²/n₂ )\n소표본·등분산: sₚ² = [(n₁−1)s₁² + (n₂−1)s₂²] / (n₁+n₂−2)\n               t = (x̄₁ − x̄₂) / ( sₚ√(1/n₁ + 1/n₂) )\n짝지은 자료: t = d̄ / (s_d/√n), 자유도 n−1' },
  f_err: { t: '공식 석판 · 오류와 p값', ch: 8, x: 'α = P(H₀ 기각 | H₀ 참)   제1종 오류\nβ = P(H₀ 채택 | H₀ 거짓)  제2종 오류\n검정력 = 1 − β\np값 < α → 기각' },
  f_chi: { t: '공식 석판 · 카이제곱 검정', ch: 9, x: 'χ² = Σ (O − E)² / E   (기각역은 언제나 오른쪽)\n적합도: E = n·pᵢ₀, 자유도 k − 1\n분할표: E = 행합 × 열합 / n, 자유도 (r−1)(c−1)' },
  f_indep: { t: '공식 석판 · 독립성 vs 동질성', ch: 9, x: '한 집단에서 두 변수를 함께 → 독립성 검정\n여러 집단에서 각각 뽑아 한 변수 비율 → 동질성 검정\n계산 방법은 똑같다. 질문이 다를 뿐.' }
};
Object.assign(LESSONS, FORMULA_LESSONS);

// 어디에 둘지: [맵, x, y] (근처 빈 땅을 찾아 자동으로 세움)
const EXTRA_SIGNS = [
  ['town', 'rel', 3, 3, 'btn_dont'], ['town', 'rel', 1, -9, 'sign_pi'], ['town', 'rel', -22, 12, 'sign_nothing'],
  ['town', 'rel', 0, 9, 'f_table'], ['town', 'rel', -12, -2, 'f_ci_z'], ['town', 'rel', 12, -2, 'f_z_test'], ['town', 'rel', -14, 4, 'f_ci_p'],
  ['town', 'rel', 14, 4, 'f_p_test'], ['town', 'rel', -6, -13, 'f_ci_t'], ['town', 'rel', 8, -13, 'f_err'], ['town', 'rel', 10, 13, 'f_chi'],
  ['town', 'rel', -10, 14, 'f_two'], ['town', 'rel', 22, -6, 'f_indep'], ['town', 'rel', -24, -6, 'f_n'],
  ['forest', 'abs', 18, 16, 'f_ci_diff'], ['forest', 'abs', 30, 22, 'f_table'], ['cave', 'abs', 12, 6, 'f_var'], ['dun1', 'abs', 26, 16, 'f_chi']
];

// ---------------- 맵 곳곳의 보물상자 ----------------
Object.assign(CHESTS, {
  t_plaza: { gold: 12, item: 'bread', note: '광장 상인이 깜빡하고 둔 것 같다. 빵은 역시 탔다.' },
  t_river: { gold: 8, item: 'rod', note: '강가 상자. 「낚시는 표본 추출이다」라는 쪽지.' },
  t_alley: { gold: 20, trap: { s: '운', dc: 10, hp: 2, st: ['혼란', 1], msg: '뚜껑을 열자 「꽝!」이라고 적힌 용수철 인형이 튀어나온다.' }, note: '쪽지: 「p < 0.05 축하합니다」' },
  t_wallN: { gold: 15, item: 'potion', note: '경비병의 비상 상자. 브루노한텐 비밀.' },
  t_wallW: { gold: 10, item: 'herb' },
  t_east: { gold: 25, item: 'coin', trap: { s: '민첩', dc: 12, hp: 3, st: ['출혈', 1], msg: '경첩에 숨은 쥐덫이 손가락을 문다.' }, note: '행운의 동전이 반짝인다.' },
  t_garden: { item: 'clover', gold: 5, note: '꽃밭 한가운데. 네잎 클로버가 정확히 하나.' },
  t_south: { gold: 30, note: '「세금 낼 돈」이라고 적힌 주머니. …죄송합니다.' },
  t_forest1: { gold: 14, item: 'herb', note: '나무꾼의 점심 상자. 점심은 이미 없다.' },
  t_forest2: { gold: 22, item: 'potion', trap: { s: '민첩', dc: 11, hp: 3, st: ['출혈', 1], msg: '벌집이 상자 뒤에 붙어 있었다.' } },
  t_forest3: { gold: 9, item: 'jelly', note: '끈적하다. 카이의 친척일지도.' },
  t_cave1: { gold: 28, item: 'torch', note: '광부들이 두고 간 상자.' },
  t_cave2: { gold: 35, trap: { s: '운', dc: 12, hp: 5, st: ['출혈', 2], msg: '천장에서 돌이 떨어진다.' }, item: 'potion' },
  t_dun: { gold: 45, item: 'potion', trap: { s: '지능', dc: 12, hp: 6, st: ['혼란', 2], msg: '상자에 걸린 마법진이 번쩍인다.' } }
});
const EXTRA_CHESTS = [
  ['town', 'rel', 5, 4, 't_plaza'], ['town', 'rel', -18, 6, 't_river'], ['town', 'rel', 9, 11, 't_alley'], ['town', 'rel', 3, -24, 't_wallN'],
  ['town', 'rel', -30, 2, 't_wallW'], ['town', 'rel', 27, 3, 't_east'], ['town', 'rel', -9, 20, 't_garden'], ['town', 'rel', 15, 22, 't_south'],
  ['forest', 'abs', 10, 8, 't_forest1'], ['forest', 'abs', 36, 12, 't_forest2'], ['forest', 'abs', 20, 26, 't_forest3'],
  ['cave', 'abs', 20, 10, 't_cave1'], ['cave', 'abs', 33, 22, 't_cave2'], ['dun1', 'abs', 10, 20, 't_dun']
];

// ---------------- 튜토리얼 ----------------
const TUTORIAL = [
  { i: '🗺️', t: '벨레스타에 온 걸 환영해요', b: '수학 덕후들이 모여 사는 성곽 도시예요. 정해진 길은 없어요. 돌아다니며 사람들과 얘기하고, 문제를 풀고, 이상한 일을 겪으면 돼요.', k: [['방향키 / WASD', '이동'], ['E / 스페이스', '말 걸기 · 조사하기'], ['휠 · +/−', '확대 · 축소'], ['Q / M', '퀘스트 · 지도']] },
  { i: '🎲', t: '선택지와 판정', b: '대화마다 선택지 3개와 직접 입력칸이 있어요. 태그가 붙은 행동은 주사위(d20) + 능력치로 성공 여부가 갈리고, 실패하면 HP나 호감도 같은 대가를 치러요.', k: [['힘 · 민첩', '몸 쓰는 일'], ['지능 · 정신', '머리 쓰는 일 · 버티기'], ['설득 · 운', '말발 · 요행'], ['🎯 집중', '한 번 +3 보너스']] },
  { i: '📝', t: '문제와 풀이', b: 'NPC나 게시판이 2학기 확통 문제를 내요. 맞히면 골드와 보상! 모르겠으면 「📐 공식 힌트」(무료)나 「📖 자세한 풀이」(보상 절반)를 누르세요. 틀리면 풀이가 자동으로 나와요.', k: [['파란 밑줄 용어', '마우스를 올리면 개념 + 예시'], ['공식 석판', '맵 곳곳에서 공식 확인'], ['입력칸에 「모르겠다」', '풀이 보기']] },
  { i: '🎒', t: '아이템', b: '가방(🎒)에서 아이템을 확인하고 쓸 수 있어요.', k: [['🧪 빨간 물약', 'HP 크게 회복'], ['🌿 해독초', '출혈·혼란·피로 치료'], ['🍎 사과 · 🍞 빵', 'HP 조금 회복'], ['🍄 버섯', '먹으면… 운에 맡기기'], ['🗝 열쇠 · 📕 고서', '퀘스트 물건']] },
  { i: '📦', t: '세상과 상호작용', b: '맵 곳곳에 골드와 아이템이 든 상자가 있어요. 함정이 있을 수도 있으니 「살피고 연다」도 고려해 보세요. 나무를 흔들고, 상자를 밀고, 꽃을 꺾고, 벤치에 앉을 수도 있어요.', k: [['📦 보물상자', '골드 · 아이템 (함정 주의)'], ['나무 · 덤불', '하루에 한 번 뒤지기'], ['상자 · 통', '걸어가서 밀기'], ['🏆 업적', '내 정보에서 확인']] },
  { i: '📜', t: '이야기', b: '메인 이야기는 특정 장소에 도착하면 컷씬으로 진행돼요. 퀘스트 창(📜)에서 진행도를 볼 수 있어요. 하지만 서두르지 않아도 돼요. 낮과 밤, 장소마다 음악도 바뀌니 천천히 둘러보세요.', k: [['📜 퀘스트', '진행 중인 일과 진행도'], ['💾 저장', '자동 저장']] }
];
// 튜토리얼 화면마다 실제 게임 창(대화창 · 문제 창 · 가방 · 퀘스트 · 벨폰)을 작게 띄워 함께 보여 준다
// ※ 인물 그림은 제공된 초상화(portraitHTML)만 쓴다. 새로 그리지 않는다.
['move', 'dlg', 'quiz', 'bag', 'world', 'quest'].forEach((u, j) => { if (TUTORIAL[j]) TUTORIAL[j].ui = u; });
if (!TUTORIAL.some(p => p.ui === 'phone')) TUTORIAL.push({ i: '📱', ui: 'phone', t: '벨폰', b: '오른쪽 위 📱 버튼(P 키)으로 벨폰을 열어요. 지도 · 퀘스트 · 가방 · 일기가 앱으로 들어 있어요. 「벨스타그램」에는 친구가 된 마을 사람들이 글을 올려요. 댓글을 남기면 답글이 달려요.', k: [['📱 / P', '벨폰 열기'], ['📸 벨스타그램', '게시물 · 댓글 · 답글'], ['🗺 지도', '드래그 · 휠로 둘러보기'], ['✕ 닫기 · Esc', '벨폰 닫기']] });
function tutPix(k) { return typeof window.pixHTML === 'function' ? window.pixHTML(k, '') : ''; }
function tutPortrait(id) { try { return (typeof portraitHTML === 'function' && NPCS[id]) ? portraitHTML(id, NPCS[id].look, 'smile') : ''; } catch (e) { return ''; } }
function tutUI(kind) {
  const W = (title, inner, cls) => `<div class="tw ${cls || ''}">${title ? `<div class="tw-t">${title}</div>` : ''}${inner}</div>`;
  if (kind === 'move') return `<div class="tscene"><div class="ts-hud"><span>📱</span><span>💰 120</span><span class="grow">📍 분수 광장 · 1일째 낮</span><span>⛶</span></div>
    <div class="ts-map"><i class="ts-me"></i><i class="ts-npc" style="left:68%;top:38%"></i><i class="ts-npc" style="left:30%;top:62%"></i><span class="ts-bub" style="left:68%;top:38%">E</span></div>
    <div class="ts-keys"><div class="kk"><b></b><b>▲</b><b></b><b>◀</b><b>▼</b><b>▶</b></div><div class="kb"><b>E</b><small>말 걸기</small></div></div></div>`;
  if (kind === 'dlg') return W('', `<div class="tw-dlg"><div class="tw-por">${tutPortrait('bruno')}</div><div class="tw-tx"><b class="tw-nm">브루노 · 남문 경비대장</b><p>「통행증은? …없다고? 그럼 하나만 물어보지.」</p></div></div>
    <div class="tw-ch"><button>① 공손하게 사정한다 <em>설득 12</em></button><button>② 담을 넘는다 <em>민첩 14</em></button><button>③ 그냥 돌아간다</button></div>
    <div class="tw-in">✎ 직접 입력…<span>🎲 d20 + 능력치</span></div>`, 'dlg');
  if (kind === 'quiz') return W('📝 게시판 문제', `<p class="tw-q">주사위를 두 번 던질 때, 눈의 합이 7일 확률은?</p>
    <div class="tw-op"><button>1/12</button><button class="ok">1/6 ✔</button><button>1/4</button><button>7/36</button></div>
    <div class="tw-row"><button class="h">📐 공식 힌트</button><button class="h">📖 자세한 풀이</button></div>`, 'quiz');
  if (kind === 'bag') return W('🎒 가방', `<div class="tw-grid">${['potion', 'carrot', 'acorn', 'scroll', 'coin', 'candle', 'feather', 'letter'].map((k, j) => `<div class="tw-it">${tutPix(k)}${j < 3 ? `<i>×${3 - j}</i>` : ''}</div>`).join('')}</div><div class="tw-use"><b>🧪 빨간 물약</b> HP를 크게 회복한다 <button>사용</button></div>`, 'bag');
  if (kind === 'world') return `<div class="tscene world"><div class="ts-tiles">${['', '', 'box', '', 'acorn', '', '', '', 'coin'].map(k => `<div class="tt">${k ? tutPix(k) : ''}</div>`).join('')}</div><span class="ts-bub big" style="left:50%;top:16%">E · 연다</span>
    ${W('📦 보물상자', '<div class="tw-ch"><button>그냥 연다</button><button>살피고 연다 <em>지능 10</em></button></div>', 'mini')}</div>`;
  if (kind === 'quest') return W('📜 퀘스트', `<div class="tw-qs"><div><b>⭐ 메인 · 대분산의 비밀</b><small>추정의 탑에 오른다</small><i style="--p:40%"></i></div><div><b>🗺 순례 · 네 방위</b><small>왕실 정원 · 대나무숲 · 안개숲</small><i style="--p:66%"></i></div><div><b>☕ 마르타의 부탁</b><small>빵 반죽 표본 모으기</small><i style="--p:15%"></i></div></div>`, 'quest');
  if (kind === 'phone') return `<div class="tphone"><div class="tp-bar"><span>📶 BELLA-net</span><span>12:00</span></div><div class="tp-apps">${[['📸', '벨스타그램', 'linear-gradient(135deg,#ffc46a,#c8308a)'], ['🗺', '지도', 'linear-gradient(135deg,#8ff0ff,#0a8ae8)'], ['📜', '퀘스트', 'linear-gradient(135deg,#fff09a,#ff9a1a)'], ['🎒', '가방', 'linear-gradient(135deg,#ffd8a0,#e87a2a)'], ['📔', '일기', 'linear-gradient(135deg,#e8c8ff,#9a4af0)'], ['⚙', '설정', 'linear-gradient(135deg,#f0f4fa,#8a98b0)']].map(([i, n, g]) => `<div class="tp-app"><span style="background:${g}">${i}</span><small>${n}</small></div>`).join('')}</div><div class="tp-close">✕ 닫기</div></div>`;
  return '';
}
function showTutorial(i = 0) {
  let el = document.getElementById('tut');
  if (!el) { el = document.createElement('div'); el.id = 'tut'; document.body.appendChild(el); }
  const p = TUTORIAL[i], last = i >= TUTORIAL.length - 1;
  el.innerHTML = `<div class="tut-card tut2"><div class="tut-ui" aria-hidden="true">${tutUI(p.ui)}</div>
    <div class="tut-main"><div class="tut-head"><span class="tut-ic">${p.i}</span><h3>${p.t}</h3><small>${i + 1} / ${TUTORIAL.length}</small></div>
    <div class="tut-step">${TUTORIAL.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="tut-body"><p>${p.b}</p><div class="tut-k">${p.k.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div></div>
    <div class="tut-nav"><button class="tut-skip">건너뛰기</button><span></span>${i > 0 ? '<button class="tut-prev">◀ 이전</button>' : ''}<button class="tut-next">${last ? '모험 시작!' : '다음 ▶'}</button></div></div></div>`;
  el.classList.add('open'); if (typeof held !== 'undefined') held.dir = -1;
  window._tutOpen = true;
  const close = () => { el.classList.remove('open'); window._tutOpen = false; if (typeof setFlag === 'function') { setFlag('tut_seen'); save(); } };
  el.querySelector('.tut-skip').onclick = close;
  el.querySelector('.tut-next').onclick = () => !last ? showTutorial(i + 1) : close();
  const pv = el.querySelector('.tut-prev'); if (pv) pv.onclick = () => showTutorial(i - 1);
  el.onkeydown = null;
  if (typeof glossify === 'function') glossify(el.querySelector('.tut-body p'));
}
(function tutCss() {
  const st = document.createElement('style');
  st.textContent = `
  #tut { padding: max(8px, env(safe-area-inset-top)) max(8px, env(safe-area-inset-right)) max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left)); }
  .tut-card.tut2 { width: min(880px, 100%); max-height: 100%; display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); gap: 16px; padding: 16px; box-sizing: border-box; overflow: hidden; }
  .tut2 .tut-ui { min-height: 0; display: flex; align-items: center; justify-content: center; background: #2a2036; border-radius: 6px; padding: 12px; box-shadow: inset 0 0 0 2px #120a16, inset 0 0 0 4px #4a3a5a; overflow: hidden; }
  .tut2 .tut-main { min-height: 0; display: flex; flex-direction: column; }
  .tut2 .tut-head { display: flex; align-items: center; gap: 8px; } .tut2 .tut-ic { font-size: 26px; } .tut2 .tut-head h3 { flex: 1; margin: 0; text-align: left; font-size: 18px; } .tut2 .tut-head small { color: #8a7060; font-weight: 800; font-size: 11px; }
  .tut2 .tut-step { justify-content: flex-start; margin: 6px 0 8px; }
  .tut2 .tut-body { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding-right: 2px; }
  .tut2 .tut-body p { font-size: 13.5px; line-height: 1.7; margin: 0 0 10px; }
  .tut2 .tut-k { grid-template-columns: 1fr; gap: 5px; } .tut2 .tut-k div { padding: 6px 10px; font-size: 12.5px; }
  .tut2 .tut-nav { flex: none; margin-top: 10px; }
  /* 미리보기 창들 */
  .tw { width: 100%; max-width: 380px; background: linear-gradient(180deg, #fdf6e6, #f3e2bc); color: #2a1d2b; border-radius: 5px; box-shadow: 0 0 0 2px #3b2a20, 0 0 0 4px #d9b56a, 0 0 0 6px #3b2a20, 0 10px 20px rgba(0,0,0,.4); padding: 10px; font-size: 12px; box-sizing: border-box; }
  .tw button { font: inherit; border: 0; cursor: default; }
  .tw-t { font-weight: 900; margin: -2px 0 8px; font-size: 12.5px; }
  .tw-dlg { display: flex; gap: 10px; align-items: flex-start; } .tw-por { flex: none; width: 64px; height: 64px; border-radius: 6px; overflow: hidden; background: #e8dcc8; box-shadow: 0 0 0 2px #3b2a20; }
  .tw-por > * { width: 100% !important; height: 100% !important; margin: 0 !important; max-width: none !important; } .tw-por .dlgpic { background-image: url(assets/portraits_cut.webp); background-size: 800% 800%; background-repeat: no-repeat; } .tw-por img { object-fit: cover; object-position: 50% 12%; }
  .tw-nm { display: inline-block; background: #4a2f55; color: #ffd84d; padding: 2px 8px; border-radius: 3px; font-size: 11px; } .tw-tx p { margin: 5px 0 0; line-height: 1.55; }
  .tw-ch { display: grid; gap: 4px; margin-top: 8px; } .tw-ch button { text-align: left; background: #fffdf7; box-shadow: inset 0 0 0 1.5px #e3cfa3; border-radius: 4px; padding: 5px 8px; display: flex; justify-content: space-between; gap: 6px; }
  .tw-ch em { font-style: normal; font-size: 10px; background: #4a2f55; color: #ffd84d; padding: 1px 6px; border-radius: 3px; white-space: nowrap; }
  .tw-in { margin-top: 6px; display: flex; justify-content: space-between; color: #8a7060; background: #fff; border-radius: 4px; padding: 5px 8px; box-shadow: inset 0 0 0 1.5px #d8c49a; font-size: 11px; } .tw-in span { color: #4a2f55; font-weight: 800; }
  .tw-q { margin: 0 0 8px; font-weight: 800; line-height: 1.5; } .tw-op { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; } .tw-op button { background: #fffdf7; box-shadow: inset 0 0 0 1.5px #e3cfa3; border-radius: 4px; padding: 6px; font-weight: 800; }
  .tw-op button.ok { background: #d8f4c8; box-shadow: inset 0 0 0 2px #4aa84a; color: #1a5a1a; } .tw-row { display: flex; gap: 5px; margin-top: 7px; } .tw-row .h { flex: 1; background: #4a2f55; color: #ffd84d; border-radius: 4px; padding: 5px; font-weight: 800; font-size: 11px; }
  .tw-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; } .tw-it { position: relative; aspect-ratio: 1; border-radius: 5px; overflow: hidden; box-shadow: 0 0 0 1.5px #c8a86a; } .tw-it i { position: absolute; right: 2px; bottom: 1px; font: 900 10px sans-serif; font-style: normal; color: #fff; text-shadow: 0 1px 0 #000; }
  .tw-it img, .tt img { image-rendering: pixelated; }
  .tw-use { margin-top: 7px; display: flex; align-items: center; gap: 6px; font-size: 11px; } .tw-use b { white-space: nowrap; } .tw-use button { margin-left: auto; background: #4a2f55; color: #ffd84d; border-radius: 4px; padding: 3px 10px; font-weight: 800; }
  .tw-qs { display: grid; gap: 7px; } .tw-qs div { background: #fffdf7; box-shadow: inset 0 0 0 1.5px #e3cfa3; border-radius: 4px; padding: 6px 8px; display: flex; flex-direction: column; gap: 2px; } .tw-qs small { color: #6a5040; font-size: 10.5px; }
  .tw-qs i { height: 6px; border-radius: 3px; background: linear-gradient(90deg, #c4799a var(--p), #e8dcc0 var(--p)); margin-top: 3px; }
  .tscene { position: relative; width: 100%; max-width: 380px; aspect-ratio: 4 / 3; border-radius: 4px; overflow: hidden; background: repeating-linear-gradient(0deg, #6ab04a 0 16px, #62a644 16px 32px); box-shadow: 0 0 0 2px #120a16; }
  .ts-hud { position: absolute; left: 6px; right: 6px; top: 6px; display: flex; gap: 4px; } .ts-hud span { background: linear-gradient(180deg, #c8884a, #8a5a2a); color: #fff8e0; font: 800 10px 'Galmuri11', sans-serif; padding: 4px 6px; border-radius: 3px; box-shadow: 0 0 0 1.5px #3a2010; white-space: nowrap; } .ts-hud .grow { flex: 1; overflow: hidden; text-overflow: ellipsis; }
  .ts-map { position: absolute; inset: 34px 8px 8px; background: radial-gradient(circle at 50% 50%, #d8c8a0 0 22%, transparent 23%), linear-gradient(90deg, transparent 44%, #d8c8a0 44% 56%, transparent 56%), linear-gradient(0deg, transparent 44%, #d8c8a0 44% 56%, transparent 56%); }
  .ts-me, .ts-npc { position: absolute; width: 12px; height: 12px; border-radius: 50%; transform: translate(-50%, -50%); } .ts-me { left: 50%; top: 50%; background: #ffd84d; box-shadow: 0 0 0 2px #2a1d2b; animation: tsWalk 2.4s steps(6) infinite alternate; } .ts-npc { background: #fff; box-shadow: 0 0 0 2px #2a1d2b; }
  @keyframes tsWalk { to { left: 64%; top: 42%; } }
  .ts-bub { position: absolute; transform: translate(-50%, -190%); background: #fff; color: #2a1d2b; font: 900 10px 'Galmuri11', sans-serif; padding: 2px 6px; border-radius: 4px; box-shadow: 0 0 0 1.5px #2a1d2b; animation: tsBob 1s ease-in-out infinite alternate; } .ts-bub.big { font-size: 11px; transform: translate(-50%, 0); }
  @keyframes tsBob { to { margin-top: -3px; } }
  .ts-keys { position: absolute; left: 10px; right: 10px; bottom: 10px; display: flex; justify-content: space-between; align-items: flex-end; }
  .kk { display: grid; grid-template-columns: repeat(3, 20px); gap: 2px; } .kk b, .kb b { display: flex; align-items: center; justify-content: center; height: 20px; background: rgba(255,255,255,.88); border-radius: 3px; font-size: 9px; color: #2a1d2b; box-shadow: 0 2px 0 #2a1d2b; } .kk b:empty { visibility: hidden; }
  .kb { display: flex; flex-direction: column; align-items: center; gap: 3px; } .kb b { width: 30px; height: 30px; font-size: 14px; background: #ffd84d; } .kb small { font: 800 9.5px 'Galmuri11', sans-serif; color: #fff; text-shadow: 0 1px 0 #000; }
  .tscene.world { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 10px; box-sizing: border-box; gap: 8px; }
  .ts-tiles { position: absolute; inset: 10px 10px auto; display: grid; grid-template-columns: repeat(9, 1fr); gap: 0; } .tt { aspect-ratio: 1; }
  .tw.mini { max-width: 260px; position: relative; } .tw.mini .tw-t { margin-bottom: 4px; }
  .tphone { width: 100%; max-width: 380px; aspect-ratio: 16 / 10; border-radius: 16px; padding: 8px 18px; box-sizing: border-box; background: linear-gradient(180deg, #8ad8ff, #1e8af0); box-shadow: 0 0 0 2px #1a4a7a, inset 0 0 0 2px rgba(255,255,255,.8); position: relative; display: flex; flex-direction: column; }
  .tp-bar { display: flex; justify-content: space-between; font: 800 9.5px 'Galmuri11', sans-serif; color: #fff; text-shadow: 0 1px 0 #0a3a7a; } .tp-apps { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); align-content: center; gap: 8px; }
  .tp-app { display: flex; flex-direction: column; align-items: center; gap: 3px; } .tp-app span { width: 36px; height: 36px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 18px; box-shadow: 0 2px 0 rgba(0,0,0,.25), inset 0 0 0 1.5px rgba(255,255,255,.6); }
  .tp-app small { font: 800 9.5px 'Galmuri11', sans-serif; color: #fff; text-shadow: 0 1px 0 #0a3a7a; } .tp-app:first-child span { animation: tsBob 1s ease-in-out infinite alternate; }
  .tp-close { position: absolute; right: 10px; top: 6px; font: 900 9.5px 'Galmuri11', sans-serif; background: #fff; color: #0a4a8a; padding: 2px 7px; border-radius: 8px; }
  /* 세로로 좁은 화면: 미리보기 위 · 설명 아래 */
  @media (max-width: 640px) and (orientation: portrait) {
    .tut-card.tut2 { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); gap: 10px; padding: 12px; }
    .tut2 .tut-ui { padding: 8px; max-height: 34vh; } .tut2 .tut-ui > * { max-height: calc(34vh - 16px); }
    .tut2 .tut-ui .tscene, .tut2 .tut-ui .tphone { width: auto; height: calc(34vh - 16px); }
  }
  /* 가로로 낮은 화면 (휴대폰 가로): 글씨와 여백을 줄여 한 화면에 */
  @media (max-height: 480px) {
    .tut-card.tut2 { padding: 10px; gap: 10px; }
    .tut2 .tut-head h3 { font-size: 15px; } .tut2 .tut-ic { font-size: 20px; } .tut2 .tut-step { margin: 4px 0 5px; }
    .tut2 .tut-body p { font-size: 12px; line-height: 1.55; margin-bottom: 6px; } .tut2 .tut-k div { padding: 4px 8px; font-size: 11px; }
    .tut2 .tut-nav { margin-top: 6px; } .tut2 .tut-nav button { padding: 7px 11px; font-size: 12px; }
    .tut2 .tut-ui { padding: 6px; } .tw { font-size: 10.5px; padding: 7px; } .tw-por { width: 46px; height: 46px; } .tw-ch { gap: 3px; margin-top: 5px; } .tw-ch button { padding: 3px 7px; }
    .tut2 .tut-ui .tscene, .tut2 .tut-ui .tphone { width: auto; height: calc(100vh - 56px); max-width: 100%; }
  }
  @media (prefers-reduced-motion: reduce) { .ts-me, .ts-bub, .tp-app span { animation: none !important; } }`;
  document.head.appendChild(st);
})();
