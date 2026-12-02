#!/usr/bin/env python3
"""Étape D · frappe de la Bibliothèque : progression, préfixes, affichage instantané, auto, pagination, journal (émulation Chrome)."""
import sys, json
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1])
BOOT = "()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    pg=b.new_page(viewport={'width':830,'height':525})
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&fr=1',wait_until='load'); pg.wait_for_timeout(4000)
    pg.evaluate(BOOT); pg.wait_for_timeout(1500); pg.evaluate("()=>go('c19_serment_6')"); pg.wait_for_function("()=>BibliothequeAstrale.racine.querySelector('.dlg-texte')&&BibliothequeAstrale.etat().J&&BibliothequeAstrale.etat().J.id==='c19_serment_6'",polling=5)
    # instrumentation : chaque tick de frappe enregistre la longueur affichée
    r=pg.evaluate("""()=>new Promise(res=>{const R=BibliothequeAstrale.racine;const el=R.querySelector('.dlg-texte');const L=[];let pref=true,mutPara=0;
      const mo=new MutationObserver(l=>{for(const m of l){if(m.type==='characterData'||m.type==='childList')mutPara++}const t=el.textContent;L.push(t.length)});
      mo.observe(el,{subtree:true,characterData:true,childList:true});
      const t0=performance.now();const iv=setInterval(()=>{const d=R.querySelector('.dlg');if(d&&d.classList.contains('plein')||performance.now()-t0>9000){clearInterval(iv);mo.disconnect();
        const J=BibliothequeAstrale.etat().J;res({n:L.length,mut:mutPara,first:L.slice(0,8),last:L.slice(-3),mono:L.every((v,i)=>!i||v>=L[i-1]),ms:Math.round(performance.now()-t0),J,final:el.textContent.length,
          paras:R.querySelectorAll('.dlg-texte .para').length})}},10)})""")
    print('frappe', json.dumps(r))
    # pagination + journal + passer + auto
    q=pg.evaluate("""async()=>{const R=BibliothequeAstrale.racine;const w=(ms)=>new Promise(r=>setTimeout(r,ms));const e=()=>BibliothequeAstrale.etat().J;
      const out={avant:e()};await w(1500);out.avant2=e();R.querySelector('.jeu').click();await w(60);out.apresClic=e();out.sceneClic60=state.scene;await w(500);out.apresClic560={J:e(),scene:state.scene};out.pleinApresClic=R.querySelector('.dlg').classList.contains('plein');
      R.querySelector('[data-act=passer]')&&R.querySelector('[data-act=passer]').click();await w(400);out.apresPasser={J:e(),scene:state.scene};
      out.folio=(R.querySelector('.folio')||{}).textContent;out.nom=(R.querySelector('.plaque-nom .nom')||{}).textContent;
      return out}""")
    print('navigation', json.dumps(q, ensure_ascii=False))
    # vitesse 100 => instantané
    s=pg.evaluate("""async()=>{const w=(ms)=>new Promise(r=>setTimeout(r,ms));const R=BibliothequeAstrale.racine;BibliothequeAstrale.reg.vitesse=100;go('c19_serment_6');await w(150);
      const pl=R.querySelector('.dlg').classList.contains('plein');BibliothequeAstrale.reg.vitesse=50;return {instantane:pl,len:R.querySelector('.dlg-texte').textContent.length}}""")
    print('instantane', json.dumps(s))
    b.close()
