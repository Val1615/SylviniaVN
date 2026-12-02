# Projet Fluidité · qui appelle getBoundingClientRect / localStorage / matchMedia (piles agrégées). Usage : python3 qui_appelle.py PORT
import sys,json
from playwright.sync_api import sync_playwright
PORT=sys.argv[1]
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');}"
INIT=r"""(()=>{const S=window.__S={};const rec=(k)=>{if(!window.__rec)return;const st=(new Error().stack||'').split('\n').slice(2,4).map(s=>s.trim().replace(/\?v=\d+/,'').replace(/http:\/\/127.0.0.1:\d+\//,'')).join(' < ');S[k+' '+st]=(S[k+' '+st]||0)+1};
const g=Element.prototype.getBoundingClientRect;Element.prototype.getBoundingClientRect=function(){rec('gbcr');return g.apply(this,arguments)};
const gi=Storage.prototype.getItem;Storage.prototype.getItem=function(k){rec('gi:'+k);return gi.apply(this,arguments)};
const mm=window.matchMedia;window.matchMedia=function(q){rec('mm:'+q);return mm.apply(this,arguments)};
const r=Element.prototype.getClientRects;Element.prototype.getClientRects=function(){rec('gcr');return r.apply(this,arguments)};
for(const k of ['offsetWidth','offsetHeight']){const d=Object.getOwnPropertyDescriptor(HTMLElement.prototype,k);Object.defineProperty(HTMLElement.prototype,k,{get(){rec(k);return d.get.call(this)},configurable:true})}
})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--mute-audio'])
    pg=b.new_page(viewport={'width':1024,'height':880}); pg.add_init_script(INIT); pg.on('pageerror', lambda e: print('PAGEERR', str(e)[:200]))
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb=who', wait_until='load'); pg.wait_for_timeout(3000)
    pg.evaluate(BOOT)
    for name,pre,sc,secs in [('qte',['c17_m0','c17_m1'],'c17_m1_qte',1.3),('bhaal',['c18_bh_blizzard'],None,3),('sceau2',['c18_sceau'],'c18_sceau_2',3)]:
        for s in pre: pg.evaluate(f"()=>go('{s}')"); pg.wait_for_timeout(1500)
        if sc: pg.evaluate(f"()=>go('{sc}')"); pg.wait_for_timeout(200)
        pg.evaluate("()=>{for(const k in window.__S)delete window.__S[k];window.__rec=true}"); pg.wait_for_timeout(int(secs*1000))
        S=pg.evaluate("()=>{window.__rec=false;return window.__S}")
        print('==',name); [print(v,k[:230]) for k,v in sorted(S.items(),key=lambda x:-x[1])[:12]]
    b.close()
