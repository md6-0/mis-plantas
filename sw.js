"use strict";
/* Guarda la app para abrirla sin conexión. Sube VERSION con cada cambio. Primero la red y, si falla, la copia. */
const VERSION = "regadera-1.18.5";
const ARCHIVOS = ["./", "index.html", "css/app.css", "fonts/gabarito.woff2", "manifest.webmanifest", "icon-192.png", "icon-512.png", ...["especies", "riego", "dibujos", "tiempo", "datos", "mes", "copia", "ayuda", "guia", "app"].map(x => `js/${x}.js`)];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("regadera-") && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
