import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8793","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,16,14,0,tzinfo=datetime.timezone.utc))  # Çar 17:00
        await pg.goto("http://localhost:8793/")
        days=[f"2026-12-{d:02d}" for d in range(2,16)]
        bed=lambda k,h,m: int(datetime.datetime.fromisoformat(k+f"T{h:02d}:{m:02d}:00+03:00").timestamp()*1000)
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},"xp":300,
              "tasks":[{"id":"w1","title":"Ahşap boyama (15 dk)","icon":"🌱","cat":"kisisel","diff":2,"type":"weekly","days":[1,3,5],"createdAt":"2026-12-01"},
                       {"id":"w2","title":"2. el pazarı gezmek (sadece 5 dk)","icon":"🌱","cat":"kisisel","diff":2,"type":"weekly","days":[1,3,5],"createdAt":"2026-12-01"}],
              "completions":{"2026-12-02":{"w2":20},"2026-12-09":{"w2":20}},
              "free":{"on":{"sosyal":True},"cfg":{"sosyal":{"goalMin":60,"start":"2026-12-01"}},"log":{k:{"sosyal":95} for k in days},"urges":[],"xpGiven":{},"initDone":True},
              "health":{"sleep":{"log":{k:{"bed":bed(k,0,30),"wake":bed(k,8,0),"src":"buton","q":""} for k in days[-7:]},"cur":None,"xpGiven":{}},"meds":[],"medLog":{}},
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[],"bed":"00:30","wake":"08:30","sleepGoal":8,
                    "wants":[{"title":"Ahşap boyama","blocker":"vakit"},{"title":"2. el pazarı gezmek","blocker":"baslama"},{"title":"İngilizce çalışmak","blocker":"enerji"}]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.evaluate("""import('./js/school.js').then(m=>{const s=JSON.parse(localStorage.getItem('birben-v1'));s.school=JSON.parse(JSON.stringify(m.PRESET_DEU_RIDVAN));localStorage.setItem('birben-v1',JSON.stringify(s))})"""); await pg.wait_for_timeout(300)
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT+"/s4/b0.png")
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=hedef]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/b1.png", full_page=True)
        for i,name in enumerate(["Ahşap","2. el","İngilizce"]):
            await pg.click(f"[data-a=bar-open] >> nth={i}"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f"{OUT}/s4/b2_{i}.png")
            await pg.click("button.icon-btn[data-a=close-sheet]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=bar-open] >> nth=0"); await pg.click("[data-a=bar-real][data-v=baslama]")
        await pg.fill("[data-in=why]", "kafamı boşaltırım"); await pg.fill("[data-in=obstacle]", "eve gelince telefona dalıyorum")
        await pg.screenshot(path=OUT+"/s4/b3.png")
        await pg.click("[data-a=bar-next]"); await pg.click("[data-a=dayt][data-k=days][data-v='5']"); await pg.fill("[data-in=time]", "20:00"); await pg.click("[data-a=seg][data-k=situation][data-v='Akşam yemeğinden sonra']")
        await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/s4/b4.png")
        await pg.click("[data-a=bar-save]"); await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print([(b["title"], b["blocker"], b.get("real"), b["plan"] and b["plan"]["days"]) for b in s["barriers"]])
        print([(t["title"], t["days"], t.get("time"), bool(t.get("deletedAt"))) for t in s["tasks"]], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
