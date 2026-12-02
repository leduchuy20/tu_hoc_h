# Test Playwright (headless). Chạy: từ thư mục CHA của goc_tu_hoc, `python -m http.server 8765`, rồi `python _src/tests/t_ic3.py` (cần `pip install playwright && playwright install chromium`).
import asyncio, json
from playwright.async_api import async_playwright
U="http://localhost:8765/goc_tu_hoc/ic3/ic3.html"
async def answer(pg,q):
    t=q["type"]
    if t=="one": await pg.click(f'#qa [data-o="{q["a"]}"]')
    elif t=="multi":
        for a in q["a"]: await pg.click(f'#qa [data-o="{a}"]')
    elif t=="yn":
        for k,it in enumerate(q["it"]): await pg.click(f'#qa [data-y="{k}"][data-l="{it[1]}"]')
    elif t=="match":
        for k,m in enumerate(q["m"]):
            await pg.click(f'#qa [data-mo="{k}"]')
            await pg.evaluate("([k,v])=>[...document.querySelectorAll('#qa [data-mp]')].find(b=>b.dataset.mp==k&&b.dataset.v===v).click()", [str(k), m[1]])
    elif t=="hot": await pg.click(f'#qa [data-z="{q["a"]}"]')
async def run(w):
    errs=[]; res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":w,"height":900})
        pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("console",lambda m: m.type=="error" and "403" not in m.text and errs.append(m.text))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.goto(U); await pg.evaluate("localStorage.clear(); localStorage.setItem('ic3:best', JSON.stringify({ts:1,n:10,ok:5,pct:50,sec:9}))"); await pg.reload(); await pg.wait_for_timeout(300)
        res["migrated"]=await pg.evaluate("localStorage.getItem('ic3:best:bs')")
        ov=lambda: pg.evaluate("document.documentElement.scrollWidth>innerWidth+1")
        res["landing_ov"]=await ov(); await pg.screenshot(path=f"/tmp/b_land_{w}.png",full_page=True)
        for k in ("bs","t1","t2","t3","t4","t5","t6"):
            await pg.goto(U+f"#/{k}"); await pg.wait_for_timeout(150); res[k+"_home_ov"]=await ov()
            if w==390: await pg.screenshot(path=f"/tmp/b_{k}home_{w}.png",full_page=True)
            await pg.goto(U+f"#/{k}/hoc/all"); await pg.wait_for_timeout(150)
            n=await pg.evaluate("PR.ids.length"); ok=0; first=await pg.evaluate("PR.ids[0]")
            for i in range(n):
                q=await pg.evaluate("BYID[PR.ids[PR.i]]"); await answer(pg,q)
                if await ov(): res.setdefault("ov_q",[]).append(q["id"])
                await pg.click('[data-act=check]')
                if "Chính xác" in await pg.inner_text("#fb"): ok+=1
                else: print("NOT OK",q["id"])
                if w==390 and q["id"] in ("iigslides","iigculture"): await pg.screenshot(path=f"/tmp/b_{q['id']}_{w}.png",full_page=True)
                await pg.click('[data-act=next]')
            res[k+"_practice"]=f"{ok}/{n} first={first}"
        res["sum"]=await pg.evaluate("localStorage.getItem('ic3:sum')"); res["setdone"]=await pg.evaluate("localStorage.getItem('ic3:setdone')")
        # wrong in t3 → sai pool only t3
        await pg.goto(U+"#/t3"); await pg.wait_for_timeout(100); await pg.goto(U+"#/t3/hoc/all"); await pg.wait_for_timeout(100)
        q=await pg.evaluate("BYID[PR.ids[PR.i]]"); await pg.click(f'#qa [data-o="{(q["a"]+1)%4}"]'); await pg.click('[data-act=check]')
        await pg.goto(U+"#/t3/hoc/sai"); await pg.wait_for_timeout(100); res["t3_sai"]=await pg.evaluate("PR.ids")
        await pg.goto(U+"#/bs/hoc/sai"); await pg.wait_for_timeout(100); res["bs_sai"]=await pg.evaluate("PR.ids.length")
        # exams
        await pg.goto(U+"#/t3/thi"); await pg.wait_for_timeout(100); await pg.click('[data-act=exstart]')
        res["t3_exam"]=await pg.evaluate("EX.set+':'+EX.ids.length+':'+EX.ids[0]+':'+EX.lim")
        await pg.goto(U+"#/bs/thi"); await pg.wait_for_timeout(100); res["bs_thi_warn"]=await pg.is_visible(".warn")
        await pg.click('.card [data-n="15"]'); await pg.click('.card [data-min="0"]'); await pg.click('[data-act=exstart]')
        res["bs_exam"]=await pg.evaluate("EX.set+':'+EX.ids.length+':'+EX.ids.every(id=>!BYID[id].t3)")
        for i in range(15):
            q=await pg.evaluate("BYID[EX.ids[EX.i]]")
            if q["type"]=="one": await pg.click(f'#qa [data-o="{q["a"]}"]')
            if i<14: await pg.click('[data-act=exnext]')
        res["exam_ov"]=await ov()
        await pg.click('[data-act=exsubmit]'); await pg.wait_for_timeout(200)
        res["bs_result"]=await pg.inner_text("h1"); res["best_bs"]=await pg.evaluate("JSON.parse(localStorage.getItem('ic3:best:bs')).pct"); res["best_t3"]=await pg.evaluate("localStorage.getItem('ic3:best:t3')")
        # review
        await pg.goto(U+"#/t3/xem"); res["t3_xem"]=await pg.inner_text("main p.muted.small")
        await pg.goto(U+"#/t4/xem"); res["t4_xem"]=await pg.inner_text("main p.muted.small")
        await pg.goto(U+"#/t4/thi"); await pg.wait_for_timeout(100); res["t4_setup_ord"]=await pg.is_visible('[data-ord="keep"]')
        await pg.goto(U+"#/bs/xem"); res["bs_xem"]=await pg.inner_text("main p.muted.small")
        await pg.click('[data-xs="lv2"]'); res["bs_xem_lv2"]=await pg.inner_text("main p.muted.small")
        # old link
        await pg.goto(U+"#/hoc/hw"); await pg.wait_for_timeout(200); res["oldlink"]=await pg.evaluate("location.hash+' '+PR.set+' '+PR.key")
        await pg.goto(U+"#/ly-thuyet"); res["notes_ov"]=await ov()
        await pg.goto("http://localhost:8765/goc_tu_hoc/index.html"); await pg.wait_for_timeout(500)
        res["hub"]=await pg.evaluate("JSON.stringify(COURSES.find(x=>x.id==='ic3').read())")
        res["hub_links"]=await pg.evaluate("[...document.querySelectorAll('a')].map(a=>a.getAttribute('href')).filter(h=>h&&h.includes('ic3.html')).slice(0,4)")
        await b.close()
    res["errs"]=errs; print(w, json.dumps(res,ensure_ascii=False,indent=1))
for w in (1280,390): asyncio.run(run(w))
