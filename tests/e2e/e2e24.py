import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8794","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,10,9,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8794/"); await pg.wait_for_timeout(400)
        await pg.fill("[data-in=name]", "ahmet"); await pg.click("[data-a=onb-next]"); await pg.click("[data-a=onb-next]"); await pg.click("[data-a=onb-next]")
        await pg.click("[data-a=onb-finish]"); await pg.wait_for_timeout(1500)
        for i in range(11):
            await pg.screenshot(path=f"{OUT}/s4/tour{i}.png")
            if await pg.locator("[data-a=tour-next]").count(): await pg.click("[data-a=tour-next]"); await pg.wait_for_timeout(350)
            else: break
        await pg.click("[data-a=tour-test]"); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+"/s4/tourX.png")
        await pg.click("[data-a=pq-exit] >> nth=0"); await pg.wait_for_timeout(300)
        await pg.click("#tabbar .plus"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/s4/tourQ.png")
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("name", s["profile"]["name"], "school", len(s.get("school",{}).get("courses",[])), "projects", s.get("projects"), "tourDone", s["prefs"].get("tourDone"), "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
