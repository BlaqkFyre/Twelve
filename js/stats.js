// Match history, player statistics and highlights. Everything is worked out from saved match records,
// so the numbers can always be rebuilt from the history.

const KEY = 'twelve-history-v1';

export const nameKey = name => name.trim().toLowerCase();

export function recordFrom(s, mode) {
  return {
    id: s.id, date: s.date, mode, players: s.players, winner: s.winner, totals: s.totals,
    rounds: s.rounds, log: s.log.filter(e => e.t !== 'reshuffle'),
  };
}

const isRecord = m => m && typeof m.id === 'string' && typeof m.date === 'string' && [0, 1, -1].includes(m.winner)
  && Array.isArray(m.players) && m.players.length === 2 && m.players.every(p => p && typeof p.name === 'string')
  && Array.isArray(m.totals) && m.totals.length === 2 && m.totals.every(Number.isFinite)
  && Array.isArray(m.log)
  && Array.isArray(m.rounds) && m.rounds.length > 0
  && m.rounds.every(r => r && [r.raw, r.scores, r.totals, r.columns].every(a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite)));

export function loadHistory(store = localStorage) {
  try {
    const list = JSON.parse(store.getItem(KEY) || '[]');
    return Array.isArray(list) ? list.filter(isRecord) : [];
  } catch { return []; }
}

// Saving the same match twice (a refresh, or both phones) keeps one copy.
export function saveMatch(record, store = localStorage) {
  const list = loadHistory(store);
  if (list.some(m => m.id === record.id)) return false;
  list.push(record);
  store.setItem(KEY, JSON.stringify(list));
  return true;
}

export function removeMatch(id, store = localStorage) {
  store.setItem(KEY, JSON.stringify(loadHistory(store).filter(m => m.id !== id)));
}

/* ---------- Import ---------- */

const pairOf = (a, ok) => Array.isArray(a) && a.length === 2 && a.every(ok);
const whole = (least, most) => n => Number.isInteger(n) && n >= least && n <= most;
const seat = whole(0, 1), points = whole(-9999, 9999), count = whole(0, 99);

// A match from a file is rebuilt from the parts we know, so nothing odd in the file reaches the app.
function cleanRecord(m) {
  if (!isRecord(m) || !m.id || m.id.length > 80 || Number.isNaN(Date.parse(m.date)) || !pairOf(m.totals, points)) return null;
  const names = m.players.map(p => p.name.trim().slice(0, 12));
  if (names.some(n => !n) || nameKey(names[0]) === nameKey(names[1]) || m.rounds.length > 500) return null;
  if (!m.rounds.every(r => seat(r.ender) && [r.raw, r.scores, r.totals].every(a => pairOf(a, points)) && pairOf(r.columns, count))) return null;
  return {
    id: m.id, date: new Date(m.date).toISOString(), mode: m.mode === 'online' ? 'online' : 'shared', players: names.map(name => ({ name })), winner: m.winner, totals: [...m.totals],
    rounds: m.rounds.map(r => ({ raw: [...r.raw], scores: [...r.scores], ender: r.ender, starter: r.starter === 1 ? 1 : 0, doubled: r.doubled === true, totals: [...r.totals], columns: [...r.columns] })),
    log: m.log.filter(e => e && ['column', 'ended'].includes(e.t) && count(e.r) && seat(e.p) && (e.t === 'ended' || points(e.v)))
      .map(({ t, r, p, v }) => (t === 'column' ? { t, r, p, v } : { t, r, p })),
  };
}

// Adds the matches in an exported file to the ones already here. Nothing here is changed or lost.
// Returns how many were added, already here, or unreadable, or null when it isn't a statistics file.
export function importHistory(text, store = localStorage) {
  let list;
  try { list = JSON.parse(text.replace(/^\ufeff/, '')); } catch { return null; }
  if (!Array.isArray(list)) return null;
  const here = loadHistory(store), ids = new Set(here.map(m => m.id)), out = { added: 0, already: 0, bad: 0 };
  for (const item of list) {
    const m = cleanRecord(item);
    if (!m) out.bad++;
    else if (ids.has(m.id)) out.already++;
    else { ids.add(m.id); here.push(m); out.added++; }
  }
  if (out.added) store.setItem(KEY, JSON.stringify(here));
  return out;
}

export function clearHistory(store = localStorage) { store.removeItem(KEY); }

/* ---------- Per-player statistics ---------- */

const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const min = a => (a.length ? Math.min(...a) : null);
const max = a => (a.length ? Math.max(...a) : null);

export function playerNames(history) {
  const seen = new Map();
  for (const m of history) for (const p of m.players) seen.set(nameKey(p.name), p.name);
  return [...seen.values()];
}

export function playerStats(history, name) {
  const key = nameKey(name);
  const games = history
    .map(m => ({ m, p: m.players.findIndex(x => nameKey(x.name) === key) }))
    .filter(g => g.p >= 0)
    .sort((a, b) => a.m.date.localeCompare(b.m.date));
  const rounds = games.flatMap(({ m, p }) => m.rounds.map(r => ({ r, p })));
  const scores = rounds.map(({ r, p }) => r.scores[p]);
  let run = 0, best = 0;
  for (const { m, p } of games) { run = m.winner === p ? run + 1 : 0; best = Math.max(best, run); }
  const won = games.filter(({ m, p }) => m.winner === p);
  return {
    name,
    played: games.length,
    won: won.length,
    drawn: games.filter(({ m }) => m.winner === -1).length,
    winRate: games.length ? won.length / games.length : null,
    avgFinal: mean(games.map(({ m, p }) => m.totals[p])),
    avgRound: mean(scores),
    bestRound: min(scores),
    worstRound: max(scores),
    lowestWin: min(won.map(({ m, p }) => m.totals[p])),
    bestStreak: best,
    streak: run,
    columns: rounds.reduce((t, { r, p }) => t + r.columns[p], 0),
    ended: rounds.filter(({ r, p }) => r.ender === p).length,
    doubled: rounds.filter(({ r, p }) => r.ender === p && r.doubled).length,
    finals: games.map(({ m, p }) => ({ id: m.id, date: m.date, score: m.totals[p] })),
  };
}

/* ---------- Highlights ---------- */

const pts = n => `${n} ${Math.abs(n) === 1 ? 'point' : 'points'}`;

// Most interesting first.
// Each text is short enough for one line on a phone
export function highlights(m) {
  const out = [];
  const add = (weight, icon, title, text) => out.push({ weight, icon, title, text });
  const name = p => m.players[p].name;

  if (m.winner >= 0) {
    const w = m.winner;
    const worst = Math.max(0, ...m.rounds.slice(0, -1).map(r => r.totals[w] - r.totals[1 - w]));
    if (worst >= 20) add(100, 'up', 'Great comeback', `${name(w)} was ${pts(worst)} behind`);
    else if (worst > 0) add(60, 'up', 'Won from behind', `${name(w)} trailed by ${pts(worst)}`);
    const gap = m.totals[1 - w] - m.totals[w];
    if (gap <= 5) add(80, 'close', 'Photo finish', `${name(w)} won by ${pts(gap)}`);
  }
  m.rounds.forEach((r, i) => {
    const n = i + 1;
    [0, 1].forEach(p => {
      const s = r.scores[p];
      if (s < 0) add(90 - s, 'star', 'Below zero', `${name(p)} scored ${s} in round ${n}`);
      else if (s === 0) add(75, 'star', 'A perfect zero', `${name(p)} scored 0 in round ${n}`);
      else if (s <= 5) add(45 - s, 'star', 'Tiny score', `${name(p)} scored ${s} in round ${n}`);
    });
    if (r.doubled) add(50 + r.scores[r.ender] / 4, 'double', 'Doubled!', `${name(r.ender)}, round ${n}: ${r.raw[r.ender]} → ${r.scores[r.ender]}`);
    if (Math.abs(r.scores[0] - r.scores[1]) === 1) {
      add(55, 'close', 'By a single point', `${name(r.scores[0] < r.scores[1] ? 0 : 1)} won round ${n}`);
    }
  });
  for (const e of m.log) {
    if (e.t === 'column') add(e.v >= 9 ? 48 : e.v > 0 ? 30 : 15, 'column', 'Column cleared', `${name(e.p)} cleared three ${e.v}s`);
  }
  return out.sort((a, b) => b.weight - a.weight);
}

/* ---------- Export ---------- */

const csvCell = v => {
  let t = String(v);
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(t)) t = `'${t}`; // stop a spreadsheet running a name as a formula
  return /[",\n\r]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t;
};

export function toCSV(history) {
  const rows = [['Match', 'Date', 'Played on', 'Round', 'Player 1', 'Player 2', 'Player 1 round score', 'Player 2 round score',
    'Player 1 total', 'Player 2 total', 'Round ended by', 'Score doubled', 'Player 1 columns', 'Player 2 columns', 'Match winner']];
  history.forEach((m, i) => m.rounds.forEach((r, n) => rows.push([
    i + 1, m.date.slice(0, 10), m.mode === 'online' ? 'Two phones' : 'One device', n + 1, m.players[0].name, m.players[1].name,
    r.scores[0], r.scores[1], r.totals[0], r.totals[1], m.players[r.ender].name, r.doubled ? 'Yes' : 'No',
    r.columns[0], r.columns[1], m.winner < 0 ? 'Draw' : m.players[m.winner].name,
  ])));
  return rows.map(r => r.map(csvCell).join(',')).join('\r\n');
}
