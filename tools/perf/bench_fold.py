# Projet Fluidité · mesures Chrome (émulation des tailles du Fold). Usage : python3 bench_fold.py PORT TAG sortie.json (serveur statique sur le dépôt, ex. python3 -m http.server PORT)
import sys, json, time
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); TAG=sys.argv[2]; OUT=sys.argv[3]
SIZES=[(830,525),(1024,880),(880,1024)]
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');}"
INIT=r"""(()=>{const C=window.__C={gi:0,mm:0,gbcr:0,gcr:0,cw:0};
const gi=Storage.prototype.getItem;Storage.prototype.getItem=function(){C.gi++;return gi.apply(this,arguments)};
const mm=window.matchMedia;window.matchMedia=function(){C.mm++;return mm.apply(this,arguments)};
const g=Element.prototype.getBoundingClientRect;Element.prototype.getBoundingClientRect=function(){C.gbcr++;return g.apply(this,arguments)};
const r=Element.prototype.getClientRects;Element.prototype.getClientRects=function(){C.gcr++;return r.apply(this,arguments)};
for(const k of ['clientWidth','clientHeight']){const d=Object.getOwnPropertyDescriptor(Element.prototype,k);Object.defineProperty(Element.prototype,k,{get(){C.cw++;return d.get.call(this)},configurable:true})}
window.__F=[];window.__rec=false;let last=0;const f=t=>{if(window.__rec){if(last)window.__F.push(t-last);last=t}else last=0;requestAnimationFrame(f)};requestAnimationFrame(f);})()"""
def metrics(cdp):
    m={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    return {k:m.get(k,0) for k in ['ScriptDuration','LayoutCount','RecalcStyleCount','LayoutDuration','RecalcStyleDuration','TaskDuration','JSHeapUsedSize']}
def measure(pg,cdp,secs):
    pg.evaluate("()=>{const C=window.__C;for(const k in C)C[k]=0;window.__F=[];window.__rec=true}")
    m0=metrics(cdp); pg.wait_for_timeout(int(secs*1000)); m1=metrics(cdp)
    r=pg.evaluate("()=>{window.__rec=false;return {C:Object.assign({},window.__C),F:window.__F.slice()}}")
    F=sorted(r['F']); n=len(F)
    q=lambda p: round(F[min(n-1,int(p*n))],2) if n else None
    d={k:(m1[k]-m0[k]) for k in m0}
    res={'secs':secs,'frames':n,'fps':round(n/secs,1),'mean_ms':round(sum(F)/n,2) if n else None,'p50':q(.5),'p95':q(.95),'p99':q(.99),'long50':sum(1 for x in F if x>50),
         'script_ms_s':round(d['ScriptDuration']*1000/secs,1),'layout_s':round(d['LayoutCount']/secs,1),'style_s':round(d['RecalcStyleCount']/secs,1),'layout_ms_s':round(d['LayoutDuration']*1000/secs,1),
         'task_ms_s':round(d['TaskDuration']*1000/secs,1),'heapMB':round(m1['JSHeapUsedSize']/1048576,1)}
    for k,v in r['C'].items(): res[k+'_s']=round(v/secs,1)
    return res
results={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--mute-audio','--autoplay-policy=no-user-gesture-required'])
    for (W,H) in SIZES:
        tag=f'{W}x{H}'
        ctx=b.new_context(viewport={'width':W,'height':H}, has_touch=True); pg=ctx.new_page(); pg.add_init_script(INIT)
        cdp=ctx.new_cdp_session(pg); cdp.send('Performance.enable')
        pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb={TAG}{W}', wait_until='load'); pg.wait_for_timeout(4000)
        R={}
        R['menu']=measure(pg,cdp,6)
        pg.evaluate(BOOT)
        pg.evaluate("()=>go('c17_m0')"); pg.wait_for_timeout(2500)
        pg.evaluate("()=>go('c17_m1')"); pg.wait_for_timeout(2500)
        R['duel_valurn']=measure(pg,cdp,6)
        pg.evaluate("()=>go('c17_m1_qte')"); pg.wait_for_timeout(250)
        R['duel_valurn_qte']=measure(pg,cdp,1.3)
        pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(3000)
        R['bhaal_blizzard']=measure(pg,cdp,6)
        pg.evaluate("()=>go('c18_sceau')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>go('c18_sceau_2')"); pg.wait_for_timeout(300)
        R['bhaal_sceau2_bris']=measure(pg,cdp,4)
        pg.evaluate("()=>go('c19_serment_6')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>go('c19_bilan')"); pg.wait_for_timeout(4000)
        R['generique']=measure(pg,cdp,8)
        R['scene_end']=pg.evaluate("()=>state.scene")
        results[tag]=R; print(tag, json.dumps({k:(v if isinstance(v,str) else {kk:v[kk] for kk in ['fps','p95','long50','script_ms_s','layout_s','gi_s','mm_s','gbcr_s','cw_s']}) for k,v in R.items()}), flush=True)
        ctx.close()
    b.close()
json.dump(results,open(OUT,'w'),indent=1)
