// Pixcellent's 16-bit artwork. Everything is painted one pixel at a time on a small grid, each colour in five or six
// shades with soft dithering between them, then handed over as one little picture that is quick to draw.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
const range = n => Array.from({ length: n }, (_, i) => i);
const rand = (x, y = 0) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }; // always the same, so the picture is too
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/* ---------- The painter ---------- */

export function canvas(w, h) {
  const px = new Uint8Array(w * h), ink = [null], index = new Map();
  const colour = c => index.get(c) ?? (index.set(c, ink.push(c) - 1), ink.length - 1);
  const me = {
    w, h, px, ink,
    dot(x, y, c) { if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = c ? colour(c) : 0; },
    at: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? ink[px[y * w + x]] : null),
    rect(x, y, wide, high, c) { for (let j = y; j < y + high; j++) for (let i = x; i < x + wide; i++) me.dot(i, j, c); },
    // shade(x, y) gives how lit a pixel is, 0 to 1, or nothing to leave it alone. The ramp runs from dark to light.
    paint(x0, y0, x1, y1, ramp, shade, dither = .9) {
      for (let y = Math.max(0, Math.floor(y0)); y < Math.min(h, y1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, x1); x++) {
        const v = shade(x, y); if (v === undefined || v === false) continue;
        me.dot(x, y, ramp[clamp(Math.floor(v * ramp.length + BAYER[(y & 3) * 4 + (x & 3)] * dither), 0, ramp.length - 1)]);
      }
    },
    // Round shapes joined together and lit from the top left: clouds, treetops, a cat's head
    blobs(list, ramp, { dither = .8, floor = Infinity, squash = 1 } = {}) {
      const xs = list.map(b => b[0] - b[2]), xe = list.map(b => b[0] + b[2]), ys = list.map(b => b[1] - b[2] * squash), ye = list.map(b => b[1] + b[2] * squash);
      me.paint(Math.min(...xs), Math.min(...ys), Math.max(...xe) + 1, Math.min(floor, Math.max(...ye) + 1), ramp, (x, y) => {
        let best = -1, lit = 0;
        for (const [cx, cy, r] of list) { const a = (x + .5 - cx) / r, b = (y + .5 - cy) / (r * squash), z = 1 - a * a - b * b; if (z > 0 && Math.sqrt(z) * r > best) { best = Math.sqrt(z) * r; lit = -a * .45 - b * .62 + Math.sqrt(z) * .5; } }
        return best < 0 ? undefined : clamp((lit + .42) / 1.25);
      }, dither);
    },
    poly(pts, c) {
      const ys = pts.map(p => p[1]), xs = pts.map(p => p[0]);
      me.paint(Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1, [].concat(c), (x, y) => {
        let on = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[i], [bx, by] = pts[j]; if ((ay > y + .5) !== (by > y + .5) && x + .5 < (bx - ax) * (y + .5 - ay) / (by - ay) + ax) on = !on; }
        return on ? 0 : undefined;
      }, 0);
    },
    rows(art, palette, x = 0, y = 0) { art.forEach((row, r) => [...row].forEach((k, c) => k !== '.' && me.dot(x + c, y + r, palette[k]))); },
    stamp(other, x, y, flip) { for (let j = 0; j < other.h; j++) for (let i = 0; i < other.w; i++) { const c = other.at(flip ? other.w - 1 - i : i, j); if (c) me.dot(x + i, y + j, c); } return me; },
    outline(c) { const edge = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!px[y * w + x] && (me.at(x - 1, y) || me.at(x + 1, y) || me.at(x, y - 1) || me.at(x, y + 1))) edge.push([x, y]); edge.forEach(([x, y]) => me.dot(x, y, c)); return me; },
  };
  return me;
}

// The grid as a PNG picture, written by hand so nothing has to be downloaded
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const four = n => [n >>> 24, n >>> 16 & 255, n >>> 8 & 255, n & 255];
function chunk(name, data) {
  const body = new Uint8Array(4 + data.length); body.set([...name].map(c => c.charCodeAt(0))); body.set(data, 4);
  let crc = 0xffffffff; for (const b of body) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
  return [four(data.length), body, four((crc ^ 0xffffffff) >>> 0)];
}
export function png({ w, h, px, ink }) {
  const raw = new Uint8Array((w + 1) * h); for (let y = 0; y < h; y++) raw.set(px.subarray(y * w, y * w + w), y * (w + 1) + 1);
  let a = 1, b = 0; for (const v of raw) { a = (a + v) % 65521; b = (b + a) % 65521; }
  const parts = [[0x78, 1]]; for (let i = 0; i < raw.length; i += 65535) { const n = Math.min(65535, raw.length - i); parts.push([i + n >= raw.length ? 1 : 0, n & 255, n >> 8, ~n & 255, ~n >> 8 & 255], raw.subarray(i, i + n)); }
  parts.push([b >> 8, b & 255, a >> 8, a & 255]);
  const join = list => { const out = new Uint8Array(list.reduce((n, p) => n + p.length, 0)); let i = 0; for (const p of list) { out.set(p, i); i += p.length; } return out; };
  const rgb = ink.flatMap(c => (c ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : [0, 0, 0]));
  const all = join([[137, 80, 78, 71, 13, 10, 26, 10], ...chunk('IHDR', Uint8Array.from([...four(w), ...four(h), 8, 3, 0, 0, 0])), ...chunk('PLTE', Uint8Array.from(rgb)), ...chunk('tRNS', Uint8Array.from([0])), ...chunk('IDAT', join(parts)), ...chunk('IEND', new Uint8Array())]);
  let s = ''; for (let i = 0; i < all.length; i += 8192) s += String.fromCharCode(...all.subarray(i, i + 8192));
  return `data:image/png;base64,${btoa(s)}`;
}
export const image = (c, x, y, w, h) => `<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" style="image-rendering:pixelated" href="${png(c)}"/>`;

/* ---------- Colours, each from dark to light ---------- */

const GOLD = ['#7a3a0c', '#b4620f', '#e8951c', '#ffc83a', '#ffe683', '#fffbe2'], GREEN = ['#0c4a4e', '#137055', '#25985a', '#4fc15a', '#92e066', '#d6f78e'];
const RED = ['#6e0f35', '#a81a42', '#e0344f', '#ff6470', '#ffa0a0', '#ffe3dc'], BLUE = ['#143a8c', '#1d5fc4', '#2f8fee', '#62c1ff', '#aee6ff', '#f0fcff'];
const STONE = ['#4a3c78', '#6c5ca0', '#9584c4', '#bfb0e0', '#e2d8f6', '#fbf7ff'], EARTH = ['#4a1f2a', '#713330', '#9a4c36', '#c26e42', '#e29a5c', '#f6c98a'];
const ROOF = ['#6a1440', '#a02450', '#d8405e', '#f66c74', '#ffa692'], TEAL = ['#064a52', '#0a7272', '#15a394', '#46d4b8', '#a0f4dc'], CLOUD = ['#8ca6e4', '#aec6f4', '#cfe1fd', '#eaf4ff', '#ffffff'];
const WOOD = ['#3c1620', '#652a22', '#964622', '#c56c2c', '#eb9c46'], DARK = '#1c1440';

/* ---------- Things to collect, 20 by 20 ---------- */

export const gem = () => {
  const c = canvas(20, 20), T = [5, 2], U = [15, 2], L = [1, 7], R = [19, 7], a = [7, 7], b = [13, 7], P = [10, 18.6];
  c.poly([T, a, L], '#8ff5c0'); c.poly([T, U, b, a], '#d8ffe9'); c.poly([U, R, b], '#35cf94'); c.poly([L, a, P], '#3fdc9a'); c.poly([a, b, P], '#18ac76'); c.poly([b, R, P], '#0b7460');
  [[6, 3], [7, 3], [8, 3], [5, 4], [6, 4], [5, 5], [4, 8], [5, 9]].forEach(([x, y]) => c.dot(x, y, '#ffffff')); range(6).forEach(i => { c.dot(8 + i, 7, '#7df0bb'); }); [[14, 9], [14, 10], [13, 12]].forEach(([x, y]) => c.dot(x, y, '#2b9f80'));
  return c.outline('#083a44');
};
export const coin = () => {
  const c = canvas(20, 20), d = (x, y) => Math.hypot(x + .5 - 10, y + .5 - 10);
  c.paint(1, 1, 19, 19, GOLD, (x, y) => { const r = d(x, y); if (r > 8.7) return; const lit = (10 - x + 10 - y) / 24 + .5; return r > 6.6 ? clamp(lit * .95 + .08) : clamp(.68 - lit * .3); }, .7);
  const star = ['....a.....', '...aaa....', '...aaa....', 'aaaaaaaaa.', '.aaaaaaab.', '..aaaaab..', '..aaaaab..', '.aaab.aaa.', '.aab...ab.'];
  c.rows(star, { a: '#8a430c', b: '#8a430c' }, 7, 6); c.rows(star, { a: '#fff0a0', b: '#ffd75a' }, 6, 5); [[4, 5], [5, 4], [4, 6], [6, 3]].forEach(([x, y]) => c.dot(x, y, '#ffffff'));
  return c.outline('#4c2208');
};
export const heart = () => {
  const c = canvas(20, 20), inside = (x, y) => { const a = Math.abs(x + .5 - 10), b = y + .5; return Math.hypot(a - 3.9, b - 6.9) < 4.7 || (b > 6.9 && b < 18.4 && a < (18.4 - b) * .74 + .3); };
  c.paint(0, 0, 20, 20, RED.slice(0, 5), (x, y) => (inside(x, y) ? clamp(.98 - Math.hypot(x - 5.5, y - 5) / 14.5) : undefined), .8);
  [[5, 5], [6, 4], [5, 4], [4, 6], [4, 5]].forEach(([x, y]) => c.dot(x, y, '#fff4ee')); [[14, 4], [15, 5]].forEach(([x, y]) => c.dot(x, y, '#ffc4bc'));
  return c.outline('#48092c');
};
export const potion = () => {
  const c = canvas(20, 20), d = (x, y) => Math.hypot(x + .5 - 10, y + .5 - 12.3);
  c.rect(8, 4, 4, 4, '#c8ecff'); c.rect(8, 4, 1, 4, '#ffffff'); c.rect(11, 4, 1, 4, '#86b8ea'); c.rect(7, 4, 6, 1, '#eefaff');
  c.paint(2, 5, 18, 19, ['#9cc8f0', '#c8e6ff', '#f0faff'], (x, y) => (d(x, y) < 6.6 ? clamp(.9 - (x + y - 14) / 16) : undefined), .6);
  c.paint(3, 10, 17, 19, BLUE.slice(0, 5), (x, y) => (d(x, y) < 5.8 && y >= 10 + (x > 9 && x < 14 ? 1 : 0) ? clamp(.95 - Math.hypot(x - 6, y - 10) / 12) : undefined), .8);
  c.rect(5, 10, 5, 1, '#c6f0ff'); [[6, 8], [5, 9], [5, 12], [7, 7]].forEach(([x, y]) => c.dot(x, y, '#ffffff')); [[11, 13], [8, 15], [13, 12]].forEach(([x, y]) => c.dot(x, y, '#d6f6ff'));
  c.rect(8, 1, 4, 3, '#c56c2c'); c.rect(8, 1, 4, 1, '#f0b060'); c.rect(11, 2, 1, 2, '#803c20');
  return c.outline('#16245c');
};
// Grumble, a storm cloud in a bad mood: one bolt of lightning, two drops of rain. 20 by 20 on a card, larger in the background
export const grumble = (k = 1) => {
  const n = Math.round(20 * k), c = canvas(n, n), s = v => Math.round(v * k), big = list => list.map(p => p.map(v => v * k));
  c.poly(big([[9.2, 12.8], [11.85, 12.8], [10.4, 15.45], [12.3, 15.45], [8.6, 19.7], [9.7, 16.5], [8, 16.5]]), '#ffd02e'); c.outline('#7a3a0c');
  for (const [x, y] of [[5, 15.2], [14.4, 15.8]]) { c.poly(big([[x + .7, y - .6], [x + 1.6, y + 1.4], [x, y + 1.4]]), '#4cb4ff'); c.rect(s(x), s(y + 1.2), s(1.7), s(1.2), '#4cb4ff'); }
  c.blobs(big([[6, 8.6, 4.2], [10.4, 6.6, 5.2], [14.6, 8.8, 4], [4.4, 11, 3.2], [15.8, 11, 3], [10, 11, 4.6]]), ['#2a2c58', '#444a84', '#686fb0', '#949cd8', '#ccd2fa'], { floor: s(14), dither: .7 });
  for (const m of [-1, 1]) { // narrowed eyes, slanting down to the middle
    const cx = 10 + m * 3.3, x = s(cx - m * .5 - .7), y = s(8.7);
    c.paint(0, 0, n, n, ['#ffffff'], (i, j) => { const a = (i + .5) / k - cx, b = (j + .5) / k - 9.2; return Math.hypot(a / 2.2, b / 2.1) < 1 && b > -.8 - a * m * .55 ? 0 : undefined; }, 0);
    c.rect(x, y, s(1.5), s(1.9), DARK); if (k > 1) c.dot(x, y, '#ffffff');
  }
  c.paint(0, 0, n, n, [DARK], (i, j) => { const a = (i + .5) / k - 10, b = (j + .5) / k - 12.6 - a * a * .12; return Math.abs(a) < 2.6 && Math.abs(b) < .55 ? 0 : undefined; }, 0);
  return c.outline('#14143c');
};

/* ---------- The two cats, their card and their spring ---------- */

const GLASS = ['#1a78b8', '#36b0e4', '#86dcfa', '#e4fbff'], INDIGO = ['#3a1f88', '#5a38b8', '#8660e0', '#b898ff'];
const BOOPS = { fur: ['#9c3a10', '#d4581a', '#f58228', '#ffa843', '#ffcf7a'], light: ['#dca878', '#ffdcae', '#fff3dc', '#ffffff'], mark: '#a8400f', ear: '#ff94ac', eye: ['#4a2490', '#8048d8', '#c89cff'],
  strap: INDIGO, glass: GLASS, scarf: ['#064a52', '#0a7a78', '#16b09c', '#4ce0c0', '#b0fae0'], boot: INDIGO, cuff: ['#ffffff', '#ffdcae'], line: '#2a1038' };
const SUNSHINE = { fur: ['#b87008', '#eaa814', '#ffce2a', '#ffe052', '#ffef92'], light: ['#e8c078', '#fff0c8', '#fffbec', '#ffffff'], mark: '#a85c10', pebble: ['#a4560a', '#dc8a18'], ear: '#ff9c84', eye: ['#12389c', '#2c6cec', '#8cc4ff'],
  strap: ['#122c8c', '#1f48c8', '#3c70f0'], glass: ['#c04808', '#ff8420', '#ffc060', '#fff2d0'], scarf: ['#101f74', '#1a3cb4', '#2c5cec', '#5c90ff', '#b0d0ff'], stripe: ['#d05408', '#ff8a24', '#ffb85c'], boot: ['#a83c04', '#e46410', '#ff8c2c', '#ffbc6c'], cuff: ['#3c70f0', '#1a3cb4'], line: '#2c1430' };
// Sunshine's coat: soft pebbles, darker round the edge, scattered so none of them touch. Each is [x, y, size]
const HEAD_PEBBLES = [[20.5, 16, 2.1], [26.5, 13.5, 2], [32.5, 11.5, 1.7], [38, 14, 2], [43.5, 16, 2.1], [32, 17, 1.8], [17.8, 22.5, 1.7], [46.6, 22.5, 1.7], [21, 32.3, 1.7], [43.4, 32.3, 1.7]];
const BODY_PEBBLES = [[25.4, 45.5, 1.7], [38.8, 45.5, 1.7], [25.6, 50.4, 1.6], [39, 50.4, 1.6], [47.6, 49, 1.7], [51.4, 43.4, 1.8]];
const speckle = (c, list, [edge, middle], fur) => list.forEach(([x, y, r]) => c.paint(x - 4, y - 4, x + 4, y + 4, [edge, middle], (i, j) => { const d = Math.hypot((i + .5 - x) / 1.2, j + .5 - y); return d < r && fur.includes(c.at(i, j)) ? (d > r - .9 ? .2 : .9) : undefined; }, 0));
const oval = (c, x, y, rx, ry, ramp, dither = .6, top = .62) => c.paint(x - rx - 1, y - ry - 1, x + rx + 1, y + ry + 1, ramp, (i, j) => { const a = (i + .5 - x) / rx, b = (j + .5 - y) / ry; return a * a + b * b < 1 ? clamp(top - a * .3 - b * .42) : undefined; }, dither);
// Each part gets its own outline, so arms, boots and scarf stand clear of each other
const part = (c, line, draw) => { const p = canvas(c.w, c.h); draw(p); c.stamp(p.outline(line), 0, 0); };
function eye(c, x, y, rx, ry, { eye: iris, line }, s) {
  const in1 = x - s * .9, light = Math.max(2, Math.round(rx * .45));
  oval(c, x, y, rx + 1, ry + 1, [line], 0); oval(c, x, y, rx, ry, ['#c8d8f4', '#ffffff', '#ffffff'], 0, .8); oval(c, in1, y + .4, rx * .76, ry * .84, iris, .5, .45); oval(c, in1, y + .2, rx * .42, ry * .6, [line], 0);
  c.rect(Math.round(in1 - rx * .55), Math.round(y - ry * .62), light, light, '#ffffff'); c.dot(Math.round(in1 + rx * .3), Math.round(y + ry * .45), iris[2]);
}
function lens(c, x, y, rx, ry, { glass, line }) {
  oval(c, x, y, rx + 1, ry + 1, [line], 0); oval(c, x, y, rx, ry, GOLD.slice(0, 5), .5); oval(c, x, y, rx - 1.5, ry - 1.5, glass, .6, .5);
  for (let i = 0; i < ry; i++) c.dot(Math.round(x - rx * .35) + i - 1, Math.round(y + ry * .3) - i, '#ffffff');
}
const woolly = ({ scarf, stripe }, lit, along) => (stripe && ((along % 7) + 7) % 7 < 2.2 ? stripe[clamp(Math.floor(lit * 3), 0, 2)] : scarf[clamp(Math.floor(lit * 5), 0, 4)]);

// The head seen close up, for the card back: 50 by 54, the shape of a card
export const inCard = (x, y) => { // the same outline cuts out the card itself
  const a = Math.min(x, 49 - x), ear = y >= Math.max(0, 9 - a * 1.35) && a < 15 && y >= (a - 6) * .78; // ears, then the top of the head between them
  return a >= 0 && y < 54 && (y >= 6 || (ear && a < 15)) && !(y < 9 - a * 1.35) && !(y > 49 && Math.hypot(Math.max(0, 5 - a), y - 48.5) > 5.6);
};
export const back = () => {
  const c = canvas(50, 54), P = BOOPS, mid = x => Math.min(x, 49 - x);
  c.paint(0, 0, 50, 54, P.fur, (x, y) => (inCard(x, y) ? clamp(.86 - Math.hypot(x - 17, y - 14) / 50) : undefined), .8);
  for (let y = 0; y < 54; y++) for (let x = 0; x < 50; x++) if (inCard(x, y)) { const a = mid(x);
    if ((y > 34 && y < 37 && a < 6) || (y > 39 && y < 42 && a < 5)) c.dot(x, y, P.mark);           // whisker stripes
    if (y > 2 && y < 11 && a > 4 + (y > 8 ? 1 : 0) && a < 4 + y * .72 && a < 10) c.dot(x, y, P.ear); } // inside the ears
  c.blobs([[19, 38.5, 7], [31, 38.5, 7], [25, 41, 6.5]], P.light, { dither: .5 });
  c.paint(0, 12, 50, 18, P.strap.slice(0, 3), (x, y) => (inCard(x, y) ? .9 - (y - 12) / 7 : undefined), .3); c.rect(0, 11, 50, 1, P.line); c.rect(0, 18, 50, 1, P.line);
  for (const x of [15, 35]) lens(c, x, 14.5, 8.3, 6.6, P);
  for (const s of [-1, 1]) { eye(c, 25 + s * 11, 29, 6, 6.6, P, s); c.rect(25 + Math.round(s * 19) - 2, 36, 4, 2, '#ff8c8c'); }
  c.rect(23, 34, 4, 2, '#ff6c88'); c.rect(23, 34, 3, 1, '#ffb0bc'); c.rect(24, 36, 2, 1, P.line); [[23, 37], [22, 38], [21, 38], [20, 37], [26, 37], [27, 38], [28, 38], [29, 37]].forEach(([x, y]) => c.dot(x, y, P.line));
  const top = x => 44 + Math.round(Math.sin(x / 49 * Math.PI) * 2);
  c.paint(0, 43, 50, 54, P.scarf, (x, y) => (inCard(x, y) && y > top(x) ? clamp(.86 - (y - 45) / 11 - (Math.sin(x * .8 + y * .5) > .5 ? .18 : 0)) : undefined), .5); for (let x = 0; x < 50; x++) c.dot(x, top(x), P.line);
  for (let y = 0; y < 54; y++) for (let x = 0; x < 50; x++) if (!inCard(x, y)) c.dot(x, y, null); else if ([[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]].some(([i, j]) => !inCard(x + i, y + j))) c.dot(x, y, P.line);
  return c;
};
// A whole cat, standing, without goggles or the loose end of the scarf: 60 by 62
const MID = 32;
// How each cat holds itself: [elbow, paw] for the left and right arm, how far each boot is from where it stands, and its face.
// Boops is the hero: fists on hips, one fist at the sky, chin up. Sunshine is carefree: arms loose, swaying, eyes shut with joy.
export const POSES = {
  boops: { rest: { arms: [[[-13.5, 45], [-9, 48.5]], [[13.5, 45], [9, 48.5]]] },
    ready: { arms: [[[-12.5, 44.5], [-12, 48.5]], [[12.5, 45.5], [6.5, 46]]], boots: [[-1, 0], [1, 0]], face: 'brave' },
    punch: { arms: [[[-13.5, 45], [-9, 48.5]], [[14, 39], [18.5, 32]]], boots: [[0, 1], [1, -1]], face: 'brave' },
    other: { arms: [[[-14, 39], [-18.5, 32]], [[13.5, 45], [9, 48.5]]], boots: [[-1, -1], [0, 1]], face: 'brave' },
    glide: { arms: [[[-12.5, 43], [-16.5, 44.5]], [[13.5, 39.5], [18, 34]]], boots: [[-2, 0], [1, -1]], face: 'brave' },
    land: { arms: [[[-13, 42], [-17, 42]], [[12.5, 45], [12, 49.5]]], boots: [[-2, 0], [2, 0]], face: 'brave' },
    oops: { arms: [[[-12.5, 45], [-5.5, 44.5]], [[12.5, 45], [5.5, 44.5]]], face: 'oops' } },
  sunshine: { rest: { arms: [[[-12, 44.5], [-13.5, 48]], [[12, 44.5], [13.5, 48]]] },
    hug: { arms: [[[-12.5, 45.5], [-4.5, 45.5]], [[12.5, 45.5], [4.5, 45.5]]], face: 'joy' },
    high: { arms: [[[-14, 39], [-18.5, 32.5]], [[14, 39], [18.5, 32.5]]], boots: [[-2, -1], [2, -1]], face: 'joy' },
    left: { arms: [[[-13.5, 39.5], [-18, 34]], [[12.5, 43], [16, 46]]], boots: [[-2, -1], [1, 0]], face: 'joy' },
    right: { arms: [[[-12.5, 43], [-16, 46]], [[13.5, 39.5], [18, 34]]], boots: [[-1, 0], [2, -1]], face: 'joy' },
    float: { arms: [[[-13, 41.5], [-17.5, 39.5]], [[13, 41.5], [17.5, 39.5]]], boots: [[-1, -1], [1, -1]], face: 'joy' },
    oops: { arms: [[[-12.5, 42.5], [-16, 45]], [[12.5, 42.5], [16, 45]]], face: 'oops' } },
};
// What their arms, boots and faces do while the whole cat bounces: [pose, when it arrives, 0 to 1].
// Boops strikes one strong shape at a time; Sunshine never stops swaying.
export const ACTS = {
  boops: { tap: [['ready', .14], ['punch', .38], ['land', .74]], away: [['ready', 0], ['punch', .24], ['glide', .58]], here: [['glide', 0], ['land', .45], ['ready', .66]],
    hops: [[['ready', .14], ['punch', .46]], [['ready', .14], ['other', .46]]], ohno: [['oops', .1]] },
  sunshine: { tap: [['hug', .13], ['high', .34], ['left', .5], ['right', .66]], away: [['hug', 0], ['high', .22], ['left', .42], ['right', .64]], here: [['float', 0], ['left', .18], ['right', .34], ['hug', .48], ['high', .62], ['float', .78]],
    hops: [[['hug', .14], ['high', .5]], [['left', .2], ['right', .62]]], ohno: [['oops', .1]] },
};
export const hops = (name, n) => range(n).flatMap(i => ACTS[name].hops[i % 2].map(([pose, at]) => [pose, (i + at) / n]));
// Two pictures between one pose and the next, so a paw swings round in a curve instead of jumping. 'a>b:1' is a third of the way from a to b.
export const BETWEEN = 2;
const poseOf = (name, pose) => {
  const [pair, step] = pose.split(':'), [a, b] = pair.split('>').map(p => POSES[name][p]); if (!b) return a;
  const k = step / (BETWEEN + 1), mix = (p, q) => p + (q - p) * k, both = (p, q) => p.map((v, i) => mix(v, q[i])), still = [[0, 0], [0, 0]];
  return { arms: a.arms.map(([e, h], i) => { const [e2, h2] = b.arms[i], out = (i ? 1 : -1) * Math.sin(k * Math.PI) * Math.hypot(h2[0] - h[0], h2[1] - h[1]) * .16, [hx, hy] = both(h, h2); return [both(e, e2), [hx + out, hy]]; }),
    boots: (a.boots || still).map((v, i) => both(v, (b.boots || still)[i]).map(Math.round)) };
};
// The steps of an act as single pictures, in-betweens and all: [picture, when, 0 to 1]. Each in-between shows for about two blinks of the screen.
export const film = (steps, ms) => {
  const all = [...(steps[0][1] ? [['rest', 0]] : []), ...steps, ['rest', Math.max(.93, (1 + steps.at(-1)[1]) / 2)]];
  return all.flatMap(([pose, at], i) => { if (!i) return [[pose, at]]; const [from, before] = all[i - 1], d = Math.min(38 / ms, (at - before) / (BETWEEN + 1)), flip = from > pose;
    return [...range(BETWEEN).map(k => [flip ? `${pose}>${from}:${BETWEEN - k}` : `${from}>${pose}:${k + 1}`, at - d * (BETWEEN - k)]), [pose, at]]; });
};
export const reel = name => { const a = ACTS[name]; return [...new Set(['rest', ...[a.tap, a.away, a.here, a.ohno, hops(name, 3), hops(name, 2)].flatMap(steps => film(steps, 900).map(([pose]) => pose))])]; };
export const faceOf = (name, pose) => { const [pair, step] = pose.split(':'), ends = pair.split('>'); return POSES[name][ends[step > BETWEEN / 2 ? 1 : 0]].face || 'rest'; };
const catOf = sunny => (sunny ? SUNSHINE : BOOPS);
// Each cat is three pictures, 60 by 62, laid on top of each other: the figure in its pose, the head, and the scarf round its neck.
// The figure is one shape: body, legs and arms run into each other inside a single outline. Where an arm crosses the body there's only a soft fold.
export const figure = (sunny, pose = 'rest') => {
  const c = canvas(60, 62), P = catOf(sunny), X = MID, F = P.fur, soft = sunny ? '#a8660a' : '#8f3d12', { arms, boots = [[0, 0], [0, 0]] } = poseOf(sunny ? 'sunshine' : 'boops', pose), foot = s => boots[s < 0 ? 0 : 1];
  part(c, P.line, p => { const along = k => [X + 6 + k * 15 - Math.max(0, k - .55) * 9, 51 - k * k * 9]; // the tail grows out from behind the body in one sweep
    p.blobs(range(15).map(i => [...along(i / 14), 3 + i * .035]), F, { dither: .35 }); const [x, y] = along(1); p.blobs([[x, y, 3.5], [x - .3, y - 1, 3.2]], sunny ? ['#8a4a08', '#a85c10', '#c87814', '#dc8a18'] : ['#7c2c10', '#a04412', '#c05a18', '#d87024'], { dither: .3 }); }); // a dark tip, so it's never taken for a paw
  const all = canvas(60, 62);
  all.blobs([[X, 42, 7.6], [X, 45, 8.2], [X, 48, 8.4], ...[-1, 1].flatMap(s => [[X + s * 4.6, 50.5, 4], [X + s * 5 + foot(s)[0], 53 + foot(s)[1], 3.7]])], F, { dither: .5 });
  if (sunny) speckle(all, BODY_PEBBLES, P.pebble, F);
  all.blobs([[X, 46, 5.2], [X, 48, 5.4]], P.light, { dither: .4 });
  for (const s of [-1, 1]) {
    const arm = canvas(60, 62), [[ex, ey], [hx, hy]] = arms[s < 0 ? 0 : 1], sx = s * 6, sy = 41.5, cx = ex * 2 - (sx + hx) / 2, cy = ey * 2 - (sy + hy) / 2; // one curve, shoulder to paw, through the elbow
    const curve = k => [X + sx * (1 - k) ** 2 + 2 * cx * k * (1 - k) + hx * k * k, sy * (1 - k) ** 2 + 2 * cy * k * (1 - k) + hy * k * k];
    arm.blobs(range(13).map(i => [...curve(i / 13), 3.3]), F, { dither: .35 }); arm.blobs([[X + hx, hy, 3.6]], ['#b9c3ea', '#e6ecff', '#ffffff', '#ffffff'], { dither: .3 });
    for (let y = 1; y < 61; y++) for (let x = 1; x < 59; x++) if (all.at(x, y) && !arm.at(x, y) && Math.hypot(x - X - sx, y - sy) > 5.2 && (arm.at(x - 1, y) || arm.at(x + 1, y) || arm.at(x, y - 1) || arm.at(x, y + 1))) all.dot(x, y, soft);
    all.stamp(arm, 0, 0);
  }
  c.stamp(all.outline(P.line), 0, 0);
  for (const s of [-1, 1]) { const [bx, by] = foot(s), x = X + Math.round(s * 5.4) - 4 + bx; // boots, pulled on over the legs
    part(c, P.line, p => { p.blobs([[x + 4, 57 + by, 4.5], [x + 4 + s * 1.2, 57.6 + by, 4.5]], P.boot, { squash: .78 }); p.rect(x + 1, 53 + by, 7, 1, P.cuff[0]); p.rect(x + 1, 54 + by, 7, 1, P.cuff[1]); }); }
  return c;
};
// face: 'rest', 'brave' for Boops (brows down, a sure grin) or 'joy' for Sunshine (eyes shut, laughing), and 'oops' for both
export const head = (sunny, face = 'rest') => {
  const c = canvas(60, 62), P = catOf(sunny), X = MID, F = P.fur, sides = [-1, 1], dots = (list, colour) => list.forEach(([x, y]) => c.dot(X + x, y, colour));
  part(c, P.line, p => {
    for (const s of sides) if (sunny) { p.poly([[X + s * 17.5, 4], [X + s * 15, 18], [X + s * 4, 9.5]], F[s < 0 ? 3 : 2]); p.poly([[X + s * 15.4, 7.4], [X + s * 13.6, 14.6], [X + s * 8.4, 10.8]], P.ear); p.poly([[X + s * 17.5, 4], [X + s * 16.6, 8.4], [X + s * 13.6, 6]], P.pebble[1]); } // wider ears with dipped tips
      else { p.poly([[X + s * 16, 2], [X + s * 15.5, 17], [X + s * 4, 9]], F[s < 0 ? 3 : 2]); p.poly([[X + s * 14, 6], [X + s * 13.5, 14], [X + s * 8, 10.5]], P.ear); }
    p.blobs([[X, 22, 14.5], [X - 4, 24, 13], [X + 4, 24, 13]], F, { squash: .86 });
    if (!sunny) { for (const s of sides) { p.rect(s < 0 ? X - 17 : X + 13, 26, 3, 1, P.mark); p.rect(s < 0 ? X - 16 : X + 12, 29, 3, 1, P.mark); p.rect(X - 1 + s * 5, 11, 2, 3, P.mark); } p.rect(X - 1, 10, 2, 5, P.mark); } // forehead stripes, seen when the goggles are down
    p.blobs([[X - 3.5, 30, 4.6], [X + 3.5, 30, 4.6], [X, 31.5, 4]], P.light, { dither: .4 });
  });
  if (sunny) speckle(c, HEAD_PEBBLES, P.pebble, F);
  for (const s of sides) {
    if (face === 'joy') for (let i = -4; i <= 4; i++) { const y = 22 + Math.round(i * i * .2); c.rect(X + Math.round(s * 6.6) + i - (s < 0 ? 1 : 0), y, 1, 2, P.line); }
    else eye(c, X + s * 6.6, 23.5, 4.1, 5.1, P, s);
    if (face === 'brave') for (let i = 0; i < 7; i++) { const x = X + s * (4 + i) - (s < 0 ? 1 : 0); c.rect(x, 17 - Math.round(i * .3), 1, 2, P.line); } // short brows, set but not cross
    const wide = face === 'joy' ? 4 : 3; c.rect(X + Math.round(s * 11.6) - 1, face === 'joy' ? 28 : 29, wide, face === 'joy' ? 2 : 1, '#ff8c8c');
  }
  c.rect(X - 1, 28, 3, 1, '#ff6c88'); c.dot(X, 29, '#d8486c');
  if (face === 'joy') { c.rect(X - 4, 30, 9, 1, P.line); c.rect(X - 3, 31, 7, 1, '#ffffff'); c.rect(X - 3, 32, 7, 1, '#a01c40'); c.rect(X - 2, 33, 5, 1, '#ff7c94'); dots([[-5, 29], [5, 29], [-4, 31], [4, 31], [-4, 32], [4, 32], [-3, 33], [3, 33], [-2, 34], [-1, 34], [0, 34], [1, 34], [2, 34]], P.line); }
  else if (face === 'oops') { c.rect(X - 1, 31, 3, 2, '#a01c40'); dots([[-1, 30], [0, 30], [1, 30], [-2, 31], [2, 31], [-2, 32], [2, 32], [-1, 33], [0, 33], [1, 33]], P.line); }
  else if (face === 'brave') { c.rect(X - 3, 30, 7, 1, P.line); c.rect(X - 2, 31, 6, 1, '#ffffff'); c.rect(X - 1, 32, 4, 1, '#ff7c94'); dots([[-4, 29], [4, 29], [5, 28], [-3, 31], [4, 31], [5, 30], [-2, 32], [3, 32], [-1, 33], [0, 33], [1, 33], [2, 33]], P.line); } // a big grin, higher on one side
  else if (sunny) { dots([[-3, 30], [-2, 30], [-1, 30], [0, 30], [1, 30], [2, 30], [3, 30], [-2, 31], [2, 31], [-1, 32], [0, 32], [1, 32]], P.line); dots([[-1, 31], [0, 31], [1, 31]], '#ff6c88'); } // a small open smile
  else dots([[0, 30], [-1, 31], [-2, 31], [1, 31], [2, 31], [3, 30], [4, 29], [-3, 30]], P.line); // one corner up: quietly sure of itself
  return c;
};
export const collar = sunny => {
  const c = canvas(60, 62), P = catOf(sunny), X = MID;
  part(c, P.line, p => p.paint(0, 34, 60, 42, [P.line], (x, y) => { const e = Math.abs(x + .5 - X), d = y + .5 - 38.2 + e * e * .03; if (e < 10 - Math.max(0, Math.abs(d) - 1.3) && Math.abs(d) < 2.7) p.dot(x, y, woolly(P, .84 - (d + 2.6) / 7 - (x - X) / 60, x + y * .5)); }, 0));
  part(c, P.line, p => p.blobs([[25, 39, 3.1]], P.stripe || P.scarf, { dither: .4 }));
  return c;
};
// A whole cat in one picture, for anywhere it stands still
const whole = (sunny, pose = 'rest') => [head(sunny, faceOf(sunny ? 'sunshine' : 'boops', pose)), collar(sunny)].reduce((all, part) => all.stamp(part, 0, 0), figure(sunny, pose));
export const boops = pose => whole(false, pose), sunshine = pose => whole(true, pose);
// Goggles, resting on the brow or pulled down over the eyes: 60 by 20, and 12 pixels lower when they're down
export const goggles = (sunny, down) => {
  const c = canvas(60, 20), P = sunny ? SUNSHINE : BOOPS, wide = down ? 16.4 : 14.6;
  part(c, P.line, p => p.paint(0, 0, 60, 20, P.strap.slice(0, 3), (x, y) => { const e = Math.abs(x + .5 - MID), m = 10.6 + e * e * (down ? -.004 : .012); return e < wide && Math.abs(y + .5 - m) < 2 ? clamp(.8 - (y - m + 2) / 5) : undefined; }, .3));
  for (const s of [-1, 1]) lens(c, MID + s * (down ? 6.3 : 5.7), 9.6, down ? 6 : 5.4, down ? 5.8 : 4.6, P);
  return c;
};
// The loose end of the scarf, in twelve pictures: ripples run out to the tip, and the wind gets up and drops again. 26 by 30
export const WIND = 12;
export const scarf = (sunny, n) => {
  const c = canvas(26, 30), P = sunny ? SUNSHINE : BOOPS, t = n / WIND * Math.PI * 2, gust = .5 - .5 * Math.cos(t + .26);
  const mid = x => { const s = (24 - x) / 22; return 15 + Math.sin(s * 5.6 - t * 2) * (.5 + s * (1.9 + gust * .9)) + s * (3.4 - gust * 6.4); };
  c.paint(0, 0, 26, 30, [P.line], (x, y) => { const s = (24 - x) / 22, d = y + .5 - mid(x), end = 3 + (Math.abs(d) < 1 ? 1.6 : 0); if (x >= end && Math.abs(d) < 2.4 + s) c.dot(x, y, woolly(P, clamp(.82 - (d + 1.6) / 7 + (mid(x - 1) - mid(x + 1)) * .16 + BAYER[(y & 3) * 4 + (x & 3)] * .1 - (!P.stripe && x < end + 3 && x >= end + 2 ? .4 : 0)), x + 1)); }, 0);
  return c.outline(P.line);
};
export const spring = () => {
  const c = canvas(36, 29), bar = (y, ramp, w, h) => c.paint(18 - w, y, 18 + w, y + h, ramp, (x, j) => clamp(1 - (j - y) / h - Math.abs(x - 12) / 50), .5);
  for (const [i, y] of [7, 11, 15, 19].entries()) { c.paint(6, y, 30, y + 4, ['#565a8c', '#8f9ac4', '#cfd8f2', '#ffffff'], (x, j) => { const m = y + 1.5 + Math.sin((x - 6) / 24 * Math.PI) * 1.6; return Math.abs(j - m) < 1.1 && Math.abs(x - 17.5) < 10.5 ? clamp(.95 - Math.abs(x - 12) / 16) : undefined; }, .5); if (i < 3) { c.rect(7, y + 2, 2, 3, '#565a8c'); c.rect(27, y + 2, 2, 3, '#464a78'); } }
  bar(1, RED.slice(0, 5), 16, 6); c.rect(4, 2, 14, 1, '#ffd0c8'); bar(23, BLUE.slice(0, 4), 16, 5); c.rect(4, 24, 12, 1, '#aee6ff'); [[5, 25], [30, 25]].forEach(([x, y]) => c.dot(x, y, '#143a8c'));
  return c.outline(DARK);
};

/* ---------- Crest: a winged coin, 160 by 56, so each pixel is a whole one at the sizes css/styles.css gives it ---------- */

const WING = ['#7f93dc', '#a8b9f2', '#cfdcfd', '#f0f5ff', '#ffffff'], QUILL = '#4c5cae';
// One feather: from a root, at an angle, with a gentle curve. Bright along the top, shaded underneath, a clean line all round.
function feather(c, s, [x, y], turn, long, wide, bend) {
  const cos = Math.cos(turn), sin = Math.sin(turn), p = canvas(c.w, c.h);
  p.paint(0, 0, c.w, c.h, WING, (i, j) => {
    const dx = (i + .5 - 80) * s - x, dy = j + .5 - y, u = (dx * cos + dy * sin) / long, v = (dy * cos - dx * sin) + bend * u * u;
    if (u < 0 || u > 1) return; const half = wide * Math.min(1, .55 + u) * Math.sqrt(1 - Math.max(0, (u - .72) / .28) ** 2);
    return Math.abs(v) < half ? clamp(.66 - v / wide * .42 + u * .1 - (u < .22 ? .22 - u : 0)) : undefined;
  }, .12);
  c.stamp(p.outline(QUILL), 0, 0);
}
export const crest = () => {
  const c = canvas(160, 56), wings = canvas(160, 56);
  for (const s of [-1, 1]) {
    [[.66, 27, 3.4], [.47, 36, 3.5], [.3, 46, 3.6], [.15, 55, 3.7], [.02, 62, 3.8], [-.1, 66, 3.7]].forEach(([turn, long, wide], i) => feather(wings, s, [9, 31 - i * 1.9], turn, long, wide, 5)); // flight feathers, lowest first
    [[.5, 21, 3], [.3, 27, 3.1], [.12, 33, 3.2], [-.05, 38, 3.3]].forEach(([turn, long, wide], i) => feather(wings, s, [9, 27.5 - i * 2.4], turn, long, wide, 3.4));                                         // a shorter row over them
  }
  c.stamp(wings.outline(DARK), 0, 0);
  // the coin: a bright bevelled rim, a groove, a sunk face, and a star cut in facets
  const X = 80, Y = 29, far = (x, y) => Math.hypot(x + .5 - X, y + .5 - Y), coin = canvas(160, 56);
  coin.paint(X - 21, Y - 21, X + 21, Y + 21, GOLD, (x, y) => {
    const r = far(x, y), lit = ((X - x) * .6 + (Y - y) * .8) / 20; if (r > 19.5) return;
    return r > 17.8 ? clamp(.5 + lit * .5) : r > 15 ? clamp(.72 + lit * .42) : r > 13.8 ? clamp(.2 - lit * .18) : clamp(.5 - lit * .2);
  }, .18);
  const tip = (i, r) => [X + Math.sin(i * Math.PI / 5) * r, Y + .6 - Math.cos(i * Math.PI / 5) * r], star = (r, small) => range(10).map(i => tip(i, i % 2 ? small : r));
  coin.poly(star(13.6, 6.9), '#8a430c');
  range(10).forEach(i => { const j = (i + 1) % 10; coin.poly([[X, Y + .6], tip(i, i % 2 ? 5.4 : 12), tip(j, j % 2 ? 5.4 : 12)], i % 2 ? '#fff6c4' : i < 4 ? '#ffc83a' : '#ffdc6a'); });
  for (const [x, y, n] of [[-13, -10, 2], [-11, -12, 2], [-9, -14, 2]]) coin.rect(X + x, Y + y, n, n, '#ffffff'); // a glint on the rim
  c.stamp(coin.outline('#4c2208'), 0, 0);
  for (const [x, y] of [[106, 5], [30, 46]]) { c.rect(x - 2, y, 5, 1, '#ffffff'); c.rect(x, y - 2, 1, 5, '#ffffff'); }
  return c;
};

/* ---------- The world: 400 by 225, ground at 190. Far things are paler and bluer, so the front stands out ---------- */

const SKY = ['#1b3fa8', '#2455c4', '#2f70d8', '#438fe8', '#62adf2', '#86c8f8', '#aedffa', '#d6f0f6', '#fdf3d6', '#ffe2b0'];
export const world = () => {
  const W = 400, H = 225, G = 190, c = canvas(W, H);
  c.paint(0, 0, W, H, SKY, (x, y) => clamp(y / 176), .75);
  // sun, in rings of light
  c.paint(300, 0, 400, 80, ['#62adf2', '#86c8f8', '#bfe4ee', '#fdf3d6'], (x, y) => { const r = Math.hypot(x - 340, y - 38); return r < 44 && r >= 16 && BAYER[(y & 3) * 4 + (x & 3)] + .5 < 1.1 - r / 42 ? clamp(1.25 - r / 40) : undefined; }, .6);
  c.paint(320, 18, 360, 58, ['#ffc24a', '#ffdc6e', '#fff0a4', '#fffbe0'], (x, y) => { const r = Math.hypot(x + .5 - 340, y + .5 - 38); return r < 16 ? clamp(1 - Math.hypot(x - 335, y - 33) / 24) : undefined; });
  const cloud = (x, y, s, ramp = CLOUD) => c.blobs([[0, 0, 9], [11, -5, 11], [25, -2, 12], [38, 1, 8], [-9, 3, 5.5], [47, 4, 5], [17, 4, 9], [5, 4, 7], [32, 4, 7]].map(([a, b, r]) => [x + a * s, y + b * s, r * s]), ramp, { floor: Math.round(y + 7 * s), dither: .7 });
  cloud(28, 22, 1); cloud(122, 48, .8); cloud(352, 66, 1); cloud(152, 13, .62); cloud(222, 17, .66); cloud(270, 40, .5); cloud(66, 66, .6);

  // mountains: a lit side, a shaded side and snow running down between the ridges
  const range1 = [[18, 98, 62], [78, 82, 70], [140, 104, 52], [196, 76, 74], [252, 98, 58], [310, 80, 72], [372, 92, 66]];
  for (const [px, top, wide] of [...range1].sort((a, b) => b[1] - a[1])) c.paint(px - wide, top, px + wide, 170, ['#5f7fc8', '#7597da', '#8fb2ea', '#accaf5', '#e6f2ff', '#ffffff'], (x, y) => {
    const d = y - top, half = d * .86 + (rand(x >> 1, px) - .5) * 2; if (Math.abs(x - px) > half) return;
    const ridge = px + Math.sin(d * .32 + px) * 2.4 + d * .1, lit = x < ridge, rock = rand(Math.floor((x - (lit ? d * .5 : -d * .5)) / 4), px + lit) * .14, snow = d < 17 + Math.sin(x * .9) * 4 + Math.sin(x * .37 + px) * 5;
    return snow ? (lit ? .97 : .72) : clamp((lit ? .5 : .2) + rock + d / 420);
  }, .5);
  // the castle at the end of the path
  const column = (x, y, w, h, ramp) => c.paint(x, y, x + w, y + h, ramp, i => clamp(.98 - Math.abs((i + .5 - x) / w - .3) * 1.15), .6);
  const roof = (x, y, w, h) => c.paint(x - w, y - h, x + w, y + 1, ROOF, (i, j) => { const k = (j + 1 - y + h) / (h + 1); return Math.abs(i + .5 - x) <= w * k ** 1.25 ? clamp(.85 - (i + .5 - x + w * k * .4) / (w * 2)) : undefined; }, .6);
  const KEEP = ['#7c78b8', '#9c98d2', '#bcb8ea', '#dad6fa', '#f6f2ff'], flag = (x, y, t = TEAL) => { c.rect(x, y - 9, 1, 9, '#5a4a8c'); c.rows(['abb..', 'aabbb', 'aabb.', 'aa...'], { a: t[2], b: t[3] }, x + 1, y - 9); };
  column(178, 128, 44, 40, KEEP); range(8).forEach(i => c.rect(178 + i * 6, 125, 3, 3, i < 4 ? '#dad6fa' : '#bcb8ea')); column(170, 118, 13, 50, KEEP); column(217, 118, 13, 50, KEEP); column(191, 100, 18, 68, KEEP);
  roof(176.5, 118, 9, 17); roof(223.5, 118, 9, 17); roof(200, 100, 12, 24); flag(176, 102); flag(223, 102); flag(200, 77, GOLD);
  for (const [x, y] of [[175, 128], [222, 128], [198, 110], [202, 110], [175, 142], [222, 142]]) { c.rect(x, y, 2, 5, '#4c3c84'); c.rect(x, y + 1, 1, 3, '#ffdf7a'); } c.paint(193, 146, 207, 168, ['#3c2a6c', '#54408c'], (x, y) => (Math.abs(x + .5 - 200) < 6 && y > 152 - Math.sqrt(Math.max(0, 36 - (x + .5 - 200) ** 2)) ? .3 : undefined)); [[184, 134], [210, 137], [186, 150], [213, 152], [195, 124], [203, 132]].forEach(([x, y]) => c.rect(x, y, 3, 1, '#9c98d2'));

  // hills, each with its own trees
  const hill = (base, rise, k, ramp) => { const top = x => base - (Math.sin(x / 46 + k) + Math.sin(x / 19 + k * 3) * .4) * rise; c.paint(0, base - rise * 2, W, H, ramp, (x, y) => { const d = y - top(x); return d < 0 ? undefined : clamp(.98 - d / 34 - (Math.sin(x / 46 + k + .9) < 0 ? .16 : 0)); }, 1); return top; };
  const tree = (x, y, s, ramp, trunk) => { c.rect(Math.round(x - s * .8), Math.round(y - s * 3), Math.max(1, Math.round(s * 1.6)), Math.round(s * 3), trunk); c.blobs([[x, y - s * 6.6, s * 3.6], [x - s * 2.6, y - s * 4.4, s * 2.9], [x + s * 2.6, y - s * 4.4, s * 2.9], [x, y - s * 3.8, s * 2.8]], ramp, { dither: .6 }); };
  const far = hill(164, 7, 1.2, ['#3f8fae', '#56a8b8', '#74c2c0', '#9cdcc8']); for (const x of range(44)) { const i = x * 9.3 + rand(x) * 5; if (Math.abs(i - 200) > 22) tree(i, far(i) + 2, .9 + rand(x, 2) * .5, ['#2c7a98', '#3f95a4', '#62b4b0', '#8cd2bc'], '#3a5f86'); }
  const near = hill(178, 6, 3.6, ['#1f7a66', '#2f9a68', '#52b866', '#86d46c']);
  c.paint(150, 160, 250, G, ['#c98e58', '#e2b070', '#f4d494', '#fdeab8'], (x, y) => { const t = (y - 165) / 25, m = 200 + Math.sin(t * 4.4) * 12 * t, w = 3 + t * t * 20; return t > 0 && Math.abs(x + .5 - m) < w ? clamp(.95 - Math.abs(x - m + w * .3) / w * .55) : undefined; }, 1); // the path up to the gate
  for (const [x, s] of [[134, 2.5], [150, 3.1], [163, 2.2], [247, 2.3], [259, 3.2], [275, 2.6], [292, 3.3], [308, 2.4], [6, 3], [24, 2.4], [116, 2.9], [392, 3]]) tree(x, Math.max(near(x) + 4, 182), s, GREEN, '#6a3a30');

  // floating islands: turf on top, rock hanging in points below
  const turf = (x, y, w) => { for (let i = 0; i < w; i++) { const hang = 4 + Math.round(Math.abs(Math.sin((x + i) * .62)) * 3 + rand(x + i, 5) * 1.6); for (let j = -1; j < hang; j++) { if (j < 0 && rand(x + i, 9) < .5) continue; c.dot(x + i, y + j, j < 1 ? '#d6f78e' : j < 2 ? '#92e066' : j < hang - 2 ? '#4fc15a' : j < hang - 1 ? '#25985a' : '#137055'); } } };
  const stone = (x, y, w, h, dark) => c.paint(x, y, x + w, y + h, dark ? EARTH.slice(0, 4) : EARTH.slice(1), (i, j) => { const a = (i + .5 - x) / w * 2 - 1, b = (j + .5 - y) / h * 2 - 1; return a ** 4 + b ** 4 < 1 ? clamp(.72 - a * .2 - b * .34) : undefined; }, .5);
  const earth = (x, y, w, deep) => c.paint(x, y, x + w, y + deep, EARTH.slice(0, 5), (i, j) => { const k = (i + .5 - x) / w, edge = deep * Math.sin(k * Math.PI) ** .55 * (.7 + Math.sin(i * .33 + x) * .14 + Math.abs(Math.sin(i * .17 + x)) * .2); if (j - y > edge) return; const row = Math.floor((j - y) / 6), cell = Math.floor((i + row * 5) / 10), gap = (i + row * 5) % 10 < 1 || (j - y) % 6 < 1; return gap ? .05 : clamp(.78 - k * .36 - (j - y) / deep * .32 + (rand(cell, row + x) - .5) * .22 + ((j - y) % 6 < 2 ? .14 : 0)); }, .5);
  const isle = (x, y, w, deep) => { earth(x, y + 3, w, deep); turf(x - 1, y, w + 2); };
  const fall = (x, y, w, to) => { c.paint(x, y, x + w, to, ['#2a7ad0', '#3f9ce8', '#6cc4f8', '#a8e4ff', '#f0fcff'], (i, j) => clamp(.5 + Math.sin(i * 2.1 + x) * .22 + (rand(i, Math.floor((j + rand(i) * 30) / 9)) - .5) * .7), .5); c.blobs(range(5).map(i => [x - 1 + i * (w + 2) / 4, to, 3 + i % 2]), ['#a8e4ff', '#d8f4ff', '#ffffff'], { floor: to + 2 }); };
  const vine = (x, y, n) => { for (let j = 0; j < n; j++) { const i = x + Math.round(Math.sin(j / 4)); c.dot(i, y + j, '#137055'); if (j % 4 === 1) { c.rect(i + (j % 8 === 1 ? 1 : -2), y + j, 2, 1, '#4fc15a'); c.dot(i + (j % 8 === 1 ? 2 : -2), y + j - 1, '#92e066'); } } };
  const bloom = (x, y, p, q) => { c.rect(x, y - 5, 1, 5, '#25985a'); c.dot(x + 1, y - 2, '#4fc15a'); c.dot(x - 1, y - 3, '#4fc15a'); c.rows(['.a.a.', 'aabaa', '.byb.', 'aabaa', '.a.a.'], { a: p, b: q, y: '#ffe25a' }, x - 2, y - 10); };
  const PINK = ['#ffb0d0', '#f2608f'], SUN = ['#fff0a0', '#ffb43a'], SNOW = ['#ffffff', '#cfd8ff'];
  const crate = (x, y) => { c.rect(x, y, 16, 16, '#3c1620'); c.paint(x + 1, y + 1, x + 15, y + 15, WOOD.slice(1), (i, j) => { const a = i - x, b = j - y, rim = a < 4 || a > 11 || b < 4 || b > 11; return rim ? (a < 2 || b < 2 ? .95 : a > 13 || b > 13 ? .3 : .7) : Math.abs(a - b) < 2 ? .8 : a % 3 === 0 ? .1 : .38; }, .1); for (const [i, j] of [[2, 2], [13, 2], [2, 13], [13, 13]]) c.dot(x + i, y + j, '#ffe683'); };
  const block = (x, y) => { c.rect(x, y, 16, 16, '#4c2208'); c.paint(x + 1, y + 1, x + 15, y + 15, GOLD, (i, j) => (i - x < 2 || j - y < 2 ? .95 : i - x > 13 || j - y > 13 ? .2 : clamp(.72 - (i - x + j - y) / 70)), .5); c.poly(range(10).map(i => [x + 8.9 + Math.sin(i * Math.PI / 5) * (i % 2 ? 2.2 : 5), y + 9.2 - Math.cos(i * Math.PI / 5) * (i % 2 ? 2.2 : 5)]), '#8a430c'); c.poly(range(10).map(i => [x + 8 + Math.sin(i * Math.PI / 5) * (i % 2 ? 2.2 : 5), y + 8.3 - Math.cos(i * Math.PI / 5) * (i % 2 ? 2.2 : 5)]), '#fffbe2'); for (const [i, j] of [[2, 2], [13, 2], [2, 13], [13, 13]]) c.dot(x + i, y + j, '#7a3a0c'); };

  fall(146, 76, 9, G - 1); isle(124, 70, 40, 24); vine(131, 84, 30); vine(158, 82, 24); bloom(131, 69, ...SUN); c.stamp(gem(), 148, 46);
  isle(240, 105, 32, 22); vine(247, 116, 26); vine(264, 114, 18); bloom(262, 104, ...PINK); crate(249, 88); block(234, 50); crate(250, 50); c.stamp(coin(), 232, 27);
  fall(42, 124, 11, G - 1); fall(54, 124, 5, G - 1); isle(8, 115, 112, 36);
  // the tower on the big island
  column(51, 54, 38, 61, STONE); for (let y = 56; y < 114; y += 5) for (let x = 52 + (y % 2) * 4; x < 87; x += 9) if (rand(x, y) > .45) { c.rect(x, y, 5, 1, '#9584c4'); c.rect(x, y - 1, 5, 1, '#fbf7ff'); }
  column(46, 45, 48, 10, STONE); range(5).forEach(i => column(46 + i * 10, 38, 7, 8, STONE)); c.rect(46, 55, 48, 1, '#4a3c78'); c.rect(51, 56, 38, 1, '#6c5ca0');
  c.paint(60, 90, 80, 115, ['#3c1620', '#652a22', '#964622', '#c56c2c'], (x, y) => (Math.abs(x + .5 - 70) < 8 && y > 99 - Math.sqrt(Math.max(0, 64 - (x + .5 - 70) ** 2)) ? ((x - 62) % 4 === 0 ? .05 : .75 - (x - 62) / 40) : undefined), .4); c.rect(62, 101, 16, 1, '#4a3c78'); c.rect(62, 109, 16, 1, '#4a3c78'); c.rect(74, 105, 2, 2, '#ffc83a');
  c.paint(63, 64, 77, 84, ['#ff9d3c', '#ffc83a', '#fff0a0'], (x, y) => (Math.abs(x + .5 - 70) < 5 && y > 70 - Math.sqrt(Math.max(0, 25 - (x + .5 - 70) ** 2)) && y < 81 ? clamp(.9 - (y - 66) / 18) : undefined), .6); c.rect(69, 65, 2, 16, '#6c5ca0'); c.rect(65, 73, 10, 1, '#6c5ca0'); c.rect(63, 81, 14, 2, '#fbf7ff'); c.rect(63, 83, 14, 1, '#6c5ca0');
  c.rect(70, 10, 2, 30, '#fbf7ff'); c.rect(71, 10, 1, 30, '#9584c4'); c.blobs([[71, 9, 2.4]], GOLD); c.paint(72, 12, 98, 26, TEAL, (x, y) => { const w = Math.sin((x - 72) / 4) * 1.6; return y >= 13 + w && y < 24 + w && x < 96 - Math.abs(y - 18.5 - w) * -.8 - 4 ? clamp(.72 - Math.cos((x - 72) / 4) * .3) : undefined; }, .6); c.rows(['..a..', '.aaa.', 'aaaaa', '.a.a.'], { a: '#ffe683' }, 78, 17);
  bloom(18, 114, ...PINK); bloom(103, 114, ...SNOW); bloom(110, 115, ...SUN); tree(32, 115, 2.5, GREEN, '#6a3a30'); c.stamp(gem(), 28, 74); vine(14, 128, 20); vine(108, 130, 26);
  isle(264, 82, 52, 22); bloom(272, 81, ...PINK); bloom(305, 81, ...SNOW); vine(308, 94, 18); isle(332, 117, 62, 26); range(3).forEach(i => c.stamp(coin(), 332 + i * 21, 93)); vine(340, 132, 22); vine(386, 130, 16);

  // the ground: turf, then layers of stones
  c.paint(0, G, W, H, EARTH.slice(0, 4), (x, y) => clamp(.62 - (y - G) / 62 + (rand(x >> 1, y >> 1) - .5) * .2), .8);
  for (let r = 0; r < 3; r++) for (let i = -1; i < 24; i++) { const x = i * 18 + r * 9 + Math.floor(rand(i, r) * 5), w = 9 + Math.floor(rand(i, r + 7) * 7); if (rand(i, r + 3) > .22) stone(x, G + 10 + r * 9, w, 6 + Math.floor(rand(i, r + 5) * 2), true); }
  const step = (x, y) => { c.paint(x, y, W, G + 4, EARTH.slice(0, 5), (i, j) => clamp(.66 - (i - x) / 130 - (j - y) / 90 + (rand(i >> 1, j >> 1) - .5) * .16), .7); for (let i = x + 4; i < W; i += 14) stone(i, y + 9, 9, 6); turf(x, y, W - x); };
  step(355, 175); step(375, 160); turf(0, G, 355);
  // things along the way
  const bush = (x, s = 1) => c.blobs([[x, G - 3 * s, 6 * s], [x + 8 * s, G - 6 * s, 7.5 * s], [x + 17 * s, G - 3 * s, 6.5 * s]], GREEN, { floor: G + 1, dither: .6 }), shroom = (x, y) => { c.rect(x + 3, y - 5, 4, 5, '#fff0d8'); c.rect(x + 6, y - 5, 1, 5, '#d8b49c'); c.paint(x, y - 11, x + 10, y - 4, RED.slice(1, 5), (i, j) => (Math.hypot((i + .5 - x - 5) / 5.2, (j + .5 - y + 5) / 6) < 1 ? clamp(.9 - (i - x + j - y + 10) / 18) : undefined), .5); [[2, -8], [6, -9], [5, -6]].forEach(([i, j]) => c.rect(x + i, y + j, 2, 1, '#ffffff')); };
  bush(138); bush(236, 1.1); bush(2); bush(324, .9); shroom(129, G); shroom(268, G); shroom(112, G);
  // a treasure chest, glowing at the lid
  c.rect(74, 168, 34, 22, '#2a0e1c'); c.paint(75, 169, 107, 178, WOOD, (x, y) => (Math.abs(x + .5 - 91) > 13 && y < 171 ? undefined : clamp(.95 - (y - 169) / 11)), .5); c.paint(75, 180, 107, 189, WOOD.slice(0, 4), (x, y) => ((x - 75) % 8 === 0 ? 0 : clamp(.85 - (y - 180) / 14)), .4); c.rect(75, 178, 32, 2, '#fff0a0');
  for (const x of [78, 100]) { c.rect(x, 169, 4, 20, '#e8951c'); c.rect(x, 169, 1, 20, '#ffe683'); c.rect(x + 3, 169, 1, 20, '#8a430c'); } c.rect(88, 175, 7, 8, '#4c2208'); c.rect(89, 176, 5, 6, '#ffc83a'); c.rect(89, 176, 5, 1, '#fffbe2'); c.rect(91, 178, 1, 3, '#4c2208'); c.stamp(heart(), 81, 143);
  c.stamp(grumble(1.9), 314, G - 43); [[254, 156], [275, 148], [296, 156]].forEach(([x, y]) => c.stamp(coin(), x, y - 12));
  for (const [x, p] of [[28, SNOW], [50, SUN], [121, PINK], [171, PINK], [226, SUN], [283, SNOW], [345, PINK]]) bloom(x, G, ...p);
  return c;
};
