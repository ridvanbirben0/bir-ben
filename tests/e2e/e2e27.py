import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8797","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,9,15,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8797/")
        T=lambda i,t,ic:{"id":i,"title":t,"icon":ic,"cat":"ders","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01"}
        st={"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark","checklistDone":1},"xp":300,
            "tasks":[T("a","45 dk odaklı ders çalış","📚"),T("b","2 litre su iç","💧"),T("c","10 sayfa kitap oku","📖")],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT+"/s4/m1.png", full_page=True)
        await pg.click("[data-a=task-menu][data-id=a]"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/s4/m2.png")
        await pg.click("[data-a=task-del-quick]"); await pg.click("[data-a=del-do][data-v=all]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=task-menu][data-id=b]"); await pg.click("[data-a=task-skip]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=add-task] >> nth=0"); await pg.fill("[data-in=title]", "kargo gönder"); await pg.click("[data-a=save-task]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/m3.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print([(t["title"], t["type"], t.get("date"), t.get("deletedAt")) for t in s["tasks"]], s.get("skips"), "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
