#!/usr/bin/env python3
"""Étape E · interface Classique : captures figées base / branche (mêmes scènes), compte des passes de mise en page par rendu.
Émulation Chrome des tailles du Fold, pas le vrai téléphone. Usage : classique_e.py PORT dossier [tailles]"""
import sys, json, os
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
SIZES=[tuple(int(v) for v in s.split('x')) for s in (sys.argv[3] if len(sys.argv)>3 else '830x525,1024x880,880x1024').split(',')]
BOOT = "()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
INIT = "(()=>{let s=123456789;Math.random=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%1000000)/1000000};try{localStorage.setItem('sylvinia_fd_fx','intense')}catch(e){}})()"
FREEZE = "()=>{document.querySelectorAll('video').forEach(v=>{try{v.pause();v.currentTime=0}catch(e){}});document.getAnimations().forEach(a=>{try{a.pause();a.currentTime=0}catch(e){}});document.querySelectorAll('canvas').forEach(c=>c.style.visibility='hidden');return true}"
UNF = "()=>{document.getAnimations().forEach(a=>{try{a.play()}catch(e){}});document.querySelectorAll('canvas').forEach(c=>c.style.visibility='')}"
# compte des exécutions de chaque correctif de mise en page (enveloppe posée sur requestAnimationFrame/setTimeout : nom de la fonction rappelée)
COUNT = """()=>{if(window.__cnt)return;window.__cnt={};const N=['syncSceneReserve','syncCurrentVisualLayout','syncChoiceColumn','syncV29Dialogue','syncV30CurrentVisual','syncV31MobileCurrent','syncV32','syncV33Stats','sync'];
 const wrapF=(f)=>{if(typeof f!=='function'||!N.includes(f.name))return f;const g=function(){window.__cnt[f.name]=(window.__cnt[f.name]||0)+1;return f.apply(this,arguments)};return g};
 const st=window.setTimeout;window.setTimeout=function(f,d,...a){return st.call(window,wrapF(f),d,...a)};const ra=window.requestAnimationFrame;window.requestAnimationFrame=function(f){return ra.call(window,wrapF(f))};}"""
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for (W,H) in SIZES:
        tag=f'{W}x{H}'; R={}
        ctx=b.new_context(viewport={'width':W,'height':H},has_touch=True); pg=ctx.new_page(); pg.add_init_script(INIT)
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:160]))
        cdp=ctx.new_cdp_session(pg); cdp.send('Performance.enable')
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cl={W}',wait_until='load'); pg.wait_for_timeout(4000)
        pg.evaluate("()=>BibliothequeAstrale.basculer('classique')"); pg.wait_for_timeout(600)
        pg.evaluate(BOOT); pg.evaluate("()=>{try{SylviniaPerf.mute('duels',true);SylviniaPerf.mute('atmos',true)}catch(e){}}"); pg.wait_for_timeout(1500)
        pg.evaluate(COUNT)
        for sc,nm in [('s01','recit'),('c18_choix_arcane','choix'),('c17_m1','duel'),('c18_sceau','sceau'),('c19_serment_6','serment')]:
            m0={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
            pg.evaluate("()=>{window.__cnt={}}"); c0=pg.evaluate("()=>window.SylviniaClassicLayout?SylviniaClassicLayout.stats():null")
            pg.evaluate(f"()=>go('{sc}')"); pg.wait_for_timeout(3500)
            m1={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
            cnt=pg.evaluate("()=>Object.assign({},window.__cnt)"); c1=pg.evaluate("()=>window.SylviniaClassicLayout?SylviniaClassicLayout.stats():null")
            cl={k:c1[k]-c0[k] for k in c1 if isinstance(c1[k],(int,float))} if c1 else None
            pg.evaluate("()=>{if(window.SylviniaFX)window.__noop=1}")
            pg.evaluate(FREEZE); pg.wait_for_timeout(150)
            a=pg.screenshot()
            for _ in range(4):
                c=pg.screenshot()
                if c==a: break
                a=c
            open(f'{OUT}/{nm}-{tag}.png','wb').write(a); pg.evaluate(UNF)
            R[nm]={'scene':pg.evaluate("()=>state.scene"),'texte':pg.evaluate("()=>(document.getElementById('text')||{}).textContent||''")[:120],
                   'passes':sum(cnt.values()),'passe_commune':cl,'detail':cnt,'layouts':m1['LayoutCount']-m0['LayoutCount'],'script_ms':round((m1['ScriptDuration']-m0['ScriptDuration'])*1000,1),
                   'vars':pg.evaluate("()=>{const c=document.getElementById('gameCard');const o={};for(const k of ['--vnSpriteMax','--vnDialogMax','--vnTextMax','--vnChoicesMax','--vn37PanelH','--vn37TextH','--vnContentColumn','--vnChoiceColumn','--vnAthReserve']){o[k]=c.style.getPropertyValue(k)}return o}")}
        R['errors']=errs[:5]; res[tag]=R; ctx.close(); print(tag,'ok',len(errs),flush=True)
    b.close()
json.dump(res,open(f'{OUT}/etat.json','w'),indent=1,ensure_ascii=False)
