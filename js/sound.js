// Alle Klänge werden live erzeugt, es gibt keine Audiodateien.
let ac, fx, mu, noise, timer, next = 0, step = 0;
export const opts = { sound: true, music: true };
const f = n => 440 * 2 ** ((n - 69) / 12);
const PENTA = [0, 2, 4, 7, 9];

export function unlock() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination);
    fx = ac.createGain(); mu = ac.createGain(); fx.connect(comp); mu.connect(comp);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    apply();
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  timer ??= setInterval(music, 120);
}
export function apply() { if (!ac) return; fx.gain.value = opts.sound ? .8 : 0; mu.gain.setTargetAtTime(opts.music ? .32 : 0, ac.currentTime, .15); }
export function sleep(on) { if (ac) on ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); }

function tone(out, freq, t, len, vol, type = 'sine', to) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len * .7);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
}
function hiss(t, len, vol, freq, to) {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.Q.value = .8;
  b.frequency.setValueAtTime(freq, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(b).connect(g).connect(fx); s.start(t, Math.random() * .4); s.stop(t + len);
}
const ready = () => ac && ac.state === 'running' && opts.sound;
const marimba = (out, n, t, v) => { tone(out, f(n), t, .55, v); tone(out, f(n) * 4, t, .12, v * .3); };

export const sfx = {
  drop() { if (ready()) tone(fx, 520, ac.currentTime, .12, .16, 'sine', 300); },
  splash(k) { if (ready()) { hiss(ac.currentTime, .22 + k * .2, .1 + k * .14, 1700 - k * 700, 500); tone(fx, 260 - k * 100, ac.currentTime, .16, .2, 'sine', 620 - k * 260); } },
  merge(t, combo) {
    if (!ready()) return; const n = ac.currentTime, base = 79 - t * 2, i = Math.min(combo, 9);
    tone(fx, 150 + (10 - t) * 34, n, .17, .42, 'sine', 420 + (10 - t) * 90);
    marimba(fx, base - base % 12 + PENTA[i % 5] + 12 * Math.floor(i / 5), n + .04, .3);
    if (t > 5) [0, 4, 7, 12].forEach((k, j) => marimba(fx, 60 + k, n + .08 + j * .07, .24));
  },
  star() { if (ready()) [72, 76, 79, 84, 88].forEach((k, j) => marimba(fx, k, ac.currentTime + j * .075, .26)); },
  wave() { if (ready()) { hiss(ac.currentTime, 1.3, .4, 300, 1500); hiss(ac.currentTime + .4, 1, .22, 1500, 300); } },
  pop() { if (ready()) tone(fx, 420 + Math.random() * 300, ac.currentTime, .09, .22, 'sine', 1100); },
  no() { if (ready()) { tone(fx, 220, ac.currentTime, .12, .2, 'triangle'); tone(fx, 180, ac.currentTime + .1, .16, .2, 'triangle'); } },
  over() { if (ready()) [67, 64, 60, 55].forEach((k, j) => marimba(fx, k, ac.currentTime + j * .17, .32)); },
};

// Kleine Strandmusik: gezupfte Akkorde und eine Marimba-Melodie
const CH = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]];
const MEL = [76, 0, 79, 0, 0, 76, 74, 0, 72, 0, 0, 76, 0, 74, 0, 0, 77, 0, 0, 76, 0, 72, 0, 69, 71, 0, 74, 0, 79, 0, 0, 0,
  84, 0, 0, 79, 0, 76, 0, 79, 81, 0, 0, 76, 0, 0, 72, 0, 77, 0, 81, 0, 0, 79, 77, 0, 74, 0, 0, 71, 0, 74, 0, 0];
function music() {
  if (!ac || ac.state !== 'running' || !opts.music) { next = 0; return; }
  if (next < ac.currentTime) next = ac.currentTime + .05;
  while (next < ac.currentTime + .35) {
    const s8 = step % 8, ch = CH[Math.floor(step / 8) % 4], sw = step % 2 ? .035 : 0;
    if ([0, 3, 4, 6].includes(s8)) ch.forEach((n, i) => tone(mu, f(n), next + sw + i * .013, .4, s8 ? .1 : .15, 'triangle'));
    if (s8 === 0 || s8 === 4) tone(mu, f(ch[s8 ? 2 : 0] - 24), next, .5, .34);
    const m = MEL[step % 64]; if (m && Math.floor(step / 64) % 3 !== 2) marimba(mu, m, next + sw, .2);
    next += .27; step++;
  }
}
