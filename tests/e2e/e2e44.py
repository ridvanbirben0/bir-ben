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
        await pg.clock.install(time=datetime.datetime(2026,12,23,9,0,tzinfo=datetime.timezone.utc))  # carsamba
        await pg.goto("http://localhost:8799/")
        old={"createdAt":1764579600000,"goal":"kas","level":1,"days":[0,2,4],"next":0,"minutes":45,"injuries":{},"workouts":[{"id":"w0","name":"A","exercises":[{"key":"goblet","sets":3,"repMin":8,"repMax":12,"weight":17,"rest":90}]}]}
        c=lambda i,code,d,s,e: {"id":i,"code":code,"name":code,"slots":[{"d":d,"s":s,"e":e,"room":""}],"attend":True}
        school={"courses":[c("a","MME",0,"10:20","12:00"),c("b","EED",1,"08:30","16:10")],"exams":[],"att":{},"term":{"start":"2026-09-28","end":"2026-12-31","holidays":[]}}
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-01","prefs":{"theme":"light","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":5000,"gold":10,"tasks":[{"id":"a","title":"Kargo","icon":"X","cat":"ev","diff":1,"type":"daily","days":[],"time":"14:00","createdAt":"2026-12-01"}],"school":school,"meta":{"lastRoll":"2026-12-23"},
            "fitness":{"tests":[],"sessions":[],"runs":[],"program":old,"active":None},
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.add_style_tag(content=":root{--safe-top:50px!important}"); await pg.wait_for_timeout(1500)
        get=lambda: pg.evaluate("JSON.parse(localStorage.getItem('birben-v1')).fitness")
        await pg.click("[data-tab=fit]"); await pg.click("[data-a=fit-setup]")
        await pg.click("#sheet [data-a=su-eq][data-v=db]")
        for d in (0,2,4): await pg.click(f"#sheet [data-a=su-av][data-v='{d}']")   # temizle
        assert "müsait gün seç" in await pg.inner_text("#sheet")
        for d in (1,2,3,5,6): await pg.click(f"#sheet [data-a=su-av][data-v='{d}']")
        await pg.click("#sheet [data-k=cnt][data-v='3']")
        print("oneri:", (await pg.locator("#sheet .note").first.inner_text())[:80])
        await pg.locator("#sheet .avail").scroll_into_view_if_needed(); await pg.screenshot(path=OUT+"/td1.png")
        await pg.click("#sheet [data-a=su-save]"); await pg.wait_for_timeout(300)
        f=await get(); print("days", f["program"]["days"], "sched", f["sched"], "goblet", [e.get("weight") for w in f["program"]["workouts"] for e in w["exercises"] if e["key"]=="goblet"])
        assert f["sched"][0]["days"]==[0,2,4] and len(f["program"]["workouts"])==3 and set(f["program"]["days"])<={1,2,3,5,6}
        await pg.click("#sheet [data-a=close-sheet] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=train-days]"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/td2.png")
        assert await pg.locator("#sheet [data-a=td-day]:disabled").count()==2
        f=await get()
        if not await pg.locator("#sheet [data-a=td-day][data-v='2'].on").count(): await pg.click("#sheet [data-a=td-day][data-v='2']")
        await pg.click("#sheet [data-a=td-save]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=mw-open]"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/td3.png")
        to=await pg.get_attribute("#sheet [data-a=mw-to] >> nth=0","data-v"); await pg.click("#sheet [data-a=mw-to] >> nth=0"); await pg.wait_for_timeout(200)
        f=await get(); print("moved", to, f["weekDays"]); assert 2 not in f["weekDays"]["2026-12-21"]
        await pg.click("[data-a=train-days]"); await pg.click("#sheet [data-a=td-scope][data-v=always]")
        on=[int(await x.get_attribute("data-v")) for x in await pg.locator("#sheet [data-a=td-day].on").all()]
        await pg.click(f"#sheet [data-a=td-day][data-v='{on[0]}']"); await pg.wait_for_timeout(100)
        assert await pg.locator("#sheet [data-k=resplit]").count()==1
        await pg.click("#sheet [data-a=td-save]"); await pg.wait_for_timeout(200)
        f=await get(); print("always", f["program"]["days"], len(f["program"]["workouts"]), f["weekDays"]); assert len(f["program"]["workouts"])==2 and f["weekDays"]["2026-12-21"][0]==0
        await pg.evaluate("window.scrollTo(0,300)"); await pg.wait_for_timeout(2600); await pg.screenshot(path=OUT+"/td4.png")
        await pg.click("[data-tab=today]"); await pg.evaluate("window.scrollTo(0,260)"); await pg.wait_for_timeout(200); await pg.screenshot(path=OUT+"/td5.png")
        assert await pg.evaluate("getComputedStyle(document.body,'::before').height")=="50px"
        print("ERR", errs); await b.close()
asyncio.run(main()); srv.terminate()
