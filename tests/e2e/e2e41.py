import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots"); os.makedirs(OUT, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8799","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,24,17,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8799/")
        log={f"2026-12-{d}":{"kalkan":"temiz"} for d in range(10,19)}
        free={"on":{"kalkan":True},"cfg":{"kalkan":{"start":"2026-12-10","alias":"Kalkan"}},"log":log,"urges":[],"pinHash":None,"xpGiven":{},"initDone":True}
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":5000,"gold":10,"free":free,"meta":{"lastRoll":"2026-12-24"},"tasks":[
            {"id":"o1","title":"Kargo","icon":"📦","cat":"ev","diff":1,"type":"once","date":"2026-12-28","createdAt":"2026-12-15"},
            {"id":"w1","title":"Toplantı","icon":"🤝","cat":"takim","diff":2,"type":"weekly","days":[0],"createdAt":"2026-12-10"}],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=gorev]")
        await pg.click("[data-a=task-did][data-id=o1]"); await pg.click("#sheet [data-a=tog][data-k=vague]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/vague1.png")
        await pg.click("#sheet [data-a=task-did-vague][data-v=week]"); await pg.wait_for_timeout(1200)
        while await pg.locator(".levelup").count(): await pg.click(".levelup"); await pg.wait_for_timeout(300)
        await pg.click("[data-a=task-menu][data-id=w1]"); await pg.click("#sheet [data-a=task-did]"); await pg.click("#sheet [data-a=tog][data-k=vague]"); await pg.click("#sheet [data-a=task-did-vague][data-v=lastweek]"); await pg.wait_for_timeout(500)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        T={t["id"]:t for t in s["tasks"]}
        print("o1:", T["o1"].get("doneAt"), "loose:", [(x["id"],x["when"],x["xp"]) for x in s["looseDone"]], "comps:", {k:v for k,v in s.get("completions",{}).items() if v})
        await pg.click("[data-tab=fit]"); await pg.click("[data-v=ozgurluk] >> nth=0"); await pg.wait_for_timeout(300)
        await pg.click("[data-a=free-unknown-all]"); await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("unknown days:", sorted(k for k,v in s["free"]["log"].items() if v.get("unknown")))
        await pg.screenshot(path=OUT+"/vague2.png", full_page=True)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(200)
        print("yesterday card:", await pg.locator("text=Dünün girişi eksik").count())
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
