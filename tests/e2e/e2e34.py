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
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2027,1,26,7,30,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8799/")
        st={"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":50,"tasks":[],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=okul]"); await pg.click("[data-a=school-preset]"); await pg.wait_for_timeout(300)
        await pg.click("[data-a=ptab][data-v=okul]"); await pg.wait_for_timeout(200)
        print("term end card:", await pg.locator("text=Dönem bitti gibi").count())
        await pg.click("[data-a=hw-new]"); await pg.fill("[data-in=title]", "lab 3 raporu"); await pg.fill("[data-in=date]", "2027-01-26"); await pg.click("[data-a=hw-save]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=gpa-open]"); await pg.fill("[data-gp='mme1115.credit']","5"); await pg.dispatch_event("[data-gp='mme1115.credit']","change"); await pg.click("[data-a=gp-letter][data-c=mme1115][data-v=BA]"); await pg.fill("[data-gp='prev.gpa']","3.0"); await pg.fill("[data-gp='prev.credits']","60"); await pg.dispatch_event("[data-gp='prev.credits']","change"); print("prev now:", await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1')).school.prevGpa")); await pg.click("#sheet [data-a=close-sheet]")
        await pg.screenshot(path=OUT+"/t1.png", full_page=True)
        await pg.click("[data-a=term-new] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.fill("[data-in=start]","2027-02-16")
        await pg.screenshot(path=OUT+"/t2.png")
        await pg.click("[data-a=term-go]"); await pg.wait_for_timeout(400)
        await pg.reload(); await pg.wait_for_timeout(1500)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        sc=s["school"]
        print("archive:", sc["archive"][0]["name"], [ (c["code"],c["letter"]) for c in sc["archive"][0]["courses"]], "courses", len(sc["courses"]), "exams", len(sc["exams"]), "prev", sc["prevGpa"], "term", sc["term"])
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(200)
        print("hw today:", await pg.locator("text=Lab 3 raporu").count())
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=okul]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/t3.png", full_page=True)
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
