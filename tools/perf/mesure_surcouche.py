#!/usr/bin/env python3
"""Projet Fluidité · étape D · mesures Chrome sans GPU (émulation des tailles du Fold, pas le vrai téléphone).
Usage : bench_c.py PORT TAG sortie.json [tailles, ex. 830x525,1024x880]"""
import sys, json, time
from playwright.sync_api import sync_playwright
PORT = int(sys.argv[1]); TAG = sys.argv[2]; OUT = sys.argv[3]
SIZES = [tuple(int(v) for v in s.split('x')) for s in (sys.argv[4] if len(sys.argv) > 4 else '830x525,1024x880,880x1024').split(',')]
BOOT = "()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
INIT = r"""(()=>{const C=window.__C={raf:0,mut:0,html:0,shadow:0};
const ra=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(f){C.raf++;return ra(f)};
const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(Element.prototype,'innerHTML',{get(){return d.get.call(this)},set(v){C.html++;return d.set.call(this,v)},configurable:true});
const sb=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'shadowBlur');Object.defineProperty(CanvasRenderingContext2D.prototype,'shadowBlur',{get(){return sb.get.call(this)},set(v){if(v)C.shadow++;return sb.set.call(this,v)},configurable:true});
const mo=new MutationObserver((l)=>{C.mut+=l.length});const obs=()=>{if(!document.documentElement)return setTimeout(obs,5);mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true})};obs();
window.__obsShadow=()=>{try{const R=BibliothequeAstrale.racine;if(R&&!R.__mo){R.__mo=1;mo.observe(R,{subtree:true,childList:true,attributes:true,characterData:true})}}catch(e){}};
window.__F=[];window.__rec=false;let last=0;const f=t=>{if(window.__rec){if(last)window.__F.push(t-last);last=t}else last=0;ra(f)};ra(f);})()"""
def metrics(cdp):
    m = {x['name']: x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    return {k: m.get(k, 0) for k in ['ScriptDuration', 'LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration', 'JSHeapUsedSize', 'Nodes']}
def measure(pg, cdp, secs):
    pg.evaluate("()=>{window.__obsShadow();const C=window.__C;for(const k in C)C[k]=0;window.__F=[];window.__rec=true}")
    m0 = metrics(cdp); pg.wait_for_timeout(int(secs * 1000)); m1 = metrics(cdp)
    r = pg.evaluate("()=>{window.__rec=false;return {C:Object.assign({},window.__C),F:window.__F.slice(),q:(window.SylviniaFinaleDuels&&SylviniaFinaleDuels.qteActive())||null,shards:(()=>{try{return BibliothequeAstrale.racine.querySelectorAll('.fdbShard').length}catch(e){return -1}})()}}")
    F = sorted(r['F']); n = len(F)
    q = lambda p: round(F[min(n - 1, int(p * n))], 2) if n else None
    d = {k: (m1[k] - m0[k]) for k in m0}
    res = {'secs': secs, 'frames': n, 'fps': round(n / secs, 1), 'p50': q(.5), 'p95': q(.95), 'p99': q(.99), 'long50': sum(1 for x in F if x > 50),
           'script_ms_s': round(d['ScriptDuration'] * 1000 / secs, 1), 'layout_s': round(d['LayoutCount'] / secs, 1), 'style_s': round(d['RecalcStyleCount'] / secs, 1),
           'layout_ms_s': round(d['LayoutDuration'] * 1000 / secs, 1), 'style_ms_s': round(d['RecalcStyleDuration'] * 1000 / secs, 1), 'task_ms_s': round(d['TaskDuration'] * 1000 / secs, 1),
           'heapMB': round(m1['JSHeapUsedSize'] / 1048576, 1), 'nodes': int(m1['Nodes']), 'qte': bool(r['q']), 'shardsEnd': r['shards']}
    for k, v in r['C'].items(): res[k + '_s'] = round(v / secs, 1)
    # deuxième phase courte, moniteur interne actif : passes majJeu et catégories (coût identique des deux côtés)
    ps = min(2.0, secs)
    pg.evaluate("()=>{const P=window.SylviniaPerf;P.modules.clear();P.gauges.clear();P.on=true}")
    pg.wait_for_timeout(int(ps * 1000))
    g = pg.evaluate("()=>{const P=window.SylviniaPerf;P.on=false;const m=P.modules.get('adapter.majJeu');return {maj:m?m.n:0,ms:m?m.total:0,g:Object.fromEntries([...P.gauges].filter(([k])=>k.startsWith('adapter.')))}}")
    res['majJeu_s'] = round(g['maj'] / ps, 1); res['majJeu_ms_s'] = round(g['ms'] / ps, 2)
    res['cats'] = {k.replace('adapter.', ''): round(v / ps, 1) for k, v in g['g'].items()}
    return res
results = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    for (W, H) in SIZES:
        tag = f'{W}x{H}'
        ctx = b.new_context(viewport={'width': W, 'height': H}, has_touch=True); pg = ctx.new_page(); pg.add_init_script(INIT)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:140]))
        cdp = ctx.new_cdp_session(pg); cdp.send('Performance.enable')
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb={TAG}{W}', wait_until='load'); pg.wait_for_timeout(4000)
        R = {}
        pg.evaluate(BOOT)
        pg.evaluate("()=>go('c17_m0')"); pg.wait_for_timeout(120)
        R['recit_frappe'] = measure(pg, cdp, 2)
        pg.wait_for_timeout(4000)
        R['recit_repos'] = measure(pg, cdp, 3)
        pg.evaluate("()=>go('c17_assaut')"); pg.wait_for_timeout(2500)
        R['porte_noire'] = measure(pg, cdp, 5)
        pg.evaluate("()=>go('c17_m0')"); pg.wait_for_timeout(2500)
        pg.evaluate("()=>go('c17_m1')"); pg.wait_for_timeout(2500)
        R['valurn_amanea'] = measure(pg, cdp, 5)
        pg.evaluate("()=>go('c17_m1_qte')"); pg.wait_for_timeout(250)
        R['valurn_amanea_qte'] = measure(pg, cdp, 1.3)
        pg.evaluate("()=>go('c18_ip_maitrise')"); pg.wait_for_timeout(2500)
        R['iriana_alamma'] = measure(pg, cdp, 5)
        pg.evaluate("()=>go('c18_ip_flux')"); pg.wait_for_timeout(250)
        R['iriana_alamma_qte'] = measure(pg, cdp, 1.3)
        pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(3000)
        R['bhaal_blizzard'] = measure(pg, cdp, 5)
        pg.evaluate("()=>go('c18_bh_blizzard_qte')"); pg.wait_for_timeout(250)
        R['bhaal_qte'] = measure(pg, cdp, 1.3)
        pg.evaluate("()=>go('c18_sceau')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>go('c18_sceau_2')"); pg.wait_for_timeout(150)
        R['bhaal_sceau2_bris'] = measure(pg, cdp, 2.5)
        R['bhaal_sceau2_apres'] = measure(pg, cdp, 3)
        pg.evaluate("()=>go('c19_serment_6')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>go('c19_bilan')"); pg.wait_for_timeout(4000)
        R['generique'] = measure(pg, cdp, 6)
        R['errors'] = errs[:4]
        results[tag] = R
        print(tag, json.dumps({k: (v if not isinstance(v, dict) else {kk: v[kk] for kk in ['fps', 'p95', 'long50', 'script_ms_s', 'layout_s', 'style_s', 'raf_s', 'mut_s', 'html_s', 'shadow_s', 'shardsEnd', 'qte', 'majJeu_s', 'majJeu_ms_s']}) for k, v in R.items()}, ensure_ascii=False), flush=True)
        ctx.close()
    b.close()
json.dump(results, open(OUT, 'w'), indent=1, ensure_ascii=False)
