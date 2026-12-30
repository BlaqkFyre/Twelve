// Keeps one complete copy of the game on the device, so it opens and plays without internet.
// tools/build.mjs fills in the two lines below when the site is published. Left empty, as here, nothing is kept.
const VERSION = '';
const FILES = [];

const NAME = `twelve-${VERSION}`;
const home = new URL('./', self.location).href;

// All the files or none: if one can't be fetched, the copy already on the device stays in use
self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(NAME);
  await Promise.all(FILES.map(async f => {
    const got = await fetch(`${home}${f}?v=${VERSION}`, { cache: 'no-store' });
    if (!got.ok) throw new Error(`${f}: ${got.status}`);
    await cache.put(home + f, got);
  }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith('twelve-') && n !== NAME) await caches.delete(n);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (!VERSION || e.request.method !== 'GET' || !url.href.startsWith(home)) return; // Firebase and the rest go straight out
  const at = url.origin + url.pathname, file = at === home ? `${home}index.html` : at;
  const saved = async () => (await caches.open(NAME)).match(file);
  // The app's name and icon list comes fresh when there's internet. The phone reads it as the app opens, about once
  // a day, so handing over a saved one would hide a new icon.
  if (file === `${home}manifest.webmanifest`) e.respondWith(fetch(file, { cache: 'no-cache' }).catch(async () => (await saved()) || Response.error()));
  else e.respondWith((async () => (await saved()) || fetch(e.request))());
});
