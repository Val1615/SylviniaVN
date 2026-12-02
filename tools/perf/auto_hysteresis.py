#!/usr/bin/env python3
"""Étape E · profil Automatique : charge artificielle (≈ 30 ms de calcul par image), puis retour au calme.
Relève chaque changement de profil (événement perf:profile) avec l'instant et la raison. Émulation Chrome, pas le vrai Fold."""
import sys, json
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1])
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    pg=b.new_page(viewport={'width':830,'height':525})
    pg.add_init_script("try{localStorage.setItem('sylvinia_perf_profil','auto')}catch(e){}")
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb=auto',wait_until='load'); pg.wait_for_timeout(3500)
    pg.evaluate(BOOT); pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(2500)
    pg.evaluate("""()=>{window.__ev=[];const t0=window.__t0=performance.now();SylviniaBus.on('perf:profile',d=>window.__ev.push({t:Math.round((performance.now()-t0)/100)/10,actif:d&&d.actif,raison:d&&d.raison}));
      window.__lourd=true;const f=()=>{if(window.__lourd){const e=performance.now()+30;while(performance.now()<e){}}requestAnimationFrame(f)};requestAnimationFrame(f)}""")
    pg.wait_for_timeout(14000); pg.evaluate("()=>{window.__lourd=false;window.__ev.push({t:Math.round((performance.now()-window.__t0)/100)/10,marque:'fin de la charge'})}")
    pg.wait_for_timeout(50000)
    ev=pg.evaluate("()=>window.__ev"); pr=pg.evaluate("()=>SylviniaFX.profil()")
    print(json.dumps({'evenements':ev,'final':pr},ensure_ascii=False,indent=1))
    b.close()
