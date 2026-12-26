import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8791","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,14,6,30,tzinfo=datetime.timezone.utc))  # Pzt 09:30
        await pg.goto("http://localhost:8791/")
        T=lambda i,t,**k:{"id":i,"title":t,"icon":"📌","cat":"kisisel","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01",**k}
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},"xp":300,
              "tasks":[T("a","Kitap oku (20 sayfa)",diff=1),T("b","İngilizce kelime",diff=1,min=15),
                       T("c","Burs başvurusunu gönder",type="once",date="2026-12-12",diff=2),
                       T("d","Kulüp sunumunu hazırla",type="once",date="2026-12-15",diff=3,imp=True,min=120,cat="takim"),
                       T("e","Çamaşırları katla",type="once",date="2026-12-14",diff=1,min=15),
                       T("f","Market alışverişi",type="once",date="2026-12-13",diff=1,min=30),
                       T("g","EMT çıkmış sorular",type="once",date="2026-12-11",diff=3,min=120,cat="ders"),
                       T("h","Spotify playlist pitch yaz",type="once",date="2026-12-10",diff=2,min=60,cat="proje")],
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"wants":[],"peak":"aksam","injuries":{},"chores":[],"bed":"00:30","wake":"08:30"}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(600)
        await pg.screenshot(path=OUT+"/s4/pl1.png", full_page=True)
        await pg.click("[data-a=plan-why]"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/s4/pl2.png")
        await pg.click("button.icon-btn[data-a=close-sheet]")
        await pg.click("[data-a=plan-mode][data-v=saat]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/pl3.png", full_page=True)
        await pg.click("[data-a=plan-repair] >> nth=0"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/s4/pl4.png")
        await pg.click("[data-a=seg][data-k=dayCap][data-v='120']"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=repair-apply]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/pl5.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print([(t["title"], t.get("date")) for t in s["tasks"] if t["type"]=="once"], s["prefs"].get("dayCap"), "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
