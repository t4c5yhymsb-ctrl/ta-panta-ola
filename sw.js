'use strict';
const CACHE = 'ta-panta-ola-v51';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './manifest.webmanifest', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== 'tpo-prefs').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  // Live data: network only (the app itself caches last results in localStorage).
  if (url.origin !== self.location.origin) return;
  // Network-first so updates arrive immediately; cache is the offline fallback.
  event.respondWith(
    fetch(event.request).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copy));
      }
      return res;
    }).catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(clients.matchAll({ type: 'window' }).then((list) => {
    if (list.length) return list[0].focus();
    return clients.openWindow('./#chat');
  }));
});

self.addEventListener('push', (event) => {
  let d = { title: 'Τα Πάντα Όλα', body: 'Νέο μήνυμα από την οικογένεια' };
  try { d = Object.assign(d, event.data.json()); } catch (e) {}
  const opts = { body: d.body, icon: 'icon.svg', badge: 'icon.svg',
    tag: d.id ? 'msg-' + d.id : (d.sos ? 'sos' : 'family'), renotify: false,
    vibrate: d.sos ? [600,200,600,200,600,200,600] : [200,100,200],
    requireInteraction: !!d.sos, data: { sos: !!d.sos, from: d.from || '' } };
  event.waitUntil((async () => {
    // Always show: dedupe by tag only. Suppressing when app looked focused
    // caused missing/late alerts on locked phones.
    const existing = await self.registration.getNotifications({ tag: opts.tag });
    if (existing.length) return;
    if (!d.sos) { // SOS is mandatory and bypasses prefs; messages respect this phone's choice
      try { const c = await caches.open('tpo-prefs'); const r = await c.match('/notif-prefs');
        if (r) { const prefs = await r.json(); if (prefs && prefs.messages === false) return; } } catch (e) {}
    }
    await self.registration.showNotification(d.title, opts);
  })());
});
