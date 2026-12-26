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
        await pg.goto("http://localhost:8799/")
        # şifreli blob üret (başka cihazdan gelmiş gibi)
        blob = await pg.evaluate("""(async()=>{const v=await import('/js/vault.js'); const salt=v.newSalt(); const key=await v.deriveKey('123456',salt);
          const b=await v.seal({on:{sigara:true},cfg:{sigara:{base:10}},log:{},initDone:true,pinHash:'x',pinLen:6,encSalt:salt},{key,salt}); return {...b,len:6};})()""")
        st={"onboarded":True,"profile":{"name":"Test"},"createdAt":"2026-12-01","prefs":{"theme":"dark","checklistDone":1,"seenVersion":"9.9","look":"klasik"},"xp":50,"tasks":[],"freeEnc":blob,
            "me":{"done":True,"cls":"S","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"sabah","injuries":{},"chores":[]}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(1500)
        await pg.click("[data-tab=fit]"); await pg.wait_for_timeout(200)
        if await pg.locator("[data-a=ftab][data-v=ozgurluk], [data-v=ozgurluk]").count(): await pg.click("[data-v=ozgurluk] >> nth=0")
        await pg.wait_for_timeout(200)
        print("locked:", await pg.locator("[data-a=pin-open]").count())
        await pg.click("[data-a=pin-open]")
        for d in "123450": await pg.click(f"#sheet [data-a=pin][data-v='{d}']")
        await pg.wait_for_timeout(1500)
        print("wrong still locked:", await pg.locator("#sheet [data-a=pin]").count() > 0)
        for d in "123456": await pg.click(f"#sheet [data-a=pin][data-v='{d}']")
        await pg.wait_for_timeout(1500)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        print("decrypted:", s.get("freeEnc") is None and s["free"].get("on",{}).get("sigara"), "key stored:", await pg.evaluate("!!localStorage.getItem('birben-fk')"))
        print("ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
