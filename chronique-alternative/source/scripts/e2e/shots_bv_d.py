"""Voie D « La troisième chaise reste » : accord (Valurn habillé), choix de cadence (torse nu), « Une seconde »
puis reprise, jeu de rythme joué au doigt (◆ Bellirith, ● Valurn), retombée (yeux fermés), Passer, Reprendre plus
tard, fondu au noir sans jeu ni choix, souvenir sans effet sur la relation.
Usage : CA_CHROME=/usr/bin/google-chrome python3 shots_bv_d.py saves/save-rythme.json <dossier> 830x525t,1024x880t,880x1024t
Les captures floutent le sprite intime de Bellirith (rien d'explicite)."""
import os, sys, asyncio, json
from playwright.async_api import async_playwright
from common import *
SAVE=open(sys.argv[1]).read()
OUT=sys.argv[2]
VPS=[(int(v.rstrip("t").split("x")[0]), int(v.rstrip("t").split("x")[1]), v.endswith("t")) for v in (sys.argv[3] if len(sys.argv)>3 else "830x525t,1024x880t,880x1024t").split(",")]
os.makedirs(OUT, exist_ok=True)
REPORT={}
async def run(pw,w,h,touch):
    tag=f"{w}x{h}"; rep=REPORT.setdefault(tag,{})
    b=await pw.chromium.launch(executable_path=os.environ.get("CA_CHROME") or None, args=["--autoplay-policy=no-user-gesture-required"])
    ctx=await b.new_context(viewport={"width":w,"height":h},has_touch=touch,is_mobile=touch)
    await ctx.add_init_script("if(!sessionStorage.getItem('seeded')){localStorage.setItem('sylvinia-liens-autosave',%s);localStorage.removeItem('sylvinia_ca_rythme_v1');localStorage.removeItem('sylvinia_ca_rythme_prefs_v1');sessionStorage.setItem('seeded','1')}"%json.dumps(SAVE))
    p=await ctx.new_page(); errs=[]; hook(p,errs); p.set_default_timeout(9000)
    async def snap(n):
        await p.evaluate("()=>{document.querySelectorAll('img[data-sprite-channel=intimate]').forEach(i=>{i.style.filter='blur(14px) brightness(.6) saturate(.5)';});}")
        await p.wait_for_timeout(250); path=f"{OUT}/{tag}-{n}.png"; await p.screenshot(path=path); print("capture", path, flush=True)
    async def tap(loc):
        if touch: await loc.tap()
        else: await loc.click()
    relation=lambda: p.evaluate("()=>JSON.stringify((JSON.parse(localStorage.getItem('sylvinia-liens-autosave'))||{}).relationships||null)")
    valurn=lambda: p.evaluate("()=>{const i=document.querySelector('img[data-bv-sprite=valurn]');return i?{ch:i.dataset.spriteChannel,src:i.getAttribute('src')}:null}")
    step=lambda: p.evaluate("()=>document.querySelector('[data-bv-d-step]')?.dataset.bvDStep||null")
    async def options():
        for i in range(4):
            if await p.locator("dialog[open], .modal-backdrop").count()==0: break
            await p.keyboard.press("Escape"); await p.wait_for_timeout(300)
        await p.keyboard.press("Escape"); await p.wait_for_timeout(600)
        await tap(p.locator("dialog[open] button:has-text('Options'), button:has-text('Options')").first); await p.wait_for_timeout(700)
        await tap(p.locator(".opt-cat:has-text('Session'), [data-otab=session]").first); await p.wait_for_timeout(500)
    async def open_d(mode):
        await options()
        await p.evaluate("()=>{const h=[...document.querySelectorAll('h3')].find(x=>x.textContent.includes('Bellirith / Valurn'));h&&h.scrollIntoView({block:'start'})}")
        sel=p.locator("h3:has-text('Bellirith / Valurn') ~ .dev-row label:has-text('Mode') select").first
        await sel.select_option(value=mode)
        await tap(p.locator("h3:has-text('Bellirith / Valurn') ~ .dev-row button:has-text('La troisième chaise reste')").first); await p.wait_for_timeout(1200)
    async def advance_until(js, limit=120):
        for i in range(limit):
            if await p.evaluate(js): return True
            box=p.locator(".bv-voie-d .dialogue-box")
            if not await box.count(): return await p.evaluate(js)
            await tap(box.first); await p.wait_for_timeout(110)
        return False
    async def close():
        for i in range(3):
            btn=p.locator(".bv-voie-d .scene-outil.passer")
            if not await btn.count(): return
            await tap(btn.first); await p.wait_for_timeout(600)
    await p.goto(BASE); await p.wait_for_timeout(900); await p.keyboard.press("Enter"); await p.wait_for_timeout(900)
    await p.click(".t-item.principal"); await p.wait_for_timeout(2000); await close_modals(p)
    rel_before=await relation()
    # 1. Explicite : accord, Valurn habillé, Bellirith et Valurn présents.
    await open_d("explicite")
    rep["ouverture"]=await step(); rep["valurn_accord"]=await valurn()
    await snap("01-accord")
    # 2. Jusqu'au choix de cadence : Valurn torse nu (regard en coin, la joute).
    rep["choix"]=await advance_until("()=>!!document.querySelector('.bv-d-cadence')")
    rep["valurn_choix"]=await valurn()
    await snap("02-choix-cadence")
    # 3. « Une seconde » : tout s'arrête, vous décidez de reprendre.
    await tap(p.locator("[data-bv-d-choice=seconde]")); await p.wait_for_timeout(300)
    rep["seconde"]=await advance_until("()=>!!document.querySelector('.bv-d-seconde')")
    await tap(p.locator("[data-bv-d-choice=reprendre]")); await p.wait_for_timeout(300)
    rep["rythme"]=await advance_until("()=>!!document.querySelector('.rythme-layer')")
    await p.wait_for_timeout(500)
    await snap("03-rythme-consigne")
    # 4. Jeu au doigt : les 14 premiers coups tapés au toucher réel, puis un robot (pointeur tactile) finit la partie.
    await tap(p.locator(".rythme-panneau button:has-text('Commencer')").first)
    layer=p.locator(".rythme-layer"); box=await layer.bounding_box(); cx=box["x"]+box["width"]*0.5; cy=box["y"]+box["height"]*0.62
    hits=0; tapped=set()
    for i in range(4000):
        st=await p.evaluate("()=>{const r=window.__sylviniaRythme;if(!r)return null;const t=r.time();const n=r.notes().find(n=>!n.duration&&n.kind==='tap'&&n.time>t-0.02&&n.time<t+0.03);return {phase:r.phase(),t,n:n?n.index:null}}")
        if not st or st["phase"]!="play":
            if st and st["phase"]=="countdown": await p.wait_for_timeout(20); continue
            if len(tapped)>2: break
            await p.wait_for_timeout(20); continue
        if st["n"] is not None and st["n"] not in tapped:
            tapped.add(st["n"])
            if touch: await p.touchscreen.tap(cx,cy)
            else: await p.mouse.click(cx,cy)
        if len(tapped)>=14: break
        await p.wait_for_timeout(4)
    await p.wait_for_timeout(300)
    rep["toucher"]=await p.evaluate("(ids)=>{const j=window.__sylviniaRythme.judgements();return {tapes:ids.length,justes:ids.filter(i=>j[i]===1||j[i]===2).length}}", list(tapped))
    await p.evaluate("""()=>{ if(window.__bvBot) return; window.__bvBot=1; const done=new Set(); const el=document.querySelector('.rythme-layer');
      const ev=(type)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:7,isPrimary:true,clientX:el.clientWidth/2,clientY:el.clientHeight*0.6}));
      const ups=[]; const loop=()=>{ requestAnimationFrame(loop); const r=window.__sylviniaRythme; if(!r||r.phase()!=='play') return; const t=r.time();
        for(let i=ups.length-1;i>=0;i--) if(t>=ups[i]){ ev('pointerup'); ups.splice(i,1); }
        for(const n of r.notes()){ if(n.time>t+0.01) break; if(done.has(n.index)) continue; done.add(n.index);
          if(n.kind==='bait'||n.kind==='edge'||r.judgements()[n.index]!==0) continue;
          if(n.kind==='slide') continue;
          ev('pointerdown'); ups.push(n.duration>0?n.time+n.duration+0.02:t+0.05); } };
      requestAnimationFrame(loop); }""")
    shot_cross=False
    for i in range(900):
        s=await p.evaluate("()=>{const r=window.__sylviniaRythme;return r?{phase:r.phase(),sec:r.section().index,label:r.section().label}:null}")
        if not s: break
        if s["phase"]=="play" and s["sec"]==1 and not shot_cross:
            await p.wait_for_timeout(2600)
            rep["glyphes"]=await p.evaluate("()=>({b:document.querySelectorAll('.rythme-note.sig-b').length,v:document.querySelectorAll('.rythme-note.sig-v').length,label:document.querySelector('.rythme-section')?.textContent})")
            rep["valurn_croisement"]=await valurn()
            await snap("04-rythme-croisement"); shot_cross=True
        if s["phase"]=="result": break
        await p.wait_for_timeout(250)
    rep["resultat"]=await p.evaluate("()=>document.querySelector('.rythme-panneau.resultat h3')?.textContent||null")
    cont=p.locator(".rythme-panneau.resultat button").first
    if await cont.count(): await tap(cont); await p.wait_for_timeout(700)
    rep["apres_jeu"]=await step(); rep["seq_apres_jeu"]=await p.evaluate("()=>document.querySelector('.bv-voie-d .dialogue-box small')?.textContent||null")
    rep["valurn_retombee"]=await valurn()
    await advance_until("()=>/Séquence 7/.test(document.querySelector('.bv-voie-d .dialogue-box small')?.textContent||'')", 20)
    rep["valurn_retombee"]=await valurn()
    await snap("05-retombee")
    await advance_until("()=>!!document.querySelector('.bv-voie-d .intimacy-complete')", 60)
    await close()
    # 5. Accès direct au jeu (développeur) : Passer continue en narration à la séquence 4.
    await options()
    btn=p.locator("[data-rythme-route=bv-d]"); await btn.scroll_into_view_if_needed(); await tap(btn); await p.wait_for_timeout(1200)
    rep["acces_direct"]=await p.locator(".rythme-layer").count()
    await tap(p.locator(".rythme-panneau button:has-text('Lire la version écrite')").first); await p.wait_for_timeout(600)
    rep["passer"]=[await step(), await p.evaluate("()=>document.querySelector('.bv-voie-d .dialogue-box small')?.textContent||null")]
    await close()
    # 6. Reprendre plus tard : la fenêtre se ferme, la partie est conservée ; rouverte, le jeu propose de reprendre.
    await options(); btn=p.locator("[data-rythme-route=bv-d]"); await btn.scroll_into_view_if_needed(); await tap(btn); await p.wait_for_timeout(1000)
    await tap(p.locator(".rythme-panneau button:has-text('Commencer')").first); await p.wait_for_timeout(6500)
    await tap(p.locator(".rythme-pause")); await p.wait_for_timeout(400)
    await tap(p.locator(".rythme-panneau.pause button:has-text('Reprendre plus tard')")); await p.wait_for_timeout(800)
    rep["plus_tard_ferme"]=await p.locator(".bv-voie-d").count()==0
    rep["musique_apres"]=await p.evaluate("()=>{const a=[...document.querySelectorAll('audio')].map(x=>({paused:x.paused,vol:x.volume}));return a}")
    await options(); btn=p.locator("[data-rythme-route=bv-d]"); await btn.scroll_into_view_if_needed(); await tap(btn); await p.wait_for_timeout(1000)
    rep["reprise_proposee"]=await p.locator(".rythme-panneau button:has-text('Reprendre à')").count()
    await close()
    # 7. Fondu au noir : accord, puis la retombée, sans choix ni jeu.
    await open_d("ellipse")
    seen=set()
    for i in range(60):
        seen.add(await step())
        if await p.locator(".bv-d-cadence, .rythme-layer").count(): seen.add("INTERDIT"); break
        if await p.locator(".bv-voie-d .intimacy-complete").count(): break
        bx=p.locator(".bv-voie-d .dialogue-box")
        if not await bx.count(): break
        await tap(bx.first); await p.wait_for_timeout(100)
    rep["ellipse_etapes"]=sorted(x for x in seen if x)
    await close()
    rep["relation_inchangee"]= (await relation())==rel_before
    rep["erreurs"]=[e for e in errs if e[0]!='reqfail'][:5]; rep["reqfail"]=[e for e in errs if e[0]=='reqfail'][:5]
    print(tag, json.dumps(rep, ensure_ascii=False), flush=True)
    await b.close()
async def main():
    async with async_playwright() as pw:
        for v in VPS: await run(pw,*v)
    open(f"{OUT}/rapport.json","w").write(json.dumps(REPORT, ensure_ascii=False, indent=1))
asyncio.run(main())
