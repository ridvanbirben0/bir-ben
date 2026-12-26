import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots"); os.makedirs(OUT, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8800","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
T=lambda i,t,ic,c,**k: {"id":i,"title":t,"icon":ic,"cat":c,"diff":k.pop("diff",2),"type":"daily","days":[],"createdAt":"2026-12-01",**k}
def state(theme, school):
    tasks=[T("su","2 litre su iç","💧","saglik",diff=1),T("kit","10 sayfa kitap oku","📖","kisisel",diff=1),T("ep","EP: Parça 3 mix","🎵","proje",diff=3),{**T("krg","Kargo gönder","📦","ev",diff=1),"type":"once","date":"2026-12-28","due":"2026-12-28","time":"17:00"}]
    comp={f"2026-12-{d}":{"su":10,"kit":10,"ep":30} for d in range(18,28)}; comp["2026-12-28"]={"su":10}
    return {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"theme":theme,"checklistDone":1,"seenVersion":"9.9"},"xp":1450,"gold":180,"tasks":tasks,"completions":comp,"meta":{"lastRoll":"2026-12-28"},"school":school,
      "free":{"on":{"sosyal":True},"cfg":{"sosyal":{"start":"2026-12-10","goalMin":60}},"log":{},"urges":[],"xpGiven":{},"initDone":True},
      "me":{"done":True,"cls":"S","density":"orta","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
c=lambda i,n,sl: {"id":i,"code":i,"name":n,"slots":[{"d":0,"s":s,"e":e,"room":"F1 Blok Z-3"} for s,e in sl],"attend":True}
SC={"courses":[c("EED","Electromagnetic Theory",[("13:00","14:40"),("16:10","17:30")])],"exams":[{"id":"x1","courseId":"EED","kind":"final","date":"2027-01-08","time":"09:00"}],"att":{},"term":{"start":"2026-09-28","end":"2026-12-31","holidays":[]}}

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,is_mobile=True,has_touch=True,timezone_id="Europe/Istanbul")
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append((e.stack or str(e))[:700]))
        await pg.clock.install(time=datetime.datetime(2026,12,28,13,20,tzinfo=datetime.timezone.utc))  # 16:20: ders ani
        st=state("dark",SC); st["prefs"]["lat"]=38.419; st["prefs"]["lon"]=27.129
        st["fitness"]={"tests":[],"sessions":[],"active":None,"runGoal":20,"runs":[{"id":"r1","date":"2026-12-28","km":5.4,"min":32}],"program":{"v":3,"createdAt":1764579600000,"goal":"kas","level":1,"days":[0,2,4],"next":0,"minutes":45,"injuries":{},"workouts":[{"id":"w0","name":"Tüm vücut A","exercises":[{"key":"goblet","sets":3,"repMin":8,"repMax":12,"weight":17,"rest":90}]}]}}
        st["health"]={"sleep":{"log":{"2026-12-28":{"bed":1798407000000,"wake":1798432200000,"src":"buton","q":""}},"cur":None,"xpGiven":{}},"meds":[{"id":"m1","name":"D vitamini","times":["16:00"],"days":[],"start":"2026-12-01"}],"medLog":{}}
        st["ibadet"]={"on":True,"notify":False,"track":True,"log":{}}; st["free"]["pinHash"]="x"; st["pet"]={"type":"kedi","name":"Boncuk","color":"turuncu","born":"2026-11-10"}
        await pg.goto("http://localhost:8800/"); await pg.evaluate("s=>localStorage.setItem('birben-v1',s)",json.dumps(st)); await pg.reload(); await pg.wait_for_timeout(1200)
        shot=lambda n: pg.screenshot(path=f"{OUT}/v3_x_{n}.png",full_page=True)
        await shot("ders"); print("E", errs, len(await pg.inner_text("body"))); print(await pg.inner_text(".step", timeout=3000)); await pg.click(".step [data-a=att][data-v=gittim]"); await pg.wait_for_timeout(4000); await shot("adim")
        assert not await pg.locator(".step [data-a=att]").count()
        assert (await pg.inner_text(".step h2"))=="Kargo gönder"
        for _ in range(6):
            if await pg.locator(".step [data-a=start-workout]").count(): break
            await pg.click("[data-a=step-later]"); await pg.wait_for_timeout(350)
        await shot("antrenman"); await pg.click("[data-a=today-list]"); await pg.wait_for_timeout(500); await shot("liste")
        await pg.click("[data-tab=fit]"); await pg.wait_for_timeout(300); await shot("takip"); tx=await pg.inner_text("#app"); assert "Kilitli" in tx and "7,0 sa" in tx and "NaN" not in tx, tx
        await pg.click("[data-tab=me]"); await pg.click("[data-a=tour-start]"); await pg.wait_for_timeout(500)
        for n in range(7):
            await pg.screenshot(path=f"{OUT}/v3_x_tur{n}.png"); await pg.click("[data-a=tour-next]"); await pg.wait_for_timeout(500)
        print("ERR",errs); assert not errs; await b.close()
try: asyncio.run(main())
finally: srv.terminate()
