import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots")
for _d in ["", "/s", "/s2", "/s3", "/s4", "/s5"]: os.makedirs(OUT + _d, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8782","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, timezone_id="Europe/Istanbul")
        pg = await ctx.new_page(); errs=[]
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.clock.install(time=datetime.datetime(2026,12,10,9,0,tzinfo=datetime.timezone.utc))
        await pg.goto("http://localhost:8782/")
        st = {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"seenVersion":"9.9","look":"klasik","theme":"dark"},"tasks":[],
              "me":{"done":True,"cls":"S","goals":[],"hatedCats":[],"likes":[],"hates":[],"wants":[],"peak":"aksam","injuries":{},"chores":[]},
              "free":{"on":{"sigara":True},"cfg":{"sigara":{"perDay":12,"mode":"kademeli","pack":95,"start":"2026-12-01"}},"log":{"2026-12-08":{"sigara":8},"2026-12-09":{"sigara":7}},"urges":[],"xpGiven":{},"initDone":True}}
        await pg.evaluate(f"localStorage.setItem('birben-v1', {json.dumps(json.dumps(st))})")
        await pg.reload(); await pg.wait_for_timeout(400)
        await pg.click("[data-tab=me]"); await pg.click("[data-a=go-wallet]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=inc-new] >> nth=0"); await pg.fill("[data-in=name]", "harçlık"); await pg.fill("[data-in=amount]", "12.000"); await pg.click("[data-a=rec-save]")
        await pg.click("[data-a=fix-new] >> nth=0"); await pg.fill("[data-in=name]", "telefon faturası"); await pg.fill("[data-in=amount]", "350"); await pg.fill("[data-in=day]", "10"); await pg.click("[data-a=rec-save]")
        await pg.click("[data-a=tx-new][data-v=gider]"); await pg.fill("[data-in=amount]", "185,50"); await pg.click("[data-a=seg][data-k=cat][data-v=yemek]"); await pg.click("[data-a=tx-save]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=debt-new]"); await pg.fill("[data-in=name]", "kredi kartı"); await pg.fill("[data-in=total]", "4000"); await pg.fill("[data-in=monthly]", "1000"); await pg.click("[data-a=debt-save]")
        await pg.click("[data-a=debt-pay]"); await pg.click("[data-a=pay-save]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=wsh-new]"); await pg.fill("[data-in=title]", "yeni kulaklık"); await pg.fill("[data-in=price]", "2500"); await pg.click("[data-a=wsh-save]")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/w1.png", full_page=True)
        await pg.click("[data-a=go-back]"); await pg.click("[data-a=go-garage]"); await pg.click("[data-a=veh-new] >> nth=0")
        await pg.fill("[data-in=name]", "motorum"); await pg.fill("[data-in=km]", "18500"); await pg.click("[data-a=veh-save]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=km-upd]"); await pg.fill("[data-in=km]", "19100"); await pg.click("[data-a=km-save]"); await pg.wait_for_timeout(200)
        await pg.click("[data-a=fuel-new]"); await pg.fill("[data-in=liters]", "9,5"); await pg.fill("[data-in=cost]", "420"); await pg.click("[data-a=fuel-save]")
        await pg.click("[data-a=doc-new]"); await pg.click("[data-a=seg][data-k=name][data-v='Zorunlu trafik sigortası']"); await pg.fill("[data-in=due]", "2026-12-20"); await pg.click("[data-a=doc-save]")
        await pg.click("[data-a=mi-done] >> nth=0"); await pg.click("[data-a=mi-done-save]"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=OUT+"/s4/g1.png", full_page=True)
        await pg.click("[data-tab=today]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/g2.png", full_page=True)
        await pg.click("[data-tab=me]"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT+"/s4/g3.png", full_page=True)
        s = await pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
        w=s["wallet"]; v=s["garage"]["vehicles"][0]
        print("tx", [(t["kind"],t["amount"],t["cat"]) for t in w["tx"]], "inc", w["income"][0]["amount"], "debt", w["debts"][0]["paid"], "veh", v["km"], len(v["items"]), [x["name"] for x in v["docs"]], "xp", s["xp"], "ERR", errs)
        await b.close()
asyncio.run(main()); srv.terminate()
