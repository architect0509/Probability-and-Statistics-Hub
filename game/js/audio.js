/* =========================================================================
 * 벨레스타 연대기 — 사운드 (WebAudio로 직접 합성하는 칩튠 배경음 + 효과음)
 * ========================================================================= */
'use strict';

const AudioSys = (() => {
  let ctx = null, master, musicBus, sfxBus, delay, delayFb, cur = null, timer = null, step = 0, nextT = 0;
  const vol = { music: 0.5, sfx: 0.7, on: true };
  try { Object.assign(vol, JSON.parse(localStorage.getItem('belesta_audio') || '{}')); } catch (e) {}

  const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const freq = n => { const m = /^([A-G]#?)(\d)$/.exec(n); if (!m) return 0; return 440 * Math.pow(2, (NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
  const seq = s => s.replace(/\|/g, ' ').trim().split(/\s+/);

  // 곡: 8분음표 한 칸 = 1 step. '.' 쉼표, '-' 앞 음 유지
  const SONGS = {
    title: { bpm: 92, wave: 'triangle', lead: seq('A4 C5 E5 A5 G5 E5 C5 E5 | F4 A4 C5 F5 E5 C5 A4 C5 | G4 B4 D5 G5 F5 D5 B4 D5 | E4 G#4 B4 E5 D5 B4 G#4 B4'), bass: seq('A2 - - - . . . . | F2 - - - . . . . | G2 - - - . . . . | E2 - - - . . . .'), perc: '' },
    town: { bpm: 118, wave: 'square', lead: seq('D5 . A4 . D5 E5 F5 . E5 D5 C5 . A4 . . . | C5 . G4 . C5 D5 E5 . D5 C5 A4 . G4 . . . | D5 . F5 . A5 . G5 F5 E5 . C5 . D5 E5 F5 . | E5 D5 C5 A4 G4 . A4 . D5 . . . . . . .'),
      bass: seq('D3 . A2 . D3 . A2 . | C3 . G2 . C3 . G2 . | D3 . A2 . F3 . C3 . | C3 . G2 . D3 . . .'), perc: 'k.h.s.h.k.h.s.hh' },
    calm: { bpm: 84, wave: 'triangle', lead: seq('E5 . . G5 . . A5 . | G5 . . E5 . . D5 . | C5 . . D5 . . E5 . | D5 . . . . . . . | E5 . . G5 . . B5 . | A5 . . G5 . . E5 . | D5 . . C5 . . D5 . | C5 . . . . . . .'),
      bass: seq('C3 - - - G2 - - - | A2 - - - E2 - - - | F2 - - - G2 - - - | C3 - - - G2 - - -'), perc: '' },
    inn: { bpm: 132, wave: 'square', lead: seq('G4 . B4 D5 . B4 | C5 . E5 G5 . E5 | D5 . C5 B4 . A4 | G4 . . . . . | E5 . D5 C5 . B4 | A4 . C5 E5 . C5 | D5 . B4 G4 . A4 | G4 . . . . .'),
      bass: seq('G2 . D3 . D3 . | C3 . G3 . G3 . | D3 . A3 . A3 . | G2 . D3 . D3 .'), perc: 'k.hs.h' },
    forest: { bpm: 100, wave: 'triangle', lead: seq('A5 . E5 . C5 . E5 . | G5 . D5 . B4 . D5 . | F5 . C5 . A4 . C5 . | E5 . . . . . . . | A5 . B5 . C6 . B5 . | A5 . G5 . E5 . D5 . | C5 . D5 . E5 . G5 . | A5 . . . . . . .'),
      bass: seq('A2 - - - E3 - - - | G2 - - - D3 - - - | F2 - - - C3 - - - | E2 - - - B2 - - -'), perc: '..h...h.' },
    cave: { bpm: 70, wave: 'sine', lead: seq('A4 . . . . . E5 . | . . . . D5 . . . | C5 . . . . . B4 . | . . . . . . . . | A4 . . . . . F5 . | . . . . E5 . . . | D5 . . . C5 . . . | B4 . . . . . . .'),
      bass: seq('A1 - - - - - - - | F1 - - - - - - - | D2 - - - - - - - | E1 - - - - - - -'), perc: '', echo: true },
    dungeon: { bpm: 108, wave: 'square', lead: seq('E5 . G5 . F#5 . E5 . | D#5 . . . B4 . . . | E5 . G5 . A5 . B5 . | C6 . B5 . A5 . G5 . | F#5 . E5 . D#5 . E5 . | F#5 . . . B4 . . .'),
      bass: seq('E2 E2 . E2 E2 . E2 . | B1 B1 . B1 B1 . B1 . | C2 C2 . C2 C2 . C2 . | A1 A1 . A1 B1 . B1 .'), perc: 'k..hk.s.', echo: true },
    boss: { bpm: 150, wave: 'sawtooth', lead: seq('E5 E5 G5 E5 A5 E5 B5 A5 | G5 E5 D5 E5 . . B4 . | C5 C5 E5 C5 F5 C5 G5 F5 | E5 C5 B4 C5 . . A4 . | E5 . F5 . G5 . A5 . | B5 . C6 . D6 . E6 . | D6 C6 B5 A5 G5 F5 E5 D5 | E5 . . . . . . .'),
      bass: seq('E2 E3 E2 E3 E2 E3 E2 E3 | C2 C3 C2 C3 C2 C3 C2 C3 | A1 A2 A1 A2 A1 A2 A1 A2 | B1 B2 B1 B2 B1 B2 B1 B2'), perc: 'kshskshs' },
    ending: { bpm: 80, wave: 'triangle', lead: seq('C5 . E5 . G5 . C6 . | B5 . G5 . E5 . D5 . | A4 . C5 . E5 . A5 . | G5 . . . . . . . | F5 . A5 . C6 . F6 . | E6 . C6 . G5 . E5 . | D5 . F5 . A5 . B5 . | C6 . . . . . . .'),
      bass: seq('C3 - - - G2 - - - | A2 - - - E2 - - - | F2 - - - C3 - - - | G2 - - - C3 - - -'), perc: '' },

    // ---- 컷씬 전용 ----
    cinema: { bpm: 72, wave: 'triangle', lead: seq('E5 - - - G5 - - - | A5 - - - B5 - A5 - | G5 - - - E5 - - - | D5 - - - - - - - | C5 - - - E5 - - - | G5 - - - A5 - G5 - | F#5 - - - D5 - - - | E5 - - - - - - - | B4 - - - E5 - - - | G5 - - - F#5 - E5 - | D5 - - - C5 - B4 - | A4 - - - - - - - | C5 - - - E5 - - - | A5 - - - G5 - F#5 - | G5 - - - F#5 - D#5 - | E5 - - - - - - -'),
      bass: seq('E2 - - - B2 - - - | C2 - - - G2 - - - | A1 - - - E2 - - - | B1 - - - F#2 - - - | E2 - - - B2 - - - | C2 - - - G2 - - - | D2 - - - A2 - - - | E2 - - - B2 - - - | G2 - - - D3 - - - | E2 - - - B2 - - - | F2 - - - C3 - - - | A1 - - - E2 - - - | C2 - - - G2 - - - | F2 - - - C3 - - - | B1 - - - F#2 - - - | E2 - - - - - - -'), perc: '', echo: true },
    epic: { bpm: 92, wave: 'square', lead: seq('C5 . . C5 G5 - - - | F5 . E5 . D5 . C5 . | A5 - - - G5 . E5 . | G5 - - - - - - - | C5 . . C5 A5 - - - | G5 . F5 . E5 . D5 . | E5 - F5 - G5 - B5 - | C6 - - - - - - -'),
      bass: seq('C3 . C3 . C3 . C3 . | F2 . F2 . F2 . F2 . | A2 . A2 . E2 . E2 . | G2 . G2 . G2 . G2 . | C3 . C3 . A2 . A2 . | F2 . F2 . G2 . G2 . | C3 . C3 . G2 . G2 . | C3 - - - - - - -'), perc: 'k...s...k.k.s...', echo: true },
    // ---- 괴담: 버려진 저택 (태엽이 풀려 가는 오르골) ----
    haunt: { bpm: 58, wave: 'sine', lead: seq('E6 . . B5 . . C6 . | . . B5 . . . . . | A5 . . E5 . . F5 . | . . E5 . . . . . | E6 . . B5 . . C6 . | . . D#6 . . . . . | E6 . . . . . . . | . . . . . . . . | G5 . . F#5 . . F5 . | . . E5 . . . . . | A5 . . G#5 . . G5 . | . . F#5 . . . D#5 . | E5 . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . .'),
      bass: seq('A1 - - - - - - - | F1 - - - - - - - | D2 - - - - - - - | E1 - - - - - - - | A1 - - - - - - - | F1 - - - - - - - | B1 - - - - - - - | E1 - - - - - - -'), perc: '', echo: true },
    // ---- 편향단 테마: 빠르고 까부는 악당 행진곡 ----
    bias: { bpm: 172, wave: 'sawtooth', lead: seq('E5 . E5 G5 . E5 D5 . | C5 . C5 D5 E5 . B4 . | E5 . E5 G5 . A5 B5 . | A5 G5 E5 D5 E5 . . . | A5 . A5 C6 . A5 G5 . | F5 . F5 G5 A5 . E5 . | D#5 E5 F#5 G5 A5 B5 C6 D#6 | E6 . B5 . E5 . . .'),
      bass: seq('E2 E3 . E2 G2 . A2 A#2 | C2 C3 . C2 D2 . B1 . | E2 E3 . E2 G2 . A2 B2 | A1 A2 . A1 B1 . B1 . | A1 A2 . A1 C2 . A1 . | F1 F2 . F1 F2 . E2 . | B1 B2 . B1 B2 . B1 B2 | E2 . E2 . E2 . . .'), perc: 'k.hsk.hskkhs.khs' },
    // ---- 장소별 곡 ----
    town_night: { bpm: 76, wave: 'triangle', lead: seq('A4 . . C5 . . E5 . | D5 . . C5 . . A4 . | G4 . . A4 . . C5 . | B4 . . . . . . . | A4 . . C5 . . E5 . | G5 . . E5 . . D5 . | C5 . . B4 . . G4 . | A4 . . . . . . .'),
      bass: seq('A2 - - - E2 - - - | F2 - - - C3 - - - | G2 - - - E2 - - - | A2 - - - E2 - - -'), perc: '.......h........', echo: true },
    forest_night: { bpm: 68, wave: 'sine', lead: seq('E5 . . . B4 . . . | D5 . . . A4 . . . | C5 . . . G4 . . . | B4 . . . . . . . | E5 . G5 . F#5 . E5 . | D5 . . . B4 . . . | C5 . B4 . A4 . G4 . | F#4 . . . . . . .'),
      bass: seq('E2 - - - - - - - | D2 - - - - - - - | C2 - - - - - - - | B1 - - - - - - -'), perc: '', echo: true },
    tower: { bpm: 90, wave: 'triangle', lead: seq('D5 . F5 . A5 . G5 . | F5 . E5 . D5 . C5 . | B4 . D5 . F5 . E5 . | D5 . . . . . . . | D5 . F5 . A5 . C6 . | B5 . A5 . G5 . F5 . | E5 . G5 . F5 . E5 . | D5 . . . . . . .'),
      bass: seq('D3 - A2 - D3 - A2 - | G2 - D3 - G2 - D3 - | B2 - F3 - B2 - F3 - | A2 - E3 - A2 - - -'), perc: '', echo: true },
    observatory: { bpm: 104, wave: 'sine', lead: seq('C6 G5 E5 G5 C6 G5 E5 G5 | B5 G5 D5 G5 B5 G5 D5 G5 | A5 E5 C5 E5 A5 E5 C5 E5 | G5 D5 B4 D5 G5 . . . | F5 C5 A4 C5 F5 C5 A4 C5 | E5 C5 G4 C5 E5 C5 G4 C5 | D5 A4 F4 A4 D5 A4 F4 A4 | G4 B4 D5 G5 . . . .'),
      bass: seq('C3 - - - G2 - - - | A2 - - - E2 - - - | F2 - - - C3 - - - | D3 - - - G2 - - -'), perc: '', echo: true },
    court: { bpm: 96, wave: 'square', lead: seq('A4 . . A4 C5 . E5 . | D5 . . C5 B4 . . . | G#4 . . B4 E5 . D5 . | C5 . B4 . A4 . . . | A4 . . C5 E5 . A5 . | G5 . F5 . E5 . . . | D5 . C5 . B4 . G#4 . | A4 . . . . . . .'),
      bass: seq('A2 . A2 . A2 . A2 . | F2 . F2 . F2 . F2 . | E2 . E2 . E2 . E2 . | A2 . A2 . E2 . E2 .'), perc: 'k...s...k.k.s...' },
    prison: { bpm: 62, wave: 'sine', lead: seq('E4 . . . . . F4 . | . . . . E4 . . . | . . . . . . . . | B3 . . . . . . . | E4 . . . . . G4 . | . . . . F4 . . . | E4 . . . D#4 . . . | E4 . . . . . . .'),
      bass: seq('E1 - - - - - - - | E1 - - - - - - - | C2 - - - - - - - | B1 - - - - - - -'), perc: '......h.........', echo: true },
    shop: { bpm: 126, wave: 'square', lead: seq('C5 E5 G5 . E5 . C5 . | D5 F5 A5 . F5 . D5 . | E5 G5 C6 . B5 . A5 . | G5 . . . E5 . . . | F5 . A5 . G5 . E5 . | D5 . F5 . E5 . C5 . | D5 . G4 . B4 . D5 . | C5 . . . . . . .'),
      bass: seq('C3 . G2 . C3 . G2 . | D3 . A2 . D3 . A2 . | C3 . G2 . A2 . E2 . | F2 . G2 . C3 . . .'), perc: 'k.h.s.h.' },
    innroom: { bpm: 72, wave: 'triangle', lead: seq('G5 . E5 . C5 . E5 . | F5 . D5 . B4 . D5 . | E5 . C5 . A4 . C5 . | D5 . . . . . . . | G5 . E5 . C5 . E5 . | A5 . F5 . D5 . F5 . | E5 . D5 . C5 . B4 . | C5 . . . . . . .'),
      bass: seq('C3 - - - G2 - - - | G2 - - - D3 - - - | A2 - - - E2 - - - | F2 - - - C3 - - -'), perc: '' },
    smithy: { bpm: 112, wave: 'square', lead: seq('E4 . G4 . A4 . . A4 | B4 . A4 . G4 . E4 . | D4 . E4 . G4 . . G4 | A4 . G4 . E4 . . . | E4 . G4 . A4 . C5 . | B4 . A4 . G4 . A4 . | B4 . . . D5 . . . | E5 . . . . . . .'),
      bass: seq('E2 . E2 E2 . E2 . E2 | D2 . D2 D2 . D2 . D2 | C2 . C2 C2 . C2 . C2 | B1 . B1 B1 . B1 . B1'), perc: 'k.s.k.sk' },
    alchemy: { bpm: 138, wave: 'square', lead: seq('C5 . C#5 D5 . F5 . E5 | . D#5 . D5 C5 . . . | G4 . G#4 A4 . C5 . B4 | . A#4 . A4 G4 . . . | C5 . E5 . G5 . A#5 . | A5 . F5 . D5 . F#5 . | G5 F5 E5 D5 C5 B4 A4 G4 | C5 . G4 . C5 . . .'),
      bass: seq('C3 . C3 . A#2 . A#2 . | A2 . A2 . G#2 . G#2 . | G2 . G2 . F2 . F2 . | G2 . G2 . C3 . . .'), perc: 'k.hhs.h.' },
    lab: { bpm: 96, wave: 'sine', lead: seq('C5 . . E5 . G5 . . | F#5 . . . . . . . | A4 . . C5 . E5 . . | D#5 . . . . . . . | C5 . E5 . G5 . B5 . | A#5 . . . G5 . . . | F#5 . E5 . D#5 . . . | C5 . . . . . . .'),
      bass: seq('C2 - - - F#2 - - - | A1 - - - D#2 - - - | C2 - - - A#1 - - - | F#1 - - - C2 - - -'), perc: '..h...h.h.......', echo: true },
    temple: { bpm: 66, wave: 'triangle', lead: seq('C5 - - - E5 - - - | G5 - - - F5 - E5 - | D5 - - - F5 - - - | E5 - - - - - - - | A5 - - - G5 - - - | F5 - - - E5 - D5 - | C5 - - - D5 - B4 - | C5 - - - - - - -'),
      bass: seq('C3 - - - - - - - | G2 - - - - - - - | F2 - - - - - - - | C3 - - - G2 - - -'), perc: '', echo: true },
    library: { bpm: 88, wave: 'sine', lead: seq('E6 . C6 . G5 . C6 . | D6 . B5 . G5 . B5 . | C6 . A5 . E5 . A5 . | B5 . . . G5 . . . | E6 . C6 . G5 . E6 . | F6 . D6 . A5 . F6 . | E6 . D6 . C6 . B5 . | C6 . . . . . . .'),
      bass: seq('C3 - - - E3 - - - | G2 - - - D3 - - - | A2 - - - E3 - - - | G2 - - - C3 - - -'), perc: '' },
    archive: { bpm: 74, wave: 'sine', lead: seq('A4 . . . C5 . . . | B4 . . . G4 . . . | F4 . . . A4 . . . | E4 . . . . . . . | A4 . . . E5 . . . | D5 . . . C5 . . . | B4 . . . G#4 . . . | A4 . . . . . . .'),
      bass: seq('A1 - - - - - - - | G1 - - - - - - - | F1 - - - - - - - | E1 - - - - - - -'), perc: '', echo: true },
    house: { bpm: 100, wave: 'triangle', lead: seq('E5 . . B4 . C5 | D5 . . C5 . B4 | A4 . . A4 . C5 | E5 . . . . . | D5 . . C5 . B4 | A4 . . G#4 . A4 | B4 . . E4 . G#4 | B4 . . . . .'),
      bass: seq('A2 . . E3 . E3 | A2 . . E3 . E3 | F2 . . C3 . C3 | E2 . . B2 . B2'), perc: 'k....h' },
  };
  const ALIAS = {};
  // 밤 버전이 따로 없으면: 느리고 부드럽게, 타악기 빼고, 메아리 넣어서 자동 편곡
  function nightOf(name) { const k = name + '_night'; if (SONGS[k]) return k; const b = SONGS[name]; if (!b) return name; SONGS[k] = Object.assign({}, b, { bpm: Math.round(b.bpm * .8), wave: b.wave === 'sine' ? 'sine' : 'triangle', perc: b.perc ? b.perc.replace(/[ks]/g, '.') : '', echo: true }); return k; }

  // ---------------- 오디오 그래프 (홀 잔향 + 컴프레서) ----------------
  let dry = null, verbIn = null;
  const MUSIC_GAIN = 0.8; // 피아노/현악은 칩튠보다 조용해서 음악 버스를 키움
  function impulse(c, sec, decay) {
    const len = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) { const x = i / len; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - x, decay) * (i < c.sampleRate * .012 ? i / (c.sampleRate * .012) : 1); } }
    return b;
  }
  function makeGraph(c) {
    ctx = c;
    master = c.createGain(); master.gain.value = vol.on ? 1 : 0; master.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3.5; comp.attack.value = 0.006; comp.release.value = 0.25;
    musicBus = c.createGain(); musicBus.gain.value = vol.music * MUSIC_GAIN; musicBus.connect(comp); comp.connect(master);
    sfxBus = c.createGain(); sfxBus.gain.value = vol.sfx * 0.6; sfxBus.connect(master);
    dry = c.createGain(); dry.gain.value = 1; dry.connect(musicBus);
    const verb = c.createConvolver(); verb.buffer = impulse(c, 3.4, 2.8);
    verbIn = c.createGain(); verbIn.gain.value = 1;
    const vHp = c.createBiquadFilter(); vHp.type = 'highpass'; vHp.frequency.value = 220; verbIn.connect(vHp); vHp.connect(verb); // 저음은 잔향에서 빼서 먹먹하지 않게
    const vOut = c.createGain(); vOut.gain.value = 0.6; verb.connect(vOut); vOut.connect(musicBus);
    delay = c.createDelay(1); delay.delayTime.value = 0.36; delayFb = c.createGain(); delayFb.gain.value = 0.3;
    delay.connect(delayFb); delayFb.connect(delay); const dOut = c.createGain(); dOut.gain.value = 0.35; delay.connect(dOut); dOut.connect(verbIn);
  }
  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    makeGraph(new AC());
  }
  function resume() { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); }

  // ---------------- 악기 ----------------
  // 피아노: 배음 6개 + 해머 소리 + 음높이에 따라 다른 울림 길이
  const PH = [1, 2, 3, 4, 5, 6], PA = [1, .45, .24, .14, .08, .045];
  function piano(f, t, dur, vel, wet, echo) {
    if (!ctx || !f) return;
    const out = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 0.4;
    lp.frequency.setValueAtTime(Math.min(11000, f * 9 + 1800), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(500, f * 2.6), t + 1.4);
    const ring = Math.max(0.7, 3.6 - Math.log2(f / 110) * 0.62);      // 낮은 음일수록 길게
    const end = Math.min(ring, Math.max(dur + 0.45, 0.6));             // 건반을 떼면 0.45초 안에 사라짐
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vel, t + 0.004);
    out.gain.exponentialRampToValueAtTime(vel * 0.42, t + 0.28);
    out.gain.setTargetAtTime(vel * 0.0001, t + Math.max(0.3, end - 0.4), 0.12);
    PH.forEach((h, i) => {
      const fh = f * h * (1 + 0.00035 * h * h); if (fh > 15000) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = fh; o.detune.value = i % 2 ? 2.5 : -2.5;
      g.gain.setValueAtTime(PA[i], t); g.gain.exponentialRampToValueAtTime(PA[i] * 0.04 + 1e-4, t + Math.max(0.18, ring / (1 + i * 0.9)));
      o.connect(g); g.connect(lp); o.start(t); o.stop(t + end + 0.1);
    });
    // 해머 타격음
    if (noiseBuf) { const s = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain(); s.buffer = noiseBuf; nf.type = 'bandpass'; nf.frequency.value = Math.min(6000, f * 4); nf.Q.value = 0.8; ng.gain.setValueAtTime(vel * 0.25, t); ng.gain.exponentialRampToValueAtTime(1e-4, t + 0.03); s.connect(nf); nf.connect(ng); ng.connect(lp); s.start(t); s.stop(t + 0.05); }
    lp.connect(out); out.connect(dry);
    const sd = ctx.createGain(); sd.gain.value = wet; out.connect(sd); sd.connect(verbIn);
    if (echo) { const e = ctx.createGain(); e.gain.value = 0.5; out.connect(e); e.connect(delay); }
  }
  // 현악 패드: 근음 · 5도 · 옥타브, 톱니파 두 겹을 살짝 어긋나게 + 천천히 차오름
  function strings(root, t, dur, vel, bright) {
    if (!ctx || !root) return;
    const lp = ctx.createBiquadFilter(), out = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.value = bright || 1100; lp.Q.value = 0.6;
    const att = Math.min(0.9, dur * 0.35), rel = 0.9;
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(vel, t + att); out.gain.setValueAtTime(vel, t + Math.max(att, dur - 0.1)); out.gain.linearRampToValueAtTime(0, t + dur + rel);
    [root, root * 1.5, root * 2].forEach(f => [-7, 7].forEach(dt => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt;
      o.connect(lp); o.start(t); o.stop(t + dur + rel + 0.05);
    }));
    lp.connect(out); const d = ctx.createGain(); d.gain.value = 0.55; out.connect(d); d.connect(dry);
    const w = ctx.createGain(); w.gain.value = 0.9; out.connect(w); w.connect(verbIn);
  }
  // 낮은 금관 (보스곡 등 힘찬 곡)
  function brass(f, t, dur, vel) {
    if (!ctx || !f) return;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f; o2.detune.value = 9;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(1500, t + 0.08); lp.frequency.linearRampToValueAtTime(900, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.05); g.gain.setValueAtTime(vel, t + dur * 0.8); g.gain.linearRampToValueAtTime(0, t + dur + 0.15);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(dry); const w = ctx.createGain(); w.gain.value = 0.5; g.connect(w); w.connect(verbIn);
    o.start(t); o2.start(t); o.stop(t + dur + 0.2); o2.stop(t + dur + 0.2);
  }
  // 반짝이는 벨 (빠른 곡의 멜로디 위에 살짝)
  function bell(f, t, vel) {
    if (!ctx || !f) return;
    [[2, 1], [5.4, .35]].forEach(([m, a]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(vel * a, t); g.gain.exponentialRampToValueAtTime(1e-4, t + 1.1); o.connect(g); g.connect(verbIn); const d = ctx.createGain(); d.gain.value = .4; g.connect(d); d.connect(dry); o.start(t); o.stop(t + 1.2); });
  }
  // 팀파니
  function timpani(t, vel) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(98, t); o.frequency.exponentialRampToValueAtTime(58, t + 0.35);
    g.gain.setValueAtTime(vel, t); g.gain.exponentialRampToValueAtTime(1e-4, t + 0.9);
    o.connect(g); g.connect(dry); const w = ctx.createGain(); w.gain.value = 0.6; g.connect(w); w.connect(verbIn); o.start(t); o.stop(t + 1);
    if (noiseBuf) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ng = ctx.createGain(); s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = 500; ng.gain.setValueAtTime(vel * 0.5, t); ng.gain.exponentialRampToValueAtTime(1e-4, t + 0.25); s.connect(f); f.connect(ng); ng.connect(dry); s.start(t); s.stop(t + 0.3); }
  }
  function brushNoise(t, dur, gain, freq, q, wet) {
    if (!ctx || !noiseBuf) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    s.connect(f); f.connect(g); g.connect(dry); const w = ctx.createGain(); w.gain.value = wet; g.connect(w); w.connect(verbIn); s.start(t); s.stop(t + dur + 0.02);
  }
  function ensureNoise() { if (!noiseBuf && ctx) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } }

  function tone(f, t, dur, wave, gain, bus, echo) {
    if (!ctx || !f) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(bus); if (echo) g.connect(delay);
    o.start(t); o.stop(t + dur + 0.02);
  }
  let noiseBuf = null;
  function noise(t, dur, gain, hp, bus) {
    if (!ctx) return;
    ensureNoise();
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = hp; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + dur + 0.02);
  }
  function kick(t) { if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.16); }

  // 곡 성격: 빠르고 힘찬 곡(사각파·톱니파) / 잔잔한 곡(삼각파·사인파)
  function styleOf(song) {
    const energetic = song.wave === 'square' || song.wave === 'sawtooth';
    return { energetic, epic: song.wave === 'sawtooth', wet: song.echo ? 0.55 : energetic ? 0.3 : 0.45, padVel: energetic ? 0.016 : 0.022 };
  }
  function schedule(horizon) {
    if (!ctx || !cur || !SONGS[cur]) return;
    ensureNoise();
    const song = SONGS[cur], spb = 60 / song.bpm / 2, st = styleOf(song);
    const until = horizon !== undefined ? horizon : ctx.currentTime + 0.3;
    while (nextT < until) {
      const L = song.lead, B = song.bass, Pp = song.perc;
      const li = step % L.length, bi = step % B.length;
      const bar = step % 8 === 0, hum = 0.9 + Math.random() * 0.2;
      // 멜로디: 피아노 (마디 첫 박은 살짝 세게)
      const n = L[li];
      if (n !== '.' && n !== '-') {
        let len = 1; while (L[(li + len) % L.length] === '-' && len < 8) len++;
        const f = freq(n), v = (st.energetic ? 0.13 : 0.15) * hum * (bar ? 1.15 : 1);
        piano(f, nextT, spb * len, v, st.wet, song.echo);
        if (st.energetic && bar) bell(f, nextT, 0.018);
        if (st.epic) brass(f / 2, nextT, spb * len * 0.95, 0.022);
      }
      // 베이스: 낮은 피아노 + 부드러운 저음
      const b = B[bi];
      if (b !== '.' && b !== '-') {
        let len = 1; while (B[(bi + len) % B.length] === '-' && len < 8) len++;
        const f = freq(b);
        piano(f, nextT, spb * len, 0.12 * hum, st.wet * 0.7, false);
        tone(f, nextT, Math.max(0.25, spb * len * 0.95), 'sine', 0.045, dry, false);
      }
      // 현악 패드: 마디마다 그 마디의 베이스 음으로 화음을 깐다
      if (bar) {
        let root = 0; for (let k = 0; k < 8 && !root; k++) { const x = B[(bi + k) % B.length]; if (x !== '.' && x !== '-') root = freq(x); }
        while (root > 140) root /= 2; while (root && root < 65) root *= 2;
        if (root) strings(root * 2, nextT, spb * 8, st.padVel, st.energetic ? 1500 : 1000);
      }
      // 타악기: 팀파니 · 오케스트라 스네어 · 셰이커
      if (Pp) { const c = Pp[step % Pp.length]; if (c === 'k') timpani(nextT, 0.45); if (c === 's') brushNoise(nextT, 0.16, 0.13, 1700, 0.7, 0.5); if (c === 'h') brushNoise(nextT, 0.05, 0.035, 7500, 1.2, 0.2); }
      step++; nextT += spb;
    }
  }
  // 미리 듣기 · 점검용: 곡을 오프라인으로 렌더링
  // 발소리 미리듣기용: 재질별로 걸음 n번씩 오프라인 렌더
  async function renderFoot(kinds, n, gap) {
    const live = { ctx, master, musicBus, sfxBus, delay, delayFb, dry, verbIn, noiseBuf, cur, step, nextT };
    const sec = kinds.length * (n * gap + 0.6) + 0.5, off = new OfflineAudioContext(2, Math.floor(44100 * sec), 44100);
    noiseBuf = null; makeGraph(off); sfxBus.gain.value = 0.6;
    let t = 0.2; kinds.forEach(k => { for (let i = 0; i < n; i++) { foot(k, t); t += gap; } t += 0.6; });
    const buf = await off.startRendering();
    ({ ctx, master, musicBus, sfxBus, delay, delayFb, dry, verbIn, noiseBuf, cur, step, nextT } = live);
    return buf;
  }
  async function renderOffline(name, sec) {
    const live = { ctx, master, musicBus, sfxBus, delay, delayFb, dry, verbIn, noiseBuf, cur, step, nextT };
    const off = new OfflineAudioContext(2, Math.floor(44100 * sec), 44100);
    noiseBuf = null; makeGraph(off); cur = name; step = 0; nextT = 0.05;
    schedule(sec - 0.5);
    const buf = await off.startRendering();
    ({ ctx, master, musicBus, sfxBus, delay, delayFb, dry, verbIn, noiseBuf, cur, step, nextT } = live);
    return buf;
  }
  // ---------------- 녹음된 곡 파일 ----------------
  // minstrel: 마을(낮·밤)·건물 안·타이틀·숲·엔딩 / (대화 · 컷씬은 따로 곡을 바꾸지 않고 배경음악 그대로) / foreboding: 동굴·지하수로·미궁·던전·보스·감옥·유령 저택
  // night: 밤의 바깥(중앙 성 · 동서남북) / frosylva: 동 · 서 · 남 숲(낮) / throne: 편향단 · 전투  — PeriTune (peritune.com)
  const FILE_TRACKS = { minstrel: 'assets/bgm/minstrel.mp3', foreboding: 'assets/bgm/foreboding.mp3',
    night: 'assets/bgm/night.mp3', frosylva: 'assets/bgm/frosylva.mp3', throne: 'assets/bgm/black_throne.mp3', halluc: 'assets/bgm/deep_frost.mp3' };
  const TRACK_GAIN = { halluc: 0.45 }; // 환각의 날 곡은 작게 (지지직 노이즈가 더 잘 들리게)
  const PLACE_TRACKS = new Set(['minstrel', 'night', 'frosylva']); // 장소 음악: 다시 들어와도 이어서
  const THEME_MAPS = new Set(['title', 'town', 'house', 'inn', 'innroom', 'shop', 'smithy', 'alchemy', 'lab', 'temple', 'library', 'archive', 'observatory', 'tower', 'court', 'calm', 'forest', 'ending']);
  const FILE_ALIAS = { cave: 'foreboding', dungeon: 'foreboding', prison: 'foreboding', haunt: 'foreboding', epic: 'foreboding', night_out: 'night', frosylva: 'frosylva', halluc: 'halluc', bias: 'throne', battle: 'throne', boss: 'throne' };
  const THEME_GAIN = 0.42; // 녹음 곡은 효과음보다 한발 뒤로
  const els = {}; let fades = {}, retryOn = false;
  const themeTarget = k => (vol.on ? vol.music * THEME_GAIN * ((k && TRACK_GAIN[k]) || 1) : 0);
  const fileOf = name => FILE_ALIAS[name] || (THEME_MAPS.has(name) ? 'minstrel' : null);
  function ramp(k, to, ms, after) {
    const el = els[k]; if (!el) return; clearInterval(fades[k]);
    const from = el.volume, t0 = performance.now();
    fades[k] = setInterval(() => { const q = Math.min(1, (performance.now() - t0) / ms); el.volume = Math.max(0, Math.min(1, from + (to - from) * q)); if (q >= 1) { clearInterval(fades[k]); after && after(); } }, 30);
  }
  function fileStart(k) {
    if (!els[k]) { const el = new Audio(FILE_TRACKS[k]); el._k = k; el.loop = true; el.preload = 'auto'; el.volume = 0; els[k] = el; }
    const el = els[k]; el._want = true; applyRate(el);
    const p = el.play();
    if (p && p.catch) p.catch(() => { // 자동 재생이 막히면 첫 클릭/키 입력 때 다시
      if (retryOn) return; retryOn = true;
      const go = () => { retryOn = false; window.removeEventListener('pointerdown', go); window.removeEventListener('keydown', go); Object.keys(els).forEach(n => { if (els[n]._want) fileStart(n); }); };
      window.addEventListener('pointerdown', go); window.addEventListener('keydown', go);
    });
    ramp(k, themeTarget(k), 900);
  }
  // 👁 환각의 날: 배경음을 느리고 낮게(음높이째로 늘어지게) + 지지직 노이즈
  let EERIE = false, hiss = null;
  function applyRate(el) { if (el && el._k === 'halluc') { try { el.playbackRate = 1; } catch (e) {} return; } try { el.preservesPitch = !EERIE; el.mozPreservesPitch = !EERIE; el.webkitPreservesPitch = !EERIE; el.playbackRate = EERIE ? 0.62 : 1; } catch (e) {} }
  function eerie(on) {
    on = !!on; if (on === EERIE) return; EERIE = on;
    Object.keys(els).forEach(k => applyRate(els[k]));
    try { if (on) play('halluc'); } catch (e) {}
    resume();
    if (on && ctx && !hiss) {
      const len = ctx.sampleRate * 2, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) { let v = (Math.random() * 2 - 1) * 0.5; if (Math.random() < 0.0009) v = (Math.random() < .5 ? -1 : 1); d[i] = v; } // 잔잔한 지글거림 + 가끔 툭툭 튀는 소리
      const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = 900; bp.Q.value = 0.5;
      const g = ctx.createGain(); g.gain.value = 0;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.23; lg.gain.value = 0.02; lfo.connect(lg); lg.connect(g.gain);
      src.connect(bp); bp.connect(g); g.connect(ctx.destination); src.start(); lfo.start();
      hiss = { src, g, lfo };
    }
    if (hiss && ctx) { const t = ctx.currentTime, to = on && vol.on ? 0.075 * Math.max(.4, vol.sfx) : 0; hiss.g.gain.cancelScheduledValues(t); hiss.g.gain.setValueAtTime(hiss.g.gain.value, t); hiss.g.gain.linearRampToValueAtTime(to, t + 1.2); if (!on) setTimeout(() => { if (!EERIE && hiss) { try { hiss.src.stop(); hiss.lfo.stop(); } catch (e) {} hiss = null; } }, 1500); }
    if (ctx && musicBus) { try { const t = ctx.currentTime; /* 합성 곡도 살짝 어둡게 */ } catch (e) {} }
  }
  // ☔ 빗소리: 잔잔한 쏴아(필터 거친 노이즈) + 가끔 톡톡 떨어지는 빗방울. 실내에서는 작고 먹먹하게
  let rainN = null, rainLv = 0, rainKey = '';
  function rain(level) {
    level = Math.max(0, Math.min(1, +level || 0)); const key = level.toFixed(2) + '|' + vol.on + '|' + vol.sfx; if (key === rainKey && (rainN || !level)) return; rainKey = key; rainLv = level;
    if (level) resume(); if (!ctx) return;
    if (!rainN && level) {
      const len = ctx.sampleRate * 3, b = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = last * .55 + w * .45; d[i] = last; if (Math.random() < .0016) { const a = (Math.random() * .7 + .3) * (Math.random() < .5 ? -1 : 1); for (let j = 0; j < 90 && i + j < len; j++) d[i + j] += a * Math.exp(-j / 14) * .6; } } }
      const src = ctx.createBufferSource(); src.buffer = b; src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .3;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 350;
      const g = ctx.createGain(); g.gain.value = 0;
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ctx.destination); src.start();
      rainN = { src, g, lp };
    }
    if (rainN) {
      const t = ctx.currentTime, to = vol.on ? level * 0.11 * Math.max(.4, vol.sfx) : 0;
      rainN.g.gain.cancelScheduledValues(t); rainN.g.gain.setValueAtTime(rainN.g.gain.value, t); rainN.g.gain.linearRampToValueAtTime(to, t + 1.5);
      rainN.lp.frequency.setTargetAtTime(level < .6 ? 1300 : 5200, t, .4); // 실내: 먹먹하게
    }
  }
  function fileStop(k) { const el = els[k]; if (!el) return; el._want = false; if (!el.paused) ramp(k, 0, 600, () => { if (!el._want) el.pause(); }); }
  let themeEl = null; // (호환용)
  // restart: 이미 그 곡이 나오고 있어도 처음부터 (컷씬 시작 때)
  function play(name, night, restart) {
    if (name === 'talk' || name === 'cinema') return; // 대화 · 컷씬: 흐르던 배경음악을 그대로
    if (EERIE) { name = 'halluc'; night = false; } // 👁 환각의 날: 하루 종일 이 곡만
    name = ALIAS[name] || name;
    const fk = fileOf(name);
    if (fk) {
      if (restart && els[fk]) { try { els[fk].currentTime = 0; } catch (e) {} }
      if (cur === fk) { if (restart && els[fk] && els[fk].paused) fileStart(fk); return; }
      if (restart && !els[fk]) { /* 새로 만들면 처음부터 */ }
      // 장소 음악(minstrel)이 아닌 곡 = 대화 · 컷씬 · 던전 · 이벤트 음악은 들어올 때마다 처음부터
      if (!PLACE_TRACKS.has(fk) && els[fk]) { try { els[fk].currentTime = 0; } catch (e) {} }
      resume();
      if (ctx) { const g = musicBus.gain, now = ctx.currentTime; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0.0001, now + 0.25); }
      Object.keys(FILE_TRACKS).forEach(k => { if (k !== fk) fileStop(k); });
      cur = fk; fileStart(fk); return;
    }
    if (FILE_TRACKS[cur] && SONGS[name]) fileStop(cur);
    if (night && SONGS[name] && name !== 'title' && name !== 'boss' && name !== 'ending') name = nightOf(name);
    if (!SONGS[name] || (name === cur && !restart)) return;
    resume(); if (!ctx) return;
    // 부드러운 전환
    const g = musicBus.gain; const now = ctx.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0.0001, now + 0.25); // 곡 사이 부드럽게
    setTimeout(() => { cur = name; step = 0; nextT = ctx.currentTime + 0.05; g.cancelScheduledValues(ctx.currentTime); g.linearRampToValueAtTime(vol.music * MUSIC_GAIN, ctx.currentTime + 0.9); }, 260);
    if (!timer) timer = setInterval(() => schedule(), 60);
  }

  const SFX = {
    step: () => foot('stone'),
    step_grass: () => foot('grass'), step_stone: () => foot('stone'), step_wood: () => foot('wood'), step_dirt: () => foot('dirt'),
    step_carpet: () => foot('carpet'), step_water: () => foot('water'), step_cave: () => foot('cave'),
    blip: () => tone(520 + Math.random() * 120, ctx.currentTime, 0.04, 'square', 0.1, sfxBus),
    // 벨폰: 유리알 같은 톡 · 앱 열기 차임 · 뒤로 가기 · 폰 열기/닫기
    // 메신저 「뾰롱」: 위로 튀어 오르는 두 방울
    msg: () => { const t = ctx.currentTime; tone(988, t, 0.05, 'sine', 0.21, sfxBus); tone(1480, t + 0.055, 0.07, 'sine', 0.21, sfxBus); tone(1976, t + 0.11, 0.11, 'triangle', 0.12, sfxBus); },
    tap: () => { const t = ctx.currentTime; tone(1320, t, 0.035, 'sine', 0.18, sfxBus); tone(1980, t + 0.012, 0.03, 'sine', 0.075, sfxBus); },
    app: () => { const t = ctx.currentTime; [784, 1046, 1568].forEach((f, i) => tone(f, t + i * 0.045, 0.09, 'sine', 0.15, sfxBus)); tone(2093, t + 0.13, 0.12, 'triangle', 0.06, sfxBus); },
    back: () => { const t = ctx.currentTime; tone(1046, t, 0.05, 'sine', 0.15, sfxBus); tone(698, t + 0.045, 0.07, 'sine', 0.135, sfxBus); },
    phone_on: () => { const t = ctx.currentTime; [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.05, 0.12, 'triangle', 0.12, sfxBus)); },
    phone_off: () => { const t = ctx.currentTime; [880, 659, 523].forEach((f, i) => tone(f, t + i * 0.05, 0.08, 'triangle', 0.105, sfxBus)); },
    select: () => { const t = ctx.currentTime; tone(660, t, 0.06, 'square', 0.12, sfxBus); tone(990, t + 0.05, 0.08, 'square', 0.1, sfxBus); },
    open: () => { const t = ctx.currentTime; tone(440, t, 0.08, 'triangle', 0.2, sfxBus); tone(660, t + 0.06, 0.1, 'triangle', 0.2, sfxBus); },
    close: () => tone(330, ctx.currentTime, 0.08, 'triangle', 0.15, sfxBus),
    ok: () => { const t = ctx.currentTime; [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.07, 0.15, 'square', 0.11, sfxBus)); },
    fail: () => { const t = ctx.currentTime; [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.08, 0.16, 'sawtooth', 0.08, sfxBus)); },
    coin: () => { const t = ctx.currentTime; tone(988, t, 0.06, 'square', 0.1, sfxBus); tone(1319, t + 0.06, 0.18, 'square', 0.1, sfxBus); },
    door: () => { const t = ctx.currentTime; noise(t, 0.3, 0.18, 400, sfxBus); tone(180, t, 0.25, 'triangle', 0.2, sfxBus); },
    // 자로 손바닥 치는 소리 「탁!」
    slap: () => { const t = ctx.currentTime; noise(t, 0.035, 0.5, 2500, sfxBus); tone(900, t, 0.03, 'square', 0.06, sfxBus); },
    hit: () => { const t = ctx.currentTime; noise(t, 0.15, 0.4, 200, sfxBus); tone(110, t, 0.2, 'sawtooth', 0.15, sfxBus); },
    dice: () => { const t = ctx.currentTime; for (let i = 0; i < 5; i++) noise(t + i * 0.05, 0.03, 0.15, 3000, sfxBus); },
    level: () => { const t = ctx.currentTime; [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, t + i * 0.06, 0.2, 'triangle', 0.15, sfxBus)); },
    splash: () => { const t = ctx.currentTime; noise(t, 0.35, 0.25, 900, sfxBus); },
    meow: () => { const t = ctx.currentTime; if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(700, t); o.frequency.linearRampToValueAtTime(1100, t + 0.12); o.frequency.linearRampToValueAtTime(600, t + 0.35); g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.42); },
    secret: () => { const t = ctx.currentTime; [784, 740, 622, 440, 415, 659, 831, 1046].forEach((f, i) => tone(f, t + i * 0.09, 0.15, 'square', 0.1, sfxBus)); }
  };
  // ---- 발소리: 바닥 재질마다 다르게, 왼발·오른발 높낮이를 살짝 다르게 ----
  let footLR = 0;
  function fnoise(t, dur, gain, type, f0, q, att) {
    ensureNoise();
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.playbackRate.value = 0.8 + Math.random() * 0.4;
    f.type = type; f.frequency.value = f0; f.Q.value = q || 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + (att || 0.004)); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.03);
  }
  function thump(t, f1, f2, dur, gain, wave) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = wave || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + 0.02);
  }
  function foot(kind, at) {
    const t = (at !== undefined ? at : ctx.currentTime) + 0.005, lr = (footLR ^= 1) ? 1.06 : 0.94, v = (0.85 + Math.random() * 0.3) * ({ grass: 2.2, stone: 1.1, wood: 1.8, dirt: 3.6, carpet: 3.4, water: 2.6, cave: 1 }[kind] || 1);
    if (kind === 'grass') { fnoise(t, 0.09, 0.16 * v, 'bandpass', 2600 * lr, 0.9, 0.012); fnoise(t + 0.03, 0.06, 0.07 * v, 'highpass', 5000, 0.7); }
    else if (kind === 'wood') { thump(t, 230 * lr, 150, 0.07, 0.16 * v, 'triangle'); fnoise(t, 0.05, 0.1 * v, 'bandpass', 900 * lr, 1.4); }
    else if (kind === 'dirt') { fnoise(t, 0.05, 0.14 * v, 'lowpass', 1400 * lr, 0.7); fnoise(t + 0.025, 0.06, 0.1 * v, 'bandpass', 2200, 1.2); }
    else if (kind === 'carpet') { fnoise(t, 0.07, 0.12 * v, 'lowpass', 700 * lr, 0.7, 0.01); }
    else if (kind === 'water') { fnoise(t, 0.14, 0.15 * v, 'bandpass', 1500 * lr, 1.1, 0.01); thump(t + 0.02, 520 * lr, 260, 0.09, 0.05 * v); }
    else { // stone · cave
      thump(t, 150 * lr, 70, 0.06, 0.2 * v); fnoise(t, 0.03, 0.12 * v, 'highpass', 3200 * lr, 0.7);
      if (kind === 'cave') { thump(t + 0.13, 150 * lr, 70, 0.06, 0.06 * v); fnoise(t + 0.13, 0.03, 0.04 * v, 'highpass', 3200, 0.7); }
    }
  }
  function sfx(name) { if (!ctx || !vol.on) return; try { SFX[name] && SFX[name](); } catch (e) {} }

  function save() { try { localStorage.setItem('belesta_audio', JSON.stringify(vol)); } catch (e) {} }
  function setOn(on) { vol.on = on; if (master) master.gain.value = on ? 1 : 0; Object.keys(els).forEach(k => { clearInterval(fades[k]); els[k].volume = cur === k ? themeTarget(k) : 0; }); save(); }
  function setMusic(v) { vol.music = v; if (musicBus) musicBus.gain.value = v * MUSIC_GAIN; if (els[cur]) { clearInterval(fades[cur]); els[cur].volume = themeTarget(cur); } save(); }
  function setSfx(v) { vol.sfx = v; if (sfxBus) sfxBus.gain.value = v * 0.6; save(); }
  return { play, sfx, resume, vol, setOn, setMusic, setSfx, eerie, rain, current: () => cur, renderOffline, renderFoot, songs: () => Object.keys(SONGS) };
})();
window.AudioSys = AudioSys; // 다른 스크립트의 window.AudioSys 검사가 통과하도록 (환각의 날 음악 · 노이즈가 안 켜지던 원인)
