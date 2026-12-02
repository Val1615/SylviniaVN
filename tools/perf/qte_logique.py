#!/usr/bin/env python3
"""Étape C · usage : PORT_BASE 8931 et PORT_NOUVEAU 8932 servis en local (voir docs/production/performance_optimization.md)."""
"""Étape C · logique des réflexes inchangée : base (8931) contre v0.451 (8932). Mêmes scènes, mêmes actions, on compare
issue (scène atteinte) et durée réelle jusqu'à l'échec. Émulation Chrome sans GPU, pas le vrai Fold."""
import json, sys
from playwright.sync_api import sync_playwright
BOOT = "()=>{state.musicOn=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
WAITSC="()=>new Promise(r=>{const s=state.scene,t0=performance.now();const f=()=>{if(state.scene!==s)return r({to:state.scene,ms:Math.round(performance.now()-t0)});if(performance.now()-t0>12000)return r({to:null,ms:-1});setTimeout(f,10)};f()})"
def press(pg):
    pg.evaluate("()=>{const b=document.getElementById('fdStageQteBtn');const r=b.getBoundingClientRect();const o={bubbles:true,cancelable:true,composed:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2,pointerId:1,isPrimary:true};b.dispatchEvent(new PointerEvent('pointerdown',o));b.dispatchEvent(new PointerEvent('pointerup',o))}")
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for tag,port in [('base',8931),('new',8932)]:
        R={}
        pg=b.new_page(viewport={'width':830,'height':525})
        pg.goto(f'http://127.0.0.1:{port}/index.html?nopreload=1&q={tag}',wait_until='load'); pg.wait_for_timeout(4000)
        pg.evaluate(BOOT)
        def enter(sc, pre=None):
            if pre: pg.evaluate(f"()=>go('{pre}')"); pg.wait_for_timeout(1200)
            pg.evaluate(f"()=>go('{sc}')"); pg.wait_for_timeout(30)
            return pg.evaluate("()=>SylviniaFinaleDuels.qteActive()")
        for sc,pre in [('c17_m1_qte','c17_m1'),('c18_ip_flux','c18_ip_maitrise'),('c18_bh_blizzard_qte','c18_bh_blizzard')]:
            q=enter(sc,pre); R[sc+'.info']={'total':q and q['total'],'wait':q and q['wait']}
            R[sc+'.sansAppui']=pg.evaluate(WAITSC)
            enter(sc,pre); press(pg); pg.wait_for_timeout(50)
            R[sc+'.appuiTropTot(<inputAt)']=pg.evaluate("()=>({qte:!!SylviniaFinaleDuels.qteActive(),scene:state.scene})")
            pg.wait_for_timeout(700); press(pg); pg.wait_for_timeout(300)
            R[sc+'.appuiA750ms']=pg.evaluate("()=>state.scene")
            # pause : couche ouverte pendant 1 s
            enter(sc,pre); pg.wait_for_timeout(500)
            pg.evaluate("()=>{const c=BibliothequeAstrale.racine.querySelector('#couche');if(c){c.classList.add('ouverte');setTimeout(()=>c.classList.remove('ouverte'),1000)}}")
            r=pg.evaluate(WAITSC); r['ms']+=500; R[sc+'.pause1s']=r
        sc='c18_arcane_wait'; pre='c18_choix_arcane'
        q=enter(sc,pre); R[sc+'.info']={'total':q and q['total'],'wait':q and q['wait'],'phase':q and q['phase']}
        R[sc+'.sansAppui']=pg.evaluate(WAITSC)
        enter(sc,pre); pg.wait_for_timeout(700); press(pg); pg.wait_for_timeout(60)
        R[sc+'.appuiPendantArmement']=pg.evaluate("()=>({qte:!!SylviniaFinaleDuels.qteActive(),phase:(SylviniaFinaleDuels.qteActive()||{}).phase,hint:(document.getElementById('fdStageQteHint')||{}).textContent,early:!!document.querySelector('#fdStageQteHint.early')})")
        try:
            pg.wait_for_function("()=>(SylviniaFinaleDuels.qteActive()||{}).phase==='open'",timeout=8000)
            pg.wait_for_timeout(200); press(pg); pg.wait_for_timeout(300)
            R[sc+'.appuiDansFenetre']=pg.evaluate("()=>state.scene")
        except Exception as e:
            R[sc+'.appuiDansFenetre']='ERREUR '+str(e)[:80]+' scene='+pg.evaluate("()=>state.scene")+' q='+json.dumps(pg.evaluate("()=>SylviniaFinaleDuels.qteActive()"))
        res[tag]=R
        print(tag,json.dumps(R,ensure_ascii=False),flush=True)
        pg.close()
    b.close()
json.dump(res,open('/workspace/integration/fluidite-c/qte_logic.json','w'),indent=1,ensure_ascii=False)
