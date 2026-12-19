// يحفظ ملفات التطبيق في الجوال حتى يعمل بدون إنترنت
// يتغير مع كل تحديث (ومعه APP_VERSION في app.js)
const CACHE = "masarifi-v33";
const FILES = [
  "./",
  "index.html",
  "style.css",
  "categories.js",
  "app.js",
  "jamiya-loans.js",
  "goals.js",
  "seasons.js",
  "planning.js",
  "summary.js",
  "voice.js",
  "onboarding.js",
  "lock.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/sprite.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

// مع الإنترنت: يجلب أحدث نسخة ويحفظها. بدون إنترنت: يستخدم النسخة المحفوظة
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  // ملفات التطبيق نفسه تُجلب بدون كاش المتصفح، حتى يظهر أي تحديث فوراً بدل الانتظار 10 دقائق
  const url = new URL(event.request.url);
  const request = url.origin === self.location.origin ? new Request(url.href, { cache: "no-cache" }) : event.request;
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
