import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots"); os.makedirs(OUT, exist_ok=True)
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
        await pg.clock.install(time=datetime.datetime(2026,12,26,15,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8799/")
        T=lambda i,t,ic: {"id":i,"title":t,"icon":ic,"cat":"kisisel","diff":1,"type":"daily","days":[],"createdAt":"2026-12-01"}
        tasks=[T("su","2 litre su iç","💧"),T("ders","45 dk odaklı ders çalış","📚"),T("kit","10 sayfa kitap oku","📖"),T("yat","Gece 00:00'dan önce yat","🛏️"),T("plan","Günü planla (5 dk)","📝"),
               {**T("gk","Her gün kitap okumak","🔁"),"goal":"g1"}]
        goals=[{"id":"g1","title":"Her gün kitap okumak","type":"aliskanlik","stat":"zihin","status":"aktif","days":[0,1,2,3,4,5,6],"taskId":"gk","milestones":[],"start":"2026-12-01"}]
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":5000,"gold":10,"tasks":tasks,"goals":goals,
            "completions":{"2026-12-20":{"gk":10}},"me":{"done":True,"cls":"S","density":"orta","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        print("card:", await pg.locator("text=Düzenini gözden geçir").count())
        await pg.click("[data-a=routine-open] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/rt1.png", full_page=False)
        await pg.click("#sheet [data-a=rt-keep][data-k=kit]"); await pg.wait_for_timeout(200)
        await pg.click("#sheet [data-a=rt-freq][data-id=kit][data-v='3x']")
        await pg.click("#sheet [data-a=rt-freq][data-id=ders][data-v=weekdays]")
        await pg.click("#sheet [data-a=rt-pause][data-id=plan]")
        await pg.click("#sheet [data-a=rt-custom][data-id=yat]"); await pg.click("#sheet [data-a=rt-day][data-id=yat][data-v='5']"); await pg.click("#sheet [data-a=rt-day][data-id=yat][data-v='6']")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/rt2.png", full_page=False)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        t={x["id"]:x for x in s["tasks"]}
        for k in ["kit","gk","ders","yat","plan"]: print(k, t[k]["type"], t[k].get("days"), "del" if t[k].get("deletedAt") else "", t[k].get("goal"))
        print("goal:", s["goals"][0]["taskId"], s["goals"][0]["days"], "hist kept:", s["completions"]["2026-12-20"])
        await pg.click("#sheet [data-a=routine-done]"); await pg.wait_for_timeout(200)
        print("card after:", await pg.locator("text=Düzenini gözden geçir").count())
        # yeni tekrar eden görevde tekrar uyarısı
        msgs=[]; pg.on("dialog", lambda d: (msgs.append(d.message), asyncio.ensure_future(d.dismiss())))
        await pg.click("[data-a=add-task][data-v=repeat]"); await pg.fill("#sheet [data-in=title]", "Kitap okuma"); await pg.click("#sheet [data-a=save-task]"); await pg.wait_for_timeout(300)
        print("dup warn:", msgs[:1])
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
