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
        await pg.clock.install(time=datetime.datetime(2027,1,4,7,30,tzinfo=datetime.timezone.utc))  # pazartesi 10:30
        await pg.goto("http://localhost:8799/")
        energy={f"2026-12-{20+i}":{"sabah":{"v":2,"h":9},"aksam":{"v":5,"h":20}} for i in range(6)}
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":50,"energy":energy,"tasks":[
            {"id":"a","title":"A","cat":"ev","diff":1,"type":"daily","days":[],"createdAt":"2026-12-01"}],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        print("challenge card:", await pg.locator("text=Haftalık meydan okuma").count(), "energy card:", await pg.locator("[data-a=energy]").count())
        await pg.click("[data-a=energy][data-v='4']"); await pg.wait_for_timeout(200)
        print("energy card after:", await pg.locator("[data-a=energy]").count())
        await pg.screenshot(path=OUT+"/g1.png", full_page=True)
        await pg.click("[data-tab=me]"); await pg.click("[data-a=go-report] >> nth=0"); await pg.wait_for_timeout(300)
        txt = await pg.inner_text("body")
        print("peak insight:", "20:00" in txt or "18:00–21:00" in txt, "| ch in report:", "Haftalık meydan okuma" in txt)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print(list(s["challenges"].values())[0], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
