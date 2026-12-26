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
        log={f"2026-12-{d}":{"kalkan":"temiz","sosyal":60} for d in range(10,23)}  # 23 (dün) boş
        free={"on":{"kalkan":True,"sosyal":True},"cfg":{"kalkan":{"start":"2026-12-10","alias":"Kalkan"},"sosyal":{"start":"2026-12-10","goalMin":60}},"log":log,
              "urges":[{"t":1766500000000,"day":"2026-12-22","tracker":"kalkan","feeling":"stresli","place":"ev","resisted":True,"alts":[]}],"pinHash":None,"xpGiven":{},"initDone":True}
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":100,"gold":10,"free":free,"tasks":[],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        print("today card yesterday:", await pg.locator("text=Dünün girişi eksik").count())
        await pg.click("[data-tab=fit]"); await pg.click("[data-v=ozgurluk] >> nth=0"); await pg.wait_for_timeout(300)
        def cur(): return pg.locator(".px-font >> nth=0")
        txt = await pg.inner_text("#app"); print("before has 14 temiz?:", "Girilmedi" in txt)
        await pg.screenshot(path=OUT+"/fr1.png", full_page=True)
        # dünü kayma gir
        await pg.click("#app [data-a=free-checkin][data-k='2026-12-23']"); await pg.wait_for_timeout(200)
        await pg.click("#sheet [data-k=kal][data-v=kayma]") if await pg.locator("#sheet [data-k=kal][data-v=kayma]").count() else await pg.click("#sheet >> text=Kaydım")
        await pg.click("#sheet [data-k=soc] >> nth=1"); await pg.click("#sheet [data-a=free-save]"); await pg.wait_for_timeout(1200)
        while await pg.locator(".levelup").count(): await pg.click(".levelup"); await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("23:", s["free"]["log"].get("2026-12-23"))
        # 22'deki SOS düzelt
        await pg.click("#app [data-a=free-checkin][data-k='2026-12-22']"); await pg.wait_for_timeout(200)
        await pg.click("#sheet [data-a=urge-fix]"); await pg.wait_for_timeout(200)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("urge resisted:", s["free"]["urges"][0]["resisted"])
        await pg.click("#sheet [data-a=close-sheet]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/fr2.png", full_page=True)
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
