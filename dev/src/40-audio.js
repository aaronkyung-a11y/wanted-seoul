// ───────────────────────── 소리 (전부 코드로 합성) ─────────────────────────
let AC, master, musicBus, sfxBus, noiseBuf, plucks = {}, sndOn = true, musicOn = true;
function initAudio() {
  if (AC) { AC.resume && AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(AC.destination);
    master = AC.createGain(); master.gain.value = sndOn ? .9 : 0; master.connect(comp); musicBus = AC.createGain(); musicBus.gain.value = .42; musicBus.connect(master); sfxBus = AC.createGain(); sfxBus.gain.value = .8; sfxBus.connect(master);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    startMusic();
  } catch (e) { AC = null; }
}
const setSnd = v => { sndOn = v; if (master) master.gain.setTargetAtTime(v ? .9 : 0, AC.currentTime, .03); };
function tone(f0, f1, t, type = 'square', g = .2, at = 0, bus) { if (!AC) return; const T0 = AC.currentTime + at, o = AC.createOscillator(), a = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, T0); o.frequency.exponentialRampToValueAtTime(max(20, f1), T0 + t); a.gain.setValueAtTime(g, T0); a.gain.exponentialRampToValueAtTime(.001, T0 + t); o.connect(a); a.connect(bus || sfxBus); o.start(T0); o.stop(T0 + t + .02); }
function noise(t, f0, f1, g = .3, q = 1, type = 'bandpass', at = 0, bus) { if (!AC) return; const T0 = AC.currentTime + at, s = AC.createBufferSource(), f = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, T0); f.frequency.exponentialRampToValueAtTime(max(30, f1), T0 + t); a.gain.setValueAtTime(g, T0); a.gain.exponentialRampToValueAtTime(.001, T0 + t); s.connect(f); f.connect(a); a.connect(bus || sfxBus); s.start(T0, Math.random() * .5); s.stop(T0 + t + .02); }
const SFX = {
  swing: () => noise(.16, 600, 2600, .22, 1.4), hit: () => { tone(190, 48, .2, 'sine', .75); noise(.1, 1900, 300, .55, .7); tone(420, 90, .07, 'square', .16); }, big: () => { tone(130, 30, .5, 'sine', .9); noise(.4, 900, 80, .6, .5, 'lowpass'); },
  push: () => { noise(.42, 300, 1800, .5, .6); tone(90, 240, .16, 'sine', .5); tone(240, 40, .4, 'sine', .55, .1); }, clang: () => { tone(1250, 1100, .25, 'square', .12); tone(1870, 1800, .3, 'triangle', .2); noise(.06, 4000, 3000, .3); },
  jump: () => tone(230, 520, .13, 'square', .09), land: () => noise(.08, 300, 120, .28, .8, 'lowpass'), step: () => noise(.045, 520 + Math.random() * 300, 200, .085, .8), block: () => { for (let i = 0; i < 4; i++) { tone(180 + i * 45, 120 + i * 40, .08, 'square', .14, i * .045); noise(.05, 700, 300, .2, 1, 'bandpass', i * .045); } },
  grab: () => { noise(.12, 500, 200, .4, .8); tone(200, 120, .12, 'sawtooth', .12); }, tug: () => noise(.07, 700, 400, .2), free: () => { tone(300, 700, .18, 'square', .13); noise(.2, 500, 2000, .3); }, eat: () => { for (let i = 0; i < 3; i++) noise(.06, 1400, 700, .25, 1.5, 'bandpass', i * .11); tone(520, 880, .18, 'triangle', .22, .34); },
  item: () => { [660, 880, 1320].forEach((f, i) => tone(f, f, .1, 'square', .1, i * .06)); }, coin: () => tone(1180, 1560, .06, 'square', .06), up: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .16, 'square', .12, i * .08)); }, bip: (p = 0) => tone(500 + p * 900, 560 + p * 900, .07, 'square', .09), no: () => tone(180, 120, .16, 'square', .12),
  news: () => { [392, 392, 523, 659, 784].forEach((f, i) => { tone(f, f, .15, 'sawtooth', .13, i * .115); tone(f / 2, f / 2, .15, 'square', .08, i * .115); }); tone(784, 784, .5, 'sawtooth', .13, .6); }, alert: () => { tone(880, 880, .07, 'square', .12); tone(1320, 1320, .12, 'square', .12, .08); },
  splash: () => { noise(.5, 900, 260, .6, .6, 'lowpass'); noise(.32, 3400, 1100, .28, .8, 'bandpass', .05); tone(300, 90, .22, 'sine', .3); }, bark: () => { for (const t of [0, .17]) { tone(620, 260, .1, 'sawtooth', .2, t); noise(.08, 1300, 600, .25, 1.2, 'bandpass', t); } }, snap: () => { noise(.05, 5200, 3200, .4, 1); noise(.09, 2600, 1500, .25, 1, 'bandpass', .07); },
  zap: () => { noise(.25, 3200, 600, .35, 2); tone(1600, 200, .25, 'sawtooth', .14); }, horn: () => { tone(392, 392, .32, 'sawtooth', .1); tone(494, 494, .32, 'sawtooth', .1); }, net: () => noise(.2, 1800, 700, .25, 1.4), over: () => { [440, 392, 330, 220].forEach((f, i) => tone(f, f * .98, .34, 'sawtooth', .16, i * .22)); }, train: () => { noise(1.1, 200, 900, .4, .6); [784, 659, 523].forEach((f, i) => tone(f, f, .3, 'triangle', .2, i * .2)); }, robot: () => { tone(70, 45, .5, 'sawtooth', .35); tone(140, 100, .3, 'square', .12, .05); }
};
// ── 음악: 장구 장단 느낌의 드럼 + 질주하는 베이스 + 가야금 뜯기
let mStep = 0, mNext = 0, heat = 0, mTimer; const N2F = n => 440 * 2 ** ((n - 69) / 12);
function pluckBuf(n) { if (plucks[n]) return plucks[n]; const sr = AC.sampleRate, f = N2F(n), N = max(2, round(sr / f)), len = floor(sr * .9), bf = AC.createBuffer(1, len, sr), d = bf.getChannelData(0), r = new Float32Array(N); for (let i = 0; i < N; i++) r[i] = Math.random() * 2 - 1; let k = 0; for (let i = 0; i < len; i++) { const nx = (k + 1) % N; d[i] = r[k] * (1 - i / len); r[k] = (r[k] + r[nx]) * .4975; k = nx; } return plucks[n] = bf; }
function pluck(n, at, g) { const s = AC.createBufferSource(), a = AC.createGain(), f = AC.createBiquadFilter(); s.buffer = pluckBuf(n); s.playbackRate.setValueAtTime(1.025, at); s.playbackRate.linearRampToValueAtTime(1, at + .06); f.type = 'highpass'; f.frequency.value = 220; a.gain.value = g; s.connect(f); f.connect(a); a.connect(musicBus); s.start(at); }
const BASS = [33, 33, 29, 31, 33, 33, 36, 28], RIFF = ['9.CE9.C.7.9C..E.', '9.CE9.G.E.C9..7.', '5.9C5.9.C.E.C.9.', '7.B.7.E.D.B.7.4.', '9.CEG.E.C.E9..C.', 'E.G.E.C.9.C.E.G.', 'C.E.G.C.G.E.C.E.', '4.7.B.4.E.B.7.4.'];
const HEX = c => c == 'G' ? 19 : c == 'E' ? 16 : c == 'D' ? 14 : c == 'C' ? 12 : c == 'B' ? 11 : +c;
function startMusic() { mNext = AC.currentTime + .1; clearInterval(mTimer); mTimer = setInterval(() => { if (!AC || AC.state != 'running') return; if (mNext < AC.currentTime - .5) mNext = AC.currentTime + .05; const bpm = 132 + min(10, G.day) * 3.2 + heat * 4, st = 60 / bpm / 4; while (mNext < AC.currentTime + .18) { if (musicOn && G.mode != 'idle') playStep(mStep, mNext, st); mStep = (mStep + 1) % 128; mNext += st; } }, 50); }
function playStep(s, t, st) {
  const at = t - AC.currentTime, bar = floor(s / 16), i = s % 16, calm = G.mode == 'title' || G.mode == 'over' || G.mode == 'story' && !ST.hot, h = calm ? 0 : heat, bus = musicBus;
  if (!calm || bar % 2 == 0) { const c = RIFF[bar][i]; if (c != '.') pluck(57 + HEX(c), t, calm ? .5 : .55); }
  if (calm) { if (i == 0) { tone(N2F(BASS[bar]), N2F(BASS[bar]), .9, 'triangle', .28, at, bus); } if (i == 8 && bar % 2) tone(90, 40, .25, 'sine', .35, at, bus); return; }
  if (i % 4 == 0 || (h > 1 && i == 14)) { tone(150, 42, .16, 'sine', .8, at, bus); }
  if (i == 4 || i == 12) { noise(.13, 1900, 900, .42, .6, 'bandpass', at, bus); tone(210, 130, .08, 'triangle', .3, at, bus); }
  if (i == 7 || i == 10 || i == 15) tone(330, 240, .07, 'triangle', .16 + h * .05, at, bus);           // 장구 채편
  if (h > 0 || i % 2 == 0) noise(.035, 7000, 6000, i % 4 == 2 ? .17 : .08, 1, 'highpass', at, bus);
  { const o = AC.createOscillator(), a = AC.createGain(), f = AC.createBiquadFilter(), n = BASS[bar] + (i % 8 == 6 ? 12 : i % 8 == 3 ? 7 : 0); o.type = 'sawtooth'; o.frequency.value = N2F(n); f.type = 'lowpass'; f.Q.value = 6; f.frequency.setValueAtTime(500 + h * 420, t); f.frequency.exponentialRampToValueAtTime(130, t + st * .95); a.gain.setValueAtTime(.34, t); a.gain.exponentialRampToValueAtTime(.01, t + st * .98); o.connect(f); f.connect(a); a.connect(bus); o.start(t); o.stop(t + st); }
  if (h > 1 && (i == 0 || i == 3 || i == 6 || i == 10)) for (const k of [0, 7, 12]) tone(N2F(BASS[bar] + 24 + k), N2F(BASS[bar] + 24 + k), .16, 'sawtooth', .07, at, bus);
  if (h > 2 && i % 2 == 0) tone(N2F(BASS[bar] + 36 + [0, 3, 7, 12][(s >> 1) % 4]), N2F(BASS[bar] + 36), .09, 'square', .045, at, bus);
}
