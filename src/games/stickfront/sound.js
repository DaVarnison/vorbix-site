// Music and sound effects. Files and credits live in public/arcade/stickfront/.
const LEVEL = { rifle: .55, shotgun: .6, boom: .9, rocket: .45, turn: .3, click: .35, 'step-grass': .3, 'step-snow': .35, 'step-hard': .25, spark: .3, bounce: .4, page: .5, hover: .22, open: .45, shut: .45, swing: .5, swing2: .3, cast: .4, cast2: .4, bell: .8, ding: .4, chapter: .7, wheel: .5, puff: .4 };
const ALSO = { throw: ['throw', 'swing', 'swing2'], spark: ['spark', 'cast', 'cast2'] }; // the same thing never sounds quite the same twice
let tune = .3, loud = 1, hush = .2, around = null, aroundName = '', base = '', ac, muted = false, song = null, songName = '';
const clips = {}, last = {};
try { muted = localStorage.getItem('arcade-muted') === '1'; } catch {}

export const setBase = (b) => { base = b; };
export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  try { localStorage.setItem('arcade-muted', v ? '1' : '0'); } catch {}
  for (const a of [song, around]) if (a) { a.muted = v; if (!v) a.play().catch(() => {}); }
}

/** From the settings screen, all 0 to 1. */
export function setLevels(music, effects, island = .6) { tune = music * .43; loud = effects; hush = island * .5; if (song) song.volume = tune; if (around) around.volume = hush; }

/** Browsers only allow sound after a click or key press, so call this from one. */
export function wake() {
  try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch { ac = null; }
  if (!muted) for (const a of [song, around]) if (a?.paused) a.play().catch(() => {});
}

export async function play(what) {
  const name = ALSO[what] ? ALSO[what][Math.floor(Math.random() * ALSO[what].length)] : what;
  if (muted || !ac || ac.state !== 'running' || ac.currentTime - (last[name] ?? -1) < .05) return;
  last[name] = ac.currentTime;
  try {
    clips[name] ??= fetch(`${base}sfx/${name}.mp3`).then((r) => { if (!r.ok) throw r; return r.arrayBuffer(); }).then((b) => ac.decodeAudioData(b));
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = await clips[name]; s.playbackRate.value = name.startsWith('step') || name === 'hurt' ? .9 + Math.random() * .2 : 1; g.gain.value = (LEVEL[name] ?? .5) * loud;
    s.connect(g).connect(ac.destination); s.start();
  } catch { /* a missing sound should never stop the game */ }
}

/** Turns one down over half a second instead of cutting it off. */
function fade(a) { if (!a) return; const from = a.volume, t0 = performance.now(), id = setInterval(() => { const q = 1 - (performance.now() - t0) / 500; if (q > 0) a.volume = from * q; else { clearInterval(id); a.pause(); a.removeAttribute('src'); } }, 40); }
const loop = (file, volume) => { const a = new Audio(`${base}${file}.mp3`); a.loop = true; a.volume = volume; a.muted = muted; a.play().catch(() => {}); return a; };

export function music(name) { if (name === songName) return; fade(song); songName = name; song = name ? loop(`music/${name}`, tune) : null; }
/** What you can hear of the island itself: birds, wind, a fire. Nothing on the menus. */
export function air(name = '') { if (name === aroundName) return; fade(around); aroundName = name; around = name ? loop(`air/${name}`, hush) : null; }

/** A tick when the mouse moves onto something you can press. */
export function touchy(root) { let on = null; root.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const b = e.target.closest?.('button:not(:disabled), a[href], input[type=range]'); if (b && b !== on && !b.matches('.sf-pad')) play('hover'); on = b; }); }
