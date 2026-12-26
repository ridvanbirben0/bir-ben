import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8788","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,13,16,30,tzinfo=datetime.timezone.utc))  # Pazar 19:30
        await pg.goto("http://localhost:8788/")
        T=lambda i,t:{"id":i,"title":t,"icon":"📘","cat":"ders","diff":2,"type":"daily","days":[],"createdAt":"2026-11-25"}
        days=[f"2026-12-{d:02d}" for d in range(7,14)]
        comp={k:{"a":20,"b":20,**({"c":20} if i%2==0 else {})} for i,k in enumerate(days)}
        comp.update({f"2026-12-0{d}":{"a":20} for d in range(1,7)})
        bed=lambda k,h,m: int(datetime.datetime.fromisoformat(k+f"T{h:02d}:{m:02d}:00+03:00").timestamp()*1000)
        sl={k:{"bed":bed(k,0,40)-3600_000*0,"wake":bed(k,8,10),"src":"buton","q":""} for k in days[:5]}
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-11-25","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},
              "tasks":[T("a","Kitap"),T("b","İngilizce"),T("c","Proje")],"completions":comp,"xp":900,
              "fitness":{"tests":[],"program":None,"sessions":[{"date":"2026-12-08","name":"A","sets":10,"xp":60},{"date":"2026-12-10","name":"B","sets":10,"xp":60}],"active":None,"runs":[{"id":"r","date":"2026-12-12","km":6.2,"min":36,"src":"elle","xp":65}]},
              "health":{"sleep":{"log":sl,"cur":None,"xpGiven":{}},"meds":[],"medLog":{}},
              "wallet":{"income":[],"fixed":[],"debts":[],"wishes":[],"paid":{},"logXp":{},"tx":[{"id":"x","kind":"gider","amount":250,"cat":"yemek","date":"2026-12-09"},{"id":"y","kind":"gider","amount":120,"cat":"ulasim","date":"2026-12-11"},{"id":"z","kind":"gider","amount":500,"cat":"yemek","date":"2026-12-02"}]},
              "free":{"on":{"sigara":True,"kalkan":True},"cfg":{"sigara":{"perDay":12,"mode":"kademeli","pack":95,"start":"2026-12-01"},"kalkan":{"alias":"Kalkan","start":"2026-12-01"}},"log":{**{k:{"sigara":8,"kalkan":"temiz"} for k in days[:6]},"2026-12-03":{"sigara":11,"kalkan":"temiz"}},"urges":[],"xpGiven":{},"initDone":True},
              "projects":{"list":[{"id":"p","name":"Çiğdem EP","icon":"🎤","type":"muzik","status":"aktif","items":[],"log":[{"date":"2026-12-09","min":120,"note":""},{"date":"2026-12-12","min":60,"note":""}],"weeklyMin":240}],"wishes":[],"presetDone":True},
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"wants":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(500)
        card = await pg.locator("[data-a=go-report]").count()
        await pg.click("[data-a=go-report] >> nth=0"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/r1.png", full_page=True)
        await pg.fill("[data-rv=win]", "EP'ye 3 saat ayırdım"); await pg.fill("[data-rv=focus]", "00:30'dan önce yatmak")
        await pg.click("[data-a=rep-save]"); await pg.wait_for_timeout(400)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(200)
        await pg.clock.fast_forward(26*3600*1000); await pg.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(300)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/r2.png")
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("card", card, s["reviews"], s["xp"], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
