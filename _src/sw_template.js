// Service worker của Góc tự học — FILE sw.js Ở THƯ MỤC GỐC ĐƯỢC TẠO TỰ ĐỘNG từ _src/sw_template.js bởi _src/finalize.py. Đừng sửa sw.js bằng tay.
// Trang HTML: lấy bản mới từ mạng trước (chờ tối đa 4 giây), mất mạng thì dùng bản đã lưu → học offline được.
// File khác (icon, manifest) và Google Fonts: dùng bản đã lưu, chưa có thì tải rồi lưu.
const VERSION = "__VERSION__";
const FONTS = "gth-fonts";
const CORE = __CORE__;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function pageFirstFromNetwork(req) {
  const cache = await caches.open(VERSION);
  const net = fetch(req).then(res => { if (res.ok) cache.put(req, res.clone()); return res; });
  net.catch(() => {});
  try {
    return await Promise.race([net, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 4000))]);
  } catch (_) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try { return await net; } catch (__) { return (await cache.match("index.html")) || Response.error(); }
  }
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    if (req.mode === "navigate") { e.respondWith(pageFirstFromNetwork(req)); return; }
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
      return res;
    })));
    return;
  }
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === "opaque") c.put(req, res.clone());
      return res;
    }))));
  }
});
