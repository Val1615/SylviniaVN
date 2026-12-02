#!/usr/bin/env python3
"""Projet Fluidité · étape F · d'où vient la croissance ? Chaque action est répétée seule, puis ramassage de la mémoire et relevé
(nœuds, écouteurs, canvas, vidéos en lecture, observateurs, intervalles). Émulation Chrome. Usage : fuites_f.py PORT [actions]"""
import sys, json
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); ONLY=sys.argv[2].split(',') if len(sys.argv)>2 else None
sys.path.insert(0,'.')
from session_longue import INIT, BOOT, COMPTE, HIDE, SHOW
ACTIONS={
 'scenes':("()=>{}",["s01","c10_02"],10),
 'duel':("()=>{}",["c17_m1","s01"],8),
 'souvenirs':("()=>{}",["c18_souvenirs_2","c18_choix_hylee"],8),
 'bhaal':("()=>{}",["c18_bh_blizzard","c18_sceau_2","s01"],5),
 'bascule':("()=>{BibliothequeAstrale.basculer('classique')}",None,8),
 'menus':("()=>{BibliothequeAstrale.aller('#/codex/entrees')}",None,8),
 'arriere_plan':(None,None,8),
 'taille':(None,None,8),
 'gameover':(None,None,5),
 'generique':(None,None,2),
}
def mesure(pg,cdp):
    cdp.send('HeapProfiler.collectGarbage'); pg.wait_for_timeout(200); cdp.send('HeapProfiler.collectGarbage')
    dc=cdp.send('Memory.getDOMCounters'); c=pg.evaluate(COMPTE)
    return {'noeuds':dc['nodes'],'ecouteurs':dc['jsEventListeners'],'canvas':c['canvas'],'videos':c['videos'],'videosEnLecture':c['videosEnLecture'],'obs':sum(c['observateurs'].values()),'iv':c['intervalles'],
            'tasMo':round(cdp.send('Runtime.getHeapUsage')['usedSize']/1048576,2)}
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for nm,(js,scs,n) in ACTIONS.items():
        if ONLY and nm not in ONLY: continue
        ctx=b.new_context(viewport={'width':1024,'height':880},has_touch=True); pg=ctx.new_page(); pg.add_init_script(INIT)
        cdp=ctx.new_cdp_session(pg); cdp.send('HeapProfiler.enable')
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb=fu{nm}',wait_until='load'); pg.wait_for_timeout(3500)
        pg.evaluate("()=>{const b=BibliothequeAstrale.racine.querySelector('[data-act=entrer]'); if(b) b.click()}"); pg.wait_for_timeout(600)
        pg.evaluate(BOOT); pg.evaluate("()=>go('s01')"); pg.wait_for_timeout(1500)
        def un(i):
            if scs:
                for s in scs: pg.evaluate(f"()=>go('{s}')"); pg.wait_for_timeout(900)
            elif nm=='bascule': pg.evaluate("()=>BibliothequeAstrale.basculer('classique')"); pg.wait_for_timeout(700); pg.evaluate("()=>BibliothequeAstrale.basculer('biblio')"); pg.wait_for_timeout(700)
            elif nm=='menus':
                for h in ['#/codex/entrees','#/reglages/performances','#/titre','#/jeu']: pg.evaluate(f"()=>BibliothequeAstrale.aller('{h}')"); pg.wait_for_timeout(600)
            elif nm=='arriere_plan': pg.evaluate(HIDE); pg.wait_for_timeout(600); pg.evaluate(SHOW); pg.wait_for_timeout(600)
            elif nm=='taille':
                for W,H in [(830,525),(880,1024),(1024,880)]: pg.set_viewport_size({'width':W,'height':H}); pg.wait_for_timeout(500)
            elif nm=='gameover':
                pg.evaluate("()=>{save();const g=Object.keys(S).filter(k=>S[k]&&S[k].fgameover);go(g[0])}"); pg.wait_for_timeout(2000)
                pg.evaluate("()=>{load();setScreen('game');go(state.scene)}"); pg.wait_for_timeout(1200)
            elif nm=='generique':
                pg.evaluate("()=>go('c19_bilan')"); pg.wait_for_timeout(5000); pg.evaluate("()=>{try{SylviniaGenerique.passer()}catch(e){}}"); pg.wait_for_timeout(3000)
                pg.evaluate("()=>{try{const b=[...document.querySelectorAll('button'),...BibliothequeAstrale.racine.querySelectorAll('button')].find(x=>/Retour au menu principal/i.test(x.textContent)&&x.offsetParent);if(b)b.click()}catch(e){}}"); pg.wait_for_timeout(4000)
                pg.evaluate(BOOT); pg.evaluate("()=>go('s01')"); pg.wait_for_timeout(1500)
        un(0); pg.evaluate("()=>go('s01')"); pg.wait_for_timeout(1200); m0=mesure(pg,cdp)
        for i in range(n): un(i)
        pg.evaluate("()=>{try{setScreen('game');go('s01')}catch(e){}}"); pg.wait_for_timeout(1500); m1=mesure(pg,cdp)
        extra=pg.evaluate("()=>{const R=BibliothequeAstrale.racine;return [...document.querySelectorAll('video'),...R.querySelectorAll('video')].filter(v=>!v.paused).map(v=>(v.id||v.className)+' '+(v.currentSrc||'').split('/').pop())}")
        res[nm]={'repetitions':n,'avant':m0,'apres':m1,'par_repetition':{k:round((m1[k]-m0[k])/n,2) for k in m0},'videos_en_lecture':extra}
        print(nm,json.dumps(res[nm],ensure_ascii=False),flush=True); ctx.close()
    b.close()
json.dump(res,open(f'fuites_{PORT}.json','w'),indent=1,ensure_ascii=False)
