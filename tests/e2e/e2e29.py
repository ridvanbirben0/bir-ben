import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8799","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def run(when, tag):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=when)
        await pg.goto("http://localhost:8799/")
        st={"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"theme":"dark","look":"klasik","checklistDone":1,"lat":38.419,"lon":27.129,"place":"İzmir"},"xp":300,"tasks":[],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1800)
        await pg.screenshot(path=f"{OUT}/s4/i_{tag}0.png")
        await pg.click("[data-a=wn-ok]"); await pg.wait_for_timeout(200)
        await pg.click("[data-tab=me]"); await pg.click("[data-a=go-ibadet]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=ib-on]"); await pg.click("[data-a=ib-track]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=f"{OUT}/s4/i_{tag}1.png", full_page=True)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(200)
        if await pg.locator("[data-a=ib-mark]").count(): await pg.click("[data-a=ib-mark] >> nth=0")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=f"{OUT}/s4/i_{tag}2.png")
        await pg.reload(); await pg.wait_for_timeout(1800)
        again = await pg.locator("[data-a=wn-ok]").count()
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print(tag, s["ibadet"], s["prefs"].get("seenVersion"), "popup again:", again, "ERR", errs)
        await b.close()
async def main():
    await run(datetime.datetime(2026,12,11,11,30,tzinfo=datetime.timezone.utc), "a")
    await run(datetime.datetime(2027,2,20,14,0,tzinfo=datetime.timezone.utc), "r")
asyncio.run(main()); srv.terminate()
