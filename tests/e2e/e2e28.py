import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8798","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,9,15,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8798/")
        T=lambda i,t,**k:{"id":i,"title":t,"icon":"📌","cat":"kisisel","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01",**k}
        st={"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark","checklistDone":1},"xp":300,
            "tasks":[T("a","Kitap oku"),T("b","Spor",type="weekly",days=[4]),T("c","Kapak tasarımı",type="once",date="2026-12-12",due="2026-12-20"),T("d","Mail at",type="once",date="2026-12-09",min=15),T("e","Rapor yaz",type="once",date="2026-12-07",min=90)],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=gorev]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=task-menu][data-id=c]"); await pg.wait_for_timeout(150); await pg.screenshot(path=OUT+"/s4/d1.png")
        await pg.click("[data-a=task-move][data-v='2026-12-09']"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=task-menu][data-id=b]"); await pg.click("[data-a=task-pickday]"); await pg.wait_for_timeout(150); await pg.screenshot(path=OUT+"/s4/d2.png")
        await pg.click("[data-a=task-move][data-v='2026-12-10']"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=ptab][data-v=hafta]"); await pg.click("[data-a=pday][data-k='2026-12-10']"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/s4/d3.png", full_page=True)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=plan-reorder]"); await pg.wait_for_timeout(150)
        await pg.click("[data-a=ro-mv][data-i='2'][data-v='-1']"); await pg.click("[data-a=ro-mv][data-i='1'][data-v='-1']"); await pg.screenshot(path=OUT+"/s4/d4.png")
        await pg.click("[data-a=ro-save]"); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT+"/s4/d5.png", full_page=True)
        await pg.click("[data-a=plan-repair] >> nth=0"); await pg.wait_for_timeout(200)
        sel = pg.locator("select.mvsel").first
        await sel.select_option(index=3); await pg.screenshot(path=OUT+"/s4/d6.png")
        await pg.click("[data-a=repair-apply]"); await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print([(t["title"], t.get("date")) for t in s["tasks"] if t["type"]=="once"], s.get("extras"), s.get("manualOrder"), "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
