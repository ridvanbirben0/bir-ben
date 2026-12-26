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
        await pg.clock.install(time=datetime.datetime(2026,12,23,13,0,tzinfo=datetime.timezone.utc))  # çarşamba
        await pg.goto("http://localhost:8799/")
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-10","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":100,"gold":10,"meta":{"lastRoll":"2026-12-23"},"tasks":[
            {"id":"o1","title":"Kargo gönder","icon":"📦","cat":"ev","diff":1,"type":"once","date":"2026-12-28","createdAt":"2026-12-15"},
            {"id":"o2","title":"Eski iş","icon":"📦","cat":"ev","diff":1,"type":"once","date":"2026-12-29","createdAt":"2026-12-12"},
            {"id":"w1","title":"Haftalık toplantı","icon":"🤝","cat":"takim","diff":2,"type":"weekly","days":[0],"createdAt":"2026-12-10"}],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.click("[data-tab=tasks]"); await pg.click("[data-a=ptab][data-v=gorev]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/did0.png")
        await pg.click("[data-a=task-did][data-id=o1]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/did1.png")
        await pg.click("#sheet [data-a=task-did-on][data-v='2026-12-22']"); await pg.wait_for_timeout(300)
        await pg.click("[data-a=task-menu][data-id=w1]"); await pg.wait_for_timeout(200)
        await pg.click("#sheet [data-a=task-did]"); await pg.wait_for_timeout(200)
        await pg.click("#sheet [data-a=task-did-on][data-v='2026-12-23']"); await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(1500)
        while await pg.locator(".levelup").count(): await pg.click(".levelup"); await pg.wait_for_timeout(400)
        await pg.click("[data-a=task-did][data-id=o2]"); await pg.click("#sheet [data-a=tog][data-k=vague]"); await pg.click("#sheet [data-a=task-did-vague][data-v=older]"); await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        T={t["id"]:t for t in s["tasks"]}
        print("o1:", T["o1"]["date"], T["o1"]["doneAt"], s["completions"].get("2026-12-22"))
        print("w1 today:", s["completions"].get("2026-12-23"), "o2:", T["o2"]["doneAt"], "xp", s["xp"])
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(200)
        print("w1 on today list done:", await pg.locator(".quest.done >> text=Haftalık toplantı").count())
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
