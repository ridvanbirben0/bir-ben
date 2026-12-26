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
        await pg.clock.install(time=datetime.datetime(2026,12,23,13,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8799/")
        comp={f"2026-12-{d}":{"a":15,"b":15} for d in range(15,22)}  # 15-21 tamam, 22 (dün) boş
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-10","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":500,"gold":50,"shields":0,
            "shieldDays":{"2026-12-22":1},"meta":{"lastRoll":"2026-12-23"},"completions":comp,"tasks":[
            {"id":"a","title":"Kitap oku","cat":"ev","diff":1,"type":"daily","days":[],"createdAt":"2026-12-10"},
            {"id":"b","title":"Ders çalış","cat":"ders","diff":2,"type":"daily","days":[],"createdAt":"2026-12-10"}],
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        print("card:", await pg.locator("text=İşaretlemeyi unuttun mu?").count())
        await pg.click("[data-a=past-open]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/past1.png")
        await pg.click("#sheet [data-a=past-tog][data-id=a][data-k='2026-12-22']"); await pg.wait_for_timeout(200)
        await pg.click("#sheet [data-a=past-tog][data-id=b][data-k='2026-12-22']"); await pg.wait_for_timeout(200)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("comp22:", s["completions"].get("2026-12-22"), "shields:", s["shields"], "shieldDays:", s["shieldDays"], "best:", s["stats"]["bestStreak"])
        # geri al
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.click("#sheet [data-a=past-tog][data-id=a][data-k='2026-12-22']"); await pg.wait_for_timeout(200)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("after undo:", s["completions"].get("2026-12-22"), "shields:", s["shields"], "shieldDays:", s["shieldDays"])
        await pg.click("#sheet [data-a=close-sheet]")
        await pg.click("[data-tab=tasks]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/past2.png", full_page=True)
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
