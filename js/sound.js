// Small sounds made on the spot, so there are no audio files to load.
let ctx = null;
function tone(freq, at, length, { type = 'sine', gain = .12, to } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + length);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + length + .02);
}
const tune = (notes, step, opts) => notes.forEach((f, i) => tone(f, i * step, .4, opts));
const SOUNDS = {
  flip: () => tone(520, 0, .09, { type: 'triangle', to: 880 }),
  draw: () => tone(300, 0, .1, { type: 'triangle', to: 460 }),
  place: () => { tone(190, 0, .12, { type: 'triangle', gain: .22, to: 110 }); tone(700, .01, .05, { gain: .05 }); },
  column: () => tune([523, 659, 784, 1047], .08, { gain: .13 }),
  turn: () => tune([660, 880], .12, { gain: .09 }),
  round: () => tune([392, 494, 587], .13, { type: 'triangle' }),
  win: () => tune([523, 659, 784, 1047, 784, 1047, 1319], .13, { type: 'triangle', gain: .15 }),
};
export function sound(name, on) {
  if (!on) return;
  try { ctx ||= new AudioContext(); ctx.resume(); SOUNDS[name](); } catch { /* no audio available */ }
}
