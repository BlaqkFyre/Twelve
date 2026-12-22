// TWELVE rules engine. No screen code in here: it only knows cards, turns and scores.
//
// Fairness: the 150 cards are shuffled once per round, before anything is dealt, and the order is then
// fixed. Nothing later in the game looks at scores, players or hidden cards to change what comes next.

export const DECK_SPEC = [[-2, 5], [-1, 10], [0, 15], ...Array.from({ length: 12 }, (_, i) => [i + 1, 10])];
export const COLS = 4, ROWS = 3, CELLS = 12, TARGET = 100;

export class RuleError extends Error {}
const refuse = msg => { throw new RuleError(msg); };

/* ---------- Deck and shuffle ---------- */

export function buildDeck() {
  return DECK_SPEC.flatMap(([value, count]) => Array(count).fill(value));
}

// A whole number from 0 to n-1, every one equally likely. Uses the browser's cryptographic random source.
// Values past the last full multiple of n are thrown away, otherwise low numbers would come up slightly more.
export function randomInt(n) {
  const limit = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint32Array(1);
  do { crypto.getRandomValues(buf); } while (buf[0] >= limit);
  return buf[0] % n;
}

// Fisher-Yates: every possible order of the cards is equally likely.
export function shuffle(cards, rnd = randomInt) {
  const a = cards.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- Match and round set-up ---------- */

// opts.rnd and opts.deck exist for tests (a known card order). deck[0] is the top card.
export function createMatch(players, opts = {}) {
  const state = {
    format: 1,
    id: opts.id || newId(),
    date: opts.date || new Date().toISOString(),
    players: players.map(p => ({ name: p.name })),
    totals: [0, 0], round: 0, rounds: [], log: [],
    winner: null, seq: 0, starter: null, ender: null,
  };
  deal(state, opts);
  return state;
}

function newId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(16).padStart(2, '0')).join('');
}

function deal(s, opts) {
  const top = opts.deck ? opts.deck.slice() : shuffle(buildDeck(), opts.rnd);
  s.draw = top.reverse(); // the top of the pile is the end of the array
  s.grids = [[], []];
  for (let i = 0; i < CELLS; i++) for (const p of [0, 1]) s.grids[p].push({ v: s.draw.pop(), up: false });
  s.discard = [s.draw.pop()];
  s.round += 1;
  s.starter = s.ender; // whoever ended the last round starts this one; null in round 1
  s.ender = null;
  s.turn = null;
  s.held = null;
  s.phase = 'setup';
  s.cleared = [[], []];
  s.tally = null;
  s.last = { type: 'deal' };
  s.seq += 1;
}

/* ---------- Helpers ---------- */

export const faceUp = grid => grid.filter(c => c && c.up).length;
export const faceDown = grid => grid.filter(c => c && !c.up).length;
const sumUp = grid => grid.reduce((t, c) => t + (c && c.up ? c.v : 0), 0);

function clearColumns(s, p) {
  const done = [];
  for (let c = 0; c < COLS; c++) {
    const at = [c, c + COLS, c + 2 * COLS];
    const cells = at.map(i => s.grids[p][i]);
    if (cells.every(x => x && x.up && x.v === cells[0].v)) {
      const v = cells[0].v;
      at.forEach(i => { s.grids[p][i] = null; s.discard.push(v); });
      s.cleared[p].push({ c, v });
      s.log.push({ t: 'column', r: s.round, p, v });
      done.push({ p, c, v });
    }
  }
  return done;
}

/* ---------- Moves ---------- */

// Returns a new state; the one passed in is never changed. Throws RuleError if the move isn't allowed.
export function play(state, p, move, opts = {}) {
  const s = structuredClone(state);
  if (move.type === 'nextRound') {
    if (s.phase !== 'roundEnd') refuse('This round isn’t finished yet.');
    deal(s, opts);
    return s;
  }
  if (s.phase === 'roundEnd' || s.phase === 'gameEnd') refuse('This round is over.');
  if (p !== 0 && p !== 1) refuse('Unknown player.');

  if (s.phase === 'setup') {
    if (move.type !== 'flip') refuse('Turn over two tiles first.');
    if (faceUp(s.grids[p]) >= 2) refuse('You’ve already turned over two tiles.');
    flip(s, p, move.i);
    s.last = { type: 'setupFlip', p, i: move.i };
    if (s.grids.every(g => faceUp(g) === 2)) begin(s, opts);
    s.seq += 1;
    return s;
  }

  if (p !== s.turn) refuse('It’s not your turn.');
  switch (move.type) {
    case 'draw':
      if (s.phase !== 'turn') refuse('You already have a tile in hand.');
      if (!s.draw.length) { // pile used up: shuffle the discards, leaving the top one in place
        const top = s.discard.pop();
        s.draw = shuffle(s.discard, opts.rnd);
        s.discard = [top];
        s.log.push({ t: 'reshuffle', r: s.round });
      }
      s.held = { v: s.draw.pop(), from: 'draw' };
      s.phase = 'held';
      s.last = { type: 'draw', p };
      break;
    case 'take':
      if (s.phase !== 'turn') refuse('You already have a tile in hand.');
      s.held = { v: s.discard.pop(), from: 'discard' };
      s.phase = 'held';
      s.last = { type: 'take', p };
      break;
    case 'putBack': // safe to undo: the discard was already visible to both players
      if (s.phase !== 'held' || s.held.from !== 'discard') refuse('You can only put back a tile from the discard pile.');
      s.discard.push(s.held.v);
      s.held = null;
      s.phase = 'turn';
      s.last = { type: 'putBack', p };
      break;
    case 'place': {
      if (s.phase !== 'held') refuse('Pick up a tile first.');
      const cell = s.grids[p][move.i];
      if (!cell) refuse('That space is empty.');
      s.grids[p][move.i] = { v: s.held.v, up: true };
      s.discard.push(cell.v);
      s.last = { type: 'place', p, i: move.i, from: s.held.from, v: s.held.v, out: cell.v, wasHidden: !cell.up };
      s.held = null;
      finishTurn(s, p);
      break;
    }
    case 'discardHeld':
      if (s.phase !== 'held') refuse('Pick up a tile first.');
      if (s.held.from !== 'draw') refuse('A tile from the discard pile must be placed on your board.');
      s.discard.push(s.held.v);
      s.last = { type: 'discardHeld', p, v: s.held.v };
      s.held = null;
      s.phase = 'reveal';
      break;
    case 'flip':
      if (s.phase !== 'reveal') refuse('You can’t turn over a tile right now.');
      flip(s, p, move.i);
      s.last = { type: 'flip', p, i: move.i, v: s.grids[p][move.i].v, dropped: s.discard.at(-1) };
      finishTurn(s, p);
      break;
    default:
      refuse('Unknown move.');
  }
  s.seq += 1;
  return s;
}

function flip(s, p, i) {
  const cell = s.grids[p][i];
  if (!cell) refuse('That space is empty.');
  if (cell.up) refuse('That tile is already face up.');
  cell.up = true;
}

function begin(s, opts) {
  if (s.starter === null) {
    const [a, b] = s.grids.map(sumUp);
    s.starter = a === b ? (opts.rnd || randomInt)(2) : a > b ? 0 : 1;
    s.last.start = { by: a === b ? 'chance' : 'highest', sums: [a, b] };
  } else {
    s.last.start = { by: 'ended' };
  }
  s.tally = { now: s.grids.map(sumUp), shown: s.grids.map(sumUp) };
  s.turn = s.starter;
  s.phase = 'turn';
}

function finishTurn(s, p) {
  s.last.cleared = clearColumns(s, p);
  // The score tracker runs one turn behind: what p was showing before the turn they've just taken
  s.tally ||= { now: s.grids.map(sumUp), shown: [] };
  s.tally = { shown: s.tally.now.map((n, i) => (i === p ? n : s.tally.shown[i] ?? n)), now: s.tally.now.map((n, i) => (i === p ? sumUp(s.grids[p]) : n)) };
  if (s.ender !== null) return finishRound(s);
  if (faceDown(s.grids[p]) === 0) {
    s.ender = p;
    s.log.push({ t: 'ended', r: s.round, p });
  }
  s.turn = 1 - p;
  s.phase = 'turn';
}

export function scoreRound(raw, ender) {
  const lowest = raw[ender] < raw[1 - ender];
  const doubled = !lowest && raw[ender] > 0;
  return { doubled, scores: raw.map((n, p) => (p === ender && doubled ? n * 2 : n)) };
}

function finishRound(s) {
  s.grids.forEach(g => g.forEach(c => { if (c) c.up = true; }));
  s.last.endCleared = [0, 1].flatMap(p => clearColumns(s, p));
  const raw = s.grids.map(sumUp);
  const { doubled, scores } = scoreRound(raw, s.ender);
  s.totals = s.totals.map((t, p) => t + scores[p]);
  s.rounds.push({ raw, scores, ender: s.ender, starter: s.starter, doubled, totals: s.totals.slice(), columns: s.cleared.map(c => c.length) });
  s.turn = null;
  if (s.totals.some(t => t >= TARGET)) {
    s.phase = 'gameEnd';
    s.winner = s.totals[0] === s.totals[1] ? -1 : s.totals[0] < s.totals[1] ? 0 : 1; // -1 is a draw
  } else {
    s.phase = 'roundEnd';
  }
}

/* ---------- What the screen is allowed to know ---------- */

// The interface is only ever given this view. Face-down tiles and the draw pile carry no value at all,
// so a hidden number can't leak on to the page. viewer: 0 or 1; the other player's drawn tile is hidden too.
export function viewFor(s, viewer) {
  return {
    id: s.id, players: s.players, totals: s.totals, round: s.round, rounds: s.rounds, phase: s.phase,
    turn: s.turn, starter: s.starter, ender: s.ender, winner: s.winner, cleared: s.cleared, last: s.last, seq: s.seq,
    tally: s.tally?.shown ?? null, // face-up totals, one turn behind
    drawCount: s.draw.length,
    discardCount: s.discard.length,
    discardTop: s.discard.length ? s.discard.at(-1) : null,
    held: s.held && { from: s.held.from, v: s.held.from === 'draw' && viewer !== s.turn ? null : s.held.v },
    grids: s.grids.map(g => g.map(c => c && (c.up ? { up: true, v: c.v } : { up: false }))),
  };
}
