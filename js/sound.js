// Small sounds made on the spot, so there are no audio files to load.
let ctx = null;
function tone(freq, at, length, { type = 'sine', gain = .12, to } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + length);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + length + .02);
}
// A card sliding off the pile: a short brush of filtered noise, then a light snap.
function brush(at, length, from, to, gain) {
  const t = ctx.currentTime + at, n = Math.ceil(ctx.sampleRate * length), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = .9;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + length * .35); g.gain.exponentialRampToValueAtTime(.0001, t + length);
  src.connect(f).connect(g).connect(ctx.destination); src.start(t);
}
const card = () => { brush(0, .15, 1400, 4200, .34); brush(.13, .035, 3200, 1800, .5); };
// Sleigh bells: a few high, slightly clashing notes, shaken twice.
const bells = () => [.05, .17].forEach((at, k) => [2093, 2637, 3322, 4186].forEach((f, i) => tone(f * (1 + i * .004), at + i * .006, .32, { gain: (k ? .022 : .032) })));
const FESTIVE = ['christmas', 'snow'];
const tune = (notes, step, opts) => notes.forEach((f, i) => tone(f, i * step, .4, opts));
const SOUNDS = {
  flip: () => tone(520, 0, .09, { type: 'triangle', to: 880 }),
  draw: theme => { card(); if (FESTIVE.includes(theme)) bells(); },
  place: () => { tone(190, 0, .12, { type: 'triangle', gain: .22, to: 110 }); tone(700, .01, .05, { gain: .05 }); },
  column: () => tune([523, 659, 784, 1047], .08, { gain: .13 }),
  turn: () => tune([660, 880], .12, { gain: .09 }),
  round: () => tune([392, 494, 587], .13, { type: 'triangle' }),
  win: () => tune([523, 659, 784, 1047, 784, 1047, 1319], .13, { type: 'triangle', gain: .15 }),
};
export function sound(name, on, theme) {
  if (!on) return;
  try { ctx ||= new AudioContext(); ctx.resume(); SOUNDS[name](theme); } catch { /* no audio available */ }
}
