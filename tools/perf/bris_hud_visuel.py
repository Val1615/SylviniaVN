#!/usr/bin/env python3
"""Étape C · bris du HUD de Bhaal, base (v0.450, port 8931) contre v0.451 (8932) : même graine aléatoire posée juste avant
c18_sceau_2, temps virtuel figé, toutes les animations (document + Bibliothèque astrale) placées au même instant.
Émulation Chrome sans GPU, pas le vrai Fold."""
import sys, json, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
W,H=[int(v) for v in sys.argv[1].split('x')]
ISOLE=len(sys.argv)>2 and sys.argv[2]=='isole'
SUF='-isole' if ISOLE else ''
OUT='/workspace/integration/fluidite-c/visuel'
TIMES=[0,200,400,600,800,1000,1200,1400]
BOOT = "()=>{state.musicOn=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
INIT = r"""(()=>{let a=1;window.__seed=(s)=>{a=s>>>0};Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};})()"""
shots={}; geo={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for tag,port in [('base',8931),('new',8932)]:
        pg=b.new_page(viewport={'width':W,'height':H}); pg.add_init_script(INIT); cdp=pg.context.new_cdp_session(pg)
        pg.goto(f'http://127.0.0.1:{port}/index.html?nopreload=1&f={tag}{W}',wait_until='load'); pg.wait_for_timeout(4000)
        pg.evaluate(BOOT); pg.evaluate("()=>{SylviniaPerf.mute('duels',true);SylviniaPerf.mute('atmos',true);window.__isole=%s}" % ('true' if ISOLE else 'false'))
        pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(1500)
        pg.evaluate("()=>go('c18_sceau')"); pg.wait_for_timeout(2500)
        pg.evaluate("()=>{window.__keep=true;const r=Element.prototype.remove;Element.prototype.remove=function(){if(window.__keep&&this.classList&&this.classList.contains('fdbShards'))return;return r.call(this)};window.__seed(424242);go('c18_sceau_2')}")
        pg.wait_for_function("()=>BibliothequeAstrale.racine.querySelectorAll('.fdbShard').length>0",timeout=5000)
        pg.evaluate("()=>{const st=document.createElement('style');st.textContent='.para,.dlg-zone .texte{visibility:hidden!important}';BibliothequeAstrale.racine.appendChild(st)}")   # texte en cours de frappe masqué (il dépend de l'instant exact)
        if ISOLE:
            pg.add_style_tag(content='video,canvas{visibility:hidden!important}')
            pg.evaluate("()=>{const st=document.createElement('style');st.textContent='.jeu-bg,.sprites,video,canvas,.dlg-zone,.fdbFlash,.para{visibility:hidden!important}';BibliothequeAstrale.racine.appendChild(st)}")
        pg.wait_for_timeout(150)
        pg.evaluate("()=>{const R=BibliothequeAstrale.racine;document.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});R.querySelectorAll('video').forEach(v=>{try{v.pause()}catch(e){}});R.querySelectorAll('.para,.dlg-zone .texte').forEach(e=>e.style.visibility='hidden')}")
        geo[tag]=pg.evaluate("()=>[...BibliothequeAstrale.racine.querySelectorAll('.fdbShard')].map(e=>e.getAttribute('style'))")
        for t in TIMES:
            pg.evaluate(f"()=>{{const R=BibliothequeAstrale.racine;[...document.getAnimations(),...R.getAnimations()].forEach(a=>{{try{{a.pause();a.currentTime={t}}}catch(e){{}}}})}}")
            pg.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"); pg.wait_for_timeout(120)
            png=pg.screenshot()
            for _ in range(6):   # image stable : deux captures successives identiques (le compositeur a bien appliqué l'instant figé)
                pg.wait_for_timeout(150); p2=pg.screenshot()
                if p2==png: break
                png=p2
            shots[(tag,t)]=png
            open(f'{OUT}/fige{SUF}-{tag}-{W}x{H}-t{t:04d}.png','wb').write(png)
        pg.close()
    b.close()
res={'geometrieIdentique': geo['base']==geo['new'], 'eclats':[len(geo['base']),len(geo['new'])], 'images':[]}
frames=[]
for t in TIMES:
    A=Image.open(io.BytesIO(shots[('base',t)])).convert('RGB'); B=Image.open(io.BytesIO(shots[('new',t)])).convert('RGB')
    h=ImageChops.difference(A,B).convert('L').histogram()
    res['images'].append({'t':t,'pixelsDifferents':sum(h[1:]),'ecartMax':max([i for i,v in enumerate(h) if v] or [0])})
    c=Image.new('RGB',(W*2+8,H),(255,255,255)); c.paste(A,(0,0)); c.paste(B,(W+8,0)); frames.append(c.resize((W, H//2)))
frames[0].save(f'{OUT}/bris-base-vs-v0451-{W}x{H}{SUF}.gif',save_all=True,append_images=frames[1:],duration=220,loop=0)
print(json.dumps(res))
json.dump(res,open(f'{OUT}/fige-{W}x{H}{SUF}.json','w'),indent=1)
