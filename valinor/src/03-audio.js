'use strict';
// =====================================================================
//  AUDIO (all synthesised)
// =====================================================================
let AC = null, master, musicGain, sfxGain, NB, musicOn = true;
// all sound on or off (M, or SOUND in the pause menu): the music and every effect (sabers, magic, voices), which all go through master
function setSound(on) { musicOn = on; if (master) master.gain.setTargetAtTime(on ? .85 : 0, AC.currentTime, .04); }
function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const comp = AC.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  master = AC.createGain(); master.gain.value = musicOn ? .85 : 0; master.connect(comp).connect(AC.destination);   // (musicOn: all sound, see setSound)
  musicGain = AC.createGain(); musicGain.gain.value = .3; musicGain.connect(master);
  sfxGain = AC.createGain(); sfxGain.gain.value = .9; sfxGain.connect(master);
  NB = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate);
  const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  Music.next = AC.currentTime + .1;
  for (const n in SAMPLE_RAW) decodeSample(n);
}
function osc(type, f, t, d, v, dest, f2, att = .004) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(f2, 1), t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(dest || sfxGain); o.start(t); o.stop(t + d + .05); return o;
}
function nz(t, d, v, type, f, f2, q, dest) {
  const s = AC.createBufferSource(); s.buffer = NB;
  const fl = AC.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d); fl.Q.value = q || 1;
  const g = AC.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(fl).connect(g).connect(dest || sfxGain); s.start(t, Math.random() * Math.max(.01, 3.9 - d)); s.stop(t + d + .05);
}
const S = new Proxy({
  jump() { osc('square', 260, now(), .13, .09, 0, 560); },
  dbl() { const t = now(); osc('square', 420, t, .12, .08, 0, 980); osc('sine', 1400, t + .05, .1, .06); },
  spin() { const t = now(); nz(t, .38, .35, 'bandpass', 500, 2600, 2); osc('triangle', 300, t, .32, .06, 0, 900); },
  crate() { const t = now(); nz(t, .16, .55, 'lowpass', 2200, 300); osc('square', 150, t, .1, .14, 0, 55); },
  apple() { const t = now(); osc('sine', 1320, t, .07, .12); osc('sine', 1980, t + .045, .09, .1); },
  bounce() { osc('sine', 170, now(), .24, .3, 0, 560); },
  stomp() { const t = now(); osc('square', 320, t, .12, .12, 0, 110); nz(t, .08, .3, 'lowpass', 900); },
  orcHit() { const t = now(); nz(t, .12, .45, 'bandpass', 900, 0, 1.5); osc('sawtooth', 240, t, .3, .12, 0, 70); },
  orcGrunt() { osc('sawtooth', 120, now(), .35, .1, 0, 70); },
  rocket() { const t = now(); nz(t, .45, .25, 'highpass', 1800, 6000); osc('square', 500, t, .3, .04, 0, 1500); },
  burst() { const t = now(); nz(t, .5, .55, 'lowpass', 3500, 200); for (let i = 0; i < 6; i++) osc('sine', rand(1500, 3200), t + .05 + i * .04, .05, .05); },
  beep() { osc('square', 988, now(), .09, .12); },
  boom() { const t = now(); nz(t, 1.2, .9, 'lowpass', 900, 70); osc('sine', 95, t, .8, .8, 0, 30); },
  smash() { const t = now(); nz(t, 1.0, 1, 'lowpass', 600, 50); osc('sine', 70, t, .9, .9, 0, 25); nz(t, .25, .4, 'bandpass', 2000, 400, 1); },
  roar() { const t = now(); const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 650; f.connect(sfxGain);
    osc('sawtooth', 72, t, 1.7, .4, f, 44, .15); osc('sawtooth', 108, t, 1.5, .25, f, 62, .15); nz(t, 1.5, .45, 'lowpass', 500, 150); },
  whip() { const t = now(); nz(t, .1, .9, 'highpass', 3000); osc('square', 1800, t, .06, .12, 0, 300); },
  whipWarn() { nz(now(), .9, .14, 'bandpass', 300, 1600, 3); },
  screech() { const t = now(); const o = osc('sawtooth', 900, t, .8, .1, 0, 650, .05); o.frequency.setValueAtTime(900, t); o.frequency.linearRampToValueAtTime(1500, t + .3); o.frequency.linearRampToValueAtTime(700, t + .8); },
  whoosh() { nz(now(), 1.3, .18, 'bandpass', 250, 900, 2); },
  warn() { osc('sine', 620, now(), .14, .05, 0, 320); },
  thunder() { const t = now(); nz(t, 3.2, .8, 'lowpass', 320, 60); nz(t + .25, 2.2, .5, 'lowpass', 180, 50); nz(t, .3, .4, 'lowpass', 2500, 300); },
  die() { const t = now(); [440, 370, 311, 247].forEach((f, i) => osc('square', f, t + i * .14, .16, .09)); },
  fall() { osc('sine', 1000, now(), 1.3, .16, 0, 130); },
  oneUp() { const t = now(); [523, 659, 784, 1047, 1319].forEach((f, i) => osc('square', f, t + i * .07, .09, .08)); },
  check() { const t = now(); osc('sine', 784, t, .3, .2); osc('sine', 1175, t + .1, .5, .18); },
  phial() { const t = now(); [660, 880, 1320, 1760].forEach((f, i) => osc('sine', f, t + i * .05, .6, .07)); osc('square', 220, t, .15, .07); osc('square', 165, t + .16, .2, .07); },
  hurt() { const t = now(); nz(t, .25, .5, 'bandpass', 1200, 300, 1); osc('square', 600, t, .3, .1, 0, 180); },
  land() { nz(now(), .07, .18, 'lowpass', 500); },
  click() { osc('square', 200, now(), .05, .06); },
  win() { const t = now(); [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => osc('square', f, t + i * .1, .14, .08)); },
  saberOn() { const t = now(); osc('sawtooth', 60, t, .6, .14, 0, 140, .02); nz(t, .5, .2, 'bandpass', 300, 1400, 3); },
  saberSwing() { const t = now(); osc('sawtooth', 120, t, .28, .08, 0, 70, .01); nz(t, .25, .12, 'bandpass', 700, 300, 4); },
  clash() { const t = now(); osc('square', 1900, t, .12, .12, 0, 900); nz(t, .3, .35, 'highpass', 2500, 4000, 1); osc('sawtooth', 160, t, .3, .1, 0, 90); },
  zap() { const t = now(); nz(t, .22, .25, 'bandpass', 3000, 1200, 6); osc('square', 80 + Math.random() * 60, t, .2, .06); },
  forcePush() { const t = now(); nz(t, .6, .4, 'lowpass', 900, 120, 1); osc('sine', 110, t, .5, .3, 0, 45); },
  saberOnEnemy() { this.saberOn(); },
  saberOff() { const t = now(); osc('sawtooth', 140, t, .4, .1, 0, 50, .01); },
  saberHit() { const t = now(); nz(t, .25, .4, 'bandpass', 1800, 600, 2); osc('sawtooth', 200, t, .25, .12, 0, 60); },
  saberBounce() { this.clash(); },
  grip() { const t = now(); nz(t, .7, .25, 'lowpass', 400, 900, 3); osc('sine', 70, t, .6, .2, 0, 40); },
}, { get(o, k) { return (...a) => { if (!AC || AC.state !== 'running') return; if (playSampleFor(k, a[0])) return; try { o[k].apply(o, a); } catch (e) { } }; } });
// Jedi Outcast's lightsaber and Force sounds, if they've been copied into sabers/ (see its README): they play instead of the made-up ones
const SAMPLE_FOR = {
  saberOn: ['saberon'], saberOnEnemy: ['enemy_saber_on'], saberOff: ['saberoff'], saberSwing: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => 'saberhup' + i),
  clash: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => 'saberblock' + i), saberBounce: ['saberbounce1', 'saberbounce2', 'saberbounce3'], saberHit: ['saberhit1', 'saberhit2', 'saberhit3'],
  forcePush: ['push'], zap: ['lightninghit1', 'lightninghit2', 'lightninghit3'], grip: ['grip'],
};
const SAMPLES = {}, SAMPLE_RAW = {};   // decoded sounds by name, and files fetched before the audio was allowed to start
function decodeSample(name) { const raw = SAMPLE_RAW[name]; if (!raw || !AC) return; delete SAMPLE_RAW[name]; AC.decodeAudioData(raw, b => { SAMPLES[name] = b; }, () => { }); }
function playSample(name, vol = 1, rate = 1) {
  const b = SAMPLES[name]; if (!b) return null;
  const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(sfxGain); s.start(); return { s, g };
}
function playSampleFor(k, vol) { const list = SAMPLE_FOR[k]; if (!list) return false; const have = list.filter(n => SAMPLES[n]); if (!have.length) return false; playSample(have[Math.random() * have.length | 0], typeof vol === 'number' ? vol : 1, rand(.95, 1.05)); return true; }
function now() { return AC.currentTime; }

// --- music: bouncy marimba-and-bass loop, faster in the chase ---
const Music = { bpm: 132, next: 0, step: 0, mode: 0 };
const ROOTS = [45, 41, 43, 40];
const MEL = [[76, 0, 74, 0, 72, 0, 69, 0, 72, 0, 74, 76, 0, 0, 72, 0], [79, 0, 76, 0, 74, 0, 72, 0, 74, 0, 76, 0, 69, 0, 0, 0], [69, 0, 72, 74, 0, 72, 0, 69, 67, 0, 69, 0, 72, 0, 74, 0], [76, 0, 79, 0, 76, 74, 72, 0, 69, 0, 67, 0, 69, 0, 0, 0]];
const BASS = [0, null, null, 12, null, null, 7, null, 0, null, 12, 10, null, null, 7, null];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function musicTick() {
  if (!AC || !musicOn || AC.state !== 'running') return;
  const t0 = AC.currentTime; if (Music.next < t0 - .2) Music.next = t0 + .05;
  const target = Music.mode === 1 ? 168 : Music.mode === 2 ? 156 : 132;
  Music.bpm = approach(Music.bpm, target, 2);
  while (Music.next < t0 + .14) { playStep(Music.step, Music.next); Music.step = (Music.step + 1) % 64; Music.next += 60 / Music.bpm / 4; }
}
function playStep(i, t) {
  const bar = (i >> 4) & 3, st = i & 15, root = ROOTS[bar], g = musicGain, intense = Music.mode >= 1;
  const b = BASS[st]; if (b !== null) { osc('triangle', mtof(root + b), t, .2, .22, g); osc('square', mtof(root + b), t, .09, .035, g); }
  const m = MEL[bar][st]; if (m) { const f = mtof(m + (Music.mode === 2 ? 12 : 0)); osc('sine', f, t, .28, .14, g); osc('sine', f * 4, t, .06, .04, g); }
  if (st === 0 || st === 8 || (intense && (st === 6 || st === 14))) { osc('sine', 150, t, .18, .55, g, 42); }
  if (st === 4 || st === 12) nz(t, .12, .28, 'bandpass', 1600, 0, .8, g);
  if (st % 2 === 0) nz(t, .035, st % 4 === 2 ? .08 : .04, 'highpass', 6500, 0, 1, g);
  if (st === 3 || st === 7 || st === 11 || st === 14) osc('sine', st === 14 ? 196 : 262, t, .12, .16, g, st === 14 ? 150 : 200);
  if (intense && st % 2 === 1) nz(t, .03, .05, 'highpass', 8000, 0, 1, g);
  if (st === 0) { const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.connect(g); const len = 16 * 60 / Music.bpm / 4; [12, 19].forEach(iv => { const o = osc('sawtooth', mtof(root + iv), t, len, .035, f, 0, .3); o.detune.value = rand(-8, 8); }); }
}

