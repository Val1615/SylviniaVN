#!/usr/bin/env python3
"""Étape C · dessin des particules des duels : ancien code (chaîne rgba créée par particule, halo posé à chaque particule)
contre nouveau (chaînes rgba en cache, états posés au changement), même jeu de 120 particules. Attendu : 0 octet différent."""
import json
from playwright.sync_api import sync_playwright
PART=r"""()=>{const out={};const W=400,H=300;let s=7;const r=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cols=['200,230,255','255,180,90','120,200,255','255,90,60','230,240,255'];const P=[];for(let i=0;i<120;i++){const c=cols[i%5];P.push({x:r()*W,y:r()*H,s:1+r()*2.2,a:.25+r()*.55,ph:r()*6.28,glow:r()<.4?1:0,c,rgb:'rgb('+c+')',shc:'rgba('+c+',.9)'})}
const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d')};
const A=mk(),B=mk();
for(const p of P){const a=p.a*(.75+.25*Math.sin(p.ph*2));A.fillStyle=`rgba(${p.c},${a.toFixed(3)})`;if(p.glow){A.shadowColor=`rgba(${p.c},.9)`;A.shadowBlur=6}else A.shadowBlur=0;A.beginPath();A.arc(p.x,p.y,p.s,0,6.283);A.fill()}
const RG=new Map();const rgbaOf=(c,a)=>{let t=RG.get(c);if(!t){t=[];RG.set(c,t)}const k=Math.max(0,Math.min(1000,Math.round(a*1000)));return t[k]||(t[k]='rgba('+c+','+(k/1000).toFixed(3)+')')};
let same=0,tot=0;for(let i=0;i<200000;i++){const c=cols[i%5],a=(.25+r()*.55)*(.75+.25*Math.sin(r()*12.56));tot++;if(rgbaOf(c,a)===`rgba(${c},${a.toFixed(3)})`)same++}out.chainesIdentiques=same+'/'+tot;
let fs='',sc='',sb=-1;for(const p of P){const col=rgbaOf(p.c,p.a*(.75+.25*Math.sin(p.ph*2)));if(fs!==col){fs=col;B.fillStyle=col}if(p.glow){if(sc!==p.shc){sc=p.shc;B.shadowColor=sc}if(sb!==6){sb=6;B.shadowBlur=6}}else if(sb!==0){sb=0;B.shadowBlur=0}B.beginPath();B.arc(p.x,p.y,p.s,0,6.283);B.fill()}
const da=A.getImageData(0,0,W,H).data,db=B.getImageData(0,0,W,H).data;let n=0,mx=0;for(let i=0;i<da.length;i++){const d=Math.abs(da[i]-db[i]);if(d){n++;if(d>mx)mx=d}}
let lit=0;for(let i=3;i<da.length;i+=4)if(da[i])lit++;return {canalDiff:n,maxEcart:mx,pixelsDessines:lit,chainesIdentiques:out.chainesIdentiques}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); pg.goto('about:blank')
    print(json.dumps(pg.evaluate(PART))); b.close()
