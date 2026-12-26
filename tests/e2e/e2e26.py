import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8796","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.clock.install(time=datetime.datetime(2026,12,9,15,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8796/")
        st={"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark","checklistDone":1},"xp":300,"tasks":[],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.evaluate("""import('./js/school.js').then(m=>{const s=JSON.parse(localStorage.getItem('birben-v1'));s.school=JSON.parse(JSON.stringify(m.PRESET_DEU_RIDVAN));localStorage.setItem('birben-v1',JSON.stringify(s))})"""); await pg.wait_for_timeout(300)
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.click("#tabbar .plus"); await pg.click("#sheet [data-a=text-plan]"); await pg.wait_for_timeout(200)
        await pg.fill("[data-in=txt]", "Cumaya kadar burs başvurusunu bitir, önemli.\nHer salı ve perşembe akşam 8'de 1 saat EP vokal çalış.\nEMT finaline kadar 6 konu var, her biri 2 saat.\nYarın sabah 10'da diş randevusu.\nHaftada 3 kez 30 dk koşu.\nmateryal finaline kadar 4 ünite çalış\nannem gelmeden evi toparla")
        await pg.screenshot(path=OUT+"/s4/tp1.png")
        await pg.click("[data-a=tp-parse]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/tp2.png", full_page=False)
        await pg.evaluate("document.querySelector('#sheet').scrollTop=99999"); await pg.wait_for_timeout(100); await pg.screenshot(path=OUT+"/s4/tp3.png")
        await pg.click("[data-a=tp-add]"); await pg.wait_for_timeout(400)
        await pg.screenshot(path=OUT+"/s4/tp4.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print([(t["title"], t["type"], t.get("date"), t.get("due"), t.get("time"), t.get("days")) for t in s["tasks"] if not t.get("examId")])
        print([(g["title"], g["deadline"], g["weeklyMin"], len(g["milestones"][0]["steps"])) for g in s["goals"]], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
