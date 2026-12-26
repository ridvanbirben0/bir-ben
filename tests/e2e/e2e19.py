import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8785","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def run(theme, hour, tag):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,10,hour,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8785/")
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":theme},"tasks":[],"xp":6000,
              "stats":{"workouts":12,"perfectDays":11,"bestStreak":31},"garage":{"vehicles":[{"id":"v","name":"Motor","type":"motor","km":100,"kmDate":"2026-12-01","items":[],"docs":[],"fuel":[],"log":[]}]},
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"wants":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(400)
        await pg.click("[data-a=pet-adopt]"); await pg.click("[data-a=seg][data-k=color][data-v=gri]"); await pg.fill("[data-in=name]", "pamuk")
        await pg.screenshot(path=f"{OUT}/s4/pet_{tag}1.png")
        await pg.click("[data-a=pet-save]"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=f"{OUT}/s4/pet_{tag}2.png", clip={"x":0,"y":0,"width":390,"height":330})
        await pg.click(".petbox"); await pg.click("[data-a=pet-pet]"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=f"{OUT}/s4/pet_{tag}3.png")
        await pg.click("button.icon-btn[data-a=close-sheet]"); await pg.click("[data-tab=me]"); await pg.click("[data-a=room-open]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f"{OUT}/s4/pet_{tag}4.png")
        lvl = await pg.evaluate("document.querySelector('.lv-badge')?.textContent")
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print(tag, s["pet"], "ERR", errs)
        await b.close()
async def main():
    await run("dark", 17, "d"); await run("light", 8, "l")
asyncio.run(main()); srv.terminate()
