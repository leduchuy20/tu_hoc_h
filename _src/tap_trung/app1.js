"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "ttn:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dayNum = d => { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
const fmtDay = n => new Date(n * 86400000).toLocaleDateString("vi-VN", { timeZone: "UTC" });
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 2000); }
function confetti() {
  if (RM) return; const c = document.createElement("canvas"); c.width = innerWidth; c.height = innerHeight; c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99"; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#3b5bdb", "#e8590c", "#15924a", "#7c3aed", "#0e7490"], ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6, s: 6 + Math.random() * 6, c: cols[Math.random() * 5 | 0] }));
  let f = 0; (function t() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 130) requestAnimationFrame(t); else c.remove(); })();
}
function copyText(t, btn) {
  const ok = () => { toast("Đã chép"); if (btn) { const o = btn.textContent; btn.textContent = "✓ Đã chép"; setTimeout(() => { btn.textContent = o; }, 1500); } };
  const fb = () => { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Không chép được, hãy bôi đen để chép"); } a.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb); else fb();
}
function sure(b, label) { if (b.dataset.sure) return true; b.dataset.sure = 1; const o = b.textContent; b.textContent = label; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = o; } }, 3000); return false; }

/* ================= trạng thái ================= */
let QS = get("quiz", {});
const passed = id => (QS[id] ?? -1) >= 70;
const LAB = () => Object.assign({ runs: [], free: false }, get("lab", {}));
const PL = () => Object.assign({ start: "", done: {} }, get("plan", {}));
const nPl = () => Object.keys(PL().done).length;
const FOC = () => get("focus", []) || [];
function plStreak() { const days = new Set(Object.values(PL().done)); let s = 0, t = dayNum(); if (!days.has(t)) t--; while (days.has(t)) { s++; t--; } return s; }
/* mức nền: trung bình tối đa 3 lượt cấp 1 gần nhất */
function baseline(test, runs) {
  runs = runs || LAB().runs; const q = runs.filter(r => r.t === test && r.l === 1).slice(-3);
  return q.length ? { v: q.reduce((a, r) => a + r.s, 0) / q.length, n: q.length } : null;
}
function maxLevel(L) {
  L = L || LAB(); if (L.free) return 8; let m = 1;
  const l1 = {}; L.runs.forEach(r => { if (r.l === 1) l1[r.t] = (l1[r.t] || 0) + 1; });
  if (Object.values(l1).some(n => n >= 2)) m = 2;
  for (let k = 2; k <= 7; k++) { if (m >= k && L.runs.some(r => r.l === k && r.rel != null && r.rel >= .9)) m = k + 1; }
  return Math.min(8, m);
}
const realMax = () => { const L = LAB(); L.free = false; return maxLevel(L); };

/* ================= âm thanh (Web Audio) ================= */
const AU = { ctx: null, master: null, bus: null, rev: null, nodes: [], timers: [], vol: +get("vol", .5), buf: {}, mix: null, speech: 0, voice: null };
const HAS_AUDIO = !!(window.AudioContext || window.webkitAudioContext);
const HAS_TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
function actx() {
  if (!HAS_AUDIO) return null;
  if (!AU.ctx) {
    const C = window.AudioContext || window.webkitAudioContext; const c = AU.ctx = new C();
    AU.master = c.createGain(); AU.master.gain.value = AU.vol;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .25;
    AU.master.connect(comp).connect(c.destination);
    /* hồi âm phòng: xung đáp ứng tự tạo */
    const len = c.sampleRate * 1.8, ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    AU.rev = c.createConvolver(); AU.rev.buffer = ir; const wet = c.createGain(); wet.gain.value = .35; AU.rev.connect(wet).connect(AU.master);
  }
  if (AU.ctx.state === "suspended") AU.ctx.resume();
  return AU.ctx;
}
function setVol(v) { AU.vol = v; put("vol", v); if (AU.master) AU.master.gain.setTargetAtTime(v, AU.ctx.currentTime, .05); }
function noiseBuf(kind) {
  if (AU.buf[kind]) return AU.buf[kind];
  const c = AU.ctx, len = c.sampleRate * 6, b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "white") d[i] = w * .5;
      else if (kind === "pink") { b0 = .99886 * b0 + w * .0555179; b1 = .99332 * b1 + w * .0750759; b2 = .969 * b2 + w * .153852; b3 = .8665 * b3 + w * .3104856; b4 = .55 * b4 + w * .5329522; b5 = -.7616 * b5 - w * .016898; d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11; b6 = w * .115926; }
      else { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
    }
    /* làm mượt chỗ nối vòng lặp */
    const f = 2000; for (let i = 0; i < f; i++) { const a = i / f; d[i] = d[i] * a + d[len - f + i] * (1 - a); }
  }
  return AU.buf[kind] = b;
}
const track = n => (AU.nodes.push(n), n);
const later = (fn, ms) => { const id = setTimeout(() => { AU.timers = AU.timers.filter(x => x !== id); fn(); }, ms); AU.timers.push(id); };
function loopNoise(kind, g, dest, filt) {
  const c = AU.ctx, s = track(c.createBufferSource()); s.buffer = noiseBuf(kind); s.loop = true; s.loopStart = rnd(0, 2);
  const gn = c.createGain(); gn.gain.value = 0; gn.gain.setTargetAtTime(g, c.currentTime, .6);
  let n = s; if (filt) { const f = c.createBiquadFilter(); f.type = filt[0]; f.frequency.value = filt[1]; if (filt[2]) f.Q.value = filt[2]; n.connect(f); n = f; }
  n.connect(gn).connect(dest || AU.master); s.start(c.currentTime, rnd(0, 5)); return gn;
}
function burst(t, dur, g, filt, dest, kind) {
  const c = AU.ctx, s = c.createBufferSource(); s.buffer = noiseBuf(kind || "white");
  const gn = c.createGain(); gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g, t + .003); gn.gain.exponentialRampToValueAtTime(.0005, t + dur);
  let n = s; if (filt) { const f = c.createBiquadFilter(); f.type = filt[0]; f.frequency.value = filt[1]; f.Q.value = filt[2] || 1; n.connect(f); n = f; }
  n.connect(gn).connect(dest || AU.master); s.start(t, rnd(0, 5)); s.stop(t + dur + .05);
}
function tone(t, f, dur, g, type, dest, pan) {
  const c = AU.ctx, o = c.createOscillator(), gn = c.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
  gn.gain.setValueAtTime(0, t); gn.gain.linearRampToValueAtTime(g, t + .006); gn.gain.exponentialRampToValueAtTime(.0005, t + dur);
  let n = o.connect(gn); if (pan != null && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; n = n.connect(p); }
  n.connect(dest || AU.master); o.start(t); o.stop(t + dur + .05);
}
const VOW = [[800, 1300], [300, 2300], [320, 800], [500, 1900], [500, 900], [550, 1400], [650, 1700]];
/* một “giọng” rì rầm: dây thanh (sawtooth) qua 2 bộ lọc formant, bật/tắt theo âm tiết */
function voice(dest, amp, opt) {
  const c = AU.ctx, o = track(c.createOscillator()); o.type = "sawtooth"; const f0 = opt.f0 || pick([rnd(95, 140), rnd(170, 240)]); o.frequency.value = f0;
  const nz = track(c.createBufferSource()); nz.buffer = noiseBuf("white"); nz.loop = true; const ng = c.createGain(); ng.gain.value = .25;
  const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(); f1.type = f2.type = "bandpass"; f1.Q.value = 7; f2.Q.value = 9;
  const src = c.createGain(); o.connect(src); nz.connect(ng).connect(src); src.connect(f1); src.connect(f2);
  const env = c.createGain(); env.gain.value = 0; f1.connect(env); f2.connect(env);
  let n = env; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = opt.pan != null ? opt.pan : rnd(-.8, .8); env.connect(p); n = p; }
  n.connect(dest); o.start(); nz.start();
  const phrase = () => {
    if (!AU.mix) return; let t = c.currentTime + .05; const k = Math.round(rnd(4, 14));
    for (let i = 0; i < k; i++) {
      const d = rnd(.11, .26), v = pick(VOW), a = amp * rnd(.6, 1);
      f1.frequency.setTargetAtTime(v[0] * rnd(.9, 1.1), t, .02); f2.frequency.setTargetAtTime(v[1] * rnd(.9, 1.1), t, .02);
      o.frequency.setTargetAtTime(f0 * rnd(.85, 1.2), t, .05);
      env.gain.setTargetAtTime(a, t, .015); env.gain.setTargetAtTime(a * .15, t + d * .7, .02); t += d;
    }
    env.gain.setTargetAtTime(0, t, .04);
    later(phrase, (t - c.currentTime) * 1000 + rnd(opt.gap ? opt.gap[0] : 400, opt.gap ? opt.gap[1] : 2400));
  };
  later(phrase, rnd(50, 1500));
}
/* các nguồn âm */
const SRC = {
  pink(v) { loopNoise("pink", .55 * v); },
  brown(v) { loopNoise("brown", .5 * v, null, ["lowpass", 900]); },
  rain(v) {
    loopNoise("pink", .38 * v, null, ["highpass", 500]); loopNoise("brown", .2 * v);
    const drop = () => { if (!AU.mix) return; const t = AU.ctx.currentTime; for (let i = 0; i < 6; i++) burst(t + rnd(0, .25), rnd(.01, .03), .05 * v * rnd(.3, 1), ["bandpass", rnd(2500, 6000), 3]); later(drop, rnd(60, 220)); };
    drop();
  },
  babble(v) {
    const c = AU.ctx, bus = c.createGain(), lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; bus.gain.value = 1;
    bus.connect(lp); lp.connect(AU.master); lp.connect(AU.rev);
    const n = 3 + Math.round(v * 6); for (let i = 0; i < n; i++) voice(bus, .16 * v, {});
    loopNoise("pink", .07 * v, bus, ["bandpass", 700, .6]);
  },
  cups(v) {
    const go = () => { if (!AU.mix) return; const c = AU.ctx, t = c.currentTime + .02, p = rnd(-.9, .9), k = Math.random() < .3 ? 2 : 1;
      for (let j = 0; j < k; j++) { const tt = t + j * rnd(.08, .2), b = rnd(2000, 3200); [1, 1.52, 2.1].forEach((m, i) => tone(tt, b * m, rnd(.25, .5), .06 * v / (i + 1), "sine", AU.rev, p)); tone(tt, b, .2, .04 * v, "sine", null, p); }
      later(go, rnd(1500, 7000) / (.4 + v)); };
    later(go, rnd(300, 2000));
  },
  traffic(v) {
    loopNoise("brown", .45 * v, null, ["lowpass", 450]);
    const car = () => { if (!AU.mix) return; const c = AU.ctx, t = c.currentTime + .05, dur = rnd(3, 6), moto = Math.random() < .6;
      const o = c.createOscillator(); o.type = "sawtooth"; const f = moto ? rnd(85, 140) : rnd(40, 70); o.frequency.setValueAtTime(f * 1.06, t); o.frequency.linearRampToValueAtTime(f * .93, t + dur);
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = moto ? 900 : 380;
      const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09 * v, t + dur / 2); g.gain.linearRampToValueAtTime(0, t + dur);
      let n = o.connect(lp).connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(), d = Math.random() < .5 ? 1 : -1; p.pan.setValueAtTime(-.9 * d, t); p.pan.linearRampToValueAtTime(.9 * d, t + dur); n = n.connect(p); }
      n.connect(AU.master); o.start(t); o.stop(t + dur + .1);
      burst(t, dur, .05 * v, ["bandpass", rnd(250, 500), .8], null, "pink");
      later(car, rnd(1500, 6000)); };
    later(car, rnd(200, 2000));
  },
  horn(v) {
    const go = () => { if (!AU.mix) return; const c = AU.ctx, t = c.currentTime + .02, f = pick([420, 500, 620]), p = rnd(-.8, .8), k = Math.random() < .5 ? 2 : 1;
      for (let j = 0; j < k; j++) { const tt = t + j * .32; [f, f * 1.25].forEach(ff => tone(tt, ff, .26, .05 * v, "square", null, p)); }
      later(go, rnd(6000, 18000) / (.5 + v)); };
    later(go, rnd(2000, 6000));
  },
  keys(v) {
    const typing = () => { if (!AU.mix) return; const c = AU.ctx; let t = c.currentTime + .05; const n = Math.round(rnd(6, 30)), p = rnd(-.6, .6);
      for (let i = 0; i < n; i++) { burst(t, .03, .14 * v * rnd(.5, 1), ["bandpass", rnd(1800, 4200), 2.5]); burst(t, .02, .06 * v, ["lowpass", 400]); t += rnd(.08, .22) + (Math.random() < .1 ? rnd(.2, .5) : 0); }
      later(typing, (t - c.currentTime) * 1000 + rnd(800, 4000)); };
    later(typing, rnd(300, 1500));
  },
  notif(v) {
    const go = () => { if (!AU.mix) return; const c = AU.ctx, t = c.currentTime + .02, k = Math.floor(Math.random() * 3), p = rnd(-.7, .7), g = .12 * Math.min(1, .5 + v);
      if (k === 0) { tone(t, 1318.5, .5, g, "sine", null, p); tone(t + .14, 1760, .7, g, "sine", null, p); }
      else if (k === 1) { [880, 1108.7, 1318.5].forEach((f, i) => tone(t + i * .11, f, .45, g * .8, "triangle", null, p)); }
      else { for (let i = 0; i < 2; i++) { const o = c.createOscillator(), gg = c.createGain(); o.type = "sawtooth"; o.frequency.value = 160; const tt = t + i * .55; gg.gain.setValueAtTime(0, tt); gg.gain.linearRampToValueAtTime(g * .4, tt + .02); gg.gain.setValueAtTime(g * .4, tt + .35); gg.gain.linearRampToValueAtTime(0, tt + .4); const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 500; o.connect(lp).connect(gg).connect(AU.master); o.start(tt); o.stop(tt + .45); } }
      later(go, rnd(7000, 22000) / (.4 + v * 1.2)); };
    later(go, rnd(2500, 8000));
  },
  bang(v) {
    const go = () => { if (!AU.mix) return; const c = AU.ctx, t = c.currentTime + .02;
      if (Math.random() < .5) { tone(t, 70, .45, .35 * v, "sine"); burst(t, .25, .25 * v, ["lowpass", 900]); }
      else { for (let i = 0; i < 6; i++) burst(t + i * rnd(.05, .14) * (1 + i * .3), rnd(.04, .1), .22 * v / (1 + i * .4), ["bandpass", rnd(1500, 4500), 2], AU.rev); }
      later(go, rnd(14000, 35000) / (.5 + v)); };
    later(go, rnd(6000, 15000));
  },
  speech(v) {
    if (!HAS_TTS) { const c = AU.ctx, bus = c.createGain(); bus.connect(AU.master); voice(bus, .35 * v, { pan: rnd(-.3, .3), gap: [300, 1200] }); return; }
    AU.speech = v; const say = () => {
      if (!AU.mix || !AU.speech) return; const u = new SpeechSynthesisUtterance(pick(SPEECH));
      const vv = vnVoice(); if (vv) u.voice = vv; u.lang = vv ? vv.lang : "vi-VN"; u.rate = rnd(.95, 1.15); u.pitch = rnd(.8, 1.25); u.volume = Math.min(1, AU.speech * (AU.vol / .5) * .9);
      u.onend = u.onerror = () => later(say, rnd(400, 2500) / (.5 + AU.speech)); try { speechSynthesis.speak(u); } catch (e) {}
    };
    later(say, rnd(500, 2000));
  }
};
function vnVoice() { if (!HAS_TTS) return null; if (AU.voice) return AU.voice; const vs = speechSynthesis.getVoices(); return AU.voice = vs.find(v => /^vi/i.test(v.lang)) || null; }
if (HAS_TTS) { try { speechSynthesis.onvoiceschanged = () => { AU.voice = null; vnVoice(); }; } catch (e) {} }
function playMix(mix) {
  stopMix(); if (!actx()) return false; AU.mix = mix;
  Object.entries(mix).forEach(([k, v]) => { if (v > 0 && SRC[k]) SRC[k](v); });
  return true;
}
function stopMix() {
  AU.mix = null; AU.speech = 0; AU.timers.forEach(clearTimeout); AU.timers = [];
  const c = AU.ctx; AU.nodes.forEach(n => { try { n.stop(c ? c.currentTime + .05 : 0); } catch (e) {} }); AU.nodes = [];
  if (HAS_TTS) { try { speechSynthesis.cancel(); } catch (e) {} }
}
function chime() { if (!actx()) return; const t = AU.ctx.currentTime + .02; [523.3, 659.3, 784].forEach((f, i) => tone(t + i * .18, f, 1.2, .1, "sine")); }
/* cảnh báo âm lượng: hiện tới khi bấm “Đã hiểu” */
const volBox = () => `<div class="volbox">${get("ack", false) ? "" : `<div class="note safe">🔊 <b>An toàn cho tai:</b> đặt âm lượng máy ở mức <b>nói chuyện bình thường vẫn nghe rõ</b>. Tiếng ồn ở đây được tạo để gây phân tâm, không cần to. Ù tai, đau đầu, khó chịu → dừng ngay. WHO: người lớn nghe an toàn khoảng 80 dB tối đa 40 giờ/tuần. <button class="btn sm" data-act="ack">Đã hiểu</button></div>`}
  <label class="slider-row"><span>🔈 Âm lượng trang</span><input type="range" id="vol" min="0.05" max="1" step="0.05" value="${AU.vol}"><b id="volv">${Math.round(AU.vol * 100)}%</b></label>
  ${HAS_AUDIO ? "" : `<p class="hint">⚠️ Trình duyệt này không hỗ trợ Web Audio nên không phát được tiếng ồn. Hãy dùng Chrome/Edge/Firefox bản mới.</p>`}</div>`;
