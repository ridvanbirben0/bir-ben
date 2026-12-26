import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8784","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,10,9,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8784/")
        T=lambda i,t:{"id":i,"title":t,"icon":"📘","cat":"ders","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01"}
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},
              "tasks":[T("a","Kitap oku"),T("b","İngilizce"),T("c","Spor yap")],
              "completions":{"2026-12-09":{"a":20,"b":20}},"goldGiven":{"2026-12-09":{"a":10,"b":10}},"xp":40,"gold":20,
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"wants":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(400)
        await pg.click("[data-a=toggle][data-id=c]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/u1.png")
        x1 = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1')).xp")
        await pg.click("#undo-bar button"); await pg.wait_for_timeout(300)
        x2 = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1')).xp")
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=hafta]"); await pg.click("[data-a=pday][data-k='2026-12-09']"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/u2.png")
        await pg.click("[data-a=undo-task][data-id=b]"); await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("afterDone", x1, "afterUndo", x2, "final", s["xp"], s["completions"], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
