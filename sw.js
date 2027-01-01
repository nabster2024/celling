self.addEventListener('install', e => {
  e.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('potolok-v') || k.startsWith('potolok-auth-')).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// App shell and authenticated responses are network-only. Offline cache could bypass session expiry.
