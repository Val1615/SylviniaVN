#!/usr/bin/env python3
"""Étape E · Bhaal : Cinématique contre Performance (mêmes scènes, même hasard), mesures réelles + captures.
Émulation Chrome des tailles du Fold (facteur d'échelle 2 pour que la résolution des canvas compte), pas le vrai téléphone.
Usage : bhaal_profils.py PORT dossier [reps]"""
import sys, os, json
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); OUT=sys.argv[2]; REPS=int(sys.argv[3]) if len(sys.argv)>3 else 2; os.makedirs(OUT,exist_ok=True)
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
def init(pr): return "(()=>{let s=123456789;Math.random=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%%1000000)/1000000};try{localStorage.setItem('sylvinia_perf_profil','%s');localStorage.setItem('sylvinia_fd_fx','intense')}catch(e){}})()"%pr
CANV="""()=>{const R=BibliothequeAstrale.racine;const L=[...document.querySelectorAll('canvas'),...R.querySelectorAll('canvas')].filter(c=>c.width*c.height>4&&getComputedStyle(c).display!=='none');return L.map(c=>(c.id||c.className||'canvas')+':'+c.width+'x'+c.height)}"""
res=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for W,H in [(830,525),(1024,880),(880,1024)]:
        for rep in range(REPS):
            for pr in ('cinematique','performance'):
                for sc in ('c18_bh_blizzard','c18_sceau_2'):
                    ctx=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True); pg=ctx.new_page(); pg.add_init_script(init(pr))
                    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:160]))
                    cdp=ctx.new_cdp_session(pg); cdp.send('Performance.enable')
                    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb={pr}{rep}',wait_until='load'); pg.wait_for_timeout(3500)
                    pg.evaluate(BOOT); pg.evaluate(f"()=>go('{sc}')"); pg.wait_for_timeout(3500)
                    m0={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
                    F=pg.evaluate("()=>new Promise(r=>{const F=[];let l=0;const t0=performance.now();const f=t=>{if(l)F.push(t-l);l=t;if(t-t0<6000)requestAnimationFrame(f);else r(F)};requestAnimationFrame(f)})")
                    m1={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
                    st=pg.evaluate("()=>{const s=SylviniaFX.stats();return {profil:s.profil,choix:s.choixProfil,qualite:s.qualite,budget:s.budget,particules:s.particules,lim:SylviniaFX.limites(),prof:SylviniaFX.profil().params}}")
                    cv=pg.evaluate(CANV)
                    F.sort(); n=len(F)
                    r={'taille':f'{W}x{H}','rep':rep,'profil':pr,'scene':sc,'scene_reelle':pg.evaluate("()=>state.scene"),'fps':round(n/6,1),'p95':round(F[int(.95*n)],1) if n else None,
                       'script_ms_s':round((m1['ScriptDuration']-m0['ScriptDuration'])*1000/6,1),'task_ms_s':round((m1['TaskDuration']-m0['TaskDuration'])*1000/6,1),
                       'stats':st,'canvas':cv,'errors':errs[:3]}
                    if rep==0: pg.screenshot(path=f'{OUT}/{sc}-{pr}-{W}x{H}.png')
                    res.append(r); print(json.dumps(r,ensure_ascii=False),flush=True); ctx.close()
    b.close()
json.dump(res,open(f'{OUT}/mesures.json','w'),indent=1,ensure_ascii=False)
