#!/usr/bin/env python3
"""Étape D · profil CPU (échantillonnage Chrome) d'une fenêtre de 1,3 s après l'entrée dans une scène, avec les appelants des requêtes DOM. Usage : profil_surcouche.py PORT [scene] [scene_precedente]"""
import sys, json, collections
from playwright.sync_api import sync_playwright
PORT=int(sys.argv[1]); SC=sys.argv[2] if len(sys.argv)>2 else 'c18_ip_flux'; PRE=sys.argv[3] if len(sys.argv)>3 else 'c18_ip_maitrise'
BOOT = "()=>{state.musicOn=false;state.devMode=false;state.flags=Object.assign(state.flags||{},{s01AssaultComplete:true,chapter15Complete:true,chapter17Complete:true,chapter18Complete:true,chapter4DComplete:true});setScreen('game');render()}"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--mute-audio'])
    pg=b.new_page(viewport={'width':830,'height':525}); cdp=pg.context.new_cdp_session(pg)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html?nopreload=1&pq=1',wait_until='load'); pg.wait_for_timeout(4000)
    pg.evaluate(BOOT); pg.evaluate(f"()=>go('{PRE}')"); pg.wait_for_timeout(2500)
    cdp.send('Profiler.enable'); cdp.send('Profiler.setSamplingInterval',{'interval':200}); 
    pg.evaluate(f"()=>go('{SC}')"); pg.wait_for_timeout(250)
    cdp.send('Profiler.start'); pg.wait_for_timeout(1300); prof=cdp.send('Profiler.stop')['profile']
    nodes={n['id']:n for n in prof['nodes']}; cnt=collections.Counter(prof['samples']); dt=prof['timeDeltas']
    tot=collections.Counter()
    for s,d in zip(prof['samples'],dt): 
        n=nodes[s]; cf=n['callFrame']; tot[(cf['functionName'] or '(anon)')+' '+cf['url'].split('/')[-1][:30]+':'+str(cf['lineNumber'])]+=d/1000
    for k,v in tot.most_common(8): print(round(v,1),k)
    par={}
    for n in prof['nodes']:
        for c in n.get('children',[]): par[c]=n['id']
    qs=collections.Counter()
    for s,d in zip(prof['samples'],dt):
        n=nodes[s]
        if n['callFrame']['functionName'] in ('querySelector','getBoundingClientRect','querySelectorAll'):
            chain=[];x=s
            for _ in range(4):
                x=par.get(x); 
                if not x: break
                cf=nodes[x]['callFrame']; chain.append((cf['functionName'] or 'anon')+':'+str(cf['lineNumber'])+cf['url'].split('/')[-1][:14])
            qs[n['callFrame']['functionName']+' <- '+' <- '.join(chain)]+=d/1000
    for k,v in qs.most_common(8): print('  ',round(v,1),k)
    b.close()
