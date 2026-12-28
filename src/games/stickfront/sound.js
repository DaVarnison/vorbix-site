// Small synthesized sound effects, so there are no audio files to load.
let ac, out, noise, muted = false;
const last = {};
try { muted = localStorage.getItem('arcade-muted') === '1'; } catch {}

export const isMuted = () => muted;
export function setMuted(v) { muted = v; try { localStorage.setItem('arcade-muted', v ? '1' : '0'); } catch {} }

/** Browsers only allow sound after a click or key press, so call this from one. */
export function wake() {
  try {
    if (!ac) {
      ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0.3; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
  } catch { ac = null; }
}
function tone(f0, f1, len, vol, type = 'triangle', at = 0) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
function hiss(freq, len, vol) {
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len);
}
const FX = {
  hit: () => { hiss(1800, .07, .5); tone(260, 120, .07, .18, 'square'); },
  swing: () => hiss(2600, .09, .12),
  arrow: () => hiss(3800, .08, .16),
  bomb: () => tone(300, 520, .12, .12),
  boom: () => { hiss(240, .4, 1.4); tone(120, 38, .4, .8); },
  slam: () => { hiss(180, .2, 1); tone(100, 45, .2, .6); },
  keep: () => hiss(520, .1, .45),
  coin: () => { tone(980, 990, .06, .1, 'square'); tone(1470, 1480, .1, .1, 'square', .06); },
  die: () => tone(330, 90, .22, .2, 'sawtooth'),
  flag: () => [523, 659, 784].forEach((f, i) => tone(f, f, .16, .22, 'triangle', i * .09)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .3, .3, 'triangle', i * .14)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, f * .97, .36, .3, 'triangle', i * .2)),
};
export function play(name) {
  if (muted || !ac || ac.state !== 'running' || !FX[name]) return;
  if (ac.currentTime - (last[name] ?? -1) < 0.06) return;
  last[name] = ac.currentTime; FX[name]();
}
