/* Mode Histoire · Final du Tome I · Moteur des duels S04, S06, S07, S08 (v2 : mise en scène épique).
   Réutilise la grammaire native : classe combatMode du #stage, cartouche .combatHud/.combatBox/.combatTrack/.combatFill
   (repris par l’interface Bibliothèque dans .combat-hud), voile #combatTransition, chronomètre « …Timer » pour les QTE.
   Les jauges sont calculées à partir des flags du joueur : une sauvegarde ou un rechargement en plein duel restitue l’état exact. */
(() => {
  'use strict';

  const DUELS = {
    s04: {
      title: 'Valurn contre Amanea', mini: 'Duel central', pov: 'valurn',
      reset: ['s04M1', 's04M2', 's04M3', 's04M4', 's04M5', 's04Qte', 's04Q0', 's04Q1', 's04Q2', 's04Q3', 's04Q4', 's04Q5', 's04QF', 's04QG', 's04QS', 's04QL'],
      gauges: [
        { k: 'valurn', bad: 'down', name: 'Posture · Flammes noires', who: 'Valurn', start: 10, fill: 'linear-gradient(90deg,#2a0d47,#9b4dff 70%,#e3c2ff)' },
        { k: 'amanea', bad: 'up', name: 'Vitalité · Garde', who: 'Amanea', start: 10, fill: 'linear-gradient(90deg,#5c0b18,#e2384d 75%,#ffb3bd)' },
        { k: 'power', bad: 'up', name: 'Puissance révélée', who: 'Amanea', start: 0, from: 4, fill: 'linear-gradient(90deg,#ff3d00,#ffb23e 70%,#fff1c2)', glow: '#ff7a1a' },
      ],
      extra: { temps: 0 },
      events: [
        { key: 's04M1', map: { good: { amanea: -2 }, mid: { amanea: -1, valurn: -1 }, bad: { valurn: -4 } } },
        { key: 's04M2', map: { good: { amanea: -2 }, mid: { amanea: -1, valurn: -1 }, bad: { valurn: -4 } } },
        { key: 's04M3', map: { good: { amanea: -2 }, parade: { amanea: -2 }, mid: { amanea: -1, valurn: -1 }, bad: { valurn: -4 } } },
        { auto: { power: 7 } },
        { key: 's04M4', map: { good: { valurn: -1, power: 1, temps: 2 }, mid: { valurn: -2, power: 1, temps: 1 }, bad: { valurn: -4, power: 1 } } },
        { key: 's04M5', map: { good: { valurn: -1, power: 1, temps: 2 }, mid: { valurn: -2, amanea: -1, power: 1, temps: 1 }, bad: { valurn: -4, power: 1 } } },
        { key: 's04Qte', map: { ok: { amanea: -1, temps: 2, power: 1 } } },
      ],
      meta: (v, step) => [step < 4 ? 'Phase A · égalité trompeuse' : 'Phase B · puissance révélée',
        step < 4 ? `Seuil de rupture : garde ≤ 6` : `Temps gagné : ${v.temps} s`],
      // Duel « ontologique » : en phase I, Amanea se lit (intention visible, tours alternés) ;
      // à la révélation, elle devient illisible, joue deux fois, et son nom même vacille dans l’interface.
      phaseOf: (id, step) => (/^c17_(m5|qte)/.test(id) ? 3 : step >= 4 ? 2 : 1),
      whoOf: (g, phase) => (phase >= 2 && (g.k === 'amanea' || g.k === 'power') ? '<s>Amanea</s> Reine Noire' : g.who),
      tactics: (id, v, step) => {
        const ph = DUELS.s04.phaseOf(id, step);
        const names = { 1: 'Phase I · Ce qu’il lit', 2: 'Phase II · Ce qu’elle est', 3: 'Phase III · Le temps volé' };
        const I = {
          c17_duel_intro: ['◎', 'lire son geste avant chaque échange'],
          c17_m1_lecture: ['◎', 'elle guette les bords du brasier'], c17_m1: ['◎', 'elle guette les bords du brasier'],
          c17_m2_lecture: ['▼', 'frapper le sol, pas lui'], c17_m2: ['▼', 'frapper le sol, pas lui'],
          c17_m3_lecture: ['◐', 'flanc gauche couvert · garde haute ouverte'], c17_m3: ['◐', 'flanc gauche couvert · garde haute ouverte'],
          c17_revelation: ['✕', 'illisible', 1],
          c17_m4_lecture: ['✕', 'ses coups ne se lisent plus', 1], c17_m4: ['✕', 'ses coups ne se lisent plus', 1], c17_m4_r: ['✕', 'illisible', 1],
          c17_m5_lecture: ['⟶', 'le portail · en finir'], c17_m5: ['⟶', 'le portail · en finir'],
          c17_qte: ['⚡', `la griffe vers la gorge · fenêtre ${(Math.max(QTE_MIN, Math.min(QTE_MAX, DUELS.s04.qteMs(v) * QTE_SCALE)) / 1000).toFixed(1)} s`],
        };
        const choice = /^c17_m\d$|^c17_qte$/.test(id), lecture = /_lecture$|_intro$|^c17_revelation$/.test(id);
        const R = ph === 1 ? 'a' : 'r';
        let order;
        if (ph === 1) order = choice ? ['v*', 'a', 'v', 'a', 'v'] : ['a*', 'v', 'a', 'v', 'a'];
        else if (ph === 2) order = choice ? ['v*', 'r', 'r', 'v', 'r'] : ['r*', 'r', 'v', 'r', 'r'];
        else order = id === 'c17_qte' ? ['v*', 't'] : id === 'c17_qte_ok' ? ['t*'] : choice ? ['v*', 'r', 'r', 'r', 't'] : ['r*', 'r', 'r', 'v', 't'];
        void lecture; void R;
        return { phase: ph, name: names[ph], intent: I[id] || null, order };
      },
      qteMs: (v) => 4200 + v.valurn * 250 + (v.temps || 0) * 300,
      stamps: {
        c17_m1_r: (f) => ({ good: 'Lecture juste', mid: 'Échange', bad: 'Lu par elle' })[f.s04M1],
        c17_m2_r: (f) => ({ good: 'Lecture juste', mid: 'Échange', bad: 'Lu par elle' })[f.s04M2],
        c17_m3_r: (f, v) => (v.amanea <= 6 && v.valurn > 0 ? 'Garde rompue' : 'Seuil manqué'),
        c17_m4_r: (f) => ({ good: 'Temps volé +2 s', mid: 'Piège à moitié', bad: 'Parade brisée' })[f.s04M4],
        c17_m5_r: (f) => ({ good: 'Une minute', mid: 'Elle saigne', bad: 'Retrouvé' })[f.s04M5],
      },
    },
    s06: {
      title: 'Draven dans la crevasse', mini: 'Survie', pov: 'draven',
      reset: ['s06Posture', 's06LinevaWords', 's06Plan', 's06Voute', 's06Q1', 's06Q2', 's06Q3', 's06Q4', 's06Q5'],
      gauges: [
        { k: 'endurance', bad: 'down', name: 'Endurance de Draven', who: 'Draven', start: 10, fill: 'linear-gradient(90deg,#5a3d0c,#d9a83a 70%,#fff0b8)' },
        { k: 'horde', bad: 'up', name: 'Pression de la horde', who: 'Morts', start: 2, fill: 'linear-gradient(90deg,#1d2b19,#6f8f52 70%,#c9e3a5)', danger: true },
      ],
      events: [
        { key: 's06Posture', map: { tenir: { endurance: -2, horde: 1 }, reculer: { endurance: -1, horde: 2 }, charger: { endurance: -6 } } },
        { key: 's06LinevaWords', any: { endurance: 1 } },
        { auto: { endurance: -2, horde: 3 } },
        { key: 's06Plan', map: { combattre: { endurance: -3, horde: 1 }, courir: { endurance: -1, horde: 3 } } },
        { key: 's06Voute', map: { ok: { horde: -10 } } },
      ],
      meta: (v) => [v.horde >= 10 ? 'La horde déborde' : 'Survie sous pression', 'Horde à 10 : submergé'],
      // Boucle propre à S06 : survie et positionnement. Pas d’intention ni de ruban : un plan de terrain
      // (Dehors → Crevasse → Couloir → Grotte), la horde qui avance case par case, des vagues à tenir,
      // et la veine de la voûte qui transforme la retraite en piège.
      panel: (id, v, step, f) => {
        const WAVE = { c18_dp_crevasse: 1, c18_dp_crevasse_r: 2, c18_dp_grotte: 3, c18_dp_grotte_r: 4, c18_dp_voute: 5, c18_dp_voute_r: 5 };
        const wave = WAVE[id] || 1; const P = f.s06Posture, Pl = f.s06Plan;
        // positions : 0 Dehors · 1 Crevasse · 2 Couloir · 3 Grotte
        let d = 1, hz = [3, 0, 0, 0];
        if (id === 'c18_dp_crevasse_r') { if (P === 'reculer') { d = 2; hz = [2, 2, 0, 0]; } else if (P === 'charger') { d = 0; hz = [3, 0, 0, 0]; } else hz = [3, 1, 0, 0]; }
        else if (id === 'c18_dp_grotte') { d = 2; hz = [2, 2, 1, 0]; }
        else if (id === 'c18_dp_grotte_r') { d = 3; hz = Pl === 'courir' ? [2, 3, 3, 1] : [1, 2, 2, 2]; }
        else if (id === 'c18_dp_voute') { d = 2; hz = [1, 1, 0, 4]; }
        else if (id === 'c18_dp_voute_r') { d = 2; hz = [1, 1, 0, 0]; }
        const n = Math.max(0, Math.round(v.horde / 2));
        const scale = (a) => { const t = a.reduce((x, y) => x + y, 0) || 1; return a.map((x) => Math.round(x * Math.max(n, 1) / t)); };
        const hh = id === 'c18_dp_voute_r' ? hz : scale(hz);
        const veine = P === 'reculer' || /voute/.test(id);
        const names = ['Dehors', 'Crevasse', 'Couloir', 'Grotte'];
        const cells = names.map((nm, i) => {
          const fall = id === 'c18_dp_voute_r' && i === 3;
          const marks = fall ? '<i class="ebou">▼▼▼</i>' : '<i class="h">' + '✠'.repeat(Math.min(5, hh[i])) + '</i>';
          return `<span class="cell${i === d ? ' ici' : ''}${i === 3 && veine ? ' veine' : ''}${fall ? ' chute' : ''}"><em>${nm}${i === 3 && veine ? ' ⚠' : ''}</em>${i === d ? '<b class="dr" title="Draven">D</b>' : ''}${marks}</span>`;
        }).join('');
        const pips = [1, 2, 3, 4, 5].map((i) => `<i class="${i < wave ? 'ok' : i === wave ? 'now' : ''}"></i>`).join('');
        const note = id === 'c18_dp_voute' ? (P === 'reculer' ? 'Veine repérée à la retraite : +1,2 s pour frapper' : 'La veine se cherche à l’aveugle')
          : id === 'c18_dp_voute_r' ? 'La voûte cède sur les morts'
          : id === 'c18_dp_grotte' && f.s06LinevaWords ? 'Second souffle : la voix de Lineva (+1 endurance)'
          : id === 'c18_dp_grotte_r' ? (Pl === 'courir' ? 'Ils déferlent derrière lui' : 'Ils le suivent dans la grotte, rang par rang')
          : id === 'c18_dp_crevasse' ? 'Ici, ils ne passent qu’à trois de front' : P === 'reculer' ? 'Une veine fendue court au plafond de la grotte' : P === 'charger' ? 'Le premier rang a cédé, lui aussi' : 'L’entrée tient';
        return `<div class="fdTerrain" data-int="${'{IT}'}"><span class="fdTerrainGrid">${cells}</span><span class="fdWaves"><b>Tenir · vague ${wave}/5</b><span class="pips">${pips}</span></span></div><div class="fdTerrainNote">${note}</div>`;
      },
    },
    s07: {
      title: 'Iriana contre Alamma', mini: 'Duel arcanique', pov: 'iriana',
      reset: ['s07Maitrise', 's07Garde', 's07Flux', 's07Renversement', 's07Q1', 's07Q2', 's07Q3', 's07Q4', 's07Q5', 's07Q6', 's07Q7'],
      gauges: [
        { k: 'arcane', bad: 'down', name: 'Arcane d’Iriana', who: 'Iriana', start: 8, fill: 'linear-gradient(90deg,#1c3f7a,#7fb8ff 70%,#e6dcff)' },
        { k: 'emprise', bad: 'up', name: 'Emprise d’Alamma', who: 'Alamma', start: 5, fill: 'linear-gradient(90deg,#2b2b33,#8a0f2a 70%,#ff8fa6)', danger: true },
        { k: 'chaos', bad: null, name: 'Chaos filtré (Ombre · Chaos · Mort)', who: 'Valurn', start: 0, from: 4, fill: 'linear-gradient(90deg,#12001c,#7a0f8f 55%,#ff3d7f)', glow: '#c0207a' },
      ],
      events: [
        { key: 's07Maitrise', map: { lire: { emprise: -2 }, frapper: { emprise: -1, arcane: -1 }, attendre: { emprise: 2, arcane: -2 } } },
        { auto: { emprise: 10, arcane: -6 } },
        { key: 's07Garde', map: { esprit: { arcane: 1 }, lacher: { arcane: -2 } } },
        { auto: { chaos: 6 } },
        { key: 's07Flux', map: { accord: { chaos: -2, arcane: 6, emprise: -3 } } },
        { auto: { emprise: -2 } },
        { key: 's07Renversement', map: { retenir: { emprise: -4, chaos: -1 }, mort: { emprise: -5, chaos: -2 }, tresse: { emprise: -6, chaos: -3 }, question: { emprise: -2 } } },
      ],
      meta: (v, step) => [step < 2 ? 'Maîtrise' : step < 5 ? 'Domination subie' : 'Renversement', 'Arcane à 0 : brisée'],
      // Boucle propre à S07 : un puzzle de lecture et de combinaison. Le sceau d’Alamma s’écrit en runes
      // (Arcane, Ombre, Chaos, Mort) ; Iriana doit le défaire, puis combiner ce que le fragment lui donne.
      // Sous l’emprise, l’interface elle-même lui est retournée.
      corrupt: (id, f) => /^c18_ip_domination/.test(id) && !(id === 'c18_ip_domination_r' && f.s07Garde === 'esprit'),
      panel: (id, v, step, f) => {
        const R = [['arc', '◆', 'Arcane'], ['omb', '◐', 'Ombre'], ['cha', '✶', 'Chaos'], ['mor', '✕', 'Mort']];
        let st = { arc: 'al' }, title = 'Sceau d’Alamma', txt = '';
        const M = f.s07Maitrise, G = f.s07Garde, Rv = f.s07Renversement;
        if (id === 'c18_ip_maitrise') txt = 'Signature : Arcane inversé · le contre-glyphe est dans ses livres d’enfance';
        else if (id === 'c18_ip_maitrise_r') { st = { arc: M === 'lire' ? 'ir' : M === 'frapper' ? 'mix' : 'al lock' }; txt = M === 'lire' ? 'Contre-glyphe tracé à l’envers : le sceau se dénoue' : M === 'frapper' ? 'Trait d’Arcane pure : dévié, mais il a dû le dévier' : 'Elle a attendu : le sceau était déjà lancé'; }
        else if (id === 'c18_ip_domination') { st = { arc: 'al lock', omb: 'al', cha: 'al', mor: 'al' }; title = 'Emprise'; txt = 'Rien à briser. Il ne reste qu’un fil.'; }
        else if (id === 'c18_ip_domination_r') { st = G === 'esprit' ? { arc: 'ir fil', omb: 'al', cha: 'al', mor: 'al' } : { arc: G === 'lacher' ? 'nul' : 'al lock', omb: 'al', cha: 'al', mor: 'al' }; title = G === 'esprit' ? 'Un fil caché' : 'Emprise'; txt = G === 'esprit' ? 'Il peut l’écraser. Il ne peut pas le trouver.' : G === 'regard' ? 'La tête haute, sans rien pour riposter' : 'Le vide qu’elle laisse, il l’emplit'; }
        else if (id === 'c18_ip_flux') { st = { arc: G === 'esprit' ? 'ir fil' : 'ir', omb: 'vi in', cha: 'vi in', mor: 'vi in' }; title = 'Le fragment de Valurn'; txt = 'L’accueillir sans le saisir'; }
        else if (id === 'c18_ip_flux_r' || id === 'c18_ip_renversement') { st = { arc: 'ir', omb: 'vi', cha: 'vi', mor: 'vi' }; title = 'Chaos filtré'; txt = id === 'c18_ip_flux_r' ? 'Trois forces qui lui obéissent, pour l’instant' : ''; }
        else if (id === 'c18_ip_renversement_r') {
          const use = { retenir: ['omb'], mort: ['mor'], tresse: ['arc', 'omb', 'cha', 'mor'], question: [] }[Rv] || [];
          st = { arc: 'ir', omb: 'vi', cha: 'vi', mor: 'vi' }; use.forEach((k) => { st[k] += ' use'; });
          title = Rv === 'tresse' ? 'Tresse : emprise brisée' : Rv === 'question' ? 'Aucune rune : une question' : 'Combinaison';
          txt = { retenir: 'Ombre : les vrilles le tiennent', mort: 'Mort : le mur se fend d’un pouce', tresse: 'Les trois forces autour du fil', question: 'Pour la première fois, il hésite' }[Rv] || '';
        }
        const runes = R.map(([k, g, nm]) => `<span class="rune ${st[k] || 'off'}" title="${nm}"><b>${g}</b><em>${nm}</em></span>`).join('');
        let recettes = '';
        if (id === 'c18_ip_renversement') {
          const L = [['◐', 'Enserrer', 1], ['✕', 'Trait', 2]]; if (G === 'esprit') L.unshift(['◆◐✶✕', 'Tresse', 3]); L.push(['?', 'Question', 0]);
          recettes = `<span class="recettes">${L.map(([g, nm, c]) => `<i${c > v.chaos ? ' class="cher"' : ''}><b>${g}</b> ${nm} · ${c}</i>`).join('')}</span>`;
        }
        return `<div class="fdSceau${/al lock|^al$/.test(st.arc || '') && /domination/.test(id) ? ' pris' : ''}" data-int="${'{IT}'}"><span class="titre">${title}</span><span class="runes">${runes}</span>${recettes}</div>${txt ? `<div class="fdSceauNote">${txt}</div>` : ''}`;
      },
    },
    s08: {
      title: 'Remerii et Hylee contre Bhaal', mini: 'Final coopératif', pov: 'remerii',
      reset: ['s08Gardien', 's08Reponse', 's08Brulure', 's08Arcane', 's08Sync', 's08Dragon', 's08Q1', 's08Q2', 's08Q3', 's08Q4', 's08Q5', 's08Q6', 's08Q7', 's08Q8'],
      gauges: [
        { k: 'pression', bad: 'up', name: 'Pression de Bhaal', who: 'Bhaal', start: 10, fill: 'linear-gradient(90deg,#3a0000,#d43a00 70%,#ffb070)', danger: true },
        { k: 'blizzard', bad: 'down', name: 'Blizzard · Résistance', who: 'Remerii', start: 9, fill: 'linear-gradient(90deg,#3a6f9a,#a8e4ff 70%,#ffffff)' },
        { k: 'flux', bad: 'down', name: 'Flux d’Arcane (Hylee)', who: 'Hylee', start: 0, from: 2, fill: 'linear-gradient(90deg,#1d3c8f,#6fb6ff 65%,#e9fbff)', glow: '#7fd3ff' },
      ],
      events: [
        { key: 's08Gardien', map: { assaut: { pression: -2, blizzard: -3 }, rempart: { pression: -1, blizzard: -2 }, tout: { pression: -4, blizzard: -7 } } },
        { auto: { blizzard: -2 } },
        { key: 's08Sync', map: { ok: { flux: 10, blizzard: 3, pression: -2 } } },
        { key: 's08Dragon', map: { gorge: { pression: -3, blizzard: -2, flux: -4 }, portail: { pression: -4, blizzard: -3, flux: -5 }, tenir: { pression: -3, blizzard: 1, flux: -2 } } },
        { auto: { pression: -10 } },
      ],
      meta: (v) => [v.pression <= 0 ? 'Bhaal repoussé · portail affaibli' : 'Retenir Bhaal', 'Résistance à 0 : le blizzard cède'],
      // Boucle propre à S08 : un combat en tandem. Deux colonnes, des rôles qui s’échangent (l’une tient la
      // tempête, l’autre canalise), un lien nourri par la relation, un terrain que le blizzard transforme,
      // et des actions combinées dont le coût se paie en Arcane d’Hylee.
      panel: (id, v, step, f) => {
        const st = (state && state.stats) || {};
        const bon = [[f.s08Reponse === 'main' ? 'Main tendue' : f.s08Reponse === 'seule' ? '« Pas seule »' : null, '+0,8 s'], [f.s02Adieu === 'confiance' ? 'Adieu confiant' : null, '+0,8 s'], [(st.lien || 0) >= 8 ? 'Lien ≥ 8' : null, '+0,8 s'], [f.s08Brulure ? 'Main brûlée' : null, '−0,6 s']].filter((x) => x[0]);
        const lien = bon.filter((x) => x[1][0] === '+').length;
        const roles = {
          c18_bh_blizzard: ['Tient la tempête', 'Hors de portée', 'r'], c18_bh_blizzard_r: ['Tient la tempête', 'Accourt', 'r'],
          c18_bh_sync: ['Donne le souffle', 'Canalise', 'h'], c18_bh_sync_r: ['Accordée', 'Accordée', 'x'],
          c18_bh_dragon: ['Donne la forme', 'Tient le courant', 'x'], c18_bh_dragon_r: ['Dragon', 'Dragon', 'x'], c18_bh_fin: ['À bout', 'La tient', 'h'],
        }[id] || ['Tient la tempête', '', 'r'];
        const terr = v.blizzard >= 8 ? ['Tempête porteuse', 't4'] : v.blizzard >= 5 ? ['Neige battue', 't3'] : v.blizzard >= 2 ? ['Glace fendue', 't2'] : ['Tempête mourante', 't1'];
        let combo = '';
        if (id === 'c18_bh_sync') combo = `<span class="combo"><b>❄ Synchronisation</b> fenêtre ${(Math.max(QTE_MIN, Math.min(QTE_MAX, (5000 + 800 * lien - (f.s08Brulure ? 600 : 0)) * QTE_SCALE)) / 1000).toFixed(1).replace('.', ',')} s${bon.map((x) => ` <i class="${x[1][0] === '+' ? 'bon' : 'mal'}">${x[0]} ${x[1]}</i>`).join('')}</span>`;
        else if (id === 'c18_bh_dragon') combo = `<span class="combo"><b>❄ Dragon de glace</b> Arcane d’Hylee : <i class="${v.flux < 5 ? 'mal' : 'bon'}">Portail 5</i> <i class="${v.flux < 4 ? 'mal' : 'bon'}">Gorge 4</i> <i class="${v.flux < 2 ? 'mal' : 'bon'}">Ligne 2</i></span>`;
        else if (id === 'c18_bh_blizzard') combo = `<span class="combo">Seule pour l’instant. Chaque rafale, la cicatrice la fait payer.</span>`;
        const on = roles[2];
        return `<div class="fdTandem" data-int="${'{IT}'}"><span class="duo"><span class="pj rem${on === 'r' || on === 'x' ? ' on' : ''}"><b>Remerii</b><em>${roles[0]}</em></span><span class="lien l${on === 'r' ? 0 : Math.min(3, lien + 1)}" title="Lien"><i></i></span><span class="pj hyl${on === 'h' || on === 'x' ? ' on' : ''}${roles[1] === 'Hors de portée' ? ' loin' : ''}"><b>Hylee</b><em>${roles[1]}</em></span></span><span class="terrain ${terr[1]}"><em>Terrain</em>${terr[0]}</span></div>${combo ? `<div class="fdTandemCombo">${combo}</div>` : ''}`;
      },
    },
  };

  const flags = () => (typeof state !== 'undefined' && state && state.flags) || {};
  const clamp = (n) => Math.max(0, Math.min(10, n));
  const calc = (id, step) => {
    const d = DUELS[id]; const saved = flags();
    // Une sauvegarde issue de l’ancien chemin QTE peut manquer s08Sync :
    // une conséquence ultérieure prouve néanmoins que la synchronisation a réussi.
    const f = id === 's08' && (saved.s08Q6 || saved.s08Dragon) && saved.s08Sync !== 'ok' ? { ...saved, s08Sync: 'ok' } : saved;
    const v = { ...(d.extra || {}) };
    d.gauges.forEach((g) => { v[g.k] = g.start; });
    const applyEv = (ev) => {
      let fx = null;
      if (ev.auto) fx = ev.auto;
      else if (ev.any) fx = f[ev.key] != null ? ev.any : null;
      else fx = f[ev.key] != null ? ev.map[f[ev.key]] : null;
      if (fx) Object.entries(fx).forEach(([k, n]) => { v[k] = (v[k] || 0) + n; });
    };
    if (id === 's08') {
      d.events.slice(0, Math.min(step, 3)).forEach(applyEv);
      if (step >= 3) {
        const charge = (d.qteExtra || []).find((ev) => ev.key === 's08Q6');
        if (charge) applyEv(charge);
        v.flux = clamp(v.flux); // Le surplus de synchronisation ne devient pas un crédit caché.
      }
      d.events.slice(3, step).forEach(applyEv);
      (d.qteExtra || []).filter((ev) => ev.key !== 's08Q6').forEach(applyEv);
    } else {
      d.events.slice(0, step).forEach(applyEv);
      (d.qteExtra || []).forEach(applyEv);
    }
    d.gauges.forEach((g) => { v[g.k] = clamp(v[g.k]); });
    return v;
  };

  const POV = { valurn: 'Le choix de Valurn', draven: 'Le choix de Draven', iriana: 'Le choix d’Iriana', hylee: 'Le choix d’Hylee', remerii: 'Le choix de Remerii', gameover: 'Après la défaite' };
  const povOf = (id) => { const s = typeof S !== 'undefined' && S[id]; if (!s) return null; return s.pov || (s.fduel && DUELS[s.fduel] && DUELS[s.fduel].pov) || null; };
  window.sylviniaChoiceHeader = (id) => { const p = povOf(id); return p ? POV[p] : ''; };

  const CSS = `.fdHud{grid-template-columns:repeat(var(--fd-n,3),minmax(0,1fr))!important;gap:10px!important}
.fdHud .combatBox{min-width:0;background:rgba(6,8,18,.38);border:1px solid rgba(255,255,255,.10);border-radius:10px;padding:6px 9px 7px;backdrop-filter:blur(2px)}
.fdHud .combatTop{display:flex;justify-content:space-between;gap:6px;align-items:baseline;font-size:11px;letter-spacing:.08em;text-transform:uppercase;line-height:1.15}
.fdHud .combatTop span:first-child{white-space:normal;min-width:0;line-height:1.12}
.fdHud[style*="--fd-n:3"] .combatTop{letter-spacing:.03em;font-size:10.5px}
.fdHud .combatTop b{font-variant-numeric:tabular-nums;color:#fff3cf}
.fdHud .fdWho{display:block;font-size:9.5px;letter-spacing:.18em;opacity:.7;text-transform:uppercase;margin-bottom:1px}
.fdHud .combatTrack{height:8px;border-radius:2px;overflow:hidden;background:rgba(0,0,0,.5);margin-top:4px}
.fdHud .combatFill{height:100%;animation:fdFill .75s cubic-bezier(.2,.8,.2,1) both}
.fdHud .fdReveal .combatFill{animation:fdFill 1.1s cubic-bezier(.7,0,.2,1) .7s both}
.fdHud .fdReveal{animation:fdPop .6s ease both}
.fdHud .fdLow .combatTrack{box-shadow:0 0 0 1px #ff5a5a,0 0 10px rgba(255,60,60,.55)}
.fdHud .fdDelta{font-size:10px;margin-left:4px;color:#ffd27a}.fdHud .fdDelta.neg{color:#ff8a8a}
.fdMeta{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:6px!important;font-size:12px!important;opacity:.88}
.fdQte{display:flex;align-items:center;gap:10px;margin-top:7px;padding:6px 10px;border-radius:10px;background:rgba(40,0,10,.45);border:1px solid rgba(255,190,120,.5)}
.fdQte .fdQteLab{font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:12px;color:#ffd9a0;white-space:nowrap}
.fdQte .fdQteTrack{flex:1;height:7px;border-radius:4px;background:rgba(0,0,0,.55);overflow:hidden}
.fdQte .fdQteTrack i{display:block;height:100%;background:linear-gradient(90deg,#ff3d00,#ffd27a)}
.fdQte b{font-variant-numeric:tabular-nums;color:#fff;min-width:44px;text-align:right}
@keyframes fdFill{from{width:var(--from)}}
@keyframes fdPop{0%{opacity:0;transform:scale(.92)}60%{opacity:1;transform:scale(1.04)}100%{transform:none}}
.fdHud{position:relative}
.fdHud .combatBox{position:relative;transition:opacity 1.2s ease,filter 1.2s ease}
.fdHud[data-mood=urgence][data-int=intense]{animation:fdJit 2.6s steps(1) infinite}
.fdHud[data-mood=urgence][data-qte][data-int=intense]{animation:fdJit .32s steps(1) infinite}
.fdHud[data-mood=urgence] .fdLow .combatTrack{animation:fdLowBeat .8s ease-in-out infinite}
.fdHud[data-mood=desespoir] .combatBox{opacity:.8;filter:saturate(.5) brightness(.9)}
.fdHud[data-mood=desespoir] .combatFill{animation-duration:2.6s;animation-timing-function:cubic-bezier(.5,0,.6,1)}
.fdHud[data-mood=desespoir] .combatBox::after,.fdHud[data-mood=gameover] .combatBox::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.55;border-radius:inherit;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 40' preserveAspectRatio='none'%3E%3Cpath d='M120 0 L112 11 L124 17 L108 28 L114 40 M112 11 L96 9 M124 17 L140 22 L150 19 M108 28 L92 33' fill='none' stroke='%23e8dcc8' stroke-width='.9' stroke-opacity='.75'/%3E%3C/svg%3E") center/100% 100% no-repeat}
.fdHud[data-mood=gameover]{opacity:.5;filter:grayscale(.85);transition:opacity 2s ease,filter 2s ease}
.fdHud[data-mood=gameover] .combatFill{animation-duration:3s}
.fdHud[data-mood=apaisement]{opacity:.78;transition:opacity 2s ease}
.fdFxBtn{font:inherit;font-size:10.5px;letter-spacing:.06em;color:#f3e6c8;background:rgba(6,8,18,.35);border:1px solid rgba(233,201,133,.35);border-radius:999px;padding:1px 8px;cursor:pointer;pointer-events:auto}
.fdFxBtn:hover,.fdFxBtn:focus-visible{border-color:#e9c985;outline:none}
.fdFxBtn[disabled]{opacity:.6;cursor:default}
.fdQte.fdQteLast{border-color:rgba(255,80,80,.9);background:rgba(70,0,10,.55)}
.fdQte.fdQteLast b{color:#ff8a8a}
.fdQte.fdQteLast .fdQteTrack i{background:linear-gradient(90deg,#ff1a1a,#ff7a3d)}
.fdQteOn[data-int=intense] .fdQte.fdQteLast{animation:fdLowBeat .45s ease-in-out infinite}
.fdTac{display:flex;align-items:center;gap:9px;margin-top:6px;font-size:11.5px;line-height:1.2;min-width:0}
.fdPhase{font-family:"Cinzel",serif;font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#e9c985;white-space:nowrap;padding:3px 8px;border:1px solid rgba(233,201,133,.5);background:rgba(6,8,18,.4);transform:skewX(-12deg)}
.fdTac[data-phase="2"] .fdPhase{color:#d9c2ff;border-color:rgba(155,77,255,.7);box-shadow:0 0 10px rgba(110,255,150,.18)}
.fdTac[data-phase="3"] .fdPhase{color:#ffe3a0;border-color:rgba(255,120,60,.8);background:rgba(60,10,0,.45)}
.fdIntent{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#e8dcc8;opacity:.95}
.fdIntent i{font-style:normal;color:#ff9a6a;margin-right:5px}
.fdIntent b{font-weight:600;color:#fff8ea}
.fdIllisible i{color:#8cff9e}
.fdIllisible b{color:#c9b3ee;letter-spacing:.2em;filter:blur(.5px);text-shadow:2px 0 rgba(120,255,160,.45),-2px 0 rgba(200,60,255,.45)}
.fdTac[data-int=intense] .fdIllisible b{animation:fdGlitch 1.7s steps(2) infinite}
.fdOrder{display:flex;gap:3px;flex:none}
.fdOrder span{width:19px;height:19px;display:grid;place-items:center;font:700 10px/1 "Cinzel",serif;transform:skewX(-12deg);background:rgba(6,8,18,.55);border:1px solid rgba(255,255,255,.22);color:#ddd;opacity:.72}
.fdOrder .v{border-color:#9b4dff;color:#e3c2ff}
.fdOrder .a{border-color:#e2384d;color:#ffb3bd}
.fdOrder .r{border-color:#58e08a;color:#c8ffd8;background:rgba(30,0,40,.7)}
.fdOrder .t{border-color:#e9c985;color:#ffe3a0;font-size:9px}
.fdOrder .now{opacity:1;box-shadow:0 0 9px currentColor;transform:skewX(-12deg) scale(1.16)}
.fdHud .fdWho s{opacity:.5;margin-right:4px;text-decoration-thickness:1px}
.fdHud[data-phase="2"] .combatBox,.fdHud[data-phase="3"] .combatBox{border-color:rgba(155,77,255,.42);box-shadow:inset 0 0 16px rgba(90,255,150,.07)}
.fdHud[data-phase="2"] .fd-amanea,.fdHud[data-phase="2"] .fd-power,.fdHud[data-phase="3"] .fd-amanea,.fdHud[data-phase="3"] .fd-power{border-color:rgba(88,224,138,.5);background:rgba(20,0,30,.5)}
.fdHud[data-phase="3"] .fd-valurn{border-color:rgba(255,120,60,.6)}
.fdHud[data-phase="2"] .fd-valurn::after,.fdHud[data-phase="3"] .fd-valurn::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.4;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 40' preserveAspectRatio='none'%3E%3Cpath d='M30 0 L38 14 L26 22 L40 40 M38 14 L56 12' fill='none' stroke='%23d9c2ff' stroke-width='.9'/%3E%3C/svg%3E") center/100% 100% no-repeat}
.fdHud .fdFlip .fdWho{animation:fdFlipName 1.6s ease both .3s}
@keyframes fdGlitch{0%{transform:translateX(0)}50%{transform:translateX(1px) skewX(-6deg)}}
@keyframes fdFlipName{0%{opacity:1;filter:none}30%{opacity:0;filter:blur(3px)}55%{opacity:0}100%{opacity:1;filter:none}}
@keyframes fdJit{0%,88%,100%{transform:none}90%{transform:translate(1.5px,-1px)}93%{transform:translate(-2px,1px)}96%{transform:translate(1px,1px)}}
@keyframes fdLowBeat{50%{box-shadow:0 0 0 1px #ff5a5a,0 0 16px rgba(255,60,60,.8)}}
.fdQte[data-duel=s06]{border-radius:2px;background:rgba(40,26,8,.6);border-color:rgba(217,168,58,.6)}.fdQte[data-duel=s06] .fdQteTrack{border-radius:0}.fdQte[data-duel=s06] .fdQteTrack i{background:linear-gradient(90deg,#6b4a12,#e9c35a)}
.fdQte[data-duel=s07]{border-radius:0;background:rgba(14,6,30,.55);border:0;border-bottom:1px solid rgba(192,32,122,.7)}.fdQte[data-duel=s07] .fdQteLab{font-family:"Cormorant Garamond",serif;font-style:italic;text-transform:none;letter-spacing:.04em;font-size:14px;color:#ffd0f0}.fdQte[data-duel=s07] .fdQteTrack{height:3px}.fdQte[data-duel=s07] .fdQteTrack i{background:linear-gradient(90deg,#7fb8ff,#c0207a)}
.fdQte[data-duel=s08]{border-radius:999px;background:rgba(200,235,255,.14);border-color:rgba(168,228,255,.6)}.fdQte[data-duel=s08] .fdQteLab{color:#eaf8ff}.fdQte[data-duel=s08] .fdQteTrack i{background:linear-gradient(90deg,#6fb6ff,#ffffff)}
.fdQte.fdQteLast[data-duel] .fdQteTrack i{background:linear-gradient(90deg,#ff1a1a,#ff7a3d)}
/* ── S06 Draven : dalles de pierre, pochoir ocre, endurance en blocs ── */
.fdHud[data-duel=s06] .combatBox{border-radius:2px;border-color:rgba(217,168,58,.35);background:linear-gradient(180deg,rgba(40,30,18,.55),rgba(14,10,6,.55))}
.fdHud[data-duel=s06] .combatTop{font-family:"Cinzel",serif;letter-spacing:.14em}
.fdHud[data-duel=s06] .combatTrack{border-radius:0;height:9px;-webkit-mask:repeating-linear-gradient(90deg,#000 0 calc(10% - 2px),transparent calc(10% - 2px) 10%);mask:repeating-linear-gradient(90deg,#000 0 calc(10% - 2px),transparent calc(10% - 2px) 10%)}
.fdTerrain{display:flex;align-items:stretch;gap:8px;margin-top:6px;min-width:0}
.fdTerrainGrid{flex:1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;min-width:0}
.fdTerrainGrid .cell{position:relative;display:flex;align-items:center;gap:4px;min-width:0;padding:3px 6px;background:rgba(30,22,12,.6);border:1px solid rgba(217,168,58,.22);clip-path:polygon(0 0,94% 0,100% 50%,94% 100%,0 100%,6% 50%)}
.fdTerrainGrid .cell em{font:600 9.5px/1 "Cinzel",serif;letter-spacing:.1em;text-transform:uppercase;color:#cdb68a;font-style:normal;white-space:nowrap}
.fdTerrainGrid .cell i{font-style:normal;color:#9fbf7a;letter-spacing:-1px;font-size:11px;white-space:nowrap;overflow:hidden}
.fdTerrainGrid .cell.ici{background:rgba(90,60,14,.7);border-color:#d9a83a}
.fdTerrainGrid .cell .dr{display:grid;place-items:center;width:15px;height:15px;font:700 10px/1 "Cinzel",serif;color:#1a1206;background:#e9c35a;box-shadow:0 0 8px rgba(233,195,90,.7)}
.fdTerrainGrid .cell.veine{box-shadow:inset 0 0 0 1px rgba(255,150,60,.5)}
.fdTerrainGrid .cell.veine em{color:#ffb070}
.fdTerrainGrid .cell.chute{background:rgba(60,40,20,.85)}
.fdTerrainGrid .cell .ebou{color:#d9a83a!important;letter-spacing:1px!important}
.fdWaves{display:flex;flex-direction:column;justify-content:center;gap:3px;flex:none}
.fdWaves b{font:700 10px/1 "Cinzel",serif;letter-spacing:.12em;text-transform:uppercase;color:#e9c35a}
.fdWaves .pips{display:flex;gap:3px}
.fdWaves .pips i{width:13px;height:5px;background:rgba(255,255,255,.14)}
.fdWaves .pips i.ok{background:#b08a3a}
.fdWaves .pips i.now{background:#ffd27a;box-shadow:0 0 6px #ffb23e}
.fdTerrain[data-int=intense] .fdWaves .pips i.now{animation:fdTambour 1.6s ease-in-out infinite}
.fdTerrainNote{margin-top:4px;font:italic 500 12px/1.2 "Cormorant Garamond",serif;color:#e8d6b0;opacity:.92}
@keyframes fdTambour{0%,100%{opacity:.55}8%{opacity:1}}
/* ── S07 Iriana : encre et runes, l’emprise retourne l’interface ── */
.fdHud[data-duel=s07] .combatBox{border-radius:0;border:0;border-bottom:1px solid rgba(127,184,255,.45);background:linear-gradient(180deg,transparent,rgba(10,6,26,.45))}
.fdHud[data-duel=s07] .combatTop{font-family:"Cormorant Garamond",serif;font-style:italic;text-transform:none;letter-spacing:.04em;font-size:13px}
.fdHud[data-duel=s07] .combatTrack{height:3px;border-radius:0}
.fdHud[data-emprise]{direction:rtl;filter:hue-rotate(150deg) saturate(1.3)}
.fdHud[data-emprise]>*{direction:ltr}
.fdHud[data-emprise] .combatBox{border-bottom-color:rgba(255,60,100,.7);background:linear-gradient(0deg,rgba(60,0,20,.5),transparent)}
.fdHud[data-emprise] .combatBox::before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(115deg,transparent 0 14px,rgba(255,40,90,.13) 14px 15px)}
.fdHud[data-emprise][data-int=intense] .combatTop{animation:fdGlitch 2.3s steps(2) infinite}
.fdSceau{display:flex;align-items:center;gap:10px;margin-top:6px;min-width:0}
.fdSceau .titre{font:italic 600 13px/1 "Cormorant Garamond",serif;color:#cfe2ff;white-space:nowrap}
.fdSceau .runes{display:flex;gap:6px;flex:none}
.fdSceau .rune{display:flex;align-items:center;gap:4px;padding:2px 7px 2px 3px;border-radius:999px;border:1px solid rgba(255,255,255,.15);background:rgba(8,6,20,.55);opacity:.45}
.fdSceau .rune b{display:grid;place-items:center;width:18px;height:18px;border-radius:50%;font:13px/1 serif;color:#ddd;border:1px solid rgba(255,255,255,.25)}
.fdSceau .rune em{font:500 11px/1 "Cormorant Garamond",serif;font-style:normal;color:#ddd}
.fdSceau .rune.al{opacity:1;border-color:rgba(255,70,110,.7)}.fdSceau .rune.al b{color:#ff8fa6;border-color:#ff5d84;box-shadow:0 0 8px rgba(255,60,100,.55)}
.fdSceau .rune.ir{opacity:1;border-color:rgba(127,184,255,.8)}.fdSceau .rune.ir b{color:#e6f0ff;border-color:#7fb8ff;box-shadow:0 0 9px rgba(127,184,255,.7)}
.fdSceau .rune.mix{opacity:1;border-color:#b58cff}.fdSceau .rune.mix b{color:#e3d5ff;border-color:#b58cff}
.fdSceau .rune.vi{opacity:1;border-color:rgba(192,32,122,.75)}.fdSceau .rune.vi b{color:#ffd0f0;border-color:#c0207a;box-shadow:0 0 9px rgba(192,32,122,.7)}
.fdSceau .rune.lock b{background:repeating-linear-gradient(45deg,rgba(255,60,100,.3) 0 2px,transparent 2px 4px)}
.fdSceau .rune.fil{opacity:.8}.fdSceau .rune.fil b{transform:scale(.7)}
.fdSceau .rune.nul{opacity:.25;text-decoration:line-through}
.fdSceau .rune.use{background:rgba(80,20,90,.7);box-shadow:0 0 12px rgba(200,120,255,.45)}
.fdSceau[data-int=intense] .rune.in b{animation:fdRune 1.8s ease-in-out infinite}
.fdSceau .recettes{display:flex;gap:6px;flex-wrap:wrap;min-width:0}
.fdSceau .recettes i{font:italic 500 11.5px/1.2 "Cormorant Garamond",serif;color:#ffd0f0;padding:1px 7px;border:1px dashed rgba(192,32,122,.6)}
.fdSceau .recettes i b{font-style:normal;color:#fff;margin-right:2px}
.fdSceau .recettes i.cher{opacity:.4;text-decoration:line-through}
.fdSceau.pris .titre{color:#ff8fa6}
.fdSceauNote{margin-top:4px;font:italic 500 12.5px/1.2 "Cormorant Garamond",serif;color:#d9d0ff;opacity:.92}
@keyframes fdRune{50%{box-shadow:0 0 16px rgba(255,80,200,.95);transform:rotate(30deg)}}
/* ── S08 Remerii et Hylee : verre de givre, deux colonnes, un lien ── */
.fdHud[data-duel=s08] .combatBox{border-radius:16px;border-color:rgba(168,228,255,.4);background:linear-gradient(180deg,rgba(220,240,255,.12),rgba(6,16,32,.5));backdrop-filter:blur(3px)}
.fdHud[data-duel=s08] .combatTrack{border-radius:999px;height:7px}
.fdHud[data-duel=s08] .combatFill{border-radius:999px}
.fdTandem{display:flex;align-items:center;gap:10px;margin-top:6px;min-width:0}
.fdTandem .duo{flex:1;display:flex;align-items:center;gap:6px;min-width:0}
.fdTandem .pj{display:flex;flex-direction:column;gap:1px;padding:3px 10px;border-radius:12px;border:1px solid rgba(168,228,255,.25);background:rgba(6,16,32,.45);opacity:.55;min-width:0;transition:opacity .6s,box-shadow .6s}
.fdTandem .pj b{font:600 11px/1 "Cinzel",serif;letter-spacing:.12em;text-transform:uppercase;color:#eaf8ff}
.fdTandem .pj em{font:italic 500 12px/1.1 "Cormorant Garamond",serif;color:#bfe6ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fdTandem .pj.on{opacity:1;box-shadow:0 0 12px rgba(127,211,255,.45)}
.fdTandem .pj.rem.on{border-color:#a8e4ff}.fdTandem .pj.hyl.on{border-color:#9fb8ff}
.fdTandem .pj.loin{filter:blur(.4px)}
.fdTandem .lien{flex:1;min-width:24px;max-width:120px;height:2px;background:rgba(168,228,255,.15);position:relative}
.fdTandem .lien i{position:absolute;inset:0;background:linear-gradient(90deg,#a8e4ff,#ffffff,#9fb8ff);transform-origin:left;transform:scaleX(0);transition:transform 1s ease}
.fdTandem .lien.l1 i{transform:scaleX(.4)}.fdTandem .lien.l2 i{transform:scaleX(.72)}.fdTandem .lien.l3 i{transform:scaleX(1);box-shadow:0 0 8px #bfe9ff}
.fdTandem[data-int=intense] .lien.l3 i{animation:fdLien 2.4s ease-in-out infinite}
.fdTandem .terrain{display:flex;flex-direction:column;align-items:flex-end;gap:1px;flex:none;font:italic 600 12px/1 "Cormorant Garamond",serif;color:#eaf8ff}
.fdTandem .terrain em{font:600 8.5px/1 "Cinzel",serif;letter-spacing:.16em;text-transform:uppercase;font-style:normal;color:#8fc8e8}
.fdTandem .terrain.t1{color:#ff9e9e}.fdTandem .terrain.t2{color:#cfe3ff}.fdTandem .terrain.t4{color:#ffffff;text-shadow:0 0 8px #a8e4ff}
.fdTandemCombo{margin-top:4px;font:500 12px/1.25 "Cormorant Garamond",serif;color:#dff4ff}
.fdTandemCombo b{font:600 10.5px/1 "Cinzel",serif;letter-spacing:.1em;color:#ffffff;margin-right:6px}
.fdTandemCombo i{font-style:normal;padding:0 6px;margin-left:4px;border-radius:8px;border:1px solid rgba(168,228,255,.35)}
.fdTandemCombo i.bon{color:#c9f2ff}.fdTandemCombo i.mal{color:#ffb3b3;border-color:rgba(255,120,120,.45)}
@keyframes fdLien{50%{opacity:.6}}
@media (max-height:600px){.fdTerrain,.fdSceau,.fdTandem{margin-top:3px;gap:6px}.fdTerrainGrid .cell{padding:2px 5px}.fdTerrainGrid .cell em{font-size:8.5px}.fdTerrainNote,.fdSceauNote,.fdTandemCombo{margin-top:2px;font-size:11px}.fdSceau .rune{padding:1px 5px 1px 2px}.fdSceau .rune b{width:15px;height:15px;font-size:10px}.fdSceau .rune em{font-size:10px}.fdTandem .pj{padding:2px 8px}.fdTandem .pj em{font-size:11px}.fdTandem .pj b{font-size:10px}}
@media (max-width:860px){.fdSceau .rune em{display:none}.fdSceau .titre{font-size:12px}}
@media (max-width:560px){.fdWaves b{display:none}.fdTandem .terrain em{display:none}}
@media (prefers-reduced-motion:reduce){.fdHud,.fdHud *,.fdQte{animation:none!important}}
@media (max-height:600px){.fdTac{margin-top:3px;font-size:10px;gap:6px}.fdPhase{font-size:8.5px;padding:2px 5px;letter-spacing:.06em}.fdOrder span{width:14px;height:14px;font-size:8px}}
@media (max-width:560px){.fdOrder{display:none}}
@media (max-width:900px) and (max-height:600px){.fdFxBtn{font-size:9.5px;padding:0 6px}.fdHud .combatTop{font-size:9.5px;letter-spacing:.04em}.fdHud .fdWho{display:none}.fdHud .combatBox{padding:4px 7px 5px}.fdMeta{font-size:10.5px!important;margin-top:3px!important}.fdQte{margin-top:4px;padding:3px 8px}}`;
  const SHADOW_CSS = `.jeu.fd-shake .jeu-bg{animation:fdShake .45s cubic-bezier(.36,.07,.19,.97)}
.jeu.fd-flash .jeu-voile{animation:fdFlash .5s ease}
.jeu.fd-qte .choix .ch{animation:fdPulse 1s ease-in-out infinite;box-shadow:0 0 0 2px rgba(255,190,120,.8),0 0 22px rgba(255,120,40,.55)}
@keyframes fdShake{10%,90%{transform:translate3d(-2px,0,0)}20%,80%{transform:translate3d(4px,1px,0)}30%,50%,70%{transform:translate3d(-7px,-1px,0)}40%,60%{transform:translate3d(7px,1px,0)}}
@keyframes fdFlash{0%{background:rgba(255,80,40,.35)}100%{}}
@keyframes fdPulse{50%{transform:scale(1.03)}}
/* ── Bhaal : brisage du 4e mur (transform/opacity en CSS, pour Chrome Android) ── */
.jeu.fdb{position:relative}
.jeu.fdb-breaking{overflow:visible!important}
.jeu.fdb.fdb-broken:not(.peek) .jeu-hud,.jeu.fdb.fdb-broken:not(.peek) .jeu-lieu,.jeu.fdb-breaking:not(.peek) .jeu-hud,.jeu.fdb-breaking:not(.peek) .jeu-lieu{opacity:0!important;visibility:hidden!important;pointer-events:none!important;transition:none!important}
.jeu.fdb.fdb-broken:not(.peek) .dlg-outils,.jeu.fdb.fdb-broken:not(.peek) .dlg .orn,.jeu.fdb.fdb-broken:not(.peek) .dlg .prog{opacity:0;pointer-events:none;transition:opacity .4s ease}
.jeu.fdb-rebuild .jeu-hud,.jeu.fdb-rebuild .jeu-lieu{opacity:0!important;visibility:hidden!important;transition:none!important}
.fdbShards{position:absolute;inset:0;z-index:80;pointer-events:none;overflow:visible}
.fdbShard{position:absolute;pointer-events:none;will-change:transform,opacity;contain:layout;transform-origin:var(--ox,50%) var(--oy,50%)}
.fdbShard.fdb-fly{animation-name:fdbFly;animation-duration:var(--dur,900ms);animation-timing-function:cubic-bezier(.45,0,.9,.55);animation-delay:var(--del,0ms);animation-fill-mode:both}
.fdbShard.fdb-back{animation-name:fdbBack;animation-duration:var(--dur,640ms);animation-timing-function:cubic-bezier(.2,.8,.25,1);animation-delay:var(--del,0ms);animation-fill-mode:both}
@keyframes fdbFly{from{transform:translate(0,0) rotate(0deg);opacity:1}to{transform:translate(var(--dx,0px),var(--dy,400px)) rotate(var(--rot,0deg));opacity:0}}
@keyframes fdbBack{from{transform:translate(var(--dx,0px),var(--dy,200px)) rotate(var(--rot,0deg));opacity:0}to{transform:translate(0,0) rotate(0deg);opacity:1}}
.jeu .fdbShard .jeu-hud,.jeu .fdbShard .jeu-lieu,.jeu.fdb .fdbShard .jeu-hud,.jeu.fdb .fdbShard .jeu-lieu,.jeu.fdb.fdb-broken .fdbShard .jeu-hud,.jeu.fdb.fdb-broken .fdbShard .jeu-lieu,.jeu.fdb-breaking .fdbShard .jeu-hud,.jeu.fdb-breaking .fdbShard .jeu-lieu{opacity:1!important;visibility:visible!important;pointer-events:none!important;transition:none!important;animation:none!important}
.fdbCrack{position:absolute;height:2px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent);box-shadow:0 0 8px rgba(255,190,160,.85);opacity:0;transform-origin:0 50%;pointer-events:none}
.fdbCrack.on{animation:fdbCrack .48s ease-out both}
@keyframes fdbCrack{0%{opacity:0;transform:scaleX(0)}35%{opacity:1;transform:scaleX(1)}80%{opacity:1;transform:scaleX(1)}100%{opacity:0;transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.fdbShard.fdb-fly,.fdbShard.fdb-back,.fdbCrack.on{animation-duration:.01s!important;animation-delay:0s!important}}
.jeu.fdb .combat-hud{animation:fdbT1 .67s linear infinite}
.jeu.fdb .dlg-zone{animation:fdbT2 .91s linear infinite}
.jeu.fdb .sprites{animation:fdbT3 1.3s linear infinite}
.jeu.fdb[data-fdb-int=reduit] .combat-hud,.jeu.fdb[data-fdb-int=reduit] .dlg-zone,.jeu.fdb[data-fdb-int=reduit] .sprites,.jeu.fdb-paused .combat-hud,.jeu.fdb-paused .dlg-zone,.jeu.fdb-paused .sprites{animation:none}
.jeu.fdb[data-fdb-int=doux] .combat-hud{animation-duration:1.1s}
.jeu.fdb .combat-hud .combatBox:nth-child(1){translate:calc(var(--fdb-push,0) * -5px) calc(var(--fdb-push,0) * 2px);rotate:calc(var(--fdb-push,0) * -.9deg)}
.jeu.fdb .combat-hud .combatBox:nth-child(2){translate:calc(var(--fdb-push,0) * 4px) calc(var(--fdb-push,0) * -4px);rotate:calc(var(--fdb-push,0) * .7deg)}
.jeu.fdb .combat-hud .combatBox:nth-child(3){translate:calc(var(--fdb-push,0) * -2px) calc(var(--fdb-push,0) * 5px);rotate:calc(var(--fdb-push,0) * -.5deg)}
.jeu.fdb .dlg-zone .plaque-nom{translate:calc(var(--fdb-push,0) * 6px) calc(var(--fdb-push,0) * -3px);rotate:calc(var(--fdb-push,0) * .8deg)}
.jeu.fdb[data-fdb="2"]::after,.jeu.fdb[data-fdb="3"]::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:5;opacity:.6;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450' preserveAspectRatio='none'%3E%3Cpath d='M520 0 L492 90 L534 150 L470 230 L512 310 L452 450' fill='none' stroke='%23e8dcc8' stroke-width='1.4' stroke-opacity='.65'/%3E%3C/svg%3E") center/100% 100% no-repeat}
.jeu .fdbCorner{position:absolute;top:0;right:0;width:104px;height:84px;z-index:60;pointer-events:auto}
.jeu .fdbFlash{position:absolute;inset:0;z-index:9;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 45%,rgba(255,70,40,.0),rgba(150,10,10,.55) 100%)}
.fdBhaalLine{position:absolute;left:50%;top:22%;transform:translate(-50%,-8px);opacity:0;z-index:14;pointer-events:none;max-width:70%;padding:10px 18px;border:1px solid rgba(232,220,200,.55);border-radius:6px;background:rgba(10,4,6,.7);color:#f1e6d4;font-style:italic;letter-spacing:.04em;text-align:center}
.fdBhaalLine.on{opacity:1;transform:translate(-50%,0);transition:opacity .35s ease,transform .35s ease}
@keyframes fdbT1{0%{translate:0 0}14%{translate:calc(var(--fdb-a,1px) * -1) calc(var(--fdb-a,1px) * .6)}29%{translate:calc(var(--fdb-a,1px) * .8) calc(var(--fdb-a,1px) * -.8)}43%{translate:calc(var(--fdb-a,1px) * -.5) calc(var(--fdb-a,1px) * -.4)}57%{translate:calc(var(--fdb-a,1px) * 1) calc(var(--fdb-a,1px) * .5)}71%{translate:calc(var(--fdb-a,1px) * -.7) calc(var(--fdb-a,1px) * .9)}86%{translate:calc(var(--fdb-a,1px) * .4) calc(var(--fdb-a,1px) * -.6)}100%{translate:0 0}}
@keyframes fdbT2{0%{translate:0 0;rotate:0deg}20%{translate:calc(var(--fdb-a,1px) * .7) calc(var(--fdb-a,1px) * -.5);rotate:.12deg}40%{translate:calc(var(--fdb-a,1px) * -.9) calc(var(--fdb-a,1px) * .4);rotate:-.14deg}60%{translate:calc(var(--fdb-a,1px) * .5) calc(var(--fdb-a,1px) * .8);rotate:.1deg}80%{translate:calc(var(--fdb-a,1px) * -.4) calc(var(--fdb-a,1px) * -.7);rotate:-.08deg}100%{translate:0 0;rotate:0deg}}
@keyframes fdbT3{0%{translate:0 0}25%{translate:calc(var(--fdb-a,1px) * .5) calc(var(--fdb-a,1px) * .3)}50%{translate:calc(var(--fdb-a,1px) * -.5) calc(var(--fdb-a,1px) * -.2)}75%{translate:calc(var(--fdb-a,1px) * .3) calc(var(--fdb-a,1px) * -.4)}100%{translate:0 0}}`;
  const LIGHT_CSS = `#stage.fdShake .bg{animation:fdShakeL .45s}@keyframes fdShakeL{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}`;

  const injectShadow = () => {
    const R = window.BibliothequeAstrale && BibliothequeAstrale.racine;
    if (R && !R.getElementById?.('fdShadowCss') && !R.querySelector('#fdShadowCss')) {
      const st = document.createElement('style'); st.id = 'fdShadowCss'; st.textContent = SHADOW_CSS; R.appendChild(st);
    }
    if (!document.getElementById('fdLightCss')) { const st = document.createElement('style'); st.id = 'fdLightCss'; st.textContent = LIGHT_CSS; document.head.appendChild(st); }
  };
  const jeu = () => window.BibliothequeAstrale && BibliothequeAstrale.racine && BibliothequeAstrale.racine.querySelector('.jeu');

  let audio;
  const sfx = (type) => {
    try {
      if (window.BibliothequeAstrale && BibliothequeAstrale.reg && BibliothequeAstrale.reg.sons === false) return;
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const now = audio.currentTime;
      const tone = (f, t0, dur, typ, vol, f2) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = typ; o.frequency.setValueAtTime(f, now + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + t0 + dur); g.gain.setValueAtTime(.0001, now + t0); g.gain.exponentialRampToValueAtTime(vol, now + t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, now + t0 + dur); o.connect(g).connect(audio.destination); o.start(now + t0); o.stop(now + t0 + dur + .05); };
      const noise = (t0, dur, freq, vol) => { const b = audio.createBuffer(1, Math.floor(audio.sampleRate * dur), audio.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / dd.length); const s = audio.createBufferSource(); s.buffer = b; const f = audio.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; const g = audio.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(audio.destination); s.start(now + t0); };
      if (type === 'hit') { tone(90, 0, .25, 'sawtooth', .09, 45); tone(220, .02, .08, 'square', .04); }
      else if (type === 'ok') { tone(520, 0, .12, 'triangle', .06, 780); tone(780, .1, .2, 'sine', .05, 1040); }
      else if (type === 'tick') tone(880, 0, .04, 'square', .025);
      else if (type === 'start') { tone(110, 0, .6, 'sawtooth', .06, 220); tone(330, .2, .5, 'triangle', .05, 660); }
      else if (type === 'coeur') { tone(62, 0, .16, 'sine', .16, 44); tone(58, .24, .2, 'sine', .11, 40); }
      else if (type === 'impact') { noise(0, .22, 900, .08); tone(70, 0, .3, 'sine', .14, 38); }
      else if (type === 'tambour') { noise(0, .3, 160, .12); tone(55, 0, .45, 'sine', .2, 34); tone(52, .5, .4, 'sine', .12, 34); }
      else if (type === 'eboulement') { noise(0, 1.6, 220, .16); tone(40, 0, 1.4, 'sawtooth', .08, 24); noise(.5, 1.1, 900, .05); tone(46, .9, .8, 'sine', .14, 28); }
      else if (type === 'glyphe') { [659, 784, 988].forEach((f, i) => tone(f, i * .09, .7, 'sine', .03)); tone(1318, .3, .9, 'triangle', .018); }
      else if (type === 'fele') { tone(622, 0, .5, 'sine', .035); tone(659, 0, .5, 'sine', .035); tone(185, .05, .35, 'square', .02, 120); }
      else if (type === 'sceau') { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * .07, 1.1, 'sine', .028)); tone(98, 0, 1.2, 'triangle', .05, 65); }
      else if (type === 'souffle') { noise(0, 1.4, 1400, .05); tone(392, .2, 1.1, 'sine', .022); }
      else if (type === 'givre') { noise(0, .35, 2600, .06); tone(1760, 0, .25, 'triangle', .02, 2400); }
      else if (type === 'tandem') { noise(0, 1.2, 1800, .05); tone(440, .15, 1.3, 'sine', .035); tone(659, .35, 1.2, 'sine', .03); tone(880, .6, 1.1, 'triangle', .02); }
      else if (type === 'eclat') { noise(0, .18, 3200, .09); noise(.05, .5, 5200, .05); tone(1480, .02, .28, 'triangle', .03, 380); tone(2100, .1, .22, 'triangle', .02, 520); tone(60, 0, .4, 'sine', .15, 34); }
      else if (type === 'bascule') { tone(48, 0, 1.1, 'sawtooth', .07, 30); noise(.05, .7, 300, .06); tone(330, .42, .9, 'triangle', .045, 990); tone(495, .55, .8, 'sine', .035, 1320); }
    } catch {}
  };
  const pulse = (cls) => {
    if (cls === 'fd-shake') hitFx();
    if (intensity() !== 'intense') return;
    const j = jeu(); const st = document.getElementById('stage');
    if (j) { j.classList.remove(cls); void j.offsetWidth; j.classList.add(cls); setTimeout(() => j.classList.remove(cls), 600); }
    if (st && cls === 'fd-shake') { st.classList.remove('fdShake'); void st.offsetWidth; st.classList.add('fdShake'); setTimeout(() => st.classList.remove('fdShake'), 500); }
  };

  // ───── HUD ─────
  const TOK = { v: ['V', 'Valurn'], a: ['A', 'Amanea'], r: ['R', 'La Reine Noire'], t: ['⌛', 'Le temps volé'] };
  const tacHtml = (t, it) => {
    const order = t.order.map((o) => { const k = o[0]; const now = o.endsWith('*'); return `<span class="${k}${now ? ' now' : ''}" title="${TOK[k][1]}">${TOK[k][0]}</span>`; }).join('');
    const intent = t.intent ? `<span class="fdIntent${t.intent[2] ? ' fdIllisible' : ''}"><i>${t.intent[0]}</i>Intention : <b>${t.intent[1]}</b></span>` : '<span class="fdIntent"></span>';
    return `<div class="fdTac" data-phase="${t.phase}" data-int="${it}"><span class="fdPhase">${t.name}</span>${intent}<span class="fdOrder" aria-label="Ordre des tours">${order}</span></div>`;
  };
  let last = { key: '', vals: null };
  // Les scènes narratives et QTE intercalaires peuvent ne pas déclarer fstep.
  // Restituer uniquement la manche affichée, sans modifier la scène ni ses QTE.
  const s08HudStep = (sc, id) => {
    const base = sc.fstep || 0;
    if (sc.fduel !== 's08' || sc.fgameover) return base;
    if (/^c18_(?:valurn_renvoi|bh_portail_qte)/.test(id)) return Math.max(base, 4);
    if (/^c18_(?:conduit|dragon(?:_|$)|bh_conduit_qte|bh_charge_qte|bh_dragon(?:_|$))/.test(id)) return Math.max(base, 3);
    if (/^c18_(?:sceau|medig|choix_hylee|reponse_hylee|souvenir_lien|choix_arcane|arcane_)/.test(id)) return Math.max(base, 2);
    if (id === 'c18_bh_avant_tour_qte') return Math.max(base, 1);
    return base;
  };
  const hudHtml = (sc, id, opts = {}) => {
    const step = s08HudStep(sc, id);
    if (step !== (sc.fstep || 0)) sc = { ...sc, fstep: step };
    const d = DUELS[sc.fduel]; const v = calc(sc.fduel, step);
    const prevStep = sc.fprev != null ? sc.fprev : Math.max(0, step - 1);
    const prev = opts.static ? v : (last.key === id && last.vals ? last.vals : calc(sc.fduel, prevStep));
    const shown = d.gauges.filter((g) => g.from == null || step >= g.from || sc.freveal === g.k);
    const tac = d.tactics && !sc.fgameover ? d.tactics(id, v, step) : null;
    const phase = tac ? tac.phase : 0;
    const corrupt = !sc.fgameover && d.corrupt && d.corrupt(id, flags());
    const panel = d.panel && !sc.fgameover ? d.panel(id, v, step, flags()).split("{IT}").join(intensity()) : '';
    const boxes = shown.map((g) => {
      const reveal = sc.freveal === g.k && !opts.static;
      const from = reveal ? 0 : (prev[g.k] != null ? prev[g.k] : v[g.k]);
      const delta = v[g.k] - (opts.static ? v[g.k] : from);
      const low = g.bad === 'up' ? (g.k !== 'amanea' && v[g.k] >= 8) : g.bad === 'down' && v[g.k] <= 2;
      const flip = !opts.static && id === 'c17_revelation' && (g.k === 'amanea' || g.k === 'power');
      return `<div class="combatBox fd-${g.k}${reveal ? ' fdReveal' : ''}${low ? ' fdLow' : ''}${flip ? ' fdFlip' : ''}" title="${g.who} · ${g.name}"><div class="combatTop"><span><i class="fdWho">${d.whoOf ? d.whoOf(g, phase) : g.who}</i><span class="fdNom">${compactName(g)}</span></span><b>${v[g.k]}<small>/10</small>${delta && !reveal ? `<span class="fdDelta${delta < 0 ? ' neg' : ''}">${delta > 0 ? '+' : ''}${delta}</span>` : ''}</b></div><div class="combatTrack"><div class="combatFill" style="width:${v[g.k] * 10}%;--from:${from * 10}%;background:${g.fill};${g.glow ? `box-shadow:0 0 12px ${g.glow};` : ''}${opts.static ? 'animation:none;' : ''}"></div></div></div>`;
    }).join('');
    const meta = d.meta(v, step);
    const mood = moodOf(sc, id); const it = intensity();
    const qte = opts.qte ? `<div class="fdQte${opts.qte.left < 1.0 ? ' fdQteLast' : ''}" data-duel="${sc.fduel}"><span class="fdQteLab">⚡ ${opts.qte.label}</span><span class="fdQteTrack"><i style="width:${opts.qte.pct}%"></i></span><b id="fdQteTimer">${opts.qte.left.toFixed(1)} s</b></div>` : '';
    const hudBar = `<div class="combatHud fdHud" data-duel="${sc.fduel}" data-mood="${mood}" data-int="${it}"${corrupt ? ' data-emprise="1"' : ''}${phase ? ` data-phase="${phase}"` : ''}${opts.qte ? ' data-qte="1"' : ''} style="--fd-n:${shown.length}">${boxes}</div>`;
    const plus = `${panel}<div class="combatMeta fdMeta${opts.qte ? ' fdQteOn' : ''}" data-int="${it}"><span>${d.mini} · ${meta[0]}</span><span>${meta[1]} <button type="button" class="fdFxBtn" data-fdfx="1"${it === 'reduit' ? ' disabled title="Animations réduites (réglage du système ou de la Bibliothèque)"' : ' title="Flashs, secousses et tremblements : intenses ou doux"'}>✦ ${fxLabel()}</button></span></div>`;
    return { html: wrapHud(sc.fduel, hudBar, `${tac ? tacHtml(tac, it) : ''}${guideHtml(sc, id)}`, plus, qte, !!panel), v, prev };
  };

  // ───── QTE ─────
  let qte = null;
  // v0.453 : annonces sur le bus interne (aucun effet si personne n'écoute)
  const BUS = (n, d) => { const B = window.SylviniaBus; if (B) B.emit(n, d); };
  const stopQte = () => { if (qte) { const fin = { id: qte.id, left: Math.max(0, qte.left) }; clearInterval(qte.t); qte = null; BUS('qte:end', fin); try { const hh = fxHost(); if (hh) delete hh.dataset.fdQte; } catch (_e) { /* ignore */ } } const j = jeu(); if (j) j.classList.remove('fd-qte', 'fd-qte-wait'); clearQteLayer(); };
  const paused = () => {
    if (document.hidden) return true;
    const g = document.getElementById('game'); if (g && g.classList.contains('hidden')) return true;
    const BA = window.BibliothequeAstrale;
    if (BA && document.body.classList.contains('ui-biblio')) {
      try { const e = BA.etat(); if (e && !e.passe && e.ecran !== 'jeu') return true; } catch {}
      try { if (BA.racine.querySelector('#couche.ouverte')) return true; } catch {}
    }
    if (document.querySelector('#combatTransition.active')) return true;
    if (reglesOuvertes()) return true; // panneau de règles ouvert : le chrono attend
    return false;
  };
  const expire = () => {
    if (!qte) return false;
    const { id, sc } = qte; stopQte();
    if (state.scene !== id) return false;
    sfx('hit'); pulse('fd-shake');
    if (sc.fqte.failFlags) state.flags = { ...(state.flags || {}), ...sc.fqte.failFlags };
    go(sc.fqte.fail);
    return true;
  };
  /* v0.448 : fenêtres de réflexe nettement plus courtes (retour Fold : « trop long, pas assez de pression »).
     Les durées d’origine (3,4 à 6 s, modulées par les caractéristiques) sont ramenées à ~1,7-2,4 s : le plus bas reste confortable au pouce. */
  /* v0.448 : pendant un réflexe, seul le chrono du HUD change : on le met à jour sur place au lieu de réécrire tout le HUD
     toutes les 80 ms (les animations du HUD repartaient de zéro à chaque réécriture : clignotements). */
  const QTE_RE = /<div class="fdQte[^"]*"[\s\S]*?<\/b><\/div>/;
  const writeHud = (st, html) => {
    if (!st) return;
    const key = String(html).replace(QTE_RE, '§');
    const cur = st.querySelector('.fdQte');
    if (cur && st.dataset.fdHudKey === key) {
      const m = String(html).match(QTE_RE);
      if (m) {
        const t = document.createElement('template'); t.innerHTML = m[0]; const n = t.content.firstElementChild;
        if (n) {
          if (cur.className !== n.className) cur.className = n.className;
          const a = cur.querySelector('.fdQteTrack i'), b2 = n.querySelector('.fdQteTrack i');
          if (a && b2 && a.style.width !== b2.style.width) a.style.width = b2.style.width;
          const tb = cur.querySelector('b'), nb = n.querySelector('b');
          if (tb && nb && tb.textContent !== nb.textContent) tb.textContent = nb.textContent;
          const tl = cur.querySelector('.fdQteLab'), nl = n.querySelector('.fdQteLab');
          if (tl && nl && tl.textContent !== nl.textContent) tl.textContent = nl.textContent;
          return;
        }
      }
    }
    st.innerHTML = html; st.dataset.fdHudKey = key;
  };
  const QTE_SCALE = 0.5, QTE_MIN = 1700, QTE_MAX = 2400;
  const durationOf = (sc) => { const q = sc.fqte; const ms = typeof q.ms === 'function' ? q.ms() : q.ms; return Math.round(Math.max(QTE_MIN, Math.min(QTE_MAX, (ms || 4200) * QTE_SCALE))); };
  const waitPhase = (left) => {
    if (!qte || !qte.wait) return 'arm';
    const elapsed = qte.total - (left == null ? qte.left : left);
    if (elapsed < qte.arm) return 'arm';
    if (elapsed < qte.arm + qte.window) return 'open';
    return 'late';
  };
  const resolveWait = (how, ph0) => {
    if (!qte || !qte.wait) return false;
    const { id, sc } = qte; const phase = ph0 || waitPhase(); stopQte();
    if (state.scene !== id) return false;
    if (how === 'click' && phase === 'open') {
      if (sc.fqte.okFlags) state.flags = { ...(state.flags || {}), ...sc.fqte.okFlags };
      sfx('ok'); go(sc.fqte.ok || (sc.choices && sc.choices[0] && sc.choices[0].next) || sc.next);
      return true;
    }
    sfx('hit'); pulse('fd-shake');
    const flagsMap = (how === 'click' && phase === 'arm') ? (sc.fqte.earlyFlags || sc.fqte.failFlags) : sc.fqte.failFlags;
    if (flagsMap) state.flags = { ...(state.flags || {}), ...flagsMap };
    const dest = (how === 'click' && phase === 'arm') ? (sc.fqte.early || sc.fqte.fail) : sc.fqte.fail;
    go(dest);
    return true;
  };

  const QTE_LAYER_ID = 'fdStageQteLayer';
  const clearQteLayer = () => {
    const el = document.getElementById(QTE_LAYER_ID);
    if (el) el.remove();
    const st = document.getElementById('stage'); if (st) st.classList.remove('fdQteOnStage');
  };
  const qtePos = (id, wait) => {
    if (wait) return { x: 50, y: 44 };
    let h = 0; for (let i = 0; i < String(id || '').length; i++) h = (h * 33 + id.charCodeAt(i)) >>> 0;
    return { x: 44 + (h % 15), y: 32 + ((h >> 5) % 14) };
  };
  /* v0.451 : l'action est jugée à son horodatage réel (ev.timeStamp, même horloge que performance.now()), et non au dernier
     tick de 80 ms : temps restant = dernier relevé − temps écoulé depuis, si le chrono tournait. Durées, fenêtres et règles inchangées. */
  const qteNow = (ev) => { const t = ev && typeof ev.timeStamp === 'number' && ev.timeStamp > 0 ? ev.timeStamp : 0; const n = performance.now(); return t && t <= n + 5 ? t : n; };
  const leftAt = (t) => (qte.counting ? qte.left - Math.max(0, t - qte.last) : qte.left);
  const setHtml = (el, h) => { if (el && el.__fdH !== h) { el.__fdH = h; el.innerHTML = h; } };
  const onQtePress = (ev) => {
    if (!qte) return;
    const t = qteNow(ev);
    if (t < (qte.inputAt || 0)) return;
    const { id, sc } = qte;
    const L = leftAt(t);
    if (qte.wait) {
      const ph = waitPhase(L);
      if (ph !== 'open') {
        if (ph === 'late') { expire(); return; }
        const hint = document.getElementById('fdStageQteHint');
        if (hint) { hint.classList.add('early'); setHtml(hint, '<b>Pas encore.</b> Laisse-la venir à toi.'); }
        sfx('tick');
        return;
      }
      resolveWait('click', ph);
      return;
    }
    if (L <= 0) { expire(); return; }   // le temps était écoulé au moment réel de l'appui
    stopQte();
    if (state.scene !== id) return;
    if (sc.fqte && sc.fqte.okFlags) state.flags = { ...(state.flags || {}), ...sc.fqte.okFlags };
    sfx('ok');
    go((sc.fqte && sc.fqte.ok) || (sc.choices && sc.choices[0] && sc.choices[0].next) || sc.next);
  };
  const mountQteLayer = (sc, id) => {
    const stage = document.getElementById('stage'); if (!stage) return;
    let layer = document.getElementById(QTE_LAYER_ID);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = QTE_LAYER_ID;
      layer.className = 'fdStageQteLayer';
      stage.appendChild(layer);
      stage.classList.add('fdQteOnStage');
    }
    const wait = !!(sc.fqte && sc.fqte.mode === 'wait');
    const pos = qtePos(id, wait);
    const word = String((sc.fqte && (sc.fqte.btn || sc.fqte.label)) || 'Agir').replace(/^⚡\s*/, '');
    layer.dataset.wait = wait ? '1' : '0';
    layer.innerHTML = `<div class="fdStageQteHint" id="fdStageQteHint"></div>
      <button type="button" class="fdStageQteBtn" id="fdStageQteBtn" style="left:${pos.x}%;top:${pos.y}%"></button>
      <div class="fdStageQteBar"><i id="fdStageQteFill"></i><b id="fdStageQteTime"></b></div>`;
    const btn = layer.querySelector('#fdStageQteBtn');
    if (btn) btn.addEventListener('pointerup', (ev) => { ev.preventDefault(); ev.stopPropagation(); onQtePress(ev); });
    updateQteLayer();
  };
  /* v0.451 : références du calque gardées en cache ; on n'écrit dans le DOM que ce qui change. La barre se vide par
     transform (scaleX, origine à gauche, déjà prévue par la feuille) au lieu de width : même rendu, sans recalcul de mise en page. */
  const tog = (el, c, on) => { if (el && el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); };
  const txt = (el, v) => { if (el && el.__fdT !== v) { el.__fdT = v; el.textContent = v; } };
  const bar = (el, pct) => { if (!el) return; const v = 'scaleX(' + (Math.max(0, Math.min(100, pct)) / 100).toFixed(4) + ')'; if (el.__fdS !== v) { el.__fdS = v; el.style.transform = v; } };
  const layerRefs = () => {
    let r = qte.lay;
    if (!r || !r.layer.isConnected) {
      const layer = document.getElementById(QTE_LAYER_ID); if (!layer) return null;
      r = qte.lay = { layer, hint: document.getElementById('fdStageQteHint'), btn: document.getElementById('fdStageQteBtn'), fill: document.getElementById('fdStageQteFill'), time: document.getElementById('fdStageQteTime') };
    }
    return r;
  };
  const updateQteLayer = () => {
    if (!qte) return;
    const R = layerRefs(); if (!R) return;
    const { hint, btn, fill, time, layer } = R;
    const sc = qte.sc;
    if (qte.wait) {
      const ph = waitPhase();
      const elapsed = qte.total - qte.left;
      const inWin = ph === 'open';
      const left = inWin ? Math.max(0, (qte.arm + qte.window - elapsed) / 1000) : Math.max(0, (qte.arm - elapsed) / 1000);
      const pct = inWin ? Math.max(0, 100 - ((elapsed - qte.arm) / qte.window) * 100) : Math.min(100, (elapsed / qte.arm) * 100);
      if (hint) {
        if (inWin) {
          tog(hint, 'early', false);
          setHtml(hint, '<b>Maintenant.</b> Appuie sur le sceau au centre de l’image.');
        } else if (!hint.classList.contains('early')) {
          setHtml(hint, '<b>Attends la fenêtre.</b> Laisse l’Arcane venir à toi, puis appuie.');
        }
      }
      if (btn) {
        txt(btn, inWin ? 'Laisse-la venir' : '…');
        tog(btn, 'is-open', inWin);
        tog(btn, 'is-wait', !inWin);
        if (btn.disabled !== !inWin) btn.disabled = !inWin;
      }
      tog(layer, 'is-open', inWin);
      bar(fill, pct);
      txt(time, left.toFixed(1) + ' s');
      return;
    }
    const left = Math.max(0, qte.left / 1000);
    const pct = Math.max(0, qte.left / qte.total * 100);
    const lab = String((sc.fqte && sc.fqte.label) || 'Agis').replace(/^⚡\s*/, '');
    setHtml(hint, '<b>Appuie sur le sceau.</b> ' + lab + '.');
    if (btn) { txt(btn, lab); tog(btn, 'is-open', true); const dis = performance.now() < (qte.inputAt || 0); if (btn.disabled !== dis) btn.disabled = dis; }
    bar(fill, pct);
    txt(time, left.toFixed(1) + ' s');
    tog(layer, 'is-late', left < 1.0);
  };
  /* v0.451 : HUD du réflexe construit une fois ; ensuite seuls le chrono, la barre, l'étiquette et l'urgence changent,
     via des références en cache (plus de génération HTML toutes les 80 ms). Toute autre modification reconstruit le HUD. */
  const qteHud = (sc, id, q) => {
    const st = document.getElementById('stats'); if (!st || !qte) return;
    const key = intensity() + '|' + moodOf(sc, id);
    let u = qte.ui;
    let html = null;
    if (u && ++u.n % 6 === 0) {   // contrôle de sûreté (~0,5 s) : si le reste du HUD a changé, on le reconstruit comme avant
      html = hudHtml(sc, id, { static: true, qte: q }).html;
      if (String(html).replace(QTE_RE, '§') !== st.dataset.fdHudKey) u = null;
    }
    if (!u || u.key !== key || u.st !== st || !u.box.isConnected || !st.contains(u.box)) {
      if (html == null) html = hudHtml(sc, id, { static: true, qte: q }).html;
      writeHud(st, html);
      const box = st.querySelector('.fdQte');
      if (!box) { qte.ui = null; return; }
      const fi = box.querySelector('.fdQteTrack i');
      u = qte.ui = { st, key, box, n: 0, fill: fi, time: box.querySelector('b'), lab: box.querySelector('.fdQteLab'), last: box.classList.contains('fdQteLast'), w: q.pct + '%', t: q.left.toFixed(1) + ' s', rl: q.label };
      if (PF) PF.count('duels.qte.hudBuild');
      return;
    }
    const last = q.left < 1.0; if (last !== u.last) { u.last = last; u.box.classList.toggle('fdQteLast', last); }
    const w = q.pct + '%'; if (w !== u.w) { u.w = w; if (u.fill) u.fill.style.width = w; }
    const t = q.left.toFixed(1) + ' s'; if (t !== u.t) { u.t = t; if (u.time) u.time.textContent = t; }
    if (q.label !== u.rl) {   // l'étiquette est du HTML dans le gabarit : on la décode comme le faisait l'ancien différentiel
      u.rl = q.label;
      const tp = document.createElement('template'); tp.innerHTML = '<span>⚡ ' + q.label + '</span>';
      const v = tp.content.textContent; if (u.lab && u.lab.textContent !== v) u.lab.textContent = v;
    }
  };

  const startQte = (sc, id) => {
    if (qte && qte.id === id) return;
    stopQte();
    const wait = sc.fqte && sc.fqte.mode === 'wait';
    const arm = wait ? Math.round((typeof sc.fqte.arm === 'function' ? sc.fqte.arm() : (sc.fqte.arm || 2600)) * 0.8) : 0;
    const windowMs = wait ? Math.min(1800, typeof sc.fqte.window === 'function' ? sc.fqte.window() : (sc.fqte.window || 2200)) : 0;
    const total = wait ? arm + windowMs + 400 : durationOf(sc);
    qte = { id, sc, total, left: total, delay: wait ? 350 : 450, t: 0, wait, arm, window: windowMs, inputAt: performance.now() + (wait ? 400 : 450), opened: false, last: performance.now(), counting: false, ui: null, lay: null };
    mountQteLayer(sc, id);
    if (!wait && /^s08$/.test(sc.fduel || '') && BLOW_MID_QTE.test(id)) setTimeout(() => { if (qte && qte.id === id && state.scene === id) { try { fdbBlow(0.8); } catch (_e) {} } }, 1500);
    /* v0.451 : horloge monotone (performance.now) ; le tick de 80 ms ne sert plus qu'à l'affichage et à l'expiration */
    let lastTick = performance.now();
    const tick = () => {
      if (!qte || state.scene !== id) { stopQte(); return; }
      const now = performance.now(); const dt = now - lastTick; lastTick = now; qte.last = now;
      if (paused()) { qte.counting = false; return; }
      if (Date.now() < cutUntil) { qte.counting = false; qte.delay -= dt; return; }
      if (qte.delay > 0) { qte.counting = false; qte.delay -= dt; return; }
      qte.counting = true;
      qte.left -= dt;
      if (qte.wait) {
        const ph = waitPhase();
        if (ph === 'open' && !qte.opened) { qte.opened = true; sfx('glyphe'); }
        if (ph === 'late') { expire(); return; }
        const elapsed = qte.total - qte.left;
        const inWin = ph === 'open';
        const pct = inWin ? Math.max(0, 100 - ((elapsed - qte.arm) / qte.window) * 100) : Math.min(100, (elapsed / qte.arm) * 100);
        const label = inWin ? (sc.fqte.openLabel || 'Maintenant · laisse-la venir') : (sc.fqte.label || 'Attends la fenêtre');
        qteHud(sc, id, { label, pct, left: Math.max(0, (inWin ? (qte.arm + qte.window - elapsed) : (qte.arm - elapsed)) / 1000) });
        const j = jeu(); tog(j, 'fd-qte', inWin); tog(j, 'fd-qte-wait', !inWin);
        updateQteLayer();
        return;
      }
      if (qte.left <= 0) { expire(); return; }
      if (Math.ceil(qte.left / 500) < Math.ceil((qte.left + dt) / 500) && qte.left < 2500) sfx('tick');
      const hh = fxHost(); if (hh && !hh.dataset.fdQte && fxState) { hh.dataset.fdQte = '1'; }
      qteHud(sc, id, { label: sc.fqte.label, pct: Math.max(0, qte.left / qte.total * 100), left: qte.left / 1000 });
      if (window.SylviniaBus && SylviniaBus.listeners('qte:tick')) BUS('qte:tick', { id, left: qte.left, total: qte.total });
      const j = jeu(); if (j && !j.classList.contains('fd-qte')) j.classList.add('fd-qte');
      updateQteLayer();
    };
    qte.t = setInterval(PF ? () => PF.time('duels.qte', tick) : tick, 80);
    BUS('qte:start', { id, total, wait: !!wait });
  };
  document.addEventListener('click', (e) => {
    if (!qte) return;
    const path = e.composedPath ? e.composedPath() : [e.target];
    const btn = path.find((n) => n && n.id === 'fdStageQteBtn' || (n && n.classList && n.classList.contains('fdStageQteBtn')));
    if (!btn) return;
    e.preventDefault(); e.stopImmediatePropagation();
    onQtePress(e);
  }, true);
  document.addEventListener('keydown', (e) => {
    if (!qte) return;
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (document.querySelector('.fdRgGo, [data-fdgo]')) return;
    e.preventDefault();
    onQtePress(e);
  });

  // ───── Voile d’entrée (native #combatTransition) ─────
  let lastScene = '';
  const transition = (d) => {
    const overlay = document.getElementById('combatTransition'); if (!overlay) return;
    const t = overlay.querySelector('.combatTitle'), s = overlay.querySelector('.combatSub'), m = overlay.querySelector('.combatMini');
    if (t) t.textContent = d.title; if (s) s.textContent = d.sub || ''; if (m) m.textContent = 'Mode combat · ' + d.mini;
    overlay.classList.remove('hidden', 'active'); void overlay.offsetWidth; overlay.classList.add('active');
    sfx('start');
    clearTimeout(window.__fdTransitionTimer);
    window.__fdTransitionTimer = setTimeout(() => { overlay.classList.add('hidden'); overlay.classList.remove('active'); }, 1050);
  };

  // ───── Mise en scène épique (v2) : urgence, désespoir, bascules ─────
  // Chaque scène de duel reçoit une humeur. URGENCE : bords qui battent, HUD qui tremble, braises/éclats, impacts.
  // DÉSESPOIR : désaturation, lueur qui faiblit, HUD fissuré, jauges qui se vident lentement, cendres/neige, battement sourd, musique en retrait.
  // BASCULE : coupure noire, éclair, bandeau de titre d’attaque, montée de la musique. Rien d’opaque : tout reste sous le texte et le HUD.
  const FX = {
    s04: { theme: 'flammes', base: 'urgence',
      moods: { c17_m4_lecture: 'desespoir', c17_m4: 'desespoir', c17_m4_r: 'desespoir' },
      bursts: {
        c17_revelation: { who: 'Amanea → la Reine Noire', title: 'Puissance révélée', sub: 'Ce qu’il a pris pour sa force n’était que sa retenue', mood: 'urgence' },
        c17_qte_ok: { who: 'Valurn', title: 'Une minute volée', sub: 'Flammes noires · riposte', mood: 'urgence', court: true },
      } },
    s06: { theme: 'roche', base: 'urgence',
      moods: { c18_dp_grotte: 'desespoir', c18_dp_grotte_r: 'desespoir' },
      bursts: {
        c18_dp_voute_r: { who: 'Draven', title: 'Effondrement', sub: 'La voûte cède sur les morts', mood: 'desespoir' },
      } },
    s07: { theme: 'arcane', base: 'urgence',
      moods: { c18_ip_domination: 'desespoir', c18_ip_domination_r: 'desespoir' },
      bursts: {
        c18_ip_flux: { who: 'Valurn → Iriana', title: 'Chaos filtré', sub: 'Ombre · Chaos · Mort', mood: 'urgence', court: true },
        c18_ip_renversement_r: { who: 'Iriana', title: 'Renversement', sub: 'Les vrilles noires se referment', mood: 'urgence', court: true },
      } },
    s08: { theme: 'givre', base: 'urgence',
      moods: { c18_bh_blizzard_r: 'desespoir', c18_bh_fin: 'apaisement' },
      bursts: {
        c18_bh_sync: { who: 'Remerii · Hylee', title: 'Synchronisation', sub: 'Le blizzard et l’Arcane ne font qu’un', mood: 'urgence', court: true },
        /* v0.448 : le titre du duel du dragon s’ouvre avec le déchaînement (c18_dragon), plus au choix final (c18_bh_dragon, qui arrivait après cinq écrans de récit) */
        c18_dragon: { who: 'Remerii', title: 'Dragon de glace', sub: 'Le blizzard prend forme', mood: 'urgence' },
      } },
  };
  // Chaque duel a sa grammaire : bandeau persona (S04), pierre qui s’écrase (S06), sceau d’encre (S07), givre en tandem (S08).
  const STYLE = {
    s04: { cut: 'band', bascule: 'bascule', hurt: 'impact', enter: null },
    s06: { cut: 'pierre', bascule: 'eboulement', hurt: 'tambour', enter: 'tambour' },
    s07: { cut: 'glyphe', bascule: 'sceau', hurt: 'fele', enter: 'glyphe' },
    s08: { cut: 'givre', bascule: 'tandem', hurt: 'givre', enter: 'souffle' },
  };
  const THEMES = {
    flammes: { edge: '150,20,70', glow: '#b46bff', hot: '255,90,40', cold: '170,160,190', dark: '22,6,30' },
    roche: { edge: '150,60,20', glow: '#d9a83a', hot: '210,160,90', cold: '190,170,140', dark: '24,16,8' },
    arcane: { edge: '160,20,90', glow: '#8f7dff', hot: '127,184,255', cold: '150,20,60', dark: '10,6,26' },
    givre: { edge: '60,140,220', glow: '#7fd3ff', hot: '235,248,255', cold: '210,230,245', dark: '6,16,32' },
  };
  const moodOf = (sc, id) => {
    if (sc.fgameover) return 'gameover';
    const f = FX[sc.fduel]; if (!f) return 'urgence';
    if (f.bursts[id]) return f.bursts[id].mood;
    return f.moods[id] || f.base;
  };
  const FXKEY = 'sylvinia_fd_fx';
  /* v0.449 (Projet Fluidité) : réglages lus depuis un cache (SylviniaPerf) et non plus dans localStorage/matchMedia à chaque image. */
  const PF = window.SylviniaPerf || null;
  const reduced = () => {
    try { if (PF ? PF.media('(prefers-reduced-motion: reduce)') : matchMedia('(prefers-reduced-motion: reduce)').matches) return true; } catch {}
    try { return !!(window.BibliothequeAstrale && BibliothequeAstrale.reg && BibliothequeAstrale.reg.reduit); } catch { return false; }
  };
  const fxPref = () => { try { return (PF ? PF.pref.get(FXKEY) : localStorage.getItem(FXKEY)) === 'doux' ? 'doux' : 'intense'; } catch { return 'intense'; } };
  const intensity = () => (reduced() ? 'reduit' : fxPref());
  const fxLabel = () => ({ intense: 'Effets : intenses', doux: 'Effets : doux', reduit: 'Effets : réduits' })[intensity()];

  const FX_CSS = `.fdFx{position:absolute;inset:0;pointer-events:none;overflow:hidden;contain:strict}
.fdFx canvas{position:absolute;inset:0;width:100%;height:100%}
.fdFxEdge,.fdFxFlash,.fdFxCut{position:absolute;inset:0}
.fdFxEdge{opacity:0;transition:opacity 1.2s ease,background 1.2s ease}
[data-fd-mood=urgence] .fdFxEdge{opacity:.6;background:radial-gradient(ellipse 72% 66% at 50% 45%,transparent 54%,rgba(var(--fd-edge),.62) 84%,rgba(var(--fd-edge),.95) 100%);animation:fdBeat 1.15s ease-in-out infinite}
[data-fd-mood=urgence][data-fd-crit] .fdFxEdge{animation-duration:.8s}
[data-fd-mood=urgence][data-fd-qte] .fdFxEdge{animation-duration:.55s;background:radial-gradient(ellipse 78% 72% at 50% 45%,transparent 64%,rgba(220,30,40,.4) 88%,rgba(255,40,40,.78) 100%)}
[data-fd-mood=desespoir] .fdFxEdge{opacity:.9;background:radial-gradient(ellipse 70% 64% at 50% 42%,transparent 38%,rgba(var(--fd-dark),.62) 78%,rgba(0,0,0,.92) 100%);animation:fdFaiblit 6s ease-in-out infinite alternate}
[data-fd-mood=gameover] .fdFxEdge{opacity:1;background:radial-gradient(ellipse 66% 58% at 50% 42%,rgba(0,0,0,.08) 30%,rgba(0,0,0,.7) 74%,rgba(0,0,0,.96) 100%)}
[data-fd-mood=apaisement] .fdFxEdge{opacity:.6;background:radial-gradient(ellipse 75% 70% at 50% 40%,transparent 60%,rgba(var(--fd-edge),.35) 100%)}
[data-fd-mood=desespoir] .jeu-bg,[data-fd-mood=desespoir]>.bg{filter:saturate(.38) brightness(.78) contrast(1.04);transition:filter 2.4s ease}
[data-fd-mood=gameover] .jeu-bg,[data-fd-mood=gameover]>.bg{filter:saturate(.12) brightness(.58);transition:filter 3s ease}
[data-fd-mood=urgence] .jeu-bg,[data-fd-mood=urgence]>.bg{filter:saturate(1.12) contrast(1.05);transition:filter .8s ease}
[data-fd-mood=apaisement] .jeu-bg,[data-fd-mood=apaisement]>.bg{filter:saturate(.8) brightness(.95);transition:filter 3s ease}
[data-fd-mood=desespoir] .sprites,[data-fd-mood=gameover] .sprites{filter:saturate(.55) brightness(.86);transition:filter 2.4s ease}
.fdFxFlash{opacity:0}
.fdFxFlash.hit{animation:fdHit .42s ease-out}
.fdFxFlash.cut{animation:fdCutFlash .62s ease-out}
.fdFxCut{display:flex;align-items:center;justify-content:center;opacity:0}
.fdFxCut.on{opacity:1}
.fdCutBand{position:absolute;left:-6%;right:-6%;top:22%;padding:clamp(8px,1.6vh,16px) 12%;transform:skewY(-4deg);display:flex;flex-direction:column;align-items:center;gap:2px;
 background:linear-gradient(90deg,transparent,rgba(var(--fd-dark),.66) 14%,rgba(var(--fd-dark),.66) 86%,transparent);border-top:1px solid rgba(233,201,133,.75);border-bottom:1px solid rgba(233,201,133,.75);
 box-shadow:0 0 34px rgba(var(--fd-edge),.45);backdrop-filter:blur(1.5px);animation:fdBandIn 2.2s cubic-bezier(.2,.9,.2,1) both}
.fdFxCut.court .fdCutBand{animation-duration:1.4s}
.fdCutBand::before{content:"";position:absolute;left:0;right:0;top:50%;height:2px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.9),transparent);transform:scaleX(0);animation:fdSlash .5s .12s ease-out both;opacity:.8}
.fdCutWho{font:600 clamp(10px,1.5vw,14px)/1 "Cinzel",serif;letter-spacing:.32em;text-transform:uppercase;color:#e9c985;font-style:normal;opacity:.95}
.fdCutTitle{font:700 clamp(26px,5.6vw,64px)/1.05 "Cinzel Decorative","Cinzel",serif;letter-spacing:.06em;text-transform:uppercase;font-style:italic;color:#fff8ea;
 text-shadow:0 0 18px var(--fd-glow),0 0 2px #000,3px 3px 0 rgba(var(--fd-edge),.85);transform:skewX(-10deg);animation:fdTitleIn 2.2s cubic-bezier(.2,.9,.2,1) both}
.fdFxCut.court .fdCutTitle{animation-duration:1.4s}
.fdCutSub{font:italic 500 clamp(13px,1.9vw,19px)/1.2 "Cormorant Garamond",serif;color:#f3e6c8;opacity:.92}
[data-fd-int=doux] .fdCutBand,[data-fd-int=reduit] .fdCutBand,[data-fd-int=doux] .fdCutTitle,[data-fd-int=reduit] .fdCutTitle{animation-name:fdFadeBand}
[data-fd-int=reduit] .fdFxEdge{animation:none!important}
[data-fd-int=reduit] .fdCutBand::before{display:none}
.fdFxStamp{position:absolute;right:5%;top:clamp(150px,30%,300px);opacity:0}
.fdFxStamp.on{animation:fdStamp 1.5s cubic-bezier(.2,1.4,.3,1) both}
.fdFxStamp b{display:block;font:700 italic clamp(18px,3.2vw,34px)/1 "Cinzel Decorative","Cinzel",serif;letter-spacing:.04em;text-transform:uppercase;color:#fff8ea;padding:6px 16px;transform:skewX(-14deg) rotate(-6deg);
 background:linear-gradient(90deg,rgba(var(--fd-dark),.78),rgba(var(--fd-edge),.62));border-left:3px solid #e9c985;text-shadow:0 0 10px var(--fd-glow),2px 2px 0 #000}
.fdFxStamp.mal b{border-left-color:#ff4a4a;background:linear-gradient(90deg,rgba(20,0,0,.8),rgba(160,20,30,.6))}
[data-fd-int=doux] .fdFxStamp.on,[data-fd-int=reduit] .fdFxStamp.on{animation-name:fdFadeBand}
@keyframes fdStamp{0%{opacity:0;transform:scale(1.8)}12%{opacity:1;transform:scale(.95)}20%{transform:scale(1)}80%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}
@media (max-height:600px){.fdFxStamp{top:26%}}
@keyframes fdBeat{0%,100%{opacity:.38}12%{opacity:.9}24%{opacity:.5}36%{opacity:.78}60%{opacity:.4}}
@keyframes fdFaiblit{from{opacity:.78}to{opacity:.97}}
@keyframes fdHit{0%{opacity:1;background:radial-gradient(ellipse at 50% 45%,rgba(var(--fd-hot),.32),rgba(var(--fd-edge),.3) 70%)}100%{opacity:0}}
@keyframes fdCutFlash{0%{opacity:1;background:rgba(0,0,0,.86)}38%{opacity:1;background:rgba(0,0,0,.86)}48%{opacity:1;background:rgba(var(--fd-hot),.36)}100%{opacity:0;background:rgba(var(--fd-hot),0)}}
@keyframes fdBandIn{0%,16%{transform:skewY(-4deg) translateX(-110%);opacity:0}30%{transform:skewY(-4deg) translateX(0);opacity:1}82%{transform:skewY(-4deg) translateX(1.5%);opacity:1}100%{transform:skewY(-4deg) translateX(110%);opacity:0}}
@keyframes fdTitleIn{0%,22%{transform:skewX(-10deg) translateX(-40px);opacity:0}36%{transform:skewX(-10deg) translateX(0);opacity:1}100%{transform:skewX(-10deg) translateX(14px)}}
@keyframes fdSlash{to{transform:scaleX(1);opacity:0}}
@keyframes fdFadeBand{0%{opacity:0}18%,80%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.fdFxEdge{animation:none!important}.fdCutBand,.fdCutTitle{animation-name:fdFadeBand!important}.fdCutBand::before{display:none}}
@media (max-height:600px){.fdCutBand{top:34%;padding-top:4px;padding-bottom:4px}}
/* S06 · pierre : le titre tombe comme un bloc, pas de biais, une fissure */
.fdFxCut[data-style=pierre] .fdCutBand{transform:none;left:0;right:0;background:linear-gradient(180deg,rgba(24,16,8,.0),rgba(24,16,8,.78) 20%,rgba(24,16,8,.78) 80%,rgba(24,16,8,0));border-top:2px solid rgba(217,168,58,.6);border-bottom:2px solid rgba(217,168,58,.6);animation:fdPierreIn 2.2s cubic-bezier(.5,0,.3,1) both}
.fdFxCut[data-style=pierre] .fdCutBand::before{top:auto;bottom:-3px;height:6px;background:none;border-bottom:2px solid rgba(255,200,120,.75);clip-path:polygon(0 0,8% 100%,15% 20%,27% 90%,36% 10%,48% 100%,57% 30%,70% 95%,81% 15%,92% 85%,100% 0,100% 100%,0 100%);transform:none;animation:fdFadeBand 2.2s both}
.fdFxCut[data-style=pierre] .fdCutTitle{font-style:normal;transform:none;letter-spacing:.18em;color:#f6e2b4;text-shadow:0 3px 0 #3a2508,0 0 16px rgba(217,168,58,.6);animation:fdPierreTitre 2.2s cubic-bezier(.4,0,.2,1.4) both}
.fdFxCut[data-style=pierre] .fdCutWho{color:#d9a83a}
@keyframes fdPierreIn{0%,10%{opacity:0;transform:translateY(-30px)}24%{opacity:1;transform:translateY(4px)}30%,85%{opacity:1;transform:none}100%{opacity:0;transform:translateY(10px)}}
@keyframes fdPierreTitre{0%,14%{opacity:0;transform:translateY(-60px) scale(1.15)}28%{opacity:1;transform:translateY(5px)}34%{transform:none}100%{transform:translateY(2px)}}
/* S07 · glyphe : pas de bandeau, un sceau d’encre qui tourne derrière le titre */
.fdFxCut[data-style=glyphe] .fdCutBand{top:38%;transform:none;background:none;border:0;box-shadow:none;backdrop-filter:none;animation:fdFadeBand 2.2s ease both}
.fdFxCut[data-style=glyphe].court .fdCutBand{animation-duration:1.4s}
.fdFxCut[data-style=glyphe] .fdCutBand::before{left:50%;top:50%;right:auto;width:min(46vh,46vw);height:min(46vh,46vw);margin:calc(min(46vh,46vw)/-2) 0 0 calc(min(46vh,46vw)/-2);border-radius:50%;background:none;border:1px solid rgba(192,32,122,.75);box-shadow:0 0 30px rgba(192,32,122,.5),inset 0 0 30px rgba(127,184,255,.35);outline:1px dashed rgba(207,226,255,.5);outline-offset:-14px;transform:none;opacity:.85;animation:fdSceauTourne 2.4s ease-out both}
.fdFxCut[data-style=glyphe] .fdCutTitle{font:italic 600 clamp(30px,6vw,68px)/1.05 "Cormorant Garamond",serif;text-transform:none;letter-spacing:.02em;transform:none;color:#f3eaff;text-shadow:0 0 22px #c0207a,0 0 3px #000;animation:fdEncreTitre 2.2s ease both}
.fdFxCut[data-style=glyphe].court .fdCutTitle{animation-duration:1.4s}
.fdFxCut[data-style=glyphe] .fdCutWho{color:#cfe2ff;letter-spacing:.4em}
@keyframes fdSceauTourne{0%{opacity:0;transform:rotate(-90deg) scale(.6)}30%{opacity:.9}100%{opacity:0;transform:rotate(40deg) scale(1.08)}}
@keyframes fdEncreTitre{0%{opacity:0;filter:blur(10px);letter-spacing:.3em}30%{opacity:1;filter:none;letter-spacing:.02em}85%{opacity:1}100%{opacity:0}}
/* S08 · givre : un bandeau de glace droit qui se referme depuis les deux bords */
.fdFxCut[data-style=givre] .fdCutBand{transform:none;left:0;right:0;background:linear-gradient(90deg,rgba(230,246,255,.0),rgba(210,238,255,.5) 18%,rgba(240,250,255,.62) 50%,rgba(210,238,255,.5) 82%,rgba(230,246,255,0));border-color:rgba(255,255,255,.85);box-shadow:0 0 40px rgba(127,211,255,.55);animation:fdGivreIn 2.2s cubic-bezier(.2,.8,.2,1) both}
.fdFxCut[data-style=givre].court .fdCutBand{animation-duration:1.4s}
.fdFxCut[data-style=givre] .fdCutBand::before{background:linear-gradient(90deg,transparent,#fff,transparent);animation:fdSlash .9s .1s ease-out both}
.fdFxCut[data-style=givre] .fdCutTitle{font-style:normal;transform:none;color:#0b2440;text-shadow:0 0 14px #ffffff,0 0 2px #fff;animation:fdFadeBand 2.2s both}
.fdFxCut[data-style=givre].court .fdCutTitle{animation-duration:1.4s}
.fdFxCut[data-style=givre] .fdCutWho{color:#123a66}.fdFxCut[data-style=givre] .fdCutSub{color:#16324f}
@keyframes fdGivreIn{0%,12%{opacity:0;clip-path:inset(0 50% 0 50%)}32%{opacity:1;clip-path:inset(0 0 0 0)}84%{opacity:1}100%{opacity:0;clip-path:inset(0 0 0 0)}}
[data-fd-int=doux] .fdFxCut[data-style] .fdCutBand,[data-fd-int=reduit] .fdFxCut[data-style] .fdCutBand,[data-fd-int=doux] .fdFxCut[data-style] .fdCutTitle,[data-fd-int=reduit] .fdFxCut[data-style] .fdCutTitle{animation-name:fdFadeBand!important}
[data-fd-int=reduit] .fdFxCut[data-style] .fdCutBand::before{display:none}
/* Rythmes propres : tambour lent (S06), encre qui respire sans battre (S07), souffle long du blizzard (S08) */
[data-fd-theme=roche][data-fd-mood=urgence]:not([data-fd-qte]) .fdFxEdge{animation:fdTambourEdge 1.6s ease-out infinite}
[data-fd-theme=arcane][data-fd-mood=urgence]:not([data-fd-qte]) .fdFxEdge{background:radial-gradient(ellipse 74% 68% at 50% 46%,transparent 52%,rgba(40,10,80,.5) 80%,rgba(120,10,70,.8) 100%);animation:fdEncre 5s ease-in-out infinite alternate}
[data-fd-theme=givre][data-fd-mood=urgence]:not([data-fd-qte]) .fdFxEdge{background:radial-gradient(ellipse 76% 70% at 50% 44%,transparent 56%,rgba(180,225,255,.35) 84%,rgba(235,248,255,.7) 100%);animation:fdSouffle 4.2s ease-in-out infinite}
@keyframes fdTambourEdge{0%{opacity:.95}10%{opacity:.4}22%{opacity:.75}34%,100%{opacity:.32}}
@keyframes fdEncre{from{opacity:.45;filter:hue-rotate(0)}to{opacity:.85;filter:hue-rotate(-25deg)}}
@keyframes fdSouffle{0%,100%{opacity:.3}50%{opacity:.8}}
@media (prefers-reduced-motion:reduce){.fdFxCut[data-style] .fdCutBand,.fdFxCut[data-style] .fdCutTitle{animation-name:fdFadeBand!important}.fdFxCut[data-style] .fdCutBand::before{display:none}}`;

  const injectFx = (root, holder) => {
    if (!root || root.querySelector?.('#fdFxCss')) return;
    const st = document.createElement('style'); st.id = 'fdFxCss'; st.textContent = FX_CSS; (holder || root).appendChild(st);
  };
  const biblio = () => document.body.classList.contains('ui-biblio') && !!jeu();
  const fxHost = () => (biblio() ? jeu() : document.getElementById('stage'));
  const ensureLayer = (h) => {
    if (!h) return null;
    let L = h.querySelector(':scope > .fdFx');
    if (!L) {
      L = document.createElement('div'); L.className = 'fdFx'; L.setAttribute('aria-hidden', 'true');
      L.innerHTML = '<canvas></canvas><div class="fdFxEdge"></div><div class="fdFxFlash"></div><div class="fdFxStamp"></div><div class="fdFxCut"></div>';
      const sp = h.querySelector(':scope > .sprites');
      if (sp) sp.after(L); else h.appendChild(L);
      if (h.id === 'stage' && getComputedStyle(h).position === 'static') h.style.position = 'relative';
    }
    return L;
  };
  let fxState = null; // { id, duel, mood, theme, crit, qte }
  const setHostAttrs = (h) => {
    if (!h || !fxState) return;
    const t = THEMES[fxState.theme];
    /* v0.448 : on n’écrit que ce qui change (avant, ces attributs étaient réécrits à chaque image : recalculs de style inutiles, saccades) */
    const put = (k, v) => { if (v == null) { if (k in h.dataset) delete h.dataset[k]; } else if (h.dataset[k] !== v) h.dataset[k] = v; };
    put('fdMood', fxState.mood); put('fdTheme', fxState.theme); put('fdInt', intensity());
    put('fdCrit', fxState.crit ? '1' : null);
    put('fdQte', qte && qte.id === fxState.id ? '1' : null);
    const sp = (k, v) => { if (h.style.getPropertyValue(k) !== v) h.style.setProperty(k, v); };
    sp('--fd-edge', t.edge); sp('--fd-glow', t.glow); sp('--fd-hot', t.hot); sp('--fd-dark', t.dark);
  };
  const clearHost = (h) => {
    if (!h) return;
    ['fdMood', 'fdTheme', 'fdInt', 'fdCrit', 'fdQte'].forEach((k) => delete h.dataset[k]);
    const L = h.querySelector(':scope > .fdFx'); if (L) L.remove();
  };
  let liveBurst = null;
  const paintCut = (cut, b) => {
    cut.className = 'fdFxCut'; cut.dataset.style = (STYLE[fxState && fxState.duel] || STYLE.s04).cut; cut.innerHTML = `<div class="fdCutBand" role="presentation"><i class="fdCutWho">${b.who}</i><b class="fdCutTitle">${b.title}</b><span class="fdCutSub">${b.sub}</span></div>`;
    void cut.offsetWidth; cut.classList.add('on'); if (b.court) cut.classList.add('court');
  };
  const syncFx = () => {
    const R = window.BibliothequeAstrale && BibliothequeAstrale.racine;
    if (R) injectFx(R); if (!document.getElementById('fdFxCss')) injectFx(document, document.head);
    const h = fxHost();
    [jeu(), document.getElementById('stage')].forEach((x) => { if (x && x !== h) clearHost(x); });
    if (!fxState) { clearHost(h); return null; }
    const L = ensureLayer(h); setHostAttrs(h);
    /* v0.448 : si l’interface a reconstruit .jeu pendant un bandeau, on le repose sur la nouvelle couche pour le temps restant. */
    if (liveBurst && Date.now() < liveBurst.until) { const c = L.querySelector('.fdFxCut'); if (c && !c.classList.contains('on')) paintCut(c, liveBurst.b); }
    return L;
  };

  // Particules légères (canvas) : braises, cendres, poussière, éclats d’arcane, neige.
  let parts = [], raf = 0, cv = null, cx = null, lastT = 0, partKey = '';
  /* v0.451 (Projet Fluidité, étape C) : une seule boucle d'images pour tous les effets (SylviniaFX), particules réutilisées
     (aucun objet ni chaîne de couleur créés à chaque image), styles du canvas posés seulement quand ils changent.
     Le dessin est strictement le même (même tirage aléatoire, mêmes couleurs, même halo). */
  const FXE = window.SylviniaFX || null;
  const RGBA = new Map();   // couleur -> chaînes « rgba(c,0.xyz) » déjà construites (identiques à l'ancien toFixed(3))
  const rgbaOf = (c, a) => {
    let t = RGBA.get(c); if (!t) { t = []; RGBA.set(c, t); }
    const k = Math.max(0, Math.min(1000, Math.round(a * 1000)));
    return t[k] || (t[k] = 'rgba(' + c + ',' + (k / 1000).toFixed(3) + ')');
  };
  const nextFrame = (fn) => (FXE ? FXE.raf('duels', fn) : requestAnimationFrame(fn));
  const stopFrame = () => { if (FXE) FXE.cancel('duels'); else if (raf) cancelAnimationFrame(raf); };
  const spawn = (W, H, init, re) => {
    const th = fxState.theme, m = fxState.mood, T = THEMES[th];
    const r = Math.random;
    const p = re || {};
    p.x = r() * W; p.y = init ? r() * H : 0; p.s = 1 + r() * 2.2; p.a = .25 + r() * .55; p.ph = r() * 6.28; p.glow = 0; p.wob = 0;
    const calm = m === 'desespoir' || m === 'gameover' || m === 'apaisement';
    if (th === 'flammes') {
      if (calm) { p.vx = (r() - .5) * .25; p.vy = .25 + r() * .35; p.c = T.cold; p.y = init ? p.y : -6; }
      else { p.vx = (r() - .5) * .6; p.vy = -(.7 + r() * 1.4); p.c = r() < .55 ? T.hot : '180,107,255'; p.y = init ? p.y : H + 6; p.glow = 1; }
    } else if (th === 'roche') {
      if (calm) { p.vx = (r() - .3) * .3; p.vy = .08 + r() * .25; p.c = T.cold; p.a *= .6; p.s += 1.5; p.y = init ? p.y : -6; }
      else { p.vx = (r() - .5) * .5; p.vy = 1.2 + r() * 2.2; p.c = r() < .3 ? '120,95,70' : T.hot; p.y = init ? p.y : -6; }
    } else if (th === 'arcane') {
      if (calm) { p.vx = (r() - .5) * .3; p.vy = .2 + r() * .3; p.c = r() < .6 ? '140,15,50' : '60,40,70'; p.y = init ? p.y : -6; p.s += 1; }
      else { p.vx = (r() - .5) * .9; p.vy = -(.2 + r() * .7); p.c = r() < .5 ? T.hot : '200,120,255'; p.glow = 1; p.y = init ? p.y : H + 6; p.wob = 1; }
    } else {
      if (calm) { p.vx = -.2 - r() * .3; p.vy = .45 + r() * .5; p.c = T.cold; p.y = init ? p.y : -6; }
      else { p.vx = -1.4 - r() * 1.6; p.vy = 2 + r() * 2; p.c = T.hot; p.x = init ? p.x : r() * W * 1.4; p.y = init ? p.y : -6; }
    }
    if (p.cc !== p.c) { p.cc = p.c; p.shc = 'rgba(' + p.c + ',.9)'; }   // couleur du halo calculée une fois
    return p;
  };
  const countFor = (W, H, it0) => {
    const it = it0 || intensity(); if (it === 'reduit' || !fxState) return 0;
    const m = fxState.mood; const base = m === 'urgence' ? 46 : m === 'apaisement' ? 22 : 34;
    const area = Math.max(.5, Math.min(1.3, (W * H) / (1024 * 880)));
    return Math.round(base * area * (it === 'doux' ? .6 : 1) * (fxState.theme === 'givre' && m === 'urgence' ? 1.6 : 1));
  };
  const frame = (t) => {
    raf = 0;
    if (!fxState || document.hidden) { if (cx && cv) cx.clearRect(0, 0, cv.width, cv.height); if (PF) { PF.gauge('particules.duels', 0); PF.setActive('duels.fx', false); } return; }
    if (PF && PF.muted('duels')) { if (cx && cv) cx.clearRect(0, 0, cv.width, cv.height); PF.gauge('particules.duels', 0); raf = nextFrame(frame); return; }
    const t0 = PF && PF.on ? performance.now() : 0;
    /* v0.448 : la resynchronisation complète (nettoyage des hôtes, attributs) n’est plus rejouée à chaque image */
    let L = null;
    { const hh = fxHost(); const cur = hh && hh.querySelector(':scope > .fdFx'); L = (cur && cur === (cv && cv.parentNode)) ? cur : syncFx(); }
    if (!L) return;
    const c = (cv && cv.parentNode === L) ? cv : L.querySelector('canvas');
    /* v0.449 : dimensions en cache (ResizeObserver), plus de lecture de layout à chaque image */
    const sz = PF ? PF.size(L) : null;
    const W = sz ? sz.cw : L.clientWidth, H = sz ? sz.ch : L.clientHeight;
    if (!W || !H) { raf = nextFrame(frame); return; }   // calque masqué (taille nulle) : rien n'est dessiné
    const dpr = FXE && FXE.dpr ? FXE.dpr(1.5) : Math.min(1.5, window.devicePixelRatio || 1);   // v0.453 : plafond du profil de performances
    if (c !== cv || c.width !== Math.round(W * dpr)) { cv = c; cx = c.getContext('2d'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); parts = []; }
    const itNow = intensity();
    const key = fxState.theme + fxState.mood + itNow;
    const n = FXE ? FXE.budget('duels', countFor(W, H, itNow)) : countFor(W, H, itNow);
    if (key !== partKey) { partKey = key; parts = []; }
    while (parts.length < n) parts.push(spawn(W, H, true));
    if (parts.length > n) parts.length = n;
    const dt = Math.min(3, lastT ? (t - lastT) / 16.7 : 1); lastT = t;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    /* mêmes couleurs rgba qu'avant (opacité au millième), mais tirées d'un cache : aucune chaîne créée par image ; couleur et halo posés seulement s'ils changent */
    let fs = '', sc = '', sb = -1;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      p.ph += .03 * dt; p.x += (p.vx + (p.wob ? Math.sin(p.ph) * .6 : 0)) * dt; p.y += p.vy * dt;
      if (p.y < -10 || p.y > H + 10 || p.x < -20 || p.x > W + 20) { spawn(W, H, false, p); continue; }
      const col = rgbaOf(p.c, p.a * (.75 + .25 * Math.sin(p.ph * 2)));
      if (fs !== col) { fs = col; cx.fillStyle = col; }
      if (p.glow) { if (sc !== p.shc) { sc = p.shc; cx.shadowColor = sc; } if (sb !== 6) { sb = 6; cx.shadowBlur = 6; } } else if (sb !== 0) { sb = 0; cx.shadowBlur = 0; }
      cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.283); cx.fill();
    }
    if (sb) cx.shadowBlur = 0;
    if (PF) { PF.gauge('particules.duels', parts.length); PF.setActive('duels.fx', true); if (t0) PF.add('duels.fx', performance.now() - t0); }
    raf = nextFrame(frame);
  };
  const loop = () => { if (!raf) raf = nextFrame(frame); };
  /* v0.449 : au retour au premier plan, la boucle repart d’elle-même (elle s’arrêtait jusqu’à la scène suivante). */
  if (PF) PF.task('duels.fx', { pause: () => { if (raf) { stopFrame(); raf = 0; } lastT = 0; PF.setActive('duels.fx', false); }, resume: () => { lastT = 0; if (fxState) loop(); } });

  // Musique : retrait dans le désespoir, coupure puis montée à la bascule (volume relatif au réglage du joueur).
  let volRaf = 0, volMult = 1;
  const baseVol = () => { const v = parseFloat((document.getElementById('volume') || {}).value); return isFinite(v) ? v : .65; };
  const rampMusic = (to, ms, from) => {
    const a = document.getElementById('music'); if (!a) return;
    if (FXE) FXE.cancel('duels.vol'); else cancelAnimationFrame(volRaf);   // v0.451 : fondu de volume dans la boucle partagée
    const start = performance.now(); const m0 = from != null ? from : volMult;
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms); volMult = m0 + (to - m0) * (k * k * (3 - 2 * k));
      try { a.volume = Math.max(0, Math.min(1, baseVol() * volMult)); } catch {}
      if (k < 1) volRaf = FXE ? FXE.raf('duels.vol', step) : requestAnimationFrame(step);
    };
    volRaf = FXE ? FXE.raf('duels.vol', step) : requestAnimationFrame(step);
  };
  const moodVol = (m) => (m === 'desespoir' ? .62 : m === 'gameover' ? .85 : 1);

  // Bascule épique : coupure noire, éclair, bandeau de titre d’attaque.
  let cutUntil = 0;
  const burst = (b) => {
    const L = syncFx(); if (!L) return;
    const it = intensity();
    const cut = L.querySelector('.fdFxCut'), fl = L.querySelector('.fdFxFlash');
    paintCut(cut, b);
    if (it === 'intense') { fl.className = 'fdFxFlash'; void fl.offsetWidth; fl.classList.add('cut'); }
    const dur = b.court ? 1450 : 2250;
    cutUntil = Date.now() + dur; liveBurst = { b, until: cutUntil };
    clearTimeout(burst.t); burst.t = setTimeout(() => { liveBurst = null; const c = (syncFx() || document).querySelector('.fdFxCut') || cut; c.classList.remove('on'); c.innerHTML = ''; }, dur);
    clearInterval(burst.i); burst.i = setInterval(() => { if (!liveBurst || Date.now() >= liveBurst.until) { clearInterval(burst.i); return; } syncFx(); }, 100);
    sfx((STYLE[fxState && fxState.duel] || STYLE.s04).bascule);
    rampMusic(.3, 160); setTimeout(() => rampMusic(moodVol(fxState ? fxState.mood : 'urgence') * 1.0, 1500, .3), 420);
  };
  const stamp = (txt, bad) => {
    const L = syncFx(); if (!L) return; const el = L.querySelector('.fdFxStamp'); if (!el) return;
    el.className = 'fdFxStamp'; el.innerHTML = `<b>${txt}</b>`; void el.offsetWidth; el.classList.add('on'); if (bad) el.classList.add('mal');
    clearTimeout(stamp.t); stamp.t = setTimeout(() => { el.className = 'fdFxStamp'; el.innerHTML = ''; }, 1600);
  };
  const BAD_STAMPS = ['Lu par elle', 'Seuil manqué', 'Parade brisée', 'Retrouvé'];
  const hitFx = () => {
    if (intensity() !== 'intense') return;
    const L = syncFx(); if (!L) return; const fl = L.querySelector('.fdFxFlash');
    if (fl.classList.contains('cut') && Date.now() < cutUntil) return;
    fl.className = 'fdFxFlash'; void fl.offsetWidth; fl.classList.add('hit');
  };

  /* v0.448 : l’interface reconstruit .jeu quelques dizaines de ms après le rendu quand le fond change. Un bandeau lancé trop tôt
     partait dans l’ancien .jeu et se perdait (titre du dragon absent ou tardif). On attend que .jeu soit stable (120 ms, 700 ms au plus). */
  const whenStable = (cb) => {
    let node = jeu(), since = Date.now(); const t0 = since;
    const poll = () => {
      const n = jeu(), now = Date.now();
      if (n !== node) { node = n; since = now; }
      if (now - since >= 120 || now - t0 > 700) { cb(); return; }
      setTimeout(poll, 40);
    };
    setTimeout(poll, 40);
  };
  const setFx = (sc, id, entering, v) => {
    const f = FX[sc.fduel]; const d = DUELS[sc.fduel];
    const mood = moodOf(sc, id);
    const crit = d.gauges.some((g) => g.bad === 'down' ? (g.from == null || (sc.fstep || 0) >= g.from) && v[g.k] <= 2 && g.k !== 'flux' : g.bad === 'up' && g.k !== 'amanea' && v[g.k] >= 8);
    const prevMood = fxState && fxState.mood, prevDuel = fxState && fxState.duel;
    fxState = { id, duel: sc.fduel, mood, theme: f ? f.theme : 'flammes', crit };
    BUS(prevDuel === sc.fduel ? 'duel:update' : 'duel:start', { id, duel: sc.fduel, mood, crit });
    syncFx(); loop();
    requestAnimationFrame(syncFx); setTimeout(syncFx, 160); setTimeout(syncFx, 600);
    if (!entering) return;
    const b = f && f.bursts[id];
    if (b) setTimeout(() => whenStable(() => { if (state.scene === id) burst(b); }), sc.fintro ? 1100 : 0);
    const st = d.stamps && d.stamps[id] && d.stamps[id](flags(), v);
    if (st && !b) setTimeout(() => { if (state.scene === id) stamp(st, BAD_STAMPS.includes(st)); }, 320);
    else if (mood !== prevMood) rampMusic(moodVol(mood), mood === 'desespoir' ? 2600 : 900);
    if ((mood === 'desespoir' || mood === 'gameover') && mood !== prevMood) { setTimeout(() => sfx('coeur'), 380); setTimeout(() => sfx('coeur'), 1650); }
  };
  const leaveFx = () => {
    if (!fxState) return;
    const fini = { id: fxState.id, duel: fxState.duel };
    fxState = null; BUS('duel:end', fini); cutUntil = 0; liveBurst = null; syncFx(); if (volMult !== 1) rampMusic(1, 900);
  };

  // Bouton « Effets » du HUD (délégué : le HUD est recopié dans l’interface Bibliothèque).
  document.addEventListener('click', (e) => {
    const path = e.composedPath ? e.composedPath() : [e.target];
    const b = path.find((n) => n && n.dataset && n.dataset.fdfx);
    if (!b) return;
    e.stopPropagation(); e.preventDefault();
    if (reduced()) return;
    { const nv = intensity() === 'intense' ? 'doux' : 'intense'; try { if (PF) PF.pref.set(FXKEY, nv); else localStorage.setItem(FXKEY, nv); } catch {} }
    const lab = fxLabel();
    const R = window.BibliothequeAstrale && BibliothequeAstrale.racine;
    [document, R].forEach((root) => root && root.querySelectorAll && root.querySelectorAll('[data-fdfx]').forEach((x) => { x.textContent = '✦ ' + lab; }));
    const st = document.getElementById('stats'); if (st) st.querySelectorAll('.fdHud').forEach((x) => { x.dataset.int = intensity(); });
    if (R) R.querySelectorAll('.fdHud').forEach((x) => { x.dataset.int = intensity(); });
    partKey = ''; syncFx();
  }, true);

  // ───── Lisibilité (v0.424) : règles avant chaque duel, consigne de tour, coût des choix, conséquences, HUD tenu ─────
  // Les duels alternent écrans de combat et passages du roman. Avant v0.424, ces passages (sans fduel) faisaient
  // retomber le moteur en mode lecture : #stage perdait combatMode, l’interface masquait le HUD, puis le réaffichait
  // au tour suivant. Les passages situés entre deux écrans d’un même duel sont désormais des « interludes » :
  // le HUD reste affiché, en version compacte (duel en suspens), jusqu’à la fin du duel.
  const RULES = {
    s04: { obj: 'Tenir face à Amanea et lui voler du temps pour le portail.',
      rules: [['◎', 'Avant chaque échange, lis son <b>Intention</b> (bande du haut) et frappe là où elle ne regarde pas.'],
        ['⚔', 'Lecture juste : sa <b>Garde</b> perd 2. Échange : 1 de chaque côté. Mauvaise lecture : la <b>Posture</b> de Valurn perd 4.'],
        ['◐', 'Phase I : rompre sa Garde à <b>6 ou moins</b>. Phase II : elle devient illisible, il faut durer et gagner du <b>Temps volé</b>.'],
        ['⚡', 'Le dernier coup est un <b>réflexe chronométré</b> : choisis avant la fin de la barre.']],
      lose: 'Garde non rompue, Posture à 0 ou réflexe manqué : Game Over, le duel reprend à son début.' },
    s06: { obj: 'Survivre, puis attirer la horde dans la grotte.',
      rules: [['▦', 'Le plan montre Draven (<b>D</b>) et la horde (<b>✠</b>) qui avance case par case, de Dehors à la Grotte.'],
        ['⚖', 'Chaque posture coûte de l’<b>Endurance</b> et laisse monter la <b>Pression de la horde</b> : le coût est écrit sous chaque choix.'],
        ['⚠', 'Une <b>veine</b> fend le plafond de la grotte. Reculer tôt permet de la repérer.'],
        ['⚡', 'Le pivot est un <b>réflexe chronométré</b> : frappe la voûte avant la fin de la barre.']],
      lose: 'Horde à 10 ou voûte manquée : Game Over, retour à la crevasse.' },
    s07: { obj: 'Défaire le sceau d’Alamma, survivre à son emprise, puis la retourner.',
      rules: [['◆', 'Le sceau s’écrit en quatre runes : ◆ Arcane, ◐ Ombre, ✶ Chaos, ✕ Mort. Leur couleur montre qui les tient.'],
        ['♥', 'L’<b>Arcane</b> d’Iriana est sa vie : à 0, elle est brisée. L’<b>Emprise</b> d’Alamma doit retomber.'],
        ['◌', 'Sous l’emprise, l’interface lui est retournée. Un fil d’Arcane peut rester caché.'],
        ['⚡', 'Le flux de Valurn est un <b>réflexe chronométré</b>. Ensuite, chaque combinaison coûte du <b>Chaos filtré</b>.']],
      lose: 'Arcane à 0 ou flux mal stabilisé : Game Over, retour à la signature d’Alamma.' },
    s08: { obj: 'Repousser Bhaal à deux, sans laisser le blizzard céder.',
      rules: [['❄', 'Remerii tient la <b>tempête</b>, Hylee canalise l’<b>Arcane</b>. Les rôles s’échangent au fil du combat.'],
        ['♥', 'Le <b>Blizzard</b> est la vie du duo. La <b>Pression de Bhaal</b> doit tomber à 0.'],
        ['∞', 'Le <b>Lien</b> élargit la fenêtre de synchronisation (main tendue, adieu confiant, lien de 8 ou plus).'],
        ['⚡', 'La synchronisation est un <b>réflexe chronométré</b>. Le dragon de glace coûte du <b>Flux d’Arcane</b>.']],
      lose: 'Blizzard à 0, Bhaal qui passe ou synchronisation ratée : Game Over, retour au Gardien de Givre.' },
  };
  const FIRST = { s04: 'c17_duel_intro', s06: 'c18_dp_crevasse', s07: 'c18_ip_maitrise', s08: 'c18_bh_blizzard' };
  const TURN = {
    c17_duel_intro: 'Observe son Intention avant chaque échange.',
    c17_m1_lecture: 'Elle guette les bords du brasier. Frappe là où elle ne regarde pas.', c17_m1: 'Elle guette les bords du brasier. Frappe là où elle ne regarde pas.',
    c17_m2_lecture: 'Elle va frapper le sol, pas Valurn.', c17_m2: 'Elle va frapper le sol, pas Valurn. Ne reste pas à portée de l’onde.',
    c17_m3_lecture: 'Flanc gauche couvert, garde haute ouverte.', c17_m3: 'Flanc gauche couvert, garde haute ouverte. Sa Garde doit finir à 6 ou moins.',
    c17_revelation: 'Elle devient illisible. Désormais, il faut durer, pas gagner.',
    c17_m4_lecture: 'Ses coups ne se lisent plus. Gagne du temps sans t’exposer.', c17_m4: 'Ses coups ne se lisent plus. Gagne du temps sans t’exposer.',
    c17_m5_lecture: 'Elle veut en finir et rejoindre le portail.', c17_m5: 'Elle veut rejoindre le portail. Garde-la ici, encore une minute.',
    c17_qte: 'Réflexe : esquive avant la fin de la barre.',
    c18_dp_crevasse: 'Choisis où tenir. Le coût de chaque posture est écrit sous le choix.',
    c18_dp_grotte: 'Rejoins la grotte. Combattre use Draven, courir laisse la horde déferler.',
    c18_dp_voute: 'Réflexe : frappe la voûte avant la fin de la barre.',
    c18_ip_maitrise: 'Signature : Arcane inversé. Défais le sceau avant qu’il ne se referme.',
    c18_ip_domination: 'Rien à briser. Protège ce qui reste de ton Arcane.',
    c18_ip_flux: 'Réflexe : ouvre l’Arcane au flux avant la fin de la barre.',
    c18_ip_renversement: 'Combine les runes. Chaque recette coûte du Chaos filtré.',
    c18_bh_blizzard: 'Remerii est seule. Engage le Gardien sans épuiser le Blizzard.',
    c18_bh_sync: 'Réflexe : accorde Hylee au souffle de Remerii avant la fin de la barre.',
    c18_bh_dragon: 'Le dragon coûte du Flux d’Arcane. Repousse Bhaal ou ménage Remerii.',
  };
  // Ce que fait chaque choix (clé : flag:valeur). S04 garde sa lecture (nature du geste, pas son issue) ;
  // S06, S07 et S08 affichent leur coût, comme sur une carte tactique.
  const NOTE = {
    's04M1:good': 'Plonger au centre des flammes', 's04M1:mid': 'Attaque à distance, sans s’engager', 's04M1:bad': 'Contourner par un bord',
    's04M2:good': 'Quitter le sol avant l’onde', 's04M2:mid': 'Reculer d’un pas', 's04M2:bad': 'Tenir sur place et encaisser',
    's04M3:good': 'Viser la garde haute', 's04M3:parade': 'Parer, puis contre-attaquer', 's04M3:bad': 'Sphère à bout portant',
    's04M4:good': 'Reculer lentement, sans s’exposer', 's04M4:mid': 'Déplacer le combat', 's04M4:bad': 'Parade frontale, comme avant',
    's04M5:good': 'La retenir par la parole', 's04M5:mid': 'Frapper le premier', 's04M5:bad': 'Se fondre dans les cendres',
    's04Qte:ok': 'Avant la fin de la barre',
    's06Posture:tenir': 'Endurance −2, horde +1', 's06Posture:reculer': 'Endurance −1, horde +2, repère la veine', 's06Posture:charger': 'Endurance −6, tout ou rien',
    's06Plan:combattre': 'Endurance −3, horde +1', 's06Plan:courir': 'Endurance −1, horde +3', 's06Voute:ok': 'Avant la fin de la barre',
    's07Maitrise:lire': 'Contre-glyphe : emprise −2', 's07Maitrise:frapper': 'Emprise −1, Arcane −1', 's07Maitrise:attendre': 'Emprise +2, Arcane −2',
    's07Garde:esprit': 'Cacher un fil : Arcane +1', 's07Garde:regard': 'Tenir tête, sans riposte', 's07Garde:lacher': 'Arcane −2',
    's07Flux:accord': 'Avant la fin de la barre',
    's07Renversement:retenir': 'Coût 1 : emprise −4', 's07Renversement:mort': 'Coût 2 : emprise −5', 's07Renversement:tresse': 'Coût 3 : emprise −6', 's07Renversement:question': 'Sans coût : emprise −2',
    's08Gardien:rempart': 'Pression −1, Blizzard −2', 's08Gardien:assaut': 'Pression −2, Blizzard −3', 's08Gardien:tout': 'Pression −4, Blizzard −7',
    's08Sync:ok': 'Avant la fin de la barre',
    's08Dragon:portail': 'Pression −4, Blizzard −3, Flux −5', 's08Dragon:gorge': 'Pression −3, Blizzard −2, Flux −4', 's08Dragon:tenir': 'Pression −3, Blizzard +1, Flux −2',
  };
  const noteOf = (c) => { if (!c || !c.flags || c.note) return null; for (const [k, v] of Object.entries(c.flags)) { const n = NOTE[k + ':' + v]; if (n) return n; } return null; };
  const decorate = (list) => (Array.isArray(list) ? list.map((c) => { const n = noteOf(c); if (n) c.note = n; return c; }) : list);
  let decorated = false;
  const decorateAll = () => {
    if (decorated || typeof S === 'undefined') return; decorated = true;
    Object.values(S).forEach((sc) => {
      if (!sc || !sc.fduel || !DUELS[sc.fduel]) return;
      const dsc = Object.getOwnPropertyDescriptor(sc, 'choices');
      if (dsc && dsc.get) Object.defineProperty(sc, 'choices', { enumerable: true, configurable: true, get() { return decorate(dsc.get.call(sc)); } });
      else if (Array.isArray(sc.choices)) decorate(sc.choices);
    });
  };
  // Interludes : passages du roman entre deux écrans d’un même duel (calculés une fois sur le graphe des scènes).
  let INTER = null;
  const edges = (sc) => {
    const out = [];
    try { const n = sc.next; if (n) out.push(typeof n === 'function' ? n() : n); } catch {}
    let ch = []; try { ch = (typeof sc.choices === 'function' ? sc.choices() : sc.choices) || []; } catch {}
    ch.forEach((c) => c && c.next && out.push(c.next));
    if (sc.fqte && sc.fqte.fail) out.push(sc.fqte.fail);
    return out.filter((x) => typeof x === 'string' && S[x]);
  };
  const interludes = () => {
    if (INTER || typeof S === 'undefined') return INTER || {};
    INTER = {};
    Object.entries(S).forEach(([id0, s0]) => {
      if (!s0 || !s0.fduel || !DUELS[s0.fduel] || s0.fgameover) return;
      const d = s0.fduel; const step = s0.fstep || 0;
      // depuis chaque écran du duel, suivre les passages hors duel jusqu’au prochain écran du même duel
      const stack = edges(s0).map((x) => [x, [x]]); const seen = new Set();
      while (stack.length) {
        const [x, path] = stack.pop(); if (seen.has(x) || path.length > 40) continue; seen.add(x);
        const sx = S[x]; if (!sx) continue;
        if (sx.fduel === d && !sx.fgameover) { path.slice(0, -1).forEach((p) => { if (!S[p].fduel) INTER[p] = { d, step: Math.max(step, (INTER[p] && INTER[p].d === d && INTER[p].step) || 0) }; }); continue; }
        if (sx.fduel || sx.chapterEnd) continue;
        edges(sx).forEach((y) => stack.push([y, [...path, y]]));
      }
    });
    return INTER;
  };
  // Suite dynamique : une branche « next » calculée (withNext) n’est connue qu’au moment où on la prend.
  // Un passage atteint depuis un écran du duel (ou un interlude) et qui mène à un autre écran du même duel en est un.
  const interludeOf = (id, prevId) => {
    const I = interludes(); if (I[id]) return I[id];
    const ps = S[prevId]; const from = ps && ps.fduel && !ps.fgameover ? { d: ps.fduel, step: ps.fstep || 0 } : I[prevId];
    if (!from || !S[id] || S[id].fduel || S[id].chapterEnd) return null;
    const stack = [[id, 0]]; const seen = new Set();
    while (stack.length) {
      const [x, n] = stack.pop(); if (seen.has(x) || n > 40) continue; seen.add(x);
      const sx = S[x]; if (!sx) continue;
      if (x !== id && sx.fduel === from.d && !sx.fgameover) { I[id] = { d: from.d, step: from.step }; return I[id]; }
      if (x !== id && (sx.fduel || sx.chapterEnd)) continue;
      edges(sx).forEach((y) => stack.push([y, n + 1]));
    }
    return null;
  };
  const shortName = (g) => g.name.split(' · ')[0].replace(/ \(.*\)$/, '');
  // Nom compact pour la barre : « Pression de Bhaal » devient « Pression » (le porteur est déjà affiché devant).
  const compactName = (g) => { const n = shortName(g); const c = n.replace(/ (?:de (?:la |l’|l')?|d’|d')[^ ]+$/i, ''); return c || n; };
  const consequences = (sc) => {
    const d = DUELS[sc.fduel]; const step = sc.fstep || 0; if (!step && sc.fprev == null) return '';
    const v = calc(sc.fduel, step); const p = calc(sc.fduel, sc.fprev != null ? sc.fprev : step - 1);
    const out = d.gauges.filter((g) => (g.from == null || step >= g.from) && v[g.k] !== p[g.k]).map((g) => {
      const dv = v[g.k] - p[g.k]; const good = g.bad === 'up' ? dv < 0 : g.bad === 'down' ? dv > 0 : null;
      return `<span class="fdCq ${good === true ? 'bon' : good === false ? 'mal' : ''}">${g.who} · ${shortName(g)} <b>${dv > 0 ? '+' : '−'}${Math.abs(dv)}</b></span>`;
    });
    if (v.temps != null && p.temps != null && v.temps !== p.temps) out.push(`<span class="fdCq bon">Temps volé <b>+${v.temps - p.temps} s</b></span>`);
    return out.join(' ');
  };
  const rulesBtn = '<button type="button" class="fdRulesBtn" data-fdrules="1" title="Objectif et règles du duel" aria-label="Règles du duel">?</button>';
  // ───── HUD discret (v0.426) : barre fine en haut (jauges + ? + ▾), consigne sur une ligne, détails repliables ─────
  const MOREKEY = 'sylvinia_fd_hud_details';
  const detailsOuverts = () => { try { return (PF ? PF.pref.get(MOREKEY) : localStorage.getItem(MOREKEY)) === '1'; } catch { return false; } };
  const moreBtn = (open, has) => `<button type="button" class="fdMoreBtn" data-fdmore="1" aria-expanded="${open}" title="${open ? 'Replier les détails' : 'Déplier les détails' + (has ? ' (carte, liens, seuils)' : ' (seuils, effets)')}" aria-label="Détails du duel">${open ? '▴' : '▾'}</button>`;
  const wrapHud = (duel, bar, ligne, plus, qte, hasPanel, pause) => {
    const open = detailsOuverts();
    return `<style>${CSS}${GUIDE_CSS}${BAR_CSS}</style><div class="fdWrap${open ? ' fdOuvert' : ''}${pause ? ' fdWrapPause' : ''}${qte ? ' fdAvecQte' : ''}" data-duel="${duel}"><div class="fdBarre">${bar}<span class="fdBtns">${rulesBtn}${plus ? moreBtn(open, hasPanel) : ''}</span></div>${qte || ''}<div class="fdLigne">${ligne}</div>${plus ? `<div class="fdPlus">${plus}</div>` : ''}</div>`;
  };
  document.addEventListener('click', (e) => {
    const path = e.composedPath ? e.composedPath() : [e.target];
    const b = path.find((n) => n && n.dataset && n.dataset.fdmore); if (!b) return;
    const w = path.find((n) => n && n.classList && n.classList.contains('fdWrap')); if (!w || !w.querySelector('.fdPlus')) return;
    e.stopPropagation(); e.preventDefault();
    const open = !detailsOuverts();
    try { if (PF) PF.pref.set(MOREKEY, open ? '1' : '0'); else localStorage.setItem(MOREKEY, open ? '1' : '0'); } catch {}
    const R = window.BibliothequeAstrale && BibliothequeAstrale.racine;
    [document, R].forEach((root) => root && root.querySelectorAll && root.querySelectorAll('.fdWrap').forEach((x) => {
      x.classList.toggle('fdOuvert', open);
      x.querySelectorAll('.fdMoreBtn').forEach((m) => { m.textContent = open ? '▴' : '▾'; m.setAttribute('aria-expanded', String(open)); });
    }));
  }, true);
  const guideHtml = (sc, id) => {
    if (sc.fgameover) return `<div class="fdGuide fdGuideGo" data-fdmore="1"><span class="fdTurn"><b>Défaite :</b> ${RULES[sc.fduel] ? RULES[sc.fduel].lose : ''}</span></div>`;
    const t = TURN[id]; const cq = t ? '' : consequences(sc);
    const r = RULES[sc.fduel];
    const body = t ? `<b>Ce tour :</b> ${t}` : cq ? `<b>Conséquences :</b> ${cq}` : `<b>Objectif :</b> ${r ? r.obj : ''}`;
    return `<div class="fdGuide" data-fdmore="1" title="Toucher pour déplier les détails"><span class="fdTurn">${body}</span></div>`;
  };
  const pauseHtml = (d, step) => {
    const D = DUELS[d]; const v = calc(d, step);
    const boxes = D.gauges.filter((g) => g.from == null || step >= g.from).map((g) => `<div class="combatBox fd-${g.k}" title="${g.who} · ${g.name}"><div class="combatTop"><span><i class="fdWho">${D.whoOf ? D.whoOf(g, 1) : g.who}</i><span class="fdNom">${compactName(g)}</span></span><b>${v[g.k]}<small>/10</small></b></div><div class="combatTrack"><div class="combatFill" style="width:${v[g.k] * 10}%;--from:${v[g.k] * 10}%;background:${g.fill}"></div></div></div>`).join('');
    return wrapHud(d, `<div class="combatHud fdHud fdPause" data-duel="${d}" style="--fd-n:${D.gauges.filter((g) => g.from == null || step >= g.from).length}">${boxes}</div>`, `<div class="fdGuide fdGuidePause"><span class="fdTurn"><b>Duel en suspens :</b> ${D.title} reprend après ce passage.</span></div>`, '', '', false, true);
  };
  const GUIDE_CSS = `.fdGuide{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;padding:5px 6px 5px 10px;border-radius:9px;background:rgba(6,8,18,.42);border:1px solid rgba(255,230,170,.16);font-size:12.5px;line-height:1.3}
.fdGuide .fdTurn{min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:3px 8px}
.fdGuide .fdTurn>b{font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:#ffd98a;white-space:nowrap}
.fdGuideGo .fdTurn>b{color:#ff9a9a}
.fdGuidePause{opacity:.86}
.fdCq{white-space:nowrap;opacity:.95}.fdCq b{font-variant-numeric:tabular-nums}.fdCq.bon b{color:#9fe3a8}.fdCq.mal b{color:#ff8f8f}
.fdRulesBtn{flex:none;cursor:pointer;font:inherit;font-size:11px;font-weight:700;letter-spacing:.08em;color:#ffe7b0;background:rgba(255,215,140,.12);border:1px solid rgba(255,215,140,.38);border-radius:999px;padding:3px 10px;pointer-events:auto}
.fdRulesBtn:hover,.fdRulesBtn:focus-visible{background:rgba(255,215,140,.24);outline:none}
.fdPause{gap:8px!important}.fdPause .combatBox{padding:3px 8px 4px!important;background:rgba(6,8,18,.3)!important}.fdPause .combatTop{font-size:9.5px!important}.fdPause .combatTrack{height:5px!important;margin-top:2px!important}.fdPause .combatFill{animation:none!important}`;
  // Barre discrète (v0.426) : une rangée de jauges fines, les boutons ? et ▾, la consigne sur une ligne ; le reste est replié.
  const BAR_CSS = `.fdWrap{display:flex;flex-direction:column;gap:3px;min-width:0;font-size:12px}
.fdBarre{display:flex;align-items:center;gap:10px;min-width:0}
.fdWrap .fdBarre .fdHud{flex:1 1 auto;min-width:0;gap:14px!important;margin:0!important}
.fdWrap .fdBarre .fdHud .combatBox{background:none!important;border:0!important;border-radius:0!important;padding:0!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.fdWrap .fdBarre .fdHud .combatTop{display:flex;align-items:baseline;justify-content:space-between;gap:6px;font-size:10.5px!important;letter-spacing:.07em!important;line-height:1.1;text-transform:uppercase;text-shadow:0 1px 2px rgba(0,0,0,.9);font-family:inherit!important;font-style:normal!important}
.fdWrap .fdBarre .fdHud .combatTop>span:first-child{min-width:0;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis}
.fdWrap .fdBarre .fdHud .fdWho{display:inline!important;font-size:8.5px;letter-spacing:.14em;opacity:.6;margin:0 5px 0 0}
.fdWrap .fdBarre .fdHud .combatTop b{font-size:12px;white-space:nowrap;color:#fff3cf}
.fdWrap .fdBarre .fdHud .combatTop b small{font-size:8.5px;opacity:.55;margin-left:1px;font-weight:600}
.fdWrap .fdBarre .fdHud .combatTrack{height:4px!important;margin-top:3px!important;box-shadow:0 0 0 1px rgba(255,255,255,.08)}
.fdWrap .fdHud .fdWho s{display:none}
.fdBtns{flex:none;display:flex;gap:5px;align-items:center}
.fdWrap .fdRulesBtn,.fdMoreBtn{flex:none;width:24px;height:24px;padding:0!important;display:grid;place-items:center;border-radius:50%;font-family:inherit;font-weight:700;font-size:12px;line-height:1;letter-spacing:0!important;cursor:pointer;color:#ffe7b0;background:rgba(255,215,140,.10);border:1px solid rgba(255,215,140,.34);pointer-events:auto}
.fdMoreBtn:hover,.fdMoreBtn:focus-visible{background:rgba(255,215,140,.24);outline:none}
.fdLigne{display:flex;flex-direction:column;gap:2px;min-width:0}
.fdWrap .fdTac{margin:0;font-size:10.5px;gap:7px}
.fdWrap .fdTac .fdPhase{font-size:8.5px;padding:1px 6px}
.fdWrap .fdGuide{display:block;margin:0;padding:0;background:none;border:0;border-radius:0;font-size:11.5px;line-height:1.3;cursor:pointer;text-shadow:0 1px 2px rgba(0,0,0,.9)}
.fdWrap .fdGuide .fdTurn{display:block}
.fdWrap .fdGuide .fdTurn>b{display:inline;margin-right:7px;font-size:9px;letter-spacing:.16em}
.fdWrap .fdGuide .fdCq{margin-right:8px}
.fdWrap:not(.fdOuvert) .fdGuide .fdTurn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fdWrap:not(.fdOuvert) .fdOrder{display:none}
.fdPlus{display:none}
.fdWrap.fdOuvert .fdPlus{display:block;margin-top:3px;padding-top:5px;border-top:1px solid rgba(255,230,170,.14)}
.fdWrap .fdPlus>*:first-child{margin-top:0!important}
.fdWrap .fdQte{margin:2px 0 0;padding:3px 9px;gap:8px}
.fdWrap .fdQte .fdQteLab{font-size:10.5px}
.fdWrap .fdQte .fdQteTrack{height:5px}
.fdWrapPause{opacity:.82}
.fdWrapPause .fdGuide{cursor:default}
@media (max-height:600px){.fdWrap.fdAvecQte:not(.fdOuvert) .fdLigne{display:none}}
@media (max-width:900px) and (max-height:600px){.fdWrap .fdBarre .fdHud{gap:10px!important}.fdWrap .fdBarre .fdHud .combatTop{font-size:9.5px!important}.fdWrap .fdGuide{font-size:10.5px}.fdWrap .fdRulesBtn,.fdMoreBtn{width:22px;height:22px;font-size:11px}}`;
  // Panneau d’intro (règles) : bandeau incliné, objectif, règles en quatre lignes, condition de défaite.
  const PANEL_CSS = `.fdRegles{position:absolute;inset:0;z-index:40;display:none;align-items:center;justify-content:center;padding:4%;background:radial-gradient(ellipse at 50% 45%,rgba(4,6,14,.35),rgba(2,3,8,.72));pointer-events:auto}
.fdRegles.on{display:flex;animation:fdRgIn .35s ease both}
.fdRgCard{position:relative;width:min(620px,94%);max-height:92%;overflow:auto;padding:0 0 14px;background:rgba(10,12,24,.82);border:1px solid rgba(255,225,160,.28);border-radius:4px;box-shadow:0 18px 60px rgba(0,0,0,.6);backdrop-filter:blur(6px);color:#f3ead6;font-family:inherit;clip-path:polygon(0 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%)}
.fdRgBand{position:relative;margin:0 0 10px;padding:12px 22px 10px 26px;background:linear-gradient(100deg,var(--fd-acc,#b8322e) 0 72%,transparent 72.2%);clip-path:polygon(0 0,100% 0,96% 100%,0 100%)}
.fdRgBand small{display:block;font-size:10.5px;letter-spacing:.28em;text-transform:uppercase;opacity:.85}
.fdRgBand b{display:block;font-size:21px;letter-spacing:.04em;line-height:1.15;text-shadow:0 2px 0 rgba(0,0,0,.35)}
.fdRgObj{margin:4px 22px 8px;padding:8px 12px;border-left:3px solid var(--fd-acc,#b8322e);background:rgba(255,255,255,.05);font-size:15px;line-height:1.35}
.fdRgObj i{display:block;font-style:normal;font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:#ffd98a;margin-bottom:2px}
.fdRgList{list-style:none;margin:0 22px;padding:0;display:grid;gap:6px}
.fdRgList li{display:grid;grid-template-columns:26px 1fr;gap:8px;align-items:start;font-size:13.5px;line-height:1.35}
.fdRgList li span{display:grid;place-items:center;width:24px;height:24px;border-radius:3px;background:rgba(255,215,140,.12);border:1px solid rgba(255,215,140,.3);color:#ffd98a;font-size:13px;transform:skewX(-8deg)}
.fdRgList b{color:#fff3cf}
.fdRgLose{margin:10px 22px 0;font-size:12.5px;color:#ffb0a8}
.fdRgLose i{font-style:normal;font-weight:700;letter-spacing:.14em;text-transform:uppercase;font-size:10px;margin-right:6px}
.fdRgGo{display:block;margin:12px 22px 0 auto;cursor:pointer;font:inherit;font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:13px;color:#1a0d06;background:linear-gradient(90deg,#ffd98a,#ffb25a);border:0;padding:8px 22px;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.fdRgGo:focus-visible{outline:2px solid #fff;outline-offset:2px}
.fdRegles[data-duel=s04]{--fd-acc:#8f2a8c}.fdRegles[data-duel=s06]{--fd-acc:#9a6a1c}.fdRegles[data-duel=s07]{--fd-acc:#3b4fa8}.fdRegles[data-duel=s08]{--fd-acc:#3d86b0}
@media (max-height:600px){.fdRgBand b{font-size:17px}.fdRgObj{font-size:13px;margin:2px 18px 6px}.fdRgList{margin:0 18px;gap:4px}.fdRgList li{font-size:12px}.fdRgLose{margin:6px 18px 0;font-size:11.5px}.fdRgGo{margin-top:8px;padding:6px 18px}}
@media (prefers-reduced-motion:reduce){.fdRegles.on{animation:none}}
@keyframes fdRgIn{from{opacity:0}}`;
  const panelHost = () => fxHost();
  const reglesOuvertes = () => { const R = window.BibliothequeAstrale && BibliothequeAstrale.racine; return !!((R && R.querySelector && R.querySelector('.fdRegles.on')) || document.querySelector('#stage .fdRegles.on')); };
  const fermerRegles = () => {
    const R = window.BibliothequeAstrale && BibliothequeAstrale.racine;
    [document, R].forEach((root) => root && root.querySelectorAll && root.querySelectorAll('.fdRegles.on').forEach((x) => { x.classList.remove('on'); }));
  };
  const ouvrirRegles = (d, debut, essai = 0) => {
    const r = RULES[d]; const D = DUELS[d];
    // Interface Bibliothèque en cours de montage (chargement d’une sauvegarde) : attendre son écran de jeu.
    if (document.body.classList.contains('ui-biblio') && !jeu() && essai < 20) { setTimeout(() => ouvrirRegles(d, debut, essai + 1), 200); return; }
    const h = panelHost(); if (!r || !D || !h) return;
    injectRules(h);
    let el = h.querySelector(':scope > .fdRegles');
    if (!el) {
      el = document.createElement('div'); el.className = 'fdRegles'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
      el.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === el || (e.target.closest && e.target.closest('[data-fdgo]'))) fermerRegles(); });
      h.appendChild(el);
    }
    el.dataset.duel = d;
    el.innerHTML = `<div class="fdRgCard"><div class="fdRgBand"><small>${debut ? 'Duel · règles' : 'Rappel des règles'}</small><b>${D.title}</b></div>
      <p class="fdRgObj"><i>Objectif</i>${r.obj}</p><ul class="fdRgList">${r.rules.map(([ic, t]) => `<li><span aria-hidden="true">${ic}</span><p style="margin:0">${t}</p></li>`).join('')}</ul>
      <p class="fdRgLose"><i>Défaite</i>${r.lose}</p><button type="button" class="fdRgGo" data-fdgo="1">${debut ? 'Commencer ▸' : 'Reprendre ▸'}</button></div>`;
    el.classList.add('on');
    setTimeout(() => { try { el.querySelector('[data-fdgo]').focus({ preventScroll: true }); } catch {} }, 60);
  };
  const injectRules = (h) => {
    const root = h.getRootNode ? h.getRootNode() : document; const host = root === document ? document.head : root;
    if (host.querySelector && host.querySelector('style[data-fd-regles]')) return;
    const st = document.createElement('style'); st.dataset.fdRegles = '1'; st.textContent = PANEL_CSS; host.appendChild(st);
  };
  document.addEventListener('click', (e) => {
    const path = e.composedPath ? e.composedPath() : [e.target];
    const b = path.find((n) => n && n.dataset && n.dataset.fdrules); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    const sc = typeof S !== 'undefined' && S[state.scene]; const it = sc && !sc.fduel ? interludes()[state.scene] : null;
    const d = (sc && sc.fduel) || (it && it.d); if (d) ouvrirRegles(d, false);
  }, true);
  document.addEventListener('keydown', (e) => {
    if (!reglesOuvertes()) return;
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); fermerRegles(); }
    else if (!['Tab'].includes(e.key)) e.stopImmediatePropagation();
  }, true);
  let reglesVues = '';


  // ───── Session de combat persistante (v0.441 · Souffle de la Bataille) ─────
  // Un duel n’est plus une suite d’écrans fduel entrecoupés de retours au VN.
  // Entrée unique, état tenu, sorties explicites. Les parenthèses (souvenir, pacte)
  // gèlent le chrono et peuvent retirer le HUD, sans détruire la session.
  const SESSION = {
    s04: { enter: 'c17_duel_intro', exit: ['c17_duel_bilan', 'c17_trois', 'c17_fin', 'c17_gameover_a', 'c17_gameover_b'],
      paren: [], through: ['c17_duel_bilan'] },
    s06: { enter: 'c18_dp_crevasse', exit: ['c18_remerii_draven', 'c18_dp_adieu', 'c18_s06_fin', 'c18_dp_gameover_horde', 'c18_dp_gameover_voute'],
      paren: ['c18_pere', 'c18_pere_2', 'c18_pere_3', 'c18_dp_lineva', 'c18_je_rentre', 'c18_je_rentre_2', 'c18_dp_echo'] },
    s07: { enter: 'c18_ip_maitrise', exit: ['c18_chute_alamma', 'c18_avant_le_saut', 'c18_saut', 'c18_s07_fin', 'c18_ip_gameover_brisee', 'c18_ip_gameover_chaos'],
      paren: ['c18_pacte_valurn', 'c18_pacte_valurn_2', 'c18_pacte_valurn_3', 'c18_pacte_valurn_4', 'c18_pacte_valurn_5', 'c18_pacte_valurn_6'] },
    s08: { enter: 'c18_bh_blizzard', exit: ['c18_remerii_tombe', 'c18_bh_gameover_blizzard', 'c18_bh_gameover_bhaal', 'c18_bh_gameover_sync'],
      paren: ['c18_souvenir_lien', 'c18_source', 'c18_source_2', 'c18_source_3', 'c18_source_4', 'c18_nebuleuse', 'c18_nebuleuse_2', 'c18_nebuleuse_3'] },
  };
  const sessionOf = (id) => {
    if (!id || typeof S === 'undefined' || !S[id]) return null;
    const sc = S[id];
    if (sc.fsession && SESSION[sc.fsession]) {
      const spec = SESSION[sc.fsession];
      const paren = !!(sc.fparen || (spec.paren && spec.paren.some((p) => id === p || id.startsWith(p + '_'))));
      return { id: sc.fsession, paren, exit: !!(sc.fgameover || (spec.exit || []).includes(id)), sc };
    }
    return null;
  };
  const walkIds = (start, stop) => {
    const out = []; const seen = new Set(); const q = [start];
    const stops = new Set(stop || []);
    while (q.length) {
      const id = q.shift(); if (!id || seen.has(id) || !S[id]) continue; seen.add(id); out.push(id);
      if (stops.has(id)) continue;
      const sc = S[id];
      const nx = [];
      if (sc.next) nx.push(typeof sc.next === 'string' ? sc.next : null);
      (sc.choices || []).forEach((c) => nx.push(c.next));
      if (sc.fqte && sc.fqte.fail) nx.push(sc.fqte.fail);
      nx.filter((x) => x && x !== 'menu' && !String(x).startsWith('__')).forEach((x) => q.push(x));
    }
    return out;
  };
  const lastOf = (re) => Object.keys(S).filter((k) => re.test(k)).sort((a, b) => {
    const na = +(a.match(/_(\d+)$/) || [0, 0])[1];
    const nb = +(b.match(/_(\d+)$/) || [0, 0])[1];
    if (na !== nb) return na - nb;
    return a < b ? -1 : a > b ? 1 : 0;
  }).pop();
  const retargetChoices = (fromId, okId, qteId) => {
    const src = S[fromId]; if (!src || !okId || !qteId) return;
    const patch = (list) => (list || []).map((c) => {
      if (!c) return c;
      if (c.next === okId || c.next === qteId) return Object.assign({}, c, { next: qteId });
      return c;
    });
    const desc = Object.getOwnPropertyDescriptor(src, 'choices');
    if (desc && typeof desc.get === 'function') {
      const g = desc.get;
      Object.defineProperty(src, 'choices', { configurable: true, enumerable: true, get() { return patch(g.call(this)); } });
    } else if (Array.isArray(src.choices)) {
      src.choices.forEach((c) => { if (c && (c.next === okId)) c.next = qteId; });
    }
  };
  const retargetNext = (src, okId, qteId, spec) => {
    const desc = Object.getOwnPropertyDescriptor(src, 'next');
    if (desc && typeof desc.get === 'function') {
      const g = desc.get;
      Object.defineProperty(src, 'next', {
        configurable: true, enumerable: true,
        get() {
          const n = g.call(this);
          if (!n || n === qteId) return n;
          if (String(n).includes('gameover')) return n;
          if (n === okId || spec.force) return qteId;
          return n;
        },
      });
      return true;
    }
    if (src.next === okId || spec.force) { src.next = qteId; return true; }
    return false;
  };
  const injectQte = (fromId, qteId, okId, spec) => {
    const src = S[fromId]; if (!src) return;
    if (src.fqte && !spec.force) return;
    if (S[qteId]) { if (!spec.keepChoiceNext) retargetChoices(fromId, okId, qteId); return; }
    const nexts = new Set();
    if (src.choices && !spec.keepChoiceNext) { retargetChoices(fromId, okId, qteId); nexts.add(okId); }
    else if (!src.choices) {
      if (retargetNext(src, okId, qteId, spec)) nexts.add(okId);
    }
    if (!nexts.size && spec.force) { retargetNext(src, okId, qteId, spec); nexts.add(okId); }
    if (!nexts.size) return;
    S[qteId] = {
      ...src,
      sub: spec.sub || src.sub,
      text: spec.text || 'La fenêtre est courte. Agis maintenant.',
      next: okId,
      choices: [{ label: spec.label || '⚡ Exécuter', next: okId, flags: spec.okFlags || {}, best: true }],
      fduel: spec.duel || src.fduel, fstep: src.fstep || spec.step || 0, fsession: spec.duel || src.fsession || src.fduel,
      fqte: { label: spec.qteLabel || 'Réflexe', ms: spec.ms || 4200, fail: spec.fail || okId, failFlags: spec.failFlags || {}, okFlags: spec.okFlags || {} },
      fintro: false, hideChars: !!src.hideChars, music: src.music, bg: src.bg, chars: src.chars || [],
    };
    if (spec.mode === 'wait') {
      S[qteId].fqte = { mode: 'wait', label: spec.qteLabel || 'Attends la fenêtre', openLabel: spec.openLabel || 'Maintenant · laisse-la venir',
        arm: spec.arm || 2600, window: spec.window || 3000, fail: spec.fail, early: spec.early || spec.fail,
        failFlags: spec.failFlags || {}, earlyFlags: spec.earlyFlags || spec.failFlags || {}, okFlags: spec.okFlags || {}, ok: okId };
    }
  };
  const enhanceSessions = () => {
    if (typeof S === 'undefined' || enhanceSessions.done) return;
    enhanceSessions.done = true;
    Object.entries(SESSION).forEach(([duel, spec]) => {
      const ids = walkIds(spec.enter, spec.exit);
      ids.forEach((id) => {
        const sc = S[id]; if (!sc) return;
        if (!sc.fduel && !sc.chapterEnd && !(spec.exit || []).includes(id)) sc.fsession = duel;
        else if (sc.fduel === duel) sc.fsession = duel;
        if ((spec.paren || []).some((p) => id === p || id.startsWith(p + '_'))) sc.fparen = true;
      });
    });
    // Respiration musicale (même clé, pas de relance).
    const breath = (ids) => ids.forEach((id) => { if (S[id]) S[id].mfade = 'breath'; });
    Object.keys(S).forEach((id) => {
      if (/^c17_je_reviendrai|^c17_choix_adieu$|^c17_adieu_/.test(id)) S[id].mfade = 'breath';
      if (id === 'c17_trois' || id === 'c18_avant_le_saut') { S[id].mfade = 'cut'; S[id].mcut = 2800; }

      if (/^c17_fermer|^c17_double_jeu|^c17_signal|^c17_loyalistes/.test(id)) S[id].mfade = 'breath';
      if (S[id].music === 'music_silence') S[id].mfade = 'out';
    });
    // QTE d’exécution après chaque manche existante (un choix n’est pas une manche complète).
    const softFail = (key, mid) => ({ [key]: 'fail' });
    injectQte('c17_m1', 'c17_m1_qte', 'c17_m1_r', { duel: 's04', sub: 'Manche I · Exécution', qteLabel: 'Traverse le mur', label: '⚡ Passer le mur', failFlags: { s04Q1: 'fail' }, okFlags: { s04Q1: 'ok' }, ms: 4000 });
    injectQte('c17_m2', 'c17_m2_qte', 'c17_m2_r', { duel: 's04', sub: 'Manche II · Exécution', qteLabel: 'Quitte le sol', label: '⚡ Bondir', failFlags: { s04Q2: 'fail' }, okFlags: { s04Q2: 'ok' }, ms: 3800 });
    injectQte('c17_m3', 'c17_m3_qte', 'c17_m3_r', { duel: 's04', sub: 'Manche III · Exécution', qteLabel: 'Frappe la garde', label: '⚡ Frapper', failFlags: { s04Q3: 'fail' }, okFlags: { s04Q3: 'ok' }, ms: 3800 });
    injectQte('c17_m4', 'c17_m4_qte', 'c17_m4_r', { duel: 's04', sub: 'Manche IV · Exécution', qteLabel: 'Cède sans tomber', label: '⚡ Reculer juste', failFlags: { s04Q4: 'fail' }, okFlags: { s04Q4: 'ok' }, ms: 3600 });
    injectQte('c17_m5', 'c17_m5_qte', 'c17_m5_r', { duel: 's04', sub: 'Manche V · Exécution', qteLabel: 'Encore une fenêtre', label: '⚡ Tenir', failFlags: { s04Q5: 'fail' }, okFlags: { s04Q5: 'ok' }, ms: 3400 });
    // Manches additionnelles autour du texte déjà présent (sans le tronquer).
    if (S.c17_mur_de_feu_2) injectQte('c17_mur_de_feu_2', 'c17_m0_qte', S.c17_mur_de_feu_2.next, { duel: 's04', force: true, sub: 'Premier choc', qteLabel: 'Le mur arrive', label: '⚡ Encaisser le premier choc', failFlags: { s04Q0: 'fail' }, okFlags: { s04Q0: 'ok' }, ms: 4000, text: 'Le mur de feu est déjà là. Valurn n’a qu’un souffle pour poser sa garde.' });
    else if (S.c17_mur_de_feu) injectQte('c17_mur_de_feu', 'c17_m0_qte', S.c17_mur_de_feu.next, { duel: 's04', force: true, sub: 'Premier choc', qteLabel: 'Le mur arrive', label: '⚡ Encaisser le premier choc', failFlags: { s04Q0: 'fail' }, okFlags: { s04Q0: 'ok' }, ms: 4000, text: 'Le mur de feu est déjà là. Valurn n’a qu’un souffle pour poser sa garde.' });
    const lastTu = lastOf(/^c17_tu_sais(_\d+)?$/);
    if (lastTu && S[lastTu]) injectQte(lastTu, 'c17_feinte_qte', S[lastTu].next, { duel: 's04', force: true, sub: 'Feinte', qteLabel: 'Lis la feinte', label: '⚡ Déjouer la feinte', failFlags: { s04QF: 'fail' }, okFlags: { s04QF: 'ok' }, ms: 3600, text: 'Elle change d’appui. La feinte est courte : il doit la lire maintenant.' });
    const lastPq = lastOf(/^c17_pourquoi(_\d+)?$/);
    if (lastPq && S[lastPq]) injectQte(lastPq, 'c17_garde_qte', S[lastPq].next, { duel: 's04', force: true, sub: 'La garde se ferme', qteLabel: 'Riposte', label: '⚡ Riposter', failFlags: { s04QG: 'fail' }, okFlags: { s04QG: 'ok' }, ms: 3500, text: 'La question n’arrête pas le fer. Il doit riposter avant que la garde se referme.' });
    const lastCede = lastOf(/^c17_cede(_\d+)?$/);
    if (lastCede && S[lastCede]) injectQte(lastCede, 'c17_survie_qte', S[lastCede].next, { duel: 's04', force: true, sub: 'Survie', qteLabel: 'Esquive', label: '⚡ Esquiver le choc', failFlags: { s04QS: 'fail' }, okFlags: { s04QS: 'ok' }, ms: 3200, text: 'La puissance révélée ne laisse plus de place à l’échange égal. Il esquive, ou il tombe.' });
    const lastBrise = lastOf(/^c17_brise(_\d+)?$/);
    if (lastBrise && S[lastBrise] && S[lastBrise].next === 'c17_duel_bilan') injectQte(lastBrise, 'c17_dernier_qte', 'c17_duel_bilan', { duel: 's04', force: true, sub: 'Dernier enchaînement', qteLabel: 'Le dernier souffle', label: '⚡ Lâcher le dernier coup', failFlags: { s04QL: 'fail' }, okFlags: { s04QL: 'ok' }, ms: 3000, text: 'Il n’a plus à gagner le combat. Seulement le temps qu’il reste.' });

    // S06 : vagues d’endurance (résistance, dégagement, défense) autour des manches déjà écrites.
    injectQte('c18_dp_crevasse', 'c18_dp_crevasse_qte', 'c18_dp_crevasse_r', { duel: 's06', sub: 'Tenir la crevasse', qteLabel: 'Résiste à la vague', label: '⚡ Tenir la ligne', failFlags: { s06Q1: 'fail' }, okFlags: { s06Q1: 'ok' }, ms: 4000, text: 'La première vague déferle. Draven doit tenir la crevasse, maintenant.' });
    if (S.c18_dp_crevasse_r) injectQte('c18_dp_crevasse_r', 'c18_dp_repousser_qte', S.c18_dp_crevasse_r.next, { duel: 's06', force: true, sub: 'Repousser l’assaut', qteLabel: 'Dégage', label: '⚡ Dégager la horde', failFlags: { s06Q2: 'fail' }, okFlags: { s06Q2: 'ok' }, ms: 3800, text: 'Un espace se crée. Il a une seconde pour le frapper, avant que la pression ne le referme.' });
    injectQte('c18_dp_grotte', 'c18_dp_grotte_qte', 'c18_dp_grotte_r', { duel: 's06', sub: 'Dans la grotte', qteLabel: 'Défends l’entrée', label: '⚡ Bloquer l’entrée', failFlags: { s06Q3: 'fail' }, okFlags: { s06Q3: 'ok' }, ms: 3800, text: 'La grotte n’est un abri que s’il en tient l’entrée.' });
    if (S.c18_grotte) injectQte('c18_grotte', 'c18_dp_posture_qte', S.c18_grotte.next, { duel: 's06', force: true, sub: 'Reprendre la posture', qteLabel: 'Les morts frappent', label: '⚡ Éviter et contrer', failFlags: { s06Q4: 'fail' }, okFlags: { s06Q4: 'ok' }, ms: 3800, text: 'Les morts frappent les premiers. Il n’a qu’un souffle pour éviter, contrer, frapper.' });
    if (S.c18_temporise) injectQte('c18_temporise', 'c18_dp_tenir_qte', S.c18_temporise.next, { duel: 's06', force: true, sub: 'Préparer l’effondrement', qteLabel: 'Tiens encore', label: '⚡ Tenir encore un instant', failFlags: { s06Q5: 'fail' }, okFlags: { s06Q5: 'ok' }, ms: 4000, text: 'Il les laisse s’accumuler. Ses coups se font lourds. Il doit tenir, le temps d’ouvrir la voie vers la veine.' });
    // la voûte a déjà son QTE (c18_dp_voute)

    // S07 : lecture, résistance, tressage — QTE d’exécution et de stabilisation.
    injectQte('c18_ip_maitrise', 'c18_ip_maitrise_qte', 'c18_ip_maitrise_r', { duel: 's07', sub: 'Signature', qteLabel: 'Lis la signature', label: '⚡ Saisir la signature', failFlags: { s07Q1: 'fail' }, okFlags: { s07Q1: 'ok' }, ms: 4000, text: 'La signature d’Alamma s’écrit déjà dans son Arcane. Elle doit la lire avant qu’elle ne s’imprime.' });
    injectQte('c18_ip_domination', 'c18_ip_domination_qte', 'c18_ip_domination_r', { duel: 's07', sub: 'Résistance', qteLabel: 'Résiste à l’emprise', label: '⚡ Tenir son esprit', failFlags: { s07Q2: 'fail' }, okFlags: { s07Q2: 'ok' }, ms: 3600, text: 'L’emprise serre. Un fil d’Arcane peut encore tenir, s’il est saisi à temps.' });
    injectQte('c18_ip_flux', 'c18_ip_flux_qte', 'c18_ip_flux_r', { duel: 's07', sub: 'Stabilisation', qteLabel: 'Stabilise le flux', label: '⚡ Dose le flux', failFlags: { s07Q3: 'fail' }, okFlags: { s07Q3: 'ok' }, ms: 4000, text: 'Le fragment de Valurn arrive, trop vite, trop fort. Elle doit le doser, pas l’avaler.' });
    injectQte('c18_ip_renversement', 'c18_ip_renversement_qte', 'c18_ip_renversement_r', { duel: 's07', sub: 'Tressage', qteLabel: 'Tresse les trois forces', label: '⚡ Tresser Ombre, Chaos et Mort', failFlags: { s07Q4: 'fail' }, okFlags: { s07Q4: 'ok' }, ms: 3800, text: 'Ombre, Chaos et Mort. Le tressage ne pardonne pas la précipitation, ni l’hésitation trop longue.' });
    const lastAtt = lastOf(/^c18_attaque(_\d+)?$/);
    if (lastAtt) injectQte(lastAtt, 'c18_attaque_qte', S[lastAtt].next, { duel: 's07', force: true, sub: 'Riposte', qteLabel: 'Frappe', label: '⚡ Lancer la riposte', failFlags: { s07Q5: 'fail' }, okFlags: { s07Q5: 'ok' }, ms: 3600, text: 'Elle attaque. Le geste doit partir avant que l’emprise ne lui referme les mains.' });
    const lastTf = lastOf(/^c18_trois_forces(_\d+)?$/);
    if (lastTf) injectQte(lastTf, 'c18_forces_qte', S[lastTf].next, { duel: 's07', force: true, sub: 'Maîtrise', qteLabel: 'Tient les trois fils', label: '⚡ Maintenir le tressage', failFlags: { s07Q6: 'fail' }, okFlags: { s07Q6: 'ok' }, ms: 3600, text: 'Les trois forces tirent chacune de leur côté. Elle doit les tenir ensemble un instant encore.' });
    const lastGenoux = lastOf(/^c18_a_genoux(_\d+)?$/);
    if (lastGenoux) injectQte(lastGenoux, 'c18_etreinte_qte', S[lastGenoux].next, { duel: 's07', force: true, sub: 'Se relever', qteLabel: 'Reprend pied', label: '⚡ Se relever', failFlags: { s07Q7: 'fail' }, okFlags: { s07Q7: 'ok' }, ms: 3800, text: 'Le fragment pulse en elle. Ses doigts se crispent contre la terre. Son dos doit se redresser, maintenant.' });

    // S08 : plusieurs manches véritables avant la rupture, puis QTE d’attente d’Hylee.
    injectQte('c18_bh_blizzard', 'c18_bh_blizzard_qte', 'c18_bh_blizzard_r', { duel: 's08', sub: 'Le Gardien', qteLabel: 'Dose le Blizzard', label: '⚡ Tenir le Gardien', failFlags: { s08Q1: 'fail' }, okFlags: { s08Q1: 'ok' }, ms: 4000, text: 'Le Gardien de Givre n’existe que tant qu’elle le dose. Trop peu, il cède. Trop, la cicatrice la brûle.' });
    const lastSceau = lastOf(/^c18_sceau(_\d+)?$/);
    if (lastSceau) injectQte(lastSceau, 'c18_sceau_qte', S[lastSceau].next, { duel: 's08', force: true, sub: 'Le sceau', qteLabel: 'Le sceau s’éveille', label: '⚡ Contenir le sceau', failFlags: { s08Q2: 'fail' }, okFlags: { s08Q2: 'ok' }, ms: 3800, text: 'Le sceau gravé en elle se réveille avec la tempête. Elle doit le contenir sans éteindre le Blizzard.' });
    const lastMedig = lastOf(/^c18_medig(_\d+)?$/);
    if (lastMedig) injectQte(lastMedig, 'c18_medig_qte', S[lastMedig].next, { duel: 's08', force: true, sub: 'Pression de Bhaal', qteLabel: 'La pression avance', label: '⚡ Reprendre la ligne', failFlags: { s08Q3: 'fail' }, okFlags: { s08Q3: 'ok' }, ms: 3600, text: 'Bhaal pèse déjà sur la ligne. Une faille, et le Blizzard s’ouvre comme une porte.' });
    // « Laisse-la venir à toi » : QTE d’attente, pas de vitesse.
    if (S.c18_choix_arcane) {
      const ok = 'c18_bh_sync';
      injectQte('c18_choix_arcane', 'c18_arcane_wait', 'c18_bh_sync', { duel: 's08', force: true, keepChoiceNext: true, mode: 'wait', sub: 'Laisse-la venir à toi',
        qteLabel: 'Attends la fenêtre', openLabel: 'Maintenant · laisse-la venir', label: 'Laisse-la venir', btn: 'Laisse-la venir',
        arm: 2800, window: 3000, fail: 'c18_arcane_brule', early: 'c18_arcane_brule',
        earlyFlags: { s08Brulure: true, s08ArcaneWait: 'early' }, failFlags: { s08Brulure: true, s08ArcaneWait: 'late' }, okFlags: { s08ArcaneWait: 'ok', s08Arcane: 'accueillie' },
        text: 'Le souvenir de la Source n’est plus seulement un souvenir. L’Arcane vient, à sa guise. La précipitation la brûle.' });
      // Le choix « La laisser venir » mène à la fenêtre d’attente ; l’autre garde le brûlis existant.
      (S.c18_choix_arcane.choices || []).forEach((c) => {
        if (/laisser|venir|accueillie/i.test(c.label) || c.flags && c.flags.s08Arcane === 'accueillie') c.next = 'c18_arcane_wait';
      });
    }
    injectQte('c18_bh_dragon', 'c18_bh_dragon_qte', 'c18_bh_dragon_r', { duel: 's08', sub: 'Le dragon', qteLabel: 'Tient le dragon', label: '⚡ Maintenir le dragon de glace', failFlags: { s08Q4: 'fail' }, okFlags: { s08Q4: 'ok' }, ms: 3600, text: 'Le dragon de glace n’existe que tant qu’elles le tiennent ensemble.' });
    if (S.c18_bh_blizzard_r) injectQte('c18_bh_blizzard_r', 'c18_bh_avant_tour_qte', 'c18_sceau', { duel: 's08', force: true, sub: 'Avant la fin du tour', qteLabel: 'Il frappe déjà', label: '⚡ Encaisser le coup', failFlags: { s08Q5: 'fail' }, okFlags: { s08Q5: 'ok' }, ms: 3400, text: 'Bhaal frappe avant la fin du tour. Le Gardien tient encore, mais seulement si elle encaisse maintenant.' });
    const lastConduit = lastOf(/^c18_conduit(_\d+)?$/);
    if (lastConduit) injectQte(lastConduit, 'c18_bh_conduit_qte', S[lastConduit].next, { duel: 's08', force: true, sub: 'Le conduit', qteLabel: 'Transmets tout', label: '⚡ Transmettre l’Arcane', failFlags: { s08Q6: 'fail' }, okFlags: { s08Q6: 'ok' }, ms: 3600, text: 'Elle devient un conduit. Il faut tout transmettre à Remerii, sans retenir, sans se briser.' });
    const lastDrag = lastOf(/^c18_dragon(_\d+)?$/);
    if (lastDrag) injectQte(lastDrag, 'c18_bh_charge_qte', S[lastDrag].next, { duel: 's08', force: true, sub: 'Le choc des colosses', qteLabel: 'Tiens la charge', label: '⚡ Maintenir la charge', failFlags: { s08Q7: 'fail' }, okFlags: { s08Q7: 'ok' }, ms: 3600, text: 'Le dragon recule, puis revient à la charge. Elles doivent le tenir ensemble, contre les flammes de Bhaal.' });
    const lastVal = lastOf(/^c18_valurn_renvoi(_\d+)?$/);
    if (lastVal) injectQte(lastVal, 'c18_bh_portail_qte', S[lastVal].next, { duel: 's08', force: true, sub: 'Le portail vacille', qteLabel: 'L’onde de choc', label: '⚡ Affaiblir le portail', failFlags: { s08Q8: 'fail' }, okFlags: { s08Q8: 'ok' }, ms: 3400, text: 'L’onde de choc de sa chute secoue l’air. Le portail tressaille. Un dernier élan peut encore l’affaiblir.' });


    // Coûts des QTE (sans décaler les manches déjà chiffrées).
    if (DUELS.s04) DUELS.s04.qteExtra = [
      { key: 's04Q0', map: { ok: { amanea: -1 }, fail: { valurn: -1 } } },
      { key: 's04Q1', map: { ok: { amanea: -1 }, fail: { valurn: -2 } } },
      { key: 's04Q2', map: { ok: { amanea: -1 }, fail: { valurn: -2 } } },
      { key: 's04Q3', map: { ok: { amanea: -1 }, fail: { valurn: -2 } } },
      { key: 's04Q4', map: { ok: { temps: 1 }, fail: { valurn: -2 } } },
      { key: 's04Q5', map: { ok: { temps: 1 }, fail: { valurn: -2 } } },
      { key: 's04QF', map: { ok: { amanea: -1 }, fail: { valurn: -1 } } },
      { key: 's04QG', map: { ok: { amanea: -1 }, fail: { valurn: -1 } } },
      { key: 's04QS', map: { ok: { temps: 1, valurn: -1 }, fail: { valurn: -3 } } },
      { key: 's04QL', map: { ok: { temps: 1 }, fail: { valurn: -2 } } },
    ];
    if (DUELS.s06) DUELS.s06.qteExtra = [
      { key: 's06Q1', map: { ok: {}, fail: {} } },
      { key: 's06Q2', map: { ok: {}, fail: {} } },
      { key: 's06Q3', map: { ok: {}, fail: {} } },
      { key: 's06Q4', map: { ok: {}, fail: {} } },
      { key: 's06Q5', map: { ok: {}, fail: {} } },
    ];
    // Pression / endurance : lire la structure s06 pour brancher des deltas sûrs plus bas si les clés existent.
    const g6 = (DUELS.s06 && DUELS.s06.gauges) || [];
    const names = g6.map((g) => g.k);
    const bump = (id, ok, fail) => { const ev = (DUELS.s06.qteExtra || []).find((e) => e.key === id); if (ev) ev.map = { ok, fail }; };
    if (names.includes('endurance') || names.includes('horde') || names.includes('pression')) {
      const end = names.includes('endurance') ? 'endurance' : (names.includes('postaure') ? 'posture' : names[0]);
      const pr = names.includes('horde') ? 'horde' : (names.includes('pression') ? 'pression' : names[Math.min(1, names.length-1)]);
      bump('s06Q1', { [pr]: -1 }, { [end]: -2, [pr]: 1 });
      bump('s06Q2', { [pr]: -1 }, { [end]: -2, [pr]: 1 });
      bump('s06Q3', { [pr]: -1 }, { [end]: -2, [pr]: 1 });
      bump('s06Q4', { [end]: 1 }, { [end]: -2, [pr]: 1 });
      bump('s06Q5', { [pr]: -1 }, { [end]: -2, [pr]: 1 });
    }
    if (DUELS.s07) DUELS.s07.qteExtra = [
      { key: 's07Q1', map: { ok: {}, fail: {} } },
      { key: 's07Q2', map: { ok: {}, fail: {} } },
      { key: 's07Q3', map: { ok: {}, fail: {} } },
      { key: 's07Q4', map: { ok: {}, fail: {} } },
      { key: 's07Q5', map: { ok: {}, fail: {} } },
      { key: 's07Q6', map: { ok: {}, fail: {} } },
      { key: 's07Q7', map: { ok: {}, fail: {} } },
    ];
    const g7 = (DUELS.s07 && DUELS.s07.gauges) || [];
    const n7 = g7.map((g) => g.k);
    const set7 = (id, ok, fail) => { const ev = (DUELS.s07.qteExtra || []).find((e) => e.key === id); if (ev) ev.map = { ok, fail }; };
    if (n7.includes('arcane') || n7.includes('emprise')) {
      const ar = n7.includes('arcane') ? 'arcane' : n7[0];
      const em = n7.includes('emprise') ? 'emprise' : n7[Math.min(1, n7.length-1)];
      set7('s07Q1', { [em]: -1 }, { [ar]: -2 });
      set7('s07Q2', { [ar]: 1 }, { [ar]: -2, [em]: 1 });
      set7('s07Q3', { [ar]: 1 }, { [ar]: -2 });
      set7('s07Q4', { [em]: -2 }, { [ar]: -2, [em]: 1 });
      set7('s07Q5', { [em]: -1 }, { [ar]: -1 });
      set7('s07Q6', { [em]: -1 }, { [ar]: -2 });
      set7('s07Q7', { [ar]: 1 }, { [ar]: -2 });
    }
    if (DUELS.s08) DUELS.s08.qteExtra = [
      { key: 's08Q1', map: { ok: {}, fail: {} } },
      { key: 's08Q2', map: { ok: {}, fail: {} } },
      { key: 's08Q3', map: { ok: {}, fail: {} } },
      { key: 's08Q4', map: { ok: {}, fail: {} } },
      { key: 's08Q5', map: { ok: {}, fail: {} } },
      { key: 's08Q6', map: { ok: {}, fail: {} } },
      { key: 's08Q7', map: { ok: {}, fail: {} } },
      { key: 's08Q8', map: { ok: {}, fail: {} } },
    ];
    const g8 = (DUELS.s08 && DUELS.s08.gauges) || [];
    const n8 = g8.map((g) => g.k);
    const set8 = (id, ok, fail) => { const ev = (DUELS.s08.qteExtra || []).find((e) => e.key === id); if (ev) ev.map = { ok, fail }; };
    if (n8.includes('blizzard') || n8.includes('pression') || n8.includes('flux')) {
      const bl = n8.includes('blizzard') ? 'blizzard' : n8[0];
      const pr = n8.includes('pression') ? 'pression' : (n8.includes('bhaal') ? 'bhaal' : n8[Math.min(1, n8.length-1)]);
      set8('s08Q1', { [bl]: 1 }, { [bl]: -2 });
      set8('s08Q2', { [bl]: -1 }, { [bl]: -3 });
      set8('s08Q3', { [pr]: -1 }, { [pr]: 2, [bl]: -2 });
      set8('s08Q4', { [bl]: 1 }, { [bl]: -2 });
      set8('s08Q5', { [bl]: 1 }, { [bl]: -2, [pr]: 1 });
      set8('s08Q6', { flux: 1 }, { flux: -2 });
      set8('s08Q7', { [pr]: -1 }, { [bl]: -2 });
      set8('s08Q8', { [pr]: -1 }, { [pr]: 1 });
    }
  };

  const bhaalPhase = (id) => {
    if (/^c18_souvenirs|^c18_source|^c18_nebuleuse/.test(id)) return 0;
    if (/^c18_choix_arcane|^c18_arcane_|^c18_bh_sync/.test(id)) return 4;
    if (/^c18_conduit|^c18_dragon|^c18_bh_dragon|^c18_valurn_renvoi|^c18_bh_fin/.test(id)) return 5;
    if (/^c18_bh_blizzard$|^c18_bh_blizzard_qte$|^c18_gardien/.test(id)) return 1;
    if (/^c18_bh_blizzard_r|^c18_sceau|^c18_medig/.test(id)) return 2;
    if (/^c18_choix_hylee|^c18_reponse_hylee|^c18_souvenir_lien|^c18_bh_/.test(id)) return 3;
    return 0;
  };
  /* ───── Bhaal : brisage du 4e mur ─────
     La scène visible vit dans le shadow DOM de la Bibliothèque astrale (jeu()) ; #stage n’est visible que pendant un QTE (ba-passe).
     Tout est en translate / rotate / scale / opacity (WAAPI) : pas de reflow, et le sceau du QTE n’est jamais déplacé. */
  const BLOW_ON_ENTER = /^(c18_bh_blizzard_r|c18_bh_avant_tour_qte|c18_sceau|c18_sceau_3|c18_medig_qte|c18_dragon_5|c18_bh_dragon_r|c18_valurn_renvoi|c18_arcane_brule|c18_bh_gameover_(?:blizzard|bhaal|sync))$/;
  const BLOW_MID_QTE = /^(c18_bh_blizzard_qte|c18_sceau_qte|c18_bh_charge_qte|c18_bh_dragon_qte)$/;
  const FDB_AMP = { 1: 0.9, 2: 1.5, 3: 2.3, 4: 1.1, 5: 2.6 };
  const FDB_PUSH = { 1: 0.3, 2: 0.8, 3: 1, 4: 0.4, 5: 1 };
  let fdbAnims = [], fdbPeekT = 0, fdbBlowT = 0;
  const fdbPhase = (id) => { const sc = (typeof S !== 'undefined' && S[id]) || {}; if (sc.fgameover) return 0; return bhaalPhase(id); };
  const fdbCancel = () => { fdbAnims.forEach((a) => { try { a.cancel(); } catch (_e) {} }); fdbAnims = []; };
  const fdbOff = (j) => {
    j.classList.remove('fdb', 'peek', 'fdb-paused', 'fdb-snap', 'fdb-broken', 'fdb-breaking', 'fdb-rebuild');
    delete j.dataset.fdb; delete j.dataset.fdbInt; delete j.dataset.brk;
    j.style.removeProperty('--fdb-a'); j.style.removeProperty('--fdb-push');
    fdbClearShards(j);
    const c = j.querySelector('.fdbCorner'); if (c) c.remove();
    const f = j.querySelector('.fdbFlash'); if (f) f.remove();
    clearTimeout(fdbPeekT); fdbCancel();
  };
  /* ── Destruction de l’interface à l’arrivée de Bhaal : fissures, secousse, puis éclats qui tombent ── */
  const FDB_BREAK = ['.jeu-hud', '.jeu-lieu'];
  let fdbState = 'off', fdbArmT = 0, fdbSnapT = 0, fdbKeep = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const fdbPolys = (w, h, cols, rows) => {
    const pts = [];
    for (let r = 0; r <= rows; r++) { pts[r] = []; for (let c = 0; c <= cols; c++) { const jx = c > 0 && c < cols ? rnd(-0.3, 0.3) * w / cols : 0, jy = r > 0 && r < rows ? rnd(-0.3, 0.3) * h / rows : 0; pts[r][c] = [c / cols * w + jx, r / rows * h + jy]; } }
    const out = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const a = pts[r][c], b = pts[r][c + 1], d = pts[r + 1][c], e = pts[r + 1][c + 1];
      if ((r + c) % 2) out.push([a, b, d], [b, e, d]); else out.push([a, b, e], [a, e, d]);
    }
    return out;
  };
  /* Calque persistant dans le shadow, hors de .jeu et de #ecran (les deux sont souvent réécrits). */
  const fdbHost = () => {
    const R = window.BibliothequeAstrale && BibliothequeAstrale.racine;
    if (!R) return null;
    let layer = R.querySelector('#fdbLayer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'fdbLayer';
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText = 'position:absolute;inset:0;z-index:90;pointer-events:none;overflow:visible';
      R.appendChild(layer);
    }
    return layer;
  };
  const fdbClearShards = (j) => {
    const host = fdbHost();
    if (host) host.querySelectorAll('.fdbShards').forEach((n) => n.remove());
    if (j) { j.querySelectorAll('.fdbShards').forEach((n) => n.remove()); j.classList.remove('fdb-breaking', 'fdb-snap', 'fdb-rebuild'); }
  };
  const fdbBuild = (j, keep, dens) => {
    const box = document.createElement('div'); box.className = 'fdbShards'; box.setAttribute('aria-hidden', 'true');
    const shards = [];
    keep.forEach((k) => {
      const cols = Math.max(2, Math.round((k.w > 200 ? 5 : 3) * dens)), rows = Math.max(1, Math.round(2 * dens));
      fdbPolys(k.w, k.h, cols, rows).forEach((poly) => {
        const wr = document.createElement('div'); wr.className = 'fdbShard';
        const cx = (poly[0][0] + poly[1][0] + poly[2][0]) / 3, cy = (poly[0][1] + poly[1][1] + poly[2][1]) / 3;
        const dx = (cx - k.w / 2) * rnd(0.15, 0.5) + rnd(-80, 80);
        const dy = rnd(240, 680);
        const r = rnd(-200, 200);
        const delay = rnd(0, 120) + (cy / Math.max(1, k.h)) * 40;
        const dur = rnd(800, 1250);
        wr.style.cssText = 'left:' + k.x.toFixed(1) + 'px;top:' + k.y.toFixed(1) + 'px;width:' + k.w.toFixed(1) + 'px;height:' + k.h.toFixed(1) + 'px;clip-path:polygon(' + poly.map((q) => q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px').join(',') + ');transform-origin:' + cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px;--ox:' + cx.toFixed(1) + 'px;--oy:' + cy.toFixed(1) + 'px;--dx:' + dx.toFixed(0) + 'px;--dy:' + dy.toFixed(0) + 'px;--rot:' + r.toFixed(0) + 'deg;--dur:' + dur.toFixed(0) + 'ms;--del:' + (300 + delay).toFixed(0) + 'ms';
        const cl = k.node.cloneNode(true);
        cl.removeAttribute('id'); cl.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
        cl.querySelectorAll('button,a,[tabindex]').forEach((e) => { e.setAttribute('tabindex', '-1'); e.setAttribute('aria-hidden', 'true'); });
        cl.style.setProperty('position', 'absolute');
        cl.style.setProperty('left', '0px');
        cl.style.setProperty('top', '0px');
        cl.style.setProperty('right', 'auto');
        cl.style.setProperty('bottom', 'auto');
        cl.style.setProperty('width', k.w.toFixed(1) + 'px');
        cl.style.setProperty('height', k.h.toFixed(1) + 'px');
        cl.style.setProperty('margin', '0px');
        cl.style.setProperty('transform', 'none');
        wr.appendChild(cl); box.appendChild(wr);
        shards.push({ el: wr, delay: 300 + delay, dur: dur });
      });
    });
    return { box, shards };
  };
  /* Coordonnées locales (offsetLeft/Top) : le shadow DOM et un éventuel zoom ne faussent pas le placement. */
  const fdbRects = (j) => FDB_BREAK.map((sel) => {
    const el = j.querySelector(sel); if (!el || el.parentElement !== j) return null;
    const cs = getComputedStyle(el);
    if (el.offsetWidth < 4 || el.offsetHeight < 4 || cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.1) return null;
    return { node: el.cloneNode(true), x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
  }).filter(Boolean);
  /* v0.451 : un seul écouteur délégué sur le conteneur (plus d'écouteur par éclat) ; le conteneur et ses éclats sont retirés
     à la fin de l'animation (ou au plus tard par le minuteur de secours), si bien qu'aucun clone du HUD ne survit. */
  const fdbRunAnims = (box, shards, klass, then) => {
    let left = shards.length, finished = false;
    const done = () => { if (finished) return; left -= 1; if (left > 0) return; finished = true; box.removeEventListener('animationend', onEnd); then && then(); };
    const onEnd = (ev) => {
      const t = ev.target;
      if (!t || t.parentNode !== box || !t.classList || !t.classList.contains('fdbShard')) return;
      const n = ev.animationName || '';
      if (n && n !== 'fdbFly' && n !== 'fdbBack') return;
      done();
    };
    void box.offsetWidth;
    box.addEventListener('animationend', onEnd);
    shards.forEach((sh) => { sh.el.classList.add(klass); });
    if (!shards.length) { then && then(); return; }
    const max = shards.reduce((n, sh) => Math.max(n, (sh.delay || 0) + (sh.dur || 800)), 800) + 250;
    setTimeout(() => { if (!finished) { finished = true; box.removeEventListener('animationend', onEnd); then && then(); } }, max);
  };
  const fdbDestroy = (j, pre) => {
    const it = intensity();
    const keep = pre || fdbRects(j); fdbKeep = keep;
    fdbClearShards(j);
    sfx('eclat');
    j.classList.add('fdb', 'fdb-broken', 'fdb-breaking');
    delete j.dataset.brk;
    if (it === 'reduit' || !keep.length) {
      try { fdbBlow(1); } catch (_e) {}
      setTimeout(() => j.classList.remove('fdb-breaking'), 400);
      return;
    }
    const dens = it === 'doux' ? 0.6 : 1;
    const { box, shards } = fdbBuild(j, keep, dens);
    keep.forEach((k) => {
      for (let n = 0; n < 4; n++) {
        const c = document.createElement('div'); c.className = 'fdbCrack';
        c.style.cssText = 'left:' + (k.x + k.w * rnd(0.15, 0.7)).toFixed(1) + 'px;top:' + (k.y + k.h * rnd(0.2, 0.8)).toFixed(1) + 'px;width:' + (Math.max(k.w, k.h) * rnd(0.35, 0.8)).toFixed(1) + 'px;transform:rotate(' + rnd(-70, 70).toFixed(0) + 'deg);animation-delay:' + (n * 25) + 'ms;animation-duration:' + (440 + n * 40) + 'ms';
        box.appendChild(c);
      }
    });
     (fdbHost() || j).appendChild(box);
    void box.offsetWidth;
    box.querySelectorAll('.fdbCrack').forEach((c) => c.classList.add('on'));
    fdbRunAnims(box, shards, 'fdb-fly', () => { if (box.parentNode) box.remove(); j.classList.remove('fdb-breaking'); });
    setTimeout(() => sfx('hit'), 320);
    try { fdbBlow(1.15); } catch (_e) {}
  };
  /* Fin du duel : l’interface se reconstitue (éclats qui reviennent), puis s’affiche pour de bon. */
  const fdbRebuild = (j) => {
    const it = intensity(); const keep = fdbKeep; fdbKeep = [];
    fdbClearShards(j);
    j.classList.remove('fdb-broken');
    if (!keep.length || it === 'reduit') return;
    const { box, shards } = fdbBuild(j, keep, it === 'doux' ? 0.6 : 1);
    shards.forEach((sh) => {
      const d = Math.max(0, (sh.delay || 300) * 0.4);
      sh.el.style.setProperty('--del', d.toFixed(0) + 'ms');
      sh.el.style.setProperty('--dur', '640ms');
      sh.delay = d; sh.dur = 640;
    });
    j.classList.add('fdb-rebuild', 'fdb-breaking');
     (fdbHost() || j).appendChild(box);
    sfx('ok');
    fdbRunAnims(box, shards, 'fdb-back', () => {
      if (box.parentNode) box.remove();
      j.classList.remove('fdb-rebuild', 'fdb-breaking');
    });
  };
  const fdbCorner = (j) => {
    if (j.querySelector('.fdbCorner')) return;
    const c = document.createElement('div'); c.className = 'fdbCorner'; c.setAttribute('aria-hidden', 'true');
    const peek = () => { j.classList.add('peek'); clearTimeout(fdbPeekT); fdbPeekT = setTimeout(() => j.classList.remove('peek'), 3400); };
    c.addEventListener('pointerenter', peek);
    c.addEventListener('pointerdown', (ev) => { ev.stopPropagation(); peek(); });
    c.addEventListener('click', (ev) => ev.stopPropagation());
    j.appendChild(c);
  };
  /* La destruction n’a lieu qu’à c18_sceau_2 (et aux scènes suivantes du duel). Rien à c18_gardien. */
  const fdbShouldBreak = (id) => {
    if (!bhaalPhase(id)) return false;
    if (/^c18_gardien/.test(id)) return false;
    if (/^c18_bh_blizzard$|^c18_bh_blizzard_qte$|^c18_bh_blizzard_r$|^c18_bh_avant_tour_qte$/.test(id)) return false;
    if (id === 'c18_sceau') return false;
    return true;
  };
  const fdbSync = (id) => {
    const j = jeu(); if (!j) return;
    const ph = fdbPhase(id);
    const brk = fdbShouldBreak(id);
    if (!ph) {
      clearTimeout(fdbArmT);
      const was = fdbState; fdbState = 'off';
      if (j.classList.contains('fdb') || j.classList.contains('fdb-broken')) fdbOff(j);
      if (was === 'broken') fdbRebuild(j); else fdbKeep = [];
      return;
    }
    if (!brk) {
      /* Avant c18_sceau_2, l’interface reste intacte (pas de masquage, pas d’éclats). */
      clearTimeout(fdbArmT);
      if (fdbState !== 'broken') {
        fdbState = 'off';
        if (j.classList.contains('fdb') || j.classList.contains('fdb-broken')) fdbOff(j);
      }
      return;
    }
    const it = intensity(); const k = it === 'intense' ? 1 : it === 'doux' ? 0.45 : 0;
    /* v0.451 : écritures seulement si la valeur change (une écriture identique crée quand même une mutation et un recalcul) */
    if (!j.classList.contains('fdb')) j.classList.add('fdb');
    if (j.dataset.fdb !== String(ph)) j.dataset.fdb = String(ph);
    if (j.dataset.fdbInt !== it) j.dataset.fdbInt = it;
    const fa = ((FDB_AMP[ph] || 1) * k).toFixed(2) + 'px', fp = ((FDB_PUSH[ph] || 0) * (it === 'reduit' ? 0 : it === 'doux' ? 0.5 : 1)).toFixed(2);
    if (j.style.getPropertyValue('--fdb-a') !== fa) j.style.setProperty('--fdb-a', fa);
    if (j.style.getPropertyValue('--fdb-push') !== fp) j.style.setProperty('--fdb-push', fp);
    fdbCorner(j);
    const couche = BibliothequeAstrale.racine.querySelector('#couche');
    const pz = !!(couche && couche.classList.contains('ouverte'));
    if (j.classList.contains('fdb-paused') !== pz) j.classList.toggle('fdb-paused', pz);
    if (fdbState === 'off') {
      fdbState = 'arming'; j.dataset.brk = '1'; clearTimeout(fdbArmT);
      const tryBreak = (n) => {
        if (fdbState !== 'arming') return;
        const jj = jeu();
        if (!jj || !fdbShouldBreak(state.scene)) { fdbState = 'off'; return; }
        const keep = fdbRects(jj);
        if (!keep.length && n < 16) { fdbArmT = setTimeout(() => tryBreak(n + 1), 80); return; }
        fdbState = 'broken'; fdbDestroy(jj, keep);
      };
      fdbArmT = setTimeout(() => tryBreak(0), 120);
    } else if (fdbState === 'arming') { if (j.dataset.brk !== '1') j.dataset.brk = '1'; }
    else {
      if (!j.classList.contains('fdb-broken')) j.classList.add('fdb-broken');
      if ('brk' in j.dataset) delete j.dataset.brk;
    }
  };
  /* L’interface reconstruit .jeu (et réécrit ses enfants) ~30 ms après le moteur : on resynchronise juste après. */
  /* v0.451 : les observateurs ne vivent que pendant le duel contre Bhaal (et sa reconstitution) ; ils sont débranchés ensuite,
     et jamais créés en double (l'ancien restait branché quand #ecran changeait). */
  let fdbWatch = null, fdbObs = [];
  const fdbUnwatch = () => { fdbObs.forEach((o) => { try { o.disconnect(); } catch (_e) {} }); fdbObs = []; fdbWatch = null; };
  const fdbNeeded = () => !!(bhaalPhase(state.scene) || fdbState !== 'off');
  const fdbLater = () => {
    [90, 320].forEach((ms) => setTimeout(() => { try { fdbSync(state.scene); if (ms === 320 && !fdbNeeded()) fdbUnwatch(); } catch (_e) {} }, ms));
    try {
      if (!fdbNeeded()) return;
      const ec = window.BibliothequeAstrale && BibliothequeAstrale.racine && BibliothequeAstrale.racine.querySelector('#ecran');
      if (ec && ec !== fdbWatch) {
        fdbUnwatch(); fdbWatch = ec;
        const o1 = new MutationObserver(() => { try { fdbSync(state.scene); } catch (_e) {} }); o1.observe(ec, { childList: true }); fdbObs.push(o1);
        const co = BibliothequeAstrale.racine.querySelector('#couche');
        if (co) { const o2 = new MutationObserver(() => { try { fdbSync(state.scene); } catch (_e) {} }); o2.observe(co, { attributes: true, attributeFilter: ['class'] }); fdbObs.push(o2); }
      }
    } catch (_e) {}
  };
  const fdbBlow = (strength = 1) => {
    const it = intensity();
    sfx('impact'); setTimeout(() => sfx('hit'), 70);
    const k = it === 'intense' ? 1 : it === 'doux' ? 0.4 : 0;
    const passe = document.body.classList.contains('ba-passe');
    const j = jeu(); let bg = null, movers = [];
    if (passe || !j) {
      const st = document.getElementById('stage'); if (!st) return;
      bg = st.querySelector('.bg, #bg');
      movers = [...st.children].filter((c) => c !== bg && c.id !== 'fdStageQteLayer' && c.id !== 'svFinaleFx' && !c.classList.contains('fdFx') && !c.classList.contains('bg'));
    } else {
      bg = j.querySelector('.jeu-bg');
      movers = ['.combat-hud', '.dlg-zone', '.jeu-hud', '.jeu-lieu', '.sprites'].map((s) => j.querySelector(s)).filter(Boolean);
    }
    fdbCancel();
    const add = (el, kf, opt) => { if (el && el.animate) { try { fdbAnims.push(el.animate(kf, opt)); } catch (_e) {} } };
    const fl = j && !passe ? (j.querySelector('.fdbFlash') || (() => { const d = document.createElement('div'); d.className = 'fdbFlash'; j.appendChild(d); return d; })()) : null;
    if (fl) add(fl, [{ opacity: 0 }, { opacity: it === 'reduit' ? 0.35 : 0.9, offset: 0.1 }, { opacity: 0 }], { duration: it === 'reduit' ? 700 : 520, easing: 'ease-out' });
    if (!k) return;
    const z = 1 + 0.26 * strength * k;
    if (bg) {
      bg.style.transformOrigin = '50% 40%';
      add(bg, [{ scale: 1 }, { scale: z, offset: 0.12 }, { scale: 1 + (z - 1) * 0.5, offset: 0.34 }, { scale: 1 }], { duration: 540, easing: 'cubic-bezier(.16,.9,.3,1)' });
    }
    if (j && !passe) j.querySelectorAll('.sprites img[class*="bhaal"]').forEach((im) => add(im, [{ scale: 1 }, { scale: 1 + 0.2 * strength * k, offset: 0.12 }, { scale: 1 }], { duration: 540, easing: 'cubic-bezier(.16,.9,.3,1)' }));
    movers.forEach((el, n) => {
      const sg = n % 2 ? -1 : 1;
      const dx = sg * (11 + (n * 3) % 7) * k * strength, dy = -sg * (6 + n * 2) * k * strength, r = sg * 0.9 * k * strength;
      add(el, [
        { translate: '0 0', rotate: '0deg' },
        { translate: dx + 'px ' + dy + 'px', rotate: r + 'deg', offset: 0.1 },
        { translate: (-dx * 0.8) + 'px ' + (-dy * 0.6) + 'px', rotate: (-r * 0.7) + 'deg', offset: 0.28 },
        { translate: (dx * 0.4) + 'px ' + (dy * 0.5) + 'px', rotate: (r * 0.3) + 'deg', offset: 0.48 },
        { translate: (-dx * 0.2) + 'px 0px', rotate: '0deg', offset: 0.7 },
        { translate: '0 0', rotate: '0deg' },
      ], { duration: 500, easing: 'ease-out' });
    });
    clearTimeout(fdbBlowT);
    fdbBlowT = setTimeout(() => { if (bg) bg.style.transformOrigin = ''; }, 640);
  };

  const applyBhaal = (id, entering) => {
    try { fdbSync(id); } catch (_e) {}
    if (entering && BLOW_ON_ENTER.test(id)) setTimeout(() => { if (state.scene === id) { try { fdbBlow(1); } catch (_e) {} } }, 280);
    const stg = document.getElementById('stage'); if (!stg) return;
    const ph = bhaalPhase(id);
    stg.dataset.fdBhaal = ph ? String(ph) : '';
    if (!ph) { stg.classList.remove('fdBhaal'); const ln = document.getElementById('fdBhaalLine'); if (ln) ln.remove(); return; }
    stg.classList.add('fdBhaal');
    if (entering && ph === 2 && window.SylviniaFinaleAtmos) try { SylviniaFinaleAtmos.setAmbiance('intrusion'); } catch (_e) {}
    if (entering && ph === 3 && window.SylviniaFinaleAtmos) try { SylviniaFinaleAtmos.setAmbiance('domination'); } catch (_e) {}
    if (entering && ph >= 4 && window.SylviniaFinaleAtmos) try { SylviniaFinaleAtmos.setAmbiance('arcane'); } catch (_e) {}
    // Phase III : une réplique déjà écrite de Bhaal peut s’afficher sur l’illustration, une fois.
    if (entering && ph === 3) {
      const sc = S[id] || {};
      const voice = (sc.voices || []).find((v) => /bhaal/i.test(String(v && v[1] || '')));
      const vHost = (!document.body.classList.contains('ba-passe') && jeu()) || stg;
      if (voice && voice[0] && !vHost.querySelector('.fdBhaalLine')) {
        const line = document.createElement('div');
        line.id = 'fdBhaalLine'; line.className = 'fdBhaalLine'; line.textContent = String(voice[0]).replace(/<[^>]+>/g, '');
        vHost.appendChild(line);
        setTimeout(() => { if (line.parentNode) line.classList.add('on'); }, 200);
        setTimeout(() => { if (line.parentNode) line.remove(); }, 4200);
      }
    }
    // Phase II : un choix est voilé une seule fois, avec une réaction jouable (pas une punition cachée).
    if (entering && ph === 2 && !state.flags.s08IntrusionSeen) {
      state.flags = { ...(state.flags || {}), s08IntrusionSeen: true };
      stg.classList.add('fdBhaalInterrupt');
      setTimeout(() => stg.classList.remove('fdBhaalInterrupt'), 2400);
    }
  };

  enhanceSessions();

  const apply = () => {
    const id = state && state.scene; let sc = typeof S !== 'undefined' && S[id]; const stage = document.getElementById('stage');
    if (!stage) return;
    if (!qte || qte.id !== id) stopQte();
    decorateAll();
    const sess = sessionOf(id);
    if ((!sc || !sc.fduel || !DUELS[sc.fduel]) && !(sess && !sess.exit && !sess.paren)) {
      // Sortie vraie, ou parenthèse : on ne détruit la session que hors parenthèse et hors duel.
      if (sess && sess.paren && !sc.fgameover) {
        stage.classList.add('combatMode'); stage.classList.add('fdInterlude'); stage.classList.remove('fdActive');
        applyBhaal(id, lastScene !== id); fdbLater();
        const st = document.getElementById('stats'); if (st) st.innerHTML = '';
        lastScene = id; return;
      }
      stage.classList.remove('fdActive', 'fdBhaal'); stage.dataset.fdBhaal = '';
      try { fdbSync(id); fdbLater(); } catch (_e) {}
      last = { key: '', vals: null }; leaveFx();
      const it = sc && interludeOf(id, lastScene);
      stage.classList.toggle('fdInterlude', !!it);
      if (it) { const st = document.getElementById('stats'); if (st) st.innerHTML = pauseHtml(it.d, it.step); }
      if (!it) fermerRegles();
      lastScene = id; return;
    }
    if (sess && !sc.fduel && sess.id && DUELS[sess.id]) {
      // Récit interne au combat : le HUD et les FX restent, sans « Duel en suspens ».
      sc = Object.assign({}, sc, { fduel: sess.id, fstep: sc.fstep || (S[lastScene] && S[lastScene].fstep) || 0 });
    }
    stage.classList.remove('fdInterlude');
    injectShadow();
    const d = DUELS[sc.fduel];
    stage.classList.add('combatMode', 'fdActive');
    const entering = lastScene !== id;
    const q0 = !sc.fqte ? undefined : (qte && qte.id === id) ? { label: sc.fqte.label, pct: Math.max(0, qte.left / qte.total * 100), left: Math.max(0, qte.left) / 1000 }
      : { label: sc.fqte.label, pct: 100, left: durationOf(sc) / 1000 };
    const { html, v, prev } = hudHtml(sc, id, { static: !entering, qte: q0 });
    const st = document.getElementById('stats'); if (st) st.innerHTML = html;
    if (entering) {
      if (sc.fintro) transition({ title: d.title, mini: d.mini, sub: sc.sub });
      if (/^c17_revelation/.test(id)) stage.classList.add('fdReveal');
      else if (sc.fduel === 's04' && !/^c17_revelation/.test(id) && stage.classList.contains('fdReveal') && /c17_cede|c17_survie|c17_brise|c17_duel_bilan/.test(id)) { /* keep reveal look in phase 2 */ }
      else if (sc.fduel !== 's04') stage.classList.remove('fdReveal');
      // Règles avant chaque duel (pas à la reprise après un Game Over : le bouton « ? Règles » reste là).
      const retry = S[lastScene] && S[lastScene].fgameover && S[lastScene].fduel === sc.fduel;
      if (id === FIRST[sc.fduel] && !retry && reglesVues !== id + '|' + lastScene) {
        reglesVues = id + '|' + lastScene; const dd = sc.fduel;
        setTimeout(() => { if (state.scene === id) ouvrirRegles(dd, true); }, sc.fintro ? 1150 : 250);
      }
      const moved = (g, dir) => (dir === 'down' ? v[g.k] < prev[g.k] : v[g.k] > prev[g.k]);
      const hurt = d.gauges.some((g) => g.bad && moved(g, g.bad));
      const good = d.gauges.some((g) => g.bad && moved(g, g.bad === 'down' ? 'up' : 'down'));
      if (sc.fgameover || hurt) { setTimeout(() => { const S2 = STYLE[sc.fduel] || STYLE.s04; sfx(sc.fgameover ? 'hit' : sc.fduel === 's04' ? (moodOf(sc, id) === 'urgence' ? 'impact' : 'hit') : S2.hurt); if (sc.fduel !== 's07') pulse('fd-shake'); else hitFx(); }, 250); }
      else if (good) setTimeout(() => sfx(sc.fduel === 's07' ? 'glyphe' : 'ok'), 250);
      else if (STYLE[sc.fduel] && STYLE[sc.fduel].enter && !sc.fqte) setTimeout(() => sfx(sc.fduel === 's07' && d.corrupt && d.corrupt(id, flags()) ? 'fele' : STYLE[sc.fduel].enter), 300);
    }
    last = { key: id, vals: v };
    setFx(sc, id, entering, v);
    applyBhaal(id, entering);
    fdbLater();
    lastScene = id;
    if (sc.fqte) startQte(sc, id);
  };

  const previousRender = render;
  render = window.render = function () {
    const r = previousRender.apply(this, arguments);
    try { apply(); } catch (e) { console.warn('[finale-duels]', e); }
    return r;
  };

  const BHAAL_CSS = `#stage.fdBhaal[data-fd-bhaal="2"] .bg,#stage.fdBhaal[data-fd-bhaal="3"] .bg{animation:fdBhaalCrack .8s ease both}
#stage.fdBhaal[data-fd-bhaal="2"]::after,#stage.fdBhaal[data-fd-bhaal="3"]::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:5;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 450' preserveAspectRatio='none'%3E%3Cpath d='M400 0 L370 90 L430 150 L340 260 L410 360 L300 450' fill='none' stroke='%23f0e6d0' stroke-width='1.6' stroke-opacity='.7'/%3E%3Cpath d='M370 90 L300 70 M430 150 L520 170 L590 140 M340 260 L260 300' fill='none' stroke='%23f0e6d0' stroke-width='1' stroke-opacity='.5'/%3E%3C/svg%3E") center/100% 100% no-repeat;opacity:.8}
#stage.fdBhaal[data-fd-bhaal="3"] .fdHud .combatBox:nth-child(2){filter:blur(1.2px) saturate(.4);opacity:.7}
#stage.fdBhaal[data-fd-bhaal="3"] .choix .ch:first-child{position:relative}
#stage.fdBhaal[data-fd-bhaal="3"] .choix .ch:first-child::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(20,0,0,.55),transparent);pointer-events:none}
#stage.fdBhaal[data-fd-bhaal="4"] .fdHud,#stage.fdBhaal[data-fd-bhaal="5"] .fdHud{border-color:rgba(160,220,255,.45);box-shadow:0 0 18px rgba(120,200,255,.18)}
#stage.fdBhaal[data-fd-bhaal="4"] .fdHud .combatTrack,#stage.fdBhaal[data-fd-bhaal="5"] .fdHud .combatTrack{box-shadow:0 0 8px rgba(140,210,255,.35)}
#stage.fdBhaal[data-fd-bhaal="4"] .fdHud::before,#stage.fdBhaal[data-fd-bhaal="5"] .fdHud::before{content:"";position:absolute;inset:-8px;pointer-events:none;background:radial-gradient(circle at 8% 50%,rgba(160,220,255,.35),transparent 40%),radial-gradient(circle at 92% 50%,rgba(160,220,255,.3),transparent 40%);opacity:.9}
#stage.fdBhaal[data-fd-bhaal="4"] .fdHud{position:relative;background:linear-gradient(180deg,rgba(8,24,40,.55),rgba(6,16,28,.4))}
.fdBhaalLine{position:absolute;left:50%;top:22%;transform:translate(-50%,-8px);opacity:0;z-index:14;pointer-events:none;max-width:70%;padding:10px 18px;border:1px solid rgba(232,220,200,.55);background:rgba(8,4,8,.62);color:#f3e6d0;font:italic 700 20px/1.3 "Cormorant Garamond",serif;letter-spacing:.04em;text-align:center;text-shadow:0 2px 12px #000}
.fdBhaalLine.on{opacity:1;transform:translate(-50%,0);transition:opacity .35s ease,transform .35s ease}
#stage.fdBhaalInterrupt .choix .ch:first-child{opacity:.35;pointer-events:none;filter:grayscale(.4)}
#stage.fdBhaalInterrupt::after{content:"Il frappe avant la fin du tour.";position:absolute;left:50%;top:18%;transform:translateX(-50%);z-index:14;padding:8px 14px;border:1px solid rgba(240,220,180,.5);background:rgba(20,0,0,.55);color:#ffe7c0;font:700 13px/1.3 sans-serif;letter-spacing:.08em;text-transform:uppercase;pointer-events:none}
.fdStageQteLayer{position:absolute;inset:0;z-index:30;pointer-events:none;overflow:hidden}
.fdStageQteHint{position:absolute;left:50%;top:6%;transform:translateX(-50%);z-index:31;pointer-events:none;max-width:min(840px,92%);padding:10px 16px;border:1px solid rgba(255,226,156,.46);border-radius:18px;background:linear-gradient(180deg,rgba(22,8,3,.84),rgba(7,2,1,.58));color:#fff3ca;font-weight:800;letter-spacing:.04em;text-align:center;text-shadow:0 2px 10px #000;font-size:clamp(13px,1.6vw,20px)}
.fdStageQteHint.early{border-color:rgba(255,180,120,.7);background:linear-gradient(180deg,rgba(50,16,4,.9),rgba(12,4,2,.6))}
.fdStageQteHint b{color:#fff}
.fdStageQteBtn{position:absolute;min-width:96px;min-height:96px;border-radius:999px;border:2px solid rgba(255,244,194,.92);background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.96),rgba(255,219,126,.88) 26%,rgba(190,86,36,.95) 64%,rgba(48,8,4,.98));color:#fff8d6;font-weight:950;letter-spacing:.08em;text-transform:uppercase;text-shadow:0 2px 8px rgba(0,0,0,.75);box-shadow:0 0 0 8px rgba(255,201,92,.14),0 0 46px rgba(255,196,79,.62),0 18px 35px rgba(0,0,0,.5);transform:translate(-50%,-50%) scale(.9);pointer-events:auto;cursor:pointer;z-index:32;padding:0 12px;font-size:clamp(11px,1.2vw,15px)}
.fdStageQteBtn.is-open{animation:fdQtePulse .55s ease-in-out infinite;pointer-events:auto}
.fdStageQteBtn.is-wait{opacity:.45;box-shadow:none;border-color:rgba(255,244,194,.35);transform:translate(-50%,-50%) scale(.78);cursor:default}
.fdStageQteBtn:active{transform:translate(-50%,-50%) scale(.94)}
.fdStageQteBar{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);z-index:31;width:min(460px,76%);height:12px;border-radius:99px;background:rgba(0,0,0,.55);border:1px solid rgba(255,226,156,.35);overflow:hidden;pointer-events:none}
.fdStageQteBar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ffd27a,#ff3d00);transform-origin:left;transition:transform .09s linear}
.fdStageQteBar b{position:absolute;right:8px;top:-24px;color:#fff3ca;font:800 16px/1 sans-serif;text-shadow:0 1px 4px #000;font-variant-numeric:tabular-nums}
.fdStageQteLayer.is-late .fdStageQteBar i{background:linear-gradient(90deg,#ff7a3d,#ff1a1a)}
.fdStageQteLayer.is-late .fdStageQteBar{animation:fdQteHot .32s ease-in-out infinite alternate}
@keyframes fdQteHot{from{box-shadow:0 0 0 rgba(255,40,40,0)}to{box-shadow:0 0 14px rgba(255,50,40,.9)}}
@keyframes fdQtePulse{0%,100%{transform:translate(-50%,-50%) scale(.92)}50%{transform:translate(-50%,-50%) scale(1.04)}}
@media (max-width:900px) and (max-height:600px){.fdStageQteBtn{min-width:108px;min-height:108px;font-size:12px}.fdStageQteHint{font-size:14px;padding:10px 14px;top:4%;max-width:94%}}
@media (prefers-reduced-motion:reduce){.fdStageQteBtn.is-open,.fdStageQteLayer.is-late .fdStageQteBar{animation:none}}
.jeu.fd-qte .choix,.jeu.fd-qte-wait .choix,#stage.fdQteOnStage ~ * .choix{/* les QTE ne sont plus des choix */}
.jeu.fd-qte-wait .choix .ch{animation:none;box-shadow:none;opacity:.72}
@keyframes fdBhaalCrack{0%{filter:none}30%{filter:contrast(1.15) brightness(1.05)}100%{filter:none}}
@media (prefers-reduced-motion:reduce){#stage.fdBhaal .bg{animation:none!important}}`;
  const injectBhaalCss = () => {
    if (document.getElementById('fd-bhaal-css')) return;
    const st = document.createElement('style'); st.id = 'fd-bhaal-css'; st.textContent = BHAAL_CSS; document.head.append(st);
  };
  injectBhaalCss();

  window.SylviniaFinaleDuels = { DUELS, calc, expire, qteActive: () => (qte ? { id: qte.id, left: qte.left, total: qte.total, wait: !!(qte && qte.wait), phase: qte && qte.wait ? waitPhase() : null } : null), hudHtml, durationOf, FX, moodOf, fx: () => (fxState ? { ...fxState, intensity: intensity(), cut: Date.now() < cutUntil } : null), sessionOf, enhanceSessions };
})();
