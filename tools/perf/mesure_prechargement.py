#!/usr/bin/env python3
"""Mesures étape B : premier écran jouable, pics de téléchargements, fréquence d'affichage, mémoire sur changements de chapitre.
Usage : mesure_b.py PORT TAG MODE  (MODE = jouable | complet | memoire | qte)
Émulation Chrome sans tête (pas le vrai Fold), réseau bridé par CDP."""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

PORT, TAG, MODE = sys.argv[1], sys.argv[2], sys.argv[3]
VW, VH = (int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else "830x525").split("x"))
OUT = Path(__import__("os").environ.get("OUT", "/tmp/sylvinia-perf-b")); OUT.mkdir(exist_ok=True)
URL = f"http://127.0.0.1:{PORT}/index.html?cb={TAG}{int(time.time())}"
NET = dict(offline=False, latency=40, downloadThroughput=int(40e6 / 8), uploadThroughput=int(10e6 / 8))  # « 4G correcte » 40 Mbit/s

INIT = r"""
(() => {
  const T = window.__pb = { live: 0, peak: 0, peakPlay: 0, started: [], ends: 0, phase: 'load', ui: [], playStarts: 0 };
  const of = window.fetch.bind(window);
  window.fetch = function (u, o) {
    const url = String(u && u.url || u);
    if (!/assets\//.test(url)) return of(u, o);
    T.live++; T.peak = Math.max(T.peak, T.live); if (T.phase === 'play') { T.peakPlay = Math.max(T.peakPlay, T.live); T.playStarts++; }
    T.started.push([performance.now() | 0, url.split('/').pop(), T.phase]);
    let done = false; const end = () => { if (!done) { done = true; T.live--; T.ends++; } };
    return of(u, o).then((r) => {
      if (!r.body) { end(); return r; }
      const rd = r.body.getReader();
      const s = new ReadableStream({ pull(c) { return rd.read().then(({ done: d, value }) => { if (d) { end(); c.close(); } else c.enqueue(value); }, (e) => { end(); c.error(e); }); }, cancel(e) { end(); return rd.cancel(e); } });
      return new Response(s, { status: r.status, statusText: r.statusText, headers: r.headers });
    }, (e) => { end(); throw e; });
  };
  const od = HTMLImageElement.prototype.decode;
  if (od) { T.dLive = 0; T.dPeak = 0; HTMLImageElement.prototype.decode = function () { T.dLive++; T.dPeak = Math.max(T.dPeak, T.dLive); const p = od.call(this); const e = () => { T.dLive--; }; p.then(e, e); return p; }; }
  const obsRoot = () => { if (!document.documentElement) return setTimeout(obsRoot, 5); new MutationObserver(() => {
    const l = document.getElementById('svLoad');
    if (l && !T.obs) {
      T.obs = new MutationObserver(() => { T.ui.push(performance.now() | 0); });
      T.obs.observe(l, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style'] });
      T.shown = performance.now() | 0;
    }
    if (!l && T.obs) { T.obs.disconnect(); T.obs = null; T.gone = performance.now() | 0; }
  }).observe(document.documentElement, { childList: true, subtree: true }); }; obsRoot();
})();
"""

BOOT = r"""(sc) => {
  state.musicOn = false;
  state.flags = Object.assign(state.flags || {}, { s01AssaultComplete: true, chapter15Complete: true, chapter17Complete: true, chapter18Complete: true, chapter4DComplete: true });
  if (sc) state.scene = sc;
  window.__pb.t0 = performance.now() | 0;
  setScreen('game'); if (typeof render === 'function') render();
}"""

def first_scenes(pg):
    return pg.evaluate("""() => { const P = window.SylviniaChapterPreload; const ch = P.chapters(); const out = {};
      for (const k of Object.keys(ch)) out[k] = ch[k][0]; return out; }""")

def bg_ready(pg):
    # P1 : fond + personnages + musique de la scène courante, mesurés par Resource Timing.
    return pg.evaluate("""() => {
      const sc = S[state.scene] || {}; const R = (k) => { if (!k) return ''; const v = (typeof A !== 'undefined' && A[k]) || (window.CODEX_IMAGES && CODEX_IMAGES[k]) || k; return typeof v === 'string' ? v : ''; };
      const want = [R(sc.bg), R(sc.music)].concat([...(((window.BibliothequeAstrale && BibliothequeAstrale.racine) || document).querySelectorAll('.jeu img, .jeu-perso img, .perso img'))].map((i) => i.getAttribute('src') || '').filter((u) => /assets[/]/.test(u))).filter(Boolean);
      const ents = performance.getEntriesByType('resource');
      const res = want.map((u) => { const n = decodeURIComponent(u.split('/').pop()); const e = ents.filter((x) => decodeURIComponent(x.name).endsWith(n)).map((x) => x.responseEnd).filter((x) => x > 0); return [n, e.length ? Math.min(...e) | 0 : null]; });
      return res; }""")

def mem(pg, cdp):
    cdp.send("HeapProfiler.collectGarbage"); time.sleep(0.4)
    m = {x["name"]: x["value"] for x in cdp.send("Performance.getMetrics")["metrics"]}
    j = pg.evaluate("""() => { const P = window.SylviniaChapterPreload; const h = P.heldInfo ? P.heldInfo() : [];
      const sh = (window.BibliothequeAstrale && BibliothequeAstrale.racine) || null;
      const vids = [...document.querySelectorAll('video')].concat(sh ? [...sh.querySelectorAll('video')] : []);
      const pl = (v) => !v.paused && !v.ended;
      const st = P.stats();
      return { held: h.length, heldMo: +(h.reduce((t, x) => t + x.w * x.h * 4, 0) / 1048576).toFixed(1), videos: vids.length, videosPlaying: vids.filter(pl).length,
        videosPlayingHidden: vids.filter((v) => pl(v) && !v.getClientRects().length).map((v) => (v.className || v.id || 'video') + ':' + String(v.currentSrc || '').split('/').pop()),
        audios: document.querySelectorAll('audio').length, inflight: st.inflight, queued: st.queued, failed: st.failed, scene: state.scene }; }""")
    j.update(heapMo=round(m["JSHeapUsedSize"] / 1048576, 1), nodes=int(m["Nodes"]), listeners=int(m["JSEventListeners"]))
    return j

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--mute-audio", "--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=1)
    ctx.add_init_script(INIT)
    pg = ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
    cdp = ctx.new_cdp_session(pg); cdp.send("Performance.enable"); cdp.send("Network.enable")
    cdp.send("Network.setCacheDisabled", {"cacheDisabled": False})
    pg.goto(URL, wait_until="load"); time.sleep(2.5)
    firsts = first_scenes(pg)
    res = {"tag": TAG, "mode": MODE, "viewport": f"{VW}x{VH}"}
    if MODE in ("jouable", "complet"):
        target = sys.argv[5] if len(sys.argv) > 5 else "Chapitre XVI"
        sc = firsts[target]
        cdp.send("Network.emulateNetworkConditions", NET)
        pg.evaluate(BOOT, sc)
        if MODE == "jouable":
            pg.wait_for_function("() => document.querySelector('#svLoad .svlGo')", timeout=20000)
            pg.evaluate("() => { window.__pb.tSkip = performance.now() | 0; window.__pb.phase = 'play'; document.querySelector('#svLoad .svlGo').click(); }")
            t_end = time.time() + 25
            ready = None
            while time.time() < t_end:
                r = bg_ready(pg)
                if r and all(x[1] for x in r): ready = r; break
                time.sleep(0.1)
            time.sleep(5)
            T = pg.evaluate("() => { const T = window.__pb; return { t0: T.t0, shown: T.shown, tSkip: T.tSkip, peak: T.peak, peakPlay: T.peakPlay, playStarts: T.playStarts, live: T.live, startedBeforeSkip: T.started.filter((x) => x[2] === 'load').length }; }")
            r = ready or bg_ready(pg)
            p1 = max((x[1] or 10**9) for x in r) if r else None
            res.update(scene=sc, chapter=target, p1=r, msP1=(p1 - T["t0"]) if p1 and p1 < 10**9 else None, **T)
        else:
            pg.wait_for_function("() => window.__pb.gone || (window.__pb.shown && !document.getElementById('svLoad'))", timeout=240000, polling=200)
            T = pg.evaluate("() => { const T = window.__pb; const dPeak = T.dPeak; const ui = T.ui.filter((t) => t >= T.shown && t <= (T.gone || 1e12)); const dur = ((T.gone || performance.now()) - T.shown) / 1000; return { t0: T.t0, shown: T.shown, gone: T.gone, peak: T.peak, starts: T.started.length, uiMutations: ui.length, uiPerSec: +(ui.length / dur).toFixed(1), dPeak, stats: SylviniaChapterPreload.stats() }; }")
            res.update(scene=sc, chapter=target, msFull=T["gone"] - T["t0"], **T)
    elif MODE == "course":
        # changement de chapitre pendant le chargement : XVI puis IX 0,6 s plus tard ; l'ancienne session ne doit plus agir
        cdp.send("Network.emulateNetworkConditions", NET)
        old = set(pg.evaluate("() => SylviniaChapterPreload.chapterAssets('Chapitre XVI').map((a) => a.url.split('/').pop())"))
        new = set(pg.evaluate("() => SylviniaChapterPreload.chapterAssets('Chapitre IX').map((a) => a.url.split('/').pop())"))
        only_old = old - new
        pg.evaluate(BOOT, firsts["Chapitre XVI"]); time.sleep(0.6)
        pg.evaluate("(sc) => { window.__pb.tSwitch = performance.now() | 0; go(sc); }", firsts["Chapitre IX"])
        samples = []
        for t in range(0, 32, 2):
            samples.append(pg.evaluate("(t) => ({ t, overlays: document.querySelectorAll('#svLoad:not(.out)').length, titre: (document.querySelector('#svLoad:not(.out) .svlTitle') || {}).textContent || '', actif: SylviniaChapterPreload.active() })", t))
            time.sleep(2)
        T = pg.evaluate("() => { const T = window.__pb; return { tSwitch: T.tSwitch, peak: T.peak, started: T.started.filter((x) => x[0] > T.tSwitch).map((x) => x[1]), dPeak: T.dPeak }; }")
        res.update(samples=samples, oldOnlyStartedAfterSwitch=[x for x in T["started"] if x in only_old], peak=T["peak"], dPeak=T["dPeak"], stats=pg.evaluate("() => SylviniaChapterPreload.stats()"))
    elif MODE == "qte":
        # suspension (simulée : SylviniaFinaleDuels.qteActive renvoie un QTE actif) : aucun départ P2 à P4
        cdp.send("Network.emulateNetworkConditions", NET)
        pg.evaluate(BOOT, firsts["Chapitre IX"]); time.sleep(0.8)
        pg.evaluate("() => SylviniaChapterPreload.skip()"); time.sleep(2.5)
        pg.evaluate("() => { window.__pb.tQ = performance.now() | 0; const D = window.SylviniaFinaleDuels; window.__pb.qa = D.qteActive; D.qteActive = () => ({ id: 'simule' }); }")
        time.sleep(6)
        T = pg.evaluate("() => { const T = window.__pb; return { during: T.started.filter((x) => x[0] > T.tQ + 50).length, liveAtEnd: T.live }; }")
        pg.evaluate("() => { window.__pb.tE = performance.now() | 0; window.SylviniaFinaleDuels.qteActive = window.__pb.qa; }"); time.sleep(3)
        T2 = pg.evaluate("() => { const T = window.__pb; return T.started.filter((x) => x[0] > T.tE).length; }")
        res.update(startsDuringSuspension=T["during"], liveAtEnd=T["liveAtEnd"], startsAfterResume3s=T2, stats=pg.evaluate("() => SylviniaChapterPreload.stats()"))
    elif MODE == "memoire":
        seq = ["Chapitre I", "Chapitre V", "Chapitre IX", "Chapitre X-G", "Chapitre XII_G", "Chapitre XIV", "Chapitre XVII", "Chapitre XVIII"]
        pg.evaluate(BOOT, firsts["Introduction"]); time.sleep(3)
        try: pg.evaluate("() => SylviniaChapterPreload.skip()")
        except Exception: pass
        time.sleep(2)
        rows = [dict(step=0, chapter="Introduction", **mem(pg, cdp))]
        for i, k in enumerate(seq, 1):
            pg.evaluate("(sc) => { go(sc); }", firsts[k]); time.sleep(0.6)
            pg.evaluate("() => SylviniaChapterPreload.skip()"); time.sleep(6)
            rows.append(dict(step=i, chapter=k, **mem(pg, cdp)))
        res["rows"] = rows
    res["errors"] = errs[:6]
    (OUT / f"{TAG}-{MODE}-{VW}x{VH}.json").write_text(json.dumps(res, ensure_ascii=False, indent=1))
    print(json.dumps({k: v for k, v in res.items() if k not in ("rows",)}, ensure_ascii=False)[:1500])
    if "rows" in res:
        for r in res["rows"]: print(r)
    b.close()
