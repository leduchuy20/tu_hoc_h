# Test Playwright (headless). Chạy: từ thư mục CHA của goc_tu_hoc, `python -m http.server 8765`, rồi `python _src/tests/t_hub_tap_trung.py` (cần `pip install playwright && playwright install chromium`).
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for w in (1280,390):
        p=b.new_page(viewport={"width":w,"height":900}); errs=[]; p.on("pageerror",lambda e:errs.append(str(e))); p.on("console",lambda m:m.type=="error" and errs.append(m.text))
        p.goto("http://localhost:8765/goc_tu_hoc/index.html"); p.evaluate("""localStorage.clear();localStorage.setItem('ttn:quiz',JSON.stringify({0:100,1:75,2:50}));localStorage.setItem('ttn:lab',JSON.stringify({runs:[{t:'span',l:1,s:90},{t:'span',l:1,s:92},{t:'span',l:2,s:88,rel:.97}]}));localStorage.setItem('ttn:focus',JSON.stringify([{min:25},{min:15}]));localStorage.setItem('ttn:plan',JSON.stringify({start:'2026-11-30',done:{1:1,2:2}}))""")
        p.reload(); p.wait_for_timeout(800)
        txt=p.inner_text("body"); i=txt.find("Tập trung giữa tiếng ồn"); print(w, i>=0, txt[i:i+420].replace("\n"," | ") if i>=0 else "")
        sw=p.evaluate("[document.documentElement.scrollWidth,innerWidth]"); print("overflow",sw, "errs",errs)
        a=p.locator('a[href*="tap_trung/tap_trung.html"]'); print("links",a.count())
    b.close()
