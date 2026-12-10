/* =========================================================================
 * 벨레스타 연대기 — 주인공 SD 도트 (chibi.js)
 *  32×64 칸으로 직접 그린다 (머리 크고 · 긴 머리결 · 큰 눈 · 진한 외곽선)
 *  캔버스에 hd = 2 를 붙여서 월드에는 16×32 크기로 그려진다.
 *  look: gender, beast, fur, tailTip, hair, hairStyle, eyeShape, eye, mouthShape, skin, cloth,
 *        type(tunic/robe/dress/armor), accent, cloth2, collar, hat, hatColor, hatBand, glasses, mask, goggles
 * ========================================================================= */
'use strict';

const CB_W = 32, CB_H = 64;

// 눈 (왼눈 기준 5칸 × 7줄, 0열이 바깥쪽) · E 속눈썹 · U 눈동자 위 · I 눈동자 · L 눈동자 아래 · w 하이라이트 · W 흰자 · l 그늘 · T 눈물 · R 하트 · Y 별
const CB_EYES = {
  round:   ['..EEE', '.EEEE', 'EUwUU', '.UwUU', '.IIUI', '.ILLI', '..ll.'],
  big:     ['.EEEE', 'EEEEE', 'EUwUU', 'EUwUU', '.IIUI', '.ILLI', '..ll.'],
  sparkle: ['..EEE', '.EEEE', 'EUwUU', '.UwUU', '.IIUI', '.IwLI', '..ll.'],
  star:    ['..EEE', '.EEEE', 'EUYUU', '.YYYU', '.IYUI', '.ILLI', '..ll.'],
  sleepy:  ['.....', '.....', '.EEEE', 'EUUUU', '.IIUI', '.ILLI', '..ll.'],
  sharp:   ['EE...', '.EEEE', '.UwUU', '.IIUI', '..LI.', '.....', '.....'],
  angry:   ['.....', '.....', 'EEE..', '.UEEE', '.UwUI', '.ILLI', '.....'],
  droopy:  ['.....', '...EE', '.EEEE', 'EUwUU', 'EIIUI', '.ILLI', '.....'],
  focus:   ['.....', '.....', 'EEEEE', '.UwUU', '.IIUI', '.....', '.....'],
  cat:     ['..EEE', '.EEEE', 'EUwEU', '.UIEU', '.IIEI', '.ILLI', '..ll.'],
  tired:   ['..EEE', '.EEEE', 'EUwUU', '.UwUU', '.IIUI', '.ILLI', 'lllll'],
  teary:   ['..EEE', '.EEEE', 'EUwUU', '.UwUU', '.IIUI', '.ILLI', '.TTT.'],
  closed:  ['.....', '.....', '.....', '.....', 'EEEEE', '.....', '.....'],
  smile:   ['.....', '.....', '.EEE.', 'E...E', '.....', '.....', '.....'],
  dot:     ['.....', '.....', '.....', '..EE.', '..EE.', '.....', '.....'],
  heart:   ['.....', '.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..', '.....'],
  dizzy:   ['.....', 'EEEE.', '...E.', '.E.E.', '.EEE.', '.....', '.....'],
  blank:   ['..EEE', '.EEEE', 'EWWWW', '.WWWW', '.WWWW', '.WWW.', '.....']
};
// 입 (6칸 × 2줄, 가운데 정렬) · m 입선 · w 이 · t 혀 · p 입술
const CB_MOUTH = {
  basic: ['..mm..', '......'], smile: ['.m..m.', '..mm..'], grin: ['.mwwm.', '..mm..'], open: ['..mm..', '..tt..'],
  cat: ['m.mm.m', '.m..m.'], flat: ['.mmmm.', '......'], frown: ['..mm..', '.m..m.'], tongue: ['.mmmm.', '..tt..'],
  fang: ['.mmmm.', '.w..w.'], smirk: ['....mm', '..mm..'], kiss: ['..pp..', '......'], teeth: ['.wwww.', '.mmmm.'], none: ['......', '......']
};
function cbFamily(hs) {
  if (['buzz'].includes(hs)) return 'buzz';
  if (['short', 'twoblock', 'spiky', 'messy', 'ahoge', 'mohawk', 'mekakure'].includes(hs)) return 'short';
  if (hs === 'afro') return 'afro';
  if (['shortbob', 'bob', 'hime'].includes(hs)) return 'bob';
  if (['long', 'wavy', 'braid'].includes(hs)) return 'long';
  return 'tied'; // pony, hipony, sidetail, twin, bun, dbun
}

function chibiFrame(p, V, fr) {
  const g = Array.from({ length: CB_H }, () => Array(CB_W).fill(null));
  const inb = (x, y) => x >= 0 && y >= 0 && x < CB_W && y < CB_H;
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (inb(x, y) && c) g[y][x] = c; };
  const get = (x, y) => inb(x, y) ? g[y][x] : null;
  const ell = (cx, cy, rx, ry, c, cond) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry; if (dx * dx + dy * dy <= 1 && (!cond || cond(x, y))) px(x, y, c); } };
  const rect = (x0, y0, x1, y1, c, cond) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!cond || cond(x, y)) px(x, y, c); };
  const side = V === 'S', back = V === 'B', front = V === 'F';
  const bob = fr ? -1 : 0;

  // ---- 색 ----
  const sk = p.skin || '#ffe0c4', skS = shade(sk, -0.12), skD = shade(sk, -0.26), blush = mix(sk, '#ff8fa0', .5);
  const hr = p.hair || '#5a3a2a', Hd = shade(hr, -0.3), Hdd = shade(hr, -0.5), Hl = shade(hr, 0.28);
  const eye = p.eye || '#6a4aa0';
  const EC = { E: mix(Hdd, '#1a1020', .6), U: shade(eye, -0.42), I: eye, L: mix(eye, '#ffffff', .4), w: '#ffffff', W: '#fff8f2', l: skD, T: '#8fd0ff', R: '#e8405a', Y: '#ffe066' };
  const armor = p.type === 'armor', type = p.type || 'tunic', girl = p.gender === 'f';
  const cl = p.cloth || '#4f7fd6', Cd = shade(cl, -0.22), Cl = shade(cl, 0.18);
  const ac = p.accent || '#e1b13d', Ad = shade(ac, -0.25);
  const collarC = p.collar || mix(cl, '#ffffff', .78), collarD = shade(collarC, -0.15);
  const skirtC = p.cloth2 || shade(cl, -0.4), skirtD = shade(skirtC, -0.25);
  const pants = p.pants || shade(cl, -0.5), sock = shade(pants, -0.15), boot = p.boots || '#4a3238', bootL = shade(boot, 0.2);
  const metal = '#b7bdca', metalD = '#7c8394', metalL = '#e4e8f0';
  const fur = p.fur || hr, furD = shade(fur, -0.3), tip = p.tailTip || '#fff4e6';
  const fam = cbFamily(p.hairStyle || 'short'), hs = p.hairStyle || 'short';
  const hat = p.hat, bigHat = ['wizard', 'helmet', 'hood'].includes(hat);
  const isHair = c => c === hr || c === Hd || c === Hl || c === Hdd;

  // ======== 1. 뒷머리 (몸 뒤) ========
  const backLen = fam === 'long' ? 52 : fam === 'bob' ? (hs === 'shortbob' ? 30 : 34) : (fam === 'tied' || fam === 'short' || fam === 'buzz') ? 0 : 0;
  if (backLen && !(hat === 'hood' || hat === 'helmet')) {
    const x0 = side ? 13 : 4, x1 = side ? 27 : 27;
    for (let y = 14 + bob; y <= backLen + bob; y++) for (let x = x0; x <= x1; x++) {
      const wave = hs === 'wavy' ? Math.round(Math.sin((y + x) / 3)) : 0;
      const endY = backLen + bob - ((x * 7 + 3) % 4) - (x === x0 || x === x1 ? 2 : 0);
      if (y > endY) continue;
      if ((x === x0 && y > 20 && wave < 0) || (x === x1 && y > 20 && wave > 0)) continue;
      px(x, y, (x + (y >> 2)) % 5 === 0 ? Hd : hr);
    }
  }
  // 묶은 머리
  const tail = (x0, y0, len, w) => { for (let j = 0; j < len; j++) { const ww = Math.max(1, Math.round(w - j * w / (len * 1.4))); const sway = Math.round(Math.sin(j / 4) * .8); for (let i = 0; i < ww; i++) px(x0 + i - (ww >> 1) + sway, y0 + j, (i === 0 || j % 4 === 0) ? Hd : hr); } };
  if (fam === 'tied' && hat !== 'hood' && hat !== 'helmet') {
    if (hs === 'twin') { if (!side) { tail(3, 14 + bob, 32, 5); tail(28, 14 + bob, 32, 5); } else tail(23, 14 + bob, 32, 5); }
    if (hs === 'sidetail') { if (front) tail(3, 15 + bob, 28, 5); else if (back) tail(28, 15 + bob, 28, 5); else tail(24, 15 + bob, 26, 5); }
    if (hs === 'pony' || hs === 'hipony') { const y0 = hs === 'hipony' ? 8 : 18; if (back) tail(15.5, y0 + bob, 28, 6); else if (side) tail(26, y0 + bob, 26, 5); else { tail(27, y0 + 4 + bob, 18, 3); } }
    if (hs === 'braid' && back) { /* 아래에서 */ }
  }
  // ======== 2. 꼬리 (앞·옆에서는 몸 뒤) ========
  const thin = p.beast === 'cat';
  const drawTail = () => {
    if (!p.beast) return;
    const sw = fr === 1 ? -1 : fr === 2 ? 1 : 0;
    if (front) { if (thin) { for (let y = 38; y <= 50; y++) { const x = 25 + Math.round(Math.sin((y - 38) / 3.5) * 1.6) + sw; px(x, y + bob, fur); px(x + 1, y + bob, fur); px(x + 2, y + bob, furD); } rect(25 + sw, 51 + bob, 27 + sw, 52 + bob, tip); } else { ell(25.5 + sw, 46 + bob, 4, 7, fur); ell(24.5 + sw, 45 + bob, 1.5, 4, shade(fur, .15)); ell(26 + sw, 51.5 + bob, 3, 2.2, tip); } }
    else if (side) { if (thin) { for (let k = 0; k <= 12; k++) { const a = k / 12 * 2.2, x = 21 + Math.round(Math.sin(a) * 6), y = 46 - Math.round((1 - Math.cos(a)) * 6) + bob; rect(x, y, x + 1, y + 1, k > 10 ? tip : fur); } } else { ell(25.5 + sw, 42 + bob, 6, 4.5, fur); ell(25 + sw, 41 + bob, 4, 1.5, shade(fur, .15)); ell(30 + sw, 40 + bob, 2.2, 3, tip); } }
  };
  if (!back) drawTail();

  // ======== 3. 다리 · 신발 ========
  const legTop = 50;
  const longSkirt = type === 'robe', dress = type === 'dress', skirt = (type === 'tunic' && girl) || dress;
  const leg = (x, lift, under) => {
    for (let y = legTop; y <= 58 - lift; y++) {
      let c = pants;
      if (skirt || armor === false && type !== 'tunic') c = y >= 55 - lift ? sock : sk;
      if (type === 'tunic' && !girl) c = pants;
      rect(x, y, x + 2, y, under ? shade(c, -0.12) : c);
    }
    rect(x - 1, 59 - lift, x + 3, 63 - lift, boot); rect(x - 1, 59 - lift, x + 3, 59 - lift, bootL);
  };
  if (front || back) {
    const l1 = fr === 1 ? 1 : 0, l2 = fr === 2 ? 1 : 0;
    leg(11, l1); leg(18, l2);
  } else {
    const f = fr === 1 ? -2 : fr === 2 ? 2 : 0;
    leg(15 - f, 0, true); leg(13 + f, fr === 1 ? 1 : 0);
    // 옆모습: 발끝이 앞(왼쪽)으로
    px(11 + f, 63 - (fr === 1 ? 1 : 0), boot); px(13 - f, 63, shade(boot, -.1));
  }

  // ======== 4. 몸통 · 팔 · 하의 ========
  const y0 = 34 + bob;
  const bodyC = armor ? metal : cl, bodyD = armor ? metalD : Cd;
  if (front || back) {
    // 하의
    if (longSkirt) rect(9, 45 + bob, 22, 58, cl, (x, y) => !(y > 55 && (x === 9 || x === 22)));
    else if (dress) for (let y = 44; y <= 53; y++) { const w = 6 + Math.round((y - 44) * .9); rect(16 - w, y + bob, 15 + w, y + bob, (y - 44) % 3 === 2 ? skirtD : skirtC); }
    else if (skirt) for (let y = 45; y <= 50; y++) { const w = 6 + Math.min(3, (y - 45)); for (let x = 16 - w; x <= 15 + w; x++) px(x, y + bob, (x % 3 === 0) ? skirtD : skirtC); }
    else rect(10, 45 + bob, 21, 49 + bob, pants, (x, y) => !(y >= 48 + bob && x >= 15 && x <= 16));
    // 몸통
    rect(11, y0, 20, y0, bodyC); rect(10, y0 + 1, 21, y0 + 11, bodyC);
    rect(21, y0 + 1, 21, y0 + 11, bodyD);
    if (longSkirt) { rect(15, y0 + 2, 16, 56, ac); }
    // 팔 (걸을 때 앞뒤로 살짝)
    const aL = fr === 1 ? -1 : fr === 2 ? 1 : 0;
    rect(8, y0 + 1 + aL, 9, y0 + 10 + aL, bodyC); rect(22, y0 + 1 - aL, 23, y0 + 10 - aL, bodyD);
    rect(8, y0 + 9 + aL, 9, y0 + 10 + aL, armor ? metalL : collarC); rect(22, y0 + 9 - aL, 23, y0 + 10 - aL, armor ? metalL : collarD);
    rect(8, y0 + 11 + aL, 9, y0 + 12 + aL, sk); rect(22, y0 + 11 - aL, 23, y0 + 12 - aL, skS);
    if (armor) { rect(7, y0, 10, y0 + 2, metalL); rect(21, y0, 24, y0 + 2, metal); rect(10, y0 + 10, 21, y0 + 11, ac); }
    else if (front) {
      // 세일러 깃 + 리본
      if (!p.collar) { rect(11, y0, 20, y0, collarC); rect(10, y0 + 1, 13, y0 + 1, collarC); rect(18, y0 + 1, 21, y0 + 1, collarC); rect(10, y0 + 2, 12, y0 + 2, collarC); rect(19, y0 + 2, 21, y0 + 2, collarC); px(10, y0 + 3, collarD); px(21, y0 + 3, collarD); }
      const bow = ['AA..AA', '.AAAA.', 'A.dd.A', '..dd..'];
      bow.forEach((r, j) => { for (let i = 0; i < 6; i++) { const ch = r[i]; if (ch === 'A') px(13 + i, y0 + 1 + j, ac); if (ch === 'd') px(13 + i, y0 + 1 + j, Ad); } });
      if (type === 'tunic' && !girl) rect(10, y0 + 10, 21, y0 + 11, ac);
    } else { // 뒷모습: 네모난 세일러 깃
      if (!p.collar) { rect(10, y0, 21, y0 + 4, collarC); rect(10, y0 + 4, 21, y0 + 4, collarD); }
    }
    if (p.collar) { rect(9, y0 - 1, 22, y0 + 1, p.collar); rect(10, y0 + 2, 21, y0 + 2, shade(p.collar, -0.15)); }
  } else {
    // 옆모습 (왼쪽 보기)
    if (longSkirt) rect(10, 45 + bob, 21, 58, cl, (x, y) => !(y > 55 && x === 21));
    else if (dress) for (let y = 44; y <= 53; y++) { const w = 5 + Math.round((y - 44) * .8); rect(16 - w, y + bob, 15 + w, y + bob, (y - 44) % 3 === 2 ? skirtD : skirtC); }
    else if (skirt) for (let y = 45; y <= 50; y++) { const w = 5 + Math.min(3, (y - 45)); rect(16 - w, y + bob, 15 + w, y + bob, (y % 2) ? skirtC : skirtD); }
    else rect(11, 45 + bob, 19, 49 + bob, pants);
    rect(12, y0, 19, y0, bodyC); rect(11, y0 + 1, 20, y0 + 11, bodyC); rect(20, y0 + 1, 20, y0 + 11, bodyD);
    if (!armor && !p.collar) { rect(13, y0, 20, y0 + 1, collarC); rect(17, y0 + 2, 20, y0 + 3, collarC); px(11, y0 + 2, ac); px(10, y0 + 3, ac); px(11, y0 + 3, Ad); }
    if (p.collar) rect(11, y0 - 1, 20, y0 + 1, p.collar);
    const sw = fr === 1 ? -2 : fr === 2 ? 2 : 0;
    rect(14 + sw, y0 + 1, 16 + sw, y0 + 9, armor ? metalD : Cd); rect(14 + sw, y0 + 9, 16 + sw, y0 + 10, armor ? metalL : collarC); rect(14 + sw, y0 + 11, 16 + sw, y0 + 12, sk);
  }
  // 목
  if (!side) rect(14, 32 + bob, 17, 33 + bob, skS); else rect(13, 32 + bob, 16, 33 + bob, skS);

  // ======== 5. 얼굴 ========
  const fcx = side ? 14 : 15.5, fcy = 22.5 + bob;
  const faceIn = (x, y) => { const yy = y - bob; if (yy < 29) return true; const k = (yy - 28) * 2.1; return side ? (x >= 6 + (yy - 28) * 1.4 && x <= 21 - k * .4) : Math.abs(x + .5 - 15.5) <= 10.5 - k; };
  if (!back) {
    ell(fcx, fcy, side ? 9 : 10.5, 10.5, sk, faceIn);
    if (!p.beast && !side) { rect(4, 23 + bob, 4, 26 + bob, skS); rect(27, 23 + bob, 27, 26 + bob, skS); }
  } else ell(15.5, 22.5 + bob, 10.5, 10.5, sk, faceIn);

  // 눈 · 볼 · 입
  if (!back) {
    const shape = CB_EYES[p.eyeShape] ? p.eyeShape : 'round';
    const drawEye = (x0, rows, mirror) => rows.forEach((r, j) => { const rr = mirror ? r.split('').reverse().join('') : r; for (let i = 0; i < 5; i++) { const ch = rr[i]; if (ch !== '.') px(x0 + i, 21 + j + bob, EC[ch]); } });
    if (front) {
      drawEye(8, CB_EYES[shape], false);
      drawEye(19, CB_EYES[p.eyeShape === 'wink' ? 'smile' : shape], true);
      [[7, 28], [9, 28], [8, 29], [22, 28], [24, 28], [23, 29]].forEach(([x, y]) => px(x, y + bob, blush));
      const m = CB_MOUTH[p.mouthShape] || CB_MOUTH.basic, mc = mix(shade(sk, -0.5), '#b0404a', .45);
      const MC = { m: mc, w: '#ffffff', t: '#ff7a8f', p: '#e0506a' };
      m.forEach((r, j) => { for (let i = 0; i < 6; i++) if (r[i] !== '.') px(13 + i, 30 + j + bob, MC[r[i]]); });
    } else {
      drawEye(7, CB_EYES[shape === 'wink' ? 'round' : shape], true);
      px(12, 28 + bob, blush); px(13, 29 + bob, blush);
      const m = CB_MOUTH[p.mouthShape] || CB_MOUTH.basic, mc = mix(shade(sk, -0.5), '#b0404a', .45);
      const MC = { m: mc, w: '#ffffff', t: '#ff7a8f', p: '#e0506a' };
      m.forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i + 1] !== '.') px(8 + i, 30 + j + bob, MC[r[i + 1]]); });
    }
  }

  // ======== 6. 앞머리 ========
  const capCx = side ? 16.5 : 15.5, capCy = 16.5 + bob, capRx = fam === 'afro' ? 15 : fam === 'buzz' ? 11 : 12.8, capRy = fam === 'afro' ? 14 : fam === 'buzz' ? 9.5 : 12;
  // 앞머리 끝 (뾰족)
  const TIPS = [0, 2, 4, 2, 0, 1, 3, 5, 3, 1, 0, 2, 4, 2, 0, 1, 3, 1, 0, 2, 3, 1];
  const bangBase = fam === 'buzz' ? 13 : fam === 'afro' ? 18 : 17;
  const bang = x => {
    if (side) { if (x <= 14) return bangBase + 1 + TIPS[(x * 3) % TIPS.length] + bob; return 31 + bob; }
    let b = bangBase + TIPS[(x - 4) % TIPS.length] + bob;
    if (hs === 'mekakure' && x >= 17 && x <= 24) b = 27 + bob - (x === 24 ? 2 : 0) + TIPS[x % 5];
    if (hs === 'hime' && (x <= 7 || x >= 24)) b = 34 + bob;
    return b;
  };
  const sideEnd = fam === 'buzz' ? 20 : fam === 'short' || fam === 'afro' ? 28 : fam === 'bob' ? (hs === 'shortbob' ? 30 : 34) : 34;
  const hairOK = (x, y) => {
    if (back) return y <= (fam === 'buzz' ? 26 : 30) + bob || (x >= 6 && x <= 25 && y <= 31 + bob);
    if (side) return x >= 15 ? y <= (fam === 'buzz' ? 24 : 31) + bob : y <= bang(x);
    if (x <= 6 || x >= 25) return y <= sideEnd + bob;
    if (x <= 8 || x >= 23) return y <= Math.max(bang(x), (fam === 'buzz' ? 18 : 25) + bob);
    return y <= bang(x);
  };
  if (!(hat === 'hood' || hat === 'helmet')) {
    ell(capCx, capCy, capRx, capRy, hr, hairOK);
    if (fam !== 'buzz' && !back) {
      // 옆머리 (얼굴 옆으로 흘러내림)
      const lock = (x0, x1) => { for (let y = 16 + bob; y <= sideEnd + bob; y++) for (let x = x0; x <= x1; x++) { const end = sideEnd + bob - ((x * 5) % 3); if (y <= end) px(x, y, hr); } };
      if (front) { lock(4, 7); lock(24, 27); } else lock(15, 18);
    }
    if (back && fam !== 'buzz') rect(5, 14 + bob, 26, 31 + bob, hr, (x, y) => { const e = 31 + bob - ((x * 7) % 3); return y <= e; });
    // 스타일별 장식
    if (hs === 'spiky' || hs === 'messy') [[8, 4], [12, 2], [16, 1], [20, 2], [24, 4]].forEach(([x, y], i) => { for (let k = 0; k < 4; k++) { px(x + (hs === 'messy' ? (i % 2 ? 1 : -1) * (k >> 1) : 0), y + k + bob, hr); if (k > 1) px(x + 1, y + k + bob, hr); } });
    if (hs === 'ahoge') for (let k = 0; k < 6; k++) px(16 + Math.round(Math.sin(k / 1.6) * 1.5), 0 + k + bob, k < 2 ? Hl : hr);
    if (hs === 'mohawk') { rect(13, 0 + bob, 18, 8 + bob, hr); for (let x = 13; x <= 18; x += 2) px(x, bob - 0, null); }
    if (hs === 'twoblock' && !back) { rect(4, 18 + bob, 6, 25 + bob, Hdd, (x, y) => !!get(x, y)); rect(25, 18 + bob, 27, 25 + bob, Hdd, (x, y) => !!get(x, y)); }
    if (hs === 'bun') { ell(15.5, 4 + bob, 4.5, 4, hr); px(14, 2 + bob, Hl); px(15, 2 + bob, Hl); }
    if (hs === 'dbun') { ell(6.5, 6 + bob, 4, 3.8, hr); ell(25, 6 + bob, 4, 3.8, hr); px(5, 4 + bob, Hl); px(24, 4 + bob, Hl); }
    if (hs === 'braid') { if (back) for (let y = 30; y <= 52; y++) { const s = (y >> 1) % 2; rect(14 + s, y + bob, 17 + s, y + bob, y % 2 ? hr : Hd); } else if (front) for (let y = 30; y <= 44; y++) { const s = (y >> 1) % 2; px(4 + s, y + bob, y % 2 ? hr : Hd); px(5 + s, y + bob, hr); } }
    if (fam === 'tied' && (hs === 'twin' || hs === 'pony' || hs === 'hipony' || hs === 'sidetail')) {
      const tieC = ac; if (hs === 'twin' && !side) { rect(3, 14 + bob, 5, 15 + bob, tieC); rect(26, 14 + bob, 28, 15 + bob, tieC); }
      if ((hs === 'pony' || hs === 'hipony') && back) rect(14, (hs === 'hipony' ? 8 : 18) + bob, 17, (hs === 'hipony' ? 9 : 19) + bob, tieC);
    }
    if (fam === 'afro') for (let y = 2; y < 30; y++) for (let x = 1; x < 31; x++) if (get(x, y + bob) === hr && (x * 3 + y * 5) % 7 === 0) px(x, y + bob, Hd);
    // 머리결: 가는 결 선 + 천사링
    if (fam !== 'afro') {
      const strands = side ? [14, 18, 22] : back ? [9, 13, 18, 22] : [7, 10, 14, 17, 21, 24];
      strands.forEach((sx, i) => { for (let y = 6 + bob; y <= 34 + bob; y++) { const x = sx + Math.round(Math.sin((y + i * 3) / 6)); if (get(x, y) === hr && get(x, y + 1) === hr && y > 8 + (i % 3) + bob) px(x, y, Hd); } });
      for (let x = 7; x <= 24; x++) { const y = 10 + Math.round(Math.abs(x - 15.5) / 5) + bob; if (get(x, y) === hr && (x % 4 !== 0)) px(x, y, Hl); }
    }
  }
  // 머리와 얼굴 경계에 진한 선, 앞머리 아래 그림자
  for (let y = 1; y < CB_H; y++) for (let x = 0; x < CB_W; x++) {
    const c = g[y][x];
    if (isHair(c) && g[y + 1] && (g[y + 1][x] === sk)) { g[y][x] = Hdd; if (g[y + 2] && g[y + 2][x] === sk && !back) g[y + 1][x] = skS; }
  }

  // ======== 7. 수인 귀 ========
  if (p.beast && hat !== 'hood' && hat !== 'helmet') {
    const tipY = p.beast === 'cat' ? 3 : p.beast === 'wolf' ? 1 : 0;
    const out = bigHat ? 3 : 0, down = bigHat ? 5 : 0;
    const ear = (cx, mirror, dark) => {
      for (let y = tipY; y <= 10; y++) {
        const t = (y - tipY) / (10 - tipY), half = (p.beast === 'cat' ? 3.2 : 2.6) * t + .5;
        for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) {
          const xx = mirror ? 31 - x : x; const inner = !back && Math.abs(x - cx) < half - 1.3 && y > tipY + 2 && y < 10;
          px(xx + (mirror ? out : -out), y + down + bob, dark ? furD : inner ? (p.beast === 'wolf' ? shade(fur, .25) : '#ffb3c6') : fur);
        }
      }
    };
    if (side) { ear(15, false, false); ear(20, false, true); }
    else { ear(7.5, false, false); ear(7.5, true, false); }
  }

  // ======== 8. 모자 · 소품 ========
  if (hat) {
    const hc = p.hatColor || '#5b3fa0', hcD = shade(hc, -0.3), hcL = shade(hc, 0.22), band = p.hatBand || ac;
    const sx = side ? 1 : 0;
    if (hat === 'wizard') { rect(2 + sx, 10 + bob, 29 + sx, 11 + bob, hc); rect(3 + sx, 12 + bob, 28 + sx, 12 + bob, hcD); for (let y = 0; y <= 9; y++) { const w = Math.round(1 + y * .75); const cx = 17 - Math.round((9 - y) * .25) + sx; rect(cx - w, y + bob, cx + w, y + bob, y === 8 ? band : y % 3 === 0 ? hcL : hc); } }
    else if (hat === 'crown') { rect(9 + sx, 5 + bob, 22 + sx, 8 + bob, '#f0c040'); [9, 12, 15, 16, 19, 22].forEach(x => px(x + sx, 4 + bob, '#f0c040')); [9, 15, 22].forEach(x => px(x + sx, 3 + bob, '#f0c040')); rect(15 + sx, 6 + bob, 16 + sx, 7 + bob, '#e8405a'); rect(9 + sx, 8 + bob, 22 + sx, 8 + bob, '#a87b1f'); }
    else if (hat === 'halo') { for (let x = 8; x <= 23; x++) { px(x + sx, (x < 10 || x > 21) ? 2 + bob : 1 + bob, '#ffe066'); if (x > 9 && x < 22) px(x + sx, 3 + bob, '#f0c040'); } }
    else if (hat === 'band') { rect(4, 12 + bob, 27, 13 + bob, band); if (!side) { px(28, 13 + bob, band); px(29, 14 + bob, band); px(28, 15 + bob, band); } }
    else if (hat === 'bandana') { ell(15.5 + sx, 13 + bob, 13, 9, hc, (x, y) => y <= 15 + bob); rect(4 + sx, 15 + bob, 27 + sx, 15 + bob, hcD); for (let x = 6; x < 26; x += 4) px(x + sx, 10 + bob, hcL); if (!front) { px(28, 16 + bob, hc); px(29, 17 + bob, hc); px(28, 18 + bob, hcD); } }
    else if (hat === 'hood') { ell(15.5 + sx, 19 + bob, 14.5, 16, hc, (x, y) => { const g0 = get(x, y); return !(g0 === sk || g0 === skS || (g0 && !isHair(g0) && y > 18 + bob && y < 33 + bob && x > 5 && x < 26)) || y < 14 + bob; }); ell(15.5 + sx, 23 + bob, 10, 10, null); rect(3, 30 + bob, 28, 34 + bob, hcD, (x, y) => !get(x, y) || isHair(get(x, y))); }
    else if (hat === 'helmet') { ell(15.5 + sx, 16 + bob, 13, 11, metal, (x, y) => y <= 19 + bob); rect(3 + sx, 18 + bob, 28 + sx, 19 + bob, metalD); for (let x = 8; x < 16; x++) px(x + sx, 8 + bob, metalL); rect(15 + sx, 0 + bob, 16 + sx, 5 + bob, p.accent || '#e04040'); rect(3 + sx, 20 + bob, 5 + sx, 29 + bob, metal); rect(26 + sx, 20 + bob, 28 + sx, 29 + bob, metalD); }
    else if (hat === 'cap' || hat === 'hunter') { ell(15.5 + sx, 13 + bob, 12, 8, hc, (x, y) => y <= 14 + bob); rect(5 + sx, 14 + bob, 26 + sx, 14 + bob, hcD); if (front) rect(8, 15 + bob, 23, 15 + bob, hcD); else if (side) rect(1, 14 + bob, 6, 15 + bob, hcD); if (hat === 'hunter') { for (let k = 0; k < 8; k++) px(23 + (k >> 2) + sx, 6 - k + 8 + bob - 6, k < 3 ? '#e8405a' : '#c03030'); rect(5 + sx, 12 + bob, 26 + sx, 12 + bob, band); } }
    else if (hat === 'horns') { for (let y = 0; y <= 8; y++) { const w = y < 3 ? 0 : y < 6 ? 1 : 1; rect(15 - w + sx, y + bob, 16 + w + sx, y + bob, y % 2 ? hc : '#ffffff'); } }
    else if (hat === 'flower') { const fx = side ? 18 : 23; ell(fx + .5, 11.5 + bob, 3, 3, '#ff8fb0'); px(fx, 11 + bob, '#ffe066'); px(fx + 1, 12 + bob, '#ffe066'); }
    else if (hat === 'catears') { /* 귀만으로 충분 */ }
  }
  if (p.goggles && !back) { const gx = side ? -3 : 0; rect(4 + (side ? 8 : 0), 14 + bob, 27, 15 + bob, '#8a5a2a'); ell(10.5 + gx, 14.5 + bob, 3, 2.5, '#c9963a'); ell(10.5 + gx, 14.5 + bob, 1.8, 1.5, '#bfe8ff'); if (!side) { ell(21, 14.5 + bob, 3, 2.5, '#c9963a'); ell(21, 14.5 + bob, 1.8, 1.5, '#bfe8ff'); } }
  if (p.glasses && !back) { const G = '#2d2d38'; const box = (x0) => { rect(x0, 21 + bob, x0 + 6, 21 + bob, G); rect(x0, 27 + bob, x0 + 6, 27 + bob, G); rect(x0, 21 + bob, x0, 27 + bob, G); rect(x0 + 6, 21 + bob, x0 + 6, 27 + bob, G); }; if (front) { box(7); box(18); rect(14, 23 + bob, 17, 23 + bob, G); } else { box(4); rect(11, 23 + bob, 16, 23 + bob, G); } }
  if (p.mask && !back) { const mc = p.mask, md = shade(mc, -0.3); if (front) rect(6, 27 + bob, 25, 32 + bob, mc, (x, y) => get(x, y) === sk || get(x, y) === skS || get(x, y) === blush || (y >= 29 + bob && !!get(x, y) && !isHair(get(x, y)))); else rect(4, 27 + bob, 14, 32 + bob, mc, (x, y) => !!get(x, y) && !isHair(get(x, y))); rect(6, 32 + bob, 25, 32 + bob, md, (x, y) => get(x, y) === mc); }

  // 뒷모습 꼬리는 몸 앞
  if (back) {
    if (p.beast) { const sw = fr === 1 ? -1 : fr === 2 ? 1 : 0; if (thin) { for (let y = 40; y <= 54; y++) px(15 + sw + Math.round(Math.sin(y / 3)), y + bob, fur); px(15 + sw, 55 + bob, tip); } else { ell(15.5 + sw, 47 + bob, 4.5, 6.5, fur); ell(14.5 + sw, 46 + bob, 1.6, 4, shade(fur, .15)); ell(15.5 + sw, 53 + bob, 3, 2, tip); } }
  }
  return g;
}

function buildChibi(look) {
  const out = [];
  for (let dir = 0; dir < 4; dir++) {
    const frames = [];
    for (let fr = 0; fr < 3; fr++) {
      const V = dir === 0 ? 'F' : dir === 3 ? 'B' : 'S';
      const cv = gridToCanvas(chibiFrame(look, V, fr), true, dir === 2);
      cv.hd = 2; frames.push(cv);
    }
    out.push(frames);
  }
  return out;
}

// 주인공 그림 도트 데이터 (참고 일러스트에서 추출) — pal: 색 목록, px: 칸마다 두 글자 색 번호('..' 투명), cat: H 머리 F 귀·꼬리 털 P 귀 안쪽 O 귀·꼬리 외곽선 S 피부 C 옷 N 짙은 옷 A 장식 E 눈동자 - 그대로
const HERO_ART = {"m":{"pal":["#211518","#211215","#261516","#6d4837","#2d191d","#2d191c","#764f3a","#271316","#21161a","#c68362","#b57a58","#784b36","#492e27","#25141a","#24171c","#251417","#221417","#231318","#201215","#281619","#1e1014","#4a2f28","#794a38","#bb7c54","#bd7f5a","#201617","#1f1419","#c78866","#e9b1b7","#b87572","#915e3e","#634232","#271617","#27161d","#4a2f25","#614230","#52342c","#271417","#4a2e27","#412622","#231316","#261619","#623f2e","#8d5839","#be7a79","#efb4ba","#c0865f","#201615","#1f1418","#eab0b2","#d7959a","#553128","#925f3f","#422722","#412623","#402521","#604031","#5c3c2f","#654533","#442724","#3b211d","#442722","#9c613c","#5d362c","#d6979e","#edb0b3","#c0825b","#241818","#22161a","#c68764","#e9b2b3","#eeb2b6","#d09093","#3c1e1a","#614031","#5f402f","#4d2f26","#61402f","#4c2c23","#603f30","#644131","#371c18","#d28e96","#edb4b6","#edb4b7","#bf835a","#231717","#1e1315","#c58664","#eab7b9","#ebb2b7","#321b1b","#5e3e30","#5f4030","#61412f","#5d3d31","#624030","#633f2f","#613f2f","#643f2f","#5f3f31","#39201c","#ebb5b6","#eeb6b9","#bf815c","#221315","#351f1e","#e0a6a8","#3c1f1c","#845f4a","#5f3f2e","#60402f","#60412f","#4f3127","#63402f","#633f2e","#623f2f","#886552","#8b6653","#3c2120","#dd9fa4","#241416","#231417","#3d211f","#866251","#896550","#61402e","#876451","#56382c","#5f3f2f","#62402f","#896653","#603e30","#896552","#644332","#402420","#241518","#261417","#603f2f","#886653","#623f30","#492c27","#866451","#5f3e30","#8b6754","#513229","#654433","#8c6853","#5e3f31","#603f2e","#241417","#1c1015","#654131","#624130","#62412f","#55382d","#38201b","#4c2d28","#8a6652","#8a6553","#876653","#4c2f27","#503228","#8a6451","#674431","#482a24","#634231","#614033","#5d3e30","#221314","#1f1117","#482d28","#624232","#472a23","#624033","#5f4031","#361e1d","#4e302b","#63422f","#624031","#614030","#4f3329","#3b221f","#604131","#604231","#55362b","#4b2e25","#624132","#462922","#614132","#4a2e26","#221216","#241419","#462c25","#624233","#482c24","#674533","#4c2e25","#dfa996","#36211c","#614231","#3d2521","#d5a08b","#402520","#5f4232","#614133","#442721","#644232","#462a24","#221014","#211318","#482b26","#674535","#3d211d","#4f322a","#3f2521","#3a221f","#492c24","#3d2420","#412723","#412823","#604032","#402722","#644231","#472a26","#221016","#452825","#654535","#3a211c","#371f1b","#db9f8c","#f7dbca","#e0b19a","#3a211d","#50322b","#634233","#3b201d","#cf9583","#f2c7ad","#f1c8b1","#cb9f8f","#462925","#432623","#4a2d26","#3d2321","#231215","#21131a","#3e2521","#5d3f33","#3a221c","#cd9683","#241116","#221318","#1d1016","#a1756f","#3c2322","#684532","#39211c","#f6dec6","#977166","#201115","#22151a","#24151c","#3f2621","#482c28","#3e2522","#231219","#211219","#3f2722","#422924","#3e251f","#29181b","#a5a2b3","#2d1a1b","#f0c9b6","#492c23","#452922","#f9dec6","#2d191b","#241618","#a2a6bd","#331e1f","#664535","#2e181b","#3e2722","#20131a","#24171d","#28161b","#412924","#2a1a1c","#5b3b28","#331e1d","#4f3425","#fadfc8","#fbe1c9","#fae1ca","#fae3cc","#563a2c","#2b1a1b","#57372b","#321d1e","#51352a","#2d181a","#21141b","#21141a","#3d2722","#402824","#906440","#9f6f4a","#735135","#fbe0ca","#fbe0cb","#6b4c34","#986743","#8d5f42","#41261e","#3f2823","#231419","#2c181c","#e8bca8","#f2beac","#f1c3ad","#f9dcc4","#f7e4ce","#fae0c7","#fae0c8","#fbdfcb","#f7e3cf","#f8dfc8","#f1c0b1","#eeb2a3","#edb8a4","#2a1819","#f7ccb4","#fbe0c8","#fbe1cb","#fbe1ca","#f7d3c1","#f2d3be","#fae2cb","#fae0c9","#fbdec7","#f7cdb5","#211217","#201518","#d7a391","#fadfc9","#fbdfca","#fae0ca","#f9e0c8","#fae0cb","#d6a691","#25151b","#18182f","#1b1e3a","#1e203f","#1f203f","#b88171","#b88271","#21203c","#1d213e","#1a1e39","#17182c","#1a1f3c","#394773","#191d3b","#627bb6","#5066a1","#222649","#212549","#4f69a0","#617db9","#191d39","#374974","#191a36","#1a1f40","#3c4f7c","#5b75ae","#5572ae","#1d2248","#20284d","#cd9e34","#b07d2b","#1d2242","#20264a","#5a70aa","#5973af","#364772","#191f3b","#181d3f","#5b72aa","#32406d","#5b75af","#5871ac","#5e73a9","#e1bd50","#b47f27","#5971a9","#5870ac","#5872ad","#313e69","#5c75ad","#1c1f41","#38211a","#171b38","#5770ab","#5b73ab","#2f3c69","#5b74ac","#5a72ae","#5a71a7","#d9b749","#21274f","#5c74af","#5871ae","#5671aa","#2f395d","#5a74ad","#5973ab","#1d203e","#3c231d","#a46c4c","#2d1819","#161b39","#556ea7","#5871a8","#2e3a62","#5b73aa","#5870a9","#556da5","#23284d","#536ba3","#5570a9","#5b73ac","#5b73a8","#2e3657","#5771ac","#546ea9","#1d203f","#a77055","#a8724f","#2a1719","#191d38","#2e3b64","#2f3d65","#a17128","#c08b30","#d9b954","#d9b856","#dbba52","#dbba53","#daba53","#dbbb54","#bd8a30","#916629","#2e375b","#2e365b","#1d1c3a","#a9704f","#aa724e","#2d181b","#593837","#f8dfcc","#d19a86","#17162b","#1b182e","#1a1b30","#191b34","#1b1c33","#1a1d33","#1a1b31","#191a31","#1b1b31","#1d192e","#d4a38b","#fad4bf","#563635","#694231","#895b43","#2a1619","#553436","#543534","#181221","#47333b","#48343a","#49363b","#49363c","#49363a","#49353a","#48353b","#443137","#1d1424","#5b3837","#593736","#4d2e26","#1f1011","#1b1523","#4a373d","#483539","#3a2934","#1f1421","#1f1322","#473439","#4a353a","#4b343a","#1b1524","#3d2220","#3d241f","#281518","#191520","#49353b","#33212e","#1c1117","#1b0e17","#34222e","#483439","#1a1523","#1c0f17","#1f1217","#200f15","#1b131e","#48353a","#34232e","#201419","#32202c","#47353a","#473539","#1d1723","#1c131c","#493439","#34232f","#201418","#1d1318","#33232d","#47363e","#473438","#1c1221","#20151a","#321e1d","#301f1b","#301f1a","#1c1315","#1d1218","#32201c","#311f1b","#301e1a","#1f131a","#5a3f35","#593e35","#35231d","#1f1519","#1b1117","#33221e","#563e37","#573e34","#221819","#201619","#21171a","#201719","#221818","#211716","#1f1116","#231418","#23131b","#251317","#6e4a3a","#28161a","#1f121a","#55352c","#1e1015","#29171b","#f0b9bf","#482a21","#6a4737","#241115","#201017","#56362c","#503329","#24151b","#25161b","#edafb3","#ca858d","#664533","#654431","#241317","#201118","#ca8a93","#271416","#26151b","#eeb1b7","#513129","#654331","#3e2221","#54362d","#4c3129","#221414","#221517","#221217","#1f1214","#5f4131","#251617","#eeb4b8","#efb4b9","#bb8084","#624131","#634132","#2c1a19","#64412f","#64422e","#251518","#28191d","#52332b","#624034","#402220","#eeb2b8","#edb1b7","#cd868d","#41251e","#351e1f","#64422f","#5e3d30","#211519","#231317","#492a22","#d08a92","#cd878f","#472824","#63412f","#4b2d26","#60402e","#886655","#261519","#201217","#5e3f33","#8a6552","#8b6553","#4a2c27","#4a2c26","#62402e","#5e3e2e","#886553","#8b6654","#64402e","#221316","#261517","#886551","#83624f","#765342","#4e3028","#87624f","#614130","#644130","#8d6854","#61402d","#251215","#24151a","#664433","#8d6955","#4a2d28","#5e3f2e","#5e3c2b","#8a6551","#876350","#543629","#5f402e","#57372c","#1f0f15","#634130","#4a2d25","#533228","#472924","#52342a","#231117","#492c26","#38201c","#cf9a86","#412520","#56352a","#482a23","#624330","#42251d","#613f31","#513329","#55342b","#221419","#1f1015","#604130","#452924","#361f1b","#744b3e","#734d3d","#462822","#634033","#351e19","#634230","#412724","#422823","#432924","#664633","#321c1a","#d79c89","#e3b49d","#d09882","#d19a87","#3f241f","#452821","#5e3f32","#3f231f","#482c25","#624230","#432824","#231218","#452b24","#301b1a","#f9d8c1","#d2b6a3","#201315","#211216","#ca917e","#3c221d","#41241e","#412420","#533830","#442823","#422622","#3f2623","#f7d8c3","#fae5d0","#35231c","#b6b9cc","#e4ab99","#462c26","#634131","#422521","#e6b099","#422721","#422723","#432723","#442824","#412721","#221418","#583a34","#f6d0ba","#44281b","#bf9081","#f9e1c9","#452a25","#422621","#402721","#553630","#fbdfc7","#81572f","#fbe2cd","#4c3029","#3c231f","#eebda5","#402421","#c6b6b5","#f8ddc7","#fce1ca","#fce1cc","#fae3cd","#f4c2b3","#f4bfaf","#fadfca","#4b2e27","#f9e2cc","#f5d4bb","#3f2622","#412621","#5a3836","#fbe2ce","#fbdfc9","#f9dac1","#d59c86","#361e1c","#432a25","#452925","#251314","#201218","#5b3937","#f9d8c2","#d4a28f","#d3a18d","#2a181a","#231319","#221117","#553536","#583937","#5b3c3a","#5f3c37","#b37d6c","#2c365c","#364774","#344874","#17182b","#232642","#d7b54d","#25294e","#374570","#344470","#344772","#354873","#181c38","#262843","#d3ae4f","#272e55","#5f75ae","#5a73ad","#495d8e","#344671","#171c39","#351c1a","#3a221d","#252645","#292951","#5872ab","#5c75ae","#2c2d5a","#5e76b0","#5773ab","#33436d","#151a36","#341915","#a06a4b","#27294c","#566fad","#5671ad","#5873ad","#2b2e55","#5a75af","#5b77b0","#354674","#171c38","#3b1d15","#a86e4a","#a66e4b","#2c1919","#292a4d","#5d73aa","#5b72a8","#586fa6","#2a2c52","#5975ae","#5a74ae","#20264b","#1b1d3c","#201111","#67422e","#a46e4d","#a56f4b","#261414","#3d2f39","#d5b35a","#d6b45a","#b1823c","#2e2d51","#333d65","#353b63","#1e213f","#a87a34","#271517","#442920","#6c4432","#6d4533","#6f4733","#2a1718","#1a1725","#1d1c2f","#1d1b2f","#1f1c31","#d9bfb2","#fae0cd","#fadcc7","#1f1b2c","#1b1728","#432a23","#402622","#6f4634","#231214","#181422","#251828","#4d363c","#4b363c","#3d262d","#f9e0cc","#573f3a","#241d2b","#211319","#402823","#452923","#241318","#14111e","#35212c","#3a2631","#37232e","#32232d","#1b111b","#1e1016","#18151f","#1d1b2e","#48343d","#37232f","#33242e","#1c121b","#191521","#1b1a2c","#47343d","#48353d","#34242e","#1c121c","#1d1115","#281a18","#49373d","#4b373e","#35242e","#32222d","#1e131e","#1e1316","#2b1c16","#311d19","#2d1b16","#301d18","#2e1c18","#1a1018","#1f1514","#5d4139","#472f2b","#2d1c17","#1a1315","#1c1518","#211619","#21171b","#23191d","#1e171b","#25161c","#26151c","#564e4f","#6a4332","#96603e","#251416","#281719","#945f3e","#8c5e40","#201318","#915d3c","#955f3c","#955f3d","#281519","#211116","#1f1317","#251519","#23141a","#261415","#955f39","#935e3b","#1b1015","#1f1016","#945e3c","#965f39","#613d2e","#4c2f29","#603f33","#432823","#26151a","#925d3d","#935e3c","#945e3a","#95603b","#21161b","#5d3c2a","#97613c","#96603a","#945f3a","#925e3b","#422822","#5c3c31","#614131","#422720","#593a2d","#55382b","#935e3a","#965f3a","#945e39","#5e3c2c","#25171c","#5e3c2d","#5e3d2c","#97623c","#95603c","#603e2c","#452920","#442a24","#5f3f30","#623f2d","#945f3c","#5d3d2a","#5a3a2d","#1f1218","#dfdbda","#5d3d30","#613e30","#6c4838","#5e3e2f","#5c3e30","#5e3d2e","#6c6366","#201116","#613d2f","#8c6753","#64412e","#623e2f","#603e2e","#886451","#221115","#5e3e2d","#5f3f2d","#603f2d","#5f3e2e","#856150","#623e2d","#86634f","#603e2d","#211218","#644233","#85614e","#896551","#634333","#856250","#613e2e","#86624f","#613e2d","#604030","#624234","#221319","#482a27","#482c27","#5f3e2d","#8c6852","#613f2e","#492e25","#22141c","#231315","#3a1f1f","#36211d","#21121a","#4b2d23","#623e2e","#5a3a28","#644030","#4c2f24","#624332","#221118","#1d0f14","#56352b","#4e312a","#5d3d2e","#5f3e2f","#45271f","#633e2e","#614034","#58392c","#412521","#472922","#533328","#422522","#4b2f26","#221119","#241319","#452926","#402723","#44241d","#452820","#613f30","#5c3e33","#40251f","#452824","#432724","#341f1f","#1f1118","#422623","#5d3f30","#40241d","#5d3f31","#472b25","#41251f","#664233","#241519","#5a3d2e","#40241f","#492d2a","#3f2723","#23141b","#24141a","#432722","#442623","#1f1017","#412522","#442723","#412722","#261518","#432523","#211317","#412b27","#412824","#211316","#251419","#15152b","#324069","#32436f","#1a1a34","#1a1933","#181a35","#181b37","#161a36","#31446f","#17172c","#15152e","#364673","#324674","#334575","#324572","#314573","#314574","#314777","#324778","#314774","#354772","#181938","#344571","#33426d","#5873af","#5674af","#5574b0","#5572b0","#5473b0","#5573b0","#5473b1","#5573af","#33436e","#161a35","#171a3d","#334875","#1f2242","#5670af","#5674b0","#5673af","#5672b2","#202348","#334571","#191d3c","#354672","#344773","#1f2243","#556faf","#5672b1","#5573ae","#1f2446","#314370","#35446f","#41221b","#a56d4c","#2a1615","#181a38","#33446e","#334670","#212547","#5c72ac","#5a70ab","#5670aa","#5971aa","#5d71a9","#232442","#2d3c61","#381f1d","#a9704b","#ab704c","#301b18","#1f213f","#1d2342","#453234","#bd8a34","#d9ba59","#dab857","#d9b756","#d9b658","#dab758","#dbb85b","#bd8838","#3f231b","#3b2018","#a26b48","#a36e4c","#321e1b","#503433","#e7b4a0","#bd897b","#17162d","#1b1c32","#1d1c32","#1b1b2e","#39231d","#37241d","#35221e","#36201c","#714734","#9a6341","#a46c4a","#68412f","#895a3e","#211614","#583839","#513437","#1b1726","#47343a","#483438","#3e261f","#3d251f","#3d241e","#6a4433","#6b4533","#7d4e36","#704632","#704736","#251515","#1c1521","#463337","#46343a","#463538","#231e34","#221e34","#2e1918","#43261f","#553628","#623f2c","#271615","#1f141e","#30202c","#1d1117","#1e1218","#2e1f2a","#1d1116","#1c1013","#1a0f10","#1d141f","#49343a","#47333a","#30232f","#1d1216","#1d1215","#3a2731","#392833","#392934","#1e1319","#1c141f","#48333c","#322330","#1e1216","#382832","#372833","#1f1219","#1c121e","#1e1317","#3c2733","#3d2935","#392933","#d4d1d2","#251918","#281916","#271c15","#1d1217","#1c1116","#251915","#251a17","#271b19","#aca9a8","#4e4b48","#514e4a","#4d4b4a","#7f7c7c","#7a7676","#4d4849","#4b4847","#504d4a"],"refs":{"H":"#613e2e","F":"#624034","S":"#fadcc7","C":"#556faf","A":"#d5b35a","E":"#6b4c34"},"poses":{"F":{"w":24,"h":38,"px":["......00................................01......","....020304............................050607....","..08090a0b0c0d..0e0f0g0h..0i0j....0k0l0m0n0o0p..","..0q0r0s0t0u0v0w0x0y0z0A0B0C0D0E0F0G0H0I0J0K0L..","..0M0r0N0O0P0Q0R0D0S0T0U0V0W0X0Y0Z101112131415..","..161718191a1b1c1d0U1e0U1f1g1c1h1i1j1k1l1m1n1o..","..1p1q1r1s1t1u1v1w1x1y1f1z1A0G1B0G1C1D1E1F1G1H..","....1I1J1K1L1M1N1O1P1Q1z1z1R1z1z1S1T1U1V1W1X....","....1Y1Z2021222324251f1f1z26221Q2728292a2b2c....","....2d26222e2f2g2h2i222j2k2l2m2n290V2o2p1f2q....","..2r2s2t2u2v1d2w2x2y2z272A2B2C2D2E2F1f2G2H2I2J..","2K2L2M2N2O2P0U2Q2R2S2u2T2U2V2W2X2Y2Z303132333435","..363738393a3b3c3d261f2t3e3f3g3h3i3j3k3l3l3m3n..","..3o3p3q3r3s3t3t3u1e2t2U3v3w0D3x3y3z3A0v3B3C3D..","..3o3E3F3G3H3I3J3K3L3M3N3O3P3Q3R3S3T3U3j3V3W3X..","..3Y3Z404142434445464748494a4b4c4d4e4f2H4g4h4i..","..4j4k4l4m4n4o2c..4p4q4r4s4t4u..4v4w4x4y4z4A4B..","..3Y4C4D4E4F..4G4H4I4J4K4L4M4N4O4P..4Q4R4S4T4U..","......4c4V4W..4X4Y4Z5051514J525354..555657......","........58595a5b5c5d515e5f5g5h5i5j5k5l4u........","..........5m5n5o5p505q5r5s5t5u505v5w5x..........","............5y5z4L5A5B5p5C5D5u5E5F5G............","..............5H5I5J5K5L5M5N5O5P5Q..............","............5R5S5T5U5V5W5X5Y5Z606162............","..........636465666768696a6b6c6d6e6f6g..........","..........6h6i6j6k6l6m6n6o6p6q6r6s6t6u..6v3L....","........6w6x6y6z6A6B6C6D6E6F6G6H6I6J6K6L6M6N6O..","........6P6Q6R6S6T6U6V6W6X6Y6Z7071727374757677..","........78797a7b7c7d7e7f7g7h7i7j7k7l7m7n7o7p7q..","........7r7s7t7u7v7w7x7y7z7A7B7C7D7E7F7G7H7I7J..","..........7K7L7M7N7O7P7Q7R7S7T7U7V7W7X4m7Y7Z....","..............808182838485868788898a8b3A8c......","..............8d7R8e8f8g8h8i8e8j8k8l8m8n........","..............8o7O8p8q8r2r8s8t8u8v..............","..............8w8x7Q8y8z8A8B8C8D8E..............","..............8F8G8H8I8J8K8L8M8N8O..............","..............8P8Q8R8S....8T8U8V8W..............","..............8X8Y8Z........909192.............."],"cat":["...O................O...","..-FO..............OF-..",".--FFFO.----.--..OFF---.",".--PPFF--HHH-HH--FFPP--.",".--PPFFFHHHHHHHHFFFPP--.",".--PPPFFHHHHHHHHFFPPP--.",".--PPOFFHHHHHHHHFFFPP--.","..FPFFFFHHHHHHHHFFFFP-..","..-HHHHHHHHHHHHHHHHHH-..","..-HHHHHHHHHHHHHHHHHH-..",".-HHHHHHHHHHHHHHHHHHHH-.","-HHHHHHHHHHHHHHHHHHHHHH-",".-HHHHHSHHHHHHSHHHHHHH-.",".-HHHHHHHHHHHHHHHHHHHH-.",".-HHHHSSSHHHHSSSSEEHHH-.",".-HHHS---EHHHSE---HHHH-.",".-HHH---.-SHHS-.--HH-H-.",".---H-.EHESSSSE-E.-H---.","...-HE.EEESSSSEEE.EH-...","....-SSSSSSSSSSSSSS-....",".....-SSSSSSSSSSSS-.....","......-SSSSSSSSSS-......",".......----SS----.......","......-C-CC--CC-C-......",".....-CCC--AA--CCC-.....",".....-CCCCCAACCCCC-.FF..","....-CCCCCCA-CCC-CC-FF-.","....-CCCCCC-CCCC-CC-FF-.","....-CCAAAAAAAAAA---FF-.","....-SS----------SSFFF-.",".....-------------FFFO..",".......-----------FFO...",".......-------------....",".......----------.......",".......----------.......",".......----------.......",".......----..----.......",".......---....---......."]},"S":{"w":22,"h":38,"px":["................9394........................","......8l95......969798......................","......999a9b..9c9d9e9f9g....................","......9h9i9j9k9l9m9n9o9p9q573o..............","......9r9s9t1Y9u9v0J9w9x9y9z9A9B9C..........","......9D9E0U9F9G9H9I9J9K9L9M2U9N9O9P........","....9Q9R9S1d1u9T9U9V9W9X0z9Y9Z1f1fa0a1......","....a2232t2t1N9Na3a4a5a6a7a81fa9aa2kab......","..acad1Taeaf261f1N3pagahai1Najakalam2Uan....","..aoapaqarasat25a92e2e1f22auavawax2e25ay....","azaAaB9KahaCaD1faEaFaG2t2eaH2u1fa9aIa9aJaz..","aK2taL1caM1D2P1waN1y1w1N2eaO2t1f1f1faxaP44..","aQ0U31aRaSaTaU1iaVaW1f1O1waXaY1O1OaZb0b1b2..","b33bb4b5b6b7b8b9babb1f1O1fbc2F0U2X1cbdbe4U..","0hbfbgbhbibjbkblbm3Lau1f1fbnbobpbqbrbs4k0h..","..btbubvbwbxbybzbAbB2ua9bcbCbDbEbFbGbea25x4B","....36bHbIbJbKbL3YbMbNbObPbQbRbSbTbUbVbW....","......bXbY5ubZ..c0c1c23zc3c10RbUbFbTc4b2....","......c5c65fc7..5qc8c9cacb5DccbGbU4l57......","....cdcecfcgchcicjckclcmcnbUbTcocp44........","......cqcrcscscs5A5pctcucvcwcxcy4fcz........","........cAcB5u4L4M5ucCcDcE4WcF..cG..........","..........cHcIcJcKcLcMcNcOcP................","..............cQcRcScTcUcVcWcX..............","............cYcZd0d1cNd2d3d4d5......d6d7....","............d8d9dadbdcdddedfdg......dhdi....","............djdkdldmdndodpdqdr....dsdtdudv..","............dwdxdydzdAdBdCdDdE..dFdGdHdIdJ..","............dKdLdMdNdOdPdQdRdSdTdUdVdWdXdY..","............dZe0e1e2e3e4e5e6e7e84se9eaeb....","............ecedeeefegeheiejekelem3Cen57....","..............eoep7Seqereset..eu9r3Y........","..............evew7QexeyezeA................","..............eBeCeDeEeF8yeG................","..............eHeIeJeKeLeMeN................","..............eOePeQeReSeTeU................","................eVeWeXeYeZ..................","................f0f1f2f3f4.................."],"cat":["........--............","...--...-FO...........","...-FO.-PFFO..........","...-FF--PPFF---.......","...-P---PPFFFHH--.....","...--FF-PPPFF-HHH-....","..-FFFFFPPPFFHHHHH-...","..-HHHFFFPPFFHHHHH-...",".-HHHHHHHHHHHHHHHHH-..",".-HHHHHHHHHHHHHHHHH-..","-HHHHHHHHHHHHHHHHHHH-.","-HHHHHHHHHHHHHHHHHHH-.","-HHHHSHHHHHHHHHHHHHH-.","-HHHHHHHHHHHHHHHHHHH-.","-HH-SSSSHHHHHHHHHHHH-.",".-H-SS--SHHHHHHHHHH---","..-HSSH--SHHHSHHHHH-..","...HSSE.SSHHHSHHHHH-..","...HSSE.SSHHSSHHHH-...","..SSSSSSSSHSSHHHH-....","...HSSSSSSSSHHH-H-....","....HSSSSSSS-H-.-.....",".....------CC-........",".......-A-CCCC-.......","......-A-CCCCC-...FF..","......--CC-CCC-...FF..","......-CCC-CCC-..FFF-.","......-CCC-CC--.OFFF-.","......-AAA-CC-A-FFFF-.","......----SSS--FFFF-..","......-----S---FFF--..",".......-------.---....",".......-------........",".......-------........",".......-------........",".......-------........","........-----.........","........-----........."]},"B":{"w":24,"h":38,"px":["....f5f6................................5xf7....","....f8f9fa............................fbfcfd....","..fefffgfhfi4D....fj93..fkflfm....93fnfgfofpfq..","..frfsfoftfgfu5x94fv0U35fw31fxflfy1RfzfAfBfCfD..","..5xfEfFfGfHfIfJfK1c1ffLfMfNfO2vbTfPfQfsfRfSfT..","..czfUfVfWfXfY1f1O1f1f26fZg03zg125g2g3fHg4g5g6..","..g71hg8g9a9ga1A2u1z1z1S1Agb2p2p2p1h28gcgd2jge..","....gfc2gg1Uaeghgi1z2pgjgk0G1S2p2pghglaj2N93....","....gmgngogpaigh29gqgrgggsgt1Rghaegu2pgpajcF....","..gvgw0G222p2pgx2e1w2zgyaegzgAgBgCgD2pa9gEgFcF..","gGgHgI1f1fa92p2p2pgJgugK1f1fgL2pgL2p2p1N1wgM0CgN","..gOgP1da91Aaxa92p2p2p1M2p2p1z1z1AgL2p0zgEgQgR..","..93aP2GgSgJgTgUgV2p2p2p2pgL1z1z1zgL2ggWgX2BgY..","..gZh0h1bPh2h3h4am2p2pgkgJgTh5a91z1Ag1bmh62BgY..","..frh7h8h8g12ph91f0G2p2p2p1z1zha1A1fgEhb3Ahchd..","..hehfhg0Shh2GhigI1A2p2p1BhjgV9XgEhkhlhmhnhohp..","..5757cohqgXc3hrhs1f1N1fhthu1uhvhw2b3ze9el5Ghx..","....453ybU3AbG0DhybDbT40hzhAbG3U3Uhm3ybUhBhC....","......hDbd0SbTbTbTbT3xbGbUhmhEhFbTbT3y4l2J......","........hGhHhIhIbTbTbT3U3UbThIbTbTbShJ5x........","........fehKc2bTc4bShIhIhL0Dhq4l3E0ShM94........","............5G44hNcGhmcxhm44hO9EhPhQ............","..............hRhShThUhVhWhXhYhZi0..............","............i1i2i3i4i5i6i7i8i9iaibhY............","..........icidieifigihiiijikilimcUinio..........","..........ipiqirisitiuiuiuiviuimiwixiy..eQ......","........62iziAiBiCitiuiuiuiDiuiEiFiGiHiIiJiK....","........iLiMiNiOiPiQiR6U6UiS6liTiUiViWiXiYiZ....","........cXj0j1j2j3j4j5j6j7j8j9jajbjcjdjeiXjf....","........jgjhjijjhVjkjljmjnjojpjqjrjsjtjujvjw....","..........jxjyjz7TjAjB8xjCjDjEjFjGjHjIjJjK......","..............jLjMjNjOjPjQjRjShl3hjTjUjV........","..............jW7RjAjXjYjZk0k1eHk1k2k3..........","..............k4k5k6k7k8k9kakbkckd..............","..............kekf8xkgk8khkikbkjkk..............","..............kl7R8p8s1pkmknkokp8r..............","..............kqkrksktkukvkwkxkykz..............","................kAkBkCkDkEkFkGkH................"],"cat":["..--................--..","..FFO..............OFF..",".-FFF--..--.---..--FFF-.",".-FFFFF--HH-HHH--FFFFF-.",".-FFFFFHHHHHHHHHHFFFFF-.",".-FFFFFHHHHHHHHHHFFFFF-.",".-HHHHHHHHHHHHHHHHHHHH-.","..-HHHHHHHHHHHHHHHHHH-..","..-HHHHHHHHHHHHHHHHHH-..",".-HHHHHHHHHHHHHHHHHHHH-.","-HHHHHHHHHHHHHHHHHHHHHH-",".-HHHHHHHHHHHHHHHHHHHH-.",".-HHHHHHHHHHHHHHHHHHHH-.",".-HHHHHHHHHHHHHHHHHHHH-.",".-HHHHHHHHHHHHHHHHHHHH-.",".-HHHHHHHHHHHHHHHHHHHH-.",".--HHHHHHHHHHHHHHHHHH--.","..-HHHHHHHHHHHHHHHHHH-..","...-HHHHHHHHHHHHHHHH-...","....-HHHHHHHHHHHHHH-....","....--HHHHHHHHHHHH--....","......--H-HHH-H---......",".......-CC-----C-.......","......-CCCCCCCCCC-......",".....-CCCCCCCCCCCC-.....",".....-C-CCCCCCCC-C-.O...","....-CC-CCCCCCCC-CCFF-..","....-CC-CCCCCCCC-CFFF-..","....----AAAAAAAAFFFFF-..","....-SS---------FFFFF-..",".....-----------FFFFO...",".......---------FFFO....",".......------------.....",".......----------.......",".......----------.......",".......----------.......",".......----------.......","........--------........"]}}},"f":{"pal":["#231619","#29181b","#1f1417","#201416","#221519","#cf8e6d","#a36645","#221215","#1f1219","#1e1219","#2c1916","#aa6744","#c48764","#1c1016","#22151a","#cd8c6a","#d48f96","#814f39","#88563d","#24151a","#201219","#1e1118","#23151e","#21161d","#24181f","#24151f","#1e131a","#24151c","#211019","#86553e","#80503b","#d8979f","#c6906d","#24181c","#25151c","#ce8e72","#ebb3ba","#c98a94","#54382c","#5b3d31","#241519","#22141e","#4c393a","#493636","#311d25","#281721","#4b3738","#4c383a","#2b1821","#25161a","#644334","#5d3c31","#c98490","#edabb3","#be8560","#22161a","#25181e","#b47753","#e9b1b3","#ebafb8","#ca8891","#211116","#493436","#4d3639","#4b3638","#4c3739","#473536","#4a3738","#4b3737","#4c3738","#4d373a","#4b3637","#211117","#d18891","#eaaeb6","#edb2b8","#a76c45","#22141a","#26181d","#b37553","#e8afb4","#eaafb3","#2a151b","#4c3539","#493638","#311e26","#331c28","#4b3839","#4b3739","#311c27","#331d2a","#493536","#28141b","#ebb0b8","#ecb2b6","#9d6543","#231718","#ac7257","#1e0f13","#694c4e","#4d3638","#4a3737","#372229","#432f30","#4c3839","#4f3439","#331b24","#6e5152","#29161b","#9d6a4c","#201215","#201417","#23141a","#6c4c4e","#6d4e4d","#412b2d","#50383b","#432f31","#331f29","#7a5756","#481828","#492f33","#231316","#311720","#4e1829","#25141b","#422d30","#422b34","#6e4f51","#5f4243","#452f34","#4a3637","#493537","#54393b","#4d3739","#705152","#321a26","#50182f","#e991a2","#da8f9e","#461a27","#ad596a","#e492a4","#481728","#23151b","#39242c","#4e393a","#3b282e","#4c3639","#412d2f","#453037","#735153","#705251","#715154","#5d4344","#473036","#4a3536","#4c192c","#ea91a2","#ac525e","#e295a6","#863140","#e591a3","#401423","#24131b","#453231","#4a3639","#4a3437","#2d1921","#432e35","#4c3638","#4a3634","#2e1a25","#451728","#e997a6","#e08d9e","#491b2c","#6e2c3b","#e38b9c","#481727","#2e1c25","#3a252a","#35202a","#3f2a31","#cfa49c","#423033","#463132","#2d1b27","#3f2b2e","#452d31","#4e1d31","#44182c","#38212a","#572034","#e7e1e5","#432f34","#3c292d","#463136","#34212c","#341f26","#3c2327","#402a31","#37222b","#4b3639","#40242d","#331d29","#493535","#4a3636","#281622","#493637","#4a3838","#3f282d","#2a1621","#24131e","#4e393b","#352029","#311d28","#3e232c","#e2b2a8","#eac6ba","#4b2b2e","#352027","#473434","#463233","#633c3d","#e7bcb4","#392228","#4c3735","#2b1823","#4a3638","#40292f","#25131d","#25131f","#422d33","#301c27","#6b4747","#1b0d18","#190c17","#daaaa5","#7e605e","#442a2c","#4e3638","#3c252d","#c59291","#160b14","#1a0e19","#21111a","#36232d","#3f2a2e","#23141b","#24131d","#3a272d","#463337","#483237","#21121e","#1e0e1b","#281826","#2b1929","#241220","#eeccbd","#ecc5b4","#68544d","#d5a6a0","#22111f","#2b1829","#261526","#1d0f1d","#22131e","#4d3839","#422e30","#412b2f","#412e32","#25161e","#24121e","#36222b","#473437","#23111d","#d3c7d4","#47313d","#2c1624","#3c222b","#fde3cd","#fde3d0","#fbe6cf","#fae5d0","#311b27","#2c1723","#492f3b","#cdc0d3","#21111c","#473235","#3e2a2e","#35262b","#23151d","#251420","#36212d","#453337","#2d1c1f","#462c31","#f8e5e1","#71525b","#8d626b","#735056","#fce3cd","#fde4ce","#fbe5cf","#fbe5ce","#7e5e61","#8a6164","#65454c","#3d292e","#301c24","#4d3939","#382629","#2f2028","#251721","#20131d","#2e1d23","#4d383a","#381f29","#2c1822","#77494c","#f3bab1","#f3b8ad","#fbe5d0","#fce5cd","#fbe5cd","#fde5ce","#fbe6d1","#fce6d4","#f0b5b0","#f3b6b0","#5d3b3d","#2a151f","#37242a","#4c3838","#271720","#20131c","#21101b","#1e111b","#4a3436","#36212a","#1f101a","#eabcae","#faddcb","#f9e2cd","#fbe4ce","#fae1cd","#eac9bd","#1f0e18","#352128","#4e3839","#3a2529","#1f131c","#20101b","#412c33","#291823","#25151e","#23121d","#3e2730","#271519","#24131a","#794c4e","#7d4e4b","#7e4c4d","#704647","#271923","#201118","#3f272f","#23141d","#24141e","#342029","#3c272c","#2b1924","#26151f","#4b3536","#2a1521","#3c292e","#20111a","#4d3b39","#1f121c","#2a2938","#6d6c73","#343340","#e2b9ae","#deb1a6","#2f2e3a","#68646d","#2a2934","#20111c","#3d2b2f","#4d3837","#26131f","#3a262e","#352028","#493433","#2a1823","#21131c","#3a262c","#25141f","#4f3b3c","#483435","#b7a7ba","#d1c9d9","#241f2a","#292835","#252c37","#2b2330","#dcd7de","#a497a9","#3b282d","#4a3736","#4a3237","#39252a","#4e3b3a","#23121e","#23131d","#24141d","#301e24","#4d3a3b","#281621","#ccbecd","#d9cfd9","#91222c","#8e1c29","#85111e","#7a0f1d","#941a28","#96202f","#cfc7cd","#c5b8cb","#4d3a3a","#352328","#39292a","#483636","#21111b","#20121b","#40363b","#452e35","#2f1b26","#26121f","#21101c","#b2a5b3","#e4dfe5","#711222","#7f1727","#5f1222","#5e0f1d","#911b28","#781223","#dbd7dc","#b2a4b6","#24111d","#2a1924","#2d1b23","#4e3a39","#453039","#2a1b24","#261621","#22121c","#311c28","#39242b","#938094","#8b1927","#a1737d","#874550","#7e1524","#907e93","#22131d","#38242b","#38222a","#35202c","#442f32","#27131f","#3a252c","#2e1b29","#dedadf","#dbd1dc","#111017","#121217","#391021","#101019","#101218","#380c1a","#0b0f15","#0c1017","#3b3642","#d8cfd8","#d6d0d6","#301d29","#38232c","#281521","#331f27","#34232c","#32272f","#3c2632","#563539","#332830","#362a32","#15161d","#272731","#1d202b","#14141e","#20232b","#22232e","#1c1e2a","#181a24","#262732","#11131f","#30242f","#382732","#563438","#38222b","#544a52","#321e28","#2a1722","#23151c","#593736","#f6e5d6","#1f161c","#34323e","#1b1e28","#2c2b39","#181622","#292935","#282633","#1c1c28","#353440","#1d1d28","#32313d","#140d11","#f9e5d4","#5f3839","#1b0e17","#271621","#30292c","#4b3236","#291a22","#1b1b26","#2c2a37","#25252f","#373540","#272730","#393945","#383843","#201f2b","#353341","#272835","#2c2e3a","#262832","#281c22","#402c2e","#1a1116","#141319","#483337","#151015","#171418","#18141a","#252830","#24262e","#151218","#141217","#141215","#402a33","#141316","#161316","#190e13","#1b1016","#1c1117","#472e33","#f5e2d4","#f5dece","#f5d9cd","#573135","#5d3439","#f5ded2","#f6dace","#efd7cb","#492d32","#3d272d","#402931","#8f5e48","#946045","#1c1017","#2d2c33","#2d2c32","#2e2d33","#141315","#2f2f34","#2f2e34","#2a2c2e","#3e262b","#3e2a2b","#8b5c46","#986044","#2b2023","#120e12","#2c2b2f","#151417","#121113","#2d2a31","#2c2c32","#2a2a2f","#161215","#171314","#231417","#3c2317","#1c1111","#130f12","#2d2d30","#1b191e","#1c1b1f","#151314","#111113","#191a1a","#171718","#28282b","#161112","#21181b","#1f1418","#161116","#1a1115","#514242","#291d1f","#161013","#130f11","#4d4040","#2f2222","#160e11","#181113","#151012","#191414","#525051","#161012","#181214","#1f1317","#211315","#985c40","#664434","#1d1118","#21121c","#1f121b","#22141d","#22161d","#33201e","#e8adb4","#5a3c2f","#2a1719","#4f3939","#26131e","#27161e","#4e3639","#50373a","#35201f","#e9acb3","#643f32","#593c31","#241315","#403b3e","#3a272a","#341f27","#361f20","#ecaeb5","#a8797b","#593e32","#483330","#221217","#4d393a","#24151d","#b2adb0","#493438","#4d393b","#4e363a","#3a252b","#553c3a","#ecb0b8","#e8a9b1","#4e372d","#523933","#231317","#4a3739","#705150","#5c3f41","#25141e","#6d4e4f","#4e3538","#4e3539","#351f26","#735250","#442b2e","#e6a8b0","#553930","#553b34","#2d1b1f","#715152","#6f5150","#4c3437","#27141f","#463234","#6e5052","#4f3639","#6d4e4e","#41272b","#4f3539","#551e30","#593e3b","#523934","#533936","#421725","#6f5251","#493437","#4c3538","#261520","#4a373b","#362128","#3e282d","#5f293b","#ed99a8","#803642","#4d2d33","#682537","#ea96a7","#411623","#271620","#473134","#2e1c22","#602b3e","#ed96a6","#984456","#ea96a8","#833447","#e88f9f","#291521","#26141f","#4f3a3c","#3a2429","#473335","#2a1923","#652f41","#ec98a7","#8f4153","#3e1d2a","#672335","#e790a0","#451725","#291622","#261420","#4c373a","#2f1a23","#452e32","#472b2a","#4b3537","#321825","#602537","#533137","#483536","#301a23","#4d1e29","#483335","#3b242a","#422c31","#2b1624","#362627","#331f24","#493333","#e6aea3","#cca29b","#3a262a","#3b272b","#22111d","#4b3939","#35222a","#4d3738","#3a242a","#2c1823","#352227","#cca69d","#1c0f19","#1c0f1c","#3c282a","#2a1a24","#493337","#382229","#4a3537","#3e292d","#4d3836","#3e282b","#23131e","#26161f","#3f2227","#f7e3d6","#2b1925","#aa9ab2","#1a0d17","#2e1c26","#372129","#392527","#3e282c","#28171d","#96766d","#fbe3cd","#2b1622","#ded8e2","#71586a","#3c272e","#483436","#f4d5c4","#36222a","#4b3838","#382329","#412c30","#21131e","#583535","#fae1cc","#fce4ce","#6c4548","#f9ebdf","#f6d9c5","#372228","#452f33","#f6dbc5","#4c3737","#473435","#442f31","#22171e","#533133","#fae4cd","#fde6d1","#f5d7c8","#f5c0b6","#f5bcb1","#331e24","#422b30","#382128","#37222a","#4c3837","#2e1924","#38232e","#c6b7b4","#775851","#fbe4d3","#fde2cd","#f3c9b6","#f4c9b9","#26141e","#483635","#38212e","#2f1925","#38222d","#23111c","#e7dad9","#5a3335","#64423f","#644543","#34181f","#4c3939","#362228","#301d28","#341f29","#251520","#35212b","#dbd4d5","#dbd2d1","#372125","#2a1723","#4f393b","#442f35","#2b1923","#36222c","#321e25","#2e1a26","#453133","#3e292f","#4f4047","#312433","#382429","#422c2f","#291a24","#cec2d3","#2a2733","#37232b","#4a3735","#352228","#3b262b","#4c3736","#21131d","#9e2d3a","#861824","#3a2627","#322225","#ccbdcf","#321c29","#432e30","#322229","#443132","#352129","#321e26","#271721","#5c0c1a","#814d59","#726572","#645660","#c3b7c5","#332630","#3b2630","#341d29","#4e3a3b","#3a2628","#321e27","#c7c4c6","#1f1f21","#ddd6e2","#c3bbc3","#d8d2da","#c5b8c7","#7e7480","#251621","#331e27","#23131c","#362029","#262629","#111117","#131419","#131117","#d6ced5","#dbd0db","#131018","#25161f","#422d31","#412d30","#21121d","#2f1e26","#24141f","#15161b","#282934","#1a1d26","#352c37","#382932","#3c2b35","#382530","#1b1c27","#22141c","#1f141b","#463435","#2f1d27","#231921","#16161b","#2c2c36","#343441","#161823","#3c303a","#c9afa3","#fee5d3","#b0948e","#1e202c","#1e1c24","#190e14","#7e7b7f","#838182","#2c1b24","#514a4e","#14141b","#31323c","#141720","#2e2d39","#2c1f22","#82756e","#33232d","#1f1f2c","#191c25","#2e2025","#818084","#615f60","#402728","#e2bcaf","#dfbab0","#d9a8a3","#523237","#201217","#4b3735","#241218","#1a0e11","#1e1116","#20151b","#160f10","#3d393a","#373739","#2f292c","#140f13","#422b2a","#4f3a36","#76503f","#925e41","#8f6143","#1b1015","#111114","#332f36","#352f36","#23262b","#1c1e22","#120e13","#190d14","#452c30","#5d3d34","#976348","#231516","#696a69","#28262c","#353037","#24242a","#191b1f","#4e4d4e","#1c1116","#191013","#1c1213","#676768","#353239","#25262b","#515050","#1a1114","#403131","#171113","#181215","#535253","#181114","#191113","#191114","#171114","#24161a","#524c4e","#271415","#66402f","#201012","#231519","#1b0f15","#201114","#653f31","#462b27","#cfcccd","#251315","#613e30","#623f32","#603f30","#1d1014","#1e1217","#21151b","#41373c","#3e363a","#1b1117","#23131a","#603d31","#5e3e32","#613f30","#472f2a","#cac6c9","#251516","#5e3e2f","#5e3e30","#5e3e31","#28181f","#37232d","#321d28","#4a3937","#211418","#5e3d33","#472f2c","#cdc9c9","#241616","#5f3f31","#5f3e32","#25131a","#362027","#39232c","#4b383a","#211015","#61402f","#60402f","#443128","#cfcbcc","#261919","#604030","#613e32","#281317","#4a3538","#3b252e","#271416","#624031","#47332d","#d2cecf","#5f3f34","#241318","#6f5152","#4e3739","#473033","#503639","#705352","#231217","#583b30","#23161c","#3d1624","#4c3436","#6d4d4d","#704f4f","#604443","#735353","#5a3e42","#745552","#6f504e","#483234","#1f1316","#291c20","#52172b","#c36c80","#372429","#725250","#402b2c","#715150","#714d4d","#705052","#725353","#4b3335","#6e504e","#483537","#4a3136","#3b252a","#271a1e","#491325","#bb647b","#483433","#6f504f","#735554","#26171c","#54172b","#29111a","#39232a","#4b3538","#4d3437","#37262c","#25141c","#3a2329","#3d282f","#473337","#21121b","#e6e2e3","#38232a","#20111b","#1e101a","#3b262d","#331f28","#372326","#20131b","#1f111b","#3b262a","#3b272d","#4a3635","#38232b","#4d3838","#372126","#3a292a","#301b26","#453135","#4c3535","#4b373a","#3c252c","#432e33","#311d26","#331f2a","#4b3736","#321c27","#4d3938","#402c30","#4d383b","#453033","#362329","#342329","#3a282c","#25151f","#1c0f18","#311d27","#372328","#483336","#291820","#463035","#3a252e","#36202a","#422b33","#3f2c2d","#321e29","#3c292c","#311e29","#1e121b","#422d32","#3a242c","#372128","#3b242c","#382328","#493435","#686367","#3d272f","#422c30","#3b252f","#281420","#493736","#321f26","#34202a","#3d292d","#291822","#473436","#2c1b25","#2e1921","#39252d","#2e1b23","#4f3a39","#23121c","#291621","#3a242d","#39262c","#39252b","#35232c","#3f2a30","#291721","#21121a","#372227","#281520","#37252b","#362129","#3a2629","#1e111a","#261b22","#999498","#261722","#25181f","#4a353a","#201019","#382228","#3a262b","#39252e","#3b262e","#2f1a25","#483535","#4d373e","#20101a","#9e999d","#372428","#24111c","#342027","#3c252e","#1e111c","#3b262c","#321d25","#3b2428","#26141c","#4e383a","#37232a","#27131e","#9f999b","#392528","#38252a","#22111c","#2e1f28","#20141f","#161117","#362325","#392329","#20141d","#36262d","#382428","#3d262c","#281620","#453032","#473334","#2c1923","#362529","#1c121a","#1d1c24","#1e1620","#2b1b21","#16161d","#362427","#1a1921","#160e16","#38252b","#473333","#25121d","#1e121a","#14151a","#1f1720","#130e14","#191920","#20232a","#281b20","#402b2f","#1f1f27","#110f15","#251a20","#342126","#2a1a23","#1d111a","#24252d","#2c202a","#190f16","#2f323c","#191a27","#343642","#151319","#402a2f","#452f31","#2c1921","#211b27","#25242f","#1c111a","#110f14","#17161f","#17151c","#1e1e26","#19161e","#20202a","#141318","#26161e","#4c3836","#61605e","#605e61","#6d6468","#523437","#e1b7b3","#f0c5bc","#eec2b9","#5c3737","#563237","#1c0e15","#453131","#503b39","#503b38","#513a3c","#3c2724","#513027","#55352d","#131212","#28272d","#26262b","#25252b","#0e0d0f","#101011","#1d1f23","#161115","#493233","#513b39","#503b36","#714434","#925f42","#40221f","#141013","#25262a","#242529","#222428","#121212","#232428","#1b1116","#291a21","#2f2121","#452e26","#5f3f32","#1f1519","#121013","#1b1c1d","#121213","#151416","#151115","#0f0f12","#1b1b1e","#181115","#1e161a","#1a1316","#1f161a","#131215","#131315","#121114","#141011","#131214","#131114","#141314","#161415","#0f0d0e","#131015","#131115"],"refs":{"H":"#4a3637","F":"#513a3c","S":"#f4c9b9","N":"#211b27","E":"#735056"},"poses":{"F":{"w":26,"h":37,"px":["......0001................................0203......","....0405060708........................090a0b0c0d....","....0e0f0g0h0i0j0k..0l0m0n0o0p0q..0r0s0t0u0v0w0x....","....0y0z0A0B0C0D0E0F0G0H0I0J0K0L0M0N0O0P0Q0R0S0T....","....0U0V0W0X0Y0Z101112131415161718191a1b1c1d1e1f....","....1g1h1i1j1k1l0K1m1n1o1p1q1r1s1q151t1u1v1w1x1f....","......1y1z1A1B1C1D1E1F1q1G1H111G1I12121J1K1L1M......","......1N1O1C1P1Q1R1S1T1q1q1q0K13121U1V1W1X1Y1Z20....","......2122171723242526122728292a2b2c2d2e2f2g2h2i2j..","....2k2l161G2m2n2o2p2q2r2s2t2u2v112w2x2y2z2A2B2C2D..","....2E102F1G1t2G2H2I2J2K2L2o1m2M0K1q2N2O2P2Q2R2S2T..","....2U132V172W0K2X2Y2Z301q1p1q31320K333435283637....","..38393a3b1t3c1G3d3e3f3g1q3h2K3i3j3k3l3m3n3o3p3q....","..3r3s3t0L0H3u3v3w3x3y3z3A123B3C3D3E3F3G3H133I2G3J..","..3K0G3L0L153M3N3O3P3Q3R3S3T3U3V3W3X3Y3Z1q1q401p41..","..424344451G464748494a4b4c4d4e4f4g4h4i4j4k4l4m4n4o..","..4p4q4r3B2o4s4t4u4v4w4x4y4z4A4B4C4D4E4F114G4H4I4J..","..4K4L4M1G4N4O4P4Q4R4S4T4U4V4W4X4Y4Z..505152535455..","....565758595a5b5c5d5e5f5g5h5i5j5k5l5m5n5o5p5q5r....","....5s5t5u135v5w5x4T4V5e5y5z5A5A5B5C5D5E5F5G5H5I....","..5q5J5K5L121G5M5N5O5P5Q5R5S5T5U5V5W5X0K3n5Y5Z6061..","..6263646566673s68696a6b6c6d6e6f6g6h6i6j6k6l6m6n6o..","..6p5p6q166r6s6t6u6v6w..6x6y..6z6A6B6C6D3K6E6F6G6H..","6I..6J3H5J6K6L6M6N6O6P6Q6R6S6T6U6V6W6I6X6Y6Z703G..71","72737452757677..78797a7b7c7d7e7f7g7h..7i7j7k7l7m7n7o","7p7q2a1E7r6I....7s....7t7u7v7w....7x....7y7z7A2m5Z4K","..7B7C7D7E7F7G7H6z7I7J7K7L7M7N7O7P7Q7R7S7T7U7V277W..","..3m7X7Y7Z808182838485868788898a8b8c8d8e8f8g8h8i8j..","....8k..6p8l8m8n8o8p8q8r8s8t8u8v8w8x8y8z8A8B..8C....","........8D8E8F8G8H8I8J8K8L8M8N8O8P8Q8R8S8T8U........","..............8V8W8X8Y8Z909192939495969798999a......","................9b9c9d9e9f9g9h9i9j9k9l9m9n9o9p......","................8X9q9r9s9t9t9u9v9w949x9y9z9A9B......","................9C9D9q9v9E9F9G9H9I9J9K9L9M9N........","................9O9P9Q9R9S9T9U9V9W9X..9Y9Z..........","................a0a1a2a3a4a5a6a79Xa8................","..................a9aaabac9Xadadae.................."],"cat":["...--................--...","..--F--............--F--..","..--PFF--.------.--FFP--..","..--PPFF---H--HH--FFPP--..","..-FPPPOFHHHHHHHHFOPPPF-..","..-FPPOFFH--HH--HFFOPPF-..","...-FOFFFHHHHHHHHFFFOF-...","...--FFFHHHHHHHHH-FFF--F..","...-HHHHHHHHHHHHH-HSSH-SH.","..-HHHHHHHHHHHHHHHHS-S-SH.","..-HHHHHH-HHHHH-HHHSSHHSH.","..-HHHHHHSHHHHH-HHHHHHHH..",".-HHHH-HHHHHHHHH-HH-H-H-..",".-HHHH-HSSHHHHHHSHH-HHHH-.",".--HHH-E--SHHHHS----HHHH-.",".-HHHH-----SSHS-----HHHH-.",".-HHHH--E-HSSSS--E--HHHH-.",".--HH-ESEEESSSSEEE.H-HH--.","..--HH-HSSSSSSSSSSH-HH--..","..--HHH-SSSSSSSSSS-HHH--..",".-H--HH-H--HHHH--H-HH-HH-.",".-H-H-HH-N-NSSN-N-HH-HHH-.",".-HHH-HH--N.NN.---HH-HHH-.","-.-HH---------------HH--.-","--HH---.--H-HH----.---HH--","--HHH-..-..----..-..-HHHH-",".-H-H----NNHNNHNNN---H-HH.",".----H--NNNNNNNNNN--HH---.","..-.-HS-NNNNNNNNNN-SH-.-..","....-H-NNNNNNNNNNNN-H-....",".......NH---NNNN-H-----...","........HSSSHHSSSHFFFF-...","........----------FFFF-...","........------------FO....","........--N-------.--.....","........----------........",".........--------........."]},"S":{"w":22,"h":36,"px":["................af9L........................","..............agahaiajak5ral................","..........amanaoapaqaras133h5M0m............","......atauavawaxayazaAaB131G15154o..........","....aC19aDaE1qaFaGaHaIaJaK0KaL1p27aM........","..aNaOaPaQ3HaRaSaTaUaVaWaX2K0LaYaZb06I......","..b1b2b3b413b5b6b7b8b9babb2K2Kbcbdbe62......","..bfbgbhbibjbkblbmbnbobpbq11brbs2Hbt70bu....","5Ybvbw11bx2a2KbybzbAbBbCbDbE283H3H3H3nbF....","bf58bG3HbH1GaLbIbJbKbLbMbNbE3n27273H3HbO....","bPbQbRbSbT0K0KbUbVbWbXbYbZc0273H273H27c1....","c2c3c4c5c6bwc7c8c9cacbcccdce3H3Hcf28cgch....","3rcicjckclcmcncocpcq0Kcrcsct3H3HaR0K1T8C....","..cubxcvcwcxcyczcA0K1qcB10cCcD3HcEcFcGcH....","....cIcJcKcLcMcNcO3H1q2acPcQ0K15cR52cS......","......cTcUcVcWcXcY1q1qcZd0d13Bd2d3d4d5......","....d6d7d8d9dadbdc3H1qddded1dfdgdh3zdi......","....djdkdldmdndodp121qdqdrds3l3ddtdudv5Y....","....dwdxdydzdAdBdC4kdD3qdE28156M0KdFdG43dH..","......dIdJdKdLdM4kdNdOdPdQaL58dR1GcbdS2n6r..","........dTdUdVdWdXdYdZe0e1cedte2e3dt5Ee462..","..........e5e6e7e8e9eaebecaEedeeefegcteh..6r","..........eiejekel....em5veneo52epeqdfereset","..........euevewex....eyezeAeBeC66eD1319eEeF","..........eG..eHeI..eJeKeLeMeN0GeOeP2a0K6r..","..........eQeReSeTeU6OeVeWeXeYeZf02p2af1f2..","..........f3f4f5f6f7f8f9fafbdt0pfcfdfeff....","........fgfhfifjfkflfmfnfofpfqfrfsftfu......","........fv8IfwfxfyfzfAfBfCfDfEfF..e9........","............fGfHfIfJfKfLfM1RfNfOfPfQfR......","..............fSfTfUfV97fWfXfYfZg0g1g2......","..............g3g4g5g6g7g8g9gagbgcgd........","..............gegfggghgigj..gkglgm..........","..............gn9Tgogp96gq..................","..............grgsglgtgugv..................","..............aegwgxgygz...................."],"cat":["........--............",".......OFF----........",".....--FPF-HHH--......","...--HFFPFF-HHHH-.....","..-HHHFFP-FF-HHHH-....",".-HHHHFFPPFF-HHHHH-...",".-HHHHFFFPFF-HHHHH-...",".-HHHHFFFFFFHHHHHH--..","-HHHHHHHS-HHSHHHHHH-..","-HHH-HHHS-S-SHHHHHH-..","-HHH-HHHS-HHSHHHHHH-..","-H-HHHH-HHH-HHHHHHH-..","-HHHSSHH--HHHHHHHHH-..",".-HHS--H-HHHHHHHHHH-..","..-HS----HHHHHHHHH-...","...HS--EHHHHSHHHHH-...","..HSSESSHHHHSHHHHH-...","..HSSSSSHHHHHHHHH---..","..SHSSSS-HH--HH-H--H-.","...-HHHHH-H-HHH-HH-H-.","....--H-HH---HH-HHHH-.",".....--HH--NHHHHHHH-.-",".....--H-..-H-HH-HHH--",".....HH--..--H-H-HHH--",".....-.--.----H--HHH-.",".....-NNN---N-HH-HH--.",".....NNN----N-H--H--..","....NNNN-SS-NN-----...","....NNNNN---NN--.-....","......-HSSSH-FF----...",".......------FFFFF-...",".......---NN--FFFO....",".......----N-.---.....",".......------.........",".......------.........",".......-----.........."]},"B":{"w":25,"h":37,"px":["......af................................gAgB......","....gCgDgEgF........................gGgHgIgJgK....","....gLgMgNgOgPgQ..gR7ygSgT08gU..4JgVgWgXgYgZh0....","....h1gYh2h3h40jh5cq3Hh6h7h81q5Lh9hagOgOgYhbhc....","....hdh3hehfhg1C1q3Hhh1212hi0Khj28hkhlhlhmhnho....","....hphqhrhsht121qhu0K1q1qc7cGcDcD0Khvhwh2hxhy....","......hzhAhBhC1D152K1G1q1q0K3hhDc7hEhFhGhHhI......","....hJ1OhKhLhMhNawhObl0Kb4hP28bd33hQhRhShThU......","..hVhWhX12ht28hYhZi0i1i2bdi3i4i5i6i72Gb4i8i9......","..iaib1G0K153HiceDid6tcD28ie3H273H3H3H1q2Hif......","..igihc71qcZ3H27iiij273H3n3H3H3H3HcZ0Kik27il......","....imd227i63H3Hin3H3H3H3H3H3HaY3Hio0K3n3nipiq....","..ir2X5pbs1m3H3His3H273H3H3H3H3H3HcZii3H120Kit....","..iuht13cD273H3H4m0K1q3Hht3H3H3H3H3n5Z0K17dfal....","..it3H12281q3H3H127W3H1teP3H3Hiv3H3Hiw27ix17iy....","..iz2oiA6DcZ121q1qeN0KhjiBiC1DeraY3niDiEiF1272....","..6IiGiH16iIiJiK13eP1D0KcziL0KiM131miNdN5v6q7y....","..7p7WiOiPiQ150K1t6miR4k7E3uiSiT17iUh7iViWiXiY....","....iZj0j17q5F1Gj2j327j4j5j6j71q1pj8j9jajbjc......","....7D28bu5v4k5pjdiH5piIjejfjgjhd2274qcuji62jj....","..cIjkjljm152w2Gjn1t1G3udQjojp3t1T1G0Kjq43jrjs....","..3rjt3K2K5p0KjujviP13jwiw1227jxct1712ecdCjyiY....","..jzaPjA0H0KiD7D1D0KjBjCjDd4aLaLjE5G27jFjG1p5Y....","5r..0FjHjI127zjJ5816e1jKjwjLdNaL5MjM6DekiyjN..jOjP","jQjRjSjTjU3H7r3rjV0K7WjWjXjY1G155YefjZcf62k0k16Hk2","buk33nk4cne7e7akk5jMk6k7k8k927ds5LiBctkakbkckdkekf","..f21Ginkgkhkikjkki8ivklcxkmknkokp6hkqkrksiP4s....","..cHktkukvkwkxkykzjVkAkBkC66in0pkDkEkFduaOkGkH....","....im5ZkI8kkJkKczkLkMkNkOkP5G5PkQkR1fkSkTkU......","......5r..kVkWkXkYkZl0l1l2l3l4l5l6l7l8..4J........","............l9lalblcldlelflglhdtjtajgUliljlk......","..............lllmlnlolplqlrlsltlulvlwlxly72......","..............lzlAlBlClDlElFlGlHlIlJlKlLlM........","..............lNlOlPlQ9tlRlQlSlTlUlVlWlXlY........","..............lZm09Tm1m2m39Fm4m5m6m7m8m9..........","..............aama94mbmcmdmemfmfgt................","................mg94memhmimjmkmf.................."],"cat":["...O................--...","..-F--............--FF-..","..-FFF--.------.--FFFF-..","..-FFFF---H--HH--HFFFF-..","..-FFF-HHHHHHHHHH-FFFF-..","..-FF-FHHHHHHHHHHH-FFF-..","...H-HHHHHHHHHHHHHH-H-...","..H-HHHHHHHHHHHHHHHH--...",".H-HHHHHHHHHHHHHHHHHH-...",".H-HHHHHHHHHHHHHHHHHH-...",".H-HHHHHHHHHHHHHHHHHHH...","..-HHHHHHHHHHHHHHHHHHH-..",".-HHHHHHHHHHHHHHHHHHHH-..",".-HHHHHHHHHHHHHHHHHHHH-..",".-HHHHHHHHHHHHHHHHHHHH-..",".-HHHHHHHHHHHHHHHHHHHH-..",".-H-HHHHHHHHHHHHHH--HH-..",".-H-H-HHHHHHH-HHHH-HHH-..","..--H-HHH-HHHHHHHH-H--...","..-H-HHHH-HHHHHHHHH-H--..",".-HHHHHH-HH-HH-HHHH-HH-..",".-H-HHH--HHHHHH-HHHH-H-..",".-H-HHH-HHHHHHHH-HHH-H-..","-.--HHH-HH-HHH-H-HHH--.--","--H-HHH-HHHHH-HH-HHH-H---","-HH-HHH-HHH-H-HH-HHH-HH--",".-HHHH---HH--HH-H-HH-H-..",".-HH-H-N-H-NH-H-N-H-HH-..","..-H--N-H-NN-HH-NN--H-...","...-.-N--NNNNHH-NN-.-....","......NNNNNNN-FFF-----...",".......HSSSHH-FFFFFFF-...",".......------N-FFFFFF....",".......-----------FFO....",".......-------N-----.....",".......----------........","........------N-........."]}}}};

// =========================================================================
// 그림 도트 주인공 (heroart.js 의 참고 일러스트 도트를 그대로 쓴다)
//  · 성별에 따라 남/여 그림 · 앞 · 옆(왼쪽) · 뒤, 오른쪽은 옆모습을 뒤집어서
//  · 머리 · 귀/꼬리 · 피부 · 옷 · 장식 · 눈동자 색은 꾸미기에서 고른 색으로 바꾼다 (명암은 그대로)
//  · hd = 1.5 → 월드에서는 다른 인물과 비슷한 키(약 25칸)로 그려진다
// =========================================================================
const HERO_DEFAULTS = { hair: '#5a3a2a', fur: '#c8642a', skin: '#ffe0c4', cloth: '#4f7fd6', eye: '#c98a2a' };
function _hx2hsl(h) { const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let hh = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh /= 6; } return [hh, s, l]; }
function _hsl2hx(h, s, l) { const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }; let r, g, b; if (!s) r = g = b = l; else { const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3); } return '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join(''); }
function heroRecolor(orig, ref, target) {
  const [, os, ol] = _hx2hsl(orig), [, rs, rl] = _hx2hsl(ref), [th, ts, tl] = _hx2hsl(target);
  // 기준색보다 어두운 칸은 비율로 어둡게(외곽선 · 결이 살아 있게), 밝은 칸은 남은 밝기 안에서 밝게
  const l = Math.max(.03, Math.min(.97, ol <= rl ? tl * (ol / Math.max(rl, .01)) : tl + (1 - tl) * (ol - rl) / Math.max(1 - rl, .01)));
  const s = Math.max(0, Math.min(1, ts * Math.min(1.6, (os + .05) / (rs + .05))));
  return _hsl2hx(th, s, l);
}
function heroGrid(look, V, npc) {
  const art = HERO_ART[look.gender === 'f' ? 'f' : 'm'], P = art.poses[V];
  const B62 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const want = { H: look.hair, F: look.fur || look.hair, S: look.skin, C: look.cloth, N: look.cloth, A: look.accent, E: look.eye };
  const noBeast = npc && !look.beast;
  const keyOf = { H: 'hair', F: 'fur', S: 'skin', C: 'cloth', N: 'cloth', A: null, E: 'eye' };
  const cache = {};
  const map = (hx, cat) => {
    const t = want[cat], k = keyOf[cat];
    if (!t || cat === '-' || cat === 'P' || cat === 'O' || (!npc && k && HERO_DEFAULTS[k] && t.toLowerCase() === HERO_DEFAULTS[k])) return hx;
    if (cat === 'A' && (!look.accent || (!npc && look.accent === '#e1b13d'))) return hx;
    const ck = hx + cat; if (cache[ck]) return cache[ck];
    const ref = art.refs[cat] || hx, tgt = cat === 'N' ? shade(t, -0.62) : t;
    return (cache[ck] = heroRecolor(hx, ref, tgt));
  };
  const g = [];
  for (let y = 0; y < P.h; y++) {
    const row = [];
    for (let x = 0; x < P.w; x++) {
      const two = P.px[y].substr(x * 2, 2);
      if (two === '..') { row.push(null); continue; }
      const ct = P.cat[y][x];
      if (noBeast && (ct === 'F' || ct === 'P' || ct === 'O')) { row.push(null); continue; }
      row.push(map(art.pal[B62.indexOf(two[0]) * 62 + B62.indexOf(two[1])], ct));
    }
    g.push(row);
  }
  heroFillHoles(g, P);
  if (noBeast) heroStripEars(g, P);
  return g;
}
// 원화를 도트로 옮길 때 흰색(눈 흰자·하이라이트·흰 깃)이 투명으로 빠져서 뒤 배경이 비쳤다.
// 바깥과 이어지지 않은 '구멍' 칸은 흰색으로 채운다 (얼굴 쪽은 눈 흰자, 몸 쪽은 옷의 흰 부분).
const _holeCache = new WeakMap();
function heroFillHoles(g, P) {
  let holes = _holeCache.get(P);
  if (!holes) {
    const W = P.w, H = P.h, empty = (x, y) => P.px[y].substr(x * 2, 2) === '..', seen = new Uint8Array(W * H), st = [];
    for (let x = 0; x < W; x++) st.push([x, 0], [x, H - 1]); for (let y = 0; y < H; y++) st.push([0, y], [W - 1, y]);
    while (st.length) { const [x, y] = st.pop(); if (x < 0 || y < 0 || x >= W || y >= H || seen[y * W + x] || !empty(x, y)) continue; seen[y * W + x] = 1; st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
    holes = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (empty(x, y) && !seen[y * W + x]) holes.push([x, y]);
    _holeCache.set(P, holes);
  }
  holes.forEach(([x, y]) => { const nearEye = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => (P.cat[y + b] || '')[x + a] === 'E'); g[y][x] = nearEye ? '#ffffff' : '#f3eee6'; });
}
// 귀 · 꼬리를 뗀 자리에 남은 외곽선 조각 정리
function heroStripEars(g, P) {
  const h = g.length, w = g[0].length, dark = c => { if (!c) return false; const r = parseInt(c.slice(1, 3), 16), gg = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16); return r + gg + b < 260; };
  // 머리 위: 열마다 가장 위의 머리카락(H) 칸보다 두 칸 이상 위는 지운다
  for (let x = 0; x < w; x++) {
    let top = -1; for (let y = 0; y < Math.min(h, 14); y++) if (P.cat[y][x] === 'H') { top = y; break; }
    for (let y = 0; y < Math.min(h, 10); y++) if (top < 0 ? true : y < top - 1) g[y][x] = null;
  }
  // 정수리를 둥글게 깎고 외곽선 다시 긋기
  let y0 = -1; for (let y = 0; y < h && y0 < 0; y++) if (g[y].some(Boolean)) y0 = y;
  const ref = Math.min(h - 1, 12); let xl = -1, xr = -1; for (let x = 0; x < w; x++) if (g[ref][x]) { if (xl < 0) xl = x; xr = x; }
  if (y0 >= 0 && xl >= 0) {
    const cx = (xl + xr + 1) / 2, rx = (xr - xl + 1) / 2, ry = Math.max(6, ref - y0 + 1), cy = y0 + ry;
    let outline = null, ol = 999; for (let y = ref - 2; y <= ref + 2; y++) for (let x = 0; x < w; x++) { const c = g[y] && g[y][x]; if (!c) continue; const L = parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16); if (L < ol) { ol = L; outline = c; } }
    // 가장 흔한 머리색 (8~14행의 H 칸)
    const cnt = {}; let hairC = null, best = 0;
    for (let y = 8; y <= Math.min(h - 1, 14); y++) for (let x = 0; x < w; x++) if (P.cat[y][x] === 'H' && g[y][x]) { const c = g[y][x]; cnt[c] = (cnt[c] || 0) + 1; if (cnt[c] > best) { best = cnt[c]; hairC = c; } }
    const top = Math.max(0, y0 + 1);
    for (let y = top; y < cy; y++) for (let x = 0; x < w; x++) { const dx = (x + .5 - cx) / (rx - .3), dy = (y + .5 - cy) / (cy - top); const inside = dx * dx + dy * dy <= 1; if (!inside) g[y][x] = null; else if (!g[y][x] && hairC) g[y][x] = hairC; }
    y0 = top;
    const edge = []; for (let y = y0; y < cy; y++) for (let x = 0; x < w; x++) { if (!g[y][x]) continue; if ([[1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => { const yy = y + dy, xx = x + dx; return yy < 0 || xx < 0 || xx >= w || !g[yy][xx]; })) edge.push([x, y]); }
    if (outline) edge.forEach(([x, y]) => { g[y][x] = outline; });
  }
  // 떠 있는 어두운 칸(이웃이 하나 이하) 지우기
  for (let it = 0; it < 3; it++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!dark(g[y][x])) continue;
    let n = 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < h && xx >= 0 && xx < w && g[yy][xx]) n++; });
    if (n <= 1) g[y][x] = null;
  }
}
// 걷기: 한 발은 바닥에 두고 나머지를 한 칸 들어 올린다
function heroFrame(g, fr, flip) {
  const h = g.length, w = g[0].length, cv = mkCanvas(w, h + 1), ctx = cv.getContext('2d');
  const foot = 3, half = w / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = g[y][x]; if (!c) continue;
    let dy = 1;
    if (fr) { const planted = y >= h - foot && ((fr === 1 && x < half) || (fr === 2 && x >= half)); dy = planted ? 1 : 0; }
    ctx.fillStyle = c; ctx.fillRect(flip ? w - 1 - x : x, y + dy, 1, 1);
  }
  cv.hd = 1.5; return cv;
}
function buildHeroArt(look, npc) {
  if (typeof HERO_ART === 'undefined') return buildChibi(look);
  let F = heroGrid(look, 'F', npc), Sg = heroGrid(look, 'S', npc), B = heroGrid(look, 'B', npc);
  if (!npc && look._costume && typeof costumeDress === 'function') { const poses = HERO_ART[look.gender === 'f' ? 'f' : 'm'].poses; F = costumeDress(F, poses.F, look, 'F'); Sg = costumeDress(Sg, poses.S, look, 'S'); B = costumeDress(B, poses.B, look, 'B'); }
  return [F, Sg, Sg, B].map((g, dir) => [0, 1, 2].map(fr => heroFrame(g, fr, dir === 2)));
}
// 주인공은 언제나 그림 도트
function heroBuilder(look) { return typeof HERO_ART !== 'undefined' ? buildHeroArt : buildChibi; }

// =========================================================================
// NPC도 같은 그림체: 주인공 그림(남/여)을 바탕으로 NPC 외모의 색을 입힌다
//  · 수인이 아니면 귀와 꼬리를 뗀다 · 괴물/유령 같은 특수 인물(kind)은 원래 도트
// =========================================================================
const NPC_GIRL_HAIR = { long: 1, pony: 1, twin: 1, bob: 1, wavy: 1, hime: 1, braid: 1, bun: 1, dbun: 1, hipony: 1, sidetail: 1, shortbob: 1 };
function npcArtLook(look) {
  const girl = look.gender ? look.gender === 'f' : (look.type === 'dress' || !!NPC_GIRL_HAIR[look.hairStyle]);
  const sk = look.skin || '#ffe0c4';
  const hair = look.hairStyle === 'bald' ? shade(sk, -0.12) : (look.hair || '#5a3a2a');
  const cloth = look.type === 'armor' ? '#8a93a6' : (look.cloth || '#4f7fd6');
  return { gender: girl ? 'f' : 'm', hair, fur: look.fur || hair, skin: sk, cloth, accent: look.accent || '#e1b13d', eye: look.eye || '#5a3a2a', beast: look.beast || null };
}
(function patchNpcSprites() {
  if (typeof buildSprite !== 'function') return;
  const base = buildSprite;
  buildSprite = function (look) {
    if (!look || look.kind || typeof HERO_ART === 'undefined') return base(look);
    try { return buildHeroArt(npcArtLook(look), true); } catch (e) { console.warn('npc art', e); return base(look); }
  };
})();
