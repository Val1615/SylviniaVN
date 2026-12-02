"""Étape B · reprise de sauvegarde sans connexion rapide : proposition « Charger le chapitre » / « Non merci » (économie de données simulée). Usage : economie_donnees.py PORT"""
import time,json,sys
from playwright.sync_api import sync_playwright
port=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",headless=True,args=["--mute-audio"])
    out={}
    for choice in ("sec","go"):
        ctx=b.new_context(viewport={"width":830,"height":525},has_touch=True)
        ctx.add_init_script("Object.defineProperty(navigator,'connection',{value:{saveData:true,effectiveType:'4g'},configurable:true})")
        pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)[:150]))
        pg.goto(f"http://127.0.0.1:{port}/index.html?cb=l{choice}",wait_until="load"); time.sleep(2.5)
        cdp=ctx.new_cdp_session(pg); cdp.send("Network.enable"); cdp.send("Network.emulateNetworkConditions",dict(offline=False,latency=40,downloadThroughput=int(40e6/8),uploadThroughput=int(10e6/8)))
        pg.evaluate("()=>{state.musicOn=false;state.scene=SylviniaChapterPreload.chapters()['Chapitre IX'][0];setScreen('game');render()}")
        pg.wait_for_selector("#svAsk",timeout=5000)
        ask=pg.evaluate("()=>document.querySelector('#svAsk').innerText")
        q0=pg.evaluate("()=>SylviniaChapterPreload.queueInfo()")
        pg.tap(f"#svAsk button.{choice}"); time.sleep(1.5)
        r=pg.evaluate("()=>({overlay:!!document.querySelector('#svLoad:not(.out)'), actif:SylviniaChapterPreload.active(), q:SylviniaChapterPreload.queueInfo(), st:SylviniaChapterPreload.stats().loaded})")
        out[choice]=dict(ask=ask,queueBefore=q0,after=r,errors=errs)
        ctx.close()
    print(json.dumps(out,ensure_ascii=False,indent=1))
    b.close()
