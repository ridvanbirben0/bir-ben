import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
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
        st={"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":300,"tasks":[
             {"id":"p1","title":"EP mix","cat":"proje","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01"}],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=OUT+"/s5/l0.png", full_page=True)
        await pg.click("[data-a=layout-open]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=layout-mini]"); await pg.wait_for_timeout(100)
        await pg.click("[data-a=layout-mode][data-id=sleep][data-v=fold]")
        await pg.click("[data-a=layout-mv][data-id=plan][data-v='-1']")
        await pg.click("[data-a=layout-mv][data-id=plan][data-v='-1']")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s5/l1.png")
        await pg.click("#sheet [data-a=close-sheet]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s5/l2.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1')).prefs.todayLayout")
        print(s["mini"], s["mode"], s["order"][:7], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
