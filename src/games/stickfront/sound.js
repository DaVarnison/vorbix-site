// Music and sound effects. Files and credits live in public/arcade/stickfront/.
const LEVEL = { rifle: .55, shotgun: .6, boom: .9, rocket: .45, turn: .3, click: .35, 'step-grass': .3, 'step-snow': .35, 'step-hard': .25, spark: .3, bounce: .4, page: .5 };
let tune = .3, loud = 1, base = '', ac, muted = false, song = null, songName = '';
const clips = {}, last = {};
try { muted = localStorage.getItem('arcade-muted') === '1'; } catch {}

export const setBase = (b) => { base = b; };
export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  try { localStorage.setItem('arcade-muted', v ? '1' : '0'); } catch {}
  if (song) { song.muted = v; if (!v) song.play().catch(() => {}); }
}

/** From the settings screen, both 0 to 1. */
export function setLevels(music, effects) { tune = music * .43; loud = effects; if (song) song.volume = tune; }

/** Browsers only allow sound after a click or key press, so call this from one. */
export function wake() {
  try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch { ac = null; }
  if (song?.paused && !muted) song.play().catch(() => {});
}

export async function play(name) {
  if (muted || !ac || ac.state !== 'running' || ac.currentTime - (last[name] ?? -1) < .05) return;
  last[name] = ac.currentTime;
  try {
    clips[name] ??= fetch(`${base}sfx/${name}.mp3`).then((r) => { if (!r.ok) throw r; return r.arrayBuffer(); }).then((b) => ac.decodeAudioData(b));
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = await clips[name]; s.playbackRate.value = name.startsWith('step') || name === 'hurt' ? .9 + Math.random() * .2 : 1; g.gain.value = (LEVEL[name] ?? .5) * loud;
    s.connect(g).connect(ac.destination); s.start();
  } catch { /* a missing sound should never stop the game */ }
}

export function music(name) {
  if (name === songName) return;
  song?.pause(); songName = name; song = null;
  if (!name) return;
  song = new Audio(`${base}music/${name}.mp3`); song.loop = true; song.volume = tune; song.muted = muted;
  song.play().catch(() => {});
}
