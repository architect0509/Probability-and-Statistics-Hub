// =========================================================================
// 좌우 단추가 대화창과 겹치면 단추를 작게 (픽셀 UI 테마와 함께)
//  · 확대/축소 · 행동 단추(오른쪽), 조이스틱(왼쪽)이 대화창 사각형과 겹치는지 보고
//    겹치지 않을 만큼만 줄인다 (최소 0.5배). 대화창이 닫히면 원래 크기로.
// =========================================================================
'use strict';
(function () {
  const root = document.documentElement;
  let k = 1;
  function rect(el) { if (!el) return null; const r = el.getBoundingClientRect(); return r.width && r.height ? r : null; }
  function overlap(a, b) { return a && b && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }
  // 지금 배율(k)로 줄어든 크기에서 원래 크기를 거꾸로 계산 → 변수를 1로 되돌렸다 다시 재는 일(화면 재계산 두 번)을 없앰
  let wasOpen = false;
  function measure() {
    const open = typeof dlgOpen !== 'undefined' && dlgOpen;
    if (!open && !wasOpen) return;             // 대사창이 닫혀 있으면 아무것도 안 함
    wasOpen = open;
    let want = 1;
    const dlg = document.getElementById('dlg');
    if (open && dlg) {
      const d = rect(dlg);
      [document.querySelector('.zoombox'), document.querySelector('.abtns'), document.getElementById('joy')].forEach(el => {
        const r = rect(el); if (!r) return;
        const right = r.left > d.left + d.width / 2;
        const w = r.width / k;                  // 원래 너비
        const full = right ? { left: r.right - w, right: r.right } : { left: r.left, right: r.left + w };
        if (!(full.left < d.right && full.right > d.left && r.top < d.bottom && r.bottom > d.top)) return;
        const gutter = right ? innerWidth - d.right : d.left;
        want = Math.min(want, Math.max(.5, Math.min(1, (gutter - 6) / w)));
      });
    }
    if (Math.abs(want - k) > .02) { k = want; root.style.setProperty('--side-k', k.toFixed(2)); document.body.classList.toggle('side-tight', k < .99); }
  }
  setInterval(measure, 500);
  addEventListener('resize', () => setTimeout(measure, 60));
})();

// =========================================================================
// 겹침 방지: 컷씬이 시작되면 열려 있던 창(이벤트 · 가방 등)은 조용히 닫는다
//  · 컷씬 · 달려오는 인물 연출 중에는 창을 새로 열지 않는다
// =========================================================================
(function () {
  const busy = () => (typeof cutOpen !== 'undefined' && cutOpen) || (typeof EVT !== 'undefined' && EVT && EVT.phase === 'run');
  setInterval(() => {
    if (typeof cutOpen !== 'undefined' && cutOpen && typeof panelOpen !== 'undefined' && panelOpen) {
      const p = document.getElementById('panel'); if (p) p.classList.remove('open'); panelOpen = false;
    }
    document.body.classList.toggle('cut-on', !!(typeof cutOpen !== 'undefined' && cutOpen));
  }, 150);
  if (typeof openPanel === 'function') { const base = openPanel; openPanel = function () { if (busy()) return; return base.apply(this, arguments); }; }
  if (typeof window.openEvents === 'function') { const base = window.openEvents; window.openEvents = function () { if (busy()) return; return base.apply(this, arguments); }; }
})();

// =========================================================================
// 🟫 이모지 · 작은 아이콘 → 도트 이미지
//  · 글 속 이모지는 13×13 캔버스에 찍은 뒤 반투명을 없애고 진한 외곽선을 둘러 도트로 바꾼다
//  · 단추 속 선 아이콘(SVG)도 같은 방식으로 작은 격자에 다시 찍는다
//  · 이 기기에 그 이모지 글꼴이 없으면(아무것도 안 찍히면) 원래 글자를 그대로 둔다
// =========================================================================
(function () {
  const OUT = [43, 26, 36];
  const EMO = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}])(?:️|⃣|[\u{1F3FB}-\u{1F3FF}]|‍(?:\p{Extended_Pictographic}|[♀♂])️?)*/gu;
  const KEEP = /^[©®™‼⁉↔↕↖↗↘↙↩↪⌨▪▫▶◀◻◼◽◾☑✔✖➡⬅⬆⬇〰〽㊗㊙]$/u; // 글자처럼 쓰는 기호는 그대로
  const FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
  const cache = new Map();
  function pixelize(src, W, H) {
    // src: 이미 그려진 캔버스 → 알파 문턱 + 색 단계 줄이기 + 외곽선
    const P = 1, cw = W + P * 2, ch = H + P * 2;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, P, P);
    const d = x.getImageData(0, 0, cw, ch), a = d.data; let any = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] > 110) { any++; a[i + 3] = 255; for (let k = 0; k < 3; k++) a[i + k] = Math.min(255, Math.round(a[i + k] / 34) * 34); }
      else a[i + 3] = 0;
    }
    if (!any) return null;
    const solid = i => a[i + 3] === 255 && !(a[i] === OUT[0] && a[i + 1] === OUT[1] && a[i + 2] === OUT[2]);
    const mark = [];
    for (let y = 0; y < ch; y++) for (let xx = 0; xx < cw; xx++) {
      const i = (y * cw + xx) * 4; if (a[i + 3]) continue;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = xx + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < cw && Y < ch && solid((Y * cw + X) * 4); });
      if (nb) mark.push(i);
    }
    mark.forEach(i => { a[i] = OUT[0]; a[i + 1] = OUT[1]; a[i + 2] = OUT[2]; a[i + 3] = 255; });
    x.putImageData(d, 0, 0);
    return c.toDataURL();
  }
  function emojiURL(e) {
    if (cache.has(e)) return cache.get(e);
    const N = 13, s = document.createElement('canvas'); s.width = s.height = N;
    const x = s.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `${N - 1}px ${FONT}`;
    x.fillText(e, N / 2, N / 2 + 1);
    let url = null; try { url = pixelize(s, N, N); } catch (err) {}
    // 글꼴이 없어 흑백 네모(두부)만 찍혔으면 포기
    cache.set(e, url); return url;
  }
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CANVAS', 'SVG', 'NOSCRIPT', 'TITLE', 'OPTION']);
  function doText(node) {
    const t = node.nodeValue; if (!t || !EMO.test(t)) { EMO.lastIndex = 0; return; } EMO.lastIndex = 0;
    const p = node.parentNode; if (!p || SKIP.has(p.nodeName.toUpperCase()) || p.closest('[contenteditable],.no-pxe')) return;
    const frag = document.createDocumentFragment(); let last = 0, changed = false;
    t.replace(EMO, (m, off) => {
      if (KEEP.test(m.replace(/️/g, ''))) return m;
      const url = emojiURL(m); if (!url) return m;
      if (off > last) frag.appendChild(document.createTextNode(t.slice(last, off)));
      const im = document.createElement('img'); im.className = 'pxe'; im.alt = m; im.src = url; im.draggable = false;
      frag.appendChild(im); last = off + m.length; changed = true; return m;
    });
    if (!changed) return;
    if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
    p.replaceChild(frag, node);
  }
  // 작은 선 아이콘(SVG) → 도트
  const svgCache = new Map();
  function doSvg(svg) {
    if (svg.dataset.px || svg.closest('.cc-hide,#stat-toggle,.chev,.dlgpic,#dlg-portrait,.no-pxe,.logo,#loading .ld-curve,.ld-card svg')) return;
    const r = svg.getBoundingClientRect();
    if (!r.width) { const n = +(svg.dataset.pxTry || 0); if (n < 3) { svg.dataset.pxTry = n + 1; setTimeout(() => doSvg(svg), 700 * (n + 1)); } return; }
    if (r.width > 30 || r.height > 30 || r.width < 9) { svg.dataset.px = '0'; return; }
    svg.dataset.px = '1';
    const col = getComputedStyle(svg).color;
    const cl = svg.cloneNode(true); cl.removeAttribute('class'); cl.removeAttribute('style');
    cl.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); cl.setAttribute('width', 24); cl.setAttribute('height', 24);
    let src = new XMLSerializer().serializeToString(cl).replace(/currentColor/g, col);
    if (!/stroke=|fill=/.test(src)) src = src.replace('<svg', `<svg fill="${col}"`);
    const G = r.width <= 18 ? 11 : 13, key = src + G;
    const place = url => { if (!url || !svg.isConnected) return; const im = document.createElement('img'); im.className = 'pxi'; im.src = url; im.alt = ''; im.style.width = r.width + 'px'; im.style.height = r.height + 'px'; svg.style.display = 'none'; svg.after(im); };
    if (svgCache.has(key)) return place(svgCache.get(key));
    const img = new Image();
    img.onload = () => { const s = document.createElement('canvas'); s.width = s.height = G; const x = s.getContext('2d'); x.drawImage(img, 0, 0, G, G); let u = null; try { u = pixelize(s, G, G); } catch (e) {} svgCache.set(key, u); place(u); };
    img.onerror = () => svgCache.set(key, null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 || SKIP.has(root.nodeName.toUpperCase()) && root.nodeName.toLowerCase() !== 'svg') return;
    if (root.nodeName.toLowerCase() === 'svg') return doSvg(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const list = []; let n; while ((n = tw.nextNode())) list.push(n);
    list.forEach(doText);
    root.querySelectorAll('svg').forEach(doSvg);
  }
  let pend = new Set(), raf = 0;
  const flush = () => { raf = 0; const s = pend; pend = new Set(); s.forEach(n => { if (n.isConnected) walk(n); }); };
  // 바로 처리(그리기 전에 끝나서 원래 아이콘이 한 프레임 보였다 바뀌는 깜빡임이 없음)
  const mo = new MutationObserver(ms => { ms.forEach(m => { if (m.type === 'characterData') pend.add(m.target); else m.addedNodes.forEach(n => pend.add(n)); }); flush(); });
  function start() { walk(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true });  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
