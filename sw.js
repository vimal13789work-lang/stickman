"use strict";
/* ऐप की तरह इंस्टॉल होने और बिना इंटरनेट के खुलने के लिए। हमेशा पहले नया वर्ज़न लाता है; नेट न हो तभी रखी हुई कॉपी देता है। */
const NAME = "stickman-app-v33";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.includes("/voices/") || u.pathname.startsWith("/api/")) return;
  const media = /\/(scenery|cast|icons)\//.test(u.pathname);
  e.respondWith((async () => {
    const box = await caches.open(NAME), key = u.origin + u.pathname;
    if (media){
      const hit = await box.match(key);
      const fresh = fetch(e.request).then(r => { if (r.ok && r.type === "basic" && !r.redirected) box.put(key, r.clone()); return r; }).catch(() => hit);
      return hit || fresh;
    }
    try { const r = await fetch(e.request); if (r.ok && r.type === "basic" && !r.redirected) box.put(key, r.clone()); return r; }
    catch (x){ const old = await box.match(key); if (old) return old; throw x; }
  })());
});
