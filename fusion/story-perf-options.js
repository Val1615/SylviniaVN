/* Sylvinia · Projet Fluidité (v0.453, étape E) · « Performances » dans les options de l'interface Classique.
   Mêmes quatre profils que la Bibliothèque astrale (Réglages › Performances), même réglage partagé (SylviniaFX).
   Rien d'autre n'est modifié dans le menu : le bloc est inséré à la fin du panneau Options. */
(() => {
  'use strict';
  if (window.__sylviniaPerfOptions) return; window.__sylviniaPerfOptions = true;
  const PROFILS = [
    ['auto', 'Automatique', 'S’adapte à l’appareil'],
    ['cinematique', 'Cinématique', 'Tous les effets'],
    ['equilibre', 'Équilibré', 'Ambiances allégées'],
    ['performance', 'Performance', 'Fluidité d’abord'],
  ];
  const NOM = Object.fromEntries(PROFILS.map((p) => [p[0], p[1]]));
  const css = `
#svPerfCard{grid-column:1/-1;flex:1 1 100%;min-width:min(100%,300px);max-width:100%;box-sizing:border-box;margin-top:10px;padding:12px 14px 10px;border:1px solid rgba(216,189,120,.24);border-radius:12px;background:linear-gradient(180deg,rgba(18,20,36,.46),rgba(8,10,20,.32));-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);color:#f3e4b5}
#svPerfCard .svPerfHead{display:flex;align-items:baseline;justify-content:space-between;gap:10px;flex-wrap:wrap}
#svPerfCard .svPerfHead strong{font:600 14px/1.2 Cinzel,Georgia,serif;letter-spacing:.06em;color:#f3e4b5}
#svPerfCard .svPerfHead small{font:italic 500 13px/1.25 "Cormorant Garamond",Georgia,serif;color:rgba(243,228,181,.7)}
#svPerfCard .svPerfGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,128px),1fr));gap:8px;margin-top:9px}
#svPerfCard .svPerfBtn{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:48px;padding:8px 10px 8px 14px;position:relative;border:1px solid rgba(216,189,120,.2);border-radius:6px 11px 11px 6px;background:rgba(12,14,26,.38);color:#f3e4b5;text-align:left;cursor:pointer;font:inherit}
#svPerfCard .svPerfBtn::before{content:"";position:absolute;left:5px;top:20%;bottom:20%;width:2px;border-radius:2px;background:rgba(216,189,120,.3)}
#svPerfCard .svPerfBtn b{font:600 13px/1.15 Cinzel,Georgia,serif;letter-spacing:.03em;white-space:nowrap}
#svPerfCard .svPerfBtn small{font:italic 500 12.5px/1.2 "Cormorant Garamond",Georgia,serif;color:rgba(243,228,181,.68)}
#svPerfCard .svPerfBtn.on{border-color:rgba(255,217,138,.7);background:rgba(60,44,16,.42);box-shadow:inset 0 0 16px rgba(255,200,110,.12)}
#svPerfCard .svPerfBtn.on::before{background:linear-gradient(180deg,#fff6dc,#d8bd78 45%,#a8823d)}
#svPerfCard .svPerfBtn.on b{color:#ffd98a}
#svPerfCard .svPerfEtat{margin:8px 0 0;font:500 13px/1.3 "Cormorant Garamond",Georgia,serif;color:rgba(243,228,181,.74)}
#svPerfCard .svPerfEtat b{color:#ffd98a}`;
  const etat = () => {
    const F = window.SylviniaFX; const p = F && F.profil ? F.profil() : { choix: 'auto', actif: 'cinematique', auto: true };
    return p.auto ? 'Automatique · en ce moment : <b>' + (NOM[p.actif] || p.actif) + '</b> · animations réduites et effets doux restent prioritaires'
      : 'Profil choisi : <b>' + (NOM[p.choix] || p.choix) + '</b> · animations réduites et effets doux restent prioritaires';
  };
  const maj = () => {
    const card = document.getElementById('svPerfCard'); if (!card) return;
    const F = window.SylviniaFX; const c = F && F.profil ? F.profil().choix : 'auto';
    card.querySelectorAll('.svPerfBtn').forEach((b) => { const on = b.dataset.profil === c; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
    const e = card.querySelector('.svPerfEtat'); if (e) e.innerHTML = etat();
  };
  const monter = () => {
    if (document.getElementById('svPerfCard')) return true;
    const easy = document.getElementById('easyModeToggle');
    const panel = easy && easy.closest('.accordionPanel'); if (!panel) return false;
    const st = document.createElement('style'); st.id = 'svPerfCardStyle'; st.textContent = css; document.head.appendChild(st);
    const card = document.createElement('div'); card.id = 'svPerfCard';
    card.innerHTML = '<div class="svPerfHead"><strong>Performances</strong><small>Ambiances, particules et chargement · jamais le récit, les sprites, les images clés ni les QTE</small></div>'
      + '<div class="svPerfGrid" role="radiogroup" aria-label="Profil graphique">' + PROFILS.map(([k, t, d]) => '<button type="button" class="svPerfBtn" role="radio" data-profil="' + k + '"><b>' + t + '</b><small>' + d + '</small></button>').join('') + '</div>'
      + '<p class="svPerfEtat" aria-live="polite"></p>';
    const grid = panel.querySelector('.optionButtonsGrid');
    panel.insertBefore(card, grid || null);
    card.addEventListener('click', (e) => { const b = e.target.closest('.svPerfBtn'); if (!b) return; const F = window.SylviniaFX; if (F && F.setProfil) F.setProfil(b.dataset.profil); maj(); });
    maj(); return true;
  };
  const go = () => { if (!monter()) setTimeout(go, 400); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  try { window.SylviniaBus && window.SylviniaBus.on('perf:profile', maj); } catch (_e) {}
})();
