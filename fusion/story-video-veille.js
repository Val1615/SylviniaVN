/* Projet Fluidité · étape B (v0.450) · veille des vidéos d'ambiance invisibles.
   Les vidéos en boucle (fonds du menu classique, sélection de mode, couvertures et fonds de la Bibliothèque astrale,
   fond vidéo d'une scène) continuaient à se décoder quand elles n'étaient plus affichées (écran masqué, display:none).
   Ici : une vidéo en boucle qui joue sans être visible est mise en pause ; elle reprend dès qu'elle redevient visible,
   SEULEMENT si c'est cette veille qui l'avait arrêtée (jamais contre un choix de l'interface : animations réduites,
   survol des couvertures sur ordinateur). Les vidéos sans boucle (introduction, cinématique, générique) ne sont jamais
   touchées : elles gèrent elles-mêmes leur lecture. Aucune source n'est retirée (pas de rechargement au retour). */
(() => {
  'use strict';
  if (window.SylviniaVideoVeille) return;
  if (typeof IntersectionObserver !== 'function') return;
  const seen = new WeakSet();
  const stats = { paused: 0, resumed: 0, observed: 0 };
  const shadow = () => { try { return (window.BibliothequeAstrale && window.BibliothequeAstrale.racine) || null; } catch (_e) { return null; } };
  const reduitBiblio = () => { try { return !!(window.BibliothequeAstrale && BibliothequeAstrale.reg && BibliothequeAstrale.reg.reduit); } catch (_e) { return false; } };
  const hover = () => { try { return window.matchMedia('(hover: hover)').matches; } catch (_e) { return false; } };
  const mayResume = (v) => {
    if (!v.__svVeille || !v.paused || v.ended) return false;
    const inShadow = v.getRootNode && v.getRootNode() !== document;
    if (inShadow && reduitBiblio()) return false;                         // animations réduites de la Bibliothèque
    if (inShadow && v.closest('.volume') && hover()) return false;         // couvertures : lecture au survol seulement
    return true;
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (!v.isConnected) { io.unobserve(v); return; }                    // retirée du document : plus rien à surveiller
      if (!e.isIntersecting) {
        if (!v.paused && !v.ended && v.loop) { try { v.pause(); v.__svVeille = true; stats.paused++; } catch (_e) {} }
      } else if (mayResume(v)) {
        v.__svVeille = false; stats.resumed++;
        try { const p = v.play(); if (p && p.catch) p.catch(() => {}); } catch (_e) {}
      } else if (v.__svVeille && !v.paused) v.__svVeille = false;          // relancée par l'interface entre-temps
    });
  });
  const hidden = (v) => !v.getClientRects().length;                     // display:none (écran masqué)
  const sleep = (v) => { if (!v.paused && !v.ended && v.loop && hidden(v)) { try { v.pause(); v.__svVeille = true; stats.paused++; } catch (_e) {} } };
  const scan = () => {
    if (document.hidden) return;
    const add = (root) => { if (!root) return; root.querySelectorAll('video[loop]').forEach((v) => {
      if (!seen.has(v)) { seen.add(v); io.observe(v); stats.observed++; v.addEventListener('playing', () => sleep(v)); }
      sleep(v);                                                           // lancée (autoplay) alors qu'elle était déjà masquée
    }); };
    add(document); add(shadow());
  };
  /* découverte des nouvelles vidéos (l'interface en recrée) : un balayage léger toutes les 2 s, l'observateur fait le reste */
  scan(); setTimeout(scan, 600);
  let t = setInterval(scan, 2000);
  document.addEventListener('visibilitychange', () => { clearInterval(t); t = 0; if (!document.hidden) { scan(); t = setInterval(scan, 2000); } });
  window.SylviniaVideoVeille = { stats: () => ({ ...stats }), scan };
})();
