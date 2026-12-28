"use strict";
// Sólo se almacena el contenido estático de la escuela. Los apuntes permanecen
// en el almacenamiento local del usuario; las bibliotecas externas no se cachean.
const CACHE = "raices-y-palabra-shell-v14";
const SHELL = [
  "/", "/index.html", "/manifest.webmanifest", "/auth-client.js", "/auth.css", "/academic-content.js", "/bible-reader.js", "/bibliography.js", "/academic-evidence.js", "/academic-history.js", "/academic-module-02.js", "/academic-module-03.js", "/academic-module-04.js", "/academic-module-05.js", "/academic-module-06.js", "/academic-module-07.js", "/academic-module-08.js", "/academic-module-09.js", "/academic-module-10.js", "/academic-module-11.js", "/academic-module-12.js",
  "/icons/icon-192.png", "/icons/icon-512.png",
  "/icons/icon-maskable.png", "/icons/apple-touch-icon.png"
];
const STATIC = new Set(SHELL.slice(2));
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(path => new Request(path, {cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("raices-y-palabra-shell-") && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate" && (url.pathname === "/" || url.pathname === "/index.html")) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request, {cache:"no-store"});
        if (response.ok) await cache.put("/", response.clone());
        return response;
      } catch {
        return await cache.match("/") || Response.error();
      }
    })());
  } else if (url.pathname === "/bible-corpus.json") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(url.pathname);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(url.pathname,response.clone());
        return response;
      } catch { return Response.error(); }
    })());
  } else if (STATIC.has(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(url.pathname,response.clone());
        return response;
      } catch {
        return await cache.match(url.pathname) || Response.error();
      }
    })());
  }
});
