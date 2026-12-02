#!/usr/bin/env python3
"""Étape B · écran de chargement et préchargement aux 3 tailles Fold (émulation Chrome, pas le vrai Fold) + reprise de sauvegarde."""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
PORT = sys.argv[1]; TAG = sys.argv[2]
OUT = Path(__import__("os").environ.get("OUT", "/tmp/sylvinia-perf-b")); OUT.mkdir(exist_ok=True)
NET = dict(offline=False, latency=40, downloadThroughput=int(40e6 / 8), uploadThroughput=int(10e6 / 8))
FL = "{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true}"
res = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--mute-audio", "--autoplay-policy=no-user-gesture-required"])
    for vw, vh in ((830, 525), (1024, 880), (880, 1024)):
        ctx = b.new_context(viewport={"width": vw, "height": vh}, has_touch=True)
        pg = ctx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
        url = f"http://127.0.0.1:{PORT}/index.html?cb={TAG}{vw}"
        pg.goto(url, wait_until="load"); time.sleep(2.5)
        sc = pg.evaluate("() => SylviniaChapterPreload.chapters()['Chapitre XVIII'][0]")
        # sauvegarde dans le chapitre XVIII puis rechargement de la page et reprise
        pg.evaluate("(sc) => { state.musicOn=false; state.flags=Object.assign(state.flags||{}," + FL + "); state.scene=sc; save(); }", sc)
        pg.goto(url + "r", wait_until="load"); time.sleep(2.5)
        cdp = ctx.new_cdp_session(pg); cdp.send("Network.enable"); cdp.send("Network.emulateNetworkConditions", NET)
        pg.evaluate("() => { state.musicOn=false; resume(); }")
        pg.wait_for_selector("#svLoad .svlGo", timeout=15000); time.sleep(1.6)
        shot = OUT / f"{TAG}-chargement-{vw}x{vh}.png"; pg.screenshot(path=str(shot))
        txt = pg.evaluate("() => document.querySelector('#svLoad .svlNum').textContent")
        box = pg.evaluate("() => { const r = document.querySelector('#svLoad .svlGo').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }")
        pg.tap("#svLoad .svlGo"); time.sleep(0.8)
        after = pg.evaluate("() => ({ scene: state.scene, overlay: !!document.querySelector('#svLoad:not(.out)'), actif: SylviniaChapterPreload.active(), q: SylviniaChapterPreload.queueInfo ? SylviniaChapterPreload.queueInfo() : null })")
        # avance de 12 scènes en suivant next / premier choix
        path = []
        for i in range(12):
            n = pg.evaluate("() => { const s = S[state.scene] || {}; const n = typeof s.next === 'string' ? s.next : ((s.choices || []).find((c) => c && typeof c.next === 'string' && S[c.next]) || {}).next; if (n && S[n]) { go(n); return n; } return ''; }")
            if not n: break
            path.append(n); time.sleep(0.5)
        st = pg.evaluate("() => ({ stats: SylviniaChapterPreload.stats(), q: SylviniaChapterPreload.queueInfo ? SylviniaChapterPreload.queueInfo() : null, lim: SylviniaChapterPreload.limits(), veille: window.SylviniaVideoVeille ? SylviniaVideoVeille.stats() : null })")
        mon = None
        if vw == 830:
            pg.evaluate("() => SylviniaPerfMonitor.open()"); time.sleep(1.2)
            pg.screenshot(path=str(OUT / f"{TAG}-moniteur-{vw}x{vh}.png"))
            mon = pg.evaluate("() => { const s = SylviniaPerfMonitor.snapshot(); return s.telechargements || s.downloads || Object.keys(s); }")
        res.append(dict(viewport=f"{vw}x{vh}", resumedScene=sc, loaderText=txt, skipButton=box, afterSkip=after, steps=len(path), lastScene=path[-1] if path else None, end=st, monitor=mon, errors=errs[:5]))
        ctx.close()
    b.close()
(OUT / f"{TAG}.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
for r in res: print(json.dumps(r, ensure_ascii=False)[:900])
