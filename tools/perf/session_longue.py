#!/usr/bin/env python3
"""Projet Fluidité · étape F · session longue accélérée : changements de chapitre, duels, Game Over et reprise, bascules d'interface,
menus, Codex, arrière-plan simulé, changements de taille du Fold. Après chaque cycle, ramassage de la mémoire puis relevé des compteurs.
Chrome sans GPU, émulation, pas le vrai téléphone. Usage : session_longue.py PORT TAG sortie.json [cycles]"""
import sys, json, time
from playwright.sync_api import sync_playwright
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter16Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
INIT=r"""(()=>{const T=window.__T={iv:new Set(),to:new Set(),obs:new Set(),raf:0};
const si=setInterval,ci=clearInterval,st=setTimeout,ct=clearTimeout;
window.setInterval=function(f,d,...a){const id=si.call(window,f,d,...a);T.iv.add(id);return id};window.clearInterval=function(id){T.iv.delete(id);return ci.call(window,id)};
window.setTimeout=function(f,d,...a){let id;const g=typeof f==='function'?function(){T.to.delete(id);return f.apply(this,arguments)}:f;id=st.call(window,g,d,...a);T.to.add(id);return id};
window.clearTimeout=function(id){T.to.delete(id);return ct.call(window,id)};
const ra=requestAnimationFrame;window.requestAnimationFrame=function(f){T.raf++;return ra.call(window,f)};
for(const N of ['MutationObserver','ResizeObserver','IntersectionObserver']){const O=window[N];if(!O)continue;
 const P=class extends O{constructor(cb,o){super(cb,o);this.__n=N}observe(...a){T.obs.add(this);return super.observe(...a)}disconnect(){T.obs.delete(this);return super.disconnect()}};window[N]=P}
})()"""
COMPTE="""()=>{const R=window.BibliothequeAstrale&&BibliothequeAstrale.racine;const q=(s)=>[...document.querySelectorAll(s),...(R?R.querySelectorAll(s):[])];
 const obs={};for(const o of __T.obs){obs[o.__n]=(obs[o.__n]||0)+1}
 return {intervalles:__T.iv.size,minuteries:__T.to.size,observateurs:obs,canvas:q('canvas').length,videos:q('video').length,videosEnLecture:q('video').filter(v=>!v.paused).length,
  audiosEnLecture:[...document.querySelectorAll('audio')].filter(a=>!a.paused).length,scene:state.scene,
  fx:window.SylviniaFX?Object.keys(SylviniaFX.stats().particules||{}).length:null,bus:window.SylviniaBus?SylviniaBus.events().reduce((n,e)=>n+SylviniaBus.listeners(e),0):null}}"""
HIDE="()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pagehide'))}"
SHOW="()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'visible'});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('pageshow'))}"
SIZES=[(830,525),(1024,880),(880,1024)]
if __name__=='__main__':
    PORT=int(sys.argv[1]); TAG=sys.argv[2]; OUT=sys.argv[3]; N=int(sys.argv[4]) if len(sys.argv)>4 else 12
    res={'cycles':[]}
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
        ctx=b.new_context(viewport={'width':1024,'height':880},has_touch=True); pg=ctx.new_page(); pg.add_init_script(INIT)
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
        cdp=ctx.new_cdp_session(pg); cdp.send('Performance.enable')
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb=long{TAG}',wait_until='load'); pg.wait_for_timeout(4000)
        pg.evaluate("()=>{const b=BibliothequeAstrale.racine.querySelector('[data-act=entrer]'); if(b) b.click()}"); pg.wait_for_timeout(800)
        pg.evaluate(BOOT); pg.wait_for_timeout(800)
        GO=pg.evaluate("()=>Object.keys(S).filter(k=>S[k]&&S[k].fgameover)")
        res['gameover_scenes']=GO[:6]
        t0=time.time(); w=lambda ms: pg.wait_for_timeout(ms)
        def g(sc,ms=1500): pg.evaluate(f"()=>{{try{{go('{sc}')}}catch(e){{}}}}"); w(ms)
        def releve(i):
            pg.evaluate("()=>{try{setScreen('game');go('s01')}catch(e){}}"); w(2500)
            cdp.send('HeapProfiler.enable'); cdp.send('HeapProfiler.collectGarbage'); w(300); cdp.send('HeapProfiler.collectGarbage')
            dc=cdp.send('Memory.getDOMCounters'); hu=cdp.send('Runtime.getHeapUsage')
            c=pg.evaluate(COMPTE); c.update({'cycle':i,'t_s':round(time.time()-t0),'tasMo':round(hu['usedSize']/1048576,2),'noeuds':dc['nodes'],'ecouteurs':dc['jsEventListeners'],'documents':dc['documents'],'erreurs':len(errs)})
            res['cycles'].append(c); print(TAG,json.dumps(c,ensure_ascii=False),flush=True)
        releve(0)
        for i in range(1,N+1):
            W,H=SIZES[i%3]; pg.set_viewport_size({'width':W,'height':H}); w(500)
            for sc in ['s01','c10_02','c16_tia_eclat','c17_assaut','c17_metamorphose','c17_m1']: g(sc,1800)
            g('c17_m1_qte',6500)                          # QTE laissé filer : échec
            pg.evaluate("()=>{try{save()}catch(e){}}")    # sauvegarde
            if GO: g(GO[i%len(GO)],2500)                 # Game Over
            pg.evaluate("()=>{try{load();setScreen('game');go(state.scene)}catch(e){}}"); w(1500)   # reprise
            for sc in ['c18_dp_intro','c18_ip_maitrise','c18_souvenirs','c18_souvenirs_2','c18_bh_blizzard','c18_sceau_2','c18_source','c18_remerii_tombe','c19_trone']: g(sc,1800)
            pg.evaluate("()=>BibliothequeAstrale.basculer('classique')"); w(1200); g('c17_m1',1500); g('s01',1000)
            pg.evaluate("()=>BibliothequeAstrale.basculer('biblio')"); w(1200)
            pg.evaluate("()=>BibliothequeAstrale.aller('#/codex/entrees')"); w(1200); pg.evaluate("()=>BibliothequeAstrale.aller('#/reglages/performances')"); w(1000)
            pg.evaluate("()=>BibliothequeAstrale.aller('#/titre')"); w(1200)
            pg.evaluate(HIDE); w(2500); pg.evaluate(SHOW); w(800)
            pg.evaluate("()=>{try{setScreen('game');render()}catch(e){}}"); w(500)
            if i%4==0: g('c19_bilan',9000)                  # générique, une fois sur quatre
            releve(i)
        res['erreurs']=errs[:20]; res['duree_s']=round(time.time()-t0)
        b.close()
    json.dump(res,open(OUT,'w'),indent=1,ensure_ascii=False)
