// Service worker của Góc tự học — FILE sw.js Ở THƯ MỤC GỐC ĐƯỢC TẠO TỰ ĐỘNG từ _src/sw_template.js bởi _src/finalize.py. Đừng sửa sw.js bằng tay.
// Trang HTML: lấy bản mới từ mạng trước (chờ tối đa 4 giây), mất mạng thì dùng bản đã lưu → học offline được.
// File khác (icon, manifest) và Google Fonts: dùng bản đã lưu, chưa có thì tải rồi lưu.
const VERSION = "gth-f8eb9d901f";
const FONTS = "gth-fonts";
const CORE = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "index.html", "goc_tu.html", "ngu_phap/ngu-phap-tieng-anh-A-Z.html", "japan/TiengNhat_N5.html", "tu_vung/so_tu_vung.html", "tam_ly_hoc/index.html", "tam_ly_hoc/tam_ly_hoc_hanh_vi.html", "tam_ly_hoc/hieu_va_day_hoc_sinh_thcs.html", "lam_viec_voi_claude/lam_viec_voi_claude.html", "word_form/word_form.html", "prompt_slide/prompt_slide.html", "prompt_de_tai/prompt_de_tai.html", "hoc_cung_ai/hoc_cung_ai.html", "ai_giao_vien/ai_giao_vien.html", "noi_chuyen/noi_chuyen.html", "agent_tu_dong/agent_tu_dong.html", "train_model/train_model.html", "ml_co_ban/ml_co_ban.html", "trien_khai/trien_khai.html", "iot/iot.html", "ic3/ic3.html", "tap_trung/tap_trung.html", "passage/oxford5000-passages/index.html", "MOS/word/WORD/Hoc MOS Word/khoa.html", "MOS/excel/EXCEL/TuHoc_Excel/khoa.html", "MOS/powerpoint/POWERPOINT/Hoc MOS PowerPoint/khoa.html"];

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
