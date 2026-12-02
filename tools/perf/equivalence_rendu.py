import sys, json, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
PORT=8932; W,H=[int(v) for v in sys.argv[1].split('x')]
BOOT = "()=>{state.musicOn=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
def diff(a,b):
    A=Image.open(io.BytesIO(a)).convert('RGB'); B=Image.open(io.BytesIO(b)).convert('RGB'); d=ImageChops.difference(A,B).convert('L'); h=d.histogram()
    return {'px':sum(h[1:]),'px>8':sum(h[9:]),'max':max([i for i,v in enumerate(h) if v] or [0])}
R={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    pg=b.new_page(viewport={'width':W,'height':H}); cdp=pg.context.new_cdp_session(pg)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&d={W}',wait_until='load'); pg.wait_for_timeout(4000)
    pg.evaluate(BOOT); pg.evaluate("()=>{SylviniaPerf.mute('duels',true);SylviniaPerf.mute('atmos',true)}")
    pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(1500)
    pg.evaluate("()=>go('c18_sceau')"); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{window.__keep=true;const r=Element.prototype.remove;Element.prototype.remove=function(){if(window.__keep&&this.classList&&this.classList.contains('fdbShards'))return;return r.call(this)};go('c18_sceau_2')}")
    pg.wait_for_function("()=>BibliothequeAstrale.racine.querySelectorAll('.fdbShard').length>0",timeout=5000)
    pg.wait_for_timeout(150)
    cdp.send('Emulation.setVirtualTimePolicy',{'policy':'pause'})
    FREEZE="()=>{const R=BibliothequeAstrale.racine;document.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});R.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});return [...document.getAnimations(),...R.getAnimations()].length}"
    R['animationsFigees']=pg.evaluate(FREEZE)
    br=[]
    for t in [0,350,700,1050,1400]:
        pg.evaluate(f"()=>{{const R=BibliothequeAstrale.racine;[...document.getAnimations(),...R.getAnimations()].forEach(a=>{{try{{a.pause();a.currentTime={t}}}catch(e){{}}}})}}")
        a=pg.screenshot(); a2=pg.screenshot()
        pg.evaluate("()=>BibliothequeAstrale.racine.querySelectorAll('.fdbShard').forEach(e=>e.style.contain='none')")
        b2=pg.screenshot()
        pg.evaluate("()=>BibliothequeAstrale.racine.querySelectorAll('.fdbShard').forEach(e=>e.style.contain='')")
        n=pg.evaluate("()=>BibliothequeAstrale.racine.querySelectorAll('.fdbShard').length")
        br.append({'t':t,'eclats':n,'bruit':diff(a,a2),'contain':diff(a,b2)})
        if t==700: open(f'/workspace/integration/fluidite-c/visuel/bris-fige-{W}x{H}-t700.png','wb').write(a)
    R['bris']=br
    pg.close()
    pg=b.new_page(viewport={'width':W,'height':H}); cdp=pg.context.new_cdp_session(pg)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&e={W}',wait_until='load'); pg.wait_for_timeout(4000)
    pg.evaluate(BOOT); pg.evaluate("()=>{SylviniaPerf.mute('duels',true);SylviniaPerf.mute('atmos',true)}")
    pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(1500)
    pg.evaluate("()=>go('c18_bh_blizzard_qte')"); pg.wait_for_timeout(700)
    pg.evaluate("()=>{window.__bar=true;const d=Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype,'transform')}")
    bar=[]
    box=pg.evaluate("()=>{const r=document.getElementById('fdStageQteFill').parentElement.getBoundingClientRect();return {x:r.x-2,y:r.y-2,width:r.width+4,height:r.height+4}}")
    pg.evaluate("()=>{document.getAnimations().forEach(a=>{try{a.pause()}catch(e){}});const m=setInterval(()=>{},1e6);for(let i=1;i<=m;i++)clearInterval(i)}")
    for pct in [100,73.5,41.2,8]:
        pg.evaluate(f"()=>{{const f=document.getElementById('fdStageQteFill');f.style.transition='none';f.style.width='100%';f.style.transform='scaleX({pct/100})'}}")
        a=pg.screenshot(clip=box); a2=pg.screenshot(clip=box)
        pg.evaluate(f"()=>{{const f=document.getElementById('fdStageQteFill');f.style.transform='none';f.style.width='{pct}%'}}")
        b2=pg.screenshot(clip=box)
        if pct==41.2:
            open(f'/workspace/integration/fluidite-c/visuel/barre-scaleX-{W}x{H}.png','wb').write(a); open(f'/workspace/integration/fluidite-c/visuel/barre-width-{W}x{H}.png','wb').write(b2)
        bar.append({'pct':pct,'bruit':diff(a,a2),'scaleX_vs_width':diff(a,b2)})
    R['barre']=bar; R['boite']=box
    print(json.dumps(R))
    b.close()
