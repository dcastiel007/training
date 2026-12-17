// חשוב: להעלות את המספר בכל שינוי בקבצים, אחרת משתמשים קיימים
// ימשיכו לקבל את הגרסה הישנה מהקאש
const CACHE_NAME = "workout-tracker-cache-v2";
const FILES_TO_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  // מפעיל את הגרסה החדשה מיד, בלי להמתין לסגירת כל הלשוניות
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(FILES_TO_CACHE))
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(k => {
          if (k !== CACHE_NAME) {
            return caches.delete(k);
          }
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request)
      .then(resp => resp || fetch(event.request))
      // בלי ה-catch הזה, כשל רשת או תעודה פוסל את ה-respondWith
      // ו-Safari מציג דף שגיאה לבן במקום את האפליקציה
      .catch(() =>
        caches.match("./index.html").then(fallback =>
          fallback || new Response(
            "<!doctype html><meta charset='utf-8'>" +
            "<title>לא זמין</title>" +
            "<body style='font-family:system-ui;text-align:center;padding:40px;direction:rtl'>" +
            "<h3>האפליקציה לא זמינה כרגע</h3>" +
            "<p>אין חיבור לרשת ואין עותק שמור. נסה שוב בעוד רגע.</p>",
            { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
          )
        )
      )
  );
});