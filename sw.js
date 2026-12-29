const key='nwc-pocket-2'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.js','icon.svg','192.png','512.png','manifest.webmanifest'])))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))
