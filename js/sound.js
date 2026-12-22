// Small sounds made on the spot, so there are no audio files to load.
import { randomInt } from './engine.js';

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
// "Your go" for the themes without their own instrument: springy hops, then a bright ding.
const ding = at => { tone(1047, at, .4, { gain: .13 }); tone(2094, at, .25, { gain: .04 }); };
const hops = (notes, step) => { notes.forEach((f, i) => tone(f * .8, i * step, .11, { type: 'triangle', gain: .16, to: f * 1.15 })); ding(notes.length * step + .02); };

// Opening lines of traditional (public domain) carols on small bells: [note, beats], seconds per beat, closing chord.
const N = { c: 523, d: 587, e: 659, f: 698, g: 784, a: 880, b: 988, C: 1047, D: 1175, E: 1319, F: 1397, G: 1568 };
const C_CHORD = [262, 392], F_CHORD = [349, 523];
const jingleBells = () => jingle([['E', 1], ['E', 1], ['E', 2], ['E', 1], ['G', 1], ['C', 1.5], ['D', .5], ['E', 2]], .125, C_CHORD);
const weWishYou = () => jingle([['g', 1.5], ['C', 1.5], ['C', .75], ['D', .75], ['C', .75], ['b', .75], ['a', 1.5], ['a', 1.5]], .12, F_CHORD);
const joyToTheWorld = () => jingle([['C', 2], ['b', 1.5], ['a', .5], ['g', 3], ['f', 1], ['e', 2], ['d', 2], ['c', 2]], .09, C_CHORD);
const deckTheHalls = () => jingle([['G', 1.5], ['F', .5], ['E', 1], ['D', 1], ['C', 1], ['D', 1], ['E', 1], ['C', 1]], .125, C_CHORD);
const goodKing = () => jingle([['C', 1], ['C', 1], ['C', 1], ['D', 1], ['C', 1], ['C', 1], ['g', 2]], .14, C_CHORD);
const christmasTree = () => jingle([['g', 1], ['C', 1.5], ['C', .5], ['C', 2], ['D', 1], ['E', 1.5], ['E', .5], ['E', 2]], .11, C_CHORD);
function jingle(notes, beat, close) {
  let at = 0;
  for (const [n, beats] of notes) { bell(N[n], at); at += beats * beat; }
  for (let t = 0; t < at; t += 2 * beat) shake(t, .035); // bells keep time underneath
  const end = at - notes.at(-1)[1] * beat;
  C_CHORD.forEach(f => tone(f, 0, .5, { gain: .05 })); // warm chord to open and close
  close.forEach(f => tone(f, end, .6, { gain: .06 }));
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
const elf = (notes, light) => {
  notes.forEach(n => flute(...n));
  [2349, 2960, 3520].forEach((f, i) => tone(f, light + i * .07, .3, { gain: .025 }));
};
const elfFlourish = () => elf([[587, 0, .1], [740, .09, .1], [880, .18, .1], [1175, .27, .15], [988, .41, .1], [1175, .5, .42]], .56);
const elfSkip = () => elf([[880, 0, .09], [1175, .1, .13], [880, .25, .09], [988, .35, .13], [740, .5, .09], [880, .6, .36]], .64); // a skipping dance step
const elfCall = () => elf([[587, 0, .26], [880, .25, .2], [784, .44, .1], [740, .53, .1], [880, .62, .4]], .68);                    // a longer, dreamier call
// Castle: a short horn call over a drum.
function horn(f, at, length, gain = .1) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), low = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.value = f;
  low.type = 'lowpass'; low.frequency.setValueAtTime(f * 1.5, t); low.frequency.linearRampToValueAtTime(f * 4, t + .05);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .03); g.gain.setValueAtTime(gain, t + length * .65); g.gain.linearRampToValueAtTime(0, t + length);
  o.connect(low).connect(g).connect(ctx.destination); o.start(t); o.stop(t + length);
}
const drum = (at, gain = .3) => { tone(130, at, .2, { gain, to: 55 }); brush(at, .03, 500, 300, gain * .5); };
const chord = (notes, at, length) => notes.forEach((f, i) => horn(f, at, length, i ? .06 : .1));
const castleCall = () => { horn(392, 0, .12); horn(392, .14, .1); horn(392, .25, .1); chord([523, 330, 262], .36, .5); drum(0); drum(.36); };
const castleRise = () => { horn(262, 0, .13); horn(330, .13, .13); horn(392, .26, .13); chord([523, 392, 330], .4, .5); drum(0); drum(.26, .2); drum(.4); };
const castleMarch = () => { drum(0); drum(.13, .18); drum(.22, .2); chord([392, 294], .32, .14); chord([392, 294], .48, .1); chord([440, 349, 262], .6, .42); drum(.32); drum(.6); };

// Three versions per theme, so passing the device doesn't get repetitive
const HOPS = [() => hops([392, 523, 659], .1), () => hops([659, 440, 587], .1), () => hops([392, 392, 523, 784], .08)];
const TURN = {
  christmas: [jingleBells, weWishYou, joyToTheWorld],
  snow: [deckTheHalls, goodKing, christmasTree],
  forest: [elfFlourish, elfSkip, elfCall],
  castle: [castleCall, castleRise, castleMarch],
};
let lastTurn = null;
function turnTune(theme) {
  const choices = (TURN[theme] || HOPS).filter(f => f !== lastTurn); // random, but never the same one twice running
  lastTurn = choices[randomInt(choices.length)];
  lastTurn();
}

const SOUNDS = {
  flip: () => tone(520, 0, .09, { type: 'triangle', to: 880 }),
  draw: theme => { card(); if (FESTIVE.includes(theme)) chime(); },
  place: () => { tone(190, 0, .12, { type: 'triangle', gain: .22, to: 110 }); tone(700, .01, .05, { gain: .05 }); },
  column: () => tune([523, 659, 784, 1047], .08, { gain: .13 }),
  turn: turnTune,
  round: () => tune([392, 494, 587], .13, { type: 'triangle' }),
  win: () => tune([523, 659, 784, 1047, 784, 1047, 1319], .13, { type: 'triangle', gain: .15 }),
};
export function sound(name, on, theme) {
  if (!on) return;
  try { ctx ||= new AudioContext(); ctx.resume(); SOUNDS[name](theme); } catch { /* no audio available */ }
}
