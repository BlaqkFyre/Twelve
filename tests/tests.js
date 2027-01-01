// Runs in a browser (tests/index.html) and in Node (tests/run.mjs, used by GitHub Actions).
import { buildDeck, shuffle, randomInt, createMatch, play, viewFor, scoreRound, faceUp, faceDown, RuleError } from '../js/engine.js';
import { recordFrom, saveMatch, loadHistory, removeMatch, importHistory, clearHistory, playerStats, highlights, toCSV } from '../js/stats.js';
import { createRoom, joinRoom, playInRoom, nudgeInRoom, rematchInRoom, memoryTransport } from '../js/room.js';
import { THEMES, lookFor, scene, backArt, motif, emblem, FIGURES } from '../js/themes.js';
import { MOVES, mascot } from '../js/mascots.js';
import { POSES, ACTS, film, hops, faceOf } from '../js/pixelart.js';
import { TURN, CLEAR, OHNO, LEVELS } from '../js/sound.js';

const tests = [];
const test = (name, fn) => tests.push([name, fn]);
const show = x => JSON.stringify(x);
const same = (a, b, why = '') => { if (show(a) !== show(b)) throw new Error(`${why} expected ${show(b)}, got ${show(a)}`); };
const ok = (x, why) => { if (!x) throw new Error(why || 'expected true'); };
const refused = (fn, why) => { try { fn(); } catch (e) { if (e instanceof RuleError) return; throw e; } throw new Error(`should be refused: ${why}`); };

const PLAYERS = [{ name: 'Ann' }, { name: 'Bo' }];
const sorted = a => a.slice().sort((x, y) => x - y);

// A real 150-card deck in a chosen order: each player's 12 tiles, the first discard, then the next draws.
function stack(a, b, discard, draws = []) {
  const rest = buildDeck();
  const pull = v => { const i = rest.indexOf(v); if (i < 0) throw new Error(`test deck has no ${v} left`); rest.splice(i, 1); return v; };
  const top = [];
  for (let i = 0; i < 12; i++) { top.push(pull(a[i])); top.push(pull(b[i])); }
  top.push(pull(discard));
  draws.forEach(v => top.push(pull(v)));
  return [...top, ...rest];
}
const A = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const B = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
const start = (a = A, b = B, discard = 0, draws = [], opts = {}) => createMatch(PLAYERS, { deck: stack(a, b, discard, draws), ...opts });
const run = (s, moves) => moves.reduce((st, [p, type, i]) => play(st, p, { type, i }), s);
const setup = (s, a = [0, 1], b = [0, 1]) => run(s, [[0, 'flip', a[0]], [0, 'flip', a[1]], [1, 'flip', b[0]], [1, 'flip', b[1]]]);
const everyCard = s => sorted([...s.draw, ...s.discard, ...s.grids.flat().filter(Boolean).map(c => c.v), ...(s.held ? [s.held.v] : [])]);
// Turn a tile over the legal way: draw, discard it, flip.
const flipTurn = (s, p, i) => run(s, [[p, 'draw'], [p, 'discardHeld'], [p, 'flip', i]]);
// Put a mid-game position together directly.
const position = (s, changes) => Object.assign(structuredClone(s), changes);
const up = vals => vals.map(v => (v === null ? null : { v, up: true }));

/* ---------- Deck and shuffle ---------- */

test('deck has exactly the 150 classic cards', () => {
  const d = buildDeck(), n = v => d.filter(x => x === v).length;
  same(d.length, 150);
  same([n(-2), n(-1), n(0)], [5, 10, 15]);
  for (let v = 1; v <= 12; v++) same(n(v), 10, `value ${v}`);
});
test('shuffle keeps every card and leaves the original alone', () => {
  const d = buildDeck(), before = d.slice(), s = shuffle(d);
  same(sorted(s), sorted(before)); same(d, before);
  ok(show(s) !== show(shuffle(d)), 'two shuffles gave the same order');
});
test('shuffle is even: every order of 4 cards comes up equally often', () => {
  const seen = {}, N = 48000;
  for (let i = 0; i < N; i++) { const k = shuffle([1, 2, 3, 4]).join(''); seen[k] = (seen[k] || 0) + 1; }
  same(Object.keys(seen).length, 24);
  const e = N / 24, chi = Object.values(seen).reduce((t, n) => t + (n - e) ** 2 / e, 0);
  ok(chi < 65, `uneven shuffle, chi-squared ${chi.toFixed(1)}`); // 23 degrees of freedom: a fair shuffle fails about 1 in 100,000
});
test('random numbers are even and stay in range', () => {
  const n = Array(12).fill(0);
  for (let i = 0; i < 60000; i++) n[randomInt(12)]++;
  const chi = n.reduce((t, x) => t + (x - 5000) ** 2 / 5000, 0);
  same(n.length, 12); ok(chi < 44, `chi-squared ${chi.toFixed(1)}`);
});
test('over many deals, both players get the same average cards', () => {
  let a = 0, b = 0; const N = 4000;
  for (let i = 0; i < N; i++) { const s = createMatch(PLAYERS); a += s.grids[0].reduce((t, c) => t + c.v, 0); b += s.grids[1].reduce((t, c) => t + c.v, 0); }
  const fair = 12 * buildDeck().reduce((x, y) => x + y, 0) / 150;
  ok(Math.abs(a / N - fair) < 1.2 && Math.abs(b / N - fair) < 1.2, `averages ${a / N} and ${b / N}, fair is ${fair}`);
});

/* ---------- Dealing ---------- */

test('deals 12 face-down tiles each, one discard, 125 left', () => {
  const s = createMatch(PLAYERS);
  same(s.grids.map(g => g.length), [12, 12]); same(s.grids.map(faceDown), [12, 12]);
  same([s.discard.length, s.draw.length, s.phase], [1, 125, 'setup']);
  same(everyCard(s), sorted(buildDeck()));
});
test('cards are dealt alternately from the top', () => {
  const s = start(A, B, 0, [7, 5]);
  same(s.grids[0].map(c => c.v), A); same(s.grids[1].map(c => c.v), B); same(s.discard, [0]);
  same(s.draw.at(-1), 7);
});

/* ---------- Setup ---------- */

test('each player turns over exactly two, in either order', () => {
  let s = run(start(), [[1, 'flip', 0], [0, 'flip', 3], [1, 'flip', 1]]);
  same(s.phase, 'setup');
  refused(() => play(s, 1, { type: 'flip', i: 2 }), 'third tile');
  refused(() => play(s, 0, { type: 'flip', i: 3 }), 'same tile twice');
  refused(() => play(s, 0, { type: 'draw' }), 'draw during setup');
  s = play(s, 0, { type: 'flip', i: 4 });
  same([s.phase, faceUp(s.grids[0]), faceUp(s.grids[1])], ['turn', 2, 2]);
});
test('highest two tiles start round 1', () => {
  same(setup(start()).turn, 1);             // 1+2 against 12+11
  same(setup(start(B, A)).turn, 0);
});
test('a tie to start is settled by chance', () => {
  const go = r => { let s = start(A, A); s = run(s, [[0, 'flip', 0], [0, 'flip', 1], [1, 'flip', 0]]); return play(s, 1, { type: 'flip', i: 1 }, { rnd: () => r }).turn; };
  same([go(0), go(1)], [0, 1]);
});

/* ---------- Turns ---------- */

const G = () => setup(start(B, A, 0, [7, 5, 3])); // player 0 to play, 7 on top of the draw pile

test('draw then swap: new tile face up, old tile discarded, turn passes', () => {
  const s = run(G(), [[0, 'draw'], [0, 'place', 5]]);
  same(s.grids[0][5], { v: 7, up: true }); same(s.discard, [0, 7]); same([s.turn, s.held], [1, null]);
});
test('draw then discard: must turn over a hidden tile', () => {
  let s = run(G(), [[0, 'draw'], [0, 'discardHeld']]);
  same([s.phase, s.turn, s.discard.at(-1)], ['reveal', 0, 7]);
  refused(() => play(s, 0, { type: 'flip', i: 0 }), 'tile already face up');
  refused(() => play(s, 0, { type: 'draw' }), 'draw again');
  refused(() => play(s, 1, { type: 'draw' }), 'other player going early');
  s = play(s, 0, { type: 'flip', i: 2 });
  same([s.turn, s.grids[0][2].up], [1, true]);
});
test('take the discard: must be placed, or put back', () => {
  const s = play(G(), 0, { type: 'take' });
  same([s.held.v, s.discard.length], [0, 0]);
  refused(() => play(s, 0, { type: 'discardHeld' }), 'discarding the discard');
  const back = play(s, 0, { type: 'putBack' });
  same([back.discard, back.phase, back.turn], [[0], 'turn', 0]);
  const put = play(s, 0, { type: 'place', i: 0 });
  same([put.grids[0][0], put.discard, put.turn], [{ v: 0, up: true }, [12], 1]);
});
test('a drawn tile can’t be put back for another', () => {
  const s = play(G(), 0, { type: 'draw' });
  refused(() => play(s, 0, { type: 'putBack' }), 'put back a drawn tile');
  refused(() => play(s, 0, { type: 'draw' }), 'second draw');
  refused(() => play(s, 0, { type: 'take' }), 'take while holding');
  refused(() => play(s, 0, { type: 'flip', i: 5 }), 'peek while holding');
});
test('no moves out of turn, and no placing without a tile', () => {
  const s = G();
  for (const type of ['draw', 'take', 'place', 'flip']) refused(() => play(s, 1, { type, i: 4 }), `${type} out of turn`);
  refused(() => play(s, 0, { type: 'place', i: 4 }), 'nothing in hand');
  refused(() => play(s, 0, { type: 'flip', i: 4 }), 'free peek');
});
test('a refused move changes nothing', () => {
  const s = G(), before = show(s);
  try { play(s, 0, { type: 'flip', i: 4 }); } catch { /* expected */ }
  play(s, 0, { type: 'draw' });
  same(show(s), before);
});

/* ---------- Hidden information ---------- */

test('the screen never receives a hidden value', () => {
  let s = G();
  const check = st => [0, 1].forEach(who => {
    const v = viewFor(st, who);
    ok(!('draw' in v) && !('discard' in v) && !('log' in v), 'pile contents in view');
    v.grids.forEach((g, p) => g.forEach((c, i) => { if (c && !c.up) { same(Object.keys(c), ['up']); ok(!st.grids[p][i].up); } }));
  });
  check(s);
  s = play(s, 0, { type: 'draw' }); check(s);
  same([viewFor(s, 0).held.v, viewFor(s, 1).held.v], [7, null], 'drawn tile');
  same(viewFor(play(G(), 0, { type: 'take' }), 1).held.v, 0, 'a taken discard is public');
});

test('the score tracker stays one turn behind each player', () => {
  same(viewFor(start(), 0).tally, null, 'before play');
  let s = G(); same(viewFor(s, 0).tally, [23, 3]);              // 12+11 against 1+2
  s = run(s, [[0, 'draw'], [0, 'place', 0]]);                   // 12 becomes 7
  same(viewFor(s, 0).tally, [23, 3], 'player 0’s move doesn’t show yet');
  s = run(s, [[1, 'draw'], [1, 'place', 1]]);                   // 2 becomes 5
  same(viewFor(s, 0).tally, [23, 3]);
  s = run(s, [[0, 'draw'], [0, 'place', 1]]);
  same(viewFor(s, 0).tally, [18, 3], 'now their previous move shows');
});

/* ---------- Columns ---------- */

test('three the same in a column are removed', () => {
  const s = run(setup(start([5, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12], A, 5), [0, 4]), [[0, 'take'], [0, 'place', 8]]);
  same([0, 4, 8].map(i => s.grids[0][i]), [null, null, null]);
  same(s.discard, [9, 5, 5, 5]); same(s.cleared[0], [{ c: 0, v: 5 }]);
  same(everyCard(s), sorted(buildDeck()));
});
test('hidden matches are not removed or given away early', () => {
  const s = setup(start([5, 1, 2, 3, 5, 6, 7, 8, 5, 10, 11, 12], A), [0, 4]);
  same(s.cleared, [[], []]); ok(s.grids[0][8] && !s.grids[0][8].up);
});
test('three the same in a row stay put', () => {
  const s = run(setup(start([5, 5, 1, 3, 4, 6, 7, 8, 9, 10, 11, 12], A, 5), [0, 1]), [[0, 'take'], [0, 'place', 2]]);
  same(s.cleared[0], []);
});
test('an empty space can’t be used', () => {
  const s = position(G(), { grids: [up([null, 1, 2, 3, null, 4, 5, 6, null, 7, 8, 9]), G().grids[1]] });
  refused(() => play(play(s, 0, { type: 'take' }), 0, { type: 'place', i: 0 }), 'empty space');
});

/* ---------- Ending a round ---------- */

// Player 0 has one hidden tile left at place 11.
function nearEnd(mine, theirs, extra = {}) {
  const g0 = up(mine); g0[11].up = false;
  const g1 = theirs.map((v, i) => (v === null ? null : { v, up: i < 2 }));
  return position(G(), { grids: [g0, g1], ...extra });
}
const LOW = [0, 0, -1, 1, 1, 0, 0, 2, 0, 1, 2, 1];                 // 7
const HIGH = [9, 8, 7, 6, 5, 9, 8, 7, 4, 3, 9, 8];                 // 83

test('last tile turned: the other player gets exactly one more turn', () => {
  let s = flipTurn(nearEnd(LOW, HIGH), 0, 11);
  same([s.ender, s.turn, s.phase], [0, 1, 'turn']);
  s = run(s, [[1, 'draw'], [1, 'place', 0]]);
  same([s.phase, s.turn], ['roundEnd', null]);
  ok(s.grids.flat().every(c => !c || c.up), 'everything is revealed');
  refused(() => play(s, 0, { type: 'draw' }), 'playing on after the round');
});
test('clearing the last hidden tile’s column also ends the round', () => {
  const s = play(play(nearEnd([0, 1, 2, 5, 1, 2, 3, 5, 2, 3, 4, 9], HIGH, { discard: [5] }), 0, { type: 'take' }), 0, { type: 'place', i: 11 });
  same([s.ender, s.turn, s.cleared[0].length], [0, 1, 1]);
});
test('columns matched by the final reveal are removed before scoring', () => {
  let s = flipTurn(nearEnd(LOW, [9, 9, 8, 6, 5, 9, 8, 7, 4, 9, 8, 5]), 0, 11);
  s = run(s, [[1, 'draw'], [1, 'place', 0]]);
  same(s.last.endCleared.map(x => [x.p, x.c, x.v]), [[1, 1, 9], [1, 2, 8]]);
  same(s.rounds[0].columns, [0, 2]);
});

/* ---------- Scoring ---------- */

test('doubling: only a positive score, only without the outright lowest', () => {
  same(scoreRound([10, 20], 0), { doubled: false, scores: [10, 20] });
  same(scoreRound([20, 10], 0), { doubled: true, scores: [40, 10] });
  same(scoreRound([15, 15], 0), { doubled: true, scores: [30, 15] }, 'tie');
  same(scoreRound([10, 20], 1), { doubled: true, scores: [10, 40] });
  same(scoreRound([0, -3], 0), { doubled: false, scores: [0, -3] }, 'zero');
  same(scoreRound([-1, -4], 0), { doubled: false, scores: [-1, -4] }, 'negative');
});
const finish = (s) => { let t = flipTurn(s, 0, 11); return run(t, [[1, 'draw'], [1, 'place', 0]]); };
test('round scores add to the totals, and the player who ended starts next', () => {
  let s = finish(nearEnd(LOW, HIGH, { totals: [10, 3] }));
  const r = s.rounds[0];
  same(r.raw[0], 7); same(s.totals, [10 + r.scores[0], 3 + r.scores[1]]);
  same(s.phase, 'roundEnd');
  s = play(s, 1, { type: 'nextRound' });
  same([s.round, s.phase, s.grids.map(faceDown), s.starter], [2, 'setup', [12, 12], 0]);
  same(everyCard(s), sorted(buildDeck()));
  s = setup(s); same(s.turn, 0);
});
test('the match ends at exactly 100, and lowest total wins', () => {
  const theirs = finish(nearEnd(LOW, HIGH)).rounds[0].scores[1];
  const at99 = finish(nearEnd(LOW, HIGH, { totals: [0, 99 - theirs] }));
  same([at99.totals[1], at99.phase], [99, 'roundEnd']);
  const at100 = finish(nearEnd(LOW, HIGH, { totals: [0, 100 - theirs] }));
  same([at100.totals[1], at100.phase, at100.winner], [100, 'gameEnd', 0]);
  refused(() => play(at100, 0, { type: 'nextRound' }), 'another round after the match');
});
test('equal totals at the end are a draw', () => {
  const r = finish(nearEnd(LOW, HIGH)).rounds[0].scores;
  const s = finish(nearEnd(LOW, HIGH, { totals: [120 - r[0], 120 - r[1]] }));
  same([s.phase, s.winner], ['gameEnd', -1]);
});

/* ---------- Draw pile runs out ---------- */

test('an empty draw pile is refilled from the discards, keeping the top one', () => {
  const g = G(), all = [...g.discard, ...g.draw];
  const s = play(position(g, { draw: [], discard: all }), 0, { type: 'draw' });
  same(s.discard, [all.at(-1)]); same(s.draw.length, all.length - 2);
  same(everyCard(s), sorted(buildDeck()));
});

/* ---------- Whole matches ---------- */

function randomMatch() {
  let s = createMatch(PLAYERS), n = 0;
  const all = show(sorted(buildDeck()));
  while (s.phase !== 'gameEnd') {
    if (++n > 20000) throw new Error('match never ended');
    if (show(everyCard(s)) !== all) throw new Error('a card was lost or duplicated');
    if (s.phase === 'roundEnd') { s = play(s, 0, { type: 'nextRound' }); continue; }
    const p = s.phase === 'setup' ? (faceUp(s.grids[0]) < 2 ? 0 : 1) : s.turn;
    const pick = f => { const o = s.grids[p].map((c, i) => (c && f(c) ? i : -1)).filter(i => i >= 0); return o[randomInt(o.length)]; };
    const type = { setup: 'flip', reveal: 'flip', turn: ['draw', 'take'][randomInt(2)], held: s.held?.from === 'draw' && randomInt(2) ? 'discardHeld' : 'place' }[s.phase];
    s = play(s, p, { type, i: type === 'flip' ? pick(c => !c.up) : type === 'place' ? pick(() => true) : undefined });
  }
  return s;
}
test('40 random matches play to the end with no card lost, and totals add up', () => {
  for (let i = 0; i < 40; i++) {
    const s = randomMatch();
    [0, 1].forEach(p => same(s.totals[p], s.rounds.reduce((t, r) => t + r.scores[p], 0)));
    ok(Math.max(...s.totals) >= 100);
    ok(s.rounds.slice(0, -1).every(r => Math.max(...r.totals) < 100), 'should have stopped earlier');
  }
});

/* ---------- Themes ---------- */

test('every theme has its own title and can draw its scene, tile back and pictures', () => {
  same(new Set(THEMES.map(t => t.id)).size, THEMES.length, 'ids'); same(new Set(THEMES.map(t => t.name)).size, THEMES.length, 'titles');
  for (const { id } of THEMES) for (const art of [scene(id), backArt(id), emblem(id), ...['neg', 'zero', 'low', 'mid', 'high'].map(g => motif(id, g))]) ok(!/undefined|NaN/.test(art), `${id} has a gap in its drawing`);
});
test('scenery and tile backs are complete pictures the browser can load', () => {
  for (const { id } of THEMES) for (const svg of [scene(id), backArt(id)]) { // as pictures they have to be tidy: every shape closed, and nothing borrowed from the page
    const open = [];
    for (const [, close, name, rest] of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[\w:-]+="[^"<]*")*\s*\/?)>/g)) { if (close) same(open.pop(), name, `${id} closes`); else if (!rest.endsWith('/')) open.push(name); }
    same(open.length, 0, `${id} has an open shape`); same(svg.split('<').length, svg.match(/<\/?[a-zA-Z]+(?:\s+[\w:-]+="[^"<]*")*\s*\/?>/g).length + 1, `${id} has a mistake in a shape`);
    ok(!/var\(|class=|&(?!amp;|lt;|#)/.test(svg), `${id} relies on the page`);
  }
});
test('every theme’s figure can react, moving only parts it has, in ways that are cheap to draw', () => {
  for (const { id } of THEMES) {
    const m = MOVES[id]; ok(m?.rain.length && (m.up || m.out), `${id} has nothing to throw`); same(m.say.length, 2, id);
    for (const [part, , frames, ms, more] of [...m.tap, ...m.cheer]) {
      ok(new RegExp(`class="${part}"`).test(FIGURES[id]), `${id} has no ${part}`);
      ok(frames ? frames.every(f => f === 'none' || /^((translate[XY]?|rotate|scale)\([^()]+\) ?)+$/.test(f)) : more.fade, `${id} ${part} moves in a costly way`);
      ok(ms * (more?.times || 1) + (more?.step || 0) * 3 <= 2400, `${id} ${part} is cut short`);
    }
  }
});
test('Pixcellent’s two cats each have a fluttering scarf and goggles that go up and down', () => {
  for (const name of ['boops', 'sunshine']) {
    const own = FIGURES.pixel.split(`class="cat ${name}">`)[1].split('class="cat ')[0], wind = own.split('class="wind">')[1].split('</g>')[0].match(/<image[^>]+>/g);
    same(wind.length, 12); same(new Set(wind.map(i => i.match(/href="([^"]+)"/)[1])).size, 12); same(wind.filter(i => i.includes('opacity="1"')).length, 1);
    for (const at of ['up', 'down']) ok(own.includes(`class="${at}"`), `${name} has no goggles ${at}`);
  }
  // Their arms: every pose asked for is drawn, in time order, and the two cats never move alike
  for (const [cat, acts] of Object.entries(ACTS)) for (const steps of [acts.tap, acts.away, acts.here, acts.ohno, ...acts.hops]) { ok(steps.every(([pose, at], i) => POSES[cat][pose] && at < 1 && at >= (i ? steps[i - 1][1] : 0)), `${cat} ${show(steps)}`); }
  for (const what of ['tap', 'away', 'here']) { ok(ACTS.boops[what].length > 2); ok(show(ACTS.boops[what]) !== show(ACTS.sunshine[what]), what); }
  for (const part of ['pose', 'look']) same((mascot('pixel').match(new RegExp(`class="${part}"[^>]*opacity="1"`, 'g')) || []).length, 2, `only the resting ${part} shows`);
  // Every in-between picture an act asks for is there, in time order, and everyone ends up standing still
  for (const cat of ['boops', 'sunshine']) {
    const own = FIGURES.pixel.split(`class="cat ${cat}">`)[1].split('class="cat ')[0], has = (part, at) => own.includes(`class="${part}" data-at="${at.replace('>', '&gt;')}"`), a = ACTS[cat];
    for (const [steps, ms] of [[a.tap, 900], [a.away, 800], [a.here, 1150], [a.ohno, 1300], [hops(cat, 6), 2880]]) { const all = film(steps, ms);
      same(all.at(-1)[0], 'rest'); all.forEach(([pose, at], i) => { ok(has('pose', pose) && has('look', faceOf(cat, pose)), `${cat} has no ${pose}`); ok(at >= 0 && at < 1 && (!i || at > all[i - 1][1]), `${cat} ${pose} is out of order`); }); }
  }
  ok(MOVES.pixel.swap); ok(/data-cat="boops" data-goggles="up"/.test(mascot('pixel'))); ok(!/data-cat/.test(mascot('code')));
});
test('"Surprise me" gives every round a new look, in an order both phones agree on', () => {
  for (const id of ['m1', 'abc123', createMatch([{ name: 'A' }, { name: 'B' }]).id]) {
    const looks = THEMES.map((_, i) => lookFor(id, i + 1));
    same(new Set(looks).size, THEMES.length, 'looks before one repeats'); same(looks.every((x, i) => x === lookFor(id, i + 1)), true, 'the same order every time');
    ok(lookFor(id, THEMES.length + 1) !== looks.at(-1), 'no look twice in a row');
  }
  const first = {}; for (let i = 0; i < 1600; i++) { const x = lookFor(`match-${i}`, 1); first[x] = (first[x] || 0) + 1; }
  same(Object.keys(first).length, THEMES.length, 'every look can come first'); ok(Object.values(first).every(n => n > 50 && n < 160), 'none is favoured');
});
test('themes are listed in order of name', () => { const names = THEMES.map(t => t.name); same(names, [...names].sort((a, b) => a.localeCompare(b, 'en'))); });
test('theme ids never change, so saved choices keep working', () => {
  const ids = THEMES.map(t => t.id);
  ['refined', 'hybrid', 'contemporary', 'forest', 'castle', 'snow', 'christmas', 'space', 'sea', 'footy', 'gridiron', 'matilda', 'quilt', 'code', 'pixel', 'coffee', 'jazz', 'mobile'].forEach(id => ok(ids.includes(id), `${id} is missing`));
});
test('every theme has at least three turn tunes, shared with no other theme', () => {
  THEMES.forEach(({ id }) => ok(TURN[id]?.length >= 3, `${id} has too few`));
  const all = Object.values(TURN).flat(); same(new Set(all).size, all.length, 'repeated tune');
});
test('every theme has its own sound for clearing a column', () => {
  THEMES.forEach(({ id }) => ok(typeof CLEAR[id] === 'function', `${id} has none`));
  same(new Set(Object.values(CLEAR)).size, THEMES.length, 'repeated sound');
});
test('every theme has its own "oh no" for when the other player clears one', () => {
  THEMES.forEach(({ id }) => ok(typeof OHNO[id] === 'function', `${id} has none`));
  same(new Set(Object.values(OHNO)).size, THEMES.length, 'repeated sound');
});

test('no sound is used for two different moments, and each has a level', () => {
  const all = THEMES.flatMap(({ id }) => [CLEAR[id], OHNO[id], ...TURN[id]]); same(new Set(all).size, all.length, 'used twice');
  THEMES.forEach(({ id }) => { same(LEVELS[id]?.length, 2 + TURN[id].length, id); ok(LEVELS[id].every(n => n > .2 && n < 5), `${id} is far too loud or quiet`); });
});

/* ---------- Statistics ---------- */

const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const match = (id, date, rounds, names = ['Ann', 'Bo'], log = []) => {
  let t = [0, 0];
  const rs = rounds.map(([a, b, ender = 0, doubled = false]) => { t = [t[0] + a, t[1] + b]; return { raw: doubled ? [a, b].map((n, p) => (p === ender ? n / 2 : n)) : [a, b], scores: [a, b], ender, starter: 0, doubled, totals: t, columns: [1, 0] }; });
  return { id, date, mode: 'shared', players: names.map(name => ({ name })), winner: t[0] === t[1] ? -1 : t[0] < t[1] ? 0 : 1, totals: t, rounds: rs, log };
};
test('history is saved once per match, survives reloading, and can be reset', () => {
  const store = memory(), rec = recordFrom(randomMatch(), 'shared');
  ok(saveMatch(rec, store)); ok(!saveMatch(rec, store), 'saved twice');
  same(loadHistory(store), [rec]);
  clearHistory(store); same(loadHistory(store), []);
});
test('one match can be left out of the history', () => {
  const store = memory(), a = match('1', '2026-01-01', [[10, 100]]), b = match('2', '2026-01-02', [[100, 10]]);
  saveMatch(a, store); saveMatch(b, store); removeMatch('1', store);
  same(loadHistory(store), [b]);
});
test('removing a match takes it out of every statistic and leaves the rest', () => {
  const store = memory(), a = match('1', '2026-01-01', [[10, 100]]), b = match('2', '2026-01-02', [[100, -5]]), c = match('3', '2026-01-03', [[20, 101]]);
  [a, b, c].forEach(m => saveMatch(m, store));
  removeMatch('2', store); removeMatch('never saved', store);
  same(playerStats(loadHistory(store), 'Ann'), playerStats([a, c], 'Ann'));
  same(playerStats(loadHistory(store), 'Bo'), playerStats([a, c], 'Bo'));
  same(playerStats(loadHistory(store), 'Ann').streak, 2, 'the streak joins up again');
});
test('damaged history doesn’t break the app', () => {
  const store = memory();
  store.setItem('twelve-history-v1', '{oops'); same(loadHistory(store), []);
  store.setItem('twelve-history-v1', '[null,{"id":"x"},5]'); same(loadHistory(store), []);
});
test('an exported file can be imported again without losing or repeating anything', () => {
  const from = memory(), to = memory(), recs = [1, 2, 3].map(i => ({ ...recordFrom(randomMatch(), 'shared'), id: `m${i}` }));
  recs.forEach(m => saveMatch(m, from));
  saveMatch(recs[0], to); saveMatch(match('mine', '2026-01-01', [[10, 100]]), to);
  const file = JSON.stringify(loadHistory(from), null, 2);
  same(importHistory(file, to), { added: 2, already: 1, bad: 0 });
  same(loadHistory(to).filter(m => m.id !== 'mine'), recs, 'every match comes back exactly as it was');
  same(importHistory(file, to), { added: 0, already: 3, bad: 0 }); same(loadHistory(to).length, 4);
  removeMatch('m2', to); same(importHistory(file, to).added, 1, 'a removed match can be brought back');
});
test('importing the wrong file changes nothing, and damaged matches are left out', () => {
  const store = memory(), good = match('ok', '2026-01-01', [[10, 100]], ['Ann', 'Bo'], [{ t: 'column', r: 1, p: 0, v: 5 }, { t: 'column', r: 1, p: 7, v: 5 }, null]);
  for (const text of ['', '{oops', '{}', '"hi"', 'Match,Date']) same(importHistory(text, store), null);
  same(importHistory('[]', store), { added: 0, already: 0, bad: 0 }); same(loadHistory(store), []);
  const spoil = change => { const m = structuredClone(good); change(m); return m; };
  const bad = [null, 5, {}, spoil(m => { m.date = 'soon'; }), spoil(m => { m.rounds[0].ender = 4; }), spoil(m => { m.rounds[0].scores = ['<b>', 1]; }), spoil(m => { m.players[0].name = ' '; }), spoil(m => { m.players[1].name = 'ANN'; }), spoil(m => { m.totals = [1e12, 1]; })];
  same(importHistory(JSON.stringify([...bad, { ...good, extra: 'x' }]), store), { added: 1, already: 0, bad: bad.length });
  const [m] = loadHistory(store);
  same(m.extra, undefined); same(m.log, [{ t: 'column', r: 1, p: 0, v: 5 }]);
  highlights(m); toCSV([m]); playerStats([m], 'Ann');
});
test('player statistics', () => {
  const h = [match('1', '2026-01-01', [[10, 60], [-3, 50]]), match('2', '2026-01-02', [[5, 101]]), match('3', '2026-01-03', [[80, 10, 0, true], [30, 12]]), match('4', '2026-01-04', [[100, 20]], ['bo ', 'Ann'])];
  const a = playerStats(h, 'ann');
  same([a.played, a.won, a.winRate, a.bestStreak, a.streak], [4, 3, 0.75, 2, 1]);
  same([a.avgFinal, a.bestRound, a.worstRound, a.lowestWin], [(7 + 5 + 110 + 20) / 4, -3, 80, 5]);
  same([a.columns, a.ended, a.doubled], [5, 5, 1]);
});
test('highlights come from what happened', () => {
  const m = match('1', '2026-01-01', [[40, 10, 0, true], [-4, 40], [0, 52, 1], [5, 6]], undefined, [{ t: 'column', r: 2, p: 0, v: 11 }]);
  const t = highlights(m).map(x => x.title);
  for (const x of ['Great comeback', 'Below zero', 'A perfect zero', 'Doubled!', 'By a single point', 'Column cleared']) ok(t.includes(x), `missing ${x}`);
  ok(highlights(m).some(x => x.text.includes('30 points behind')));
  for (const x of highlights(m)) ok(x.text.length <= 40, `too long for one line: ${x.text}`);
});
test('CSV export is one row per round and safe to open', () => {
  const lines = toCSV([match('1', '2026-01-01', [[10, 60], [3, 50]], ['=SUM(1)', 'Bo, "B"'])]).split('\r\n');
  same(lines.length, 3); ok(lines[1].includes(`'=SUM(1)`) && lines[1].includes('"Bo, ""B"""'));
});

/* ---------- Two-phone rooms ---------- */

test('two phones: join, take turns, and no third player', async () => {
  const net = memoryTransport(), h = net.as('host'), g = net.as('guest');
  const code = await createRoom(h, PLAYERS[0]);
  let seen = null; const stop = h.watch(code, d => { seen = d; });
  same(await joinRoom(g, code, PLAYERS[1]), 1);
  same(await joinRoom(g, code, PLAYERS[1]), 1, 'rejoining'); same(await joinRoom(h, code, PLAYERS[0]), 0, 'host rejoining');
  let err; try { await joinRoom(net.as('stranger'), code, PLAYERS[1]); } catch (e) { err = e; } ok(err, 'third player let in');
  // Both turn tiles over at the same moment
  await Promise.all([playInRoom(h, code, { type: 'flip', i: 0 }), playInRoom(g, code, { type: 'flip', i: 0 }), playInRoom(h, code, { type: 'flip', i: 1 }), playInRoom(g, code, { type: 'flip', i: 1 })]);
  const s = JSON.parse(seen.state); same(s.phase, 'turn');
  const wrong = s.turn === 0 ? g : h, right = s.turn === 0 ? h : g;
  err = null; try { await playInRoom(wrong, code, { type: 'draw' }); } catch (e) { err = e; } ok(err instanceof RuleError, 'played out of turn');
  await playInRoom(right, code, { type: 'draw' }); same(JSON.parse(seen.state).phase, 'held');
  stop();
});
test('two phones: the hurry-up clock reaches the player whose turn it is, and changes nothing else', async () => {
  const net = memoryTransport(), h = net.as('host'), g = net.as('guest');
  const code = await createRoom(h, PLAYERS[0]); await joinRoom(g, code, PLAYERS[1]);
  const read = async () => { const d = await h.get(code); return { d, s: JSON.parse(d.state) }; };
  const fields = Object.keys((await read()).d).sort().join();
  await nudgeInRoom(h, code); same((await read()).s.nudge, undefined, 'nobody’s turn yet');
  for (const [p, i] of [[h, 0], [g, 0], [h, 1], [g, 1]]) await playInRoom(p, code, { type: 'flip', i });
  const { s: before } = await read(), mover = before.turn === 0 ? h : g, waiter = before.turn === 0 ? g : h;
  await nudgeInRoom(mover, code); same((await read()).s.nudge, undefined, 'can’t hurry yourself');
  await nudgeInRoom(waiter, code); await nudgeInRoom(waiter, code);
  const { d, s: { nudge, ...rest } } = await read();
  same(nudge, { p: 1 - before.turn, n: 2 }); same(rest, before, 'the game is untouched'); same(Object.keys(d).sort().join(), fields, 'the shared record has the same fields');
  await playInRoom(mover, code, { type: 'draw' }); const after = (await read()).s; same(after.phase, 'held', 'play carries on'); same(after.nudge.n, 2);
});
test('two phones: a rematch asked for by both starts only one new match', async () => {
  const net = memoryTransport(), h = net.as('host'), g = net.as('guest');
  const code = await createRoom(h, PLAYERS[0]); await joinRoom(g, code, PLAYERS[1]);
  const old = randomMatch();
  await h.update(code, d => ({ ...d, state: JSON.stringify(old) }));
  await rematchInRoom(h, code, old.id);
  const first = JSON.parse((await h.get(code)).state).id;
  await rematchInRoom(g, code, old.id);
  const second = JSON.parse((await h.get(code)).state).id;
  ok(first !== old.id); same(second, first);
});

test('tile colours mean the same in every theme: blue, white, green, yellow, red', async () => {
  const at = new URL('../css/themes.css', import.meta.url);
  const css = at.protocol === 'file:' ? await (await import('node:fs/promises')).readFile(at, 'utf8') : await (await fetch(at)).text();
  const hue = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), hi = Math.max(r, g, b), d = hi - Math.min(r, g, b); return ((hi === r ? (g - b) / d : hi === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360; };
  const wanted = { neg: [195, 230], low: [80, 165], mid: [35, 55], high: [335, 375] };
  for (const { id } of THEMES) if (id !== 'coffee') { // Brewtiful's cups keep their own coffee colours
    const from = css.search(new RegExp(`\\[data-theme="${id}"\\] \\{\\n`)), block = css.slice(from, css.indexOf('\n}', from));
    for (const [g, [lo, hi]] of Object.entries(wanted)) {
      const deep = block.match(new RegExp(`--f-${g}: linear-gradient\\([^;]*(#[0-9a-f]{6})\\);`))?.[1]; ok(deep, `${id} has no ${g} colour`);
      const h = hue(deep); ok((h >= lo && h <= hi) || (h + 360 >= lo && h + 360 <= hi), `${id} ${g} is ${deep}, hue ${Math.round(h)}`);
    }
  }
});

test('every theme has its own picture for each group of numbers', () => {
  const all = THEMES.flatMap(({ id }) => {
    const five = ['neg', 'zero', 'low', 'mid', 'high'].map(g => motif(id, g));
    ok(five.every(x => x.length > 120), `${id} is missing a picture`); same(new Set(five).size, 5); return five;
  });
  same(all.length, THEMES.length * 5);
});

test('everything the installed app needs is there and gets published', async () => {
  const get = async name => { const at = new URL(`../${name}`, import.meta.url); return at.protocol === 'file:' ? new Uint8Array(await (await import('node:fs/promises')).readFile(at)) : new Uint8Array(await (await fetch(at)).arrayBuffer()); };
  const text = async name => new TextDecoder().decode(await get(name)), app = JSON.parse(await text('manifest.webmanifest'));
  same(app.name, 'TWELVE'); same(app.display, 'fullscreen');
  for (const purpose of ['any', 'maskable']) for (const size of ['192x192', '512x512']) ok(app.icons.some(i => i.purpose === purpose && i.sizes === size), `no ${purpose} icon at ${size}`);
  for (const i of app.icons.filter(i => i.type === 'image/png')) {
    const b = await get(i.src), at = new DataView(b.buffer, b.byteOffset);
    same(`${at.getUint32(16)}x${at.getUint32(20)}`, i.sizes, i.src);
  }
  // An installed app only picks up a new icon if its name changes, so each name ends in a fingerprint of the picture
  for (const i of app.icons) {
    const print = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await get(i.src)))].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 8);
    ok(i.src.includes(`-${print}.`), `${i.src} has changed: rename it to end in -${print}`);
  }
  for (const s of app.screenshots) ok((await get(s.src)).length > 1000, s.src);
  if (typeof process === 'undefined') return; // the rest is about publishing
  const { siteFiles, filledIn } = await import('../tools/build.mjs'), files = siteFiles(), sw = filledIn();
  ok(/node tools\/build\.mjs/.test(await text('.github/workflows/deploy.yml')), 'the site is published another way');
  for (const i of [...app.icons, ...app.screenshots]) ok(files.includes(i.src), `${i.src} is left out of the published site`);
  // Offline play: everything a page asks for has to be in the copy kept on the device
  ok(/const VERSION = '[0-9a-f]{12}';/.test(sw), 'no version'); const kept = JSON.parse(sw.match(/const FILES = (\[.*\]);/)[1]);
  const wanted = [...(await text('index.html')).matchAll(/(?:href|src)="([^":]+)"/g)].map(m => m[1]);
  for (const f of files.filter(f => /^js\/[^/]+\.js$/.test(f))) for (const m of (await text(f)).matchAll(/from '\.\/([^']+)'/g)) wanted.push(`js/${m[1]}`);
  for (const m of (await text('css/themes.css')).matchAll(/url\("(fonts\/[^"]+)"/g)) wanted.push(`css/${m[1]}`);
  ok(wanted.length > 30, 'too few found'); for (const f of new Set(wanted)) ok(kept.includes(f), `${f} would be missing offline`);
  same(files.filter(f => f.startsWith('js/sounds/')).every(f => kept.includes(f)), true, 'every sound kept');
  // A recording that is named wrongly would be silent, and one nobody plays is a waste to download
  const code = await text('js/sound.js'), list = files.filter(f => f.startsWith('js/sounds/')).map(f => f.slice(10, -4)), loaded = [...code.match(/VOICED = \{([\s\S]*?)\n\};/)[1].matchAll(/'([\w-]+)'/g)].map(m => m[1]);
  for (const n of loaded) ok(list.includes(n), `${n} has no recording`);
  for (const n of list) ok(code.split(`'${n}'`).length > (loaded.includes(n) ? 2 : 1), `${n} is never played`);
  // The phone reads the icon list as the app opens: a saved one would hide a new icon, so it comes fresh when online
  const listen = {}, home = 'https://x.test/', saved = { [`${home}manifest.webmanifest`]: 'saved list', [`${home}index.html`]: 'saved page' };
  const run = (online, path) => new Promise(done => {
    new Function('self', 'caches', 'fetch', 'Response', sw)({ location: `${home}sw.js`, addEventListener: (n, f) => { listen[n] = f; } },
      { open: async () => ({ match: async f => saved[f] }) }, async () => { if (!online) throw new Error('offline'); return 'fresh'; }, { error: () => 'error' });
    listen.fetch({ request: { url: home + path, method: 'GET' }, respondWith: r => done(r) });
  });
  same([await run(true, 'manifest.webmanifest'), await run(false, 'manifest.webmanifest'), await run(true, '')], ['fresh', 'saved list', 'saved page'], 'where files come from');
});

export async function runAll() {
  const results = [];
  for (const [name, fn] of tests) {
    try { await fn(); results.push({ name, ok: true }); } catch (e) { results.push({ name, ok: false, error: e.message }); }
  }
  return results;
}
