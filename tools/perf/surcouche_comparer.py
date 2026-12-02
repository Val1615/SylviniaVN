#!/usr/bin/env python3
"""Étape D · compare les captures et états produits par surcouche_visuel.py (base contre branche). Usage : surcouche_comparer.py dossier_base dossier_branche"""
import json,os,sys
from PIL import Image, ImageChops
B=sys.argv[1] if len(sys.argv)>1 else 'visuel/base'; N=sys.argv[2] if len(sys.argv)>2 else 'visuel/new'
for f in sorted(os.listdir(B)):
    if not f.endswith('.png'): continue
    a=Image.open(f'{B}/{f}').convert('RGB'); b=Image.open(f'{N}/{f}').convert('RGB')
    d=ImageChops.difference(a,b).convert('L'); h=d.histogram()
    print(f, a.size==b.size, 'px', sum(h[1:]), 'px>8', sum(h[9:]), 'max', max([i for i,v in enumerate(h) if v] or [0]), 'bbox', d.point(lambda v:255 if v>8 else 0).getbbox())
eb=json.load(open(f'{B}/etat.json')); en=json.load(open(f'{N}/etat.json'))
for s in eb:
    for k in eb[s]:
        if k=='bascule':
            for kk in eb[s][k]:
                x=eb[s][k][kk]; y=en[s][k][kk]
                diffk=[z for z in x if x[z]!=y[z] and z!='J']
                print(s,'bascule',kk,'diff:',diffk, {z:(str(x[z])[:70],str(y[z])[:70]) for z in diffk})
        elif k!='errors':
            x=eb[s][k]; y=en[s][k]; diffk=[z for z in x if x[z]!=y[z]]
            print(s,k,'diff:',diffk, {z:(str(x[z])[:80],str(y[z])[:80]) for z in diffk})
    print(s,'errors',eb[s]['errors'],en[s]['errors'])
