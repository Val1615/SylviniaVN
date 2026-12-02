import sys, json
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); SC=sys.argv[2]
BOOT = "()=>{state.musicOn=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
INIT=r"""(()=>{window.__RS={};window.__recR=false;const ra=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(f){if(window.__recR){const s=(new Error().stack||'').split('\n').slice(2,4).map(x=>x.trim().replace(/https?:\/\/[^/]+\//,'').replace(/\?[^:]*/,'')).join(' < ');window.__RS[s]=(window.__RS[s]||0)+1}return ra(f)};})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    pg=b.new_page(viewport={'width':830,'height':525}); pg.add_init_script(INIT)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1',wait_until='load'); pg.wait_for_timeout(4000)
    pg.evaluate(BOOT)
    for s in SC.split(','):
        pg.evaluate(f"()=>go('{s}')"); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{window.__RS={};window.__recR=true}"); pg.wait_for_timeout(1000)
    r=pg.evaluate("()=>{window.__recR=false;return window.__RS}")
    for k,v in sorted(r.items(),key=lambda x:-x[1]): print(v,k)
    b.close()
