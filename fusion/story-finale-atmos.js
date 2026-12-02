/* Mode Histoire · Final du Tome I · transitions et ambiances persistantes.
   Calques distincts du HUD et du texte. Visible aussi dans la Bibliothèque astrale (.jeu). */
(() => {
  'use strict';
  const HOST_ID = 'svFinaleFx';
  const STYLE_ID = 'svFinaleFxStyle';
  /* v0.449 (Projet Fluidité) : préférence système en cache (SylviniaPerf), plus de matchMedia à chaque image. */
  const PF = window.SylviniaPerf || null;
  const reduced = () => {
    try { if (PF ? PF.media('(prefers-reduced-motion: reduce)') : (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return true; } catch (_e) {}
    try { return !!(window.BibliothequeAstrale && BibliothequeAstrale.reg && BibliothequeAstrale.reg.reduit); } catch (_e) { return false; }
  };
  /* L’interface « Bibliothèque astrale » vit dans un shadow DOM (BibliothequeAstrale.racine) : c’est là que le joueur voit
     la scène. Les calques doivent donc y être montés (et leur CSS y être injecté), sinon ils restent sur #stage, caché. */
  const shadowRoot = () => { try { return (window.BibliothequeAstrale && BibliothequeAstrale.racine) || null; } catch (_e) { return null; } };
  const shadowJeu = () => { const r = shadowRoot(); return r && r.querySelector ? r.querySelector('.jeu') : null; };
  const findHost = () => { const r = shadowRoot(); return (r && r.querySelector('#' + HOST_ID)) || document.getElementById(HOST_ID); };
  const hidden = () => document.hidden || (document.getElementById('game') && document.getElementById('game').classList.contains('hidden'));

  /* Grain statique (pas de feTurbulence ni d’animation plein écran). */
  const GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect fill='%23000' width='160' height='160' opacity='0'/%3E%3Ccircle cx='12' cy='28' r='0.8' fill='%23fff' opacity='.35'/%3E%3Ccircle cx='48' cy='9' r='0.7' fill='%23000' opacity='.4'/%3E%3Ccircle cx='90' cy='60' r='0.6' fill='%23fff' opacity='.28'/%3E%3Ccircle cx='130' cy='40' r='0.8' fill='%23000' opacity='.35'/%3E%3Ccircle cx='20' cy='110' r='0.7' fill='%23fff' opacity='.3'/%3E%3Ccircle cx='75' cy='140' r='0.8' fill='%23000' opacity='.32'/%3E%3Ccircle cx='150' cy='120' r='0.6' fill='%23fff' opacity='.25'/%3E%3Ccircle cx='110' cy='90' r='0.7' fill='%23000' opacity='.3'/%3E%3C/svg%3E\")";

  const CSS = `
#${HOST_ID},.svFinaleFx{position:absolute;inset:0;pointer-events:none;z-index:7;overflow:hidden}
#${HOST_ID} canvas,.svFinaleFx canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#${HOST_ID} .svFxFlash,.svFinaleFx .svFxFlash{position:absolute;inset:0;opacity:0;background:#3a0000}
#${HOST_ID} .svFxFlash.on,.svFinaleFx .svFxFlash.on{animation:svFlash .7s ease-out both}
#${HOST_ID} .svFxWave,.svFinaleFx .svFxWave{position:absolute;left:50%;top:48%;width:12%;aspect-ratio:1;border-radius:50%;border:2px solid rgba(255,60,40,.55);opacity:0;transform:translate(-50%,-50%) scale(.2)}
#${HOST_ID} .svFxWave.on,.svFinaleFx .svFxWave.on{animation:svWave .9s ease-out both}
#${HOST_ID} .svFxVignette,.svFinaleFx .svFxVignette{position:absolute;inset:0;opacity:0;transition:opacity .6s ease;background:radial-gradient(ellipse at 50% 44%,transparent 32%,rgba(0,0,0,.62) 100%)}
#${HOST_ID}.memory .svFxVignette,#${HOST_ID}.source .svFxVignette,#${HOST_ID}.vision .svFxVignette,
.svFinaleFx.memory .svFxVignette,.svFinaleFx.source .svFxVignette{opacity:1}
#${HOST_ID} .svFxTint,.svFinaleFx .svFxTint{position:absolute;inset:0;opacity:0;transition:opacity .6s ease}
#${HOST_ID}.memory .svFxTint,.svFinaleFx.memory .svFxTint{opacity:1;background:rgba(16,32,64,.28)}
#${HOST_ID}.source .svFxTint,.svFinaleFx.source .svFxTint{opacity:1;background:linear-gradient(180deg,rgba(30,70,130,.22),rgba(8,16,48,.28))}
#${HOST_ID} .svFxGrain,.svFinaleFx .svFxGrain{position:absolute;inset:0;opacity:0;background-image:${GRAIN};background-size:160px 160px;pointer-events:none}
#${HOST_ID}.memory .svFxGrain,#${HOST_ID}.source .svFxGrain,.svFinaleFx.memory .svFxGrain,.svFinaleFx.source .svFxGrain{opacity:.38}
#${HOST_ID} .svFxSoft,.svFinaleFx .svFxSoft{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 80px 28px rgba(0,0,0,.45);transition:opacity .6s ease}
#${HOST_ID}.memory .svFxSoft,#${HOST_ID}.source .svFxSoft,.svFinaleFx.memory .svFxSoft,.svFinaleFx.source .svFxSoft{opacity:1}
/* Désaturation statique du décor visible (15–25 %), jamais un filter animé plein écran. */
.jeu.sv-memory .jeu-bg,#stage.sv-memory #bg,#stage.sv-memory .bg,#stage.sv-memory .jeu-bg,.jeu.sv-memory video,#stage.sv-memory video{filter:saturate(.72) brightness(.9) !important}
.jeu.sv-source .jeu-bg,#stage.sv-source #bg,#stage.sv-source .bg{filter:saturate(.7) hue-rotate(8deg) brightness(.93) !important}
#${HOST_ID} .svFxCarton,.svFinaleFx .svFxCarton{position:absolute;left:50%;top:16%;transform:translate(-50%,-12px);opacity:0;padding:8px 16px;border:1px solid rgba(233,201,133,.45);border-radius:999px;background:rgba(6,10,20,.62);color:#f3e6c8;letter-spacing:.16em;text-transform:uppercase;font-size:11px;font-weight:800;z-index:6}
#${HOST_ID} .svFxCarton.on,.svFinaleFx .svFxCarton.on{animation:svCarton 1.8s ease both}
#${HOST_ID} .svFxCrack,.svFinaleFx .svFxCrack{position:absolute;inset:0;opacity:0;pointer-events:none}
#${HOST_ID}.intrusion .svFxCrack,.svFinaleFx.intrusion .svFxCrack,
#${HOST_ID}.domination .svFxCrack,.svFinaleFx.domination .svFxCrack{opacity:.85;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450' preserveAspectRatio='none'%3E%3Cpath d='M420 0 L390 80 L430 140 L360 220 L400 300 L340 450' fill='none' stroke='%23e8dcc8' stroke-width='1.4' stroke-opacity='.7'/%3E%3C/svg%3E") center/100% 100% no-repeat}
#${HOST_ID}.arcane .svFxTint,.svFinaleFx.arcane .svFxTint{opacity:1;background:radial-gradient(ellipse at 50% 70%,rgba(140,210,255,.2),transparent 60%)}
#${HOST_ID} .svFxDissolve,.svFinaleFx .svFxDissolve{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 60%,rgba(255,255,255,.15),transparent 55%)}
#${HOST_ID}.dissolve .svFxDissolve{opacity:1;animation:svDissolve 1.2s ease both}
#${HOST_ID} .svFxIris,.svFinaleFx .svFxIris{position:absolute;inset:-35%;opacity:0;will-change:transform,opacity;background:radial-gradient(circle at 50% 46%,transparent 0,transparent 30%,rgba(6,12,30,.9) 55%,#03050c 100%)}
#${HOST_ID} .svFxIris.warm,.svFinaleFx .svFxIris.warm{background:radial-gradient(circle at 50% 46%,transparent 0,transparent 30%,rgba(34,20,10,.88) 55%,#0a0604 100%)}
#${HOST_ID} .svFxIris.on,.svFinaleFx .svFxIris.on{animation:svIris 1.25s cubic-bezier(.25,.75,.2,1) both}
#${HOST_ID} .svFxRing,.svFinaleFx .svFxRing{position:absolute;left:50%;top:46%;width:14%;aspect-ratio:1;border-radius:50%;border:2px solid rgba(190,225,255,.7);box-shadow:0 0 28px rgba(150,200,255,.55);opacity:0;transform:translate(-50%,-50%) scale(.2)}
#${HOST_ID} .svFxRing.warm,.svFinaleFx .svFxRing.warm{border-color:rgba(255,222,170,.7);box-shadow:0 0 28px rgba(255,200,130,.5)}
#${HOST_ID} .svFxRing.on,.svFinaleFx .svFxRing.on{animation:svWave 1.1s ease-out both}
#${HOST_ID} .svFxHalo,.svFinaleFx .svFxHalo{position:absolute;border-radius:50%;opacity:0;background:radial-gradient(circle,rgba(220,240,255,.85),rgba(150,200,255,.28) 45%,transparent 70%);transform:translate(-50%,-50%) scale(.4)}
#${HOST_ID} .svFxHalo.on,.svFinaleFx .svFxHalo.on{animation:svHalo 1.15s ease-out both}
.sprites img.svSwapIn{animation:svSwapIn 1.5s ease-out .1s both}
.sprites img.svGhost{pointer-events:none;animation:svGhostOut .85s ease-in forwards}
.jeu .jeu-bg{transition:filter .9s ease}
@keyframes svIris{0%{opacity:1;transform:scale(.3)}60%{opacity:1;transform:scale(1.05)}100%{opacity:0;transform:scale(1.6)}}
@keyframes svHalo{0%{opacity:.95;transform:translate(-50%,-50%) scale(.4)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.5)}}
@keyframes svSwapIn{0%{opacity:0;filter:brightness(3.2) saturate(0) blur(10px)}45%{opacity:1;filter:brightness(2) saturate(.45) blur(3px)}100%{opacity:1}}
@keyframes svGhostOut{0%{opacity:1;filter:brightness(1)}55%{opacity:.5;filter:brightness(2.4) blur(3px)}100%{opacity:0;filter:brightness(3) blur(9px)}}
@keyframes svFlash{0%{opacity:.85}100%{opacity:0}}
@keyframes svWave{0%{opacity:.9;transform:translate(-50%,-50%) scale(.2)}100%{opacity:0;transform:translate(-50%,-50%) scale(7)}}
@keyframes svCarton{0%{opacity:0;transform:translate(-50%,-12px)}18%{opacity:1;transform:translate(-50%,0)}75%{opacity:1}100%{opacity:0}}
@keyframes svDissolve{0%{opacity:.8;filter:none}100%{opacity:0}}
[data-sv-red] .svFxIris.on,[data-sv-red] .svFxRing.on,[data-sv-red] .svFxHalo.on{animation:svSoft .9s ease-out both}
[data-sv-red] .sprites img.svSwapIn{animation:svSoftIn .9s ease-out .1s both}
[data-sv-red] .sprites img.svGhost{animation:svSoftOut .6s ease-in forwards}
@keyframes svSoft{0%{opacity:.55}100%{opacity:0}}
@keyframes svSoftIn{0%{opacity:0}100%{opacity:1}}
@keyframes svSoftOut{0%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){
  .sprites img.svSwapIn{animation:svSoftIn .9s ease-out .1s both}.sprites img.svGhost{animation:svSoftOut .6s ease-in forwards}
  #${HOST_ID} .svFxIris.on,#${HOST_ID} .svFxRing.on,#${HOST_ID} .svFxHalo.on{animation:svSoft .9s ease-out both}
  #${HOST_ID} .svFxFlash.on,#${HOST_ID} .svFxWave.on,.svFinaleFx .svFxFlash.on,.svFinaleFx .svFxWave.on{animation:none;opacity:0}
  #${HOST_ID} .svFxCarton.on,.svFinaleFx .svFxCarton.on{animation:none;opacity:1}
}`;

  const ensureStyle = () => {
    if (!document.getElementById(STYLE_ID)) {
      const st = document.createElement('style'); st.id = STYLE_ID; st.textContent = CSS; document.head.append(st);
    }
    const r = shadowRoot();
    if (r && !r.querySelector('#' + STYLE_ID + 'S')) {
      const st = document.createElement('style'); st.id = STYLE_ID + 'S'; st.textContent = CSS; r.appendChild(st);
    }
  };

  const visibleRoot = () => {
    if (!document.body.classList.contains('ba-passe')) {
      const jeu = shadowJeu();
      if (jeu) return jeu;
    }
    return document.getElementById('stage') || document.getElementById('bA-host');
  };

  const buildHost = () => {
    const h = document.createElement('div');
    h.id = HOST_ID; h.className = 'svFinaleFx'; h.setAttribute('aria-hidden', 'true');
    h.innerHTML = `<div class="svFxTint"></div><div class="svFxVignette"></div><div class="svFxSoft"></div><div class="svFxGrain"></div><div class="svFxCrack"></div><div class="svFxDissolve"></div><div class="svFxFlash"></div><div class="svFxWave"></div><div class="svFxIris"></div><div class="svFxRing"></div><div class="svFxHalo"></div><div class="svFxCarton"></div><canvas class="svFxParts"></canvas>`;
    return h;
  };

  const host = () => {
    ensureStyle();
    const root = visibleRoot();
    let h = findHost();
    if (h && root && h.parentElement !== root) { h.remove(); h = null; }
    if (h && h.isConnected) return h;
    h = buildHost();
    if (root) {
      const voile = root.querySelector('.jeu-voile, .bg, .jeu-bg');
      if (voile && voile.nextSibling) root.insertBefore(h, voile.nextSibling);
      else root.appendChild(h);
    } else document.body.appendChild(h);
    return h;
  };

  let ambiance = '', transTimer = 0, partRaf = 0, particles = [], partLast = 0, canvasSize = '';
  /* v0.451 (Projet Fluidité, étape C) : boucle partagée avec la neige des duels (SylviniaFX) ; sur Bhaal, blizzard narratif
     et neige du duel sont dessinés dans la même image et comptés dans le même budget. Dessin inchangé. */
  const FXE = window.SylviniaFX || null;
  const nextFrame = (fn) => (FXE ? FXE.raf('atmos', fn) : requestAnimationFrame(fn));

  const canvas = () => { const h = findHost(); return h && h.querySelector('canvas'); };
  const dpr = () => (FXE && FXE.dpr ? FXE.dpr(1.5) : Math.min(1.5, window.devicePixelRatio || 1));   // v0.453 : plafond du profil de performances

  const resizeCanvas = (c) => {
    /* v0.449 : taille lue dans le cache (ResizeObserver + resize/orientation/pliage), plus de getBoundingClientRect à chaque image */
    const r0 = PF ? PF.size(c) : null; const r = r0 ? { width: r0.bw, height: r0.bh } : c.getBoundingClientRect(); const d = dpr();
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    const key = w + 'x' + h;
    /* v0.449 : comparaison avec la taille réelle du canvas (un canvas recréé gardait sinon sa taille par défaut 300×150) */
    if (canvasSize !== key || c.width !== w || c.height !== h) { c.width = w; c.height = h; canvasSize = key; }
    return { w, h, d };
  };

  const stopParts = () => {
    if (partRaf) { if (FXE) FXE.cancel('atmos'); else cancelAnimationFrame(partRaf); }
    partRaf = 0; particles = []; partLast = 0;
    if (PF) { PF.setActive('atmos.parts', false); PF.gauge('particules.atmos', 0); }
    const c = canvas(); if (c) { const x = c.getContext('2d'); if (x) x.clearRect(0, 0, c.width, c.height); }
  };

  const spawn = (kind, n) => {
    const c = canvas(); if (!c) return;
    const { w, h } = resizeCanvas(c);
    for (let i = 0; i < n; i++) {
      if (kind === 'blizzard') particles.push({ k: 'snow', x: Math.random() * w, y: Math.random() * h, vx: 30 + Math.random() * 70, vy: 40 + Math.random() * 80, r: 0.7 + Math.random() * 1.4, a: 0.28 + Math.random() * 0.4 });
      else if (kind === 'battlefield') particles.push({ k: 'ash', x: Math.random() * w, y: Math.random() * h, vx: -8 + Math.random() * 16, vy: 10 + Math.random() * 22, r: 0.5 + Math.random() * 1.2, a: 0.22 + Math.random() * 0.3 });
      else if (kind === 'arcaneSurge') particles.push({ k: 'spark', x: w * (0.3 + Math.random() * 0.4), y: h * (0.55 + Math.random() * 0.35), vx: -10 + Math.random() * 20, vy: -24 - Math.random() * 30, r: 0.7 + Math.random() * 1.3, a: 0.4 + Math.random() * 0.35 });
    }
  };

  let hostC = null, canC = null, ctxC = null, hostTick = 0;
  const loopParts = (now) => {
    if (hidden() || reduced() || !ambiance) { stopParts(); if (PF) { PF.gauge('particules.atmos', 0); PF.setActive('atmos.parts', false); } return; }
    const t0 = PF && PF.on ? performance.now() : 0;
    /* v0.449 : hôte, canvas et contexte gardés en référence tant qu’ils restent dans le document */
    if (++hostTick >= 15) { hostTick = 0; hostC = null; }
    const hEl = (hostC && hostC.isConnected) ? hostC : (hostC = findHost());
    const vis = hEl ? (PF ? PF.size(hEl).vis : hEl.getClientRects().length > 0) : false;
    if (!hEl || !vis) { partRaf = nextFrame(loopParts); return; }
    const c = (canC && canC.isConnected && canC.parentNode === hEl) ? canC : (canC = canvas(), ctxC = null, canC); if (!c) { partRaf = 0; return; }
    const { w, h, d } = resizeCanvas(c);
    const ctx = ctxC || (ctxC = c.getContext('2d')); if (!ctx) { partRaf = 0; return; }
    if (PF && PF.muted('atmos')) { ctx.clearRect(0, 0, w, h); PF.gauge('particules.atmos', 0); partRaf = nextFrame(loopParts); return; }
    const dt = Math.min(0.05, (now - (partLast || now)) / 1000); partLast = now;
    ctx.clearRect(0, 0, w, h);
    const cap0 = reduced() ? 16 : (w * h > 1.2e6 ? 28 : 36);
    const cap = FXE ? FXE.budget('atmos', cap0) : cap0;
    if (particles.length > cap) particles.length = cap;
    let fs = '';
    for (const p of particles) {
      p.x += p.vx * dt * d; p.y += p.vy * dt * d;
      if (p.y > h) { p.y = -2; p.x = Math.random() * w; }
      if (p.x > w) p.x = 0; if (p.x < 0) p.x = w;
      ctx.globalAlpha = p.a;
      const col = p.k === 'spark' ? '#b8e6ff' : p.k === 'ash' ? '#c4b8a0' : '#e8f4ff';
      if (col !== fs) { fs = col; ctx.fillStyle = col; }   // couleur posée seulement si elle change
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * d, 0, 6.28); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (ambiance === 'blizzard' && particles.length < cap) spawn('blizzard', 1);
    if (ambiance === 'battlefield' && particles.length < cap * 0.7) spawn('battlefield', 1);
    if (PF) { PF.gauge('particules.atmos', particles.length); PF.setActive('atmos.parts', true); if (t0) PF.add('atmos.parts', performance.now() - t0); }
    partRaf = nextFrame(loopParts);
  };

  const AMB_CLASSES = ['memory', 'vision', 'source', 'intrusion', 'domination', 'arcane', 'dissolve'];
  const ROOT_CLASSES = ['sv-memory', 'sv-source', 'sv-blizzard', 'sv-battle'];

  const ROOTCLS = { memory: 'sv-memory', vision: 'sv-memory', source: 'sv-source', blizzard: 'sv-blizzard', battlefield: 'sv-battle', arcaneSurge: 'sv-source' };
  const setAmbiance = (name) => {
    const h = host();
    { const rr = h.parentElement; if (name && ambiance === name && ROOTCLS[name] && rr && rr.classList.contains(ROOTCLS[name])) return; }
    AMB_CLASSES.forEach((c) => h.classList.remove(c));
    const root = h.parentElement;
    if (root) ROOT_CLASSES.forEach((c) => root.classList.remove(c));
    if (document.getElementById('stage') && document.getElementById('stage') !== root) {
      ROOT_CLASSES.forEach((c) => document.getElementById('stage').classList.remove(c));
    }
    { const sj = shadowJeu(); if (sj && sj !== root) ROOT_CLASSES.forEach((c) => sj.classList.remove(c)); }
    if (!name) { ambiance = ''; stopParts(); return; }
    ambiance = name;
    if (name === 'memory' || name === 'vision' || name === 'source') {
      h.classList.add(name === 'source' ? 'source' : name === 'vision' ? 'vision' : 'memory');
      if (root) root.classList.add(name === 'source' ? 'sv-source' : 'sv-memory');
      stopParts();
    } else if (name === 'intrusion' || name === 'domination' || name === 'arcane' || name === 'dissolve') {
      h.classList.add(name === 'arcaneSurge' ? 'arcane' : name);
      if (name === 'arcane' || name === 'arcaneSurge') {
        if (reduced()) return;
        particles = []; spawn('arcaneSurge', 12);
        partLast = 0; if (!partRaf) partRaf = nextFrame(loopParts);
      } else stopParts();
    } else if (name === 'blizzard' || name === 'battlefield' || name === 'arcaneSurge') {
      if (root) root.classList.add(name === 'blizzard' ? 'sv-blizzard' : name === 'battlefield' ? 'sv-battle' : 'sv-source');
      if (reduced()) { stopParts(); return; }
      particles = []; spawn(name === 'arcaneSurge' ? 'arcaneSurge' : name, name === 'blizzard' ? 22 : 14);
      partLast = 0; if (!partRaf) partRaf = nextFrame(loopParts);
    } else {
      stopParts();
    }
  };

  const rumble = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = new AC();
      const o = ac.createOscillator(); const g = ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = 46; g.gain.value = 0.04;
      o.connect(g); g.connect(ac.destination); o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.7);
      setTimeout(() => { try { o.stop(); ac.close(); } catch (_e) {} }, 800);
    } catch (_e) {}
  };

  /* Transitions ponctuelles : planifiées avec un horodatage, puis (re)jouées sur l’hôte courant.
     L’interface peut reconstruire .jeu quelques ms après le rendu : l’animation reprend alors là où elle en était. */
  let pending = [];
  const fire = (el, ms, t0, cls = 'on') => {
    if (!el) return;
    el.classList.remove(cls); el.style.animationDelay = ''; void el.offsetWidth;
    el.style.animationDelay = '-' + Math.max(0, Math.min(ms, Date.now() - t0)) + 'ms';
    el.classList.add(cls);
  };
  const runKind = (h, p) => {
    const q = (s) => h.querySelector(s);
    const o = p.opts || {};
    const warm = p.kind === 'memoryOut';
    if (p.kind === 'portalCrossing') {
      const fl = q('.svFxFlash'), wv = q('.svFxWave');
      if (fl) fl.style.background = '#3a0000';
      fire(fl, 700, p.t0); fire(wv, 900, p.t0);
      if (!p.rumbled) { p.rumbled = true; rumble(); }
    } else if (p.kind === 'memoryIn' || p.kind === 'sourceIn' || p.kind === 'memoryOut') {
      const iris = q('.svFxIris'), ring = q('.svFxRing'), fl = q('.svFxFlash');
      if (iris) iris.classList.toggle('warm', warm);
      if (ring) ring.classList.toggle('warm', warm);
      if (fl) fl.style.background = warm ? '#fff1d8' : (p.kind === 'sourceIn' ? '#cfe6ff' : '#dfe8ff');
      fire(iris, 1250, p.t0); fire(ring, 1100, p.t0); fire(fl, 700, p.t0);
      /* v0.448 : plus de carton « bulle flottante » (Souvenir, Retour au présent…) : les effets seuls portent la transition. */
    } else {
      /* v0.448 : les titres flottants (« Une faille dans l’espace », « Al’Gratal »…) sont supprimés ; `label` n’est plus affiché. */
      if (p.kind === 'locationShift') {
        const fl = q('.svFxFlash');
        if (fl) { fl.style.background = '#061018'; fire(fl, 700, p.t0); }
      }
      if (p.kind === 'phaseShift' && /naiah/i.test(String(o.tag || lastId || ''))) {
        h.classList.add('dissolve');
        setTimeout(() => h.classList.remove('dissolve'), 1300);
      }
    }
  };
  const runPending = () => {
    const now = Date.now();
    pending = pending.filter((p) => now - p.t0 < 1900);
    if (!pending.length) return;
    const h = host();
    pending.forEach((p) => { if (p.host === h) return; p.host = h; runKind(h, p); });
  };
  const schedule = (kind, opts) => { pending.push({ kind, opts: opts || {}, t0: Date.now(), host: null }); runPending(); };

  const play = (name, opts = {}) => {
    if (name === 'portalCrossing' || name === 'povShift' || name === 'locationShift' || name === 'phaseShift' || name === 'emotionalShock' || name === 'battleEnter' || name === 'battleExit' || name === 'deathFade' || name === 'transformation'
      || name === 'memoryIn' || name === 'sourceIn' || name === 'memoryOut') {
      schedule(name, opts);
    } else if (name === 'memory' || name === 'vision' || name === 'blizzard' || name === 'battlefield' || name === 'arcaneSurge' || name === 'source') {
      setAmbiance(name === 'source' ? 'source' : name);
    }
  };

  const clear = () => { setAmbiance(''); const h = findHost(); if (h) h.querySelectorAll('.on').forEach((n) => n.classList.remove('on')); };

  const musicEl = () => document.getElementById('music');
  const sliderVol = () => { const v = parseFloat((document.getElementById('volume') || {}).value); return isFinite(v) ? v : 0.65; };
  let wantVol = sliderVol(), fadeTimer = 0, cutTimer = 0;

  const fadeTo = (target, ms) => {
    const m = musicEl(); if (!m) return;
    clearInterval(fadeTimer);
    const from = m.volume, t0 = Date.now(), dur = Math.max(80, ms || 400);
    fadeTimer = setInterval(() => {
      const p = Math.min(1, (Date.now() - t0) / dur);
      m.volume = Math.max(0, Math.min(1, from + (target - from) * p));
      if (p >= 1) { clearInterval(fadeTimer); if (target <= 0.001 && m.dataset.finaleCut === '1') { try { m.pause(); } catch (_e) {} } }
    }, 40);
  };

  const wrapMusic = () => {
    if (typeof playMusic !== 'function' || playMusic.__finaleAtmos) return;
    const prev = playMusic;
    playMusic = window.playMusic = function (key, opts) {
      const mode = (typeof state !== 'undefined' && S[state.scene] && S[state.scene].mfade) || '';
      const sc = typeof state !== 'undefined' && S[state.scene];
      if (key === 'music_silence' || key === '') {
        const m = musicEl();
        if (m) m.dataset.finaleCut = '1';
        fadeTo(0, 400);
        /* Coupure brève : si une piste de reprise est indiquée, on la relance après 2,8 s. */
        const resume = sc && sc.mresume;
        clearTimeout(cutTimer);
        if (resume && resume !== 'music_silence') {
          cutTimer = setTimeout(() => {
            const cur = typeof state !== 'undefined' && S[state.scene];
            const next = (cur && (cur.mresume || cur.music)) || resume;
            if (musicEl()) musicEl().dataset.finaleCut = '';
            prev.call(this, next);
            fadeTo(sliderVol(), 700);
          }, sc.mcut || 2800);
        }
        const m2 = musicEl(); if (m2) m2.dataset.currentKey = 'music_silence';
        return;
      }
      if (playMusic.__skipCut) return prev.apply(this, arguments);
      if (mode === 'cut') {
        const m0 = musicEl();
        if (m0) m0.dataset.finaleCut = '1';
        fadeTo(0, 400);
        clearTimeout(cutTimer);
        const resumeKey = key;
        cutTimer = setTimeout(() => {
          const m = musicEl();
          if (m) { m.dataset.finaleCut = ''; m.dataset.currentKey = ''; }
          playMusic.__skipCut = true;
          try {
            prev.call(window, resumeKey, opts);
            if (m && m.paused) m.play().catch(() => {});
            fadeTo(sliderVol(), 800);
          } finally { playMusic.__skipCut = false; }
        }, (sc && sc.mcut) || 2800);
        return;
      }
      const target = mode === 'breath' ? sliderVol() * 0.38 : sliderVol();
      wantVol = target;
      const m = musicEl();
      const same = m && (m.dataset.currentKey === key) && !m.paused;
      if (same) { fadeTo(target, 700); return; }
      const r = prev.apply(this, arguments);
      fadeTo(target, mode === 'breath' ? 800 : 350);
      return r;
    };
    playMusic.__finaleAtmos = true;
  };

  const memoryIds = /^c18_souvenirs_(?:2|3)$/;
  const memoryKeep = memoryIds;
  const sourceIds = /^(c18_source|c18_source_\d+|c18_nebuleuse(?:_\d+)?)$/;
  const battleIds = /^(c17_assaut|c17_hylee_figee|c17_saidin|c17_bouclier|c17_choc|c17_tempete|c17_duo|c17_joute|c17_fuyards|c17_cri_alamma|c17_moisson|c17_vortex|c17_releves|c17_lutte)/;
  const blizzardIds = /^(c18_gardien|c18_bh_|c18_sceau|c18_medig|c18_choix_hylee|c18_reponse_hylee|c18_arcane_brule|c18_conduit|c18_dragon|c18_valurn_renvoi|c18_bh_dragon)/;
  const CUT_START = { c17_trois: 1, c18_avant_le_saut: 1 };
  let lastId = '', hyleeForme = false, prevAmb = '';

  /* Changement de tenue de Hylee : uniquement vers sa forme finale (cheveux blancs, hylee_finale_*), à la chute de Remerii.
     Seuls les sprites déjà présents dans le dépôt sont utilisés ; on anime la bascule, pas le fichier. */
  const skinOf = (src) => (/hylee_finale_/.test(src) ? 'final' : /hylee_soft/.test(src) ? 'young' : 'present');
  let lastSkin = '', lastShown = null;
  const checkHyleeSwap = (id, final) => {
    if (!/^c1[789]_/.test(id || '')) return;
    const j = shadowJeu(); if (!j) return;
    const box = j.querySelector('.sprites'); if (!box) return;
    j.toggleAttribute('data-sv-red', reduced());
    const img = box.querySelector('img.sprite.hylee:not(.svGhost)');
    if (!img) return;
    const src = String(img.getAttribute('src') || '');
    if (img.dataset.svSeen) return;
    img.dataset.svSeen = '1';
    const skin = skinOf(src);
    /* v0.445 : une seule transition, vers le dernier sprite de Hylee (cheveux blancs, hylee_finale_*), à sa première apparition.
       La jeune Hylee des souvenirs et le retour au présent n’animent plus rien. */
    if (skin === 'young') return;
    const changed = skin === 'final' && lastSkin !== 'final' && (lastSkin === 'present' || /^c18_remerii_tombe$/.test(id));
    const recent = !!lastShown;
    if (changed) {
      /* v0.448 : la classe reste en place (fill « both »). L’ancien retrait au bout de 1,1 s relançait l’animation d’entrée de base (spriteIn) :
         le sprite disparaissait puis réapparaissait, d’où l’effet « buggé » sur Fold. On attend aussi que l’image soit décodée. */
      const startSwap = () => { if (img.isConnected) img.classList.add('svSwapIn'); };
      if (img.complete && img.naturalWidth) startSwap();
      else { img.addEventListener('load', startSwap, { once: true }); setTimeout(startSwap, 1500); }
      if (recent && lastShown.src !== src) {
        const g = document.createElement('img');
        g.className = lastShown.cls.replace(/\bparle\b/g, '') + ' svGhost'; g.src = lastShown.src; g.alt = '';
        box.appendChild(g); setTimeout(() => g.remove(), 950);
      }
      const h = host(); const halo = h && h.querySelector('.svFxHalo');
      if (halo) {
        const a = img.getBoundingClientRect(), b = j.getBoundingClientRect();
        const s = Math.max(120, Math.min(a.height, b.height) * 0.7);
        halo.style.width = halo.style.height = s + 'px';
        halo.style.left = Math.round(a.left - b.left + a.width / 2) + 'px';
        halo.style.top = Math.round(a.top - b.top + a.height * 0.42) + 'px';
        fire(halo, 1150, Date.now());
      }
    }
    lastSkin = skin;
    if (skin === 'present') lastShown = { src, cls: String(img.className).replace(/\bsvSwapIn\b/g, ''), t: Date.now() };
  };

  const applyScene = () => {
    wrapMusic();
    const id = typeof state !== 'undefined' && state.scene;
    const sc = typeof S !== 'undefined' && id && S[id];
    if (!id || !sc) { if (!id) clear(); return; }
    const entering = lastId !== id;
    lastId = id;
    host();
    { const hh = findHost(); if (hh) hh.toggleAttribute('data-sv-red', reduced()); }
    runPending();
    checkHyleeSwap(id);

    const wantsFinale = !!(sc.chars && sc.chars.some((c) => Array.isArray(c) && String(c[1] || '').startsWith('hylee_finale_')));
    if (wantsFinale) {
      if (!hyleeForme && entering && /^c18_remerii_tombe/.test(id)) play('transformation', { label: 'Une autre Hylee' });
      hyleeForme = true;
      if (typeof state.flags === 'object') state.flags.hyleeFinaleForme = true;
    }

    if (sc.ftrans) play(sc.ftrans, { label: sc.ftransLabel });
    else if (entering && id === 'c18_ouverture_faille') play('portalCrossing');
    else if (entering && id === 'c18_pacte_valurn') play('povShift', { label: 'Pendant ce temps…' });
    else if (entering && id === 'c18_a_genoux') play('phaseShift', { label: 'Retour au combat' });
    else if (entering && id === 'c17_naiah_revelee') play('phaseShift', { label: '', tag: 'naiah' });
    else if (entering && /^c18_faille/.test(id)) play('locationShift', { label: 'Une faille dans l’espace' });
    else if (entering && /^c18_algratal$/.test(id)) play('locationShift', { label: 'Al’Gratal' });
    else if (entering && /^c18_reflet/.test(id)) play('emotionalShock', { label: 'Elle se voit' });
    else if (entering && /^c18_conduit/.test(id)) play('arcaneSurge');
    else if (entering && /^c18_remerii_tombe/.test(id)) play('deathFade');

    if (entering && CUT_START[id] && sc.music && sc.music !== 'music_silence') {
      sc.mfade = sc.mfade || 'cut';
      sc.mcut = sc.mcut || 2800;
    }

    let amb = sc.fatmos || '';
    if (!amb) {
      if (memoryKeep.test(id)) amb = 'memory';
      else if (sourceIds.test(id)) amb = 'source';
      else if (blizzardIds.test(id) && !sourceIds.test(id) && !memoryKeep.test(id)) amb = 'blizzard';
      else if (battleIds.test(id)) amb = 'battlefield';
      else if (/^c18_conduit/.test(id)) amb = 'arcaneSurge';
      else amb = '';
    }
    const wasMem = prevAmb === 'memory' || prevAmb === 'source';
    const isMem = amb === 'memory' || amb === 'source';
    if (entering) {
      if (!wasMem && isMem) schedule(amb === 'source' ? 'sourceIn' : 'memoryIn');
      else if (wasMem && !isMem) schedule('memoryOut');
      prevAmb = amb;
    }
    if (amb === 'source') setAmbiance('source');
    else setAmbiance(amb || '');

    if (/^c17_je_reviendrai|^c17_choix_adieu|^c17_adieu_/.test(id)) setAmbiance('');
    if (/^c18_remerii_tombe|^c18_reflet/.test(id) && ambiance === 'blizzard') setAmbiance('');
  };

  const hookRender = () => {
    if (typeof render !== 'function') return;
    if (render.__finaleAtmosApply) return;
    const prev = render;
    const wrapped = function () {
      const r = prev.apply(this, arguments);
      try { applyScene(); } catch (e) { console.warn('[finale-atmos]', e); }
      /* l’interface met à jour .jeu et les sprites ~30 ms après le moteur */
      setTimeout(() => { try { applyScene(); } catch (_e) {} }, 90);
      setTimeout(() => { try { checkHyleeSwap(state.scene, true); } catch (_e) {} }, 320);
      return r;
    };
    wrapped.__finaleAtmosApply = true;
    render = window.render = wrapped;
  };

  wrapMusic();
  hookRender();
  setTimeout(hookRender, 0);
  setTimeout(hookRender, 80);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopParts();
    else if (ambiance && (ambiance === 'blizzard' || ambiance === 'battlefield' || ambiance === 'arcaneSurge') && !partRaf)
      partRaf = nextFrame(loopParts);
  });

  const observe = () => {
    const ecran = document.getElementById('ecran') || document.getElementById('bA-host');
    if (!ecran || ecran.__svFxObs) return;
    ecran.__svFxObs = true;
    let t = 0;
    new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => { try { applyScene(); } catch (_e) {} }, 40);
    }).observe(ecran, { childList: true, subtree: false });
  };
  const observeShadow = () => {
    const r = shadowRoot(); const ec = r && r.querySelector('#ecran');
    if (!ec || ec.__svFxObs) return;
    ec.__svFxObs = true;
    let t = 0;
    const re = () => { clearTimeout(t); t = setTimeout(() => { try { applyScene(); } catch (_e) {} }, 30); };
    new MutationObserver(re).observe(ec, { childList: true });
  };
  setTimeout(observe, 60);
  setTimeout(observe, 400);
  [100, 600, 1500, 3500].forEach((ms) => setTimeout(observeShadow, ms));
  setInterval(() => { if (!document.hidden) observeShadow(); }, 2500);

  window.SylviniaFinaleAtmos = { play, setAmbiance, clear, apply: applyScene };
})();
