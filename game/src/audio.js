// audio.js — tiny WebAudio harbour sounds, no files, offline.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* silent harbour */ }
}
export const sfx = {
  ring:   () => { tone(880, 0.18, 'triangle', 0.10); tone(1320, 0.24, 'sine', 0.06); },
  smudge: () => tone(160, 0.22, 'sawtooth', 0.05, -70),
  hint:   () => tone(520, 0.3, 'sine', 0.07, 240),
  bell:   () => { tone(660, 0.7, 'sine', 0.09); tone(990, 0.5, 'sine', 0.04); },
  ground: () => { tone(90, 0.8, 'sawtooth', 0.14, -45); tone(55, 1.0, 'square', 0.08, -20); },
  win:    () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'triangle', 0.09), i * 160)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'triangle', 0.09), i * 200)),
};
