import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8778","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,9,21,10,tzinfo=datetime.timezone.utc))  # 00:10 TR, 10 Ara
        await pg.goto("http://localhost:8778/")
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},"tasks":[],
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"wants":[],"peak":"aksam","injuries":{},"chores":[],"bed":"00:00","wake":"08:00","sleepGoal":8}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(400)
        await pg.screenshot(path=OUT+"/s4/h1.png", full_page=True)
        await pg.click("[data-a=sleep-start] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.clock.fast_forward(8*3600*1000)   # 08:10
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT+"/s4/h2.png")
        await pg.click("[data-a=sleep-wake]"); await pg.wait_for_timeout(300)
        await pg.click("[data-a=seg][data-k=q][data-v=iyi]")
        await pg.screenshot(path=OUT+"/s4/h3.png")
        await pg.click("[data-a=sleep-q-save]"); await pg.wait_for_timeout(300)
        await pg.click("[data-tab=fit]"); await pg.click("[data-a=ftab][data-v=uyku]"); await pg.wait_for_timeout(300)
        await pg.fill("[data-calc]", "07:30"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/h4.png", full_page=True)
        # ilaç
        await pg.click("[data-a=ftab][data-v=ilac]"); await pg.click("[data-a=med-new] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.fill("[data-in=name]", "d vitamini"); await pg.fill("[data-in=dose]", "1 tablet")
        await pg.click("[data-a=seg][data-k=n][data-v='2']"); await pg.wait_for_timeout(100)
        await pg.fill("[data-in=t0]", "08:00"); await pg.fill("[data-in=t1]", "20:00")
        await pg.click("[data-a=seg][data-k=note][data-v='Tok karnına']")
        await pg.screenshot(path=OUT+"/s4/h5.png")
        await pg.click("[data-a=med-save]"); await pg.wait_for_timeout(300)
        await pg.click("[data-a=med-take] >> nth=0"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/h6.png", full_page=True)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/h7.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        h = s["health"]; k = list(h["sleep"]["log"].keys())
        print("sleep", k, h["sleep"]["xpGiven"], h["sleep"]["log"][k[0]]["q"], "meds", [(m["name"],m["times"]) for m in h["meds"]], "medLog", h["medLog"], "xp", s["xp"], "beden", s["statXp"]["beden"], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
