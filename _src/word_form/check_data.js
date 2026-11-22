// Kiểm tra dữ liệu Word form: node _src/word_form/check_data.js
const fs = require("fs"), path = require("path"), D = __dirname;
const raw = fs.readFileSync(path.join(D, "families.txt"), "utf8");
eval(fs.readFileSync(path.join(D, "items.js"), "utf8").replace("const ITEMS", "global.ITEMS"));
const FAM = raw.split("\n").filter(l => l && !l.startsWith("#")).map(l => l.split("|"));
const idx = {}; let err = 0;
FAM.forEach((f, i) => f.slice(0, 6).forEach(c => c.split("/").forEach(w => { if (w !== "-") { if (idx[w] !== undefined && idx[w] !== i) { console.log("TRÙNG", w); err++; } idx[w] = i; } })));
const IRR = { misunderstood: "misunderstand" };
const lem = w => { w = w.toLowerCase(); if (IRR[w]) return IRR[w]; const c = [w, w.replace(/ies$/, "y"), w.replace(/es$/, ""), w.replace(/s$/, ""), w.replace(/ied$/, "y"), w.replace(/ed$/, ""), w.replace(/d$/, ""), w.replace(/ised$/, "ized"), w.replace(/ise$/, "ize")]; return c.find(x => idx[x] !== undefined); };
const per = {};
ITEMS.forEach((it, k) => {
  const [L, s, b, a, p, h, o] = it; per[L] = (per[L] || 0) + 1;
  if (!h) { console.log("THIẾU GỢI Ý", k, s); err++; }
  if (o) { if (!o.includes(a)) { console.log("ĐÁP ÁN KHÔNG NẰM TRONG LỰA CHỌN", k, s); err++; } if (new Set(o).size !== 4) { console.log("LỰA CHỌN != 4", k, s); err++; } return; }
  if (L === 11 ? !/\[\[.+\]\]/.test(s) : !s.includes("___")) { console.log("THIẾU CHỖ TRỐNG", k, s); err++; }
  if (idx[b.toLowerCase()] === undefined) { console.log("TỪ GỐC KHÔNG CÓ TRONG HỌ TỪ", k, b); err++; return; }
  a.split("/").forEach(x => { const l = lem(x); if (l === undefined) { console.log("ĐÁP ÁN KHÔNG CÓ TRONG HỌ TỪ", k, x); err++; } else if (idx[l] !== idx[b.toLowerCase()]) { console.log("ĐÁP ÁN KHÁC HỌ VỚI TỪ GỐC", k, b, x); err++; } });
  const f = FAM[idx[b.toLowerCase()]], forms = new Set(); f.slice(0, 6).forEach(c => c.split("/").forEach(w => w !== "-" && forms.add(w)));
  const d = [...forms].filter(w => !a.split("/").includes(w)); if (d.length < 2) { console.log("ÍT LỰA CHỌN NHIỄU (" + d.length + ")", k, b, a, "→ cần thêm lựa chọn riêng"); err++; }
});
console.log(FAM.length, "họ từ ·", Object.keys(idx).length, "dạng từ ·", ITEMS.length, "câu", JSON.stringify(per));
console.log(err ? "❌ " + err + " lỗi" : "✅ Dữ liệu hợp lệ"); process.exit(err ? 1 : 0);
