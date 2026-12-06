/* Good Corrida V11: armazena somente arquivos públicos do aplicativo. */
const CACHE='gc-shell-v12';const SHELL=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-maskable-512.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('gc-shell-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',event=>{const req=event.request;if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;event.respondWith(fetch(req).then(response=>{if(response.ok&&SHELL.some(p=>new URL(p,self.registration.scope).href===req.url)){const clone=response.clone();caches.open(CACHE).then(c=>c.put(req,clone))}return response}).catch(()=>caches.match(req)))});
