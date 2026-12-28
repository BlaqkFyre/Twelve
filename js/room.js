// Two-phone play. A room is one small shared record that both phones watch.
// Every move goes through the rules engine again inside a transaction, so two moves can't clash
// and a phone that's out of date can't make a move that no longer applies.
import { createMatch, play, randomInt, RuleError } from './engine.js';
import { FIREBASE_CONFIG } from './firebase-config.js';

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no I, L, O, 0 or 1: easy to mix up
export const CODE_LENGTH = 6;
const newCode = () => Array.from({ length: CODE_LENGTH }, () => LETTERS[randomInt(LETTERS.length)]).join('');
export const cleanCode = t => t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, CODE_LENGTH);

const seatOf = (doc, uid) => (doc.host === uid ? 0 : doc.guest === uid ? 1 : -1);

export async function createRoom(net, me) {
  const code = newCode();
  await net.create(code, { host: net.uid, guest: null, hostPlayer: me, guestPlayer: null, state: null, v: 0 });
  return code;
}

// Returns your seat: 0 for whoever set the game up, 1 for whoever joined.
export async function joinRoom(net, code, me) {
  const doc = await net.update(code, d => {
    if (seatOf(d, net.uid) >= 0) return null; // already in: nothing to change
    if (d.guest) throw new RuleError('That game already has two players.');
    const guest = { ...me };
    if (guest.name.trim().toLowerCase() === d.hostPlayer.name.trim().toLowerCase()) guest.name = `${guest.name.slice(0, 10)} 2`;
    return { ...d, guest: net.uid, guestPlayer: guest, state: JSON.stringify(createMatch([d.hostPlayer, guest])) };
  });
  return seatOf(doc, net.uid);
}

export const playInRoom = (net, code, move) => net.update(code, d => {
  const s = JSON.parse(d.state);
  // The other phone may have started the next round first
  if (move.type === 'nextRound' && (s.phase !== 'roundEnd' || s.round !== move.round)) return null;
  return { ...d, state: JSON.stringify(play(s, seatOf(d, net.uid), move)) };
});

// Ringing the hurry-up clock. It travels inside the saved position, so the shared record keeps the same fields,
// and the position itself doesn't change. It only counts while the other player is the one to move.
export const nudgeInRoom = (net, code) => net.update(code, d => {
  const s = JSON.parse(d.state), p = seatOf(d, net.uid);
  if (s.turn !== 1 - p || s.phase === 'roundEnd' || s.phase === 'gameEnd') return null;
  return { ...d, state: JSON.stringify({ ...s, nudge: { p, n: (s.nudge?.n || 0) + 1 } }) };
});

export const rematchInRoom = (net, code, oldId) => net.update(code, d => {
  const s = JSON.parse(d.state);
  if (s.id !== oldId) return null;
  return { ...d, state: JSON.stringify(createMatch(s.players)) };
});

/* ---------- Firebase ---------- */

const FB = 'https://www.gstatic.com/firebasejs/11.0.2/';
let firebase = null;

export async function connect() {
  if (testMode()) return tabTransport();
  if (!FIREBASE_CONFIG) throw new RuleError('Two-phone play isn’t set up yet.');
  firebase ||= startFirebase().catch(e => { firebase = null; throw e; });
  return firebase;
}
export const onlineReady = () => !!FIREBASE_CONFIG || testMode();

// When both phones write at the same moment, the security rules turn the slower one away because its
// version number is out of date. Trying again reads the new position first.
async function retryClash(work) {
  for (let left = 4; ; left--) {
    try { return await work(); } catch (e) {
      if (e.code !== 'permission-denied' || !left) throw e;
      await new Promise(r => setTimeout(r, 60 + randomInt(200)));
    }
  }
}

async function startFirebase() {
  const [A, U, F] = await Promise.all(['app', 'auth', 'firestore'].map(n => import(`${FB}firebase-${n}.js`)));
  const app = A.initializeApp(FIREBASE_CONFIG);
  const { user } = await U.signInAnonymously(U.getAuth(app));
  const db = F.getFirestore(app);
  const ref = code => F.doc(db, 'rooms', code);
  return {
    uid: user.uid,
    create: (code, doc) => F.setDoc(ref(code), { ...doc, updated: F.serverTimestamp() }),
    async get(code) { const d = await F.getDoc(ref(code)); return d.exists() ? d.data() : null; },
    update: (code, change) => retryClash(() => F.runTransaction(db, async tx => {
      const snap = await tx.get(ref(code));
      if (!snap.exists()) throw new RuleError('No game found with that code.');
      const now = snap.data(), next = change(now);
      if (!next) return now;
      const doc = { ...next, v: now.v + 1 };
      tx.set(ref(code), { ...doc, updated: F.serverTimestamp() });
      return doc;
    })),
    watch: (code, fn, onError) => F.onSnapshot(ref(code), d => fn(d.exists() ? d.data() : null), onError),
  };
}

/* ---------- Stand-ins for testing without Firebase ---------- */

function transport(uid, read, write, listen) {
  return {
    uid,
    async create(code, doc) { write(code, doc); },
    async get(code) { return read(code); },
    async update(code, change) {
      const now = read(code);
      if (!now) throw new RuleError('No game found with that code.');
      const next = change(now);
      if (!next) return now;
      const doc = { ...next, v: now.v + 1 };
      write(code, doc);
      return doc;
    },
    watch(code, fn) { fn(read(code)); return listen(code, fn); },
  };
}

export function memoryTransport() {
  const docs = new Map(), subs = new Set();
  const read = c => (docs.has(c) ? JSON.parse(docs.get(c)) : null);
  const write = (c, d) => { docs.set(c, JSON.stringify(d)); subs.forEach(s => s.c === c && s.fn(read(c))); };
  const listen = (c, fn) => { const s = { c, fn }; subs.add(s); return () => subs.delete(s); };
  return { as: uid => transport(uid, read, write, listen) };
}

// On this computer only: open two tabs at localhost with ?tabs to play one against the other.
export const testMode = () => typeof location !== 'undefined' && location.hostname === 'localhost' && new URLSearchParams(location.search).has('tabs');
function tabTransport() {
  const uid = sessionStorage.twelveUid ||= newCode() + newCode();
  const k = c => `twelve-test-room-${c}`;
  const read = c => JSON.parse(localStorage.getItem(k(c)) || 'null');
  const subs = new Set();
  const write = (c, d) => { localStorage.setItem(k(c), JSON.stringify(d)); subs.forEach(s => s.c === c && s.fn(d)); };
  addEventListener('storage', e => subs.forEach(s => e.key === k(s.c) && s.fn(read(s.c))));
  return transport(uid, read, write, (c, fn) => { const s = { c, fn }; subs.add(s); return () => subs.delete(s); });
}
