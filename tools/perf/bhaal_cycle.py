#!/usr/bin/env python3
"""Étape C · bris du HUD de Bhaal : déclenchement unique, nettoyage en fin d'animation, après défaite / reprise et au changement
de scène ; écouteurs posés sur les éclats ; observateurs actifs. Base (8931) contre v0.451 (8932). Émulation Chrome, pas le vrai Fold."""
import json
from playwright.sync_api import sync_playwright
BOOT = "()=>{state.musicOn=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
INIT = r"""(()=>{window.__L=0;const ae=EventTarget.prototype.addEventListener;EventTarget.prototype.addEventListener=function(t,f,o){try{if(this.classList&&this.classList.contains('fdbShard'))window.__L++}catch(e){}return ae.call(this,t,f,o)};
window.__MO=0;const O=window.MutationObserver;window.MutationObserver=class extends O{observe(...a){if(!this.__on){this.__on=1;window.__MO++}return super.observe(...a)}disconnect(){if(this.__on){this.__on=0;window.__MO--}return super.disconnect()}};})()"""
CNT="()=>{const R=BibliothequeAstrale.racine;const j=R.querySelector('.jeu');return {boites:R.querySelectorAll('.fdbShards').length+document.querySelectorAll('.fdbShards').length,eclats:R.querySelectorAll('.fdbShard').length+document.querySelectorAll('.fdbShard').length,classes:j?[...j.classList].filter(c=>/^fdb/.test(c)).join(' '):'',observateursActifs:window.__MO,ecouteursEclats:window.__L,noeudsShadow:R.querySelectorAll('*').length}}"
PEAK="(ms)=>new Promise(r=>{let mb=0,me=0;const t0=performance.now();const f=()=>{const R=BibliothequeAstrale.racine;mb=Math.max(mb,R.querySelectorAll('.fdbShards').length);me=Math.max(me,R.querySelectorAll('.fdbShard').length);if(performance.now()-t0<ms)requestAnimationFrame(f);else r({boitesMax:mb,eclatsMax:me})};f()})"
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for tag,port in [('base',8931),('new',8932)]:
        R={}
        pg=b.new_page(viewport={'width':830,'height':525}); pg.add_init_script(INIT)
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:120]))
        pg.goto(f'http://127.0.0.1:{port}/index.html?nopreload=1&c={tag}',wait_until='load'); pg.wait_for_timeout(4000); pg.evaluate(BOOT)
        R['avantBhaal']=pg.evaluate(CNT)
        pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>go('c18_sceau')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{window.__L=0;go('c18_sceau_2')}")
        R['bris.pics']=pg.evaluate(PEAK,2600)
        R['bris.fin']=pg.evaluate(CNT)
        # double déclenchement : on rejoue la scène et on force des resynchronisations
        pg.evaluate("()=>{go('c18_sceau_2');render();render()}")
        R['rejouer.pics']=pg.evaluate(PEAK,2000); R['rejouer.fin']=pg.evaluate(CNT)
        # défaite puis reprise
        pg.evaluate("()=>go('c18_bh_gameover_bhaal')"); pg.wait_for_timeout(2500)
        R['defaite']=pg.evaluate(CNT)
        pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(1500)
        R['reprise']=pg.evaluate(CNT)
        pg.evaluate("()=>go('c18_sceau')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{window.__L=0;go('c18_sceau_2')}")
        R['bris2.pics']=pg.evaluate(PEAK,2600); R['bris2.fin']=pg.evaluate(CNT)
        # changement de scène en plein bris
        pg.evaluate("()=>go('c18_sceau')"); pg.wait_for_timeout(1200)
        pg.evaluate("()=>go('c18_sceau_2')"); pg.wait_for_timeout(450)
        R['coupe.pendant']=pg.evaluate(CNT)
        pg.evaluate("()=>go('c17_m1')"); pg.wait_for_timeout(2600)
        R['coupe.apres']=pg.evaluate(CNT)
        R['erreurs']=errs[:3]
        res[tag]=R; print(tag); [print('  ',k,v) for k,v in R.items()]
        pg.close()
    b.close()
json.dump(res,open('/workspace/integration/fluidite-c/bhaal_cycle.json','w'),indent=1,ensure_ascii=False)
