/* =========================================================================
 * 벨레스타 연대기 — 「벨레스타의 그늘」 숨겨진 기록 (lore.js)
 *  이상한 것 가득한 도시 아래 묻힌 이야기. 길바닥의 편지, 벽의 새김글, 찢긴 기록, 벽화로 조금씩 드러난다.
 *  · 맵마다 한산한 바닥(벽화는 벽 바로 아래)에 자동 배치 · 밟으면 읽는다 · 일기장의 「기록」 탭에서 다시 읽기
 *  · 저장: S.lore = { id: 읽은 시각 }
 * ========================================================================= */
'use strict';

// kind: letter 편지 · page 찢긴 기록 · carving 새김글 · mural 벽화 · doll 인형
const LORE_BITS = [
  { id: 'lr01', map: 'town', kind: 'letter', t: '빗물에 젖은 공고문',
    x: '— 벨레스타 왕국 칙령 제1호 —\n\n모든 시민은 이번 달 그믐까지 측정에 응할 것.\n키, 몸무게, 말의 속도, 손의 방향, 눈의 빛깔, 웃음의 횟수.\n평균에서 세 표준편차 밖에 놓인 자는 「표본 재조정」을 위해 숲 너머 시설로 이송한다.\n\n가족은 슬퍼하지 말 것. 이는 도시 전체의 분산을 줄이는 영광된 일이다.\n\n— 섭정 스토카스 2세, 왕세자 스토카스 연서(連署)',
    note: '종이 아래쪽에 누군가 손톱으로 긁어 놓았다. 「재조정된 사람은 한 명도 돌아오지 않았다.」' },
  { id: 'lr02', map: 'town', kind: 'carving', near: 'center', t: '분수대 밑돌의 긁힌 자국',
    x: '분수대 받침돌 아래, 이끼를 걷어 내자 글자가 빼곡하다.\n이름이다. 수십, 아니 수백. 칼끝으로, 못으로, 손톱으로 새긴 이름들.\n대부분은 누군가 정으로 쪼아 지웠다. 지워진 자리 위에 다시 새겼고, 또 지웠고, 또 새겼다.\n\n맨 아래 한 줄만은 깊어서 지워지지 않았다.\n「우리는 세어지지 않았다.」',
    note: '분수 물이 거꾸로 솟는 게 꼭 이 돌 위에서부터 시작되는 것 같다.' },
  { id: 'lr03', map: 'town', kind: 'letter', t: '접힌 채 닳아 버린 편지',
    x: '토마에게.\n\n엄마는 오늘도 분수 앞에 있어. 너희를 실은 수레가 떠난 게 여기였으니까.\n말을 더듬는 게 무슨 죄라고. 사람들 앞에서 네 숫자를 세던 관리가 웃었던 걸 엄마는 잊지 못해.\n「평균 발화 속도에서 3.4σ. 제외.」 그 말 한 줄로 너를 데려갔지.\n\n엄마는 매일 분수 물방울을 센단다. 하나도 빠짐없이. 세어지는 동안은 사라지지 않으니까.\n스물세 해째야. 아직 다 못 셌어.\n\n— 엄마가',
    note: '편지 끝이 물에 번져 서명이 「모ㅇ」까지만 읽힌다.' },
  { id: 'lr04', map: 'inn2', kind: 'page', t: '침대 밑에서 나온 경비병의 일지',
    x: '3월 9일. 밤 수송 셋째 날. 수레 넷, 「표본」 서른하나.\n아이들은 우는 소리가 새어 나가지 않게 입을 막으라는 지시. 나는 내 딸 또래 여자아이의 입에 천을 물렸다.\n\n3월 10일. 숲길에서 한 아이가 내 손등을 물었다. 놓아줄 뻔했다. 놓아주지 않았다.\n\n3월 14일. 대장이 말하길 우리는 사람을 옮기는 게 아니라 「분산을 옮기는」 거란다. 그렇게 생각하면 잠이 온다고.\n잠이 오지 않는다.\n\n3월 15일. 이 여관에 방을 잡았다. 내일은 수송 대신 술을 마시겠다. 그 다음 날도.',
    note: '일지는 거기서 끝난다. 마지막 장에는 잉크 대신 갈색 얼룩이 묻어 있다.' },
  { id: 'lr05', map: 'court1', kind: 'page', t: '서류함 틈에 낀 재판 기록 사본',
    x: '사건번호 제0412호\n피고: 노엘 (12세, 빵집 심부름꾼)\n혐의: 빵 한 덩이 절도\n\n귀무가설 H₀: 피고는 훔치지 않았다.\n증거: 빵집 주인의 진술 1건 (표본 크기 n = 1)\n유의수준 α = 0.10 (칙령 시행기 특별 기준)\n\n판결: H₀ 기각. 유죄.\n형: 교수. 칙령에 따라 즉시 집행.\n\n— 재판장 서명 (긁혀 판독 불가) · 기록 서기: 하이포 (견습)',
    note: '사본 뒷면, 같은 필체로 아주 작게: 「다음 날 빵은 창고에서 나왔다. 쥐가 끌고 간 것이었다.」' },
  { id: 'lr06', map: 'courtB', kind: 'carving', t: '감옥 벽의 손톱자국',
    x: '돌벽 한 면이 온통 같은 글자다.\n\nH₀  H₀  H₀  H₀  H₀  H₀  H₀  H₀\nH₀  H₀  H₀  H₀  H₀  H₀  H₀  H₀\n\n아래로 갈수록 획이 떨리고, 마지막 줄은 피인지 녹인지 모를 색으로 번져 있다.\n「나는 참이었어. 아무도 다시 검정해 주지 않았어.」',
    note: '뒤에서 철창이 아주 조금 떨렸다. 바람은 불지 않았다.' },
  { id: 'lr07', map: 'lib1', kind: 'page', t: '왕실 연대기에서 찢겨 나간 한 장',
    x: '제212년 봄. 왕세자비께서 첫 공주를 낳으셨다. 이름은 아리아.\n한쪽 눈은 은빛, 한쪽 눈은 붉은빛이었으며, 갓난아기 적부터 굴러가는 주사위의 눈을 미리 맞혔다고 한다.\n\n— 이 아래는 다른 잉크로 덧씌워져 있다 —\n\n「정정: 제212년 왕실 출생 기록 없음. 위 기록은 서기의 착오임.」\n「정정 승인: 왕세자 스토카스」',
    note: '덧씌운 잉크 밑으로, 원래 문장의 「아리아」 세 글자가 아직 비친다.' },
  { id: 'lr08', map: 'libB', kind: 'page', t: '그레이가(家) 장부의 낱장',
    x: '— 제외 대장(除外臺帳) · 측정관 에드거 그레이 —\n\n제외 번호 1. 이름 지움. 사유: 키 3.2σ\n제외 번호 2. 이름 지움. 사유: 왼손잡이, 말더듬\n제외 번호 7. 이름 지움. 사유: 웃음 횟수 −3.1σ (웃지 않음)\n제외 번호 9. 아리아. 사유: 눈 빛깔, 「주사위를 읽음」. 비고: 왕실 직접 의뢰. 기록 소각할 것.\n…\n제외 번호 13. 그레이, 리나 (7세). 사유: 측정관 본인의 딸. 표본 크기를 맞추기 위함.',
    note: '13번 줄만 펜을 여러 번 눌러 쓴 듯 종이가 찢어질 만큼 패여 있다.' },
  { id: 'lr09', map: 'castle', kind: 'mural', t: '복도 끝의 가족 초상화',
    x: '금빛 액자 속, 젊은 왕과 왕비가 서 있다. 왕비의 품에는 금발의 갓난아기 — 비비안 왕녀다.\n\n그런데 두 사람 곁, 아이 둘이 서 있던 자리가 칼로 긁혀 하얗게 지워져 있다.\n한 아이는 키가 왕비의 허리쯤, 한 아이는 그보다 작다.\n\n액자 아래 금박 명판도 갈려 나갔다. 손가락으로 더듬으면 겨우 읽힌다.\n「아리아 · 로제 · 비비안」',
    note: '복도 저편에서 비비안 왕녀의 웃음소리가 들린다. 그녀는 자기가 셋째라는 걸 안다. 왜 셋째인지는 모른다.' },
  { id: 'lr10', map: 'castle', kind: 'letter', t: '촛대 받침 아래 숨긴 편지',
    x: '전하께.\n\n당신은 숫자를 지켰고, 저는 딸을 둘 잃었습니다.\n아리아를 수레에 태우던 날 당신은 「한 명의 분산으로 왕국의 평균을 지킨다」고 하셨지요.\n로제가 언니를 찾겠다며 서고를 뒤지던 그 주에 열이 났습니다. 궁의 약사가 지은 약을 먹고 사흘 만에 식었습니다. 그 약사는 다음 달 작위를 받았더군요.\n\n비비안만은 아무것도 모르게 키워 주세요. 그 아이가 웃을 때마다 저는 두 아이의 웃음을 셉니다.\n\n오늘 밤 저는 동쪽 탑의 창문을 열어 두겠습니다. 바람이 차도 닫지 마세요.\n\n— 왕비 엘레오노라',
    note: '편지는 한 번도 펼쳐진 흔적이 없다. 받는 사람이 끝내 읽지 않은 편지다.' },
  { id: 'lr11', map: 'temple', kind: 'carving', t: '제단 뒤편의 고해',
    x: '제단 뒷면, 무릎 꿇어야 보이는 높이에 작은 글씨가 새겨져 있다.\n\n「스토카 여신이시여. 당신은 결과를 정하지 않고 분포만 정하신다고 우리는 가르쳤습니다.\n그러나 그해 우리는 결과를 정했습니다. 수레가 떠날 때마다 저는 여기서 축복을 내렸습니다.\n가족들에게는 「여신의 뜻」이라고 말했습니다. 여신은 아무 말씀도 하지 않으셨는데.\n\n저는 그들의 이름을 지운 손으로 오늘도 성수를 뜹니다.」',
    note: '글씨 끝에 이름이 있었던 자리가 망치로 깨져 있다.' },
  { id: 'lr12', map: 'forest', kind: 'doll', t: '반쯤 묻힌 헝겊 인형',
    x: '뿌리 사이에 끼인 헝겊 인형. 한쪽 눈 단추는 은색, 다른 쪽은 빨간 실로 꿰매 놓았다.\n인형 배 속에 둘둘 만 쪽지가 있다.\n\n「여기서 수레 하나가 엎어졌다. 다섯이 숲으로 도망쳤고 넷이 잡혀 왔다.\n잡혀 온 넷은 수레에 다시 타지 않았다. 그 자리에서 끝났다.\n남은 하나는 아직 숲에 있다고 사람들은 말한다.\n숲이 속삭이는 건 바람이 아니라 그 아이가 넷의 이름을 부르는 소리다.」',
    note: '인형을 내려놓자 등 뒤 덤불이 살짝 갈라졌다가 닫혔다.' },
  { id: 'lr13', map: 'cave', kind: 'mural', t: '동굴 벽의 손바닥 자국',
    x: '횃불을 비추자 벽 하나가 붉은 손바닥으로 뒤덮여 있다.\n어른 손, 아이 손, 손가락이 여섯인 손, 아주 작은 손.\n하나하나 옆에 금을 그어 세어 놓았다. 수백 개.\n\n맨 아래, 같은 붉은빛으로 계산식이 적혀 있다.\n「들어간 사람 = 나온 사람 + 0」\n\n안료가 무엇인지는 손으로 만져 보고 나서야 알 수 있었다. 쇠 냄새가 났다.',
    note: '벽 안쪽 어딘가에서 아주 느리게, 누군가 숫자를 세는 소리가 울린다.' },
  { id: 'lr14', map: 'dunW', kind: 'page', t: '물에 불은 간수 수첩',
    x: '배급 기록.\n1년째: 1인당 빵 한 덩이. 「평균 체중 유지」.\n3년째: 반 덩이. 「분산이 줄었으므로 평균도 줄여도 된다」는 위의 지시.\n6년째: 사흘에 반 덩이.\n\n은빛·붉은빛 눈의 소녀는 아직 살아 있다. 이상하다. 다른 이들이 자기 몫을 그 아이에게 밀어 준다.\n아이는 그걸 받아서 가장 약한 순서대로 다시 나눠 준다. 그러고는 우리에게 웃는다.\n\n8년째: 위에서 더는 배급을 보내지 않는다. 나는 열쇠를 물속에 던지고 올라간다.\n누군가 언젠가 이걸 읽는다면, 나는 비겁했다고 적어 두겠다.',
    note: '수첩 사이에 녹슨 열쇠 모양 자국만 남아 있다.' },
  { id: 'lr15', map: 'dunS', kind: 'carving', t: '폐성채 기둥의 새김글',
    x: '기둥에 깊고 반듯한 글씨. 날카로운 돌로 오래 공들여 판 흔적이다.\n\n「우리는 이상치가 아니다.\n너희가 평균이라는 걸 우리 머리 위에 세웠을 뿐이다.\n평균은 아무도 아닌 사람이다. 너희는 아무도 아닌 사람을 왕으로 섬기며\n누군가인 우리를 버렸다.」\n\n서명 대신 은색과 붉은색 돌가루가 한 줄씩 박혀 있다.',
    note: '기둥 아래에 작은 돌멩이 열세 개가 일렬로 놓여 있다.' },
  { id: 'lr16', map: 'dunE', kind: 'letter', t: '불에 그을린 편지 묶음',
    x: '같은 사람이 쓴 편지 수십 장. 앞의 것은 아이 글씨, 뒤로 갈수록 어른 글씨다.\n\n「아버지께. 오늘은 열 밤을 셌어요. 언제 데리러 오세요?」\n「아버지께. 로제는 잘 있나요? 제 생일 선물로 보낸 빗은 받았나요?」\n「아버지께. 오늘 노엘이라는 아이가 들어왔어요. 이미 죽은 아이인데, 여기선 다 들어와요.」\n…\n「아버지께. 스무 해 동안 하루도 빠짐없이 썼습니다.\n오늘이 마지막인 이유는, 이제 이곳에 저를 아리아라고 불러 줄 사람이 하나도 남지 않았기 때문입니다.\n이제 저는 그들 모두입니다. 우리는 평균에서 아주 멀리 와 버렸어요.\n곧 다시 세러 가겠습니다. 이번엔 우리가 셀 차례입니다.」',
    note: '마지막 장 뒷면에는 뿔 달린 투구가 서툴게 그려져 있다.' },
  { id: 'lr17', map: 'dun2', kind: 'mural', t: '미궁 최하층의 벽화',
    x: '벽 전체에 그려진 그림. 왕관을 쓴 남자가 커다란 저울 앞에 서 있다.\n한쪽 접시에는 왕국의 성과 사람들, 다른 접시에는 아이 하나. 저울은 아이 쪽으로 기울었는데, 남자는 그 아이를 접시에서 들어 구덩이로 내던지고 있다.\n\n구덩이 속에서 수백 개의 손이 아이를 받아 든다. 그 손들이 모여 뿔 달린 갑옷의 모양이 된다.\n\n그림 아래 글씨.\n「대분산은 저주가 아니다.\n세어지지 못한 자들이 자기 자신을 다시 세는 소리다.」',
    note: '' }
];
const LORE_BY = {}; LORE_BITS.forEach((b, i) => { b.no = i + 1; LORE_BY[b.id] = b; });
const LORE_END = '스물세 해 전 「정규화 칙령」 아래, 평균에서 멀다는 이유로 사람들이 「표본에서 제외」되었다. 숲 너머 시설은 미궁이 되었고, 첫째 왕녀 아리아는 그 아래에서 살아남아 그들 모두가 되었다. 지금 웃고 있는 국왕은 그 칙령에 이름을 함께 올린 왕세자였다.\n\n분수는 오늘도 거꾸로 흐른다. 누군가는 그걸 고장이라 부르고, 누군가는 아직 다 세지 못한 숫자라고 부른다.';
if (typeof ACHS !== 'undefined') { ACHS.lore1 = ['그늘의 첫 장', '벨레스타의 숨겨진 기록을 처음 읽었다']; ACHS.loreAll = ['세어지지 않은 자들', '「벨레스타의 그늘」 기록을 전부 모았다']; }

function loreRead() { S.lore = S.lore || {}; return S.lore; }
function loreCount() { return LORE_BITS.filter(b => loreRead()[b.id]).length; }

// ---- 자리 정하기: 한산한 바닥 · 벽화는 바로 위가 벽인 칸 ----
const LORE_POS = {};
function loreHash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function loreSpots(mapId) {
  if (LORE_POS[mapId]) return LORE_POS[mapId];
  const m = MAPS[mapId], bits = LORE_BITS.filter(b => b.map === mapId); if (!m || !bits.length || !m.g) return (LORE_POS[mapId] = {});
  const at = (x, y) => (m.g[y] || '')[x];
  const free = (x, y) => x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1 && at(x, y) !== undefined && !SOLID.has(at(x, y)) && !'D^v~'.includes(at(x, y));
  const busy = new Set();
  Object.keys(NPCS).forEach(id => { const n = NPCS[id]; if (n.map === mapId && n.pos) { busy.add(n.pos.join(',')); } });
  if (m.signs) Object.keys(m.signs).forEach(k => busy.add(k));
  try { if (typeof boxSpots === 'function') Object.values(boxSpots(mapId)).forEach(p => busy.add(p.join(','))); } catch (e) {}
  try { if (typeof CARDS !== 'undefined' && typeof cardSpot === 'function') CARDS.filter(c => c.map === mapId).forEach(c => { const p = cardSpot(c); if (p) busy.add(p.join(',')); }); } catch (e) {}
  const near = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (busy.has((x + i) + ',' + (y + j))) return true; return false; };
  const R = m.w > 30 ? 3 : 2;
  const density = (x, y) => { let d = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const t = at(x + i, y + j); if (t === undefined || SOLID.has(t) || 'D^vS'.includes(t)) d++; } return d; };
  const out = {}, taken = [];
  bits.forEach(b => {
    const cand = [];
    for (let y = 1; y < m.h - 1; y++) for (let x = 1; x < m.w - 1; x++) {
      if (!free(x, y) || near(x, y)) continue;
      if (b.kind === 'mural') { const up = at(x, y - 1); if (!up || !SOLID.has(up) || up === '~') continue; if (!free(x - 1, y) && !free(x + 1, y)) continue; }
      if (taken.some(([a, c]) => Math.abs(a - x) + Math.abs(c - y) < (m.w > 30 ? 10 : 4))) continue;
      const score = b.near === 'center' && m.cx !== undefined ? Math.abs(x - m.cx) + Math.abs(y - m.cy) : b.kind === 'mural' ? 0 : density(x, y);
      cand.push([score, loreHash(b.id + x + ',' + y), x, y]);
    }
    if (!cand.length) return;
    cand.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const pool = b.near ? cand.slice(0, 1) : cand.slice(0, Math.max(1, Math.ceil(cand.length * .25)));
    const pick = pool[loreHash(b.id) % pool.length];
    out[b.id] = [pick[2], pick[3]]; taken.push([pick[2], pick[3]]); busy.add(pick[2] + ',' + pick[3]);
  });
  return (LORE_POS[mapId] = out);
}

// ---- 그리기 ----
function drawLore(ctx, t, vx0, vy0, vx1, vy1) {
  if (!S || !MAP) return;
  const spots = loreSpots(MAP.id), read = loreRead();
  for (const b of LORE_BITS) {
    if (b.map !== MAP.id) continue;
    const p = spots[b.id]; if (!p) continue;
    const [x, y] = p; if (x < vx0 - 1 || x > vx1 + 1 || y < vy0 - 1 || y > vy1 + 1) continue;
    const px = x * TS, py = y * TS, seen = !!read[b.id];
    ctx.save(); ctx.globalAlpha = seen ? .55 : 1;
    if (b.kind === 'mural') {
      // 바로 위 벽에 바랜 그림
      const wy = py - TS;
      ctx.fillStyle = 'rgba(60,20,20,.35)'; ctx.fillRect(px + 2, wy + 3, 12, 10);
      ctx.fillStyle = '#7a2a2a'; [[3, 5], [6, 4], [9, 6], [12, 5], [4, 9], [8, 10], [11, 9]].forEach(([a, c]) => ctx.fillRect(px + a, wy + c, 2, 2));
      ctx.fillStyle = 'rgba(200,190,170,.5)'; ctx.fillRect(px + 7, wy + 7, 2, 3);
    } else if (b.kind === 'carving') {
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(px + 3, py + 11, 10, 2);
      ctx.fillStyle = '#7d7f88'; ctx.fillRect(px + 4, py + 5, 8, 7); ctx.fillStyle = '#9a9ca6'; ctx.fillRect(px + 4, py + 5, 8, 1);
      ctx.fillStyle = '#4a4c55'; ctx.fillRect(px + 6, py + 7, 4, 1); ctx.fillRect(px + 6, py + 9, 3, 1);
    } else if (b.kind === 'doll') {
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(px + 4, py + 12, 8, 2);
      ctx.fillStyle = '#c8b49a'; ctx.fillRect(px + 6, py + 5, 4, 4); ctx.fillRect(px + 5, py + 9, 6, 3);
      ctx.fillStyle = '#c0c4cc'; ctx.fillRect(px + 7, py + 6, 1, 1); ctx.fillStyle = '#c03030'; ctx.fillRect(px + 9, py + 6, 1, 1);
    } else {
      // 편지 · 찢긴 기록
      const paper = b.kind === 'page' ? '#d8c8a0' : '#ece4d2';
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(px + 4, py + 11, 9, 2);
      ctx.fillStyle = paper; ctx.fillRect(px + 4, py + 6, 9, 6);
      ctx.fillStyle = 'rgba(90,70,50,.55)'; ctx.fillRect(px + 5, py + 8, 6, 1); ctx.fillRect(px + 5, py + 10, 4, 1);
      if (b.kind === 'letter') { ctx.fillStyle = '#8a1f2a'; ctx.fillRect(px + 8, py + 7, 2, 2); }
      else { ctx.fillStyle = paper; ctx.fillRect(px + 12, py + 5, 1, 1); ctx.fillRect(px + 3, py + 9, 1, 2); }
    }
    // 아직 안 읽은 기록은 가끔 희미하게 반짝
    if (!seen && ((t / 140 + x * 5 + y * 3) | 0) % 40 < 2) { ctx.fillStyle = 'rgba(255,240,220,.9)'; ctx.fillRect(px + 12, py + (b.kind === 'mural' ? -12 : 4), 1, 1); }
    ctx.restore();
  }
}

// ---- 읽기 ----
const LORE_KIND_NAME = { letter: '편지', page: '찢긴 기록', carving: '새김글', mural: '벽화', doll: '흔적' };
function loreDocHTML(b) {
  return `<div class="lore-doc lore-${b.kind}"><div class="lore-h">${esc(LORE_KIND_NAME[b.kind])} · ${b.no} / ${LORE_BITS.length}</div><div class="lore-x">${esc(b.x).replace(/\n/g, '<br>')}</div></div>${b.note ? `<span class="lore-note">${esc(b.note)}</span>` : ''}`;
}
function loreTurn(b, again) {
  const n = loreCount(), all = n === LORE_BITS.length;
  const verb = { letter: '바닥에 떨어진 편지를 주웠다.', page: '구겨진 종이를 펼쳤다.', carving: '무언가 새겨진 돌 앞에 멈춰 섰다.', mural: '벽에 바랜 그림이 남아 있다.', doll: '발끝에 무언가 걸렸다.' }[b.kind];
  const endBox = all && !again ? `<div class="lore-doc lore-end"><div class="lore-h">벨레스타의 그늘 · 전부</div><div class="lore-x">${esc(LORE_END).replace(/\n/g, '<br>')}</div></div>` : '';
  return { title: b.t, sub: `벨레스타의 그늘 · ${n}/${LORE_BITS.length}`, svg: objectSVG('sign'),
    desc: `<span class="lore-in">${verb}</span>${loreDocHTML(b)}${endBox}`,
    choices: [{ t: b.kind === 'mural' || b.kind === 'carving' ? '눈을 뗀다' : '조용히 품에 넣는다', run: () => null }, { t: '일기장에서 다시 읽는다', tag: 'J', run: () => { setTimeout(() => { DIARY_VIEW.tab = 'R'; DIARY_VIEW.open = null; openPanel('diary'); }, 200); return null; } }] };
}
function loreCheck() {
  if (!S || !MAP || dlgOpen) return;
  const spots = loreSpots(MAP.id), read = loreRead();
  for (const b of LORE_BITS) {
    if (b.map !== MAP.id || read[b.id]) continue;
    const p = spots[b.id]; if (!p || p[0] !== PLAYER.x || p[1] !== PLAYER.y) continue;
    read[b.id] = Date.now();
    if (typeof ach === 'function') { ach('lore1'); if (loreCount() === LORE_BITS.length) ach('loreAll'); }
    try { AudioSys.sfx('secret'); } catch (e) {}
    save();
    setTimeout(() => openTurn(loreTurn(b)), 120);
    return;
  }
}

// ---- 게임에 끼워 넣기 (의상 상자와 같은 자리에서 그리고 · 걸을 때 확인) ----
(function patchLore() {
  if (typeof drawCostumeBoxes === 'function') { const d0 = drawCostumeBoxes; drawCostumeBoxes = function () { d0.apply(this, arguments); try { drawLore.apply(this, arguments); } catch (e) {} }; }
  if (typeof costumeCheck === 'function') { const c0 = costumeCheck; costumeCheck = function () { c0.apply(this, arguments); try { loreCheck(); } catch (e) {} }; }
})();
