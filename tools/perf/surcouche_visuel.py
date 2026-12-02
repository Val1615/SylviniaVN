#!/usr/bin/env python3
"""Projet Fluidité · étape D · captures figées de la Bibliothèque astrale (émulation Chrome des tailles du Fold, pas le vrai téléphone)
et bascule classique <-> Bibliothèque dans les deux sens. Usage : capture_d.py PORT TAG dossier [tailles]"""
import sys, json, os
from playwright.sync_api import sync_playwright
PORT = int(sys.argv[1]); TAG = sys.argv[2]; OUT = sys.argv[3]
SIZES = [tuple(int(v) for v in s.split('x')) for s in (sys.argv[4] if len(sys.argv) > 4 else '830x525,1024x880,880x1024').split(',')]
os.makedirs(OUT, exist_ok=True)
BOOT = "()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
# hasard déterministe (mêmes particules des deux côtés)
INIT = "(()=>{let s=123456789;Math.random=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%1000000)/1000000}})()"
FREEZE = """()=>{const R=BibliothequeAstrale.racine;document.querySelectorAll('video').forEach(v=>{try{v.pause();v.currentTime=0}catch(e){}});R.querySelectorAll('video').forEach(v=>{try{v.pause();v.currentTime=0}catch(e){}});
[...document.getAnimations(),...R.getAnimations()].forEach(a=>{try{a.pause();a.currentTime=0}catch(e){}});
const p=R.getElementById('particules');if(p)p.style.visibility='hidden';return true}"""
UNFREEZE = "()=>{const R=BibliothequeAstrale.racine;[...document.getAnimations(),...R.getAnimations()].forEach(a=>{try{a.play()}catch(e){}});const p=R.getElementById('particules');if(p)p.style.visibility=''}"
ETAT = """()=>{const R=BibliothequeAstrale.racine,e=BibliothequeAstrale.etat();const t=R.querySelector('.dlg-texte');return {ecran:e.ecran,J:e.J,scene:state.scene,
 texte:t?t.textContent:'',nom:(R.querySelector('.plaque-nom .nom')||{}).textContent||'',choix:[...R.querySelectorAll('.choix button')].map(b=>b.textContent.trim().slice(0,60)),
 hud:!!(R.querySelector('.combat-hud')&&!R.querySelector('.combat-hud').hidden),biblio:document.body.classList.contains('ui-biblio'),
 hostVisible:getComputedStyle(document.getElementById('bA-host')).display!=='none',appVisible:getComputedStyle(document.getElementById('app')).display!=='none',
 classiqueTexte:(document.getElementById('text')||{}).textContent||''}}"""
def snap(pg, name):
    pg.wait_for_timeout(200); pg.evaluate(FREEZE); pg.wait_for_timeout(120)
    a = pg.screenshot()
    for _ in range(4):
        b = pg.screenshot()
        if a == b: break
        a = b
    open(f'{OUT}/{name}.png', 'wb').write(a); pg.evaluate(UNFREEZE)
def plein(pg, ms=9000):
    pg.wait_for_function("()=>{const d=BibliothequeAstrale.racine.querySelector('.dlg');return d&&d.classList.contains('plein')}", timeout=ms)
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--mute-audio'])
    for (W, H) in SIZES:
        tag = f'{W}x{H}'; R = {}
        ctx = b.new_context(viewport={'width': W, 'height': H}, has_touch=True); pg = ctx.new_page(); pg.add_init_script(INIT)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cap={TAG}{W}', wait_until='load'); pg.wait_for_timeout(4000)
        pg.evaluate("()=>localStorage.setItem('x','1')")
        pg.evaluate(BOOT); pg.evaluate("()=>{try{SylviniaPerf.mute('duels',true);SylviniaPerf.mute('atmos',true)}catch(e){}}")
        for sc, nm in [('c17_m0', 'recit'), ('c18_choix_arcane', 'choix'), ('c17_m1', 'duel'), ('c18_sceau', 'sceau'), ('c19_serment_6', 'serment')]:
            pg.evaluate(f"()=>go('{sc}')"); pg.wait_for_timeout(600)
            try: plein(pg)
            except Exception: pass
            pg.wait_for_timeout(1800)
            R[nm] = pg.evaluate(ETAT); snap(pg, f'{nm}-{tag}')
        # page suivante (pagination) puis retour au récit pour la bascule
        pg.evaluate("()=>go('c17_m0')"); pg.wait_for_timeout(600); plein(pg); pg.wait_for_timeout(1200)
        avant = pg.evaluate(ETAT)
        pg.evaluate("()=>BibliothequeAstrale.basculer('classique')"); pg.wait_for_timeout(1500)
        cl = pg.evaluate(ETAT); open(f'{OUT}/bascule-classique-{tag}.png', 'wb').write(pg.screenshot())
        pg.evaluate("()=>BibliothequeAstrale.basculer('biblio')"); pg.wait_for_timeout(800)
        try: plein(pg)
        except Exception: pass
        pg.wait_for_timeout(1500)
        apres = pg.evaluate(ETAT); snap(pg, f'bascule-retour-{tag}')
        # bascule pendant un duel
        pg.evaluate("()=>go('c17_m1')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>BibliothequeAstrale.basculer('classique')"); pg.wait_for_timeout(1200)
        dcl = pg.evaluate(ETAT)
        pg.evaluate("()=>BibliothequeAstrale.basculer('biblio')"); pg.wait_for_timeout(1500)
        dap = pg.evaluate(ETAT)
        R['bascule'] = {'avant': avant, 'classique': cl, 'retour': apres, 'duel_classique': dcl, 'duel_retour': dap}
        R['errors'] = errs[:5]
        res[tag] = R; ctx.close()
        print(tag, 'ok', len(errs), flush=True)
    b.close()
json.dump(res, open(f'{OUT}/etat.json', 'w'), indent=1, ensure_ascii=False)
