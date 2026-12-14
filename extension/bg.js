/* Service worker của extension: nhận tin nhắn từ content.js / popup.js, gọi lib.js. */
importScripts("gen.js", "lib.js");

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => chrome.contextMenus.create({ id: "gth", title: "📒 Tra “%s” · Góc tự học", contexts: ["selection"] }));
});
// Mở khung tra: trong trang nếu được (content script), không thì cửa sổ nhỏ (trang PDF, chrome://, Web Store…)
async function openIn(tab, text, frameId) {   // frameId: khung (iframe) chứa chữ bôi đen khi bấm chuột phải
  const go = (o, m) => chrome.tabs.sendMessage(tab.id, m, o).then(r => !!(r && r.ok), () => false);
  if (tab && tab.id >= 0) {
    if (frameId >= 0 && await go({ frameId }, { type: "open", text: text || "", frame: 1 })) return;
    if (await go(undefined, { type: "open", text: text || "" })) return;
  }
  chrome.windows.create({ url: chrome.runtime.getURL("popup.html") + "?win=1&q=" + encodeURIComponent(text || ""), type: "popup", width: 440, height: 640 });
}
chrome.contextMenus.onClicked.addListener((info, tab) => { if (info.menuItemId === "gth") openIn(tab, info.selectionText, info.frameId); });
chrome.commands.onCommand.addListener(async cmd => {
  if (cmd !== "lookup") return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  openIn(tab, "");
});

const H = {
  lookup: m => { ST.get("outbox").then(q => { if (q && q.length) flushOutbox().catch(() => {}); }); return lookup(m.text, m.ctx, m.mode, m.keep); },
  full: m => lookupFull(m.text, m.ctx, m.keep),
  have: m => status(clean(m.text).replace(/[.!?]+$/, "")),   // tức thì (không gọi mạng): từ có trong sổ chưa, sổ ghi nghĩa gì
  cache: async m => m.clear ? { n: await cacheClear() } : { n: await cacheCount() },
  status: async m => { await refreshCloud(false).catch(() => {}); return { have: await status(m.text), info: await info() }; },
  add: m => sendInbox(m.item),
  info: async () => { if (((await ST.get("outbox")) || []).length) await flushOutbox().catch(() => {}); return info(); },   // mở popup → thử gửi các mục đang chờ trước
  flush: async () => { const r = await flushOutbox(); return Object.assign({ flush: r }, await info()); },
  signin: async m => { const r = await signIn(m.email, m.pw); return r.mfa ? { mfa: r.mfa } : info(); },
  mfa: m => mfaDone(m.p, m.code).then(info),
  signout: () => signOut().then(info),
  refresh: () => refreshCloud(true).then(info),
  setopt: async m => { await ST.set("opt", Object.assign(await opt(), m.opt)); return info(); },
  setkey: async m => { if (!m.key) await ST.del("keys"); else await ST.set("keys", { from: "manual", provider: m.provider, deepseek: m.provider === "deepseek" ? m.key : "", gemini: m.provider === "gemini" ? m.key : "" }); if (!m.key) await refreshCloud(true).catch(() => {}); return info(); },
  openWf: async m => { const u = await pagesUrl(); if (!u) throw new Error("Chưa đặt địa chỉ Sổ từ vựng"); await chrome.tabs.create({ url: new URL("../word_form/word_form.html#/f/" + encodeURIComponent(m.k || ""), u).href }); return { ok: true }; },   // 🔤 họ từ trong khoá Word form
  openCamb: async m => {   // 13/12/2026: Cambridge Dictionary — địa chỉ dựng ở đây (chỉ dictionary.cambridge.org), cùng cách chuẩn hoá với cambUrl của Sổ (stv_en.js)
    const w = String(m.w || "").toLowerCase().replace(/\s*\/.*$/, "").replace(/\b(somebody|someone|something|sb|sth)\b/g, "").replace(/[^a-z0-9' -]+/g, " ").trim().replace(/\s+/g, "-");
    if (!w) throw new Error("Không có từ để tra");
    await chrome.tabs.create({ url: "https://dictionary.cambridge.org/dictionary/english/" + encodeURIComponent(w) }); return { ok: true };
  },
  openNb: async m => { const u = await pagesUrl(); if (!u) throw new Error("Chưa đặt địa chỉ Sổ từ vựng"); await chrome.tabs.create({ url: u + (m.hash || "") }); return { ok: true }; }
};
// 📤 hàng chờ: thử gửi lại mỗi phút khi còn mục (alarm), và mỗi lần service worker khởi động
chrome.alarms.onAlarm.addListener(al => { if (al.name === "outbox") flushOutbox().catch(() => {}); });
chrome.runtime.onStartup.addListener(() => { flushOutbox().catch(() => {}); });
qBadge().then(n => { if (n) flushOutbox().catch(() => {}); });
chrome.runtime.onMessage.addListener((m, sender, reply) => {
  const f = H[m && m.type]; if (!f) return false;
  FBGONE.then(() => f(m, sender)).then(r => reply({ ok: true, r }), e => reply({ ok: false, err: e && e.code === "NOKEY" ? "NOKEY" : e && e.code === "NOAUTH" ? "NOAUTH" : vnErr(e) }));
  return true;
});
