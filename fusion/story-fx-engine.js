/* Sylvinia · Projet Fluidité (v0.451, étape C) · SylviniaFXEngine : coordination des effets animés.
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
    for (const [name, fn] of list) {
      calls++;
      try { fn(t); } catch (e) { stats.dropped++; try { console.warn('[SylviniaFX]', name, e); } catch (_e) {} }
    }
  };
  const kick = () => { if (!rafId && pending.size && !document.hidden) rafId = requestAnimationFrame(run); };
  /* rappel « à la prochaine image » : remplace requestAnimationFrame dans les effets (même signature de rappel) */
  const raf = (name, fn) => { pending.set(name, fn); kick(); return name; };
  const cancel = (name) => { pending.delete(name); want.delete(name); if (!pending.size && rafId) { cancelAnimationFrame(rafId); rafId = 0; } };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

  /* ── Budget de particules ── */
  const budget = (name, n) => {
    const q = QUALITY[quality] || 1;
    let w = Math.round(n * q);
    want.set(name, w);
    let tot = 0; want.forEach((v) => { tot += v; });
    const cap = BUDGET[quality] || BUDGET.haute;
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
    const d = Math.min(maxDpr || 1.5, window.devicePixelRatio || 1);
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
    stats: () => ({ ...stats, enAttente: Array.from(pending.keys()), particules: Object.fromEntries(want), qualite: quality, budget: BUDGET[quality], appels: calls }),
  };
  if (PF) PF.onEv('settings:changed', (d) => { if (d && d.key === KEY) quality = readQ(); });
  window.SylviniaFX = api;
})();
