// =========================================================================
// 📲 게임 받기 — 게임만 따로 설치하거나 내려받기
//  1) 휴대폰 · 태블릿: 앱으로 설치 (홈 화면 아이콘 · 전체 화면 · 인터넷 없이도 실행)
//     - 안드로이드 Chrome/삼성 인터넷: 설치 창이 바로 뜬다 (Chrome은 실제 앱(WebAPK)으로 설치됨)
//     - 아이폰 · 아이패드 Safari: 공유 → 「홈 화면에 추가」 안내
//  2) PC: 게임 폴더를 .zip 한 파일로 (압축 풀고 「게임 시작.html」 더블클릭)
//  3) 세이브 옮기기: 앱 · 파일 · 사이트끼리 저장이 따로일 수 있어서 파일로 내보내고 불러오기
//  · 주소에 ?install=1 이 붙어 있으면 들어오자마자 이 창을 띄운다 (처음 화면의 「게임 받기」)
// =========================================================================
'use strict';
(function () {
  const WEB = /^https?:$/.test(location.protocol);
  const standalone = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  const UA = navigator.userAgent;
  const IOS = /iP(hone|ad|od)/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  const ANDROID = /Android/.test(UA);
  const MOBILE = IOS || ANDROID || matchMedia('(pointer: coarse)').matches;
  let deferred = null;

  // 오프라인 실행: 사이트 전체 서비스 워커(게임 파일 저장)를 게임 페이지에서도 등록
  if (WEB && 'serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js', { scope: '../', updateViaCache: 'none' }).catch(() => {});
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; refresh(); });
  addEventListener('appinstalled', () => { deferred = null; toastSafe('설치 완료! 홈 화면의 「벨레스타」 아이콘으로 실행하세요.'); refresh(); });
  function toastSafe(t) { try { toast(t); } catch (e) {} }
  function sfx(n) { try { AudioSys.sfx(n); } catch (e) {} }

  // ---------------------------------------------------------------- 창
  const css = `
  #getg { position: fixed; inset: 0; z-index: 700; display: none; align-items: center; justify-content: center; padding: max(10px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)); background: rgba(10,6,16,.66); }
  #getg.on { display: flex; }
  #getg .gg { width: min(560px, 100%); max-height: 100%; overflow-y: auto; overscroll-behavior: contain; background: #f3e3bd; color: #2b1a24; font-family: 'Galmuri11', 'Pretendard Variable', sans-serif;
    box-shadow: 0 0 0 3px #2b1a24, inset 3px 3px 0 #fff6dc, inset -3px -3px 0 #cfa96b, 0 0 0 6px #d9b56a, 0 0 0 9px #2b1a24; margin: 9px; }
  #getg .gg-h { display: flex; align-items: center; gap: 8px; padding: 8px 10px; background: #7a2a3a; color: #fff6dc; font-weight: 800; font-size: 14px; box-shadow: inset 0 -3px 0 #4a1622; }
  #getg .gg-h img { width: 24px; height: 24px; image-rendering: pixelated; }
  #getg .gg-x { margin-left: auto; width: 28px; height: 28px; border: 0; background: #2b1a24; color: #fff6dc; font: inherit; cursor: pointer; box-shadow: inset 2px 2px 0 #4d3c56, inset -2px -2px 0 #0b070e; }
  #getg .gg-b { padding: 10px 12px 12px; display: flex; flex-direction: column; gap: 10px; font-size: 12.5px; line-height: 1.55; }
  #getg .gg-c { padding: 9px 10px; background: #fff6dc; box-shadow: 0 0 0 2px #2b1a24, inset -2px -2px 0 #e4cf9e; }
  #getg .gg-c b.t { display: block; font-size: 13.5px; margin-bottom: 3px; }
  #getg .gg-c p { margin: 0 0 7px; color: #5a4030; }
  #getg .gg-c ol { margin: 4px 0 2px 18px; padding: 0; }
  #getg .gb.big { font-size: 15px; padding: 10px 18px; }
  #getg .gg-note { margin: 8px 0 0 !important; font-size: 11px; color: #3a7a3a !important; }
  #getg .gg-adv summary { cursor: pointer; list-style: none; } #getg .gg-adv summary::-webkit-details-marker { display: none; } #getg .gg-adv summary::before { content: '▸ '; } #getg .gg-adv[open] summary::before { content: '▾ '; } #getg .gg-adv p { margin-top: 6px; }
  #getg .gg-c.rec { box-shadow: 0 0 0 2px #2b1a24, 0 0 0 4px #d9b56a, inset -2px -2px 0 #e4cf9e; }
  #getg .gg-tag { display: inline-block; margin-left: 6px; padding: 0 5px; font-size: 10px; background: #d9b56a; color: #2b1a24; vertical-align: 1px; }
  #getg button.gb { min-height: 34px; padding: 0 12px; border: 0; font: 800 12.5px 'Galmuri11', sans-serif; cursor: pointer; background: #ffd84d; color: #2b1a24; box-shadow: 0 0 0 2px #2b1a24, inset 2px 2px 0 #fff3b0, inset -2px -2px 0 #c99a20; }
  #getg button.gb.alt { background: #efe3c8; box-shadow: 0 0 0 2px #2b1a24, inset 2px 2px 0 #fff, inset -2px -2px 0 #cfb88a; }
  #getg button.gb:active { transform: translateY(2px); }
  #getg button.gb[disabled] { opacity: .55; cursor: default; }
  #getg .gg-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  #getg .gg-bar { height: 10px; flex: 1 1 120px; background: #2b1a24; box-shadow: 0 0 0 2px #2b1a24; }
  #getg .gg-bar i { display: block; height: 100%; width: 0; background: repeating-linear-gradient(90deg, #ffd84d 0 6px, #f2b830 6px 12px); }
  #getg .gg-st { font-size: 11px; color: #7a5a40; }
  #getg kbd { padding: 0 4px; background: #2b1a24; color: #fff6dc; font: inherit; font-size: 11px; }
  .t-row2 { display: flex; gap: 8px; } .t-row2 > * { flex: 1 1 0; min-width: 0; }
  @media (max-height: 500px) { #getg .gg-b { font-size: 11.5px; gap: 8px; } #getg .gg-c { padding: 7px 9px; } }`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const box = document.createElement('div'); box.id = 'getg'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '게임 받기');
  document.body.appendChild(box);
  box.addEventListener('click', e => { if (e.target === box) close(); });

  const EDGE = /Edg\//.test(UA), CHROME = /Chrome\//.test(UA) && !EDGE && !/OPR\//.test(UA), CAN_PWA = EDGE || CHROME || /SamsungBrowser/.test(UA);
  function installCard() {
    if (standalone()) return `<div class="gg-c rec"><b class="t">✅ 프로그램으로 실행 중</b><p>이미 설치된 벨레스타 연대기예요. 인터넷이 없어도 열려요.</p></div>`;
    let how;
    if (deferred) how = `<p>${MOBILE ? '버튼을 누르면 설치 창이 떠요. 홈 화면에 「벨레스타」 아이콘이 생기고, 전체 화면 · 가로 모드로 실행돼요.' : '버튼을 누르면 설치 창이 떠요. 설치하면 <b>바탕화면 · 시작 메뉴에 「벨레스타 연대기」 프로그램</b>이 생기고, 브라우저 없이 자기 창으로 실행돼요. 인터넷이 없어도 돼요.'}</p><div class="gg-row"><button class="gb big" data-a="install">${MOBILE ? '📲 앱 설치하기' : '💻 프로그램 설치하기'}</button></div>`;
    else if (IOS) how = `<p>아이폰 · 아이패드는 Safari에서 이렇게 설치해요.</p><ol><li>아래쪽(아이패드는 위쪽) <b>공유 버튼</b> 누르기</li><li><b>「홈 화면에 추가」</b> 누르기</li><li>오른쪽 위 <b>「추가」</b> 누르기</li></ol>`;
    else if (ANDROID) how = `<p>설치 창이 바로 안 뜨면 브라우저 메뉴에서 설치해요.</p><ol><li>Chrome 오른쪽 위 <b>⋮</b> (삼성 인터넷은 아래 <b>≡</b>)</li><li><b>「앱 설치」</b> 또는 <b>「홈 화면에 추가」</b></li></ol>`;
    else if (EDGE) how = `<p>Edge에서는 이렇게 설치해요. 설치하면 바탕화면 · 시작 메뉴에 프로그램이 생겨요.</p><ol><li>오른쪽 위 <b>⋯</b> 메뉴</li><li><b>「앱」 → 「이 사이트를 앱으로 설치」</b></li><li><b>「설치」</b> 누르기</li></ol>`;
    else if (CHROME) how = `<p>Chrome에서는 주소창 오른쪽의 <b>설치 아이콘(⊕ 또는 모니터 모양)</b>을 누르거나, 오른쪽 위 <b>⋮ → 「전송, 저장, 공유」 → 「페이지를 앱으로 설치」</b>를 누르세요. 바탕화면 · 시작 메뉴에 프로그램이 생겨요.</p>`;
    else how = `<p>지금 브라우저는 프로그램 설치를 지원하지 않아요. <b>Chrome 또는 Edge</b>로 이 페이지를 열면 한 번에 설치할 수 있어요.</p><div class="gg-row"><button class="gb alt" data-a="copy">🔗 주소 복사</button><span class="gg-st" id="gg-cst"></span></div>`;
    return `<div class="gg-c rec"><b class="t">${MOBILE ? '📲 앱으로 설치' : '💻 프로그램으로 설치'}<span class="gg-tag">추천</span></b>${how}
      <p class="gg-note">✔ 자기 창 · 아이콘으로 실행 ✔ 인터넷 없이 실행 ✔ 새 버전이 나오면 자동으로 업데이트</p></div>`;
  }
  function render() {
    box.innerHTML = `<div class="gg">
      <div class="gg-h"><img src="icons/favicon-32.png" alt="">게임 설치 · 벨레스타 연대기<button class="gg-x" data-a="close" aria-label="닫기">✕</button></div>
      <div class="gg-b">
        ${installCard()}
        <div class="gg-c"><b class="t">🎒 세이브 옮기기</b>
          <p>사이트와 설치한 프로그램은 저장이 따로예요. 여기서 세이브를 파일로 내보내고, 다른 쪽에서 불러오세요.</p>
          <div class="gg-row"><button class="gb alt" data-a="exp">내보내기</button><button class="gb alt" data-a="imp">불러오기</button><input type="file" accept=".json,application/json" hidden id="gg-file"><span class="gg-st" id="gg-sst"></span></div></div>
        <details class="gg-c gg-adv"><summary><b>고급 · 파일 묶음(.zip)으로 받기</b></summary>
          <p>설치가 안 되는 컴퓨터용. 압축을 풀고 <b>「게임 시작.html」</b>을 열면 실행돼요. (USB로 옮길 때)</p>
          <div class="gg-row"><button class="gb alt" data-a="zip">💾 zip 받기</button><div class="gg-bar" hidden><i></i></div><span class="gg-st" id="gg-zst"></span></div></details>
      </div></div>`;
  }
  function refresh() { if (box.classList.contains('on')) render(); }
  function open() { render(); box.classList.add('on'); sfx('open'); }
  function close() { box.classList.remove('on'); sfx('close'); }
  window.openGetGame = open;

  box.addEventListener('click', async e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a;
    if (a === 'close') return close();
    if (a === 'install' && deferred) { sfx('select'); deferred.prompt(); try { await deferred.userChoice; } catch (err) {} deferred = null; refresh(); return; }
    if (a === 'zip') return buildZip(b);
    if (a === 'copy') { try { await navigator.clipboard.writeText(location.href.replace(/[?#].*$/, '')); box.querySelector('#gg-cst').textContent = '복사했어요! Chrome · Edge 주소창에 붙여 넣으세요.'; sfx('ok'); } catch (err) { box.querySelector('#gg-cst').textContent = location.href; } return; }
    if (a === 'exp') return exportSave();
    if (a === 'imp') return box.querySelector('#gg-file').click();
  });
  box.addEventListener('change', e => { if (e.target.id === 'gg-file' && e.target.files[0]) importSave(e.target.files[0]); });

  // ---------------------------------------------------------------- 세이브
  function exportSave() {
    const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^belesta/.test(k)) data[k] = localStorage.getItem(k); }
    const blob = new Blob([JSON.stringify({ belesta: 1, at: new Date().toISOString(), data }, null, 1)], { type: 'application/json' });
    const d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    dl(blob, `벨레스타_세이브_${stamp}.json`);
    box.querySelector('#gg-sst').textContent = `${Object.keys(data).length}개 항목을 내보냈어요.`; sfx('ok');
  }
  function importSave(file) {
    const r = new FileReader();
    r.onload = () => {
      const out = box.querySelector('#gg-sst');
      try {
        const j = JSON.parse(r.result); if (!j || !j.belesta || !j.data) throw 0;
        if (!confirmSafe('지금 이 기기의 세이브를 불러온 파일로 바꿀까요?')) return;
        Object.entries(j.data).forEach(([k, v]) => { if (/^belesta/.test(k)) localStorage.setItem(k, v); });
        out.textContent = '불러왔어요. 슬롯 목록을 새로 고쳤어요.'; sfx('ok');
        try { renderSlots(); } catch (err) {}
      } catch (err) { out.textContent = '벨레스타 세이브 파일이 아니에요.'; sfx('fail'); }
    };
    r.readAsText(file);
  }
  // confirm()은 브라우저 대화상자라 게임이 멈출 수 있어, 두 번 눌러 확정하는 방식으로
  let armed = 0;
  function confirmSafe(msg) { const now = Date.now(); if (now - armed < 4000) { armed = 0; return true; } armed = now; box.querySelector('#gg-sst').textContent = msg + ' (한 번 더 불러오면 바뀌어요)'; return false; }
  function dl(blob, name) { const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 2000); }

  // ---------------------------------------------------------------- 파일 목록
  //  index.html의 스크립트 · 스타일 + CSS 속 url() + 지금까지 실제로 불러온 그림 · 소리 + 기본 목록
  const EXTRA = ['manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png',
    'assets/banner.jpg', 'assets/og-image.jpg', 'assets/portraits_cut.webp', 'assets/fonts/Galmuri-OFL.md',
    'assets/portraits/haru.webp', 'assets/portraits/rei.webp', 'assets/portraits/momo.webp', 'assets/sprites/kt_haru.png', 'assets/sprites/kt_rei.png', 'assets/sprites/kt_momo.png'];
  async function fileList() {
    const game = new URL('./', location.href), root = new URL('../', location.href);
    const set = new Set();
    const add = (u, base) => { try { const x = new URL(u, base || game); if (x.origin !== location.origin) return; x.search = ''; x.hash = ''; if (!x.pathname.startsWith(root.pathname)) return; if (/\/$/.test(x.pathname)) return; set.add(x.href); } catch (e) {} };
    add('index.html');
    const html = await (await fetch('index.html', { cache: 'no-cache' })).text();
    for (const m of html.matchAll(/\s(?:src|href)="([^"#:]+)"/g)) { if (/\.html$/.test(m[1]) && m[1] !== 'index.html') continue; add(m[1]); }
    EXTRA.forEach(u => add(u));
    try { Object.entries(PORT_OVR || {}).forEach(([id, v]) => { if (v) add(`assets/portraits/${id}.webp`); }); } catch (e) {}
    performance.getEntriesByType('resource').forEach(r => { if (/\/game\/assets\//.test(r.name) && (r.responseStatus === undefined ? r.transferSize > 0 || r.decodedBodySize > 0 : r.responseStatus === 200)) add(r.name); });
    for (const u of [...set].filter(u => /\.css$/.test(u))) {
      try { const t = await (await fetch(u)).text(); for (const m of t.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) { if (!/^(data:|#)/.test(m[1])) add(m[1], u); } } catch (e) {}
    }
    return [...set].map(href => ({ href, path: decodeURIComponent(new URL(href).pathname.slice(root.pathname.length)) }));
  }

  // ---------------------------------------------------------------- zip (압축 없이 묶기 · 한글 파일 이름)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function makeZip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const f of files) {
      const name = enc.encode(f.path), data = f.data, crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, time, true); h.setUint16(12, date, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(h, name, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, time, true); c.setUint16(14, date, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
      c.setUint16(28, name.length, true); c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true); c.setUint32(42, off, true);
      central.push(c, name);
      off += 30 + name.length + data.length;
    }
    const csize = central.reduce((s, p) => s + p.byteLength, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, e], { type: 'application/zip' });
  }
  const ROOT = '벨레스타 연대기/';
  const REDIRECT = `<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta http-equiv="refresh" content="0; url=game/index.html"><title>벨레스타 연대기</title></head><body style="background:#0e0e10;color:#eee;font-family:sans-serif"><a href="game/index.html" style="color:#ffd84d">게임 열기</a></body></html>`;
  const README = `벨레스타 연대기 — 내려받은 게임

1. 압축을 풉니다. (압축 파일 안에서 바로 열면 안 돼요)
2. 「게임 시작.html」을 더블클릭하면 브라우저에서 게임이 열립니다.
   Chrome · Edge · Safari · Firefox 모두 됩니다. 인터넷이 없어도 실행돼요.

· 세이브는 이 폴더를 연 브라우저에 저장돼요. 사이트에서 하던 세이브를 이어 하려면
  사이트의 「게임 받기 → 세이브 내보내기」로 파일을 만든 다음, 여기서 「불러오기」 하세요.
· 일부 손글씨 글꼴은 인터넷이 있을 때만 보이고, 없으면 기본 도트 글꼴로 나와요.
· 도트 글꼴 Galmuri: SIL Open Font License (game/assets/fonts/Galmuri-OFL.md)
`;
  let zipping = false;
  async function buildZip(btn) {
    if (zipping) return; zipping = true; btn.disabled = true; sfx('select');
    const bar = box.querySelector('.gg-bar'), fill = bar.firstElementChild, stt = box.querySelector('#gg-zst');
    bar.hidden = false; stt.textContent = '파일 목록 만드는 중…';
    try {
      const list = await fileList(), files = []; let done = 0, bytes = 0, miss = 0;
      const q = list.slice(), workers = Array.from({ length: 4 }, async () => {
        while (q.length) {
          const f = q.shift();
          try { const r = await fetch(f.href); if (!r.ok) throw 0; const u8 = new Uint8Array(await r.arrayBuffer()); files.push({ path: ROOT + f.path, data: u8 }); bytes += u8.length; } catch (e) { if (!/assets\/(portraits|sprites|bgm)\/|^game\/css\//.test(f.path)) { miss++; } }
          done++; fill.style.width = (done / list.length * 100).toFixed(1) + '%'; stt.textContent = `${done}/${list.length} · ${(bytes / 1048576).toFixed(1)}MB`;
        }
      });
      await Promise.all(workers);
      const enc = new TextEncoder();
      files.sort((a, b) => a.path.localeCompare(b.path));
      files.unshift({ path: ROOT + '게임 시작.html', data: enc.encode(REDIRECT) }, { path: ROOT + 'index.html', data: enc.encode(REDIRECT) }, { path: ROOT + '읽어주세요.txt', data: enc.encode(README.replace(/\n/g, '\r\n')) });
      dl(makeZip(files), '벨레스타연대기.zip');
      stt.textContent = `완료 · 파일 ${files.length}개 · ${(bytes / 1048576).toFixed(1)}MB${miss ? ` (못 받은 파일 ${miss}개)` : ''}`; sfx('ok');
    } catch (e) { stt.textContent = '받기에 실패했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'; sfx('fail'); }
    zipping = false; btn.disabled = false;
  }

  // ---------------------------------------------------------------- 연결
  function wire() {
    const b = document.getElementById('get-game');
    if (b) { if (!WEB) b.style.display = 'none'; else b.onclick = open; }
    if (WEB && /[?&]install=1/.test(location.search)) { const iv = setInterval(() => { const t = document.getElementById('title'); if ((t && t.classList.contains('open')) || (typeof started !== 'undefined' && started)) { clearInterval(iv); setTimeout(open, 300); } }, 300); }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', wire); else wire();
})();
