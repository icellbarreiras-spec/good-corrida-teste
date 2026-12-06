/* Good Corrida - Service Worker V13.2: cache e notificacoes push. */
const CACHE = 'gc-shell-v13-2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-maskable-512.png', './icon-192.png', './icon-512.png'];
const resource = (path) => new URL(path, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Recursos opcionais ausentes nao impedem a ativacao do worker.
    await Promise.allSettled(SHELL.map((path) => cache.add(resource(path))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('gc-shell-') && key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const shellUrls = SHELL.map(resource);
  if (!shellUrls.includes(req.url)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(req);
      if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(req, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(req);
      if (cached) return cached;
      throw error;
    }
  })());
});

self.addEventListener('push', (event) => {
  event.waitUntil((async () => {
    let data = {};
    try { data = event.data ? event.data.json() : {}; } catch (_) {}
    const messages = {
      nova_corrida: ['Nova corrida disponível', 'Abra o Good Corrida para consultar as solicitações.'],
      aceita: ['Corrida aceita', 'O motorista aceitou sua solicitação.'],
      concluida: ['Corrida concluída', 'Seu serviço foi finalizado.'],
      cancelada: ['Corrida cancelada', 'Uma solicitação foi cancelada.'],
      aviso: ['Good Corrida', 'Há uma atualização no aplicativo.']
    };
    const [title, body] = messages[data.type] || messages.aviso;
    await self.registration.showNotification(title, {
      body,
      icon: resource('./icon-192.png'),
      badge: resource('./icon-192.png'),
      data: { url: self.registration.scope }
      // Sem tag fixa: avisos sucessivos do mesmo tipo nao substituem os anteriores.
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const url = self.registration.scope;
    const tabs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const tab of tabs) {
      if (tab.url.startsWith(url)) { await tab.focus(); return; }
    }
    await self.clients.openWindow(url);
  })());
});
