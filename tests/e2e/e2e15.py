import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8780","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,10,15,0,tzinfo=datetime.timezone.utc))  # Per 18:00
        await pg.goto("http://localhost:8780/")
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},"tasks":[],
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"wants":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.evaluate("""import('./js/fitness.js').then(m=>{const s=JSON.parse(localStorage.getItem('birben-v1'));const t={date:'2026-12-01',pushups:20,plank:60,squats:30,rowW:12,rowR:10,pressW:8,pressR:10,barW:7};
          s.fitness={tests:[t],program:m.generateProgram(t,'kas',[0,3,5],{minutes:45}),sessions:[],active:null};localStorage.setItem('birben-v1',JSON.stringify(s))})""")
        await pg.wait_for_timeout(300); await pg.reload(); await pg.wait_for_timeout(400)
        await pg.click("[data-a=start-workout] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=seg][data-k=energy][data-v=yorgun]"); await pg.click("[data-a=pain-t][data-v=diz]"); await pg.click("[data-a=seg][data-k=min][data-v='30']")
        await pg.screenshot(path=OUT+"/s4/sp1.png")
        await pg.click("[data-a=pre-go]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/sp2.png")
        await pg.click("[data-a=swap-open][data-i='1']"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/sp3.png")
        await pg.click("[data-a=swap-do] >> nth=0"); await pg.wait_for_timeout(200)
        for j in range(2): await pg.click(f"[data-a=set-done][data-i='0'][data-j='{j}']")
        await pg.click("[data-a=finish-workout]"); await pg.wait_for_timeout(300)
        await pg.click("#sheet [data-a=eval-save]"); await pg.wait_for_timeout(500)
        await pg.click("[data-a=close-sheet]"); await pg.wait_for_timeout(200)
        await pg.click("[data-tab=fit]"); await pg.click("[data-a=ftab][data-v=spor]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=run-goal]"); await pg.click("[data-a=seg][data-k=g][data-v='5']"); await pg.click("[data-a=run-goal-save]")
        await pg.click("[data-a=run-new]"); await pg.fill("[data-in=km]", "5,4"); await pg.fill("[data-in=min]", "32"); await pg.click("[data-a=run-save]"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=OUT+"/s4/sp4.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        f = s["fitness"]
        print("sess", [(x["name"], x["sets"], [e["key"] for e in x["ex"]]) for x in f["sessions"]], "runs", f["runs"], "bonus", f["runBonus"], "xp", s["xp"], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
