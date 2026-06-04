// Service worker mínimo: suficiente para que el navegador permita
// "Agregar a pantalla de inicio" e instalar la app. No hace caché offline.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
