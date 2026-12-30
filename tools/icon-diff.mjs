// How different two app icons are, measured the way Chrome on Android does it.
// Chrome silently refuses to update an installed app's icon when this is 11 or more.
//   node tools/icon-diff.mjs old.png new.png     (same size)
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

export const LIMIT = 11;

function pixels(png) {
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20), n = { 2: 3, 3: 1, 6: 4 }[png[25]], data = [], chunk = {};
  if (png[24] !== 8 || !n || png[28]) throw new Error('needs a plain 8-bit colour PNG');
  for (let at = 8; at < png.length; at += png.readUInt32BE(at) + 12) {
    const type = png.toString('latin1', at + 4, at + 8), body = png.subarray(at + 8, at + 8 + png.readUInt32BE(at));
    if (type === 'IDAT') data.push(body); else chunk[type] = body;
  }
  const raw = inflateSync(Buffer.concat(data)), row = w * n, flat = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) for (let x = 0, f = raw[y * (row + 1)]; x < row; x++) {
    const at = y * row + x, a = x < n ? 0 : flat[at - n], b = y ? flat[at - row] : 0, c = x < n || !y ? 0 : flat[at - row - n];
    const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
    flat[at] = raw[y * (row + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f];
  }
  // One byte per pixel means a palette: PLTE holds the colours, tRNS how see-through each one is
  if (n === 1) return { w, h, at: (i, k) => (k < 3 ? chunk.PLTE[flat[i] * 3 + k] : chunk.tRNS?.[flat[i]] ?? 255) };
  return { w, h, at: (i, k) => (k < n ? flat[i * n + k] : 255) };
}

export function iconDiff(before, after) {
  const a = pixels(before), b = pixels(after);
  if (a.w !== b.w || a.h !== b.h) throw new Error('the two icons must be the same size');
  let sum = 0;
  for (let i = 0; i < a.w * a.h; i++) for (let k = 0; k < 4; k++) sum += Math.abs(a.at(i, k) - b.at(i, k));
  return (100 * sum) / (255 * 4 * a.w * a.h);
}

const [, me, from, to] = process.argv;
if (from && to && me.endsWith('icon-diff.mjs')) {
  const d = iconDiff(readFileSync(from), readFileSync(to));
  console.log(`${d.toFixed(1)}% different: ${d < LIMIT ? 'installed apps will update' : `installed apps will KEEP THE OLD ICON (must be under ${LIMIT}%)`}`);
}
