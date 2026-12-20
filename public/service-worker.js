self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('push', (event) => {
  let payload = {}
  if (event.data) {
    const data = event.data.text()
    if (data) {
      try {
        const parsed = JSON.parse(data)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) payload = parsed
      } catch {
        payload = {}
      }
    }
  }
  event.waitUntil(self.registration.showNotification(
    payload.title || 'St Francis Parish admin alert',
    {
      body: payload.body || 'A new announcement, appointment, or Mass request is awaiting review.',
      icon: '/app-logo.png',
      badge: '/app-logo.png',
      data: { url: '/admin' },
    },
  ))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil((async () => {
    const targetUrl = new URL('/admin', self.location.origin).href
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    for (const client of clients) {
      if (new URL(client.url).origin !== self.location.origin) continue
      await client.navigate(targetUrl)
      return client.focus()
    }
    return self.clients.openWindow(targetUrl)
  })())
})
