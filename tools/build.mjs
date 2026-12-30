// Gathers the site into _site (or the new folder you name) and gives sw.js its list of files to keep for offline play.
// The version comes from the files themselves, so phones only fetch a new copy when something has changed.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const SITE = ['index.html', 'icon.svg', 'manifest.webmanifest', 'icons', 'css', 'js']; // a new top-level file or folder goes here
const ONLINE_ONLY = /^icons\/shot-|\.txt$/; // published, but not needed on the device

export function siteFiles() {
  const walk = p => { try { return readdirSync(new URL(p, ROOT)).sort().flatMap(n => walk(`${p}/${n}`)); } catch { return [p]; } };
  return SITE.flatMap(walk);
}
export function filledIn() {
  const files = siteFiles().filter(f => !ONLINE_ONLY.test(f)), sum = createHash('sha256');
  const sw = readFileSync(new URL('sw.js', ROOT), 'utf8');
  for (const f of files) sum.update(f).update(readFileSync(new URL(f, ROOT)));
  sum.update(sw);
  return sw.replace("const VERSION = '';", `const VERSION = '${sum.digest('hex').slice(0, 12)}';`).replace('const FILES = [];', `const FILES = ${JSON.stringify(files)};`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const name = process.argv[2] || '_site', out = pathToFileURL(`${resolve(fileURLToPath(ROOT), name)}/`);
  mkdirSync(out); // stops if it's there already, so nothing old gets mixed in
  for (const f of SITE) cpSync(new URL(f, ROOT), new URL(f, out), { recursive: true });
  writeFileSync(new URL('sw.js', out), filledIn());
  console.log(`${name} is ready: ${siteFiles().length} files`);
}
