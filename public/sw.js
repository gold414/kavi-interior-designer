// Lightweight Service Worker for Kavi Interiors Admin PWA
const CACHE_NAME = "kavi-admin-cache-v1";
const OFFLINE_URL = "/admin/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(["/icon.svg", "/manifest.webmanifest"]);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // Only handle navigation requests when offline
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const cachedResponse = await cache.match(event.request);
        if (cachedResponse) return cachedResponse;

        return new Response(
          `<!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Offline | Kavi Interior Designer Admin</title>
            <style>
              body { font-family: sans-serif; background: #FDFAF6; color: #1C1917; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; text-align: center; }
              .card { background: white; border: 1px solid #E7E0D8; border-radius: 12px; padding: 24px; max-width: 380px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
              h1 { font-size: 20px; color: #5C3D2E; margin-top: 0; }
              p { font-size: 14px; color: #78716C; line-height: 1.5; }
              button { background: #5C3D2E; color: white; border: none; padding: 10px 18px; border-radius: 6px; font-weight: bold; cursor: pointer; margin-top: 12px; }
            </style>
          </head>
          <body>
            <div class="card">
              <h1>You are currently offline</h1>
              <p>Network connectivity was lost while loading the admin screen. Please check your 4G connection and retry.</p>
              <button onclick="window.location.reload()">Retry Connection</button>
            </div>
          </body>
          </html>`,
          {
            headers: { "Content-Type": "text/html; charset=utf-8" },
          }
        );
      })
    );
  }
});
