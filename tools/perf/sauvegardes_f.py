#!/usr/bin/env python3
"""Projet Fluidité · étape F · §25 : une partie jouée et sauvegardée en v0.448 (sylvinia_vn_v82 et clés associées) est rechargée en v0.454.
Comparaison de l'état chargé (flags, statistiques, historique des choix, Codex, chronique du générique, mode DEV). Usage : sauvegardes_f.py PORT_BASE PORT_NEW"""
import sys, json
from playwright.sync_api import sync_playwright
PB,PN=int(sys.argv[1]),int(sys.argv[2])
BOOT="()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter16Complete:true,chapter17Complete:true,chapter4DComplete:true});setScreen('game');render()}"
PLAY="""async()=>{const sl=(ms)=>new Promise(r=>setTimeout(r,ms));go('c18_ouverture');await sl(300);let n=0;
 for(let k=0;k<220&&n<400;k++){n++;const s=S[state.scene];if(!s)break;if(/^c19_bilan/.test(state.scene))break;
  const ch=(s.choices||[]).filter(c=>!c.cond||(()=>{try{return c.cond(state)}catch(e){return true}})());
  try{if(ch.length){choose(ch[k%ch.length])}else{const nx=typeof s.next==='function'?s.next(state):s.next;if(!nx)break;go(nx)}}catch(e){}
  await sl(40)}
 return state.scene}"""
SNAP="""()=>{const pick=(o)=>JSON.parse(JSON.stringify(o||null));const G=window.SylviniaGenerique;
 return {scene:state.scene,flags:pick(state.flags),stats:pick(state.stats),history:pick(state.history),codex:pick(state.codex||state.unlocked||null),
  devMode:!!state.devMode,chronique:G&&G.chronicle?pick(G.chronicle()):null,debloque:G&&G.debloque?pick(G.debloque()):null,
  etat:JSON.stringify(state),codexN:[(state.codexUnlocked||[]).length,(state.codexUnlockedImages||[]).length,(state.codexUnlockedMusic||[]).length],cles:Object.keys(localStorage).filter(k=>/sylvinia/i.test(k)).sort()}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    pg=b.new_page(viewport={'width':1024,'height':880}); eb=[]; pg.on('pageerror',lambda e: eb.append(str(e)[:200]))
    pg.goto(f'http://127.0.0.1:{PB}/index.html?nopreload=1&cb=sav',wait_until='load'); pg.wait_for_timeout(3500)
    pg.evaluate(BOOT); pg.wait_for_timeout(500)
    fin=pg.evaluate(PLAY); pg.wait_for_timeout(500)
    pg.evaluate("()=>{go('c19_bilan')}"); pg.wait_for_timeout(4000)
    pg.evaluate("()=>{try{SylviniaGenerique.passer()}catch(e){}}"); pg.wait_for_timeout(2500)
    pg.evaluate("()=>{state.devMode=true;state.stats=Object.assign({},state.stats,{audace:3,sangfroid:2,lien:5,lucidite:1,resonance:4});save()}"); pg.wait_for_timeout(300)
    dump=pg.evaluate("()=>{const o={};for(const k of Object.keys(localStorage))o[k]=localStorage.getItem(k);return o}")
    pg.reload(wait_until='load'); pg.wait_for_timeout(3500); pg.evaluate("()=>{load()}"); pg.wait_for_timeout(300)
    A=pg.evaluate(SNAP); pg.close()
    pg=b.new_page(viewport={'width':1024,'height':880}); en=[]; pg.on('pageerror',lambda e: en.append(str(e)[:200]))
    pg.add_init_script("(d)=>{}")
    pg.goto(f'http://127.0.0.1:{PN}/index.html?nopreload=1&cb=sav',wait_until='load'); pg.wait_for_timeout(500)
    pg.evaluate("(d)=>{localStorage.clear();for(const k in d)localStorage.setItem(k,d[k])}",dump)
    pg.reload(wait_until='load'); pg.wait_for_timeout(3500); pg.evaluate("()=>{load()}"); pg.wait_for_timeout(300)
    B=pg.evaluate(SNAP)
    pg.evaluate("()=>{setScreen('game');go(state.scene)}"); pg.wait_for_timeout(1500)
    rep=pg.evaluate("()=>({scene:state.scene,ecran:BibliothequeAstrale.etat().ecran,dev:!!document.querySelector('#devSceneBadge, .devBadge, [data-dev]')||!!state.devMode,texte:(BibliothequeAstrale.racine.querySelector('.dlg-texte')||{}).textContent?.slice(0,60)})")
    pg.evaluate("()=>BibliothequeAstrale.aller('#/codex/entrees')"); pg.wait_for_timeout(1200)
    codex=pg.evaluate("()=>BibliothequeAstrale.racine.querySelectorAll('.codex-entree, .cx-entree, [data-entree], .entree').length")
    b.close()
diff=[k for k in A if A[k]!=B[k] and k!='etat']
out={'fin_de_partie_base':fin,'cles_sauvegarde':A['cles'],'scene':A['scene'],'nb_flags':len(A['flags'] or {}),'nb_historique':len(A['history'] or []) if isinstance(A['history'],list) else A['history'],
     'stats':A['stats'],'chronique_presente':A['chronique'] is not None,'devMode':[A['devMode'],B['devMode']],'champs_differents':diff,
     'details':{k:[A[k],B[k]] for k in diff},'reprise_v0454':rep,'codex_debloque':[A['codexN'],B['codexN']],'etat_complet_identique':A['etat']==B['etat'],'erreurs_base':eb[:5],'erreurs_v0454':en[:5]}
print(json.dumps(out,ensure_ascii=False,indent=1)[:6000])
json.dump({'A':A,'B':B,'out':out},open('sauvegardes_f.json','w'),indent=1,ensure_ascii=False)
