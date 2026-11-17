// Ascendant Dao: reminders when the game is closed (roadmap stage 44, release 4). Loaded into the
// service worker that vite-plugin-pwa writes (vite.config.ts, workbox.importScripts). The server
// (supabase/functions/send-reminders) sends a title, a line and a tag; nothing about the account.

self.addEventListener('push', (event) => {
  let msg = { title: 'Ascendant Dao', body: '', tag: 'reminder' };
  try {
    msg = { ...msg, ...event.data.json() };
  } catch {
    // Not ours, or empty: the plain title still says who it is from.
  }
  event.waitUntil(
    self.registration.showNotification(String(msg.title).slice(0, 80), {
      body: String(msg.body).slice(0, 200),
      tag: String(msg.tag).slice(0, 40),
      icon: '/pwa-192x192.png',
      badge: '/pwa-192x192.png',
    }),
  );
});

// Tapping it brings the game forward, or opens it.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((wins) => {
      const open = wins.find((w) => new URL(w.url).origin === self.location.origin);
      return open ? open.focus() : self.clients.openWindow('/');
    }),
  );
});
