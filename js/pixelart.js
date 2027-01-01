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
const PURPLE = ['#3a1878', '#5a2aaa', '#8044dc', '#a86cf6', '#d0a4ff', '#f4e4ff'], FUR = ['#8a3410', '#c4541a', '#f07c24', '#ff9d3c', '#ffc46a', '#ffe7ae'];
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

/* ---------- The cat, its card and its spring ---------- */

const STRIPE = '#a8430f';
// The head seen close up, for the card back: 50 by 54, the shape of a card
export const inCard = (x, y) => { // the same outline cuts out the card itself
  const a = Math.min(x, 49 - x), ear = y >= Math.max(0, 9 - a * 1.35) && a < 15 && y >= (a - 6) * .78; // ears, then the top of the head between them
  return a >= 0 && y < 54 && (y >= 6 || (ear && a < 15)) && !(y < 9 - a * 1.35) && !(y > 49 && Math.hypot(Math.max(0, 5 - a), y - 48.5) > 5.6);
};
export const back = () => {
  const c = canvas(50, 54), mid = x => Math.min(x, 49 - x);
  c.paint(0, 0, 50, 54, FUR.slice(1, 5), (x, y) => (inCard(x, y) ? clamp(.95 - Math.hypot(x - 16, y - 9) / 46) : undefined), .9);
  for (let y = 0; y < 54; y++) for (let x = 0; x < 50; x++) if (inCard(x, y)) { const a = mid(x);
    if (y > 2 && y < 11 && a > 4 + (y > 8 ? 1 : 0) && a < 4 + y * .72 && a < 10) c.dot(x, y, y < 6 ? '#ff9fb4' : '#e8688c');        // inside the ears
    if ((y > 8 && y < 15 && a > 22) || (y > 8 && y < 13 && a > 17 && a < 20)) c.dot(x, y, STRIPE);                                 // stripes between them
    if ((y > 34 && y < 37 && a < 8) || (y > 39 && y < 42 && a < 6)) c.dot(x, y, STRIPE); }
  c.blobs([[18, 38, 8.5], [32, 38, 8.5], [25, 42, 8]], ['#c89a7c', '#f0cfa4', '#ffe9c8', '#fffaf0'], { dither: .7 });                // muzzle
  // flying goggles: a strap, two rims, and glass with the sky in it
  c.paint(0, 18, 50, 31, PURPLE.slice(0, 4), (x, y) => (inCard(x, y) && y > 19 && y < 30 ? .95 - (y - 19) / 13 : undefined), .5);
  for (const cx of [14.5, 35.5]) {
    const r = (x, y) => Math.max(Math.abs(x + .5 - cx) / 10, Math.abs(y + .5 - 25) / 9) ** 4 * .5 + (((x + .5 - cx) / 10) ** 2 + ((y + .5 - 25) / 9) ** 2) * .5;
    c.paint(0, 12, 50, 40, GOLD.slice(0, 5), (x, y) => (r(x, y) < 1 ? clamp(.55 - (x - cx + y - 25) / 30) : undefined), .6);
    c.paint(0, 12, 50, 40, ['#ffffff', '#e4f7ff', '#bfe6ff', '#8fc8f4'], (x, y) => (r(x, y) < .58 ? clamp(.78 - (y - 18) / 17) : undefined), .6);
    c.paint(0, 0, 50, 54, [DARK], (x, y) => (Math.hypot(x + .5 - cx - (cx < 25 ? 1.5 : -1.5), (y + .5 - 25.5) * .78) < 3.3 ? 0 : undefined)); const e = Math.round(cx) + (cx < 25 ? 0 : -3); c.rect(e, 23, 2, 2, '#ffffff'); c.dot(e + 3, 27, '#7a6ad8');
    for (let i = 0; i < 6; i++) { c.dot(Math.round(cx) - 7 + i, 24 - i, '#ffffff'); }
  }
  c.rect(23, 33, 4, 2, '#e8507a'); c.rect(23, 33, 3, 1, '#ff9fb4'); c.rect(24, 35, 2, 2, DARK); [[23, 37], [22, 38], [21, 38], [20, 37], [26, 37], [27, 38], [28, 38], [29, 37]].forEach(([x, y]) => c.dot(x, y, DARK)); [[16, 36], [13, 38], [16, 40], [33, 36], [36, 38], [33, 40]].forEach(([x, y]) => c.dot(x, y, '#c07a58'));
  // the scarf, knotted to one side
  c.paint(0, 43, 50, 54, TEAL, (x, y) => (inCard(x, y) && y > 43 + Math.round(Math.sin(x / 49 * Math.PI) * 2) ? clamp(.92 - (y - 44) / 12 - (Math.sin(x * .8 + y * .5) > .5 ? .22 : 0)) : undefined), .6);
  c.blobs([[36, 48.5, 4]], TEAL.slice(1), { dither: .5 });
  for (let y = 0; y < 54; y++) for (let x = 0; x < 50; x++) if (inCard(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([i, j]) => !inCard(x + i, y + j))) c.dot(x, y, '#2a1038');
  return c;
};
// The whole cat, standing: 48 by 50
export const cat = () => {
  const c = canvas(48, 50), X = 27;
  c.blobs([[43, 29, 2.6], [43.5, 33, 2.6], [42, 37, 2.6], [38, 39.5, 2.6], [35, 40, 2.4]], FUR.slice(1, 5)); c.blobs([[42.6, 26.6, 2.5]], ['#e8c8a0', '#fff6e4']);       // tail
  c.blobs([[X, 36, 9], [X, 39, 8.6]], FUR.slice(1, 5)); c.blobs([[X - 1, 38, 5.6]], ['#dcae84', '#ffe0b4', '#fff6e4']);                                                 // body and tummy
  for (const s of [-1, 1]) { c.blobs([[X + s * 5, 46.5, 4.4]], ['#5a2aaa', '#8044dc', '#a86cf6', '#d0a4ff'], { squash: .72 }); c.blobs([[X + s * 9.5, 35, 3.2], [X + s * 11, 37.6, 2.9]], FUR.slice(1, 5)); c.blobs([[X + s * 11.4, 39, 2.8]], ['#d8d0f0', '#ffffff']); }
  for (const s of [-1, 1]) { c.poly([[X + s * 14, 2], [X + s * 14, 14], [X + s * 3, 8]], s < 0 ? '#ff9d3c' : '#f07c24'); c.poly([[X + s * 12.4, 5], [X + s * 12, 11], [X + s * 7, 8.6]], '#ff8fa8'); }
  c.blobs([[X, 17, 13.6], [X - 4, 18, 11.5], [X + 4, 18, 11.5]], FUR.slice(1, 5), { squash: .86 }); [[X - 1, 6, 2, 4], [X - 5, 7, 1, 3], [X + 4, 7, 1, 3]].forEach(r => c.rect(...r, STRIPE));
  c.blobs([[X - 3.4, 23, 4.4], [X + 3.4, 23, 4.4]], ['#e0b488', '#ffe9c8', '#fffaf0'], { dither: .5 });
  for (let y = 13; y < 20; y++) for (let x = 0; x < 48; x++) if (c.at(x, y) && Math.abs(x + .5 - X) > 11) c.dot(x, y, y < 15 ? '#8044dc' : '#5a2aaa');
  for (const s of [-1, 1]) { const cx = X + s * 6; c.paint(0, 8, 48, 26, GOLD.slice(0, 5), (x, y) => (Math.hypot((x + .5 - cx) / 6.2, (y + .5 - 16.5) / 5.6) < 1 ? clamp(.62 - (x - cx + y - 16) / 16) : undefined), .5); c.paint(0, 8, 48, 26, ['#a8dcfb', '#dcf4ff', '#ffffff'], (x, y) => (Math.hypot((x + .5 - cx) / 4.7, (y + .5 - 16.5) / 4.2) < 1 ? clamp(.95 - (y - 13) / 9) : undefined), .5); const e = Math.round(cx - .9 - s * .4); c.rect(e, 15, 3, 4, DARK); c.rect(e, 15, 1, 2, '#ffffff'); }
  c.rect(X - 1, 21, 3, 1, '#ff7f9c'); c.rect(X, 22, 1, 2, DARK); [[-1, 24], [-2, 24], [1, 24], [2, 24], [-3, 23], [3, 23]].forEach(([x, y]) => c.dot(X + x, y, DARK));
  c.paint(14, 26, 41, 33, TEAL, (x, y) => { const e = Math.abs(x + .5 - X); return e < 10.5 && y >= 27 - (e > 8 ? 1 : 0) && y < 31.5 - e * .12 ? clamp(.9 - (y - 27) / 7 - (x - X) / 50) : undefined; }, .5);
  return c.outline('#2a1038');
};
// The loose end of the scarf, in twelve pictures: ripples run out to the tip, and the wind gets up and drops again. 26 by 30
export const WIND = 12;
export const scarf = n => {
  const c = canvas(26, 30), t = n / WIND * Math.PI * 2, gust = .5 - .5 * Math.cos(t + .26);
  const mid = x => { const s = (23 - x) / 21; return 12.5 + Math.sin(s * 5.6 - t * 2) * (.5 + s * (1.9 + gust * .9)) + s * (3.4 - gust * 6.4); };
  c.paint(0, 0, 24, 30, TEAL, (x, y) => { const s = (23 - x) / 21, m = mid(x), d = y + .5 - m, end = 3 + (Math.abs(d) < 1 ? 1.6 : 0); return x >= end && Math.abs(d) < 2.3 + s * 1 ? clamp(.78 - (d + 1.6) / 7 + (mid(x - 1) - mid(x + 1)) * .16 - (x < end + 3 && x >= end + 2 ? .4 : 0)) : undefined; }, .5);
  c.outline('#2a1038'); c.rect(24, 0, 1, 30, null); // open where it joins the neck
  return c;
};
export const spring = () => {
  const c = canvas(36, 29), bar = (y, ramp, w, h) => c.paint(18 - w, y, 18 + w, y + h, ramp, (x, j) => clamp(1 - (j - y) / h - Math.abs(x - 12) / 50), .5);
  for (const [i, y] of [7, 11, 15, 19].entries()) { c.paint(6, y, 30, y + 4, ['#565a8c', '#8f9ac4', '#cfd8f2', '#ffffff'], (x, j) => { const m = y + 1.5 + Math.sin((x - 6) / 24 * Math.PI) * 1.6; return Math.abs(j - m) < 1.1 && Math.abs(x - 17.5) < 10.5 ? clamp(.95 - Math.abs(x - 12) / 16) : undefined; }, .5); if (i < 3) { c.rect(7, y + 2, 2, 3, '#565a8c'); c.rect(27, y + 2, 2, 3, '#464a78'); } }
  bar(1, RED.slice(0, 5), 16, 6); c.rect(4, 2, 14, 1, '#ffd0c8'); bar(23, BLUE.slice(0, 4), 16, 5); c.rect(4, 24, 12, 1, '#aee6ff'); [[5, 25], [30, 25]].forEach(([x, y]) => c.dot(x, y, '#143a8c'));
  return c.outline(DARK);
};

/* ---------- Crest: a winged coin, 100 by 34 ---------- */

export const crest = () => {
  const c = canvas(100, 36);
  [[15, 7, 43], [12, 13, 36], [9, 18, 28], [6, 22, 19]].reverse().forEach(([, y, reach], n) => { // feathers, longest on top
    for (const s of [-1, 1]) c.paint(0, 0, 100, 36, ['#7486cc', '#a9b9ee', '#d6e0fd', '#ffffff'], (x, j) => { const e = (x + .5 - 50) * s - 7, k = e / reach, m = y + 1.5 - Math.sin(clamp(k) * 2.3) * 5; return e > 0 && k < 1 && Math.abs(j + .5 - m) < 2.9 * Math.sqrt(1 - k ** 4) ? clamp(.95 - (j - m + 2) / 6.5 - (n % 2) * .05) : undefined; }, .5);
  });
  c.outline(DARK);
  const big = canvas(28, 28), d = (x, y) => Math.hypot(x + .5 - 14, y + .5 - 14);
  big.paint(0, 0, 28, 28, GOLD, (x, y) => { const r = d(x, y); if (r > 12.6) return; const lit = (28 - x - y) / 34 + .5; return r > 9.8 ? clamp(lit * .95 + .06) : clamp(.68 - lit * .3); }, .7);
  const star = range(10).map(i => [14 + Math.sin(i * Math.PI / 5) * (i % 2 ? 3.6 : 8.4), 14.4 - Math.cos(i * Math.PI / 5) * (i % 2 ? 3.6 : 8.4)]);
  big.poly(star.map(([x, y]) => [x + 1, y + 1]), '#8a430c'); big.poly(star, '#ffe683'); big.poly([star[0], star[1], [14, 14], star[9]], '#fffbe2'); big.poly([star[9], star[8], [14, 14]], '#fffbe2'); [[5, 8], [6, 7], [7, 6], [5, 9], [8, 5]].forEach(([x, y]) => big.dot(x, y, '#ffffff'));
  return c.stamp(big.outline('#4c2208'), 36, 5);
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
  cloud(28, 22, 1); cloud(122, 48, .8); cloud(352, 66, 1); cloud(152, 13, .62); cloud(222, 17, .66); cloud(270, 40, .5); cloud(66, 66, .6); cloud(188, 42, .36);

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
