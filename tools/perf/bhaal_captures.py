#!/usr/bin/env python3
"""Étape E · captures Bhaal Cinématique / Performance, règles du duel fermées (émulation Chrome, facteur 2, pas le vrai Fold)."""
import sys, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
PORT=int(sys.argv[1]); OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True)
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
def init(pr): return "(()=>{let s=123456789;Math.random=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%%1000000)/1000000};try{localStorage.setItem('sylvinia_perf_profil','%s');localStorage.setItem('sylvinia_fd_fx','intense')}catch(e){}})()"%pr
CLOSE="""()=>{const R=BibliothequeAstrale.racine;const all=[...document.querySelectorAll('button'),...R.querySelectorAll('button')];const b=all.find(x=>/commencer/i.test(x.textContent)&&x.offsetParent!==null);if(b){b.click();return true}return false}"""
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',28)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    for W,H in [(830,525),(1024,880),(880,1024)]:
        for pr in ('cinematique','performance'):
            ctx=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True); pg=ctx.new_page(); pg.add_init_script(init(pr))
            pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&cb=cap{pr}',wait_until='load'); pg.wait_for_timeout(3500)
            pg.evaluate(BOOT); pg.evaluate("()=>go('c18_bh_blizzard')"); pg.wait_for_timeout(2500)
            print(W,H,pr,'règles fermées',pg.evaluate(CLOSE)); pg.wait_for_timeout(3000)
            pg.screenshot(path=f'{OUT}/jeu-c18_bh_blizzard-{pr}-{W}x{H}.png'); ctx.close()
        a=Image.open(f'{OUT}/jeu-c18_bh_blizzard-cinematique-{W}x{H}.png').convert('RGB'); c2=Image.open(f'{OUT}/jeu-c18_bh_blizzard-performance-{W}x{H}.png').convert('RGB')
        w,h=a.size; c=Image.new('RGB',(w*2+16,h+56),(12,10,24)); c.paste(a,(0,56)); c.paste(c2,(w+16,56)); d=ImageDraw.Draw(c)
        d.text((16,12),'Cinématique',fill=(255,217,138),font=F); d.text((w+32,12),'Performance',fill=(255,217,138),font=F)
        c.resize((c.width//2,c.height//2),Image.LANCZOS).save(f'{OUT}/comparaison-jeu-c18_bh_blizzard-{W}x{H}.png')
        box=(int(w*.55),int(h*.2),int(w*.55)+420,int(h*.2)+420); z=Image.new('RGB',(856,420),(12,10,24)); z.paste(a.crop(box),(0,0)); z.paste(c2.crop(box),(436,0)); z.save(f'{OUT}/zoom-jeu-c18_bh_blizzard-{W}x{H}.png')
    b.close()
