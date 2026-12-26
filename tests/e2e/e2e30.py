import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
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
        await pg.clock.install(time=datetime.datetime(2026,12,31,7,30,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8799/")
        st={"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":300,"tasks":[
             {"id":"p1","title":"EP mix","cat":"proje","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01"}],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500); await pg.screenshot(path=OUT+"/s5/z.png"); print("ERR0", errs)
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=okul]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=school-preset]"); await pg.wait_for_timeout(300)
        await pg.click("[data-a=ptab][data-v=okul]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s5/a_school.png", full_page=True)
        await pg.click("[data-a=exam-open][data-id=f_mme1115]"); await pg.wait_for_timeout(300)
        await pg.fill("[data-in=topicsTxt]", "1. Crystal structures\n2. Defects\n3. Diffusion\n4. Mechanical properties\n5. Phase diagrams\n6. Electrical properties\n7. Semiconductors\n8. Dielectrics\n9. Magnetic materials")
        await pg.click("[data-a=ex-tadd]"); await pg.wait_for_timeout(300)
        await pg.fill("[data-gr='mme1115.0.s']", "45"); await pg.wait_for_timeout(100)
        await pg.screenshot(path=OUT+"/s5/b_exam.png", full_page=True)
        out = await pg.inner_text("#gr-out-mme1115"); print("grade:", out)
        await pg.click("#sheet [data-a=close-sheet]"); await pg.wait_for_timeout(200)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s5/c_today.png", full_page=True)
        prep = pg.locator("[data-a=toggle][data-id=prep_f_mme1115]")
        print("prep visible:", await prep.count())
        if await prep.count(): await prep.first.click(); await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        e = [x for x in s["school"]["exams"] if x["id"]=="f_mme1115"][0]
        print("learned:", [t["n"] for t in e["topics"] if t["learned"]], s.get("studyLog"))
        plan = await pg.evaluate("1")
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=okul]"); await pg.click("[data-a=gpa-open]"); await pg.wait_for_timeout(200)
        await pg.fill("[data-gp='mme1115.credit']","5"); await pg.dispatch_event("[data-gp='mme1115.credit']","change"); await pg.wait_for_timeout(100)
        await pg.click("[data-a=gp-letter][data-c=mme1115][data-v=BB]"); await pg.wait_for_timeout(100)
        await pg.fill("[data-gp='eed2008.credit']","6"); await pg.dispatch_event("[data-gp='eed2008.credit']","change")
        await pg.click("[data-a=gp-letter][data-c=eed2008][data-v=CB]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s5/d_gpa.png", full_page=True)
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
