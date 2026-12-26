import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots"); os.makedirs(OUT, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8799","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def lv(pg):
    await pg.wait_for_timeout(1200)
    while await pg.locator(".levelup").count(): await pg.click(".levelup"); await pg.wait_for_timeout(300)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,28,15,0,tzinfo=datetime.timezone.utc))  # pazartesi
        await pg.goto("http://localhost:8799/")
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":5000,"gold":10,"tasks":[],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.click("[data-tab=fit]"); await pg.click("[data-a=fit-setup]"); await pg.wait_for_timeout(200)
        await pg.click("#sheet [data-k=exp][data-v='0']"); await pg.click("#sheet [data-k=str][data-v='0']")
        await pg.click("#sheet [data-a=su-eq][data-v=pull]"); await pg.click("#sheet [data-a=su-eq][data-v=chair]")
        await pg.screenshot(path=OUT+"/sp1.png", full_page=False)
        for d in (0,2,4): await pg.click(f"#sheet [data-a=su-av][data-v='{d}']")
        await pg.click("#sheet [data-a=su-save]"); await lv(pg)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1')).fitness.program")
        for w in s["workouts"]: print(w["name"], [e["key"] for e in w["exercises"]])
        await pg.screenshot(path=OUT+"/sp2.png")
        await pg.click("#sheet [data-a=ex-info] >> nth=1"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/sp3.png", full_page=False)
        print("video link:", await pg.get_attribute("#sheet a[href*=youtube]", "href"))
        await pg.click("#sheet [data-a=close-sheet]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=start-workout]"); await pg.click("#sheet [data-a=pre-go]"); await pg.wait_for_timeout(200)
        await pg.click("#sheet [data-a=info-open] >> nth=0"); await pg.wait_for_timeout(100); await pg.click("#sheet [data-a=info-back] >> nth=0")
        n = await pg.locator("#sheet [data-a=set-done]").count()
        for i in range(n):
            await pg.locator("#sheet input[data-set$='.r']").nth(i).fill("12")
            await pg.locator("#sheet [data-a=set-done]").nth(i).click(); await pg.wait_for_timeout(50)
        UI = await pg.evaluate("1")
        await pg.evaluate("document.querySelector('#rest')?.remove()")
        await pg.click("#sheet [data-a=finish-workout]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/sp4.png", full_page=False)
        await pg.click("#sheet [data-a=ev-rate][data-v=kolay] >> nth=0")
        await pg.click("#sheet [data-a=ev-rate][data-v=yok] >> nth=1")
        await pg.click("#sheet [data-a=eval-save]"); await lv(pg)
        await pg.screenshot(path=OUT+"/sp5.png")
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1')).fitness")
        print("changes:", s["sessions"][-1]["changes"])
        print("w0 after:", [(e["key"], e.get("repMin"), e.get("repMax"), e.get("target")) for e in s["program"]["workouts"][0]["exercises"]])
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
