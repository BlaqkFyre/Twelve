import { createMatch, play, viewFor, faceUp, faceDown, RuleError, TARGET } from './engine.js';
import { recordFrom, saveMatch, loadHistory, removeMatch, importHistory, clearHistory, playerStats, highlights, toCSV, nameKey } from './stats.js';
import { connect, onlineReady, createRoom, joinRoom, playInRoom, nudgeInRoom, rematchInRoom, cleanCode, CODE_LENGTH } from './room.js';
import { THEMES, lookFor, scene, bits, backArt, motif, emblem, hangings } from './themes.js';
import { mascot, play as cheer, rest } from './mascots.js';
import { lineChart, wireCharts } from './charts.js';
import { sound } from './sound.js';
import { esc, num, wait, readJSON, writeJSON } from './util.js';

const $ = (s, root = document) => root.querySelector(s);
const app = $('#app');
const GAME_KEY = 'twelve-game-v1', ROOM_KEY = 'twelve-room-v1', PREFS_KEY = 'twelve-prefs-v1', NAMES_KEY = 'twelve-names-v1', SKIP_KEY = 'twelve-unsaved-v1';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const prefs = { theme: 'refined', sound: true, calm: reduced.matches, pass: true, full: true, ...readJSON(PREFS_KEY) };
if (prefs.theme === 'footynight') prefs.theme = 'footy'; // the night footy theme was folded into this one
if (!THEMES.some(t => t.id === prefs.theme)) prefs.theme = 'refined';
const names = () => ({ a: '', b: '', me: '', ...readJSON(NAMES_KEY) });
const play$ = name => sound(name, prefs.sound, prefs.theme);

/* ---------- Icons ---------- */
const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  menu: icon('<path d="M4 7h16M4 12h16M4 17h16"/>'), back: icon('<path d="M15 5l-7 7 7 7"/>'), close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  draw: icon('<rect x="4" y="7" width="11" height="14" rx="2"/><path d="M9 3h9a2 2 0 0 1 2 2v11"/>'), take: icon('<path d="M12 3v11M7 10l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'),
  drop: icon('<path d="M12 15V4M7 9l5-5 5 5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'), undo: icon('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  up: icon('<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>'), close2: icon('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'), star: icon('<path d="M12 3l2.7 6 6.3.6-4.8 4.3 1.4 6.3L12 17l-5.6 3.2 1.4-6.3L3 9.6 9.3 9z"/>'),
  clock: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 33 6.5 37.5M30 33 33.5 37.5" stroke="#5b2b1a" stroke-width="3" stroke-linecap="round"/><path fill="#ffc94a" stroke="#7a3f12" stroke-width="1.3" d="M4.5 14A7 7 0 0 1 15 6.5ZM35.5 14A7 7 0 0 0 25 6.5Z"/><g class="hammer"><path d="M20 9V4" stroke="#7a3f12" stroke-width="2"/><circle cx="20" cy="3.5" r="2.2" fill="#7a3f12"/></g><circle cx="20" cy="23" r="14" fill="#e2474f"/><circle cx="20" cy="23" r="14" fill="none" stroke="#8f1f2c" stroke-width="1.3"/><circle cx="20" cy="23" r="10.5" fill="#fffaf0"/><path d="M20 14.5V16M20 30V31.5M11.5 23H13M27 23H28.5" stroke="#8a7a6a" stroke-width="1.4" stroke-linecap="round"/><path d="M20 23 24.5 25.5" stroke="#2b2030" stroke-width="2.2" stroke-linecap="round"/><path class="hand" d="M20 23V16" stroke="#e2474f" stroke-width="1.7" stroke-linecap="round"/><circle cx="20" cy="23" r="1.7" fill="#2b2030"/></svg>',
  refresh: icon('<path d="M20 12a8 8 0 1 1-2.4-5.7L20 8.5M20 3.5v5h-5"/>'),
  done: icon('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  dice: icon('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>'),
  leave: icon('<path d="M13 4H6a1.5 1.5 0 0 0-1.5 1.5v13A1.5 1.5 0 0 0 6 20h7M10 12h10M16.5 8l4 4-4 4"/>'), help: icon('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.7 2.4c-.8.4-1.2.9-1.2 1.8M12 16.8h.01"/>'),
  unsaved: icon('<path d="M6 3h12v18l-6-4-6 4zM9.5 8l5 5M14.5 8l-5 5"/>'), saved: icon('<path d="M6 3h12v18l-6-4-6 4zM9 10l2.2 2.2L15 8.4"/>'), palette: icon('<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.6-2.2-.5-1.5.4-2.8 2-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z"/><path d="M7.5 12h.01M10 7.8h.01M14.5 7.8h.01" stroke-width="3"/>'),
  double: icon('<path d="M4 8l6 8M10 8l-6 8M14 10a3 3 0 1 1 5 2l-5 5h6"/>'), column: icon('<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="9" y="9.5" width="6" height="5" rx="1"/><rect x="9" y="17" width="6" height="5" rx="1"/>'),
};

/* ---------- Toasts and dialogs ---------- */
let toastTimer;
function toast(text) {
  const t = $('#toast'); t.textContent = text; t.classList.add('on');
  (($('dialog[open]:last-of-type')) || document.body).append(t); // stay above an open dialog
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.classList.remove('on'); document.body.append(t); }, 3200);
}
function dialog(html, { cls = '', locked = false, title = '', bare = false } = {}) { // bare: the title is only read out, not shown
  const d = document.createElement('dialog');
  d.className = cls;
  if (title) d.setAttribute('aria-label', title);
  d.innerHTML = cls === 'full' ? html : `<div class="panel">${title && !bare ? `<div class="dlg-head"><h2>${esc(title)}</h2>${locked ? '' : `<button class="round-btn" data-act="close" aria-label="Close">${I.close}</button>`}</div>` : ''}${html}</div>`;
  if (locked) d.addEventListener('cancel', e => e.preventDefault());
  else d.addEventListener('click', e => { if (e.target === d) d.close(); });
  // Browsers can report a close late, so tidy up straight away; the listener covers the Escape key.
  d.closed = new Promise(done => {
    const tidy = () => { if (d.contains($('#toast'))) document.body.append($('#toast')); d.remove(); done(); };
    d.close = () => { HTMLDialogElement.prototype.close.call(d); tidy(); };
    d.addEventListener('close', tidy);
  });
  document.body.append(d); d.showModal(); wireCharts(d);
  return d;
}
const closeDialogs = () => document.querySelectorAll('dialog').forEach(d => d.close());
function ask(title, text, yes) {
  return new Promise(done => {
    const d = dialog(`<p>${esc(text)}</p><div class="row"><button class="btn" data-act="close">Cancel</button><button class="btn main" data-yes>${esc(yes)}</button></div>`, { title });
    $('[data-yes]', d).onclick = () => { done(true); d.close(); };
    d.closed.then(() => done(false));
  });
}

/* ---------- Theme ---------- */
// Scenery and tile backs are handed over as finished pictures. Drawn as part of the page, they add
// hundreds of pieces to every screen, and the backs were rebuilt for every tile on every move.
const pictures = {};
function picture(kind, draw) {
  const ink = getComputedStyle(document.documentElement).getPropertyValue(kind === 'back' ? '--back-ink' : '--ink').trim();
  return pictures[kind + prefs.theme] ??= URL.createObjectURL(new Blob([draw(prefs.theme).replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" color="${ink}" `)], { type: 'image/svg+xml' }));
}
// The back is on up to 24 tiles at once, so it's flattened to one small image that is quick to repeat.
const flat = {};
async function useBack(id) {
  const show = url => { if (prefs.theme === id) document.documentElement.style.setProperty('--art', `url(${url})`); };
  const drawing = picture('back', backArt);
  show(flat[id] || drawing);
  if (flat[id]) return;
  try {
    const img = new Image(300, 324), c = document.createElement('canvas'); c.width = 300; c.height = 324;
    img.src = drawing; await img.decode(); c.getContext('2d').drawImage(img, 0, 0, 300, 324);
    const blob = await new Promise(done => c.toBlob(done)), url = blob && URL.createObjectURL(blob);
    if (url) { const ready = new Image(); ready.src = url; await ready.decode(); show(flat[id] = url); }
  } catch { /* the drawing itself still shows */ }
}
const backdrop = () => `<img src="${picture('scene', scene)}" alt="">`;
function applyPrefs() {
  document.documentElement.dataset.theme = prefs.theme;
  document.documentElement.toggleAttribute('data-calm', prefs.calm);
  if ($('#scene').dataset.id !== prefs.theme) {
    $('#scene').innerHTML = `${backdrop()}<div class="bits">${bits(prefs.theme)}</div>`; $('#scene').dataset.id = prefs.theme;
    $('#figure').innerHTML = `<div class="bits"><div class="spot">${mascot(prefs.theme)}</div></div>`;
    useBack(prefs.theme);
  }
  $('meta[name=theme-color]').content = THEMES.find(t => t.id === prefs.theme).bar;
}
// The figure between the piles joins in. While it plays it comes in front of the tiles, but taps go straight through it.
let settle;
function react(what) {
  if (prefs.calm || document.hidden) return;
  cheer($('#figure .spot'), prefs.theme, what);
  $('#figure').classList.add('front'); clearTimeout(settle); settle = setTimeout(calmDown, 2400);
}
function calmDown() { clearTimeout(settle); $('#figure').classList.remove('front'); const spot = $('#figure .spot'); if (spot) rest(spot); }
// With "Surprise me" on, each round gets its own look. Reopening a round keeps the one it had.
function dress(v) {
  const id = prefs.random && lookFor(v.id, v.round);
  if (!id || id === prefs.theme) return;
  prefs.theme = id; savePrefs(); toast(`This round: ${THEMES.find(t => t.id === id).name}`);
}
const savePrefs = () => { writeJSON(PREFS_KEY, prefs); applyPrefs(); };

/* ---------- Tiles ---------- */
const groupOf = v => (v < 0 ? 'neg' : v === 0 ? 'zero' : v <= 4 ? 'low' : v <= 8 ? 'mid' : 'high');
// A tile's number inside a sentence, on a dot in that tile's own colours
const dot = v => `<b class="dot g-${groupOf(v)}">${num(v)}</b>`;
const faceHTML = v => `<span class="face g-${groupOf(v)}"><b class="num">${num(v)}</b>${motif(prefs.theme, groupOf(v))}</span>`;
// A face-down tile has no number anywhere in the page, only its back.
const insides = cell => `<span class="flipper"><span class="back"></span>${cell?.up ? faceHTML(cell.v) : ''}</span>`;
const tile = (cell, cls = '', attrs = '') => `<span class="tile ${cell ? (cell.up ? 'up' : '') : 'gone'} ${cls}" ${attrs}>${cell ? insides(cell) : ''}</span>`;
const say = cell => (!cell ? 'cleared' : cell.up ? num(cell.v).replace('−', 'minus ') : 'face down');

function smallBoard(grid, cleared = []) {
  const cells = grid.map((c, i) => { const g = cleared.find(x => x.c === i % 4); return g ? tile({ up: true, v: g.v }, 'ghost') : tile(c); });
  return `<div class="grid12" role="img" aria-label="${[0, 1, 2].map(r => `Row ${r + 1}: ${grid.slice(r * 4, r * 4 + 4).map(say).join(', ')}`).join('. ')}">${cells.join('')}</div>`;
}

/* ---------- Pages ---------- */
let page = 'home';
function show(name, html) { page = name; sessionStorage.twelveIn = name === 'game' ? game.mode : ''; if (name !== 'game') calmDown(); $('#figure').classList.remove('away'); app.innerHTML = html; app.scrollTop = 0; wireCharts(app); fullScreen(); }
// On phones and tablets every page fills the screen, hiding the browser's bars. Browsers only allow
// it just after a tap, so the first tap anywhere does it. Computers are left alone. Opened from a Home
// screen icon it's full screen already, and asking again would only bring up the browser's notice.
const installed = matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement;
const canFill = !installed && matchMedia('(pointer: coarse)').matches && !!document.fullscreenEnabled;
function fullScreen() {
  if (!canFill || $('dialog.install')) return;
  const want = prefs.full; // on every page; it starts with the first tap, as browsers insist on one
  if (want === !!document.fullscreenElement) return;
  if (!want) document.exitFullscreen().catch(() => {});
  else if (navigator.userActivation?.isActive !== false) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
}
// Installing puts TWELVE on the Home screen as an app. Browsers that can do it hand over their own prompt;
// for the rest, phones and tablets get the steps.
const APP_KEY = 'twelve-app-v1', inApp = installed || matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
let offer = null;
// Its row at the end of the settings: a button, or a note that you're in the app already. A computer only gets it if the browser offers.
function installRow() {
  if (inApp) return `<p class="switch">${I.done}<span>App installed<small>You’re using it now</small></span></p>`;
  if (!offer && !matchMedia('(pointer: coarse)').matches) return '';
  const done = !offer && localStorage[APP_KEY];
  return `<button class="switch" data-act="install">${done ? I.done : I.take}<span>${done ? 'App installed' : 'Install app'}<small>${done ? 'Open it from your Home screen' : 'Opens full screen'}</small></span></button>`;
}
function offerChanged() { const row = $('#install-row'); if (row) row.innerHTML = installRow(); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; localStorage.removeItem(APP_KEY); offerChanged(); });
addEventListener('appinstalled', () => { offer = null; localStorage[APP_KEY] = 1; $('dialog.install')?.close(); offerChanged(); toast('Installed. Open TWELVE from your Home screen.'); });
async function install() {
  if (offer) { const ready = offer; offer = null; await ready.prompt().catch(() => {}); await ready.userChoice.catch(() => {}); return offerChanged(); } // each offer only works once
  const apple = /iPhone|iPad/.test(navigator.userAgent), steps = apple ? ['Tap the browser’s <b>Share</b> button', 'Choose <b>Add to Home Screen</b>'] : ['Open the browser’s menu, usually <b>⋮</b> at the top or bottom', 'Choose <b>Install app</b> or <b>Add to Home screen</b>', 'If it asks, choose <b>Install</b>'];
  dialog(`<ol class="steps">${steps.map(s => `<li><span>${s}</span></li>`).join('')}</ol><p class="muted">Already installed? Open TWELVE from your Home screen.${apple ? '' : ' If you can’t see either choice, open this page in Chrome.'}</p>`, { cls: 'install', title: 'Install TWELVE' });
  menuInView();
}
// The steps need the browser's own menu, so full screen waits until they're closed, even if this tap had just started it.
const menuInView = () => { if ($('dialog.install') && document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
addEventListener('fullscreenchange', menuInView);
// Full screen turns off the browser's own pull to refresh, so the page brings its own: drag down from the top and let go.
function refresh() {
  if (!navigator.onLine) return toast('You’re offline. Refresh once you’re connected.');
  latest().finally(() => location.reload());
  return true;
}
// sw.js keeps a whole copy of the game on the device, so it opens without internet. A new version is fetched
// quietly and takes over on the home page, never in the middle of a game.
let waiting = false;
const saved$ = navigator.serviceWorker, hadCopy = !!saved$?.controller;
const swapIn = () => { if (waiting && page === 'home' && !$('dialog[open]')) location.reload(); };
saved$?.addEventListener('controllerchange', () => { if (hadCopy) { waiting = true; swapIn(); } });
saved$?.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
// Before a refresh: has a newer version been published? If so, wait a moment for it.
async function latest() {
  const reg = await saved$?.getRegistration(), next = reg && (await Promise.race([reg.update(), wait(3000)]), reg.installing || reg.waiting);
  if (next) await Promise.race([new Promise(done => next.addEventListener('statechange', () => next.state === 'activated' && done())), wait(5000)]);
}
const needsNet = go => el => (navigator.onLine ? go(el) : toast('Two-phone games need internet. Sharing this device works without it.'));
function pullToRefresh() {
  const FAR = 120, pull = $('#pull'); let from = null, far = 0;
  pull.innerHTML = I.refresh; document.documentElement.classList.add('own-pull');
  const reset = () => { from = null; far = 0; pull.className = ''; pull.style.transform = ''; };
  addEventListener('touchstart', e => { reset(); if (e.touches.length === 1 && app.scrollTop <= 0 && !$('dialog[open]')) from = e.touches[0]; }, { passive: true });
  addEventListener('touchmove', e => {
    if (!from) return;
    const t = e.touches[0], down = t.clientY - from.clientY;
    if (e.touches.length > 1 || app.scrollTop > 0 || (!far && Math.abs(t.clientX - from.clientX) > Math.max(down, 10))) return reset();
    far = down > 24 ? down : 0;
    pull.className = far ? (far >= FAR ? 'on ready' : 'on') : '';
    pull.style.transform = `translate(-50%, ${Math.min(far, FAR + 20) * .55}px) rotate(${Math.min(far, FAR) * 2}deg)`;
  }, { passive: true });
  addEventListener('touchend', () => { if (far >= FAR && refresh()) { from = null; pull.classList.add('going'); } else reset(); });
  addEventListener('touchcancel', reset);
}
const pageHead = title => `<div class="head"><button class="round-btn" data-act="home" aria-label="Back">${I.back}</button><h1>${title}</h1></div>`;

function home() {
  if (game?.mode === 'online' && game.state?.phase === 'gameEnd') localStorage.removeItem(ROOM_KEY);
  leaveGame();
  closeDialogs();
  history.replaceState(null, '', location.pathname + location.search);
  document.title = 'TWELVE';
  const saved = readJSON(GAME_KEY), room = readJSON(ROOM_KEY);
  show('home', `<div class="page home"><button class="round-btn refresh" data-act="refresh" aria-label="Refresh" title="Refresh">${I.refresh}</button>
    <div class="logo">${hangings(prefs.theme)}${emblem(prefs.theme)}<span>TWELVE</span><small>Lowest score wins</small></div>
    <div class="fan" aria-hidden="true">${[-2, 0, null, 7, 12].map((v, i) => tile(v === null ? { up: false } : { up: true, v }, '', `style="--n:${i - 2}"`)).join('')}</div>
    <div class="stack">
      ${saved ? `<button class="btn main" data-act="resume"><span>Resume game<small>${esc(saved.players[0].name)} and ${esc(saved.players[1].name)}, round ${saved.round}</small></span></button>` : ''}
      ${room ? `<button class="btn main" data-act="rejoin"><span>Rejoin two-phone game<small>Code ${esc(room.code)}</small></span></button>` : ''}
      <button class="btn ${saved || room ? 'alt' : 'main'}" data-act="setup"><span>Share this device<small>Pass it between turns</small></span></button>
      <button class="btn alt" data-act="online"><span>Play on two phones<small>Live, each on your own</small></span></button>
      <div class="row"><button class="btn" data-act="stats">Statistics</button><button class="btn" data-act="rules">How to play</button></div>
      <button class="btn" data-act="settings">Themes and settings</button>
    </div></div>`);
  makeRoom();
  swapIn();
}
// On the home screen the figure stands still below the buttons. If a small screen has no space for it, it stays away.
function makeRoom() {
  if (page !== 'home') return;
  const fig = $('#figure'); fig.classList.remove('away');
  fig.classList.toggle('away', $('.home .stack').getBoundingClientRect().bottom > $('.all', fig).getBoundingClientRect().top - 4);
}
addEventListener('resize', makeRoom);

const nameField = (id, label, value) => `<label class="field">${label}<input type="text" id="${id}" maxlength="12" autocomplete="off" value="${esc(value)}" required></label>`;

function setupPage() {
  const n = names();
  show('setup', `<form class="page" data-form="setup">${pageHead('Who’s playing?')}
    <div class="panel stack">${nameField('n1', 'Player 1', n.a)}${nameField('n2', 'Player 2', n.b)}
    <p class="muted">Statistics are kept by name, so use the same names each time.</p></div>
    <button class="btn main">Deal the tiles</button></form>`);
}

function onlinePage(code = '') {
  if (!onlineReady()) return dialog('<p>Two-phone play needs the free Firebase connection, which hasn’t been added to this copy of the game yet. Sharing one device works now.</p>', { title: 'Not switched on yet' });
  const n = names();
  show('online', `<form class="page" data-form="join">${pageHead(code ? 'Join the game' : 'Play on two phones')}
    <div class="panel stack">${nameField('me', 'Your name', n.me || n.a)}</div>
    ${code ? '' : '<div class="panel stack"><h2>Start a game</h2><p class="muted">You’ll get a link and a code to send to the other player.</p><button type="button" class="btn main" data-act="host">Start a game</button></div>'}
    <div class="panel stack">${code ? '' : '<h2>Join a game</h2>'}<label class="field">Game code<input type="text" class="code-in" id="code" maxlength="${CODE_LENGTH}" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(code)}" required></label>
    <button class="btn ${code ? 'main' : 'alt'}">Join</button></div></form>`);
}

const inviteLink = code => `${location.origin}${location.pathname}${location.search}#join=${code}`;
function lobby(code) {
  show('lobby', `<div class="page">${pageHead('Invite the other player')}
    <div class="panel stack"><p class="muted" style="text-align:center">Send the link, or read out this code</p><div class="room-code">${esc(code)}</div>
    <button class="btn main" data-act="invite">Send the link</button></div>
    <p style="text-align:center" role="status">Waiting for them to join…</p></div>`);
}

/* ---------- The game in progress ---------- */
// game: { mode, state, persp, seat, code, net, stop }. persp is whose board is the large one.
let game = null, busy = false, queue = Promise.resolve(), resultsFor = null;
const live = g => game === g && page === 'game';

function leaveGame() { game?.stop?.(); game = null; busy = false; queue = Promise.resolve(); resultsFor = null; }
const viewNow = (g = game) => viewFor(g.state, g.mode === 'online' ? g.seat : (g.state.turn ?? g.persp));
const activeShared = (v, persp) => (v.phase === 'setup' ? (faceUp(v.grids[persp]) < 2 ? persp : 1 - persp) : v.turn ?? persp);

function startShared(state) {
  leaveGame();
  game = { mode: 'shared', state, persp: 0 };
  game.persp = activeShared(viewNow(), 0);
  writeJSON(GAME_KEY, state);
  drawGame(viewNow());
  const v = viewNow();
  if (v.phase === 'roundEnd' || v.phase === 'gameEnd') showResults(v);
}

function drawGame(v) {
  dress(v);
  const them = 1 - game.persp;
  const order = game.mode === 'online' ? [game.seat, 1 - game.seat] : [0, 1];
  show('game', `<section class="game" aria-label="Game table">
    <header class="score"><div class="logo">${hangings(prefs.theme)}${emblem(prefs.theme)}<span>TWELVE</span></div>${canNudge(v) ? `<button class="nudge" data-act="nudge" aria-label="Hurry ${esc(v.players[them].name)} up" hidden>${I.clock}</button>` : ''}
      <div class="names">${nameTag(v, order[0])}<button class="round-btn" data-act="menu" aria-label="Menu">${I.menu}</button>${nameTag(v, order[1])}</div>
      <button class="sums" data-act="peek" style="--l:var(--p${order[0] + 1});--r:var(--p${order[1] + 1})"></button></header>
    <p class="status" role="status"></p>
    <div class="board"><div class="grid12">${v.grids[game.persp].map((_, i) => `<button class="tile" data-act="tile" data-i="${i}"></button>`).join('')}</div></div>
    <div class="deck"><div class="piles"><button class="pile" data-act="draw"></button><div class="held"></div><button class="pile" data-act="take"></button></div>
      <div class="actions"></div></div>
    <aside class="opp panel"><h2></h2><div data-opp></div></aside></section>`);
  paint(v);
}
// A private joke: only Luke gets the hurry-up clock, and only when the other player has their own phone to hear it on
const canNudge = v => game.mode === 'online' && v.players[game.seat].name.trim().toLowerCase() === 'luke';
const nameTag = (v, p) => `<span class="name c${p}" data-name="${p}"><span>${esc(v.players[p].name)}</span></span>`;

function canTap(v, i) {
  if (busy) return false;
  const me = game.persp, cell = v.grids[me][i];
  if (!cell) return false;
  if (v.phase === 'setup') return !cell.up && faceUp(v.grids[me]) < 2;
  if (v.turn !== me || (game.mode === 'online' && v.turn !== game.seat)) return false;
  return v.phase === 'held' || (v.phase === 'reveal' && !cell.up);
}
const myTurn = v => !busy && v.turn === game.persp && v.phase === 'turn';

function statusText(v) {
  const me = game.persp, other = esc(v.players[1 - me].name), online = game.mode === 'online';
  const you = online ? '' : `${esc(v.players[me].name)}: `;
  const cap = t => (you ? you + t[0].toLowerCase() + t.slice(1) : t);
  if (v.phase === 'setup') {
    const left = 2 - faceUp(v.grids[me]);
    return left > 0 ? cap(left === 2 ? 'Turn over two tiles' : 'Turn over one more tile') : online ? `Waiting for ${other} to turn over two tiles` : '';
  }
  if (v.phase === 'roundEnd' || v.phase === 'gameEnd') return 'All tiles revealed';
  const lead = v.last.start ? `${startLine(v)}<br>` : '';
  const final = v.ender !== null ? 'Last turn! ' : '';
  if (v.turn !== me) return `${lead || moveLine(v)}${{ turn: `${final}${other}’s turn`, held: v.held?.from !== 'draw' && v.held ? `${other} took the ${dot(v.held.v)}` : `${other} drew a tile`, reveal: `${other} is turning over a tile` }[v.phase]}`;
  if (v.phase === 'held') return v.held.from === 'draw' ? `You drew ${dot(v.held.v)}, swap it or discard it` : `Tap a tile to swap for the ${dot(v.held.v)}`;
  if (v.phase === 'reveal') return 'Now turn over one hidden tile';
  return `${lead || (online ? moveLine(v) : '')}${final}${cap('Draw a tile or take the discard')}`;
}
const startLine = v => {
  const s = v.last.start, n = esc(v.players[v.starter].name);
  if (s.by === 'ended') return `${n} ended the last round, so goes first.`;
  if (s.by === 'chance') return `Both showed ${num(s.sums[0])}. ${n} goes first by chance.`;
  return `${n} goes first with the higher tiles, ${num(Math.max(...s.sums))} to ${num(Math.min(...s.sums))}.`;
};
function lastMove(v) {
  const l = v.last, n = esc(v.players[l.p]?.name ?? '');
  const cleared = l.cleared?.length ? ` and cleared a column of ${dot(l.cleared[0].v)}` : '';
  if (l.type === 'place') return `${n} swapped ${l.wasHidden ? 'a hidden tile' : `a ${dot(l.out)}`} for a ${dot(l.v)}${cleared}.`;
  if (l.type === 'flip') return `${n} discarded a ${dot(l.dropped)} and turned over a ${dot(l.v)}${cleared}.`;
  return '';
}
const moveLine = v => { const t = lastMove(v); return t && v.last.p !== game.persp ? `${t}<br>` : ''; };

// The score table: each player's numbers stay in the column under their own name.
// The round score is one turn behind, so it guides rather than decides a move.
function sumsHTML(v) {
  const over = v.phase === 'roundEnd' || v.phase === 'gameEnd', t = over ? v.rounds.at(-1).raw : v.tally;
  const [l, r] = game.mode === 'online' ? [game.seat, 1 - game.seat] : [0, 1];
  const row = (cls, label, f) => `<span class="${cls}"><b class="num">${f(l)}</b><span>${label}</span><b class="num">${f(r)}</b></span>`;
  return row('round', `Round ${v.round} score<small>${over ? 'before any doubling' : t ? 'one turn behind' : 'starts after the first tiles'}</small>`, p => (t ? num(t[p]) : '–'))
    + row('total', 'Match total', p => num(v.totals[p]))
    + [l, r].map(p => { const n = faceDown(v.grids[p]); return `<span class="left${n <= 1 ? ' near' : ''}"><i></i><b class="num">${n}</b><small>hidden</small></span>`; }).join(''); // near: they could end the round next turn
}

// Brings the table up to date with a view. Only tiles that changed are touched, so they can animate.
function paint(v, grid = v.grids[game.persp]) {
  const me = game.persp, them = 1 - me;
  app.querySelectorAll('[data-name]').forEach(el => {
    const p = +el.dataset.name;
    el.classList.toggle('on', v.turn === p || (v.phase === 'setup' && faceUp(v.grids[p]) < 2 && (game.mode === 'online' || p === me)));
  });
  const sums = $('.sums'); sums.innerHTML = sumsHTML(v);
  const read = p => `${v.players[p].name}: ${v.tally ? `round score ${num(v.tally[p])} one turn behind, ` : ''}match total ${num(v.totals[p])}, ${faceDown(v.grids[p])} hidden`;
  sums.setAttribute('aria-label', `Round ${v.round}. ${read(me)}. ${read(them)}. See ${v.players[them].name}’s tiles`);
  const st = $('.status'), text = statusText(v);
  if (st.dataset.t !== text) { st.innerHTML = `<span>${text}</span>`; st.dataset.t = text; }
  st.classList.toggle('last', v.ender !== null && v.phase !== 'roundEnd' && v.phase !== 'gameEnd');

  app.querySelectorAll('.board .tile').forEach((el, i) => {
    const cell = grid[i], key = !cell ? 'gone' : cell.up ? `up${cell.v}` : 'down', was = el.dataset.k;
    if (key !== was) {
      el.dataset.k = key;
      if (key === 'gone') el.innerHTML = '';
      else if (was === 'down' && cell.up) $('.flipper', el).insertAdjacentHTML('beforeend', faceHTML(cell.v)); // keep the back while it turns
      else el.innerHTML = insides(cell);
      if (was === 'down') void el.offsetWidth;
      el.classList.toggle('up', !!cell?.up); el.classList.toggle('gone', !cell);
    }
    const can = canTap(v, i);
    el.classList.toggle('can', can);
    el.setAttribute('aria-disabled', !can);
    el.setAttribute('aria-label', `Row ${Math.floor(i / 4) + 1}, column ${i % 4 + 1}: ${say(cell)}`);
  });

  const mine = v.turn === me, turn = myTurn(v), top = v.discardTop;
  // Under each pile: its button while it's your move, otherwise its label
  const mv = (act, cls, ico, text, small = '', on = true) => `<button class="btn ${cls}" data-act="${act}" ${on ? '' : 'disabled'}>${ico}<span>${text}${small && `<small>${small}</small>`}</span></button>`;
  const label = (text, small = '') => `<span class="label">${text}${small && `<small>${small}</small>`}</span>`;
  const clock = $('.nudge'), waiting = v.turn === them && ['turn', 'held', 'reveal'].includes(v.phase);
  if (clock) clock.hidden = !waiting;
  const choose = mine && v.phase === 'turn', holding = mine && v.phase === 'held', left = `${v.drawCount} left`;
  $('.actions').innerHTML = (choose ? mv('draw', 'alt', I.draw, 'Draw', left, turn) : label('Draw pile', left))
    + (v.held ? `<span class="label"><span class="in-hand">In hand</span></span>` : '<span></span>')
    + (choose ? mv('take', 'main', I.take, `Take ${dot(top)}`, 'Discard pile', turn)
      : holding && v.held.from === 'draw' ? mv('discardHeld', 'main', I.drop, `Discard ${dot(v.held.v)}`)
      : holding ? mv('putBack', 'alt', I.undo, 'Put it back') : label('Discard pile'));
  const [dp, xp] = app.querySelectorAll('.pile');
  dp.innerHTML = `${tile({ up: false }, turn ? 'can' : '')}`; dp.setAttribute('aria-label', `Draw pile, ${v.drawCount} left`); xp.innerHTML = `${tile(top === null ? null : { up: true, v: top }, turn ? 'can' : '')}`;
  [dp, xp].forEach(p => { p.classList.toggle('can', turn); p.setAttribute('aria-disabled', !turn); });
  xp.setAttribute('aria-label', top === null ? 'Discard pile, empty' : `Discard pile, showing ${say({ up: true, v: top })}`);
  const h = $('.held'), hk = v.held ? `${v.held.from}${v.held.v}` : '';
  if (v.held) calmDown(); // the tile in hand sits where the figure stands
  if (h.dataset.k !== hk) {
    h.dataset.k = hk; h.className = `held ${v.held ? `in-${v.held.from}` : ''}`;
    h.innerHTML = v.held ? `${tile(v.held.v === null ? { up: false } : { up: true, v: v.held.v })}` : '';
  }
  $('.opp h2').textContent = `${v.players[them].name}’s tiles`;
  $('[data-opp]').innerHTML = smallBoard(v.grids[them]);
}

function fly(value, from, to, size) {
  if (!from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const el = document.createElement('span');
  el.innerHTML = tile({ up: true, v: value }); const t = el.firstChild;
  t.classList.add('fly'); t.style.cssText = `left:${a.left}px;top:${a.top}px;--t:${size}px`;
  document.body.append(t);
  const flight = t.animate([{ transform: 'none' }, { transform: `translate(${(b.left - a.left) / 2}px,${(b.top - a.top) / 2 - 26}px) scale(1.08)` }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px)` }], { duration: 300, easing: 'ease-in-out' });
  // Animations stop while the page is in the background, so never wait on one for long
  return Promise.race([flight.finished.catch(() => {}), wait(450)]).then(() => t.remove());
}

// Shows one new position: moving tiles first, then the result, then any cleared columns.
async function present(g, v, inOrder) {
  if (!live(g)) return;
  const l = v.last, me = g.persp;
  const held = $('.held .tile'), pile = app.querySelectorAll('.pile .tile')[1];
  if (inOrder && !prefs.calm && !document.hidden) {
    const size = $('.board .tile').offsetWidth;
    if (l.type === 'place') {
      const target = l.p === me ? $(`.board [data-i="${l.i}"]`) : null;
      held?.classList.add('away'); target?.classList.add('away');
      await Promise.all([fly(l.v, held, target, size), fly(l.out, target || held, pile, size)]);
      target?.classList.remove('away');
    } else if (l.type === 'discardHeld') {
      held?.classList.add('away'); await fly(l.v, held, pile, size);
    }
    if (!live(g)) return;
  }
  if (inOrder) play$({ setupFlip: 'flip', flip: 'flip', draw: 'draw', take: 'draw', place: 'place', discardHeld: 'place', putBack: 'draw' }[l.type] || 'place');
  const cleared = inOrder ? [...(l.cleared || []), ...(l.endCleared || [])] : [];
  const mine = cleared.filter(x => x.p === me);
  if (mine.length) { // show the three matching tiles for a moment before they go
    const grid = v.grids[me].map((c, i) => { const x = mine.find(y => y.c === i % 4); return x ? { up: true, v: x.v } : c; });
    paint(v, grid);
    const els = [...app.querySelectorAll('.board .tile')].filter((_, i) => mine.some(x => x.c === i % 4));
    els.forEach(e => e.classList.remove('can'));
    await wait(prefs.calm ? 500 : 480); if (!live(g)) return;
    els.forEach(e => e.classList.add('match')); play$('column'); react('clear');
    await wait(380); if (!live(g)) return;
    els.forEach(e => e.classList.add('clearing'));
    await wait(prefs.calm ? 200 : 540); if (!live(g)) return;
    els.forEach(e => e.classList.remove('match', 'clearing'));
  } else if (cleared.length) { play$(g.mode === 'online' ? 'ohno' : 'column'); react(g.mode === 'online' ? 'ohno' : 'clear'); } // the reward belongs to the player who cleared it
  paint(v);
  if (cleared.length) toast(cleared.map(x => `${v.players[x.p].name} cleared three ${num(x.v)}s`).join('. '));
}

/* Matches the player chose not to save, e.g. test games. The choice is per device. */
const skipped = () => { const l = readJSON(SKIP_KEY); return Array.isArray(l) ? l : []; };
const isSkipped = id => skipped().includes(id);
async function dontSave(id) {
  if (!await ask('Don’t save this match?', 'It won’t count towards statistics, streaks or match history on this device.', 'Don’t save')) return false;
  if (!await ask('Are you sure?', 'Once the match is over, this can’t be undone.', 'Yes, don’t save it')) return false;
  forget(id);
  toast('This match won’t be saved.');
  return true;
}
// Remembering the id stops a two-phone match coming back if its link is opened again.
function forget(id) {
  writeJSON(SKIP_KEY, [...skipped().filter(x => x !== id), id].slice(-50));
  removeMatch(id);
}
async function removeSaved(id) {
  const m = loadHistory().find(x => x.id === id);
  if (!m) return;
  const [a, b] = m.players.map((p, i) => `${p.name} ${num(m.totals[i])}`);
  if (!await ask('Remove this match?', `${a}, ${b}, played ${DATE.format(new Date(m.date))}. It will be deleted from the history and statistics on this device. This can’t be undone.`, 'Remove match')) return;
  forget(id);
  closeDialogs();
  const y = app.scrollTop; statsPage(); app.scrollTop = y;
  toast('Match removed. Statistics updated.');
}

function finished(g) {
  if (g.state.phase !== 'gameEnd' || isSkipped(g.state.id)) return;
  try { saveMatch(recordFrom(g.state, g.mode)); } catch { toast('This result couldn’t be saved. The browser’s storage may be full.'); }
}

async function move(type, i) {
  const g = game;
  if (!g || busy) return;
  busy = true;
  const m = type === 'nextRound' ? { type, round: g.state.round } : { type, i };
  try {
    if (g.mode === 'online') {
      const doc = await playInRoom(g.net, g.code, m);
      if (game !== g) return;
      g.receive(doc); // show it now, without waiting for the watcher to report it
      await queue;
    } else {
      const p = g.state.phase === 'setup' ? g.persp : g.state.turn;
      g.state = play(g.state, p, m);
      finished(g);
      writeJSON(GAME_KEY, g.state);
      const v = viewNow(g);
      await present(g, v, true);
      if (game === g) await afterShared(g, v);
    }
  } catch (e) { if (game === g) problem(e); } finally {
    if (game === g) { busy = false; if (page === 'game') paint(viewNow()); }
  }
}
function problem(e) {
  if (e instanceof RuleError) toast(e.message);
  else { console.error(e); toast(game?.mode === 'shared' ? 'Something went wrong. Go back and resume the game.' : 'Couldn’t reach the game. Check your connection and try again.'); }
}

async function afterShared(g, v) {
  if (v.phase === 'roundEnd' || v.phase === 'gameEnd') { await wait(1300); if (live(g)) showResults(v); return; }
  const next = activeShared(v, g.persp);
  if (next === g.persp) return;
  await wait(v.last.type === 'setupFlip' ? 800 : 1000);
  if (!live(g)) return;
  if (prefs.pass) await handover(v, next);
  if (!live(g)) return;
  g.persp = next;
  busy = false;
  drawGame(viewNow());
  if (!prefs.pass) toast(`${v.players[next].name}’s turn`);
}

function handover(v, next) {
  const n = esc(v.players[next].name);
  const text = v.last.start ? startLine(v) : v.phase === 'setup' ? `${n} turns over two tiles next.` : lastMove(v);
  play$('turn');
  return new Promise(done => {
    const d = dialog(`<div class="scenic" aria-hidden="true">${backdrop()}</div><div class="handover">${tile({ up: false })}<div class="note"><h2>Pass to ${n}</h2><p>${text}</p>${v.ender !== null ? `<p class="last"><b>${esc(v.players[v.ender].name)} has revealed every tile,</b> <b>this is your last turn.</b></p>` : ''}</div><button class="btn main" data-act="close" autofocus>I’m ${n}</button></div>`, { cls: 'full', locked: true, title: `Pass to ${v.players[next].name}` });
    d.closed.then(done);
  });
}

/* ---------- Results ---------- */
// A doubled score is marked in red: a ribbon across that player's corner of the score card, or a small ×2 tag where there's less room.
// The ribbon's cross is drawn a half-turn off, because on the slope a normal × would look like a plus.
const doubleTag = more => `<i class="x2${more}" role="img" aria-label="doubled">×2</i>`;
const ribbon = left => `<span class="ribbon${left ? ' left-side' : ''}" role="img" aria-label="doubled"><i><svg viewBox="0 0 34 20" aria-hidden="true"><path d="M7.5 4.5v11M2 10h11"/><path class="two" d="M18.5 6.8c.3-2.7 2.4-4.3 5-4.3 2.7 0 4.7 1.6 4.7 4.1 0 2-1.2 3.5-3.2 5.2l-6.3 5.5h10"/></svg></i></span>`;
// A round score, with the ×2 tag if it was doubled or, if asked, what it was before
const roundScore = (r, p, { left = false, was = false } = {}) => {
  const doubled = r.doubled && r.ender === p;
  return `<b class="num"><span class="score">${num(r.scores[p])}${doubled ? was ? '' : doubleTag(left ? ' left-side' : '') : ''}</span>${doubled && was ? `<small class="was">was ${num(r.raw[p])}</small>` : ''}</b>`;
};
function resultSide(v, r, p) {
  return `<div><h3>${esc(v.players[p].name)}</h3>${smallBoard(v.grids[p], v.cleared[p])}
    <p class="sum">Tiles add up to ${num(r.raw[p])}${roundScore(r, p)}</p></div>`;
}
const doubleNote = (players, r) => (r.doubled ? `<p class="note">${esc(players[r.ender].name)} ended the round without the lowest score outright, so ${num(r.raw[r.ender])} is doubled to ${num(r.scores[r.ender])}.</p>` : '');
// The final scores. If the last round's score was doubled, that player's outer corner gets the ribbon.
const bigScore = ({ players, totals, winner, rounds }) => `<div class="big-score">${[0, 1].map(p => `<div class="c${p} ${winner === p ? 'won' : ''}">${rounds.at(-1).doubled && rounds.at(-1).ender === p ? ribbon(!p) : ''}<span class="who${players[p].name.length > 8 ? ' long' : ''}">${esc(players[p].name)}</span><b class="num">${num(totals[p])}</b></div>`).join('')}</div>`;

// The round end uses the same table as the one above the board: names, a big row, a smaller row. The winner's name is lit up.
function scoreCard(v, r, [l, rt]) {
  const best = lower(r.scores), name = p => `<span class="name c${p}${best === p ? ' on' : ''}${v.players[p].name.length > 8 ? ' long' : ''}"><span>${esc(v.players[p].name)}</span></span>`;
  const wide = r.scores.some(n => num(n).length > 2); // three digits need a smaller size on a narrow phone
  return `<div class="score-card">${r.doubled ? ribbon(r.ender === l) : ''}<div class="names">${name(l)}<span></span>${name(rt)}</div><div class="sums" style="--l:var(--p${l + 1});--r:var(--p${rt + 1})">
    <span class="round${r.doubled ? ' doubled' : ''}${wide ? ' wide' : ''}">${roundScore(r, l, { left: true, was: true })}<span>Round score</span>${roundScore(r, rt, { was: true })}</span>
    <span class="total"><b class="num">${num(v.totals[l])}</b><span>Match total</span><b class="num">${num(v.totals[rt])}</b></span></div></div>`;
}
const lower = ([a, b]) => (a === b ? -1 : a < b ? 0 : 1);
const boardsHTML = (v, r, order) => `<div class="boards">${order.map(p => `<div class="c${p}"><h3>${esc(v.players[p].name)}</h3>${smallBoard(v.grids[p], v.cleared[p])}</div>`).join('')}</div>
  ${r.doubled ? `<ul class="hl lines"><li><i class="x2" aria-hidden="true">×2</i><div><b>${esc(v.players[r.ender].name)}’s score doubled</b><span>Ended without the lowest score</span></div></li></ul>` : ''}`;
const resultHead = (label, title, note) => `<header class="result">${emblem(prefs.theme)}<p class="over">${label}</p><h2>${esc(title)}</h2>${note ? `<p>${esc(note)}</p>` : ''}</header>`;
const points = n => `${num(n)} ${n === 1 ? 'point' : 'points'}`;

function showResults(v) {
  const key = `${v.id}/${v.round}`;
  if (resultsFor === key) return;
  resultsFor = key;
  document.querySelectorAll('dialog').forEach(d => d.close());
  $('#toast').classList.remove('on');
  const r = v.rounds.at(-1), over = v.phase === 'gameEnd';
  const boards = `<div class="boards">${resultSide(v, r, 0)}${resultSide(v, r, 1)}</div>${doubleNote(v.players, r)}`;
  if (!over) {
    play$('round');
    const order = game.mode === 'online' ? [game.seat, 1 - game.seat] : [0, 1], gap = Math.abs(v.totals[0] - v.totals[1]);
    const best = lower(r.scores), lead = lower(v.totals), title = best < 0 ? 'Round tied' : `${v.players[best].name} wins the round`;
    const d = dialog(`${resultHead(`Round ${v.round}`, title, lead < 0 ? 'The match is level' : `${v.players[lead].name} leads the match by ${points(gap)}`)}
      ${scoreCard(v, r, order)}${boardsHTML(v, r, order)}<button class="btn main" data-next autofocus>Next round</button>`, { cls: 'results', locked: true, title: `Round ${v.round}: ${title}`, bare: true });
    $('[data-next]', d).onclick = () => { d.close(); nextRound(v); };
    return;
  }
  const rec = loadHistory().find(m => m.id === v.id) || recordFrom(game.state, game.mode);
  play$('win');
  const result = v.winner < 0 ? 'It’s a draw' : `${v.players[v.winner].name} wins!`;
  const d = dialog(`<header class="result"><div class="spot" aria-hidden="true">${mascot(prefs.theme)}</div><h2>${esc(result)}</h2></header>${bigScore(rec)}<div class="row"><button class="btn main" data-again autofocus>Rematch</button><button class="btn" data-act="home">Finish</button></div>
    ${matchDetail(rec)}<div><h2>Last round</h2>${boards}</div><button class="btn" data-skip ${isSkipped(v.id) ? 'disabled' : ''}>${isSkipped(v.id) ? 'This match isn’t saved' : 'Don’t save this match'}</button>`, { cls: 'won-match', locked: true, title: result, bare: true });
  $('[data-again]', d).onclick = () => { d.close(); rematch(v); };
  const skip = $('[data-skip]', d);
  skip.onclick = async () => { if (await dontSave(v.id)) { skip.disabled = true; skip.textContent = 'This match isn’t saved'; } };
  if (v.winner >= 0 && !prefs.calm) celebrate(d, game.mode === 'online' && v.winner !== game.seat ? 'ohno' : 'win');
  if (game.mode === 'shared') localStorage.removeItem(GAME_KEY);
}

async function nextRound(v) {
  if (game.mode === 'online') { if (game.state.round === v.round && game.state.id === v.id) await move('nextRound'); return; }
  try { game.state = play(game.state, 0, { type: 'nextRound' }); } catch (e) { return problem(e); }
  startShared(game.state);
}
async function rematch(v) {
  const g = game;
  if (g.mode === 'shared') return startShared(createMatch(v.players));
  try { const doc = await rematchInRoom(g.net, g.code, v.id); if (game === g) g.receive(doc); } catch (e) { problem(e); resultsFor = null; if (game === g) showResults(v); }
}

// Winning brings the figure to the result, with its own things falling. On two phones, the other player's one slumps.
function celebrate(d, what) {
  const sky = document.createElement('div'); sky.className = 'sky'; d.append(sky);
  cheer($('.spot', d), prefs.theme, what, sky);
}

/* ---------- Two phones ---------- */
function watchRoom(net, code, seat) {
  leaveGame();
  const g = game = { mode: 'online', net, code, seat, persp: seat, state: null };
  writeJSON(ROOM_KEY, { code });
  let last = null, version = -1, rung = 0;
  g.receive = doc => {
    if (game !== g) return;
    if (!doc) { localStorage.removeItem(ROOM_KEY); home(); return toast('That game is no longer available.'); }
    if (doc.v <= version) return; // already shown
    version = doc.v;
    if (!doc.state) { if (page !== 'lobby') lobby(code); return; }
    const s = JSON.parse(doc.state);
    const fresh = !last || last.id !== s.id || last.round !== s.round, inOrder = !fresh && s.seq === last.seq + 1;
    const n = s.nudge?.n || 0;
    if (last && n > rung && s.nudge.p !== seat && s.turn === seat) play$('hurry');
    rung = n;
    const was = last; last = { id: s.id, seq: s.seq, round: s.round };
    queue = queue.then(async () => {
      if (game !== g) return;
      const turnWas = g.state?.turn;
      g.state = s; finished(g);
      const v = viewNow(g);
      if (fresh || page !== 'game') { drawGame(v); if (was && $('dialog[open]')) toast(was.id === s.id ? 'The next round has started.' : 'A rematch has started.'); }
      else await present(g, v, inOrder);
      if (game !== g) return;
      const mine = v.turn === seat && v.phase === 'turn';
      document.title = mine ? 'Your turn · TWELVE' : 'TWELVE';
      if (mine && turnWas !== seat) { play$('turn'); if (prefs.sound) navigator.vibrate?.(60); }
      if (v.phase === 'roundEnd' || v.phase === 'gameEnd') { await wait(fresh ? 0 : 1300); if (live(g)) showResults(v); }
    }).catch(e => console.error(e));
  };
  const stop = net.watch(code, g.receive, e => { console.error(e); if (game === g) toast('Lost the connection to the game. Go back and rejoin.'); });
  if (game === g) g.stop = stop; else stop();
}
async function withRoom(button, work) {
  if (button) button.disabled = true;
  try { await work(await connect()); } catch (e) { problem(e); } finally { if (button?.isConnected) button.disabled = false; }
}
function myName() {
  const el = $('#me');
  if (!el.value.trim()) { el.focus(); toast('Enter your name first.'); return null; }
  const name = el.value.trim();
  writeJSON(NAMES_KEY, { ...names(), me: name });
  return { name };
}
const joinWith = (button, code, me) => withRoom(button, async net => { const seat = await joinRoom(net, code, me); history.replaceState(null, '', location.pathname + location.search); watchRoom(net, code, seat); });

/* ---------- Statistics ---------- */
const DATE = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const pairKey = m => m.players.map(p => nameKey(p.name)).sort().join('\n');
let pairShown = null;

const ICONS = { up: I.up, close: I.close2, star: I.star, double: I.double, column: I.column };
const hlList = list => `<ul class="hl lines">${list.map(h => `<li>${ICONS[h.icon]}<div><b>${esc(h.title)}${h.date ? `<small>${h.date}</small>` : ''}</b><span>${esc(h.text)}</span></div></li>`).join('')}</ul>`;

function matchDetail(m) {
  const n = m.players.map(p => p.name), hl = highlights(m).slice(0, 5);
  return `${hl.length ? `<div><h2>Memorable moments</h2>${hlList(hl)}</div>` : ''}
    <div><h2>Total after each round</h2>${lineChart({ names: n, title: 'Total score after each round', target: TARGET, labels: ['Start', ...m.rounds.map((_, i) => `R${i + 1}`)], series: [0, 1].map(p => [0, ...m.rounds.map(r => r.totals[p])]) })}</div>
    <div><h2>Round scores</h2><table><tr><th>Round</th><th>${esc(n[0])}</th><th>${esc(n[1])}</th><th>Ended by</th></tr>${m.rounds.map((r, i) => `<tr><td>${i + 1}</td>${[0, 1].map(p => `<td class="${r.scores[p] < r.scores[1 - p] ? 'lead' : ''}">${num(r.scores[p])}${r.doubled && r.ender === p ? ' (×2)' : ''}</td>`).join('')}<td>${esc(n[r.ender])}</td></tr>`).join('')}</table></div>`;
}

const IMPORT = '<button class="btn" data-act="importStats">Import</button><input type="file" id="importFile" accept=".json,application/json" hidden>';
async function importStats(input) {
  const file = input.files[0]; input.value = ''; // so the same file can be chosen again
  if (!file) return;
  const games = n => `${n} ${n === 1 ? 'match' : 'matches'}`;
  let r = null;
  try { if (file.size < 2e7) r = importHistory(await file.text()); }
  catch { return toast('Those matches couldn’t be saved. The browser’s storage may be full.'); }
  if (!r || (r.bad && !r.added && !r.already)) return toast('That isn’t a TWELVE statistics file. Choose the one made by Export JSON.');
  if (r.added && $('#importFile')) statsPage();
  toast([r.added ? `Added ${games(r.added)}.` : r.already ? 'Those matches are already here.' : 'There are no matches in that file.', r.added && r.already ? `${games(r.already)} already here.` : '', r.bad ? `${games(r.bad)} couldn’t be read.` : ''].filter(Boolean).join(' '));
}

function statsPage() {
  const all = loadHistory().sort((a, b) => a.date.localeCompare(b.date));
  if (!all.length) return show('stats', `<div class="page">${pageHead('Statistics')}<div class="panel stack"><h2>No finished matches yet</h2><p class="muted">Play a match to 100 points and it will appear here, with your averages, streaks and best moments.</p><button class="btn main" data-act="setup">Start a match</button><p class="muted">Moved from another phone or browser? Import the file you made with Export JSON.</p>${IMPORT}</div></div>`);
  const pairs = [...new Map(all.map(m => [pairKey(m), m.players.map(p => p.name)]))];
  if (!pairs.some(([k]) => k === pairShown)) pairShown = pairKey(all.at(-1));
  const list = all.filter(m => pairKey(m) === pairShown), pair = pairs.find(([k]) => k === pairShown)[1];
  const s = pair.map(n => playerStats(list, n));
  const seat = (m, i) => m.players.findIndex(p => nameKey(p.name) === nameKey(pair[i]));
  const f = (v, d = 0) => (v === null ? '–' : num(d ? v.toFixed(d) : v));
  const rows = [['Games won', 'won', 1], ['Win rate', x => (x.winRate === null ? '–' : `${Math.round(x.winRate * 100)}%`)], ['Average final', x => f(x.avgFinal, 1), -1, 'avgFinal'], ['Average round', x => f(x.avgRound, 1), -1, 'avgRound'],
    ['Best round', 'bestRound', -1], ['Worst round', 'worstRound', -1], ['Lowest win', 'lowestWin', -1], ['Current streak', 'streak', 1], ['Longest streak', 'bestStreak', 1], ['Columns cleared', 'columns', 1], ['Rounds ended', 'ended'], ['Scores doubled', 'doubled', -1]];
  const row = ([label, get, better, raw]) => {
    const val = typeof get === 'string' ? s.map(x => x[get]) : s.map(x => x[raw]), out = typeof get === 'string' ? val.map(v => f(v)) : s.map(get);
    return `<tr><td>${label}</td>${[0, 1].map(i => `<td class="${better && val[i] !== null && val[1 - i] !== null && (val[i] - val[1 - i]) * better > 0 ? 'lead' : ''}">${out[i]}</td>`).join('')}</tr>`;
  };
  const moments = list.slice().reverse().slice(0, 10).flatMap(m => highlights(m).slice(0, 2).map(h => ({ ...h, date: DATE.format(new Date(m.date)) }))).slice(0, 6);
  const recent = list.slice(-20);
  show('stats', `<div class="page wide">${pageHead('Statistics')}
    ${pairs.length > 1 ? `<label class="field">Players<select id="pair">${pairs.map(([k, n], i) => `<option value="${i}" ${k === pairShown ? 'selected' : ''}>${esc(n[0])} and ${esc(n[1])}</option>`).join('')}</select></label>` : ''}
    <div class="cols"><div class="panel"><h2>Head to head: ${s[0].played} ${s[0].played === 1 ? 'match' : 'matches'}${s[0].drawn ? `, ${s[0].drawn} drawn` : ''}</h2><table><tr><th></th>${pair.map((n, i) => `<th><i class="key k${i}"></i>${esc(n)}</th>`).join('')}</tr>${rows.map(row).join('')}</table></div>
    <div class="stack">${recent.length > 1 ? `<div class="panel"><h2>Final scores, lower is better</h2>${lineChart({ names: pair, title: 'Final score in each match', labels: recent.map(m => new Date(m.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })), series: [0, 1].map(i => recent.map(m => m.totals[seat(m, i)])) })}</div>` : ''}
    ${moments.length ? `<div class="panel"><h2>Recent highlights</h2>${hlList(moments)}</div>` : ''}</div></div>
    <div class="panel"><h2>Match history</h2><ul class="matches">${list.slice().reverse().map(m => `<li><button data-act="match" data-id="${esc(m.id)}"><b>${esc(m.players[0].name)} ${num(m.totals[0])} · ${num(m.totals[1])} ${esc(m.players[1].name)}</b><small>${m.winner < 0 ? 'Draw' : `${esc(m.players[m.winner].name)} won`}, ${DATE.format(new Date(m.date))}, ${m.rounds.length} ${m.rounds.length === 1 ? 'round' : 'rounds'}</small></button></li>`).join('')}</ul></div>
    <div class="row"><button class="btn" data-act="csv">Export CSV</button><button class="btn" data-act="json">Export JSON</button>${IMPORT}<button class="btn" data-act="reset">Reset</button></div></div>`);
}
function download(name, type, text) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------- Rules and settings ---------- */
const RULES = `<div class="rules">
  <div><h3>The aim</h3><p>Finish with the lowest total. The match ends when someone reaches 100 points.</p></div>
  <div><h3>The start</h3><p>You each get 12 face-down tiles. Nobody knows what’s under them, not even you. Turn over two each. In round 1 the higher pair goes first. After that, whoever ended the last round does.</p></div>
  <div><h3>Your turn</h3><p><b>Take the discard</b> and swap it with any of your tiles. Or <b>draw a tile</b>, then either swap it with any of your tiles, or discard it and turn over one of your hidden tiles.</p><p>You can’t look under a hidden tile before choosing to swap it.</p></div>
  <div><h3>Clear a column</h3><p>Three matching tiles in a column, all face up, are removed and score nothing.</p></div>
  <div><h3>Ending a round</h3><p>When all of a player’s tiles are face up, the other player gets one last turn. Then every hidden tile is revealed, matching columns are removed, and the rest are added up.</p></div>
  <div><h3>The risk</h3><p>If you end the round and don’t have the lowest score outright, your score is doubled. A tie counts as not lowest. Zero and minus scores are never doubled.</p></div>
  <div><h3>The tiles</h3><p>150 in total: five −2s, ten −1s, fifteen 0s, and ten of every number from 1 to 12. They’re fully shuffled before each round and that order never changes. If the draw pile runs out, the discards are shuffled to refill it.</p></div></div>`;

function settingsHTML() {
  const sw = (k, label) => `<label class="switch"><span>${label}</span><input type="checkbox" role="switch" data-pref="${k}" ${prefs[k] ? 'checked' : ''}></label>`;
  const pick = (attrs, on, picture, text) => `<button data-act="theme" ${attrs} aria-pressed="${on}"><span class="mini">${picture}</span><span>${text}</span></button>`;
  return `<div class="opts themes" role="group" aria-label="Theme">${pick('class="surprise"', !!prefs.random, I.dice, 'Surprise me <small>New look each round</small>')}
    ${THEMES.map(t => pick(`data-id="${t.id}" data-theme="${t.id}" title="${t.note}"`, !prefs.random && prefs.theme === t.id, `<span class="tile"><span class="flipper"><span class="back">${backArt(t.id)}</span></span></span>`, t.name)).join('')}</div>
    <div class="opts switches" role="group" aria-label="Settings">${sw('sound', 'Sound')}${sw('calm', 'Less motion')}${sw('pass', canFill ? 'Pass screen' : 'Pass screen between turns')}${canFill ? sw('full', 'Full screen') : ''}</div>
    <div id="install-row">${installRow()}</div>`;
}

/* ---------- Taps and typing ---------- */
const ACTIONS = {
  home, setup: setupPage, stats: statsPage,
  online: needsNet(() => onlinePage()),
  close: el => el.closest('dialog').close(),
  rules: () => dialog(RULES, { title: 'How to play' }),
  install,
  settings: () => dialog(settingsHTML(), { cls: 'settings', title: 'Themes and settings' }),
  menu: () => dialog(`<div class="stack menu"><button class="btn main" data-act="home">${I.leave}<span>Leave the table<small>You can carry on later</small></span></button><button class="btn alt" data-act="rules">${I.help}<span>How to play</span></button><button class="btn alt" data-act="skip">${isSkipped(game.state.id) ? I.saved : I.unsaved}<span>${isSkipped(game.state.id) ? 'Save this match after all' : 'Don’t save this match'}<small>${isSkipped(game.state.id) ? 'It’s currently set not to save' : 'Keeps it out of your statistics'}</small></span></button><button class="btn alt refresh" data-act="refresh">${I.refresh}<span>Refresh<small>Comes back to this game</small></span></button><button class="btn alt" data-act="settings">${I.palette}<span>Themes and settings</span></button></div>`, { title: 'Menu' }),
  skip: async el => {
    const id = game.state.id;
    el.closest('dialog').close();
    if (isSkipped(id)) { writeJSON(SKIP_KEY, skipped().filter(x => x !== id)); toast('This match will be saved when it finishes.'); } else await dontSave(id);
  },
  peek: () => { const v = viewNow(), p = 1 - game.persp; dialog(`<div class="peek">${smallBoard(v.grids[p])}</div>`, { title: `${v.players[p].name}’s tiles` }); },
  refresh: el => { if (refresh()) el.classList.add('going'); },
  resume: () => { const s = readJSON(GAME_KEY); if (s) startShared(s); else home(); },
  rejoin: needsNet(el => joinWith(el, readJSON(ROOM_KEY).code, { name: names().me || 'Player' })),
  host: el => { const me = myName(); if (me) withRoom(el, async net => { const code = await createRoom(net, me); watchRoom(net, code, 0); }); },
  invite: async () => {
    const url = inviteLink(game.code), text = `Play TWELVE with me. Code: ${game.code}`;
    try {
      if (navigator.share) await navigator.share({ title: 'TWELVE', text, url });
      else { await navigator.clipboard.writeText(url); toast('Link copied. Paste it into a message.'); }
    } catch (e) { if (e.name !== 'AbortError') dialog(`<p>Send this link:</p><p class="note" style="overflow-wrap:anywhere;user-select:all">${esc(url)}</p>`, { title: 'Invite link' }); }
  },
  nudge: async el => {
    if (el.matches('.ring, .rest')) return; // one ring at a time
    const g = game;
    el.classList.add('ring');
    setTimeout(() => el.classList.replace('ring', 'rest'), 2400); setTimeout(() => el.classList.remove('rest'), 5000);
    try { await nudgeInRoom(g.net, g.code); } catch (e) { if (game === g) problem(e); }
  },
  draw: () => myTurn(viewNow()) && move('draw'),
  take: () => myTurn(viewNow()) && move('take'),
  discardHeld: () => move('discardHeld'),
  putBack: () => move('putBack'),
  tile: el => { const v = viewNow(), i = +el.dataset.i; if (canTap(v, i)) move(v.phase === 'held' ? 'place' : 'flip', i); },
  theme: el => {
    prefs.random = !el.dataset.id;
    if (!prefs.random) prefs.theme = el.dataset.id;
    else if (page === 'game') { const v = viewNow(); prefs.theme = lookFor(v.id, v.round); }
    else { const others = THEMES.filter(t => t.id !== prefs.theme); prefs.theme = others[Math.floor(Math.random() * others.length)].id; }
    savePrefs();
    el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el));
    if (page === 'game') drawGame(viewNow());
    else if (page === 'home') { const y = app.scrollTop; $('.home .logo').innerHTML = `${hangings(prefs.theme)}${emblem(prefs.theme)}<span>TWELVE</span><small>Lowest score wins</small>`; $('.fan').innerHTML = [-2, 0, null, 7, 12].map((v, i) => tile(v === null ? { up: false } : { up: true, v }, '', `style="--n:${i - 2}"`)).join(''); app.scrollTop = y; makeRoom(); }
  },
  match: el => { const m = loadHistory().find(x => x.id === el.dataset.id); dialog(`${bigScore(m)}${matchDetail(m)}<button class="btn" data-act="removeMatch" data-id="${esc(m.id)}">Remove this match</button>`, { title: DATE.format(new Date(m.date)) }); },
  removeMatch: el => removeSaved(el.dataset.id),
  csv: () => download('twelve-history.csv', 'text/csv', `\ufeff${toCSV(loadHistory())}`),
  importStats: () => $('#importFile').click(),
  json: () => download('twelve-history.json', 'application/json', JSON.stringify(loadHistory(), null, 2)),
  reset: async () => { if (await ask('Reset statistics?', 'This permanently deletes every saved match on this device. Export a copy first if you might want it.', 'Delete everything')) { clearHistory(); statsPage(); } },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  e.preventDefault(); // buttons inside a form shouldn't also submit it
  ACTIONS[el.dataset.act](el);
});
document.addEventListener('click', fullScreen);
// The figure can be tapped. It isn't a button, as it does nothing in the game; Luke's hidden clock still gets its own taps.
document.addEventListener('click', e => {
  if (page !== 'game' || $('dialog[open]') || $('.held .tile') || e.target.closest('[data-act], .tile')) return;
  const b = $('#figure .all').getBoundingClientRect();
  if (e.clientX > b.left - 8 && e.clientX < b.right + 8 && e.clientY > b.top - 8 && e.clientY < b.bottom + 8) react('tap');
});
document.addEventListener('change', e => {
  if (e.target.id === 'importFile') return importStats(e.target);
  const k = e.target.dataset.pref;
  if (k) { prefs[k] = e.target.checked; savePrefs(); if (k === 'sound') play$('flip'); if (k === 'full') fullScreen(); }
  if (e.target.id === 'pair') { const all = loadHistory().sort((a, b) => a.date.localeCompare(b.date)); pairShown = [...new Set(all.map(pairKey))][+e.target.value]; statsPage(); }
});
document.addEventListener('input', e => { if (e.target.id === 'code') e.target.value = cleanCode(e.target.value); });
document.addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.dataset.form === 'setup') {
    const a = $('#n1').value.trim(), b = $('#n2').value.trim();
    if (!a || !b) return toast('Enter both names.');
    if (nameKey(a) === nameKey(b)) return toast('Use two different names, so your statistics stay separate.');
    if (readJSON(GAME_KEY) && !await ask('Start a new match?', 'The match you left unfinished will be lost.', 'Start new match')) return;
    writeJSON(NAMES_KEY, { ...names(), a, b });
    startShared(createMatch([{ name: a }, { name: b }]));
  } else {
    const me = myName(), code = $('#code').value;
    if (!me) return;
    if (code.length !== CODE_LENGTH) return toast(`The code has ${CODE_LENGTH} letters and numbers.`);
    joinWith($('button:not([type=button]):last-of-type', e.target), code, me);
  }
});
addEventListener('offline', () => game?.mode === 'online' && toast('You’re offline. The game will catch up when you reconnect.'));

applyPrefs();
if (matchMedia('(pointer: coarse)').matches) pullToRefresh();
// A refresh in the middle of a game goes straight back to it
const wasIn = performance.getEntriesByType('navigation')[0]?.type === 'reload' && sessionStorage.twelveIn;
const invited = new URLSearchParams(location.hash.slice(1)).get('join');
if (invited) onlinePage(cleanCode(invited)); else { home(); if (wasIn) $(`[data-act=${wasIn === 'online' ? 'rejoin' : 'resume'}]`)?.click(); }
addEventListener('hashchange', () => { const c = new URLSearchParams(location.hash.slice(1)).get('join'); if (c) { leaveGame(); onlinePage(cleanCode(c)); } });
