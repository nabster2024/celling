const C = 'potolok-v40';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(C).then(c =>
      c.addAll(
        ['./', './index.html', './manifest.json', './icons/potolok.svg'].map(u => new Request(u, { cache: 'reload' }))
      )
    )
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('potolok-v') && k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  const fresh = req.mode === 'navigate' ||
    /\/(index\.html|sw\.js|manifest\.json)$/.test(url.pathname);

  if (fresh) {
    // Сеть в приоритете, кэш — офлайн-фолбэк
    e.respondWith(
      fetch(req).then(r => {
        const copy = r.clone();
        caches.open(C).then(c => c.put(req, copy));
        return r;
      }).catch(() => caches.match(req).then(r => r || caches.match('./index.html')))
    );
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req)));
  }
});
