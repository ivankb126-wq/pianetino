// Keeps the app working without internet. All files of one version are saved together and used together.
// Raise the number with every release: that is what brings the new version in.
const CACHE = 'pianetino-5';
const FILES = ['./', 'style.css', 'rules.js', 'icons.js', 'planet.js', 'worlds.js', 'words.js', 'apps.js', 'ideas.js', 'sources.js', 'app.js', 'manifest.webmanifest', 'icon-180.png'];
const fill = () => caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))));
// Another app in the same icon can clear all saved files. Then they are saved again at the next opening.
const mend = () => caches.open(CACHE).then((c) => c.keys()).then((k) => (k.length < FILES.length ? fill() : undefined)).catch(() => {});
self.addEventListener('install', (e) => { e.waitUntil(fill()); });
self.addEventListener('message', (e) => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pianetino-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return;
  if (e.request.mode === 'navigate') e.waitUntil(mend());
  const key = e.request.mode === 'navigate' ? scope.href : u.origin + u.pathname;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key)).then((saved) => saved || fetch(e.request)));
});
