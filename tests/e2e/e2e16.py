import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8781","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,10,15,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8781/")
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},"tasks":[],
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"wants":[{"title":"Ahşap boyama"},{"title":"2. el pazarı"}],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(400)
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=proje]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/p1.png", full_page=True)
        await pg.click("[data-a=proj-preset]"); await pg.wait_for_timeout(300)
        # yeni proje: topluluk
        await pg.click("[data-a=proj-new] >> nth=0"); await pg.fill("[data-in=name]", "ieee deü"); await pg.click("[data-a=ptype][data-v=topluluk]")
        await pg.screenshot(path=OUT+"/s4/p2.png")
        await pg.click("[data-a=proj-save]"); await pg.wait_for_timeout(300)
        await pg.click("[data-a=item-new]"); await pg.fill("[data-in=title]", "sponsor maili at"); await pg.click("[data-a=item-save]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=proj-task]"); await pg.click("[data-a=dayt][data-k=days][data-v='1']"); await pg.fill("[data-in=title]", "IEEE DEÜ: haftalık toplantı"); await pg.click("[data-a=save-task]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/p3.png", full_page=True)
        await pg.click("[data-a=close-sheet]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=proj-open] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=item-next] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=proj-log]"); await pg.click("[data-a=seg][data-k=min][data-v='90']"); await pg.click("[data-a=log-save]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/p4.png", full_page=True)
        await pg.click("[data-a=close-sheet]"); await pg.click("[data-a=wish-done] >> nth=0"); await pg.wait_for_timeout(1300)
        await pg.screenshot(path=OUT+"/s4/p5.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        P = s["projects"]
        print([(p["name"], p["type"], [(i["title"], i["stage"]) for i in p["items"]], p["log"]) for p in P["list"]], [(w["title"], bool(w["done"])) for w in P["wishes"]], [(t["title"], t["project"] is not None) for t in s["tasks"]], "xp", s["xp"], "zanaat", s["statXp"]["zanaat"], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
