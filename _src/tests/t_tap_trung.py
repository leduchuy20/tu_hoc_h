# Test Playwright (headless). Chạy: từ thư mục CHA của goc_tu_hoc, `python -m http.server 8765`, rồi `python _src/tests/t_tap_trung.py` (cần `pip install playwright && playwright install chromium`).
import sys, json
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/goc_tu_hoc/tap_trung/tap_trung.html"
errs = []
def ovf(p, tag):
    w = p.evaluate("[document.documentElement.scrollWidth, innerWidth]")
    if w[0] > w[1] + 1: errs.append(f"overflow {tag} {w}")
def run(width):
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        ctx = b.new_context(viewport={"width": width, "height": 860})
        p = ctx.new_page()
        p.on("pageerror", lambda e: errs.append(f"[{width}] pageerror {e}"))
        p.on("console", lambda m: m.type == "error" and errs.append(f"[{width}] console {m.text}"))
        p.clock.install()
        p.goto(URL); p.wait_for_selector(".hero")
        p.evaluate("localStorage.clear()"); p.reload(); p.wait_for_selector(".hero")
        ovf(p, "home")
        # bài học + quiz
        for i in range(24):
            p.evaluate(f"location.hash='#/l/{i}'"); p.wait_for_selector("#qbox .qitem")
            ovf(p, f"lesson{i}")
            n = p.evaluate(f"QUIZ[{i}].length")
            for q in range(n):
                a = p.evaluate(f"QZ.items[{q}].a")
                p.click(f'.opt[data-q="{q}"][data-o="{a}"]')
            assert p.evaluate(f"passed({i})"), f"lesson {i} not passed"
        # widget
        p.evaluate("location.hash='#/l/0'"); p.wait_for_selector("#mwgo")
        p.click("#mwgo"); p.click("#mwhit"); p.click("#mwhit"); p.clock.run_for(61000); p.wait_for_function("document.querySelector('#mwres').textContent.includes('2 lần')")
        p.evaluate("location.hash='#/l/2'"); p.wait_for_selector("[data-act=spgo]"); p.click("[data-act=spgo]")
        for rnd in range(3):
            p.clock.run_for(600 + 4000 + rnd * 1000 + 200)
            seq = p.evaluate("SP.seq.join('')")
            for d in seq: p.click(f'[data-pad=sp][data-d="{d}"]')
            p.clock.run_for(500)
        # sai 2 lần để kết thúc
        for k in range(2):
            p.clock.run_for(600 + 8000 + 200)
            L = p.evaluate("SP.len")
            for _ in range(L): p.click('[data-pad=sp][data-d="1"]') if p.evaluate("SP.seq[0]")!=1 else p.click('[data-pad=sp][data-d="2"]')
            p.clock.run_for(500)
        p.wait_for_function("document.querySelector('#spbox').textContent.includes('Kết thúc')")
        p.evaluate("location.hash='#/l/3'"); p.wait_for_selector("[data-act=ise]"); p.click('[data-act=ise][data-k="1"]'); p.click("[data-act=isestop]")
        p.evaluate("location.hash='#/l/4'"); p.wait_for_selector("[data-act=ncol]"); p.click('[data-act=ncol][data-k="pink"]'); p.click("[data-act=isestop]")
        p.evaluate("location.hash='#/l/10'"); p.wait_for_selector("[data-act=swgo]")
        for r in range(3):
            p.click(f'[data-act=swgo][data-r="{r}"]')
            tgt = p.evaluate("SW.target")
            p.clock.run_for(1500)
            for x in tgt: p.click(f'[data-sw="{x}"]')
        p.wait_for_function("document.querySelector('#swbox').textContent.includes('chi phí chuyển')")
        p.evaluate("location.hash='#/l/6'"); p.wait_for_selector("[data-au]"); p.check('[data-au="0"]'); p.check('[data-au="2"]'); assert p.locator(".aures>div").count() == 2
        p.evaluate("location.hash='#/l/12'"); p.wait_for_selector("[data-act=iiex]"); p.click('[data-act=iiex][data-i="1"]'); p.click("[data-act=iiadd]"); assert p.locator(".iil li").count() == 1
        p.evaluate("location.hash='#/l/18'"); p.wait_for_selector("#wake"); p.fill("#wake", "07:00"); assert "23:45" in p.inner_text("#slout"), p.inner_text("#slout")
        p.evaluate("location.hash='#/l/20'"); p.wait_for_selector("#brgo"); p.click("#brgo"); p.clock.run_for(10500); p.click("#brgo")
        p.evaluate("location.hash='#/l/23'"); p.wait_for_selector(".myth");
        for i in range(8): p.click(f'[data-act=my][data-i="{i}"][data-v="{1 if p.evaluate(f"MYTHS[{i}][1]") else 0}"]')
        assert "Đúng 8/8" in p.inner_text("#myscore")
        p.click("[data-act=meex]"); assert "Phòng ký túc xá" in p.inner_text("#meout")
        ovf(p, "lesson23-filled")
        # phòng luyện
        p.evaluate("location.hash='#/lab'"); p.wait_for_selector(".tgrid"); ovf(p, "lab")
        if p.locator("[data-act=ack]").count(): p.click("[data-act=ack]")
        def start(t):
            p.click(f'[data-act=tgo][data-t="{t}"]'); p.wait_for_selector("[data-act=trun]"); ovf(p, f"intro-{t}"); p.click("[data-act=trun]"); p.clock.run_for(2500)
        def done():
            p.wait_for_selector(".tres"); r = p.inner_text(".tres"); ovf(p, "result"); p.click(".tres [data-act=tabort]"); return r
        def sart():
            start("sart")
            for i in range(90):
                p.clock.run_for(60)
                d = p.evaluate("T && T.d && T.d.seq[T.d.i]")
                if d != 3: p.keyboard.press("Space")
                p.clock.run_for(1095)
            return done()
        def flank():
            start("flank")
            for _ in range(400):
                if p.locator(".tres").count(): break
                p.clock.run_for(360)
                if p.evaluate("!!(T && T.d && T.d.cur)"):
                    s = p.evaluate("T.d.cur.dir"); p.clock.run_for(300); p.keyboard.press("ArrowLeft" if s == "L" else "ArrowRight")
            return done()
        def sub7():
            start("sub7")
            for _ in range(25):
                e = p.evaluate("T.d.exp"); p.fill("#s7i", str(e)); p.keyboard.press("Enter"); p.clock.run_for(3000)
            p.clock.run_for(20000); return done()
        def span():
            start("span")
            for k in range(8):
                p.clock.run_for(700 + 7000 + 100)
                seq = p.evaluate("T.d.seq.join('')")
                for d in seq: p.keyboard.press(d)
                p.clock.run_for(1200)
            return done()
        def read():
            start("read")
            for j in range(2):
                p.wait_for_selector("[data-act=rdq]"); p.clock.run_for(20000); p.click("[data-act=rdq]")
                for i in range(3):
                    a = p.evaluate(f"T.d.cur[{i}].q[2]"); p.click(f'[data-rq="{i}"][data-o="{a}"]')
                p.clock.run_for(700)
            return done()
        R = {}
        for f in (sart, flank, sub7, span, read): R[f.__name__] = [f(), f()]
        for k, v in R.items(): print(width, k, v[1].replace("\n", " | ")[:200])
        mx = p.evaluate("realMax()"); print("maxLevel", mx); assert mx == 2
        # cấp 2 → mở cấp 3
        p.click('[data-lv="2"]'); p.wait_for_selector('.lv.on[data-lv="2"]')
        print("L2 span:", span().replace("\n", " | ")[:160]); print("maxLevel", p.evaluate("realMax()"))
        # luyện tự do cấp 8 (âm thanh đầy đủ, giọng đọc)
        p.check("#free"); p.wait_for_selector('[data-lv="8"]:not([disabled])'); p.click('[data-lv="8"]')
        p.click("[data-act=lvprev]"); p.clock.run_for(9000)
        start("span"); p.clock.run_for(20000); n = p.evaluate("AU.nodes.length"); print("nodes cấp 8:", n, "timers", p.evaluate("AU.timers.length")); p.click("[data-act=tabort]")
        p.uncheck("#free")
        # phiên tập trung
        p.evaluate("location.hash='#/mix'"); p.wait_for_selector("[data-fp]"); ovf(p, "mix")
        p.click('[data-fp="custom"]'); p.wait_for_selector(".mixer"); ovf(p, "mix-custom")
        p.click('[data-fp="cafe"]'); p.click('[data-fm="15"]'); p.fill("#fstask", "Làm đề 3"); p.click("[data-act=fsgo]")
        p.wait_for_selector("#fsr"); ovf(p, "mix-run"); p.click("[data-act=fspull]"); p.keyboard.press("Space")
        p.click("[data-act=fspause]"); p.clock.run_for(5000); p.click("[data-act=fspause]")
        p.clock.run_for(15 * 60000 + 2000); p.wait_for_selector("[data-star]"); p.click('[data-star="4"]'); p.click("[data-act=fssave]")
        p.wait_for_selector('[data-act=fsbreak][data-m="5"]'); p.click('[data-act=fsbreak][data-m="5"]'); p.clock.run_for(5 * 60000 + 1000); p.wait_for_selector("[data-act=fsgo]")
        f = p.evaluate("FOC()"); print("focus", f); assert f[0]["n"] == 2 and f[0]["r"] == 4 and f[0]["min"] == 15
        # lộ trình + tiến độ
        p.evaluate("location.hash='#/plan'"); p.wait_for_selector("[data-act=plstart]"); p.click("[data-act=plstart]"); p.click('[data-act=pldone][data-d="1"]'); p.click('[data-act=pldone][data-d="2"]'); ovf(p, "plan")
        assert p.evaluate("nPl()") == 2
        p.evaluate("location.hash='#/log'"); p.wait_for_selector(".chartsvg"); ovf(p, "log")
        for t in ["sart", "flank", "sub7", "span", "read"]: p.click(f'[data-lt="{t}"]'); assert p.locator("#chart svg").count() == 1
        p.screenshot(path=f"/tmp/tt_log_{width}.png", full_page=True)
        p.evaluate("location.hash='#/lab'"); p.wait_for_selector(".tgrid"); p.screenshot(path=f"/tmp/tt_lab_{width}.png", full_page=True)
        p.evaluate("location.hash='#/'"); p.wait_for_selector(".hero"); p.screenshot(path=f"/tmp/tt_home_{width}.png")
        print("keys", sorted(k for k in p.evaluate("Object.keys(localStorage)")))
        b.close()
for w in (1280, 390):
    run(w)
print("ERRORS:", len(errs)); [print(" ", e) for e in errs[:40]]
