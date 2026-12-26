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
        await pg.clock.install(time=datetime.datetime(2026,12,31,7,30,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8799/")
        log=[{"k":"2026-12-2"+str(i),"cat":"proje","est":45,"act":90} for i in range(4)]
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":50,"durLog":log,"tasks":[
            {"id":"p1","title":"Beat yap","cat":"proje","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01"},
            {"id":"d1","title":"Ödev","cat":"ders","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01"}],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.click("[data-a=plan-why]"); await pg.wait_for_timeout(300); print("learned shown:", "geçmiş kayıtlarına göre" in await pg.inner_text("#sheet")); await pg.click("#sheet [data-a=close-sheet]")
        await pg.click("[data-a=toggle][data-id=d1]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/dur1.png")
        await pg.click("#undo-bar [data-a=dur-log] >> nth=2"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=plan-why]") if await pg.locator("[data-a=plan-why]").count() else None
        await pg.wait_for_timeout(300)
        txt = await pg.inner_text("body")
        print("learned shown:", "geçmiş kayıtlarına göre" in txt)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1')).durLog.length")
        print("log", s, "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
