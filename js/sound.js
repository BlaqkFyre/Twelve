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
// Festive touches: a soft sleigh-bell shake, and one clean bell note.
const shake = (at, gain = .05) => brush(at, .06, 7000, 8500, gain);
const bell = (f, at, gain = .11) => { tone(f, at, .5, { gain }); tone(f * 2, at, .22, { gain: gain * .22 }); };
const chime = () => { shake(.12); bell(1568, .12, .05); bell(2093, .2, .05); };
const FESTIVE = ['christmas', 'snow'];
const tune = (notes, step, opts) => notes.forEach((f, i) => tone(f, i * step, .4, opts));
// "Your go": three springy hops up and a bright ding.
const hop = () => {
  [392, 523, 659].forEach((f, i) => tone(f * .8, i * .1, .11, { type: 'triangle', gain: .16, to: f * 1.15 }));
  tone(1047, .32, .4, { gain: .13 }); tone(2094, .32, .25, { gain: .04 });
};
// Opening notes of two traditional (public domain) carols, as [note, beats], played on small bells.
const N = { C: 1047, D: 1175, E: 1319, F: 1397, G: 1568 };
const JINGLES = {
  christmas: [['E', 1], ['E', 1], ['E', 2], ['E', 1], ['G', 1], ['C', 1.5], ['D', .5], ['E', 2]], // Jingle Bells
  snow: [['G', 1.5], ['F', .5], ['E', 1], ['D', 1], ['C', 1], ['D', 1], ['E', 1], ['C', 1]],   // Deck the Halls
};
function jingle(notes) {
  const beat = .125;
  let at = 0;
  for (const [n, beats] of notes) { bell(N[n], at); at += beats * beat; }
  for (let b = 0; b * beat < at; b += 2) shake(b * beat, .035); // bells keep time underneath
  const end = at - notes.at(-1)[1] * beat;
  [262, 392].forEach(f => { tone(f, 0, .5, { gain: .05 }); tone(f, end, .6, { gain: .06 }); }); // warm chord to open and close
}

// Forest: a quick elven flute flourish with a sprinkle of light at the end.
function flute(f, at, length, gain = .12) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(), wob = ctx.createOscillator(), depth = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .03);
  wob.frequency.value = 6; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(f * .008, t + length);
  wob.connect(depth).connect(o.frequency);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .025); g.gain.setValueAtTime(gain, t + length * .6); g.gain.linearRampToValueAtTime(0, t + length);
  o.connect(g).connect(ctx.destination); o.start(t); wob.start(t); o.stop(t + length); wob.stop(t + length);
  brush(at, Math.min(length, .08), f * 2, f * 2.5, .03); // a little breath
}
function elf() {
  [[587, 0, .1], [740, .09, .1], [880, .18, .1], [1175, .27, .15], [988, .41, .1], [1175, .5, .42]].forEach(n => flute(...n));
  [2349, 2960, 3520].forEach((f, i) => tone(f, .56 + i * .07, .3, { gain: .025 }));
}

// Castle: a short horn call over a drum.
function horn(f, at, length, gain = .1) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), low = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = f;
  low.type = 'lowpass'; low.frequency.setValueAtTime(f * 1.5, t); low.frequency.linearRampToValueAtTime(f * 4, t + .05);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .03); g.gain.setValueAtTime(gain, t + length * .65); g.gain.linearRampToValueAtTime(0, t + length);
  o.connect(low).connect(g).connect(ctx.destination); o.start(t); o.stop(t + length);
}
const drum = (at, gain = .3) => { tone(130, at, .2, { gain, to: 55 }); brush(at, .03, 500, 300, gain * .5); };
function castle() {
  [[392, 0, .12], [392, .14, .1], [392, .25, .1], [523, .36, .5]].forEach(([f, at, len]) => horn(f, at, len));
  horn(330, .36, .5, .06); horn(262, .36, .5, .06);
  drum(0); drum(.36);
}

const TURN = { christmas: () => jingle(JINGLES.christmas), snow: () => jingle(JINGLES.snow), forest: elf, castle };
const SOUNDS = {
  flip: () => tone(520, 0, .09, { type: 'triangle', to: 880 }),
  draw: theme => { card(); if (FESTIVE.includes(theme)) chime(); },
  place: () => { tone(190, 0, .12, { type: 'triangle', gain: .22, to: 110 }); tone(700, .01, .05, { gain: .05 }); },
  column: () => tune([523, 659, 784, 1047], .08, { gain: .13 }),
  turn: theme => (TURN[theme] || hop)(),
  round: () => tune([392, 494, 587], .13, { type: 'triangle' }),
  win: () => tune([523, 659, 784, 1047, 784, 1047, 1319], .13, { type: 'triangle', gain: .15 }),
};
export function sound(name, on, theme) {
  if (!on) return;
  try { ctx ||= new AudioContext(); ctx.resume(); SOUNDS[name](theme); } catch { /* no audio available */ }
}
