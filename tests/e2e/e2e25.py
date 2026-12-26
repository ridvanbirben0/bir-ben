import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8795","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,9,15,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8795/")
        T=lambda i,t:{"id":i,"title":t,"icon":"📌","cat":"kisisel","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01"}
        st={"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark","checklistDone":1},"xp":300,
            "tasks":[T("a","Kitap oku"),T("b","Hedef dışı zor iş")],"completions":{f"2026-12-0{d}":{"a":20} for d in range(1,9)},
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(400)
        before = await pg.locator(".chip").first.inner_text()
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=gorev]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=edit-task][data-id=b]"); await pg.click("[data-a=del-task]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/del.png")
        await pg.click("[data-a=del-do][data-v=all]"); await pg.wait_for_timeout(300)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(300)
        after = await pg.locator(".chip").first.inner_text()
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("streak before:", before, "after:", after, [(t["id"], t.get("deletedAt")) for t in s["tasks"]], "xp", s["xp"], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
