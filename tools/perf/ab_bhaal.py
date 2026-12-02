# Projet Fluidité · A/B alterné sur Bhaal (1024x880). Ports 8911 = référence, 8912 = branche testée.
import sys,json
from playwright.sync_api import sync_playwright
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--mute-audio'])
    for rep in range(3):
        for port in (8911,8912):
            pg=b.new_page(viewport={'width':1024,'height':880}); cdp=pg.context.new_cdp_session(pg); cdp.send('Performance.enable')
            pg.goto(f'http://127.0.0.1:{port}/index.html?nopreload=1&cb=ab{rep}', wait_until='load'); pg.wait_for_timeout(3000)
            pg.evaluate(BOOT); pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(3000)
            m0={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
            F=pg.evaluate("()=>new Promise(r=>{const F=[];let l=0;const t0=performance.now();const f=t=>{if(l)F.push(t-l);l=t;if(t-t0<8000)requestAnimationFrame(f);else r(F)};requestAnimationFrame(f)})")
            m1={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
            F.sort(); n=len(F)
            cv=pg.evaluate("()=>[...BibliothequeAstrale.racine.querySelectorAll('canvas')].map(c=>c.width+'x'+c.height)")
            print(port, 'fps', round(n/8,1), 'p95', round(F[int(.95*n)],1), 'script ms/s', round((m1['ScriptDuration']-m0['ScriptDuration'])*1000/8,1), 'task ms/s', round((m1['TaskDuration']-m0['TaskDuration'])*1000/8,1), cv, flush=True)
            pg.close()
    b.close()
