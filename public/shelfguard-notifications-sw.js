// Notification-only worker. No fetch handler and no cache manipulation.
// This does not schedule future reminders or make the app shell offline-capable.
self.addEventListener('notificationclick', event => {
  if (!event.notification.tag.startsWith('shelfguard:')) return;
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const scope = self.registration.scope;
    for (const client of windows) {
      if (client.url.startsWith(scope) && 'focus' in client) return client.focus();
    }
    return self.clients.openWindow(scope);
  })());
});
