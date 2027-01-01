// Small sounds made on the spot, so the only audio files to load are short recordings of voices, instruments and a few everyday noises.
import { randomInt } from './engine.js';

let ctx = null, out = null, master = null, volume = 1; // out: what's playing goes here, already at its own volume
// Everything leaves through one limiter, so sounds that overlap never crackle
function mainOut() {
  if (!master) { master = ctx.createDynamicsCompressor(); master.threshold.value = -5; master.knee.value = 3; master.ratio.value = 14; master.attack.value = .002; master.release.value = .14; master.connect(ctx.destination); }
  return master;
}
const speaker = () => out || mainOut();
function through(node, times, play) { const g = ctx.createGain(), was = out; g.gain.value = times; g.connect(node); out = g; try { play(); } finally { out = was; } }
function tone(freq, at, length, { type = 'sine', gain = .12, to } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + length);
  o.connect(g).connect(speaker()); o.start(t); o.stop(t + length + .02);
}
// A card sliding off the pile: a short brush of filtered noise, then a light snap.
function brush(at, length, from, to, gain) {
  const t = ctx.currentTime + at, n = Math.ceil(ctx.sampleRate * length), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.Q.value = .9;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + length);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + length * .35); g.gain.exponentialRampToValueAtTime(.0001, t + length);
  src.connect(f).connect(g).connect(speaker()); src.start(t);
}
const card = () => { brush(0, .29, 1100, 4400, .36); brush(.25, .035, 3200, 1800, .5); tone(300, .255, .05, { type: 'triangle', gain: .2, to: 190 }); };
// Festive touches: a soft sleigh-bell shake, and one clean bell note.
const shake = (at, gain = .05) => brush(at, .06, 7000, 8500, gain);
const bell = (f, at, gain = .11) => { tone(f, at, .5, { gain }); tone(f * 2, at, .22, { gain: gain * .22 }); };
const chime = () => { shake(.12); bell(1568, .12, .05); bell(2093, .2, .05); };
const FESTIVE = ['christmas', 'snow'];
const tune = (notes, step, opts) => notes.forEach((f, i) => tone(f, i * step, .4, opts));
const ding = at => { tone(1047, at, .4, { gain: .13 }); tone(2094, at, .25, { gain: .04 }); };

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
  o.connect(g).connect(speaker()); o.start(t); wob.start(t); o.stop(t + length); wob.stop(t + length);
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
  o.connect(low).connect(g).connect(speaker()); o.start(t); o.stop(t + length);
}
const drum = (at, gain = .3) => { tone(130, at, .2, { gain, to: 55 }); brush(at, .03, 500, 300, gain * .5); };
const chord = (notes, at, length) => notes.forEach((f, i) => horn(f, at, length, i ? .06 : .1));
const castleCall = () => { horn(392, 0, .12); horn(392, .14, .1); horn(392, .25, .1); chord([523, 330, 262], .36, .5); drum(0); drum(.36); };
const castleRise = () => { horn(262, 0, .13); horn(330, .13, .13); horn(392, .26, .13); chord([523, 392, 330], .4, .5); drum(0); drum(.26, .2); drum(.4); };
const castleMarch = () => { drum(0); drum(.13, .18); drum(.22, .2); chord([392, 294], .32, .14); chord([392, 294], .48, .1); chord([440, 349, 262], .6, .42); drum(.32); drum(.6); };


// Electronic voices for the neon, space and sea tunes: a filtered synth note, and an echo that fades away.
function synth(f, at, length, { type = 'sawtooth', gain = .08, open = 6, to, slide = length } = {}) {
  const t = ctx.currentTime + at, low = ctx.createBiquadFilter(), g = ctx.createGain();
  low.type = 'lowpass'; low.Q.value = 5;
  low.frequency.setValueAtTime(f * open, t); low.frequency.exponentialRampToValueAtTime(f * 1.2, t + length);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + length);
  low.connect(g).connect(speaker());
  for (const detune of [-7, 7]) { // two slightly different copies sound wider than one
    const o = ctx.createOscillator();
    o.type = type; o.detune.value = detune; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + slide);
    o.connect(low); o.start(t); o.stop(t + length + .02);
  }
}
const echo = (play, gap, times = 3) => { for (let i = 0; i < times; i++) play(i * gap, .45 ** i); };

// Neon: late-night synths. A running arpeggio, a bass drop into a chord, and an arcade "level up".
const kick = (at, gain = .3) => tone(150, at, .16, { gain, to: 45 });
const neonDrive = () => { // two bars down the strip: the run climbs, lifts a step, and opens into the chord
  [[220, 330, 440, 523, 659, 880], [262, 392, 523, 587, 784, 1047]].forEach((run, bar) => run.forEach((f, i) => synth(f, (bar * 6 + i) * .09, .22, { gain: .075, open: 5 + i })));
  [0, .36, .72, 1.08].forEach(at => kick(at, .24)); [110, 131].forEach((f, bar) => synth(f, bar * .54, .5, { gain: .05, open: 5 }));
  [440, 523, 659, 880].forEach(f => synth(f, 1.08, .95, { gain: .045, open: 7 })); echo((at, v) => synth(1319, 1.2 + at, .2, { gain: .035 * v, open: 4 }), .18);
};
const neonDrop = () => { synth(440, 0, .42, { gain: .1, to: 55, slide: .34 }); kick(.42, .36); [174, 349, 440, 523].forEach(f => synth(f, .42, .2, { gain: .05, open: 8 })); [196, 392, 494, 587].forEach(f => synth(f, .66, .5, { gain: .05, open: 8 })); kick(.66, .3); };
const neonArcade = () => { [659, 784, 988, 784, 1175].forEach((f, i) => synth(f, i * .07, .09, { type: 'square', gain: .06, open: 4 })); echo((at, v) => synth(1319, .38 + at, .2, { type: 'square', gain: .05 * v, open: 4 }), .13, 4); synth(165, .38, .5, { gain: .09 }); };

// Space: a countdown and lift-off, a radio call from orbit, and a slow drift among the stars.
const blip = (f, at, length = .09, gain = .2) => tone(f, at, length, { type: 'triangle', gain });
const liftOff = () => { [0, .17, .34].forEach(at => blip(660, at)); brush(.46, .75, 220, 2600, .5); synth(110, .46, .75, { gain: .14, to: 660 }); echo((at, v) => tone(1320, 1.1 + at, .3, { gain: .16 * v }), .12); };
const radioCall = () => { brush(0, .07, 2200, 2600, .25); [[988, .06], [1319, .15], [1175, .24], [1568, .33]].forEach(([f, at]) => blip(f, at, .08)); brush(.44, .06, 2400, 2000, .22); tone(1760, .56, .22, { gain: .15 }); tone(1397, .8, .3, { gain: .15 }); };
const stardust = () => { [294, 440, 659, 831, 1109].forEach((f, i) => echo((at, v) => tone(f, i * .12 + at, .45, { gain: .12 * v }), .19)); tone(147, 0, 1, { gain: .09, to: 220 }); };

// Sea: a harp sweep in the palace, a whale saying hello, and bubbles dancing on a coral marimba.
const bubble = (f, at, gain = .09) => tone(f, at, .075, { gain, to: f * 2.1 });
const pluck = (f, at, gain = .1) => { tone(f, at, .6, { type: 'triangle', gain }); tone(f * 3, at, .12, { gain: gain * .15 }); };
const marimba = (f, at) => { tone(f, at, .26, { gain: .17 }); tone(f * 4, at, .06, { gain: .04 }); };
const pearlHarp = () => { [349, 392, 466, 523, 587, 698, 784, 932, 1047].forEach((f, i) => pluck(f, i * .055, .08)); pluck(1397, .56, .09); pluck(698, .56, .07); [900, 1150].forEach((f, i) => bubble(f, .72 + i * .09, .05)); };
const whaleHello = () => { flute(196, 0, .5, .15); tone(196, .38, .42, { gain: .13, to: 415 }); tone(415, .76, .5, { gain: .12, to: 277 }); [620, 840, 1100].forEach((f, i) => bubble(f, .95 + i * .08, .06)); };
const bubbleDance = () => { [[392, 0], [523, .13], [440, .26], [587, .39], [523, .58], [784, .71]].forEach(n => marimba(...n)); [700, 950, 800, 1200].forEach((f, i) => bubble(f, .07 + i * .2, .06)); };

// Stadium sounds. Played through a big echoey space, with a crowd made of many voices rather than plain noise.
let room = null;
function inStadium(play) {
  if (!room) {
    const n = Math.ceil(ctx.sampleRate * 1.1), buf = ctx.createBuffer(2, n, ctx.sampleRate), hall = ctx.createConvolver(), wet = ctx.createGain();
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
    room = ctx.createGain(); hall.buffer = buf; wet.gain.value = .45;
    room.connect(mainOut()); room.connect(hall).connect(wet).connect(mainOut());
  }
  through(room, volume, play);
}
// A crowd calling out one vowel together. The two formants shape the vowel; rise is how quickly it swells.
function voices(at, length, formants, { gain = .3, rise = .06, low = 120, high = 340, glide = 1.08, people = 16 } = {}) {
  const t = ctx.currentTime + at, g = ctx.createGain(), mix = ctx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + rise); g.gain.setValueAtTime(gain, t + Math.max(rise, length * .55)); g.gain.linearRampToValueAtTime(0, t + length);
  formants.forEach((f, i) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 3.5; const v = ctx.createGain(); v.gain.value = 1 / (i + 1); mix.connect(b).connect(v).connect(g); });
  g.connect(speaker());
  for (let i = 0; i < people; i++) { // everyone at their own pitch, starting a hair apart
    const o = ctx.createOscillator(), v = ctx.createGain(), f = low * (high / low) ** ((i * 7 % people) / people), late = (i * 5 % 9) * .006;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .94, t); o.frequency.linearRampToValueAtTime(f * glide, t + length * .5); o.frequency.linearRampToValueAtTime(f * .96, t + length);
    v.gain.value = 1.6 / people; o.connect(v).connect(mix); o.start(t + late); o.stop(t + length + .02);
  }
}
const roar = (at, length, gain = .5) => { voices(at, length, [720, 1180], { gain, rise: length * .3, glide: 1.22, people: 20 }); brush(at, length, 650, 1300, gain * .55); brush(at + .04, length, 1700, 2600, gain * .22); };
const thud = (at, gain = .35) => { tone(170, at, .13, { gain, to: 60 }); brush(at, .04, 900, 400, gain); };
const boom = (at, gain = .5) => { tone(105, at, .26, { gain, to: 42 }); tone(210, at, .08, { gain: gain * .4, to: 90 }); brush(at, .03, 700, 300, gain * .5); };
const claps = (at, gain = .5) => [0, .009, .021, .034].forEach((late, i) => brush(at + late, .045, 1300 + i * 260, 1000 + i * 120, gain * (1 - i * .17))); // a crowd never claps quite together
function whistle(at, length, gain = .12) { // the pea inside makes it warble
  const t = ctx.currentTime + at, pea = ctx.createOscillator(), depth = ctx.createGain(), g = ctx.createGain();
  pea.frequency.value = 42; depth.gain.value = 130; pea.connect(depth);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .015); g.gain.setValueAtTime(gain, t + length - .03); g.gain.linearRampToValueAtTime(0, t + length);
  g.connect(speaker()); pea.start(t); pea.stop(t + length);
  for (const f of [2280, 2710]) { const o = ctx.createOscillator(), v = ctx.createGain(); v.gain.value = .55; o.frequency.value = f; depth.connect(o.frequency); o.connect(v).connect(g); o.start(t); o.stop(t + length); }
  brush(at, length, 2300, 2600, gain * .7);
}

// Footy: a goal, the umpire's whistle and centre bounce, and the crows with their cheer squad.
function hooter(at, length, gain = .16) { // the ground's siren: a few sour notes at once, flat out
  const t = ctx.currentTime + at, low = ctx.createBiquadFilter(), g = ctx.createGain();
  low.type = 'lowpass'; low.frequency.value = 1900; low.Q.value = 2;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .05); g.gain.setValueAtTime(gain, t + length - .09); g.gain.linearRampToValueAtTime(0, t + length);
  low.connect(g).connect(speaker());
  for (const f of [277, 279.5, 349, 415]) { const o = ctx.createOscillator(), v = ctx.createGain(); v.gain.value = .4; o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .8, t); o.frequency.exponentialRampToValueAtTime(f, t + .09); o.frequency.setValueAtTime(f, t + length - .1); o.frequency.exponentialRampToValueAtTime(f * .86, t + length); o.connect(v).connect(low); o.start(t); o.stop(t + length); }
}
function caw(at, f = 540, length = .27, gain = .5) { // a falling, rattling croak
  const t = ctx.currentTime + at, o = ctx.createOscillator(), rattle = ctx.createOscillator(), depth = ctx.createGain(), am = ctx.createGain(), g = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .85, t); o.frequency.linearRampToValueAtTime(f * 1.08, t + length * .2); o.frequency.linearRampToValueAtTime(f * .74, t + length);
  rattle.type = 'square'; rattle.frequency.value = 72; depth.gain.value = .4; am.gain.value = .6; rattle.connect(depth).connect(am.gain);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .025); g.gain.setValueAtTime(gain, t + length * .6); g.gain.linearRampToValueAtTime(0, t + length);
  o.connect(am);
  for (const [freq, q] of [[1150, 4], [1900, 5]]) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = q; am.connect(b).connect(g); }
  g.connect(speaker()); [o, rattle].forEach(x => { x.start(t); x.stop(t + length); });
  brush(at, length, 1700, 1100, gain * .25);
}
const goal = () => clip('footy-goal', 0, .8) || inStadium(() => { boom(0, .38); brush(0, .05, 1600, 700, .4); [.1, .19, .28, .37].forEach((at, i) => brush(at, .06, 900, 1500, .2 - i * .035)); roar(.36, 1.15, .95); [.8, .98, 1.16].forEach(at => claps(at, .35)); });
const ballUp = () => clip('footy-bounce', 0, .8) || inStadium(() => { whistle(0, .12); whistle(.18, .34); boom(.68, .45); thud(.7, .3); roar(.76, .75, .5); });
const cheerSquad = () => (clip('footy-raven', 0, .6) && clip('footy-song', .85, .8)) || inStadium(() => { caw(0); caw(.3, 500, .3); [.68, .86, 1.04, 1.13, 1.22].forEach(at => { claps(at, .5); thud(at, .16); }); voices(1.36, .26, [560, 980], { gain: .55 }); });

// Gridiron: a runner meets a big hit, the snap, and the crowd chanting for its defence.
const snare = (at, gain = .3) => { brush(at, .075, 2600, 1900, gain); tone(210, at, .05, { type: 'triangle', gain: gain * .4, to: 160 }); };
const brass = (notes, at, length) => { notes.forEach((f, i) => { horn(f, at, length, i ? .06 : .09); horn(f * 1.004, at + .008, length, .04); }); };
const bigHit = () => clip('grid-hit', 0, .8) || inStadium(() => { [0, .13, .24, .33, .41].forEach((at, i) => brush(at, .04, 1400, 700, .15 + i * .06)); boom(.5, .6); thud(.5, .5); brush(.5, .08, 2400, 700, .8); tone(190, .5, .25, { type: 'triangle', gain: .5, to: 60 }); voices(.62, .7, [480, 820], { gain: .8, rise: .08, low: 100, high: 240, glide: .85, people: 20 }); });
const snap = () => clip('grid-snap', 0, .8) || inStadium(() => { [0, .24].forEach(at => voices(at, .12, [620, 1080], { gain: .75, rise: .012, low: 105, high: 150, glide: .92, people: 4 })); brush(.44, .1, 600, 1600, .2); boom(.55, .5); [.55, .59, .66].forEach((at, i) => { brush(at, .05, 2100 - i * 300, 900, .5); tone(330 - i * 60, at, .06, { type: 'square', gain: .05, to: 140 }); }); roar(.62, .85, .75); whistle(1.05, .22, .09); });
const defence = () => clip('grid-drums', 0, .8) || inStadium(() => { voices(0, .24, [330, 2250], { gain: .8, rise: .03 }); boom(0, .35); voices(.29, .32, [580, 1750], { gain: .7, rise: .03, glide: .98 }); boom(.29, .35); [.72, .9].forEach(at => { claps(at, .6); boom(at, .3); }); roar(.92, .5, .28); });

// Matilda: the start of the Waltzing Matilda chorus (traditional) on a squeezebox, a kookaburra laughing, and a magpie at dawn.
const reed = (f, at, length) => { horn(f, at, length, .07); horn(f * 1.006, at, length, .05); };
const waltzing = () => {
  const beat = .088; let at = 0;
  for (const [n, beats] of [['g', 2], ['g', 1], ['g', 1], ['g', 2], ['e', 2], ['C', 2], ['C', 1], ['C', 1], ['b', 2], ['a', 3]]) { reed(N[n], at, beats * beat * .94); at += beats * beat; }
  [[131, 0], [196, 4], [175, 8], [220, 12]].forEach(([f, b]) => pluck(f * 2, b * beat, .13));
};
const kookaburra = (from = 0) => {
  const ha = (f, late, length, gain) => { const at = from + late; tone(f, at, length, { type: 'sawtooth', gain, to: f * 1.5 }); tone(f * 2, at, length, { type: 'triangle', gain: gain * 1.5, to: f * 2.8 }); };
  [0, .13, .25, .36].forEach((at, i) => ha(330 + i * 25, at, .1, .06 + i * .02)); // a low chuckle building up
  [0, 1, 2, 3, 4, 5].forEach(i => ha(560 + i % 2 * 90, .47 + i * .095, .085, .16));          // then the full laugh
  [.0, .12, .25].forEach((at, i) => ha(500 - i * 70, 1.06 + at, .1, .12 - i * .03)); // and it trails off
};
const magpie = () => clip('gum-magpie', 0, .8) || [[988, 0, .16, 1319], [1319, .15, .1, 1047], [1175, .27, .2, 1568], [1397, .48, .09, 988], [1047, .58, .1, 1480], [1480, .7, .32, 1109]]
  .forEach(([f, at, length, to]) => { tone(f, at, length, { gain: .15, to }); tone(f * .75, at + .015, length, { type: 'triangle', gain: .07, to: to * .8 }); }); // two notes at once, as magpies sing

// Clearing a column: one special sound per theme, some with a voice.
// A spoken shout, built from speech sounds. Each is [length, formants, pitch, voice, hiss, hiss pitch]:
// the formants shape the vowel, and the hiss makes letters like T, CH and S.
function speak(at, sounds, { gain = .5, grit = 2.5 } = {}) {
  const start = ctx.currentTime + at, total = sounds.reduce((n, s) => n + s[0], 0);
  const voice = ctx.createOscillator(), wob = ctx.createOscillator(), depth = ctx.createGain(), level = ctx.createGain(), mix = ctx.createGain(), rough = ctx.createWaveShaper(), g = ctx.createGain();
  voice.type = 'sawtooth'; wob.frequency.value = 6.5; depth.gain.value = 5; wob.connect(depth).connect(voice.frequency);
  rough.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * grit)); g.gain.value = gain;
  voice.connect(level); mix.connect(rough).connect(g).connect(speaker());
  const bands = [[1, 100], [.75, 130], [.5, 190], [.25, 260]].map(([loud, width], i) => {
    const b = ctx.createBiquadFilter(), v = ctx.createGain(); b.type = 'bandpass'; v.gain.value = loud;
    level.connect(b).connect(v).connect(mix); return { b, width, i };
  });
  let t = start, pitch = sounds[0][2]; level.gain.setValueAtTime(0, t);
  voice.frequency.setValueAtTime(pitch, t);
  for (const [length, formants, to, loud, hiss = 0, hissAt = 4000] of sounds) {
    const glide = Math.min(.05, length * .5);
    bands.forEach(({ b, width, i }) => {
      const f = formants[i] ?? 3500;
      b.frequency[t === start ? 'setValueAtTime' : 'linearRampToValueAtTime'](f, t + (t === start ? 0 : glide)); b.frequency.setValueAtTime(f, t + length);
      b.Q.setValueAtTime(f / width, t + glide);
    });
    level.gain.linearRampToValueAtTime(loud, t + Math.min(.02, length * .4)); level.gain.setValueAtTime(loud, t + length);
    voice.frequency.linearRampToValueAtTime(to, t + length);
    if (hiss) brush(t - ctx.currentTime, length, hissAt, hissAt * .9, hiss * gain);
    t += length;
  }
  level.gain.linearRampToValueAtTime(0, t + .05);
  [voice, wob].forEach(o => { o.start(start); o.stop(start + total + .06); });
}
// The recordings. A theme's own load with the first sound played, and each has a stand-in in case it hasn't arrived.
const clips = {}, VOICED = {
  gridiron: ['grid-touchdown', 'grid-hit', 'grid-snap', 'grid-drums', 'grid-flag'],
  footy: ['footy-siren', 'footy-goal', 'footy-bounce', 'footy-raven', 'footy-song', 'footy-post'], code: ['code-passed', 'code-type'],
  castle: ['fort-clear', 'fort-call', 'fort-rise', 'fort-march', 'fort-ohno'],
  forest: ['elf-clear', 'elf-flourish', 'elf-skip', 'elf-call', 'elf-ohno'],
  christmas: ['hoho', 'xmas-jingle', 'xmas-wish', 'xmas-joy'], snow: ['snow-deck', 'snow-king', 'snow-tree'],
  sea: ['sea-clear', 'sea-harp', 'sea-dance'], matilda: ['gum-clear', 'gum-waltz', 'gum-shears', 'gum-magpie', 'gum-kookaburra'],
  refined: ['swank-rag', 'swank-serenade', 'swank-waltz'], hybrid: ['boom-gallop', 'boom-cancan', 'boom-king'],
  coffee: ['brew-grind', 'brew-steam', 'brew-door', 'brew-order', 'brew-smash', 'brew-cup1', 'brew-cup2', 'brew-cup3'],
  quilt: ['sew-machine', 'sew-needle', 'sew-tag', 'sew-good', 'sew-rip', 'sew-patch1', 'sew-patch2', 'sew-patch3'],
  jazz: ['jazz-encore', 'jazz-piano', 'jazz-bass', 'jazz-flugel', 'jazz-trombone'],
  mobile: ['mobile-sweet', 'mobile-brahms', 'mobile-twinkle', 'mobile-jacques', 'mobile-sleepy', 'sew-musicbox'],
};
async function load(name) {
  if (clips[name]) return;
  clips[name] = 'loading';
  try { clips[name] = await ctx.decodeAudioData(await (await fetch(new URL(`./sounds/${name}.mp3`, import.meta.url))).arrayBuffer()); } catch { clips[name] = null; }
}
function clip(name, at, gain) {
  if (!clips[name]?.duration) return false;
  const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = clips[name]; g.gain.value = gain; src.connect(g).connect(speaker()); src.start(ctx.currentTime + at);
  return true;
}
// The stand holds its breath, the pass is caught, and the whole stadium goes up as the band strikes in
const touchdown = () => {
  if (clip('grid-touchdown', 0, .8)) return;
  inStadium(() => { roar(0, 1.7, .8); brass([523, 392, 311], .1, .11); brass([698, 587, 466], .24, .6); boom(.24, .4); });
};
// The final siren: one long blast, and the winners' crowd going up
const finalSiren = () => clip('footy-siren', 0, .8) || inStadium(() => { hooter(0, 1.5, .24); roar(.55, 1.25, .8); });
// "Ho ho ho!" over sleigh bells
const hoHoHo = () => {
  [0, .11, .22, .33, .44, .55, .66, .77, .88, .99].forEach((at, i) => shake(at, i % 2 ? .05 : .09));
  if (!clip('hoho', .05, .7)) [[0, 150], [.3, 140], [.6, 128]].forEach(([at, f], i) => speak(at + .08, [[.05, [520, 900, 2400], f, .1, .35, 900], [i === 2 ? .3 : .15, [520, 880, 2400], f * .82, 1]], { gain: .45, grit: 1.8 }));
  bell(1568, 1.5, .09); bell(2093, 1.6, .1);
};
// A cork, some fizz, and two glasses touching over a smooth chord
const cheers = () => {
  tone(260, 0, .06, { gain: .4, to: 900 }); brush(0, .05, 900, 2200, .5); brush(.06, .6, 6500, 8000, .09);
  [262, 330, 392, 494, 587].forEach((f, i) => tone(f, .5 + i * .045, 1, { type: 'triangle', gain: .075 }));
  [[2637, .56], [2794, .6]].forEach(([f, at]) => { tone(f, at, .6, { gain: .09 }); tone(f * 1.51, at, .35, { gain: .05 }); tone(f * 2.3, at, .15, { gain: .03 }); });
};
// A firework going up, the bang, and the crackle after it
const kaboom = () => {
  [0, 1, 2, 3, 4, 5, 6].forEach(i => tone(420 * 1.26 ** i, i * .06, .12, { gain: .1 + i * .012, to: 420 * 1.26 ** (i + 1.6) })); brush(0, .44, 1500, 5000, .16);
  tone(120, .46, .5, { gain: .5, to: 32 }); brush(.46, .12, 1200, 500, .8); brush(.48, .8, 420, 120, .7);
  [.72, .79, .84, .93, .99, 1.08, 1.13, 1.24].forEach((at, i) => { brush(at, .03, 3500 + i % 3 * 1500, 3000, .35); tone([1568, 2093, 2637, 1760][i % 4], at, .2, { gain: .035 }); });
};
// A siren of a synth climbing to a big shining chord, which lifts once more as the sign comes fully on
const glowUp = () => {
  synth(110, 0, .74, { gain: .08, to: 880, open: 11 }); synth(220, .2, .54, { gain: .05, to: 1760, open: 9 }); [0, .18, .36, .45, .54, .6, .66].forEach((at, i) => kick(at, .1 + i * .015));
  kick(.76, .3); brush(.76, .6, 6000, 3000, .3); [220, 440, 554, 659, 831].forEach((f, i) => synth(f, .76, .8, { gain: i ? .062 : .035, open: 11 }));
  kick(1.3, .26); brush(1.3, .8, 7000, 3200, .26); [294, 587, 740, 880, 1109].forEach((f, i) => synth(f, 1.3, 1.3, { gain: i ? .066 : .035, open: 11 }));
  echo((at, v) => [1109, 1480, 1760].forEach((f, i) => synth(f, 1.42 + i * .07 + at, .16, { type: 'square', gain: .05 * v, open: 5 })), .26, 4);
};
// Three laser shots, one for each tile, then the blast
const zapped = () => {
  [0, .17, .34].forEach((at, i) => { tone(2600 - i * 200, at, .14, { type: 'sawtooth', gain: .2, to: 220 }); tone(1300, at, .12, { type: 'square', gain: .09, to: 110 }); });
  tone(95, .52, .7, { gain: .45, to: 30 }); brush(.52, .85, 900, 140, .75); echo((at, v) => [1175, 1760, 2349].forEach((f, i) => tone(f, .8 + i * .07 + at, .4, { gain: .06 * v })), .24, 2);
};
// A big splash, and the palace harps and strings rising out of it
const mermaids = () => {
  brush(0, .1, 500, 1600, .3); brush(.07, .55, 2400, 700, .25); tone(150, 0, .2, { gain: .3, to: 60 });
  if (clip('sea-clear', .08, .9)) return;
  [[466, .2], [587, .34], [698, .48], [932, .62]].forEach(([f, at]) => voices(at, 1.45 - at, [900, 1500, 2900], { gain: .3, rise: .14, low: f, high: f * 1.012, glide: 1, people: 4 }));
  [700, 900, 1150, 1400, 1750].forEach((f, i) => bubble(f, .4 + i * .16, .06));
};
// A harp swept from bottom to top, a flute trill and a shower of light
const enchanted = () => {
  [294, 370, 440, 494, 587, 740, 880, 988, 1175, 1480, 1760].forEach((f, i) => pluck(f, i * .04, .085));
  [1175, 1319, 1175, 1319].forEach((f, i) => flute(f, .46 + i * .07, .08, .1)); flute(1480, .74, .55, .12); flute(1175, .74, .55, .07);
  [2349, 2960, 3520, 4435, 3520, 4699].forEach((f, i) => tone(f, .8 + i * .08, .35, { gain: .028 }));
};
// Swords clash, the gate comes down and the trumpets sound the win
const clang = (at, gain = .1) => [1244, 1873, 2790, 4105].forEach((f, i) => tone(f, at, .42 - i * .08, { type: 'triangle', gain: gain / (1 + i * .5) }));
const gateHeld = () => inStadium(() => {
  clang(0, .11); clang(.15, .09); brush(0, .03, 5000, 4000, .3); brush(.15, .03, 5000, 4000, .3);
  boom(.38, .5); brush(.38, .25, 400, 150, .7);
  horn(392, .62, .1); horn(392, .75, .1); boom(.9, .3); chord([523, 392, 330], .9, .7);
});
// Three snowballs, one for each tile, then icicles tinkling down
const snowballs = () => {
  [0, .2, .4].forEach((at, i) => { brush(at, .1, 900, 2600, .22); brush(at + .1, .09, 1500 - i * 200, 450, .75); tone(150, at + .1, .09, { gain: .28, to: 60 }); });
  [3136, 2637, 2349, 2093, 1568, 2093].forEach((f, i) => { tone(f, .64 + i * .075, .5, { gain: .065 }); tone(f * 2.76, .64 + i * .075, .12, { gain: .02 }); });
};
// Patchwork: a sewing machine getting going, scissors through cloth, and a music box. Clearing pulls a zip.
const stitch = (at, gain = .3) => { brush(at, .022, 2600, 1500, gain); tone(140, at, .04, { type: 'triangle', gain: gain * .8, to: 85 }); tone(1900, at + .018, .02, { gain: gain * .12 }); };
const treadle = () => { let at = 0; for (let i = 0; i < 17; i++) { stitch(at, .2 + i % 2 * .12); at += Math.max(.045, .13 - i * .009); } synth(98, 0, at, { gain: .04, to: 196, open: 4 }); ding(at + .08); };
const snip = at => { brush(at, .07, 2800, 6200, .4); brush(at + .075, .025, 5200, 2600, .6); tone(3100, at + .078, .09, { gain: .05 }); };
const snipSnip = () => { snip(0); snip(.2); snip(.34); brush(.56, .34, 700, 2600, .5); [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => brush(.57 + i * .04, .02, 1800 + i * 250, 1200, .3)); pluck(784, .98, .13); pluck(1175, 1.08, .13); };
const music = (f, at, gain = .12) => { tone(f, at, .7, { gain }); tone(f * 3.01, at, .16, { gain: gain * .22 }); tone(f * 5.4, at, .05, { gain: gain * .12 }); };
const musicBox = () => { [[1047, 0], [1319, .14], [1568, .28], [1397, .42], [1175, .56], [1319, .7], [2093, .91]].forEach(([f, at]) => music(f, at)); [[523, 0], [587, .42], [523, .91]].forEach(([f, at]) => music(f, at, .09)); };
const zipUp = () => {
  for (let i = 0; i < 30; i++) brush(i * .015, .016, 1300 + i * 130, 1000 + i * 120, .2 + i * .012);
  tone(300, 0, .46, { type: 'sawtooth', gain: .05, to: 1500 }); stitch(.5, .5);
  [523, 659, 784, 1047].forEach(f => music(f, .58, .08)); [659, 784, 1047, 1319].forEach(f => music(f, .8, .09)); [1568, 2093, 2637, 3136].forEach((f, i) => tone(f, .94 + i * .07, .35, { gain: .045 }));
};

// Code: a burst of typing, an old modem, and the build passing. Clearing passes every test.
const key = (at, gain = .28) => { brush(at, .018, 3400 + at * 9000 % 1400, 2200, gain); tone(220 + at * 7000 % 90, at, .03, { type: 'triangle', gain: gain * .4, to: 130 }); };
const enter = at => { key(at, .5); tone(120, at, .08, { gain: .3, to: 70 }); };
const chip8 = (notes, at, step, gain = .05) => notes.forEach((f, i) => tone(f, at + i * step, step * 1.5, { type: 'square', gain }));
const typing = () => clip('code-type', 0, .8) || softKeys();
const softKeys = () => { [0, .07, .13, .21, .26, .35, .4, .46, .55, .6, .66].forEach((at, i) => key(at, .42 + i % 3 * .1)); enter(.8); chip8([1319, 1976], .94, .09, .08); };
const modem = () => { [[697, 0], [852, .09], [770, .18]].forEach(([f, at]) => { tone(f, at, .08, { gain: .17 }); tone(f * 1.75, at, .08, { gain: .14 }); }); tone(2100, .32, .26, { gain: .17 }); tone(1300, .56, .2, { type: 'triangle', gain: .20, to: 2250 }); brush(.72, .32, 1800, 2600, .6); [0, 1, 2, 3, 4, 5].forEach(i => tone(i % 2 ? 1200 : 2200, .72 + i * .05, .05, { type: 'square', gain: .06 })); tone(1760, 1.08, .3, { gain: .17 }); };
const buildPassed = () => { [0, .1, .2, .3].forEach((at, i) => tone(440 + i * 40, at, .05, { type: 'square', gain: .09 })); chip8([523, 659, 784, 1047, 784, 1047], .44, .075, .1); [262, 392, 523].forEach(f => tone(f, .9, .5, { type: 'triangle', gain: .14 })); };
// A burst of typing, Enter, a tick for each of the three tiles, and the whole build goes green
const allGreen = () => {
  if (clip('code-passed', 0, .8)) return;
  [0, .07, .13, .2, .26, .33].forEach(at => key(at, .4)); enter(.5);
  [784, 988, 1175].forEach((f, i) => tone(f, .7 + i * .13, .3, { type: 'triangle', gain: .14 })); [392, 494, 587, 784].forEach((f, i) => tone(f, 1.15 + i * .03, .8, { type: 'triangle', gain: .09 }));
};

// Patchwork again, from real recordings: a sewing machine, a needle and thread, and "Pop Goes the Weasel" (traditional)
// on a music box, for its penny for a spool of thread. Clearing is a run of stitches, a snip and "Sew good!"
const sewMachine = () => clip('sew-machine', 0, .6) || treadle();
const needleThread = () => clip('sew-needle', 0, .34) || snipSnip();
const penny = () => clip('sew-musicbox', 0, .4) || musicBox();
// An old tag line (1899) on plucked strings, with stitches for a beat and the scissors for a full stop
const tagLine = () => clip('sew-tag', 0, .8) || tune([523, 392, 392, 440, 392, 0, 494, 523].map(f => f || 30), .17, { type: 'triangle' });
const sewGood = () => clip('sew-good', 0, .65) || zipUp();

// Brings a gentle sound up to the level of the others
const louder = (times, play) => () => through(speaker(), times, play);

// The other player cleared a column: something goes wrong in the theme's own way.
const mishap = play => () => play(0);
const sorryHorns = at => [[311, .2], [294, .2], [277, .55]].forEach(([f, length], i) => { horn(f, at + i * .22, length, .09); horn(f / 2, at + i * .22, length, .07); });
const shatter = (at, gain = 1) => { brush(at, .05, 5200, 3200, .6 * gain); [0, .03, .05, .09, .12, .17, .23, .31, .4, .52].forEach((late, i) => { tone(2300 + i * 1370 % 2900, at + late, .16, { gain: .06 * gain }); brush(at + late, .03, 6000 + i * 700 % 2000, 5000, .16 * gain); }); };
// Platform world: an old game console's voices. The narrower the pulse, the thinner and brighter the note.
const waves = {};
const pulse = width => waves[width] ||= ctx.createPeriodicWave(new Float32Array(32), Float32Array.from({ length: 32 }, (_, n) => (n ? 2 / (n * Math.PI) * Math.sin(n * Math.PI * width) : 0)));
function chipNote(f, at, length, { width = .25, gain = .1, to, wobble = 0 } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.setPeriodicWave(pulse(width)); o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + length);
  if (wobble) { const w = ctx.createOscillator(), depth = ctx.createGain(); w.frequency.value = 6.5; depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(f * wobble, t + length * .5); w.connect(depth).connect(o.frequency); w.start(t); w.stop(t + length); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .004); g.gain.linearRampToValueAtTime(gain * .55, t + Math.min(.07, length * .5)); g.gain.setValueAtTime(gain * .55, t + length * .75); g.gain.linearRampToValueAtTime(0, t + length);
  o.connect(g).connect(speaker()); o.start(t); o.stop(t + length + .01);
}
const chipBass = (f, at, length) => tone(f, at, length * 1.6, { type: 'triangle', gain: .22 });
const hat = (at, gain = .16) => brush(at, .03, 8000, 7000, gain);
const chipSnare = (at, gain = .4) => { brush(at, .07, 3200, 1800, gain); tone(220, at, .05, { type: 'triangle', gain: gain * .5, to: 110 }); };
// A line of notes with a quiet copy a moment later. Each is [note, beats]; 0 is a rest.
const chipLine = (notes, at, beat, opts) => { for (const [f, beats] of notes) { if (f) { chipNote(f, at, beats * beat * .92, opts); chipNote(f, at + beat * 1.5, beats * beat * .8, { ...opts, width: .125, gain: (opts?.gain || .1) * .28 }); } at += beats * beat; } return at; };
const gems = at => [988, 1245, 1661].forEach((f, i) => { chipNote(f, at + i * .05, i === 2 ? .34 : .06, { width: .125, gain: .085 }); tone(f * 2, at + i * .05, .2, { gain: .03 }); });
const skipAlong = () => { // a hop, a skip and a landing
  const b = .082, end = chipLine([[587, 1], [0, 1], [740, 1], [880, 2], [988, 1], [740, 2], [659, 1], [784, 1], [0, 1], [880, 1]], 0, b); chipNote(1175, end, .36, { wobble: .012 }); chipNote(740, end, .36, { width: .5, gain: .05 });
  [[147, 0], [220, 3], [196, 6], [220, 9], [147, 12]].forEach(([f, k]) => chipBass(f, k * b, b * 1.8)); [0, 2, 3, 5, 6, 8, 9, 11].forEach(k => hat(k * b)); [3, 9].forEach(k => chipSnare(k * b, .26));
};
const springs = () => { // three springs, each one higher, and a handful of gems at the top
  [[196, 0], [262, .24], [349, .48]].forEach(([f, at]) => { chipNote(f, at, .2, { width: .5, gain: .12, to: f * 2.6 }); tone(f / 2, at, .12, { type: 'triangle', gain: .25, to: f }); brush(at, .03, 1800, 900, .3); [0, 1, 2].forEach(i => tone(f * (3 - i * .5), at + .05 + i * .045, .035, { gain: .04 })); });
  gems(.76); gems(.98);
};
const treasure = () => { // the lid creaks open, then the glow
  [0, .05, .09, .13, .16].forEach((at, i) => { brush(at, .02, 900 + i * 180, 700, .4); tone(120 + i * 22, at, .035, { type: 'sawtooth', gain: .07 }); }); chipBass(131, .24, .5);
  [349, 440, 523, 659, 784, 880, 1047, 1319].forEach((f, i) => chipNote(f, .24 + i * .055, .1, { gain: .075, width: i % 2 ? .125 : .25 }));
  [698, 880, 1047, 1319].forEach((f, i) => chipNote(f, .7, .62, { width: [.5, .25, .25, .125][i], gain: .05, wobble: .008 })); chipBass(175, .7, .5); [2637, 3136, 3951].forEach((f, i) => tone(f, .78 + i * .09, .3, { gain: .035 }));
};
const levelClear = () => { // the whole band: a run up, three stabs and a long last chord
  const b = .07; chipLine([[440, 1], [494, 1], [554, 1], [587, 1], [659, 1], [740, 1]], 0, b, { gain: .12 }); [0, 1, 2, 3, 4, 5].forEach(i => chipSnare(i * b, .16 + i * .05));
  const stab = (notes, at, length, wobble) => notes.forEach((f, i) => chipNote(f, at, length, { width: [.25, .5, .25][i], gain: [.12, .07, .06][i], wobble }));
  stab([988, 784, 587], .46, .13); chipBass(196, .46, .13); chipSnare(.46, .45); stab([1109, 880, 659], .67, .13); chipBass(220, .67, .13); chipSnare(.67, .45); stab([1319, 1047, 784], .84, .1); chipBass(262, .84, .1);
  stab([1480, 1175, 880], 1, .85, .014); chipBass(147, 1, .6); chipBass(73, 1, .6); chipSnare(1, .55); brush(1, .5, 7500, 5000, .2);
  [587, 740, 880, 1175, 1480, 1760, 2349].forEach((f, i) => tone(f * 2, 1.06 + i * .05, .22, { gain: .035 }));
};

// Coffee: café recordings with a little electric piano. Each has a stand-in made from the sounds above.
const grindTamp = () => clip('brew-grind', 0, .55) || (brush(0, .6, 3800, 3000, .3), thud(.7, .3), tune([415, 523, 622], .1, { gain: .1 }));
const steamMilk = () => clip('brew-steam', 0, .5) || (brush(0, .5, 5200, 6000, .3), tone(2100, .6, .2, { gain: .08 }), tune([349, 415, 523, 784], .12, { gain: .1 }));
const shopDoor = () => clip('brew-door', 0, .31) || (ding(0), ding(.14), brush(.35, .7, 900, 1800, .2));
const orderUp = () => clip('brew-order', 0, .8) || ([0, .2, .4].forEach(at => brush(at, .03, 3800, 2600, .5)), ding(.66), ding(.84), tune([349, 523, 659, 784], .1, { gain: .1 }));

// Moodswing: a real upright, double bass, a soft flugelhorn and brushes. Fluffaroo: a glockenspiel and harp playing old lullabies.
// The stand-ins are the same notes on the plain voices above.
const recorded = (name, standIn) => () => clip(name, 0, .8) || standIn();
const played = (name, gain, notes, step, opts = {}) => () => clip(name, 0, gain) || tune(notes, step, { gain: .1, type: 'triangle', ...opts });
const lateSet = played('jazz-piano', .5, [349, 440, 330, 262, 330], .3), stroll = played('jazz-bass', .5, [131, 165, 196, 220, 233, 220], .3, { gain: .2 }), blueNote = played('jazz-flugel', .8, [294, 349, 392, 466, 440, 392], .2);
const encore = played('jazz-encore', .6, [262, 330, 392, 440, 523, 659], .1);
const cradleSong = played('mobile-brahms', .42, [1319, 1319, 1568, 1319, 1319, 1568], .22), littleStar = played('mobile-twinkle', .38, [1047, 1047, 1568, 1568, 1760, 1760, 1568], .24), brotherJohn = played('mobile-jacques', .42, [1047, 1175, 1319, 1047], .22);
const sweetDreams = played('mobile-sweet', .5, [523, 659, 784, 1047, 1319, 1568, 2093], .09);
// The neon tunes, turned down to match the signs
const [slowDrive, slowDrop, slowArcade, dimGlow] = [neonDrive, neonDrop, neonArcade, () => glowUp()].map(f => louder(.6, f));

// Kaboom gets the tunes old cartoons ran on: the William Tell gallop, the can-can and the Mountain King creeping up.
const gallop = played('boom-gallop', .8, [392, 392, 392, 392, 392, 392, 523, 587, 659], .1), canCan = played('boom-cancan', .8, [523, 587, 698, 659, 587, 784, 784, 880, 659], .12), mountainKing = played('boom-king', .8, [123, 139, 147, 165, 185, 147, 185], .16);
// Swanky dresses up: Joplin's "The Entertainer", Mozart's "Eine kleine Nachtmusik" and "The Blue Danube".
const ragtime = played('swank-rag', .8, [587, 622, 659, 1047, 659, 1047, 659, 1047], .12), serenade = played('swank-serenade', .8, [392, 294, 392, 294, 392, 294, 392, 494, 587], .2), blueDanube = played('swank-waltz', .8, [294, 294, 370, 440, 440], .2);
// Matilda's bush band: fiddle, whistle, bass and tambourine. Clearing plays the last line of the song.
const shears = played('gum-shears', .8, [392, 392, 392, 523, 523, 440, 392, 330, 392, 523], .13), comeAWaltzing = played('gum-clear', .8, [392, 523, 587, 659, 698, 587, 523, 494, 587, 523], .14);

export const OHNO = {
  // the trombone says what everyone's thinking
  jazz: mishap(at => { if (clip('jazz-trombone', at, .55)) return; [233, 220, 208].forEach((f, i) => horn(f, at + i * .38, i === 2 ? .8 : .3, .12)); }),
  // the music box winds down before the end of the tune
  mobile: mishap(at => { if (clip('mobile-sleepy', at, .5)) return; [[1047, 0], [1032, .2], [1497, .46], [1421, .81], [1462, 1.28]].forEach(([f, late]) => tone(f, at + late, .5, { gain: .1 })); }),
  // off the edge, a bonk, and a dizzy tumble down the stairs
  pixel: mishap(at => { chipNote(1319, at, .42, { width: .5, gain: .09, to: 165 }); tone(150, at + .44, .14, { type: 'triangle', gain: .4, to: 60 }); chipSnare(at + .44, .4); [[523, .62], [466, .74], [494, .86], [415, .98]].forEach(([f, late]) => chipNote(f, at + late, .1, { gain: .1 })); chipNote(311, at + 1.12, .34, { gain: .11, to: 247, wobble: .02 }); chipBass(78, at + 1.12, .25); }),
  // a cup goes over the edge
  coffee: mishap(at => { if (clip('brew-smash', at, .8)) return; tone(1400, at, .3, { gain: .08, to: 600 }); shatter(at + .32); sorryHorns(at + .7); }),
  // the glass slips, and lands
  refined: mishap(at => { tone(1900, at, .34, { gain: .1, to: 520 }); shatter(at + .36, .9); tone(110, at + .36, .14, { gain: .3, to: 60 }); }),
  // a fuse that fizzles into one sad little pop
  hybrid: mishap(at => { brush(at, .6, 5200, 2600, .3); [0, .09, .16, .27, .35, .47].forEach(late => brush(at + late, .02, 4200, 3000, .35)); tone(520, at + .72, .1, { type: 'triangle', gain: .3, to: 130 }); tone(300, at + .9, .3, { gain: .1, to: 170 }); }),
  // the power goes out
  contemporary: mishap(at => { [440, 554, 659].forEach(f => synth(f, at, .95, { gain: .085, to: f / 8, open: 12 })); kick(at + .92, .34); brush(at + .9, .07, 1600, 600, .9); tone(1900, at + .9, .03, { type: 'square', gain: .12, to: 900 }); }),
  // radio crackle, the cabin alarm, and the line drops out
  space: mishap(at => {
    brush(at, .16, 2200, 2700, .4); [.03, .07, .12].forEach(late => brush(at + late, .02, 3800, 2400, .5));
    [0, 1, 2].forEach(i => { tone(880, at + .2 + i * .28, .15, { type: 'square', gain: .09 }); tone(622, at + .34 + i * .28, .15, { type: 'square', gain: .09 }); });
    brush(at + 1.06, .26, 2700, 1500, .45); [1.1, 1.16, 1.21, 1.29].forEach(late => brush(at + late, .02, 3600, 2200, .5)); tone(1240, at + 1.36, .14, { gain: .13 });
  }),
  // a ship's hull groaning on its way down, trailing bubbles
  sea: mishap(at => { tone(262, at, .95, { type: 'triangle', gain: .2, to: 82 }); tone(196, at + .05, .95, { gain: .16, to: 65 }); [900, 780, 660, 560, 470, 390].forEach((f, i) => bubble(f, at + .12 + i * .14, .08)); }),
  // hits the post! And everyone groans
  footy: mishap(at => clip('footy-post', at, .8) || inStadium(() => { boom(at, .35); [620, 1490, 2710].forEach((f, i) => tone(f, at + .16, .55 - i * .13, { type: 'triangle', gain: .17 / (i + 1) })); thud(at + .16, .3); voices(at + .3, .85, [540, 900], { gain: .75, rise: .12, low: 105, high: 260, glide: .8, people: 20 }); })),
  // flag on the play
  gridiron: mishap(at => clip('grid-flag', at, .8) || inStadium(() => { whistle(at, .1); whistle(at + .15, .36, .14); voices(at + .5, .75, [480, 820], { gain: .7, rise: .1, low: 95, high: 230, glide: .78, people: 20 }); })),
  // the machine jams
  quilt: mishap(at => { if (clip('sew-rip', at, .55)) return; let t = at; for (let i = 0; i < 11; i++) { stitch(t, .4); t += .04 + i * .012; } tone(110, t, .3, { type: 'triangle', gain: .25, to: 55 }); }),
  // the build fails
  code: mishap(at => louder(2, () => { [[233, 0], [233, .16]].forEach(([f, late]) => tone(f, at + late, .11, { type: 'square', gain: .1 })); chip8([392, 370, 349, 330, 311, 294, 277, 262], at + .38, .06, .08); tone(82, at + .88, .3, { type: 'square', gain: .09, to: 55 }); })()),
  // a kookaburra finds it very funny
  matilda: mishap(at => clip('gum-kookaburra', at, .8) || kookaburra(at)),
  // the flute wilts
  forest: mishap(at => { if (clip('elf-ohno', at, .8)) return; flute(880, at, .16, .13); flute(784, at + .17, .16, .13); flute(698, at + .34, .16, .13); tone(622, at + .52, .62, { gain: .15, to: 294 }); tone(311, at + .52, .62, { type: 'triangle', gain: .07, to: 147 }); }),
  // the drawbridge drops, and the herald cracks his note
  castle: mishap(at => { if (clip('fort-ohno', at, .8)) return; [0, .07, .14, .2, .25].forEach(late => brush(at + late, .03, 2400, 1500, .35)); drum(at + .32, .5); boom(at + .32, .45); horn(392, at + .5, .16, .13); horn(370, at + .67, .16, .13); horn(262, at + .84, .42, .13); horn(277, at + .84, .42, .08); }),
  // a roof's worth of snow lets go
  snow: mishap(at => { tone(340, at, .3, { type: 'triangle', gain: .13, to: 250 }); brush(at + .22, .5, 2600, 500, .55); tone(120, at + .66, .3, { gain: .5, to: 42 }); brush(at + .66, .28, 700, 200, .75); [2093, 1568, 1047].forEach((f, i) => tone(f, at + .86 + i * .1, .25, { gain: .05 })); }),
  // a bauble bounces off the branches and breaks, and the bells go sour
  christmas: mishap(at => { [0, .17, .3].forEach((late, i) => tone(1760 - i * 260, at + late, .13, { gain: .13, to: 1320 - i * 200 })); shatter(at + .46, .8); [[659, .72], [622, .9], [523, 1.08]].forEach(([f, late]) => bell(f, at + late, .13)); }),
};

export const CLEAR = {
  pixel: levelClear, coffee: orderUp,
  refined: cheers, hybrid: kaboom, contemporary: dimGlow, jazz: encore, mobile: sweetDreams, space: zapped, sea: mermaids, footy: finalSiren, gridiron: touchdown,
  quilt: sewGood, code: allGreen, matilda: comeAWaltzing, forest: recorded('elf-clear', enchanted), castle: recorded('fort-clear', gateHeld), snow: snowballs, christmas: hoHoHo,
};

// Three versions per theme, so passing the device doesn't get repetitive
export const TURN = {
  pixel: [skipAlong, springs, treasure],
  coffee: [grindTamp, steamMilk, shopDoor],
  matilda: [recorded('gum-waltz', waltzing), shears, magpie],
  quilt: [sewMachine, needleThread, tagLine],
  code: [typing, modem, buildPassed],
  footy: [goal, ballUp, cheerSquad],
  gridiron: [bigHit, snap, defence],
  contemporary: [slowDrive, slowDrop, slowArcade],
  jazz: [lateSet, stroll, blueNote],
  mobile: [cradleSong, littleStar, brotherJohn, penny],
  space: [liftOff, radioCall, stardust],
  sea: [recorded('sea-harp', pearlHarp), whaleHello, recorded('sea-dance', bubbleDance)],
  christmas: [recorded('xmas-jingle', jingleBells), recorded('xmas-wish', weWishYou), recorded('xmas-joy', joyToTheWorld)],
  snow: [recorded('snow-deck', deckTheHalls), recorded('snow-king', goodKing), recorded('snow-tree', christmasTree)],
  forest: [recorded('elf-flourish', elfFlourish), recorded('elf-skip', elfSkip), recorded('elf-call', elfCall)],
  castle: [recorded('fort-call', castleCall), recorded('fort-rise', castleRise), recorded('fort-march', castleMarch)],
  refined: [ragtime, serenade, blueDanube],
  hybrid: [gallop, canCan, mountainKing],
};
let lastTurn = null;
function turnTune(theme) {
  const choices = (TURN[theme] || TURN.refined).filter(f => f !== lastTurn); // random, but never the same one twice running
  lastTurn = choices[randomInt(choices.length)];
  loud(theme, 2 + TURN[theme]?.indexOf(lastTurn), lastTurn);
}

// How loud each sound is played, so none is twice as loud as the next: [clear, oh no, turn 1, turn 2, turn 3].
// Measured above 220 Hz, since phone speakers play little below that.
export const LEVELS = {
  castle: [.99, .95, .9, .9, .9], christmas: [1.7, 2, .91, .9, .91], code: [1, 2.2, 1, 1.5, 2.5],
  coffee: [1.1, .98, 1.3, 1.1, 1.1], contemporary: [3.1, 2.6, 3.3, 3.5, 3.4], footy: [1, .95, .91, .91, .95],
  forest: [.95, .95, .91, .9, .91], gridiron: [1.05, .95, .87, .91, .91], hybrid: [1.7, 2.2, .91, .91, .91],
  jazz: [1.3, 1.2, 1.1, 1, .91], matilda: [1, .9, .91, .91, .9], mobile: [1, .86, .93, .93, .94, 1],
  pixel: [2, 2.6, 2.6, 3.3, 2.9], quilt: [1.2, 1.7, 1.4, 1.5, 1], refined: [2.4, 1.9, .91, .9, .91],
  sea: [.97, 4.5, .9, 2.4, .9], snow: [2.6, 1.7, .9, .91, .9], space: [2.4, 2.1, 2.5, 2.3, 2.1],
};
const loud = (theme, i, play) => { volume = LEVELS[theme]?.[i] || 1; try { through(mainOut(), volume, play); } finally { volume = 1; } };

// Putting a tile down, on whatever the theme's table is made of: [pitch, falls to, how long, wave, hiss, hiss pitch]
const WOOD = [470, 300, .09, 'triangle', .3, 2200], STONE = [330, 260, .05, 'triangle', .5, 3000];
const TABLE = {
  coffee: [1250, 1180, .13, 'sine', .22, 3800], castle: STONE, code: [260, 170, .04, 'triangle', .5, 3600], snow: [300, 190, .07, 'triangle', .55, 4800],
  sea: [420, 900, .09, 'sine', .12, 1400], pixel: [330, 660, .07, 'square', .05, 4000], quilt: [260, 170, .07, 'triangle', .35, 1500], space: [620, 410, .1, 'triangle', .12, 5000], contemporary: [560, 280, .11, 'triangle', .12, 5000],
};
// Turf gives more under a tile than a table does: a deep thump, the knock of the tile, then the grass settling
const turf = () => { tone(260, 0, .24, { type: 'triangle', gain: .8, to: 88 }); tone(640, 0, .07, { type: 'triangle', gain: .27, to: 250 }); brush(0, .03, 1500, 800, 1.2); brush(.03, .17, 2700, 1000, .34); };
const TICK = { contemporary: 2.1, space: 2.1 }; // soft sounds that need a little more
const CUPS = ['brew-cup1', 'brew-cup2', 'brew-cup3'], PATCHES = ['sew-patch1', 'sew-patch2', 'sew-patch3'];
const SET_DOWN = { coffee: () => clip(CUPS[randomInt(3)], 0, .6), quilt: () => clip(PATCHES[randomInt(3)], 0, .6) }; // real cups and cloth, never quite the same way twice
const tap = theme => { if (SET_DOWN[theme]?.()) return; if (TICK[theme]) { through(speaker(), TICK[theme], () => knock(theme)); return; } knock(theme); };
const knock = theme => { if (['footy', 'gridiron'].includes(theme)) { turf(); return; } const [f, to, length, type, hiss, pitch] = TABLE[theme] || WOOD; tone(f, 0, length, { type, gain: type === 'square' ? .22 : .7, to }); tone(f * 2.7, 0, length * .4, { gain: .13 }); brush(0, .022, pitch, pitch * .7, hiss * 2.2); };

// The other player rang the hurry-up clock: a clock races, a whistle blows or an alarm rings, and somebody loses patience
const HURRY = ['hurry-up', 'hurry-go', 'hurry-tick'];
let lastHurry = null;
function hurryUp() {
  const choices = HURRY.filter(n => n !== lastHurry);
  lastHurry = choices[randomInt(choices.length)];
  if (clip(lastHurry, 0, lastHurry === 'hurry-up' ? .5 : .8)) return;
  [0, .2, .37, .51, .63, .73, .82, .9].forEach(at => { brush(at, .02, 5200, 3600, .5); tone(1900, at, .03, { gain: .1 }); }); [1, 1.2].forEach(at => { bell(1760, at, .16); bell(2217, at + .06, .12); });
}

let quietUntil = 0; // when the clearing sound ends: the tunes below wait for it
const WAITS = ['turn', 'round', 'win'];
const SOUNDS = {
  flip: () => { brush(0, .05, 1800, 4600, .78); tone(620, .045, .08, { type: 'triangle', gain: .56, to: 880 }); brush(.05, .02, 3400, 2200, .62); },
  draw: theme => { card(); if (FESTIVE.includes(theme)) chime(); },
  place: tap,
  column: theme => { quietUntil = performance.now() + 2700; loud(theme, 0, CLEAR[theme] || cheers); },
  ohno: theme => { quietUntil = performance.now() + 2000; loud(theme, 1, OHNO[theme] || mishap(sorryHorns)); },
  turn: turnTune,
  hurry: hurryUp,
  round: () => clip('all-round', 0, .8) || tune([392, 494, 587], .13, { type: 'triangle' }),
  win: () => clip('all-win', 0, .85) || tune([523, 659, 784, 1047, 784, 1047, 1319], .13, { type: 'triangle', gain: .15 }),
};
export function sound(name, on, theme) {
  if (!on) return;
  const early = WAITS.includes(name) ? quietUntil - performance.now() : 0;
  if (early > 0) { setTimeout(sound, early, name, on, theme); return; }
  try { ctx ||= new AudioContext(); ctx.resume(); [...(VOICED[theme] || []), ...HURRY, 'all-round', 'all-win'].forEach(load); SOUNDS[name](theme); } catch { /* no audio available */ }
}
