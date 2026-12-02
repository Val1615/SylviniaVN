/* Sylvinia · Projet Fluidité (v0.451, étape C ; profils v0.453, étape E) · SylviniaFXEngine : coordination des effets animés.
   Ne réécrit aucun effet : chaque module garde son dessin, ses couleurs et ses durées. Le moteur leur offre
   - une seule boucle requestAnimationFrame pour tous (les effets demandent « la prochaine image » par leur nom :
     une seule demande en attente par nom, donc jamais deux boucles du même effet) ;
   - la suspension en arrière-plan (rien n'est appelé onglet masqué ; reprise automatique au retour) ;
   - des surfaces de dessin en cache (contexte 2D gardé, taille lue dans le cache de dimensions, résolution plafonnée) ;
   - un budget de particules commun et des niveaux de qualité (« haute » par défaut = les quantités d'origine,
     strictement inchangées ; « moyenne » et « basse » préparent les profils graphiques de l'étape E) ;
   - le nettoyage au changement de scène (rappels périmés abandonnés) et des compteurs pour le moniteur.
   Sur Bhaal, le blizzard narratif (ambiances du final) et la neige du duel sont ainsi dessinés dans la même image,
   avec le même budget, au lieu de deux boucles indépendantes. */
(() => {
  'use strict';
  if (window.SylviniaFX) return;
  const PF = window.SylviniaPerf || null;
  const QUALITY = { haute: 1, moyenne: 0.7, basse: 0.45 };
  const BUDGET = { haute: 260, moyenne: 150, basse: 80 };   // plafond commun (haute : au-dessus de tout besoin réel mesuré, ≈ 110 sur Bhaal)
  const KEY = 'sylvinia_fx_qualite';
  const readQ = () => { const v = PF ? PF.pref.get(KEY, 'haute') : 'haute'; return QUALITY[v] ? v : 'haute'; };
  let quality = readQ();

  /* ── v0.453 (étape E) · profils de performances ──
     Les profils n'agissent que sur des effets secondaires : densité et fréquence des particules d'ambiance, résolution
     des canvas d'effets, particules décoratives de la Bibliothèque, budget commun de particules (tous effets
     simultanés confondus), concurrence des téléchargements et budget des images décodées (préchargeur).
     Jamais sur les sprites, la narration, les règles des combats, la durée des QTE, les images clés ni les
     cinématiques. « Cinématique » = comportement d'origine, à l'identique. Animations réduites et « Effets doux »
     restent prioritaires : un profil ne peut que réduire, jamais rajouter. */
  const PKEY = 'sylvinia_perf_profil';
  const NIVEAUX = ['cinematique', 'equilibre', 'performance'];
  const PROFILS = {
    cinematique: { qualite: 'haute', dpr: Infinity, secFps: 60, deco: 1, conc: null, cacheMo: null },
    equilibre: { qualite: 'moyenne', dpr: 1.25, secFps: 60, deco: 0.6, conc: { load: 3, play: 2, low: 1 }, cacheMo: 112 },
    performance: { qualite: 'basse', dpr: 1, secFps: 30, deco: 0, conc: { load: 2, play: 1, low: 1 }, cacheMo: 96 },
  };
  const SECONDAIRES = new Set(['atmos']);        // ambiances narratives (blizzard, cendres, étincelles) : fréquence réglable
  const readP = () => { const v = PF ? PF.pref.get(PKEY, 'auto') : 'auto'; return v === 'auto' || PROFILS[v] ? v : 'auto'; };
  let choix = readP();
  // Automatique : observe le temps des images quand des effets tournent ; hystérésis pour ne pas osciller
  const AUTO = { niveau: 0, fen: [], debut: 0, lents: 0, fluides: 0, dernier: 0, raison: 'départ' };
  const actifNom = () => (choix === 'auto' ? NIVEAUX[AUTO.niveau] : choix);
  const params = () => PROFILS[actifNom()];
  const annoncer = (raison) => { const d = { choix, actif: actifNom(), auto: choix === 'auto', raison }; if (window.SylviniaBus) window.SylviniaBus.emit('perf:profile', d); else if (PF) PF.emit('perf:profile', d); };
  const observer = (t) => {
    if (choix !== 'auto') return;
    const f = AUTO.fen, last = AUTO.t || 0; AUTO.t = t;
    const dt = t - last; if (!last || dt <= 0 || dt > 250) { f.length = 0; AUTO.debut = t; return; }   // reprise, onglet, pause : on repart
    f.push(dt);
    if (t - AUTO.debut < 2000) return;
    const tri = f.slice().sort((a, b) => a - b), med = tri[tri.length >> 1];
    f.length = 0; AUTO.debut = t;
    if (med > 24) { AUTO.lents++; AUTO.fluides = 0; } else if (med < 18) { AUTO.fluides++; AUTO.lents = 0; } else { AUTO.lents = 0; AUTO.fluides = 0; }
    const depuis = t - AUTO.dernier;
    if (AUTO.lents >= 2 && AUTO.niveau < 2 && depuis > 6000) { AUTO.niveau++; AUTO.lents = 0; AUTO.dernier = t; AUTO.raison = 'images lentes (médiane ' + med.toFixed(1) + ' ms)'; annoncer(AUTO.raison); }
    else if (AUTO.fluides >= 5 && AUTO.niveau > 0 && depuis > 15000) { AUTO.niveau--; AUTO.fluides = 0; AUTO.dernier = t; AUTO.raison = 'images fluides (médiane ' + med.toFixed(1) + ' ms)'; annoncer(AUTO.raison); }
  };

  const pending = new Map();   // nom -> rappel pour la prochaine image
  const want = new Map();      // nom -> particules demandées à cette image
  let rafId = 0, frames = 0, calls = 0, lastScene = '';
  const stats = { frames: 0, callsPerFrame: 0, dropped: 0 };

  const run = (t) => {
    rafId = 0;
    if (document.hidden) return;                       // arrière-plan : on attend le retour (voir visibilitychange)
    const sc = PF ? PF.sceneNow() : '';
    if (sc !== lastScene) { lastScene = sc; want.clear(); }
    const list = Array.from(pending.entries()); pending.clear();
    frames++; stats.frames = frames; stats.callsPerFrame = list.length;
    observer(t);
    const demi = params().secFps < 60 && (frames & 1);
    for (const [name, fn] of list) {
      if (demi && SECONDAIRES.has(name)) { pending.set(name, fn); continue; }   // profil Performance : ambiance à 30 images/s

      calls++;
      try { fn(t); } catch (e) { stats.dropped++; try { console.warn('[SylviniaFX]', name, e); } catch (_e) {} }
    }
    if (pending.size) kick();
  };
  const kick = () => { if (!rafId && pending.size && !document.hidden) rafId = requestAnimationFrame(run); };
  /* rappel « à la prochaine image » : remplace requestAnimationFrame dans les effets (même signature de rappel) */
  const raf = (name, fn) => { pending.set(name, fn); kick(); return name; };
  const cancel = (name) => { pending.delete(name); want.delete(name); if (!pending.size && rafId) { cancelAnimationFrame(rafId); rafId = 0; } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  /* ── Budget de particules ── */
  const niveauQ = () => { const a = quality, b = params().qualite; return (QUALITY[a] || 1) <= (QUALITY[b] || 1) ? a : b; };   // le plus sobre des deux
  const budget = (name, n) => {
    const qn = niveauQ(), q = QUALITY[qn] || 1;
    let w = Math.round(n * q);
    want.set(name, w);
    let tot = 0; want.forEach((v) => { tot += v; });
    const cap = BUDGET[qn] || BUDGET.haute;
    if (tot > cap) w = Math.max(0, Math.floor(w * cap / tot));
    return w;
  };

  /* ── Surfaces : contexte et taille en cache ── */
  const SURF = new WeakMap();
  const surface = (canvas, sizeEl, maxDpr) => {
    if (!canvas) return null;
    let s = SURF.get(canvas);
    if (!s) { s = { ctx: canvas.getContext('2d'), w: 0, h: 0, d: 1 }; SURF.set(canvas, s); }
    const el = sizeEl || canvas;
    const z = PF ? PF.size(el) : null;
    const bw = z ? (sizeEl ? z.cw : z.bw) : (sizeEl ? el.clientWidth : canvas.getBoundingClientRect().width);
    const bh = z ? (sizeEl ? z.ch : z.bh) : (sizeEl ? el.clientHeight : canvas.getBoundingClientRect().height);
    const d = Math.min(maxDpr || 1.5, params().dpr, window.devicePixelRatio || 1);
    const W = Math.max(1, Math.round(bw * d)), H = Math.max(1, Math.round(bh * d));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; s.resized = true; } else s.resized = false;
    s.w = W; s.h = H; s.d = d; s.cssW = bw; s.cssH = bh; s.vis = z ? z.vis : true;
    return s;
  };

  const api = {
    raf, cancel, budget, surface,
    quality: () => quality,
    setQuality(q) { if (!QUALITY[q]) return quality; quality = q; if (PF) PF.pref.set(KEY, q); return quality; },
    levels: () => Object.keys(QUALITY),
    /* résolution des canvas d'effets : plafond demandé par l'effet, puis celui du profil */
    dpr: (max) => Math.min(max || 1.5, params().dpr, window.devicePixelRatio || 1),
    /* part des particules décoratives (Bibliothèque) */
    deco: () => params().deco,
    profil: () => ({ choix, actif: actifNom(), auto: choix === 'auto', raison: choix === 'auto' ? AUTO.raison : 'choix du joueur', params: Object.assign({}, params()) }),
    profils: () => ['auto'].concat(NIVEAUX),
    setProfil(p) { if (p !== 'auto' && !PROFILS[p]) return choix; choix = p; if (p === 'auto') { AUTO.niveau = 0; AUTO.lents = AUTO.fluides = 0; AUTO.dernier = 0; AUTO.raison = 'départ'; } if (PF) PF.pref.set(PKEY, p); annoncer('choix'); return choix; },
    /* concurrence et budget du cache décodé pour le préchargeur (null = valeurs d'origine) */
    limites: () => { const p = params(); return { conc: p.conc, cacheMo: p.cacheMo }; },
    stats: () => ({ ...stats, enAttente: Array.from(pending.keys()), particules: Object.fromEntries(want), qualite: niveauQ(), budget: BUDGET[niveauQ()], appels: calls, profil: actifNom(), choixProfil: choix }),
  };
  if (PF) PF.onEv('settings:changed', (d) => { if (d && d.key === KEY) quality = readQ(); if (d && d.key === PKEY) { const v = readP(); if (v !== choix) { choix = v; annoncer('réglage'); } } });
  window.SylviniaFX = api;
})();
