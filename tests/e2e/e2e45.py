import os
ROOT = os.environ.get("ROOT", os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
OUT = os.environ.get("OUT", "/tmp/birben-shots"); os.makedirs(OUT, exist_ok=True)
import asyncio, subprocess, time, json, datetime
from playwright.async_api import async_playwright
srv = subprocess.Popen(["python3","-m","http.server","8799","-d",ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
T=lambda i,t,ic,c,**k: {"id":i,"title":t,"icon":ic,"cat":c,"diff":k.pop("diff",2),"type":"daily","days":[],"createdAt":"2026-12-01",**k}
def state(theme, school):
    tasks=[T("su","2 litre su iç","💧","saglik",diff=1),T("kit","10 sayfa kitap oku","📖","kisisel",diff=1),T("ep","EP: Parça 3 mix","🎵","proje",diff=3),{**T("krg","Kargo gönder","📦","ev",diff=1),"type":"once","date":"2026-12-28","due":"2026-12-28","time":"17:00"}]
    comp={f"2026-12-{d}":{"su":10,"kit":10,"ep":30} for d in range(18,28)}; comp["2026-12-28"]={"su":10}
    return {"onboarded":True,"profile":{"name":"Rıdvan"},"createdAt":"2026-12-01","prefs":{"theme":theme,"checklistDone":1,"seenVersion":"9.9"},"xp":1450,"gold":180,"tasks":tasks,"completions":comp,"meta":{"lastRoll":"2026-12-28"},"school":school,
      "free":{"on":{"sosyal":True},"cfg":{"sosyal":{"start":"2026-12-10","goalMin":60}},"log":{},"urges":[],"xpGiven":{},"initDone":True},
      "me":{"done":True,"cls":"S","density":"orta","goals":[],"wants":[],"hatedCats":[],"likes":[],"hates":[],"peak":"aksam","injuries":{},"chores":[]}}
c=lambda i,n,sl: {"id":i,"code":i,"name":n,"slots":[{"d":0,"s":s,"e":e,"room":"F1 Blok Z-3"} for s,e in sl],"attend":True}
SC={"courses":[c("EED","Electromagnetic Theory",[("13:00","14:40"),("16:10","17:30")])],"exams":[{"id":"x1","courseId":"EED","kind":"final","date":"2027-01-08","time":"09:00"}],"att":{},"term":{"start":"2026-09-28","end":"2026-12-31","holidays":[]}}
async def run(p, theme, size, tag):
    b = await p.chromium.launch(); ctx = await b.new_context(viewport=size, device_scale_factor=2, is_mobile=True, has_touch=True, timezone_id="Europe/Istanbul")
    pg = await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    await pg.clock.install(time=datetime.datetime(2026,12,28,12,5,tzinfo=datetime.timezone.utc))
    await pg.goto("http://localhost:8799/"); await pg.evaluate("s=>localStorage.setItem('birben-v1',s)", json.dumps(state(theme,SC))); await pg.reload(); await pg.add_style_tag(content=":root{--safe-top:47px!important;--safe-bot:20px!important}"); await pg.wait_for_timeout(1500)
    get=lambda: pg.evaluate("JSON.parse(localStorage.getItem('birben-v1'))")
    shot=lambda n: pg.screenshot(path=f"{OUT}/v3_{tag}_{n}.png")
    ttl=lambda: pg.inner_text(".step h2")
    over=lambda: pg.evaluate("document.documentElement.scrollWidth>innerWidth")
    await shot("1adim"); t0=await ttl(); print(tag,"ilk is:",t0,"| tasma",await over(), "| yukseklik", await pg.evaluate("document.querySelector('#app').scrollHeight"))
    await pg.click("[data-a=step-later]"); await pg.wait_for_timeout(400); t1=await ttl(); assert t1!=t0
    await pg.click("[data-a=step-done]"); await pg.wait_for_timeout(200); await shot("2bitti"); await pg.wait_for_timeout(700); t2=await ttl(); assert t2!=t1; await shot("3geri")
    await pg.click("#undo-bar [data-a=undo-task]"); await pg.wait_for_timeout(300); assert await ttl()==t1
    await pg.click("[data-a=today-list]"); await pg.wait_for_timeout(500); await shot("4liste"); assert not await over()
    await pg.click("[data-a=toggle][data-id=krg]"); await pg.wait_for_timeout(150); s=await get(); assert "krg" in s["completions"]["2026-12-28"]
    assert await pg.locator(".xpfly").count()==1
    await pg.click(".srow [data-a=task-menu][data-id=ep]"); await pg.wait_for_timeout(300); await shot("5is"); await pg.click("#sheet [data-a=task-skip]"); await pg.wait_for_timeout(200)
    await pg.click("[data-a=list-menu]"); await pg.click("#sheet [data-a=day-line]"); await pg.wait_for_timeout(300); await shot("6saat"); await pg.click("#sheet [data-a=close-sheet]")
    n0=await pg.inner_text("[data-a=remind-open]"); await pg.click("[data-a=remind-open]"); await pg.wait_for_timeout(300); await shot("7hatirlatma")
    await pg.click("#sheet [data-a=att][data-v=gittim] >> nth=0"); await pg.wait_for_timeout(300); await pg.click("#sheet [data-a=energy] >> nth=3"); await pg.wait_for_timeout(300); assert await pg.locator("#sheet [data-a=energy]").count()==0
    await pg.click("#sheet [data-a=close-sheet]"); print(tag,n0.strip(),"->",await pg.locator("[data-a=remind-open]").count())
    await pg.click("[data-tab=tasks]"); await pg.wait_for_timeout(300); await shot("8plan"); assert not await over()
    await pg.click(".swk button >> nth=0"); await pg.wait_for_timeout(100); assert "Bugün" in await pg.inner_text(".sh >> nth=0")
    for v in ("okul","proje","hedef","gorev","hafta"):
        await pg.click(f".shub[data-v={v}]"); await pg.wait_for_timeout(250); await shot("p_"+v); assert not await over(), v; await pg.click(".topbar.sub [data-a=ptab]"); await pg.wait_for_timeout(50)
    await pg.click("[data-tab=fit]"); await pg.wait_for_timeout(300); await shot("9takip")
    for v in ("uyku","ozgurluk","spor","ilac"):
        await pg.click(f"#app [data-a=ftab][data-v={v}] >> nth=0"); await pg.wait_for_timeout(250); await shot("t_"+v); assert not await over(), v; await pg.click(".topbar.sub [data-a=ftab]"); await pg.wait_for_timeout(50)
    await pg.click("[data-tab=me]"); await pg.wait_for_timeout(300); await shot("ben")
    for a in ("go-mestats","go-medata","go-report","go-wallet","go-rewards"):
        await pg.click(f"#app [data-a={a}] >> nth=0"); await pg.wait_for_timeout(200); await shot("b_"+a); assert not await over(), a; await pg.click("[data-a=go-back]"); await pg.wait_for_timeout(100)
    await pg.click("[data-a=quick]"); await pg.wait_for_timeout(300); await shot("ekle"); assert await pg.locator("#sheet [data-a=sos-open]").count()==1; await pg.click("#sheet [data-a=add-task]"); await pg.wait_for_timeout(300); await shot("yeni"); await pg.click("#sheet [data-a=close-sheet] >> nth=0")
    # hepsini bitir
    await pg.click("[data-tab=today]")
    for _ in range(6):
        if not await pg.locator("[data-a=step-done]").count(): break
        await pg.click("[data-a=step-done]"); await pg.wait_for_timeout(1300)
        while await pg.locator(".levelup").count(): await pg.click(".levelup"); await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(2500); await shot("son"); assert "Bugün bitti" in await pg.inner_text(".step")
    # klasik'e donus
    await pg.click("[data-tab=me]"); await pg.click("[data-a=settings]"); await pg.wait_for_timeout(200); await shot("ayar"); await pg.click("#sheet [data-k=look][data-v=klasik]"); await pg.click("#sheet [data-a=save-settings]"); await pg.wait_for_timeout(200); await pg.click("[data-tab=today]"); assert await pg.locator(".planhead").count()==1 and not await pg.evaluate("document.body.classList.contains('sade')")
    print(tag,"ERR",errs); assert not errs; await b.close()
async def main():
    async with async_playwright() as p:
        await run(p,"dark",{"width":390,"height":844},"d")
        await run(p,"light",{"width":375,"height":667},"l")
try: asyncio.run(main())
finally: srv.terminate()
