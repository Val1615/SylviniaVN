#!/usr/bin/env python3
"""Étape E · captures de l'écran d'options (profils graphiques) dans les deux interfaces, aux 3 tailles du Fold.
Émulation Chrome, pas le vrai téléphone. Usage : options_e.py PORT dossier"""
import sys, os, json
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for W,H in [(830,525),(1024,880),(880,1024)]:
        tag=f'{W}x{H}'; R={}
        ctx=b.new_context(viewport={'width':W,'height':H},has_touch=True); pg=ctx.new_page()
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:160]))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1',wait_until='load'); pg.wait_for_timeout(4000)
        # Bibliothèque astrale (avertissement accepté d'abord)
        pg.evaluate("()=>{const b=BibliothequeAstrale.racine.querySelector('[data-act=entrer]'); if(b) b.click()}"); pg.wait_for_timeout(1200)
        pg.evaluate("()=>BibliothequeAstrale.aller('#/titre')"); pg.wait_for_timeout(1200)
        pg.evaluate("()=>BibliothequeAstrale.aller('#/reglages/performances')"); pg.wait_for_timeout(1500)
        pg.screenshot(path=f'{OUT}/ba-reglages-perf-{tag}.png')
        R['ba_fiches']=pg.evaluate("()=>[...BibliothequeAstrale.racine.querySelectorAll('.rg-fiche')].map(b=>{const r=b.getBoundingClientRect();return {t:b.querySelector('b').textContent,w:Math.round(r.width),h:Math.round(r.height),actif:b.classList.contains('actif')}})")
        pg.evaluate("()=>BibliothequeAstrale.racine.querySelector('.rg-fiche[data-profil=performance]').click()"); pg.wait_for_timeout(700)
        pg.screenshot(path=f'{OUT}/ba-reglages-perf-performance-{tag}.png')
        R['ba_apres']=pg.evaluate("()=>({profil:SylviniaFX.profil(),actif:[...BibliothequeAstrale.racine.querySelectorAll('.rg-fiche.actif')].map(b=>b.dataset.profil),etat:(BibliothequeAstrale.racine.querySelector('.rg-perf-etat')||{}).textContent})")
        pg.evaluate("()=>SylviniaFX.setProfil('auto')"); pg.wait_for_timeout(300)
        # interface classique : écran titre, accordéon Options ouvert
        pg.evaluate("()=>BibliothequeAstrale.aller('#/titre')"); pg.wait_for_timeout(600)
        pg.evaluate("()=>BibliothequeAstrale.basculer('classique')"); pg.wait_for_timeout(900)
        pg.evaluate("()=>{try{setScreen('title')}catch(e){}; const d=document.getElementById('easyModeToggle').closest('details'); if(d) d.open=true}"); pg.wait_for_timeout(900)
        pg.evaluate("()=>{const c=document.getElementById('svPerfCard'); if(c) c.scrollIntoView({block:'center'})}"); pg.wait_for_timeout(400)
        pg.screenshot(path=f'{OUT}/classique-options-{tag}.png')
        R['cl_boutons']=pg.evaluate("()=>[...document.querySelectorAll('#svPerfCard .svPerfBtn')].map(b=>{const r=b.getBoundingClientRect();const vis=r.bottom<=innerHeight&&r.top>=0;return {t:b.querySelector('b').textContent,w:Math.round(r.width),h:Math.round(r.height),visible:vis,on:b.classList.contains('on')}})")
        pg.evaluate("()=>document.querySelector('#svPerfCard .svPerfBtn[data-profil=performance]')?.click()"); pg.wait_for_timeout(600)
        pg.screenshot(path=f'{OUT}/classique-options-performance-{tag}.png')
        R['cl_apres']=pg.evaluate("()=>({profil:SylviniaFX.profil().choix,on:[...document.querySelectorAll('#svPerfCard .svPerfBtn.on')].map(b=>b.dataset.profil)})")
        pg.evaluate("()=>SylviniaFX.setProfil('auto')")
        R['errors']=errs; res[tag]=R; ctx.close(); print(tag,json.dumps(R,ensure_ascii=False),flush=True)
    b.close()
json.dump(res,open(f'{OUT}/etat.json','w'),indent=1,ensure_ascii=False)
