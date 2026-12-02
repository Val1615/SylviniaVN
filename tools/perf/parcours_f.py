#!/usr/bin/env python3
"""Projet Fluidité · étape F · scènes de référence du §22, v0.448 contre v0.454, mêmes conditions.
Chrome sans GPU, émulation des tailles du Fold, pas le vrai téléphone. Usage : parcours_f.py PORT TAG sortie.json [tailles]"""
import sys, json
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); TAG=sys.argv[2]; OUT=sys.argv[3]
SIZES=[tuple(int(v) for v in s.split('x')) for s in (sys.argv[4] if len(sys.argv)>4 else '830x525,1024x880,880x1024').split(',')]
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter16Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
INIT="(()=>{let s=123456789;Math.random=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%1000000)/1000000}})()"
SCENES=[('ancien_ch1','s01'),('ancien_ch10','c10_02'),('tia_amanea','c16_tia_eclat'),('porte_noire','c17_assaut'),('metamorphose','c17_metamorphose'),
 ('valurn_amanea','c17_m1'),('draven','c18_dp_intro'),('iriana_alamma','c18_ip_maitrise'),('souvenirs','c18_souvenirs'),('bhaal','c18_bh_blizzard'),
 ('bhaal_bris','c18_sceau_2'),('source','c18_source'),('hylee_transfo','c18_remerii_tombe'),('algratal','c19_trone'),('generique','c19_bilan')]
def mesure(pg,cdp,secs=3):
    m0={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    F=pg.evaluate("(S)=>new Promise(r=>{const F=[];let l=0;const t0=performance.now();const f=t=>{if(l)F.push(t-l);l=t;if(t-t0<S*1000)requestAnimationFrame(f);else r(F)};requestAnimationFrame(f)})",secs)
    m1={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    F.sort(); n=len(F)
    return {'fps':round(n/secs,1),'p95':round(F[int(.95*n)],1) if n else None,'long50':sum(1 for f in F if f>50),
            'script_ms_s':round((m1['ScriptDuration']-m0['ScriptDuration'])*1000/secs,1),'task_ms_s':round((m1['TaskDuration']-m0['TaskDuration'])*1000/secs,1),
            'layout_s':round((m1['LayoutCount']-m0['LayoutCount'])/secs,1),'heapMB':round(m1['JSHeapUsedSize']/1048576,1),'nodes':int(m1['Nodes'])}
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for W,H in SIZES:
        tag=f'{W}x{H}'; R={}
        ctx=b.new_context(viewport={'width':W,'height':H},has_touch=True); pg=ctx.new_page(); pg.add_init_script(INIT)
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)[:200]))
        cdp=ctx.new_cdp_session(pg); cdp.send('Performance.enable')
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb=f{TAG}',wait_until='load'); pg.wait_for_timeout(4000)
        pg.evaluate("()=>{const b=BibliothequeAstrale.racine.querySelector('[data-act=entrer]'); if(b) b.click()}"); pg.wait_for_timeout(800)
        pg.evaluate("()=>BibliothequeAstrale.aller('#/titre')"); pg.wait_for_timeout(2000)
        R['menu']=mesure(pg,cdp); R['menu']['ecran']=pg.evaluate("()=>BibliothequeAstrale.etat().ecran")
        pg.evaluate(BOOT); pg.wait_for_timeout(1000)
        for nm,sc in SCENES:
            e0=len(errs)
            ok=pg.evaluate(f"()=>{{try{{if(!S['{sc}'])return 'absente';go('{sc}');return 'ok'}}catch(e){{return 'erreur '+e.message}}}}")
            pg.wait_for_timeout(2500)
            r=mesure(pg,cdp); r['go']=ok; r['scene']=pg.evaluate("()=>state.scene"); r['erreurs']=errs[e0:]
            R[nm]=r; print(TAG,tag,nm,json.dumps(r,ensure_ascii=False),flush=True)
        e0=len(errs); pg.evaluate("()=>BibliothequeAstrale.aller('#/codex/entrees')"); pg.wait_for_timeout(2000)
        R['codex']=mesure(pg,cdp); R['codex']['ecran']=pg.evaluate("()=>BibliothequeAstrale.etat().ecran"); R['codex']['erreurs']=errs[e0:]
        ctx.close()
        # Studio (page à part)
        ctx=b.new_context(viewport={'width':W,'height':H},has_touch=True); pg=ctx.new_page(); se=[]; pg.on('pageerror',lambda e: se.append(str(e)[:200]))
        cdp=ctx.new_cdp_session(pg); cdp.send('Performance.enable')
        pg.goto(f'http://127.0.0.1:{PORT}/studio/index.html?cb=f{TAG}',wait_until='load'); pg.wait_for_timeout(3000)
        R['studio']=mesure(pg,cdp); R['studio']['erreurs']=se; R['studio']['titre']=pg.title()
        ctx.close(); R['erreurs_page']=errs; res[tag]=R
    b.close()
json.dump(res,open(OUT,'w'),indent=1,ensure_ascii=False)
