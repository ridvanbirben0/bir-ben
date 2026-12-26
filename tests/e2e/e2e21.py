import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8789","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,9,15,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8789/")
        T=lambda i,t,g:{"id":i,"title":t,"icon":"🎯","cat":"proje","diff":2,"type":"daily","days":[],"createdAt":"2026-12-01","goal":g}
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},"xp":300,
              "tasks":[T("t1","Hedef adımı: Çiğdem EP'yi bitirmek","g1"),T("t2","Hedef adımı: Finallerde EMT'yi geçmek","g2")],
              "projects":{"list":[{"id":"p1","name":"Çiğdem EP","icon":"🎤","type":"muzik","status":"aktif","items":[{"id":"a","title":"Parça 1","stage":6},{"id":"b","title":"Parça 3","stage":3},{"id":"c","title":"Parça 4","stage":1}],"log":[],"weeklyMin":240}],"wishes":[],"presetDone":True},
              "me":{"done":True,"cls":"S","goals":[{"id":"g1","title":"Çiğdem EP'yi bitirmek","stat":"zanaat"},{"id":"g2","title":"Finallerde EMT'yi geçmek","stat":"zihin"}],"hatedCats":[],"likes":[],"hates":[],"wants":[],"peak":"aksam","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(500)
        await pg.screenshot(path=OUT+"/s4/h_today0.png", full_page=True)
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=hedef]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/h_list0.png")
        await pg.click("[data-a=goal-open][data-id=g1]"); await pg.click("[data-a=goal-edit] >> nth=-1"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=seg][data-k=type][data-v=muzik]"); await pg.screenshot(path=OUT+"/s4/w0.png")
        await pg.click("[data-a=gw-next]"); await pg.fill("[data-in=outcome]", "5 parça yayında"); await pg.fill("[data-in=deadline]", "2027-03-15"); await pg.click("[data-a=seg][data-k=weeklyMin][data-v='240']")
        await pg.screenshot(path=OUT+"/s4/w1.png")
        await pg.click("[data-a=gw-next]"); await pg.click("[data-a=seg][data-k=project][data-v=p1]"); await pg.screenshot(path=OUT+"/s4/w2.png")
        await pg.click("[data-a=gw-next]"); await pg.wait_for_timeout(200)
        await pg.select_option("[data-gs='0.0.min']", "240")
        await pg.screenshot(path=OUT+"/s4/w3.png", full_page=False)
        await pg.click("[data-a=gw-next]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/gv.png")
        await pg.click("[data-a=gstep-today] >> nth=0"); await pg.wait_for_timeout(200)
        await pg.click("button.icon-btn[data-a=close-sheet]"); await pg.click("[data-tab=today]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/h_today1.png", full_page=True)
        await pg.click("[data-a=toggle] >> nth=0"); await pg.wait_for_timeout(300)
        # sınav hedefi (çok kısa son tarih -> yetişmiyor)
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=hedef]"); await pg.click("[data-a=goal-open][data-id=g2]"); await pg.click("[data-a=goal-edit] >> nth=-1")
        await pg.click("[data-a=seg][data-k=type][data-v=sinav]"); await pg.click("[data-a=gw-next]"); await pg.click("[data-a=seg][data-k=weeklyMin][data-v='60']"); await pg.click("[data-a=gw-next]")
        if await pg.locator("[data-a=gw-exam]").count(): await pg.click("[data-a=gw-exam] >> nth=0")
        await pg.fill("[data-in=topics]", "Devre analizi\nOp-amp\nTransistörler\nFiltreler")
        await pg.screenshot(path=OUT+"/s4/w2b.png")
        await pg.click("[data-a=gw-next]"); await pg.wait_for_timeout(200)
        await pg.evaluate("document.querySelector('#sheet').scrollTop=99999"); await pg.screenshot(path=OUT+"/s4/w3b.png")
        await pg.click("[data-a=gw-next]"); await pg.wait_for_timeout(200)
        await pg.click("button.icon-btn[data-a=close-sheet]")
        # alışkanlık
        await pg.click("[data-a=goal-new] >> nth=0"); await pg.fill("[data-in=title]", "haftada 12 km koşmak"); await pg.click("[data-a=seg][data-k=type][data-v=aliskanlik]"); await pg.click("[data-a=seg][data-k=stat][data-v=beden]"); await pg.click("[data-a=gw-next]")
        await pg.click("[data-a=dayt][data-k=days][data-v='1']"); await pg.click("[data-a=dayt][data-k=days][data-v='3']"); await pg.click("[data-a=dayt][data-k=days][data-v='5']")
        await pg.click("[data-a=gw-next]"); await pg.click("[data-a=gw-next]"); await pg.click("[data-a=gw-next]"); await pg.wait_for_timeout(200)
        await pg.click("button.icon-btn[data-a=close-sheet]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/h_list1.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        for g in s["goals"]: print(g["title"], g["type"], g["status"], g["deadline"], [ (m["title"], m["due"], len(m["steps"]), sum(1 for x in m["steps"] if x["done"])) for m in g["milestones"]], g.get("taskId"))
        print("tasks", [(t["title"], t["type"], bool(t.get("deletedAt"))) for t in s["tasks"]], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
