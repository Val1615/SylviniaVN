/* Mode Histoire · Chapitre XVIII · Début de la fin (séquences S06 à S08) */
(() => {
  'use strict';

  const title = 'Début de la fin';
  const chapter = 'Chapitre XVIII · ' + title;
  const start = 'c18_carrefour_intro';

  // Décors fournis par l’auteur pour le final (copiés à l’identique, voir docs/production/finale_assets_manifest.json).
  Object.assign(A, {
    finale_bg_porte_noire_plaine: 'assets/images/backgrounds/finale/bg_porte_noire_plaine.png',
    finale_bg_porte_noire_fermee: 'assets/images/backgrounds/finale/bg_porte_noire_fermee.png',
    finale_bg_porte_noire_blizzard: 'assets/images/backgrounds/finale/bg_porte_noire_blizzard.png',
    finale_bg_champ_bataille: 'assets/images/backgrounds/finale/bg_champ_bataille.png',
    finale_bg_akuhn_nabad_ravin: 'assets/images/backgrounds/finale/bg_akuhn_nabad_ravin.png',
  });
  const BG_PORTE = 'finale_bg_porte_noire_plaine';
  const BG_PORTE_FERMEE = 'finale_bg_porte_noire_fermee';
  const BG_CHAMP = 'finale_bg_champ_bataille';
  const BG_CREVASSE = 'finale_bg_akuhn_nabad_ravin';
  const BG_GIVRE = 'finale_bg_porte_noire_blizzard';
  const BG_SOURCE = 'bg_clearing_decor';
  // Arrivée à Al’Gratal (« sol de pierre », Sylviniens qui s’affairent). Pas de panorama avec des silhouettes d’Hylee non transformée.
  const BG_ALGRATAL = 'bg_algratal_portes';

  const M_TENSION = 'music_tension';
  const M_HORREUR = 'music_c10_horreur';
  // Refonte musicale v0.438 : une piste par grand bloc, sans relance entre deux écrans qui partagent la même clé.
  // « Storm Without You » : toute la survie de Draven, Lineva et la grotte comprises (c18_dp_intro → c18_effondrement_4),
  // puis la chute de Remerii jusqu’au carton de fin de chapitre (c18_remerii_tombe → c18_fin), sans relance à Al’Gratal.
  const M_DRAVEN = 'music_draven_storm';
  // « Bond » : la découverte de Draven par Remerii, le dernier hommage et l’adieu (c18_remerii_draven → c18_s06_fin).
  const M_BOND = 'music_draven_bond';
  // Complainte instrumentale : thème d’Amanea et de Tia, réservé au deuil des sœurs Farae (c18_ip_intro → c18_etreinte_2).
  // La version chantée (music_c11_complainte) et le thème de rencontre d’Iriana (music_iriana) ne sont plus utilisés ici.
  // Les Game Over S06 à S08 gardent cette piste en attendant l’arbitrage de l’auteur.
  const M_PLAINTE_I = 'music_c11_complainte_instru';
  // « L’Héritage empoisonné » : confrontation et combat d’Iriana (c18_ip_portail → chute d’Alamma),
  // sauf l’interlude du pacte (c18_pacte_valurn → c18_pacte_valurn_6, M_VALURN). Sortie à la résolution, sans prolonger sur le saut.
  const M_HERITAGE = 'music_finale_heritage_empoisonne';
  // « Ensemble » (OST fournie par l’auteur) : tout le combat contre Bhaal, de son apparition au dragon de glace.
  // Le souvenir de la leçon d’Arcane garde sa musique (M_SOURCE).
  const M_BHAAL = 'music_finale_ensemble';
  const M_VALURN = 'music_c8_valurn_pacte';
  const M_BLIZZARD = M_BHAAL;
  const M_SOURCE = 'music_c6_nuit_etoiles';
  // Après la résolution d’un duel (chute d’Alamma, S05) : pas de piste de substitution non validée.
  const M_SILENCE = 'music_silence';

  // Hylee garde ses sprites habituels jusqu’à la canalisation ; ensuite, aucune silhouette tant que la forme finale n’a pas de sprite.
  const hylee = ['hylee', 'hylee2_determined', 'left'];
  const hyleeYoung = ['hylee', 'hylee_soft', 'left'];
  const remerii = ['remerii', 'remerii_strict', 'right'];
  const remeriiSad = ['remerii', 'remerii_sad', 'right'];
  const remeriiSoft = ['remerii', 'remerii_soft', 'right'];
  const remeriiStrict = ['remerii', 'remerii_strict', 'right'];
  const remeriiSurprised = ['remerii', 'remerii_surprised', 'right'];
  const saidin = ['saidin', 'saidin_mysterious', 'center'];
  const irianaTroubled = ['iriana', 'iriana_troubled_alone', 'left'];
  const irianaSad = ['iriana', 'iriana_sad', 'left'];
  const irianaStern = ['iriana', 'iriana_stern', 'left'];
  const valurnAway = ['valurn', 'valurn_away', 'right'];
  const valurnAnnoyed = ['valurn', 'valurn_annoyed', 'right'];
  const dravenSoot = ['draven', 'draven_gruff', 'left'];
  const dravenAngry = ['draven', 'draven_angry', 'left'];
  const dravenLineva = ['draven', 'draven_gruff', 'left'];
  // Tia adulte (Chronique Alternative) et Hylee dans sa forme finale (dès c18_remerii_tombe, jamais avant).
  const tia = (e, pos = 'right') => ['tia', 'finale_tia_' + e, pos, 'finale-k'];
  const hyleeF = (e, pos = 'left') => ['hylee', 'hylee_finale_' + e, pos, 'finale-k'];

  const scene = (sub, bg, music, speaker, text, next, chars = []) => ({
    title: chapter, sub, bg, music, speaker, text, next, chars,
  });
  const flags = () => state.flags || {};
  const perspective = () => flags().finalePerspective || 'remerii';

  // Routes optionnelles : mêmes conditions que les parcours Draven et Iriana des chapitres précédents.
  const dravenUnlocked = (s) => Boolean(s?.devMode || (s?.flags?.chapter4DComplete &&
    (s.flags.c10gHyleeBetweenDravenValurn || s.flags.c11gSeenDravenCourt || s.flags.c15WalkedWithDraven)));
  const irianaUnlocked = (s) => Boolean(s?.devMode || (s?.flags?.chapter13IComplete &&
    (s.flags.c13iReadTiaNarrative || s.flags.c13iRepeatedTiaPattern || s.flags.c13iHeldAmaneaWhole ||
      s.flags.c13iPromisedNotToForget || s.flags.c13iTruthWithoutDefense)));
  window.SylviniaFinale = Object.assign(window.SylviniaFinale || {}, { dravenUnlocked, irianaUnlocked });

  const played = (k) => (flags()[k] ? ' (déjà jouée)' : '');
  const carrefourChoices = () => {
    const list = [{ label: 'Poursuivre : Remerii / Hylee' + played('c18PlayedRemerii'), next: 'c18_s08_intro', flags: { finalePerspective: 'remerii' } }];
    if (dravenUnlocked(state)) list.push({ label: 'Point de vue : Draven' + played('c18PlayedDraven'), next: 'c18_dp_intro', flags: { finalePerspective: 'draven', finaleSeenDraven: true } });
    if (irianaUnlocked(state)) list.push({ label: 'Point de vue : Iriana' + played('c18PlayedIriana'), next: 'c18_ip_intro', flags: { finalePerspective: 'iriana', finaleSeenIriana: true } });
    return list;
  };

  // Duels S06, S07, S08 : jauges et QTE gérés par fusion/story-finale-duels.js.
  const calc = (id, step) => window.SylviniaFinaleDuels ? window.SylviniaFinaleDuels.calc(id, step) : {};
  const RESET = {
    s06: { s06Posture: null, s06LinevaWords: null, s06Plan: null, s06Voute: null, s06Q1: null, s06Q2: null, s06Q3: null, s06Q4: null, s06Q5: null },
    s07: { s07Maitrise: null, s07Garde: null, s07Flux: null, s07Renversement: null, s07Q1: null, s07Q2: null, s07Q3: null, s07Q4: null, s07Q5: null, s07Q6: null, s07Q7: null },
    s08: { s08Gardien: null, s08Reponse: null, s08Brulure: null, s08Arcane: null, s08Sync: null, s08Dragon: null, s08Q1: null, s08Q2: null, s08Q3: null, s08Q4: null, s08Q5: null, s08Q6: null, s08Q7: null, s08Q8: null },
  };
  const START = { s06: 'c18_dp_crevasse', s07: 'c18_ip_maitrise', s08: 'c18_bh_blizzard' };
  const POV = { s06: 'draven', s07: 'iriana', s08: 'remerii' };
  const duelScene = (id, step, sub, bg, music, text, next, chars, extra = {}) => ({
    ...scene(sub, bg, music, 'Narrateur', text, next, chars), fduel: id, fstep: step, pov: POV[id], ...extra,
  });
  const withNext = (o, ok, test) => {
    Object.defineProperty(o, 'next', { enumerable: true, configurable: true, get: () => test() || ok });
    return o;
  };
  // Game Over : la silhouette de celui ou celle qui tombe reste à l’écran (pas de décor nu).
  const GO_CHARS = { s06: [dravenSoot], s07: [irianaTroubled], s08: [hylee, remeriiSad] };
  const gameOver = (id, step, sub, bg, text) => ({
    ...scene(sub, bg, M_PLAINTE_I, 'Narrateur', text, null, GO_CHARS[id] || []), title: 'Game Over', fduel: id, fstep: step, fgameover: true, pov: 'gameover',
    choices: [
      { label: 'Réessayer le duel', next: START[id], flags: RESET[id], skipHistory: true },
      { label: 'Retour au menu', next: 'menu' },
    ],
  });
  const pick = (key, texts) => () => texts[flags()[key]] || Object.values(texts)[0];

  // Fin d’une perspective facultative : carton temporel, retour automatique vers S08.
  // music : la piste de la branche se prolonge sur ce dernier écran (par défaut, Tension).
  const branchEnd = (sub, text, chars = [], bg = BG_PORTE_FERMEE, music = M_TENSION) => {
    const o = scene(sub, bg, music, 'Narrateur', text, null, chars);
    if (bg !== BG_PORTE && bg !== BG_PORTE_FERMEE) o.hideChars = true;
    Object.defineProperty(o, 'choices', {
      enumerable: true, configurable: true,
      get: () => flags().finaleReplay
        ? [{ label: 'Poursuivre : Remerii / Hylee', next: 'c18_ouverture' }, { label: 'Terminer la relecture', next: '__finale_replay_end' }]
        : [{ label: 'Poursuivre : Remerii / Hylee', next: 'c18_ouverture' }],
    });
    return o;
  };

  // Carrefour : les deux regards possibles sur la nuit (Draven, Iriana) plutôt qu’un champ de bataille vide.
  const CARREFOUR_CHARS = [['draven', 'draven_gruff', 'left'], ['iriana', 'iriana_troubled_alone', 'right']];

  Object.assign(S, {
    c18_carrefour_intro: scene('Carrefour', BG_CHAMP, M_TENSION, 'Narrateur',
        () => {
          const extra = dravenUnlocked(state) || irianaUnlocked(state)
            ? '\n\nLes liens tissés en chemin ouvrent d’autres regards sur cette nuit. Un seul point de vue facultatif peut être suivi avant de rejoindre Remerii et Hylee ; l’autre pourra être revécu depuis le menu des chapitres.'
            : '';
          return `Chapitre XVIII · Début de la fin

La Reine Noire est tombée. Le portail brûle encore. Sur le champ de bataille, plusieurs destins se jouent au même instant, à quelques lieues les uns des autres.${extra}`;
        }, 'c18_carrefour', CARREFOUR_CHARS),
    c18_carrefour: {
      ...scene('Carrefour', BG_CHAMP, M_TENSION, 'Narrateur', `Quel regard porter sur cette nuit ?`, null, CARREFOUR_CHARS),
      choices: carrefourChoices(),
    },
    c18_s08_intro: scene('Au même moment', BG_PORTE_FERMEE, M_TENSION, 'Narrateur',
      `Au même moment, face au portail…

La Reine Noire gît sur la terre brûlée. Autour du portail, ceux qui restent reprennent leur souffle sans savoir que la nuit n’a pas fini de réclamer son dû.`,
      'c18_ouverture', [irianaTroubled, tia('sad')]),

    // ───── S06 · Draven (facultatif) ─────
    c18_dp_intro: scene('Pendant ce temps', BG_CREVASSE, M_DRAVEN, 'Narrateur',
      `Pendant ce temps, dans la crevasse…

Loin du portail, l’Amiral de Forthaven se bat encore. Cette nuit, c’est à travers ses yeux qu’elle se vit, et ce sont ses gestes qui la décident.`,
      'c18_draven_seul', [dravenSoot]),
    c18_dp_crevasse: {
      ...duelScene('s06', 0, 'Survie · La crevasse', BG_CREVASSE, M_DRAVEN,
        `Deux parois, une entrée, une grotte dans son dos. Les morts avancent en rangs serrés : ici, ils ne passent qu’à trois de front.`,
        null, [dravenSoot], { fintro: true }),
      choices: [
        { label: 'Tenir l’entrée de la crevasse', next: 'c18_dp_crevasse_r', flags: { s06Posture: 'tenir' }, best: true },
        { label: 'Reculer pas à pas vers la grotte', next: 'c18_dp_crevasse_r', flags: { s06Posture: 'reculer' } },
        { label: 'Charger le premier rang', next: 'c18_dp_crevasse_r', flags: { s06Posture: 'charger' } },
      ],
    },
    c18_dp_crevasse_r: duelScene('s06', 1, 'Survie · La crevasse', BG_CREVASSE, M_DRAVEN,
      pick('s06Posture', {
        tenir: 'Il plante ses bottes dans la caillasse. Trois morts : il en abat trois. Puis trois autres. L’entrée tient, mais chaque parade lui coûte un peu plus que la précédente.',
        reculer: 'Il cède du terrain, un pas par mort tombé. La paroi se rapproche dans son dos, froide, et il sent dans la roche une veine fendue qui court jusqu’au plafond de la grotte. Il s’en souviendra. Derrière les premiers, les autres s’engouffrent.',
        charger: 'Il fond sur le premier rang avant qu’il ne se forme. Le choc renverse quatre cadavres et lui arrache un cri de l’épaule. La horde recule d’un pas. Lui y laisse des forces qu’il n’a plus.',
      }),
      'c18_pere', [dravenSoot]),
    c18_dp_lineva: {
      ...scene('Point de vue · Draven', BG_CREVASSE, M_DRAVEN, 'Narrateur',
        `La voix grésille encore. Il a une seconde. Une seule.`,
        null, [dravenLineva]),
      pov: 'draven',
      choices: [
        { label: 'Lui promettre ce qu’elle veut entendre', next: 'c18_je_rentre', flags: { s06LinevaWords: 'promesse' } },
        { label: 'Lui confier sa mère', next: 'c18_je_rentre', flags: { s06LinevaWords: 'mere' } },
        { label: 'Lui dire qu’il est fier d’elle', next: 'c18_je_rentre', flags: { s06LinevaWords: 'fierte' } },
      ],
    },
    c18_dp_echo: scene('Point de vue · Draven', BG_CREVASSE, M_DRAVEN, 'Narrateur',
      () => (flags().chapter4DComplete ? 'Derrière la voix, il devine la maison. Il revoit la cour de Forthaven, la lame d’entraînement trop lourde pour elle, son menton levé malgré tout.\n\n' : '') + ({
        mere: `Avant que le parchemin ne se taise, il ajoute, plus bas :

« Veille sur ta mère. »

Il n’entend pas la réponse. Il n’en a pas besoin.`,
        fierte: `Avant que le parchemin ne se taise, il ajoute, plus bas :

« Je suis fier de toi, Lineva. »

Le grésillement avale la fin du nom. Il espère qu’elle l’a entendu.`,
      })[flags().s06LinevaWords] || `Il ne dit rien de plus. Une promesse, une seule, c’est déjà plus qu’il n’en peut tenir.`,
      'c18_grotte', [dravenLineva]),
    c18_dp_grotte: {
      ...duelScene('s06', 3, 'Survie · L’usure', BG_CREVASSE, M_DRAVEN,
        `Chaque parade coûte désormais ce qu’un assaut coûtait tout à l’heure. Plus de place pour reculer. Reste à choisir comment entrer dans la grotte.`,
        null, [dravenAngry], { fprev: 1 }),
      choices: [
        { label: 'Reculer en combattant', next: 'c18_dp_grotte_r', flags: { s06Plan: 'combattre' }, best: true },
        { label: 'Courir sans se retourner', next: 'c18_dp_grotte_r', flags: { s06Plan: 'courir' } },
      ],
    },
    c18_dp_grotte_r: withNext(duelScene('s06', 4, 'Survie · L’usure', BG_CREVASSE, M_DRAVEN,
      () => (flags().s06Posture === 'reculer' ? 'Au-dessus de l’entrée, la veine fendue est là, exactement où il l’avait sentie. ' : '') + (flags().s06Plan === 'courir'
        ? 'Il ne compte plus. Il court, l’épaule en avant, et les morts s’engouffrent derrière lui comme l’eau dans une écluse.'
        : 'Il entre à reculons, la lame devant lui. Chaque mort qui franchit le seuil en entraîne trois autres derrière lui. C’est exactement ce qu’il veut, et il les fait payer, un par un.'),
      null, [dravenAngry]), 'c18_temporise', () => { const v = calc('s06', 4); return v.horde >= 10 || v.endurance <= 0 ? 'c18_dp_gameover_horde' : null; }),
    c18_dp_voute: {
      ...duelScene('s06', 4, 'Pivot · La voûte', BG_CREVASSE, M_DRAVEN,
        `Il a regagné l’entrée. Derrière lui, la grotte grouille. Au-dessus, la roche n’attend qu’un coup juste.`,
        null, [dravenAngry]),
      fqte: { label: 'Frapper la voûte', ms: () => 3500 + calc('s06', 4).endurance * 300 + (flags().s06Posture === 'reculer' ? 1200 : 0), fail: 'c18_dp_gameover_voute' },
      choices: [{ label: '⚡ Frapper la paroi au point de rupture', next: 'c18_dp_voute_r', flags: { s06Voute: 'ok' }, best: true }],
    },
    c18_dp_voute_r: duelScene('s06', 5, 'Pivot · La voûte', BG_CREVASSE, M_DRAVEN,
      `Sa lame trouve la faille. La roche répond par un gémissement profond, quelque part au-dessus de sa tête. Il sait où frapper, à présent. Il ne lui reste qu’à frapper assez fort.`,
      'c18_effondrement', [dravenAngry]),
    c18_dp_gameover_horde: gameOver('s06', 4, 'La horde passe', BG_CREVASSE,
      `La horde le submerge avant qu’il n’atteigne la grotte. Il frappe encore, puis il ne frappe plus. Les morts passent la crevasse et se déversent vers l’arrière du front, là où personne ne les attend.

La manœuvre de la grotte n’aura jamais lieu.`),
    c18_dp_gameover_voute: gameOver('s06', 4, 'La voûte tient', BG_CREVASSE,
      `Le coup glisse sur la roche. La voûte tremble, gronde… et tient. Les morts referment le cercle avant qu’il ne puisse frapper de nouveau.

La horde passe, et la grotte reste debout.`),
    c18_dp_adieu: scene('Point de vue · Draven', BG_CREVASSE, M_BOND, 'Narrateur',
      () => {
        const words = {
          promesse: 'Ses derniers mots à Lineva étaient une promesse. Il a laissé à d’autres le soin de la tenir.',
          mere: 'Ses derniers mots à Lineva lui confiaient sa mère. Ce soir, à Forthaven, deux femmes attendent le même homme.',
          fierte: 'Ses derniers mots à Lineva disaient sa fierté. C’est la seule chose qu’il n’ait jamais eu de mal à lui donner.',
        }[flags().s06LinevaWords] || '';
        return `Les plaques dans une main. Le médaillon dans l’autre. Entre les deux, toute une vie qu’il a tenue jusqu’au bout.${words ? '\n\n' + words : ''}`;
      },
      'c18_s06_fin', [dravenSoot]),
    c18_s06_fin: branchEnd('Pendant ce temps', `Pendant ce temps, face au portail…

Remerii laisse Draven à son dernier silence et rejoint les siens. Là-bas, la nuit bascule.`, [remeriiSad], BG_PORTE_FERMEE, M_BOND),

    // ───── S07 · Iriana (facultatif) ─────
    c18_ip_intro: scene('Pendant ce temps', BG_PORTE_FERMEE, M_PLAINTE_I, 'Narrateur',
      `Pendant ce temps, près du corps d’Amanea…

Iriana et Tia ont couru jusqu’au bout de la nuit. Cette nuit, c’est à travers les yeux d’Iriana qu’elle se vit, et ce sont ses gestes qui la décident.`,
      'c18_trop_tard', [irianaStern]),
    c18_ip_portail: scene('Pendant ce temps', BG_PORTE, M_HERITAGE, 'Narrateur',
      `Plus tard, le portail s’ouvre. Dans le chaos qui suit, quand chacun cherche à fuir ou à se battre, Iriana s’éloigne seule, sans un mot.

Elle sait qui l’attend devant la faille.`,
      'c18_alamma', [irianaStern]),
    c18_ip_maitrise: {
      ...duelScene('s07', 0, 'Duel · La signature d’Alamma', BG_PORTE, M_HERITAGE,
        `L’air se resserre autour d’Iriana. Ce sort porte la signature de son père : elle l’a vu se tisser cent fois dans les livres de son enfance.`,
        null, [irianaStern], { fintro: true }),
      choices: [
        { label: 'Défaire le sort avant qu’il ne se referme', next: 'c18_ip_maitrise_r', flags: { s07Maitrise: 'lire' }, best: true },
        { label: 'Frapper la première', next: 'c18_ip_maitrise_r', flags: { s07Maitrise: 'frapper' } },
        { label: 'Attendre qu’il frappe le premier', next: 'c18_ip_maitrise_r', flags: { s07Maitrise: 'attendre' } },
      ],
    },
    c18_ip_maitrise_r: duelScene('s07', 1, 'Duel · La signature d’Alamma', BG_PORTE, M_HERITAGE,
      pick('s07Maitrise', {
        lire: 'Ses doigts tracent le contre-glyphe à l’envers, comme il le lui avait appris sans le savoir. L’étreinte se dénoue. Alamma hausse un sourcil : sa fille vient de le surprendre, et son emprise a reculé.',
        frapper: 'Un trait d’Arcane pure jaillit de sa paume. Alamma le dévie d’un revers, mais il a dû le dévier. Iriana gagne un pas, puis un autre.',
        attendre: 'Elle attend. Il ne frappe pas : il serre. Le sort se referme sur elle avant qu’elle ne comprenne qu’il était déjà lancé.',
      }),
      'c18_ip_domination', [irianaStern]),
    c18_ip_domination: {
      ...duelScene('s07', 2, 'Duel · Domination', BG_PORTE, M_HERITAGE,
        `Le troisième sort ne lui laisse rien à briser. Il tombe sur elle de tout son poids ; l’air se fissure autour d’elle. Son père n’a même pas levé la voix. Il lui reste un fil.`,
        null, [irianaTroubled]),
      choices: [
        { label: 'Garder un fil d’Arcane au fond de soi', next: 'c18_ip_domination_r', flags: { s07Garde: 'esprit' }, best: true },
        { label: 'Soutenir son regard', next: 'c18_ip_domination_r', flags: { s07Garde: 'regard' } },
        { label: 'Lâcher prise pour reprendre souffle', next: 'c18_ip_domination_r', flags: { s07Garde: 'lacher' } },
      ],
    },
    c18_ip_domination_r: withNext(duelScene('s07', 3, 'Duel · Domination', BG_PORTE, M_HERITAGE,
      pick('s07Garde', {
        esprit: 'Elle replie ce qui lui reste d’Arcane au creux de sa poitrine, minuscule, têtu. Il peut l’écraser. Il ne peut pas le trouver.',
        regard: 'Elle lève les yeux vers lui. Elle ne gagnera pas ce duel-là, pas maintenant, mais elle ne lui donnera pas la satisfaction de baisser la tête.',
        lacher: 'Elle relâche tout pour reprendre son souffle. C’est l’ouverture qu’il attendait : l’emprise s’engouffre dans le vide qu’elle a laissé.',
      }),
      null, [irianaTroubled]), 'c18_pacte_valurn', () => (calc('s07', 3).arcane <= 0 ? 'c18_ip_gameover_brisee' : null)),
    c18_ip_flux: {
      ...duelScene('s07', 4, 'Pivot · Le flux de Valurn', BG_PORTE, M_HERITAGE,
        `Le fragment de Valurn coule en elle : Ombre, Chaos, Mort. Il faut l’accueillir sans le saisir, avant qu’il ne la déchire.`,
        null, [irianaTroubled], { freveal: 'chaos', fprev: 3 }),
      fqte: { label: 'Stabiliser le flux', ms: () => 4500 + calc('s07', 3).arcane * 400 + (flags().s07Garde === 'esprit' ? 1000 : 0), fail: 'c18_ip_gameover_chaos' },
      choices: [{ label: '⚡ Ouvrir l’Arcane au flux', next: 'c18_ip_flux_r', flags: { s07Flux: 'accord' }, best: true }],
    },
    c18_ip_flux_r: duelScene('s07', 5, 'Pivot · Le flux de Valurn', BG_PORTE, M_HERITAGE,
      `Elle ne saisit rien. Elle laisse la chose trouver sa place, comme une eau trouve sa pente. Le halo sombre s’adoucit et se modèle à son Arcane. La douleur reste, mais elle a une forme. L’emprise de son père vient de se fendre.`,
      'c18_peu_importe', [irianaTroubled]),
    c18_ip_renversement: {
      ...duelScene('s07', 6, 'Duel · Renversement', BG_PORTE, M_HERITAGE,
        `Il recule vers la faille. Ombre, Chaos et Mort répondent à sa main. Encore un pas, et il sera hors d’atteinte.`,
        null, [irianaStern]),
      get choices() {
        const list = [
          { label: 'L’enserrer d’ombres', next: 'c18_ip_renversement_r', flags: { s07Renversement: 'retenir' }, best: true },
          { label: 'Un trait de magie mortifère', next: 'c18_ip_renversement_r', flags: { s07Renversement: 'mort' } },
          { label: 'Exiger une réponse', next: 'c18_ip_renversement_r', flags: { s07Renversement: 'question' } },
        ];
        if (flags().s07Garde === 'esprit') list.unshift({ label: 'Tresser les trois forces autour de son Arcane', next: 'c18_ip_renversement_r', flags: { s07Renversement: 'tresse' } });
        return list;
      },
    },
    c18_ip_renversement_r: duelScene('s07', 7, 'Duel · Renversement', BG_PORTE, M_HERITAGE,
      () => `${({
        question: '« Le pacte ! crie-t-elle. Dis-moi comment le briser ! »\n\nAlamma la regarde, et pour la première fois, il hésite. Il ne répond pas.',
        mort: 'Le trait mortifère part plus vite que sa pensée. Alamma l’arrête d’un mur d’énergie, mais le mur se fend, et lui avec, d’un pouce.',
        tresse: 'Elle tresse les trois forces autour du fil d’Arcane qu’elle a gardé. Pour la première fois, elles lui obéissent ensemble. Alamma recule sous le choc, et son emprise se brise net.',
      })[flags().s07Renversement] || 'Les vrilles noires jaillissent, plus vite que tout à l’heure. Elles se referment sur son poignet, sur sa cheville. Pendant une seconde, Iriana tient son père.'}

Le Chaos murmure plus fort, à présent. Il lui souffle de serrer. De détruire.`,
      'c18_chute_alamma', [irianaStern]),
    c18_ip_gameover_brisee: gameOver('s07', 3, 'Le fil se rompt', BG_PORTE,
      `Le fil se rompt. L’Arcane d’Iriana s’éteint sous l’emprise de son père, et avec elle, ce qu’elle était. Alamma la relève avec douceur, comme on relève une chose qui vous appartient.

Quand le fragment de Valurn arrive enfin, il ne trouve plus personne pour l’accueillir.`),
    c18_ip_gameover_chaos: gameOver('s07', 4, 'Consumée', BG_PORTE,
      `Elle referme son esprit sur le flux, trop tard, trop fort. Ombre, Chaos et Mort s’engouffrent dans chaque faille de son Arcane et la consument de l’intérieur.

Alamma la regarde tomber sans un mot. Puis il se retourne vers le portail.`),
    c18_s07_fin: branchEnd('Pendant ce temps', `Pendant ce temps, face au portail…

Ce qu’Iriana laisse derrière elle continue sans elle. Là-bas, la nuit bascule, et le récit rejoint ceux qui s’y tiennent encore.`, [], 'c18_cg_s07_24_la_foret_sans_iriana', M_HORREUR),

    // ───── S08 · Remerii, Hylee, Bhaal (obligatoire) ─────
    c18_bh_blizzard: {
      ...duelScene('s08', 0, 'Final · Le Gardien de Givre', BG_GIVRE, M_BLIZZARD,
        `Le Gardien de Givre attend sa volonté. Chaque rafale qu’elle lui donne, la cicatrice sous son cœur la lui fera payer.`,
        null, [remeriiStrict], { fintro: true }),
      choices: [
        { label: 'Dresser le Gardien en rempart', next: 'c18_bh_blizzard_r', flags: { s08Gardien: 'rempart' }, best: true },
        { label: 'Lancer le Gardien droit sur Bhaal', next: 'c18_bh_blizzard_r', flags: { s08Gardien: 'assaut' } },
        { label: 'Tout jeter dans la tempête', next: 'c18_bh_blizzard_r', flags: { s08Gardien: 'tout' } },
      ],
    },
    c18_bh_blizzard_r: withNext(duelScene('s08', 1, 'Final · Le Gardien de Givre', BG_GIVRE, M_BLIZZARD,
      pick('s08Gardien', {
        rempart: 'Le Gardien se dresse entre elle et le démon, un mur de glace vivante. Bhaal le frappe, et le mur tient. Il ne recule pas, mais il ne passe pas.',
        assaut: 'Le Gardien s’élance. Ses poings de givre heurtent Bhaal en pleine poitrine et le font plier d’un genou. Remerii, elle, sent le prix monter dans sa poitrine.',
        tout: 'Elle jette tout dans la tempête. Le Gardien rugit, Bhaal recule sous l’assaut, et quelque chose cède sous les côtes de Remerii, quelque chose qui n’aurait jamais dû céder.',
      }),
      null, [remeriiStrict]), 'c18_sceau', () => (calc('s08', 2).blizzard <= 0 ? 'c18_bh_gameover_blizzard' : null)),
    c18_choix_hylee: {
      ...scene('Dans la tempête', BG_GIVRE, M_BLIZZARD, 'Narrateur',
        `Le vent arrache les mots d’Hylee avant qu’elle ne les forme. Lesquels garder ?`,
        null, [hylee, remeriiSad]),
      pov: 'hylee',
      choices: [
        { label: '« Je ne te laisse pas seule. »', next: 'c18_reponse_hylee', flags: { s08Reponse: 'seule' } },
        { label: 'Tendre la main, sans un mot', next: 'c18_reponse_hylee', flags: { s08Reponse: 'main' } },
      ],
    },
    c18_reponse_hylee: scene('Dans la tempête', BG_GIVRE, M_BLIZZARD, 'Narrateur',
      () => ({
        confiance: 'Remerii avait dit qu’elle reviendrait. Hylee est venue la chercher, voilà tout.\n\n',
        peur: 'Cette fois, Hylee ne laissera pas un nom mourir au bord de ses lèvres.\n\n',
      }[flags().s02Adieu] || '') + (flags().s08Reponse === 'main'
        ? `Hylee ne dit rien. Elle tend la main, paume ouverte, et Remerii reconnaît le geste avant même de comprendre d’où il vient.`
        : `« Je ne te laisse pas seule », dit Hylee.

Les mots sont minuscules dans la tempête. Remerii les entend quand même.`),
      'c18_souvenir_lien', [hylee, remeriiSurprised]),
    c18_choix_arcane: {
      ...scene('L’Arcane', BG_GIVRE, M_BLIZZARD, 'Narrateur',
        () => `${flags().s08Brulure ? 'Ses doigts brûlent encore. ' : ''}L’Arcane gronde de partout. Hylee tend la main.`,
        null, [hylee]),
      pov: 'hylee',
      choices: [
        { label: 'L’attraper au vol', next: 'c18_arcane_brule', flags: { s08Brulure: true } },
        { label: 'La laisser venir', next: 'c18_bh_sync', flags: { s08Arcane: 'accueillie' }, best: true },
      ],
    },
    c18_arcane_brule: scene('Trop vite', BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Ses doigts se referment sur le vide. Le froid la mord jusqu’au coude, l’Arcane lui file entre les doigts comme une eau brûlante.

Si tu refermes la main trop vite, elle te brûlera.

Hylee rouvre la main, haletante. La leçon de Remerii est encore là, au creux de sa paume.`,
      'c18_choix_arcane', [hylee]),
    c18_bh_sync: {
      ...duelScene('s08', 2, 'Pivot · Synchronisation', BG_GIVRE, M_BLIZZARD,
        `Le blizzard hurle. Entre chaque flocon, l’Arcane danse. Il faut s’accorder au souffle de Remerii, ni trop tôt ni trop tard.`,
        null, [hylee, remeriiSad], { freveal: 'flux', fprev: 2, pov: 'hylee' }),
      fqte: {
        label: 'Synchronisation',
        okFlags: { s08Sync: 'ok' },
        ms: () => { const f = flags(); return 5000 + (f.s08Reponse ? 800 : 0) + (f.s02Adieu === 'confiance' ? 800 : 0) + (((state.stats || {}).lien || 0) >= 8 ? 800 : 0) - (f.s08Brulure ? 600 : 0); }, // une main refermée trop tôt se paie (cf. panneau tandem)
        fail: 'c18_bh_gameover_sync',
      },
      choices: [{ label: '⚡ S’accorder au souffle de Remerii', next: 'c18_bh_sync_r', flags: { s08Sync: 'ok' }, best: true }],
    },
    c18_bh_sync_r: duelScene('s08', 3, 'Pivot · Synchronisation', BG_GIVRE, M_BLIZZARD,
      () => `${flags().s08Reponse === 'main' ? 'Sa main est toujours tendue. ' : flags().s08Reponse === 'seule' ? 'Je ne te laisse pas seule. ' : ''}Le courant passe d’elle à Remerii sans un heurt. Pour la première fois de la nuit, le blizzard reprend des forces au lieu d’en prendre.`,
      'c18_conduit', [hylee, remeriiSurprised], { pov: 'hylee' }),
    c18_bh_dragon: {
      ...duelScene('s08', 3, 'Final · Le dragon de glace', BG_GIVRE, M_BLIZZARD,
        `Le dragon et le démon s’affrontent. Remerii vacille ; Hylee la tient. Où porter le dernier assaut ?`,
        null, [remeriiStrict], { fprev: 3 }),
      choices: [
        { label: 'Repousser Bhaal vers le portail', next: 'c18_bh_dragon_r', flags: { s08Dragon: 'portail' }, best: true },
        { label: 'Viser la gorge du démon', next: 'c18_bh_dragon_r', flags: { s08Dragon: 'gorge' } },
        { label: 'Ménager Remerii, tenir la ligne', next: 'c18_bh_dragon_r', flags: { s08Dragon: 'tenir' } },
      ],
    },
    c18_bh_dragon_r: withNext(duelScene('s08', 4, 'Final · Le dragon de glace', BG_GIVRE, M_BLIZZARD,
      pick('s08Dragon', {
        portail: 'Le dragon charge et pousse, et Bhaal recule d’un pas vers la faille, puis d’un autre. Remerii paie chaque pas d’un souffle qu’elle n’a plus.',
        gorge: 'Le dragon plonge sur la gorge du démon et y plante ses crocs. Bhaal rugit, plie, mais ses griffes trouvent la gorge du dragon en retour.',
        tenir: 'Hylee resserre sa prise. Le courant ralentit, s’apaise ; le dragon tient la ligne sans s’épuiser. Bhaal ne recule pas, mais il n’avance plus.',
      }),
      null, [remeriiStrict]), 'c18_valurn_renvoi', () => { const v = calc('s08', 4); return v.blizzard <= 0 ? 'c18_bh_gameover_blizzard' : v.pression > 5 ? 'c18_bh_gameover_bhaal' : null; }),
    c18_bh_fin: duelScene('s08', 5, 'Final · Bhaal repoussé', BG_GIVRE, M_BHAAL,
      `La pression de Bhaal retombe à rien. Le démon suprême est repoussé, mais le portail tient encore, affaibli, ouvert sur ce qui attend de l’autre côté.`,
      'c18_remerii_tombe', [hylee, remeriiStrict]),
    c18_bh_gameover_blizzard: gameOver('s08', 4, 'Le blizzard cède', BG_GIVRE,
      `Le sceau se réveille avant la fin. La tempête se brise sur Remerii elle-même, le Gardien s’effondre en poussière de givre, et Bhaal enjambe ce qui reste du blizzard.

Il passe le portail dans l’autre sens. Plus rien ne le retient.`),
    c18_bh_gameover_bhaal: gameOver('s08', 4, 'Bhaal passe', BG_GIVRE,
      `Le dragon tient la ligne, mais la ligne ne suffit plus. Bhaal pèse de tout son poids contre la tempête, pas après pas, jusqu’à ce que le blizzard s’ouvre devant lui comme une porte.

Il franchit le portail. Derrière lui, l’Ombre se déverse sur Medig.`),
    c18_bh_gameover_sync: gameOver('s08', 2, 'Le courant se rompt', BG_GIVRE,
      `Hylee referme la main trop tôt. L’Arcane lui file entre les doigts, le courant se rompt, et le blizzard de Remerii s’éteint d’un coup.

Bhaal franchit la tempête morte et passe le portail.`),

    c18_fin: {
      ...scene('Fin du Chapitre XVIII', BG_ALGRATAL, M_DRAVEN, 'Narrateur',
        `Fin du Chapitre XVIII · Début de la fin.`, null, [hyleeF('calme', 'center')]),
      chapterEnd: true,
      get choices() {
        return flags().finaleReplay
          ? [{ label: 'Terminer la relecture', next: '__finale_replay_end' }, { label: 'Continuer', next: 'c19_trone' }]
          : [{ label: 'Continuer', next: 'c19_trone' }, { label: 'Retour au menu', next: 'menu' }];
      },
    },

    c18_draven_seul: { ...scene("Oublié", "c18_cg_s06_01_le_front_avance", M_DRAVEN, 'Narrateur',
      `La bataille fait rage. Le front avance, repoussant les derniers Obscurcis. Les Sylviniens progressent, inexorables. Mais dans le chaos du combat, certains sont restés en arrière. Oubliés.

Draven est l’un d’eux.

Il ne sait plus exactement depuis combien de temps il s’est retrouvé isolé. Les combats, le tumulte, les cris… tout est allé trop vite. Il se souvient du moment de victoire. D’accomplissement quand il a vaincu le dernier Obscurcis… mais il fut ramené à la réalité quand les premiers morts se sont relevés. Il était entouré de cadavres…

Maintenant, il est seul, entouré de morts ne demeurant pas dans le trépas.`,
      "c18_draven_seul_2", []), hideChars: true, camera: "recul" },
    c18_draven_seul_2: { ...scene("Oublié", "c18_cg_s06_02_la_crevasse", M_DRAVEN, 'Narrateur',
      `Il se tient debout dans une crevasse rocheuse, encerclé. Les morts avancent, un torrent d’ombres et de chair putréfiée, des créatures qui n’auraient jamais dû marcher à nouveau. Il les regarde, le regard dur, impassible. Ils sont trop nombreux.

Il respire profondément.`,
      "c18_dp_crevasse", []), hideChars: true, camera: "recul" },
    c18_pere: scene("Père ?", BG_CREVASSE, M_DRAVEN, 'Narrateur',
      `Ses muscles le brûlent. Son bras tremble sous le poids de son épée. Il est fatigué. Epuisé. Mais il n’a pas le droit de tomber. Il est acculé. Sa seule issue est temporaire… s’enfoncer dans la grotte derrière lui, et gagner quelques minutes de plus… mais un bruit parasite grésille soudainement.`,
      "c18_pere_2", [dravenSoot]),
    c18_pere_2: { ...scene("Père ?", "c18_cg_s06_03_le_parchemin", M_DRAVEN, 'Narrateur',
      `Il baisse les yeux. Son parchemin de communication.

Il n’a même pas réalisé qu’il était encore actif. Et une voix résonne.

« Père ? »

Son cœur manque un battement.`,
      "c18_pere_3", []), hideChars: true, camera: "approche", voices: [["« Père ? »", "Lineva"]] },
    c18_pere_3: scene("Père ?", BG_CREVASSE, M_DRAVEN, 'Narrateur',
      `Lineva.

Il reste figé une seconde, pris au dépourvu. Elle essaie de le contacter. Seuls quelques mots échappent à son souffle.`,
      "c18_dp_lineva", [dravenSoot]),
    c18_je_rentre: { ...scene("Je rentre bientôt", "c18_cg_s06_04_je_rentre_bientot", M_DRAVEN, 'Narrateur',
      `« Je rentre bientôt… »

Sa voix est rauque, brisée. Il sait qu’il ment. Mais il veut qu’elle l’entende.`,
      "c18_je_rentre_2", []), hideChars: true, camera: "approche", voices: [["« Je rentre bientôt… »", "Draven"]] },
    c18_je_rentre_2: { ...scene("Je rentre bientôt", "c18_cg_s06_05_epee_relevee", M_DRAVEN, 'Narrateur',
      `Qu’elle y croie. Puis il relève son épée, une nouvelle flamme brûlant en lui. Dans ce calvaire infini… il prend conscience que sa fille est toujours en vie. Cela lui suffit, maintenant, son combat l’attend.`,
      "c18_dp_echo", []), hideChars: true, camera: "approche" },
    c18_grotte: { ...scene("La grotte", "c18_cg_s06_06_les_morts_frappent", M_DRAVEN, 'Narrateur',
      `Mais ce sont les morts qui frappent les premiers.

Il évite. Il contre. Il frappe.

Son épée fend l’air, tranchant la gorge d’une créature qui n’a plus d’humain que l’ombre de son armure. Il pivote, esquive un coup, enfonce sa lame dans un torse décomposé. Mais ils sont des dizaines.

Il frappe encore. Encore.`,
      "c18_grotte_2", []), hideChars: true, camera: "impact" },
    c18_grotte_2: scene("La grotte", BG_CREVASSE, M_DRAVEN, 'Narrateur',
      `Mais chaque mouvement lui arrache un peu plus de force. Il sent ses muscles hurler. Son souffle est court, son corps à bout. Il va mourir ici.`,
      "c18_grotte_3", [dravenAngry]),
    c18_grotte_3: { ...scene("La grotte", "c18_cg_s06_07_la_paroi", M_DRAVEN, 'Narrateur',
      `Alors il observe autour de lui. Des roches, une paroi instable… la grotte… S’il la fait s’effondrer, il peut les enterrer sous des tonnes de pierres.`,
      "c18_dp_grotte", []), hideChars: true, camera: "approche" },
    c18_temporise: { ...scene("Dans les entrailles de la montagne", "c18_cg_s06_09_tenir_encore", M_DRAVEN, 'Narrateur',
      `Il n’hésite donc pas. Il court de toutes ses forces dans les entrailles de la montagne, suivi de près par les cadavres animés. Il temporise à l’intérieur, affrontant une marée noire et en proie à la décomposition. Ses coups se font lourds, las, mais déterminés. Il doit tenir, ne serait-ce qu’un peu plus longtemps. Il les laisse s’accumuler, encore et encore, combattant le fléau autant qu’il ne peut. Sa lame tranche la chair, sa garde fracasse les os, et son armure absorbe les chocs… puis c’est le moment. Il s’ouvre un passage, traversant la foule, emportant avec lui un maximum de non-morts. L'amiral parvient, dans un sursaut de rage et dans une volonté de réussite, à regagner l’entrée de la grotte.`,
      "c18_dp_voute", []), hideChars: true, camera: "approche" },
    c18_effondrement: { ...scene("Maintenant !", "c18_cg_s06_11_premier_coup", M_DRAVEN, 'Narrateur',
      `Maintenant ! Il frappe le sol, une première fois.

Les roches tremblent.

Un cadavre lui bondit dessus. Il l’attrape, l’envoie valser d’un coup d’épaule.`,
      "c18_effondrement_2", []), hideChars: true, camera: "impact" },
    c18_effondrement_2: { ...scene("Maintenant !", "c18_cg_s06_12_deuxieme_coup", M_DRAVEN, 'Narrateur',
      `Il frappe une deuxième fois. Un grondement sourd.`,
      "c18_effondrement_3", []), hideChars: true, camera: "approche" },
    c18_effondrement_3: { ...scene("Maintenant !", "c18_cg_s06_13_l_epaule", M_DRAVEN, 'Narrateur',
      `Un autre mort surgit. Il bloque avec son bras. Un craquement retentit. Son épaule. La douleur est atroce, mais il tient bon.`,
      "c18_effondrement_4", []), hideChars: true, camera: "approche" },
    c18_effondrement_4: { ...scene("Maintenant !", "c18_cg_s06_14_l_effondrement", M_DRAVEN, 'Narrateur',
      `Un dernier coup. La roche cède, la grotte s’effondre, la montagne s’affaisse dans une réaction en chaîne monumentale…

Puis…

Le silence.`,
      "c18_remerii_draven", []), hideChars: true, camera: "impact" },
    c18_remerii_draven: scene("Il a l’air d’attendre", BG_CREVASSE, M_BOND, 'Narrateur',
      `La bataille a continué sans lui. Le front a avancé, laissant derrière lui un champ de ruines.`,
      "c18_remerii_draven_2", [remeriiSad]),
    c18_remerii_draven_2: { ...scene("Il a l’air d’attendre", "c18_cg_s06_15_remerii_dans_les_ruines", M_BOND, 'Narrateur',
      `Remerii marche seule. Séparée d’Iriana à l’initiative de la princesse afin de chercher des survivants. Mais à mesure qu’elle s’éloigne des autres, une sensation lourde l’envahit. Une pression sourde dans sa poitrine. Un mauvais pressentiment.

Puis, elle le voit.

Là, au milieu des gravats.

Draven.`,
      "c18_remerii_draven_3", []), hideChars: true, camera: "recul" },
    c18_remerii_draven_3: { ...scene("Il a l’air d’attendre", "c18_cg_s06_16_la_decouverte", M_BOND, 'Narrateur',
      `Son dos est appuyé contre une roche, son épée fichée dans le sol entre ses jambes.

Il ne bouge pas.

Son visage est calme. Ses yeux, à demi-ouverts, fixent un point invisible.

Il a l’air d’attendre.`,
      "c18_remerii_draven_4", []), hideChars: true, camera: "approche" },
    c18_remerii_draven_4: { ...scene("Il a l’air d’attendre", BG_CREVASSE, M_BOND, 'Narrateur',
      `Elle s’approche lentement.

« Draven… ? »

Aucune réponse.

Ses lèvres sont entrouvertes, comme s’il avait voulu dire quelque chose… et qu’il s’était arrêté en plein souffle.`,
      "c18_remerii_draven_5", [remeriiSad]), voices: [["« Draven… ? »", "Remerii"]] },
    c18_remerii_draven_5: { ...scene("Il a l’air d’attendre", "c18_cg_s06_17_la_main_sur_l_epaule", M_BOND, 'Narrateur',
      `Elle s’agenouille devant lui, pose une main tremblante sur son épaule. Son corps est froid.

Elle baisse les yeux… et comprend.

Il n’a aucune blessure mortelle. Pas de sang. Pas de coup fatal. Il est juste… fatigué. Draven n’est pas tombé sous les coups. Il est mort d’épuisement.`,
      "c18_remerii_draven_6", []), hideChars: true, camera: "approche" },
    c18_remerii_draven_6: { ...scene("Il a l’air d’attendre", "c18_cg_s06_18_les_plaques", M_BOND, 'Narrateur',
      `La fatigue, les combats, la perte des siens… il est simplement parti après avoir accompli son maximum. Elle l’observe de haut en bas… mais un détail attire son attention. Dans chaque main, l’Amiral renferme ce qui lui est le plus cher. A droite, toutes les plaques qu’il a ramassées. L’identification des siens tombés au combat, mais ce qui fait saccader le souffle de Remerii est le médaillon qu’il tient dans son autre main.`,
      "c18_remerii_draven_7", []), hideChars: true, camera: "approche" },
    c18_remerii_draven_7: { ...scene("Il a l’air d’attendre", "c18_cg_s06_19_le_medaillon", M_BOND, 'Narrateur',
      `Elle le prend, l’ouvre, et y découvre deux personnes gravées respectivement de chaque côté. L’une est assez âgée, comme Draven, sans doute sa femme. La deuxième elle est beaucoup plus jeune, à peine plus vieille que Remerii. La ressemblance entre les deux est frappante, deux brunes, au visage dur, mais bon. Elles sont heureuses, et sourient. Dans cette même main se trouve le parchemin de communication, désactivé. L’Archimage lève les yeux et détaille le visage de l’homme. Il s’est éteint en paix…`,
      "c18_remerii_draven_8", []), hideChars: true, camera: "approche" },
    c18_remerii_draven_8: { ...scene("Il a l’air d’attendre", "c18_cg_s06_20_un_dernier_geste", M_BOND, 'Narrateur',
      `Elle ferme lentement les yeux. Et, sans un mot, elle lui prend doucement la main.

Le vent souffle autour d’eux.

Un dernier adieu.

Remerii se repose à ses côtés,`,
      "c18_remerii_draven_9", []), hideChars: true, camera: "approche" },
    c18_remerii_draven_9: { ...scene("Il a l’air d’attendre", "c18_cg_s06_21_le_silence_qu_il_merite", M_BOND, 'Narrateur',
      `et lui accorde le silence qu’il mérite…`,
      "c18_dp_adieu", []), hideChars: true, camera: "recul" },
    c18_trop_tard: { ...scene("Trop tard", "c18_cg_amanea_01_trop_tard", M_PLAINTE_I, 'Narrateur',
      `À quelques lieues de là,

Le silence règne lorsque Iriana et Tia atteignent les lieux. Trop tard.

L’air est épais, chargé de cendres et de l’odeur entêtante du soufre. La terre est ravagée par le combat qui s’est déroulé ici, creusée de sillons noirs où le feu magique a laissé sa marque. Mais tout cela n’a plus d’importance.

Au centre du chaos, Amanea gît.

Son corps, déformé par la puissance démoniaque qu’elle avait invoquée, n’est plus que l’ombre d’elle-même. Sa peau fissurée, marquée de cicatrices, dont ses craquelures habituellement embrasées sont maintenant éteintes, dénuée de magie, dénuée de vie. Elle est glacée, pacifiée. Ses traits sont figés dans une expression indéchiffrable, entre la douleur et une étrange forme d’incompréhension. Ses ailes, jadis majestueuses, sont brisées, repliées sur elles-mêmes dans une posture morbide.

Et derrière elle, le portail brûle.

Des langues de flammes cramoisies serpentent le long des runes démoniaques gravées dans la pierre. Un brasier infernal, une blessure béante dans le tissu même de leur monde. Iriana s’en approche, le cœur serré. Le portail s’active lentement. Ce n’est plus une simple construction de pierre et d’énergie. C’est une entité en soi. Il aspire, avale, réclame. Il est affamé de chaos.`,
      "c18_soeur_en_deuil", []), hideChars: true, camera: "recul" },
    c18_soeur_en_deuil: { ...scene("Une sœur en deuil", "c18_cg_amanea_01_trop_tard", M_PLAINTE_I, 'Narrateur',
      `Iriana ne regarde pas Tia immédiatement. Elle n’ose pas.

Elle attend une réaction. Une explosion de colère, un jugement froid, une sentence prononcée d’un ton impérial. Mais rien ne vient.`,
      "c18_soeur_en_deuil_2", []), hideChars: true },
    c18_soeur_en_deuil_2: { ...scene("Une sœur en deuil", "c18_cg_amanea_04_soeur_en_deuil", M_PLAINTE_I, 'Narrateur',
      `Lorsque finalement elle tourne la tête, elle ne voit pas l’impératrice Sylvinienne toute-puissante qu’elle a toujours connue. Elle voit une sœur en deuil.`,
      "c18_soeur_en_deuil_3", []), hideChars: true, camera: "approche" },
    c18_soeur_en_deuil_3: { ...scene("Une sœur en deuil", "c18_cg_amanea_04b_yeux_eteints", M_PLAINTE_I, 'Narrateur',
      `Tia s’est figée, debout face au cadavre de sa jumelle, les lèvres entrouvertes, les yeux éteints. Puis, lentement, elle s’agenouille. Ce n’était pas prévu.

Iriana l’observe, troublée. Elle n’a jamais vu Tia ainsi. Tia, la dure, l’implacable, la souveraine de Sylvinia, celle qui n’accorde ni pardon ni pitié.

Mais en cet instant, elle n’est rien de tout cela.`,
      "c18_soeur_en_deuil_4", []), hideChars: true, camera: "approche" },
    c18_soeur_en_deuil_4: { ...scene("Une sœur en deuil", "c18_cg_amanea_05_la_main_de_tia", M_PLAINTE_I, 'Narrateur',
      `Ses mains gantées de cuir effleurent la peau grise et craquelée d’Amanea, là où la lame a frappé. Elle n’exprime pas sa douleur par des mots, pas par des pleurs. Elle reste immobile, simplement là, face à cette sœur qu’elle a tant combattue. Ses yeux se chargent de tout.

Puis, dans un souffle presque brisé, elle murmure :

« J’aurais peut-être dû l’écouter. »

Iriana tressaille.

« Grand-mère ? »

L’impératrice ne répond pas tout de suite. Son regard reste fixé sur le cadavre d’Amanea, comme si elle cherchait quelque chose. Une vérité qu’elle a ignorée trop longtemps. Un détail qu’elle aurait dû voir.

« Elle n’a jamais été comme moi. »

Sa voix est basse, rauque. Fatiguée.

« Elle a toujours été… autre. Trop fragile, trop fougueuse. Trop instable. Trop passionnée. C’est ce que je me répétais, encore et encore. J’ai cru qu’elle était une menace, une faiblesse à contrôler, à écarter, comme notre mère me l’a toujours répété. »

Son regard doré se voile d’un éclat que Iriana ne lui connaissait pas.

« Mais je crois qu’au fond… elle voulait simplement être libre. »`,
      "c18_journal", []), hideChars: true, camera: "approche", voices: [["« J’aurais peut-être dû l’écouter. »", "Tia"], ["« Grand-mère ? »", "Iriana"], ["« Elle n’a jamais été comme moi. »", "Tia"], ["« Elle a toujours été… autre. Trop fragi", "Tia"], ["« Mais je crois qu’au fond… elle voulait", "Tia"]] },
    c18_journal: { ...scene("Elle a essayé", "c18_cg_amanea_05_la_main_de_tia", M_PLAINTE_I, 'Narrateur',
      `Iriana se mord la lèvre.

« Elle a essayé. »`,
      "c18_journal_2", []), hideChars: true, voices: [["« Elle a essayé. »", "Iriana"]] },
    c18_journal_2: { ...scene("Elle a essayé", "c18_cg_amanea_07_le_bois_du_piano", M_PLAINTE_I, 'Narrateur',
      `Elle s’agenouille à son tour, posant une main hésitante sur le bras d’Amanea. La peau est froide, presque statufiée. Elle ferme les yeux un instant. L’Impératrice sort de sa poche une pièce de piano abîmée.

Le bois ancien, marqué par le temps, repose dans la paume ouverte de la Reine noire. Iriana la regarde, avec un sourire douloureux.

« J’ai vu ce qu’elle était vraiment. »

Tia tourne lentement la tête vers elle, un pli de doute entre ses sourcils.

Iriana continue, le regard baissé.`,
      "c18_journal_3", []), hideChars: true, camera: "approche", voices: [["« J’ai vu ce qu’elle était vraiment. »", "Iriana"]] },
    c18_journal_3: { ...scene("Elle a essayé", "c18_cg_amanea_08_le_journal", M_PLAINTE_I, 'Narrateur',
      `« J’ai trouvé son journal, ses souvenirs. J’ai vu ce qu’elle voulait. Ce qu’elle craignait. Elle n’était pas un monstre. Elle cherchait… l’approbation. »

Elle relève la tête, plongeant son regard dans celui de sa tante.

« Elle s’est toujours battue pour ce qu’elle croyait juste. Peut-être même plus que nous tous. »

Tia ne nie pas. Elle ne peut pas.`,
      "c18_journal_4", []), hideChars: true, camera: "approche", voices: [["« J’ai trouvé son journal, ses souvenirs", "Iriana"], ["« Elle s’est toujours battue pour ce qu’", "Iriana"]] },
    c18_journal_4: { ...scene("Elle a essayé", "c18_cg_amanea_09_je_savais", M_PLAINTE_I, 'Narrateur',
      `Elle baisse les yeux, posant son front contre son poing fermé. Un geste si humain, si vulnérable, qu’Iriana peine à croire ce qu’elle voit.

« Je savais ce qui l’attendait. »

Sa voix est à peine un souffle.

Iriana fronce les sourcils.

« Qu’est-ce que tu veux dire ? »

Tia ne répond pas tout de suite.`,
      "c18_journal_5", []), hideChars: true, camera: "approche", voices: [["« Je savais ce qui l’attendait. »", "Tia"], ["« Qu’est-ce que tu veux dire ? »", "Iriana"]] },
    c18_journal_5: { ...scene("Elle a essayé", "c18_cg_amanea_10_cheveux_blancs", M_PLAINTE_I, 'Narrateur',
      `Ses doigts glissent sur les cheveux blancs d’Amanea, écartant doucement quelques mèches tombées sur son visage figé.

« Elle est ma sœur. »

Elle inspire profondément, sa poitrine se soulevant dans un effort visible.

« Et par ma faute… elle ne connaîtra jamais le repos qu’elle devrait avoir… »`,
      "c18_regret", []), hideChars: true, camera: "approche", voices: [["« Elle est ma sœur. »", "Tia"], ["« Et par ma faute… elle ne connaîtra jam", "Tia"]] },
    c18_regret: scene("Du regret", BG_PORTE_FERMEE, M_PLAINTE_I, 'Narrateur',
      `Iriana sent son cœur se serrer.

Elle comprend.

Tia savait.

Elle savait ce qui arriverait à Amanea si la bataille d’aujourd’hui était menée à son terme. Elle connaissait leurs destins.

Et malgré tout… elle les a conduites à ce moment.

La culpabilité est écrasante.

Un silence tendu plane entre elles, uniquement troublé par le portail qui brûle, dévore et attend.`,
      "c18_regret_2", [irianaSad, tia('troubled')]),
    c18_regret_2: { ...scene("Du regret", "c18_cg_amanea_11_du_regret", M_PLAINTE_I, 'Narrateur',
      `Iriana n’a pas les mots.

Elle n’a plus de colère, plus d’amertume. Seulement une immense tristesse. Pour la première fois, elle voit quelque chose de différent dans les yeux de Tia. Quelque chose de plus fragile, de plus humain.

Du regret.

Le silence pèse, lourd comme une chape de plomb. Tout autour d’elles semble s’éloigner, comme si le monde entier s’était replié sur cet instant figé dans le temps. Le portail gronde derrière elles, affamé, insatiable, mais ni Iriana ni Tia n’y prêtent attention. Elles ne voient que le corps inerte d’Amanea, étendu devant elles, une ombre déchue aux ailes brisées, une reine tombée dont le destin tragique semble enfin scellé. Tia ne dit rien. Elle reste figée, droite, imposante, mais ce n’est qu’une façade. L’impératrice n’est plus une impératrice en cet instant. Elle est simplement une sœur, une jumelle privée de son autre moitié, une guerrière qui a remporté une bataille qu’elle n’a jamais voulu vraiment gagner. Elle se sent vide. Elle a perdu une, si ce n’est son objectif… sa raison de vivre.`,
      "c18_souvenirs", []), hideChars: true, camera: "approche" },
    c18_souvenirs: scene("Les jardins d’Al’Gratal", BG_PORTE_FERMEE, M_PLAINTE_I, 'Narrateur',
      `Ses doigts effleurent une fois de plus la peau d’Amanea, froide, dure comme la pierre, marquée par les ravages de la corruption. Autrefois, cette chair avait été la même que la sienne. Autrefois, ces traits avaient été identiques aux siens. Amanea et elle étaient nées ensemble, avaient grandi ensemble, avaient marché dans les mêmes couloirs, appris sous le même toit. Elles avaient partagé leurs premiers rires, leurs premiers chagrins, leurs premiers espoirs… et leurs premières rancœurs.

Tia ferme les yeux. Elle se souvient.`,
      "c18_souvenirs_2", [irianaSad, tia('sad')]),
    c18_souvenirs_2: { ...scene("Les jardins d’Al’Gratal", "c18_cg_amanea_11a_jardins_al_gratal", M_PLAINTE_I, 'Narrateur',
      `Elle se souvient d’Amanea, enfant, qui la dépassait toujours d’un pas lorsqu’elles couraient dans les jardins d’Al’Gratal.`,
      "c18_souvenirs_3", []), hideChars: true, camera: "recul" },
    c18_souvenirs_3: { ...scene("Les jardins d’Al’Gratal", "c18_cg_amanea_11b_sous_les_constellations", M_PLAINTE_I, 'Narrateur',
      `Elle se souvient des nuits passées sous les constellations, allongées sur l’herbe humide, se racontant des histoires inventées, rêvant du monde qu’elles bâtiraient ensemble. Elles s’étaient jurées de ne jamais se séparer. Elle se souvient du regard enflammé de sa sœur lorsqu’elle lui parlait de ses idéaux, de son ambition, de cette passion dévorante qui la consumait. Elle se rappelle comment sa jumelle aspirait à la surpasser, non par rivalité, mais par le simple désir de lire la fierté dans son regard. Elle se souvient du moment où leurs chemins avaient commencé à diverger, où les premiers désaccords avaient laissé place aux premiers affrontements. Elle se souvient des disputes, des cris, des accusations. De ce jour fatidique où elles n’avaient plus été des sœurs, mais des ennemies.`,
      "c18_souvenirs_fin", []), hideChars: true, camera: "recul" },
    c18_souvenirs_fin: scene("Les jardins d’Al’Gratal", BG_PORTE_FERMEE, M_PLAINTE_I, 'Narrateur',
      `Elle rouvre les yeux. Amanea n’est plus.

Le conflit s’est terminé d’une seule lame, une lame qui n’a pas seulement transpercé le cœur d’une sœur… mais des deux jumelles. Iriana observe Tia, incapable de détourner le regard. Elle n’a jamais vu son impassible tante ainsi. Si immobile, si fragile. Tia respire lentement, son visage de marbre figé dans un calme trompeur, mais tout son être semble secoué d’une tempête intérieure. Alors, elle bouge enfin.`,
      "c18_etreinte", [irianaSad, tia('sad')]),
    c18_etreinte: { ...scene("J’aurais dû t’écouter", "c18_cg_amanea_13_larmes_de_tia", M_PLAINTE_I, 'Narrateur',
      `Elle avance doucement contre sa jumelle. Ses gestes sont lents, mesurés, comme si elle craignait qu’Amanea ne disparaisse en poussière à la moindre pression. Ses bras se tendent, et enfin… elle la prend dans ses bras.

Iriana écarquille les yeux.

Elle n’aurait jamais cru voir cela.

L’impératrice Sylvinienne, inflexible, intouchable, divine, tenant le corps sans vie de sa sœur ennemie, contre qui elle a mené une guerre presque millénaire.

« Oui… j’aurais dû t’écouter. »

Le murmure est à peine audible, mais il résonne comme un cri dans l’âme d’Iriana.

Tia presse son front contre la chevelure d’Amanea, fermant les yeux. Elle inspire profondément, mais son souffle tremble. Elle la berce doucement. Un geste intime, un geste qui n’a rien à voir avec la souveraine de Sylvinia. Ce n’est pas une impératrice qui pleure une ennemie. C’est une sœur qui pleure la moitié d’elle-même.

Iriana sent quelque chose changer en elle.

Elle a toujours considéré Tia comme une force inébranlable, une femme sans faiblesse, mais elle s’est trompée. Tia n’a jamais été inébranlable, elle s’est simplement forcée à l’être.

L’espace d’un instant, elle semble si humaine.

Leurs regards se croisent, et Iriana la voit.

C’est subtil, mais bien là

Tia verse quelques larmes, discrètes et rares…

pourtant, c’est bien plus qu’elle n’en a jamais laissé paraître.

Des larmes amères, des larmes de peines, des larmes de regrets`,
      "c18_etreinte_2", []), hideChars: true, camera: "approche", voices: [["« Oui… j’aurais dû t’écouter. »", "Tia"]] },
    c18_etreinte_2: { ...scene("J’aurais dû t’écouter", "c18_cg_amanea_14_le_silence", M_PLAINTE_I, 'Narrateur',
      `Mais à présent, il est trop tard. La lueur d'Amanea s'est éteinte à jamais, et aucun mot, aucun geste, ne pourra jamais recoudre les liens brisés par l'éternité impitoyable de la mort.

Tia relâche un soupir tremblant, serrant un peu plus sa sœur contre elle. Elle n’a plus d’armure, plus de masque. Elle n’a que ce chagrin qu’elle n’avait jamais laissé éclater.

Et pour la première fois, Iriana ne sait pas qui de sa tante ou d’elle-même souffre le plus.

Elle ne peut qu’observer le point final d’une histoire autrefois tissée d’espoir et de promesses silencieuses, d’une fraternité brisée, un lien déchiré par des années de conflits, de malentendus et d’orgueil, et dont il ne reste plus aujourd’hui que le silence pesant de la mort pour conclusion…`,
      "c18_ip_portail", []), hideChars: true, camera: "recul" },
    c18_alamma: { ...scene("Confrontation au Portail", "c18_cg_s07_01_sous_la_canopee", M_HERITAGE, 'Narrateur',
      `La forêt est silencieuse, trop silencieuse. Iriana avance, seule, sous la canopée tordue où les ombres semblent s’animer sous la pulsation du portail démoniaque. L’air est saturé d’une énergie poisseuse, presque vivante, qui s’infiltre dans sa peau, cherchant à déformer sa chair, sa volonté, son âme.

Le portail gronde.

Sa lumière cramoisie et noire déchire la nuit, projetant des éclairs de magie corrompue qui s’échappent par à-coups, comme les battements d’un cœur monstrueux.`,
      "c18_alamma_2", []), hideChars: true, camera: "approche" },
    c18_alamma_2: { ...scene("Confrontation au Portail", "c18_cg_s07_02_alamma_devant_la_porte", M_HERITAGE, 'Narrateur',
      `Et il est là.

Alamma.

Debout devant la faille béante, il contemple l’abîme. Un monde où les mortels ne sont pas invités… mais que certains ne peuvent éviter.

Ses vêtements nobles d’antan sont à moitié rongés par la magie du Chaos, son manteau effiloché traînant dans la boue sombre. Il ne vacille pas. Il se tient droit, tel un souverain devant son trône d’ombres.`,
      "c18_alamma_3", []), hideChars: true, camera: "recul" },
    c18_alamma_3: { ...scene("Confrontation au Portail", BG_PORTE, M_HERITAGE, 'Narrateur',
      `À ses pieds, les démons s’inclinent. Ils ne le menacent pas. Ils le reconnaissent. Ils le servent.

Iriana serre les poings.

« Tu es devenu l’un des leurs. »

Alamma ne répond pas immédiatement.

Il lève légèrement la tête, scrutant toujours l’intérieur du portail, comme un homme sur le point de plonger dans un océan sans fond.

Puis, d’une voix étrangement calme, il parle :

« Non, ma fille. Ce monde est déjà condamné. Je ne fais qu’accepter l’inévitable. »`,
      "c18_tu_es_trop_jeune", [irianaStern]), voices: [["« Tu es devenu l’un des leurs. »", "Iriana"], ["« Non, ma fille. Ce monde est déjà conda", "Alamma"]] },
    c18_tu_es_trop_jeune: scene("Un gouffre", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Iriana sent un frisson glacial lui courir le long de l’échine.`,
      "c18_tu_es_trop_jeune_2", [irianaStern]),
    c18_tu_es_trop_jeune_2: { ...scene("Un gouffre", "c18_cg_s07_03_le_pere_se_retourne", M_HERITAGE, 'Narrateur',
      `Puis, enfin, son père se retourne vers elle.

Son regard n’a pas changé.

Toujours aussi perçant, toujours aussi froid. Pourtant, dans la lumière tremblotante du portail, quelque chose d’autre s’y tapit.

Un gouffre.`,
      "c18_tu_es_trop_jeune_3", []), hideChars: true, camera: "approche" },
    c18_tu_es_trop_jeune_3: { ...scene("Un gouffre", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Une profondeur infinie.

« Tu m’as condamnée et as trahi ton propre peuple ! crache-t-elle. Tu es allé trop loin… Est-ce par couardise, ou juste par ignorance ? »

Un silence.

Puis un sourire se dessine sur les lèvres d’Alamma.

« Non, Iriana. »

Sa voix est douce, moralisatrice mais aussi presque… compatissante.

« Tu es trop jeune pour comprendre. Quel dommage. »`,
      "c18_tu_es_trop_jeune_4", [irianaStern]), voices: [["« Tu m’as condamnée et as trahi ton prop", "Iriana"], ["« Non, Iriana. »", "Alamma"], ["« Tu es trop jeune pour comprendre. Quel", "Alamma"]] },
    c18_tu_es_trop_jeune_4: { ...scene("Un gouffre", "c18_cg_s07_04_la_main_d_alamma", M_HERITAGE, 'Narrateur',
      `Il tend lentement la main.`,
      "c18_ip_maitrise", []), hideChars: true, camera: "approche" },
    c18_pacte_valurn: scene("Le pacte", BG_CHAMP, M_VALURN, 'Narrateur',
      `Pendant ce temps, à plusieurs lieues de là.`,
      "c18_pacte_valurn_2", [valurnAway]),
    c18_pacte_valurn_2: { ...scene("Le pacte", "c18_cg_s07_05_l_appel_du_pacte", M_VALURN, 'Narrateur',
      `Valurn s’arrête net.

Quelque chose le frappe de plein fouet.

Une décharge violente à l’intérieur de son être, comme un appel dans la nuit.

Le pacte. Iriana est en danger.`,
      "c18_pacte_valurn_3", []), hideChars: true, camera: "approche" },
    c18_pacte_valurn_3: scene("Le pacte", BG_CHAMP, M_VALURN, 'Narrateur',
      `Un instant, il lutte. Il doit se contenter d’attendre. Il doit nourrir le portail. Offrir la victoire au Chaos.

Mais il n’y arrive pas.

Il ferme les yeux. Il voit Amanea. Son dernier regard, son pouvoir arraché, sa magie pure déchirée sous ses doigts.`,
      "c18_pacte_valurn_4", [valurnAway]),
    c18_pacte_valurn_4: { ...scene("Le pacte", "c18_cg_s07_06_les_mains_noircies", M_VALURN, 'Narrateur',
      `Il regarde ses propres mains, encore noircies par l’énergie qu’il a volée.

Et il sait.

Ce pouvoir, aucun autre mortel ne peut le manipuler… au risque de finir comme la Reine noire.

Mais… s’il en donne une partie ?`,
      "c18_pacte_valurn_5", []), hideChars: true, camera: "approche" },
    c18_pacte_valurn_5: { ...scene("Le pacte", BG_CHAMP, M_VALURN, 'Narrateur',
      `Juste assez.

Juste assez pour qu’Iriana puisse survivre.

Un sourire amer étire ses lèvres.

« Ça, tu ne l’avais pas vu venir, père. »`,
      "c18_pacte_valurn_6", [valurnAway]), voices: [["« Ça, tu ne l’avais pas vu venir, père. ", "Valurn"]] },
    c18_pacte_valurn_6: { ...scene("Le pacte", "c18_cg_s07_07_une_breche_minuscule", M_VALURN, 'Narrateur',
      `Il tend la main, une petite brèche démoniaque se formant vers le néant. De cette manière, il laisse une fraction du pouvoir couler à travers l’espace.

De cette manière… il filtre le flux.

De cette manière… il l’aide, sans éveiller les soupçons…

Son énergie part, doucement, vers elle.`,
      "c18_a_genoux", []), hideChars: true, camera: "approche" },
    c18_a_genoux: { ...scene("Une dernière opportunité", "c18_cg_s07_08_iriana_a_genoux", M_HERITAGE, 'Narrateur',
      `Iriana tombe à genoux.

L’air se fissure autour d’elle, l’étrange étreinte d’Alamma étouffe sa magie, sa force, sa volonté. Son père la domine désormais, et dans ses yeux, il n’y a aucune haine.

Juste une pitié glaciale.

« Tout ceci est inévitable, Iriana. Je t’offre une dernière opportunité. »`,
      "c18_a_genoux_2", []), hideChars: true, camera: "approche", voices: [["« Tout ceci est inévitable, Iriana. Je t", "Alamma"]] },
    c18_a_genoux_2: scene("Une dernière opportunité", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Il tend la main vers elle, prêt à lui offrir un choix empoisonné.

Iriana est toujours au sol, ses mains serrant la terre flétrie. Son souffle est saccadé, brûlant sa gorge à chaque inspiration douloureuse. Elle sent encore l’emprise invisible d’Alamma sur elle, cette étreinte intangible qui broyait sa volonté, qui la clouait au sol, qui l’empêchait de lutter. Il l’a dominée, il l’a écrasée, comme il l’a toujours fait, avec ce détachement froid, cette patience implacable, comme si sa victoire n’était qu’une évidence, un fil du destin déjà tissé depuis longtemps.

Et pourtant, quelque chose change.

Un frisson parcourt sa peau, un frisson brûlant, une chaleur insidieuse qui s’enroule autour de ses os, qui s’immisce dans ses veines comme une flamme invisible. Une force étrangère, volée, transmise. Elle la reconnaît immédiatement.

Valurn.`,
      "c18_a_genoux_3", [irianaTroubled]),
    c18_a_genoux_3: { ...scene("Une dernière opportunité", "c18_cg_s07_09_un_fragment_dans_la_terre", M_HERITAGE, 'Narrateur',
      `L’énergie qu’il a prise à Amanea, cette puissance arrachée aux ténèbres elles-mêmes, coule en elle, pas en totalité, pas assez pour la consumer, juste un fragment, un éclat ardent qui pulse dans son corps comme un second souffle. Ses doigts se crispent contre la terre froide, ses muscles retrouvent leur tension, son dos se redresse lentement. L’air autour d’elle crépite, un halo sombre l’enveloppe brièvement avant de s’adoucir, de se modeler à son essence propre, de se fondre en elle comme si elle lui avait toujours appartenu.`,
      "c18_ip_flux", []), hideChars: true, camera: "approche" },
    c18_peu_importe: { ...scene("Peu importe", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Alamma, jusque-là impassible, fronce légèrement les sourcils. Il a perçu ce changement, il l’a senti dans l’air, ce frémissement d’énergie qui n’était pas là l’instant d’avant. Il l’observe, mesurant, analysant, cherchant à comprendre ce qui vient de se produire.

« Comment est-ce que tu… Peu importe. »

Sa voix est calme, détachée, mais il y a une nuance dans son ton, une infime vibration qui trahit un soupçon d’incertitude.`,
      "c18_peu_importe_2", [irianaStern]), voices: [["« Comment est-ce que tu… Peu importe. »", "Alamma"]] },
    c18_peu_importe_2: { ...scene("Peu importe", "c18_cg_s07_10_iriana_se_redresse", M_HERITAGE, 'Narrateur',
      `Iriana lève lentement la tête.

Ses yeux brillent d’un éclat nouveau, un mélange de sa propre essence et de celle insufflée par Valurn. Elle ressent encore la douleur, le poids du combat, mais elle n’est plus écrasée.

Elle se redresse complètement, ses jambes tremblent encore, mais elle tient debout.

Elle le regarde droit dans les yeux. C’est elle qui écrase.`,
      "c18_peu_importe_3", []), hideChars: true, camera: "approche" },
    c18_peu_importe_3: { ...scene("Peu importe", BG_PORTE, M_HERITAGE, 'Narrateur',
      `« Oui. Peu importe. »`,
      "c18_attaque", [irianaStern]), voices: [["« Oui. Peu importe. »", "Iriana"]] },
    c18_attaque: scene("Elle attaque", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Elle attaque.

Son corps est une ombre mouvante, fendant l’air avec une vitesse nouvelle, renforcée par la magie volée. Elle ne lui laisse pas le temps de réagir.`,
      "c18_attaque_2", [irianaStern]),
    c18_attaque_2: { ...scene("Elle attaque", "c18_cg_s07_11_le_premier_recul", M_HERITAGE, 'Narrateur',
      `Sa main s’élève, un éclat d’énergie surgit de ses paumes, un arc de force sombre qui fend l’espace entre eux et s’écrase contre Alamma.

Il recule d’un pas, surpris. Il bloque l’impact d’un mouvement fluide, mais il a reculé. Un sourire se dessine sur les lèvres d’Iriana.`,
      "c18_attaque_3", []), hideChars: true, camera: "impact" },
    c18_attaque_3: { ...scene("Elle attaque", "c18_cg_s07_12_la_barriere_noire", M_HERITAGE, 'Narrateur',
      `Elle frappe à nouveau, une volée d’éclairs violacés fendant l’air, des lames de magie lacérant le sol, traçant un chemin de destruction vers lui. Alamma lève la main, une barrière noire se dresse, déviant une partie de l’assaut, mais l’énergie explose tout autour de lui, soulevant un mur de poussière et de cendres.

L’onde de choc fait trembler l’air.

Iriana n’attend pas. Elle fonce dans la fumée, ses yeux perçant les ténèbres, anticipant sa riposte, la sentant venir avant même qu’elle n’émerge.`,
      "c18_attaque_4", []), hideChars: true, camera: "impact" },
    c18_attaque_4: { ...scene("Elle attaque", "c18_cg_s07_13_le_faisceau_noir", M_HERITAGE, 'Narrateur',
      `Et elle a raison. Un faisceau d’énergie noire jaillit du brouillard, visant sa poitrine.

Elle tourne sur elle-même, esquivant de justesse, le projectile frôle son épaule, brûle le tissu de sa tenue, laissant une marque fumante sur sa peau.`,
      "c18_attaque_5", []), hideChars: true, camera: "approche" },
    c18_attaque_5: { ...scene("Elle attaque", "c18_cg_s07_14_a_bout_portant", M_HERITAGE, 'Narrateur',
      `Mais elle ne s’arrête pas. Elle continue d’avancer, atteignant Alamma. Leur regard se croise à bout portant… puis elle frappe. Un coup chargé de magie, une onde brute qui s’écrase contre son torse, le propulsant en arrière. Alamma trébuche. Il se rétablit en un instant, son expression toujours neutre, mais ses yeux… Ses yeux sont différents.

Il la jauge un instant, puis parle, doucement.

« Tu as progressé. Je ne pensais pas que tu… userais d’une telle magie. »

Iriana resserre sa prise, sent la magie bouillonner en elle, mais elle sait qu’elle ne doit pas se laisser emporter.`,
      "c18_attaque_6", []), hideChars: true, camera: "impact", voices: [["« Tu as progressé. Je ne pensais pas que", "Alamma"]] },
    c18_attaque_6: { ...scene("Elle attaque", BG_PORTE, M_HERITAGE, 'Narrateur',
      `« Et toi, tu es moins invincible que je ne le pensais. »`,
      "c18_trois_forces", [irianaStern]), voices: [["« Et toi, tu es moins invincible que je ", "Iriana"]] },
    c18_trois_forces: scene("Ombre, Chaos, Mort", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Alamma penche légèrement la tête. Il l’observe.

Iriana sent la magie vibrer en elle, trop brutale, trop crue, trop instable. Ce n’est pas l’Arcane pure qu’elle connaît, ce n’est pas cette énergie structurée et ordonnée qu’elle a appris à maîtriser depuis l’enfance. Non, c’est autre chose. Quelque chose de plus profond, plus viscéral, une force qui ronge autant qu’elle exalte, qui brûle et glace en même temps, un amalgame chaotique qui semble chercher à s’imposer en elle autant qu’à la renforcer.

Ombre.

Chaos.

Mort.`,
      "c18_trois_forces_2", [irianaStern]),
    c18_trois_forces_2: { ...scene("Ombre, Chaos, Mort", "c18_cg_s07_15_ombre_chaos_mort", M_HERITAGE, 'Narrateur',
      `Trois énergies incompatibles, fusionnées en une tempête incontrôlable, un ouragan noir rugissant sous sa peau. Chaque coup qu’elle porte, chaque onde qu’elle projette résonne avec ces trois forces conjuguées, un enchevêtrement d’éléments qui s’entrechoquent, s’entrelacent, se nourrissent les uns des autres. Elle ne sait pas comment elle fait pour les canaliser sans être déchirée, elle ne sait même pas si elle les canalise réellement.

Mais elle a l’avantage.

Alamma, pour la première fois, est acculé.

Elle voit son expression se figer, son calme naturel craqueler légèrement sous la pression de ses assauts. Son père n’est pas dépassé, pas encore, mais il n’a plus le contrôle. Elle le force à se replier.`,
      "c18_trois_forces_3", []), hideChars: true, camera: "approche" },
    c18_trois_forces_3: { ...scene("Ombre, Chaos, Mort", "c18_cg_s07_16_les_vrilles", M_HERITAGE, 'Narrateur',
      `Et ça, elle le sent. Alors elle pousse encore. Un geste sec de la main, une explosion d’ombres jaillit du sol, des vrilles noires s’élancent vers Alamma, cherchant à l’enserrer, à l’immobiliser, à le ramener à elle.

Mais il évite.

Son corps se dérobe avec une aisance maîtrisée, un déplacement fluide, un pas en arrière calculé, mais elle voit dans son regard qu’il mesure enfin le danger.

Elle attaque à nouveau, un trait fulgurant de magie mortifère, une énergie glaciale qui fend l’air comme une dague, se dirigeant droit vers lui.`,
      "c18_trois_forces_4", []), hideChars: true, camera: "impact" },
    c18_trois_forces_4: { ...scene("Ombre, Chaos, Mort", "c18_cg_s07_17_le_mur_d_energie", M_HERITAGE, 'Narrateur',
      `Il lève un mur d’énergie, le projectile explose contre, dégageant une onde de choc qui fait trembler le sol.

Il recule encore. Et elle comprend.`,
      "c18_ip_renversement", []), hideChars: true, camera: "impact" },
    c18_chute_alamma: scene("NON !", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Il perd du terrain.

Il ne voulait pas que ça se passe ainsi. Il s’attendait à l’écraser, à lui imposer sa vérité comme il l’a toujours fait. Mais cette fois, c’est elle qui le force à plier. Cette fois, c’est lui qui est sur la défensive.`,
      "c18_chute_alamma_2", [irianaStern]),
    c18_chute_alamma_2: { ...scene("NON !", "c18_cg_s07_18_l_euphorie", M_HERITAGE, 'Narrateur',
      `Elle voit la tension dans ses épaules, la crispation légère de sa mâchoire. Elle sent qu’elle est en train de le repousser là où il ne veut pas être. Elle gagne. Un frisson la traverse, non pas de peur, mais d’euphorie.

Et à cet instant… elle comprend pourquoi ces forces sont si dangereuses. Elle veut plus. Elle veut lui arracher ce qu’il sait, elle veut comprendre pourquoi il a fait ça, elle veut le faire payer. Elle veut le voir souffrir, elle veut le détruire.

Elle exulte dans cette domination, dans cette revanche, et ça… c’est le Chaos qui murmure en elle.

Elle ne peut pas le laisser fuir. Pas maintenant.`,
      "c18_chute_alamma_3", []), hideChars: true, camera: "approche" },
    c18_chute_alamma_3: scene("NON !", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Alors elle frappe à nouveau… Mais Alamma a déjà fait son choix.`,
      "c18_chute_alamma_4", [irianaStern]),
    c18_chute_alamma_4: { ...scene("NON !", "c18_cg_s07_19_la_chute_en_arriere", M_HERITAGE, 'Narrateur',
      `Son regard croise le sien une dernière fois, et ce qu’elle y lit lui arrache un grondement. Il a décidé. Son expression redevient lisse, paisible, presque détachée. Il accepte la situation. Et sans un mot, il tombe en arrière…

Son corps se fond dans le vortex démoniaque, une ombre avalée par la faille béante, une silhouette s’effaçant dans un monde qui n’est pas le leur.

Iriana sent son souffle exploser.

« NON ! »`,
      "c18_chute_alamma_5", []), hideChars: true, camera: "approche", voices: [["« NON ! »", "Iriana"]] },
    c18_chute_alamma_5: { ...scene("NON !", "c18_cg_s07_20_le_cri_d_iriana", M_HERITAGE, 'Narrateur',
      `Sa voix se brise, un cri féroce, un hurlement chargé de rage et de frustration, une clameur qui résonne même après sa disparition.

Elle se précipite en avant, mais trop tard.

Il lui échappe… encore… il s’était prévu une porte de sortie, ou peut-être avait-il déjà anticipé ce saut… peu importe.

Elle reste là, figée, le souffle erratique, les poings tremblants, la magie vibrant encore dans son corps sans trouver de cible.`,
      "c18_chute_alamma_6", []), hideChars: true, camera: "impact" },
    c18_chute_alamma_6: scene("NON !", BG_PORTE, M_HERITAGE, 'Narrateur',
      `Elle ne sait même pas quoi faire de cette victoire. Parce qu’elle n’en est pas une.

Parce que le combat est fini, mais elle ne se sent pas triomphante.`,
      "c18_chute_alamma_7", [irianaStern]),
    c18_chute_alamma_7: { ...scene("NON !", "c18_cg_s07_21_victoire_pyrrhique", M_HERITAGE, 'Narrateur',
      `… une victoire pyrrhique.`,
      "c18_avant_le_saut", []), hideChars: true, camera: "approche" },
    c18_avant_le_saut: scene("Elle doit choisir", BG_PORTE, M_HORREUR, 'Narrateur',
      `Le silence s’étire, pesant, oppressant, un gouffre insondable où seule la vibration du portail continue de pulser dans l’air comme un cœur arraché à son corps. Iriana ne bouge pas, figée dans cette seconde qui semble s’étirer à l’infini, incapable de détourner son regard de l’endroit où Alamma a disparu. Tout est allé trop vite, trop brutalement, trop irrévocablement. Il lui a échappé, une fois de plus, avec cette même aisance calculée, cette même froideur qui le rend insaisissable, ce détachement absolu qui la hante depuis toujours. Il s’est retiré au moment où il a compris que la situation ne lui convenait plus, où la maîtrise des événements lui échappait, mais il n’a pas perdu. Il ne perd jamais vraiment, il recule, il s’efface, il observe, il attend. Et cette fois encore, il l’a laissée en arrière, seule avec ses doutes, seule avec ce poids qui l’écrase, cette sensation abominable que, malgré sa puissance, elle n’a rien accompli.`,
      "c18_avant_le_saut_2", [irianaTroubled]),
    c18_avant_le_saut_2: scene("Elle doit choisir", BG_PORTE, M_HORREUR, 'Narrateur',
      `Elle voudrait s’accrocher à l’idée que c’est une victoire, qu’elle l’a forcé à fuir, qu’elle a imposé sa force face à la sienne, qu’elle l’a surpassé là où il ne l’attendait pas, mais c’est un mensonge, un simulacre fragile qui ne résiste pas à l’évidence qui pulse en elle avec une clarté insoutenable. Il est parti, et avec lui, il a emporté la seule réponse qui compte vraiment. Il est la clé, la seule monnaie d’échange pour briser ce maudit pacte, le seul à avoir les réponses dont elle a besoin pour ne pas sombrer dans le destin qu’il lui a imposé sans qu’elle ait eu le moindre choix. Tant qu’il est là, quelque part, tant qu’il existe encore dans ce monde ou un autre, son destin n’est pas scellé. Mais si elle le laisse partir maintenant, s’il disparaît de sa portée, alors tout sera terminé. Elle n’aura plus aucune chance de se sauver.

Un frisson lui parcourt l’échine, un mélange de terreur et de certitude, une prise de conscience brutale qui lui tord les entrailles. Son temps est compté. Chaque seconde qu’elle passe ici est une seconde perdue, une seconde qui la rapproche du moment où le pacte prendra effet, où l’engagement fait en son nom se refermera sur elle comme un piège implacable. Il n’y aura pas d’échappatoire, pas de miracle, pas de solution tardive. C’est maintenant ou jamais. Elle doit choisir.`,
      "c18_avant_le_saut_3", [irianaTroubled]),
    c18_avant_le_saut_3: scene("Elle doit choisir", BG_PORTE, M_HORREUR, 'Narrateur',
      `Ses mains tremblent alors qu’elle les serre si fort qu’elle sent ses ongles s’enfoncer dans sa paume. Elle respire trop vite, trop fort, l’air lui brûle la gorge, son corps entier refuse d’obéir, tiraillé entre la peur et l’urgence, entre le besoin de reculer et celui de sauter, d’agir avant qu’il ne soit trop tard. Ses pensées sont un chaos indistinct, un tourbillon de doutes et d’instincts contraires, une bataille silencieuse qui hurle en elle, qui la cloue sur place, lui laissant cette fraction de seconde où tout peut encore basculer.

Elle sait ce qu’elle doit faire.`,
      "c18_avant_le_saut_4", [irianaTroubled]),
    c18_avant_le_saut_4: { ...scene("Elle doit choisir", "c18_cg_s07_22_l_hesitation", M_HORREUR, 'Narrateur',
      `Mais elle hésite.

Une seule impulsion la sépare de l’irréversible. Un seul pas, et elle sera hors de tout contrôle, hors de tout retour, hors de toute certitude. Si elle saute, elle ignore où elle atterrira, si elle survivra, si elle pourra un jour revenir. Ce portail ne mène pas simplement ailleurs, il mène dans une dimension qui n’a rien d’humain, un royaume de ténèbres où le temps et l’espace ne sont plus des concepts fixes, où l’existence elle-même est une anomalie. Elle n’a aucune idée de ce qu’elle trouvera de l’autre côté. Peut-être Alamma, peut-être rien, peut-être une damnation pire encore que celle qui l’attend déjà.

Mais elle n’a pas le luxe de la prudence.

Si elle attend plus longtemps, il sera trop tard.`,
      "c18_avant_le_saut_5", []), hideChars: true, camera: "lateral" },
    c18_avant_le_saut_5: scene("Elle doit choisir", BG_PORTE, M_HORREUR, 'Narrateur',
      `Son regard se lève vers la faille démoniaque, ses contours distordus par l’énergie brutale qui pulse encore, une invitation morbide, un gouffre prêt à l’engloutir. Son cœur bat à s’en rompre, une rage sourde lui monte à la gorge, un mélange de frustration et d’urgence, une fureur pure contre elle-même, contre son hésitation, contre cette malédiction qui l’enchaîne.

Il ne l’emportera pas encore une fois.

Il ne décidera plus à sa place.`,
      "c18_saut", [irianaTroubled]),
    c18_saut: { ...scene("Elle plonge", "c18_cg_s07_23_le_saut", M_HORREUR, 'Narrateur',
      `Sans plus réfléchir, sans laisser la peur gagner, sans attendre une seconde de plus, elle court, elle bondit, elle plonge.

L’espace se tord autour d’elle, l’air devient liquide, le temps éclate.

Une déchirure.

Un cri muet.`,
      "c18_saut_2", []), hideChars: true, camera: "recul" },
    c18_saut_2: { ...scene("Elle plonge", "c18_cg_s07_24_la_foret_sans_iriana", M_HORREUR, 'Narrateur',
      `Puis Iriana disparaît… tout ce qu’elle est, en ce lieu, sur ces terres, pour ce royaume, pour son peuple, pour Sylvinia… tout s’efface. Il ne reste plus qu’un écho… qui ne tarde pas à s’évaporer dans la brume de la forêt.`,
      "c18_s07_fin", []), hideChars: true, camera: "recul" },
    c18_ouverture: scene("Le portail s’ouvre", BG_PORTE_FERMEE, M_HORREUR, 'Narrateur',
      `La nuit s’accroche aux cimes des arbres tordus, étouffant la lumière des étoiles sous un voile d’encre. Le vent, chargé d’une moiteur funèbre, chuchote entre les feuillages morts, faisant frémir les branches squelettiques. L’air est épais, imprégné d’une odeur de terre humide et de cendres refroidies, une odeur de fin de monde mêlée à celle de la guerre.

Mais soudainement, le silence est brisé.

Un frisson parcourt le sol, une onde invisible qui fait trembler les racines et fait tressaillir les feuilles desséchées. L’instant suivant, un bruit sec, comme un verre qui éclate, résonne au cœur de la clairière.`,
      "c18_ouverture_faille", [irianaStern, tia('stern')]),
    c18_ouverture_faille: scene("Le portail s’ouvre", BG_PORTE, M_HORREUR, 'Narrateur',
      `Le portail s’ouvre.

Une faille béante se déchire dans l’espace, s’embrasant dans sa structure de pierre noire. L’ouverture pulse d’une lumière cramoisie, projetant d’étranges ombres mouvantes sur les troncs noueux. La réalité elle-même semble se tordre autour de la faille, comme incapable de supporter la souillure qui s’en échappe.

La brume qui stagnait entre les racines se retire en vagues, fuyant la brèche comme une chose consciente. Une force invisible aspire l’air, créant un sifflement lugubre, un appel aux créatures d’outre-monde.

Tia et Iriana se tiennent là, figées. Leur deuil s’effondre, emporté par cette horreur vivante qui s’étend devant elles.

Un hurlement inhumain s’élève des profondeurs du portail. Un son caverneux et déchirant, comme si mille âmes enchaînées hurlaient leur damnation dans un écho infini. Puis, des ombres rampent hors de la faille.

Elles ne sont pas humaines. Elles ne sont pas animales. Elles sont quelque chose d’autre.

Les premiers démons émergent. Leurs corps se fondent avec les ténèbres, leurs silhouettes ondulent comme si elles n’étaient pas totalement solides. Leurs yeux, en revanche, sont bien réels : rouge, fendus, affamés.

Tia dégaine son épée dans un éclair de lumière blanche. L’acier sacré pulse d’une lueur fébrile, vacillante face à la noirceur abyssale qui suinte du portail.`,
      "c18_fuir", [irianaStern, tia('stern')]),
    c18_fuir: { ...scene("Nous devons fuir", BG_PORTE, M_HORREUR, 'Narrateur',
      `« Debout. »

Sa voix est tranchante, impérieuse.

Mais Iriana ne bouge pas. Ses yeux restent fixés sur la brèche, comme attirés par une force invisible.

Des ombres plus massives émergent du portail. Des créatures aux membres tordus, aux mâchoires trop larges, aux corps parcourus de vrilles chitineuses. Elles avancent lentement, leurs griffes raclant le sol, creusant la terre meuble sous leur poids.

Puis les pas précipités de Saidin et Remerii résonnent dans l’obscurité.

Ils arrivent trop tard.

« Par tous les dieux… » souffle Remerii, son regard bleu glacé foudroyant la scène devant elle.

Saidin serre son bâton, analysant les flux de magie qui s’entrechoquent autour du portail. Ses sourcils se froncent. Il sait ce que cela signifie.

« Nous devons fuir. »

Tia repousse un démon d’un coup de pied, enchaîne avec un arc lumineux qui tranche l’air et consume la chair noire de la créature.

« Si on fuit, la forêt entière tombera sous leur contrôle. Ils ne s’arrêteront pas, ils viendront jusqu’à Al’Gratal. »

« Alors il faut qu’on parte avant qu’ils ne déferlent sur nous. Sauvez ce qui peut l’être encore », tranche Remerii.

Elle fixe Saidin.

« Tu pourrais ouvrir un portail vers Al’Gratal ? »`,
      "c18_fuir_2", [tia('stern', 'left'), saidin, remerii]), voices: [["« Debout. »", "Tia"], ["« Par tous les dieux… » souffle Remerii,", "Remerii"], ["« Nous devons fuir. »", "Saidin"], ["« Si on fuit, la forêt entière tombera s", "Tia"], ["« Alors il faut qu’on parte avant qu’ils", "Remerii"], ["« Tu pourrais ouvrir un portail vers Al’", "Remerii"]] },
    c18_fuir_2: { ...scene("Nous devons fuir", "c18_cg_s08_05_saidin_prepare_l_evacuation", M_HORREUR, 'Narrateur',
      `Le vieux mage hésite une seconde, ses doigts crispés sur son bâton. Un portail de cette envergure, avec l’influence chaotique qui l’entoure, nécessitera un temps précieux.

« Je vais avoir besoin de plusieurs minutes. »

« Alors on va te les offrir », murmure Tia, faisant tournoyer son arme en foudroyant les démons du regard.`,
      "c18_bhaal", []), hideChars: true, camera: "lateral", voices: [["« Je vais avoir besoin de plusieurs minu", "Saidin"], ["« Alors on va te les offrir », murmure T", "Tia"]] },
    c18_bhaal: scene("Bhaal", BG_PORTE, M_BHAAL, 'Narrateur',
      `Un second frisson secoue la forêt. Les arbres gémissent sous une pression invisible.

Quelque chose de plus grand, de plus puissant, approche.

L’air devient glacial et brûlant à la fois, une anomalie qui tord l’espace comme un tissu malmené. Une silhouette massive se dessine dans le tourbillon d’énergie du portail.`,
      "c18_bhaal_2", [tia('stern', 'left'), saidin, remerii]),
    c18_bhaal_2: { ...scene("Bhaal", "c18_cg_s08_01_la_main_dans_la_breche", M_BHAAL, 'Narrateur',
      `D’abord une main, colossale, couverte de veines brûlantes et d’un cuir noir écarlate craquelé. Puis un bras, orné de chaînes brisées qui cliquettent comme des râles d’âmes tourmentées.`,
      "c18_bhaal_3", []), hideChars: true, camera: "approche" },
    c18_bhaal_3: { ...scene("Bhaal", "c18_cg_s08_02_bhaal_franchit_la_porte", M_BHAAL, 'Narrateur',
      `Enfin, le voici, le démon supérieur franchit la brèche.

Il se redresse, ses cornes effilées se frayant un chemin entre les branches hautes. Sa peau est striée de marques anciennes, des cicatrices creusées par des siècles de guerre. Ses yeux… des gouffres de braises, brûlant d’une lueur malsaine et infinie. Son sourire carnassier appelle à lui seul à la démence. Les pas de la bête font vibrer le sol sur plusieurs kilomètres. Il se dresse droit, son regard bestial affiche satisfaction.

Il observe la forêt.

Puis il rit.`,
      "c18_bhaal_4", []), hideChars: true, camera: "recul" },
    c18_bhaal_4: { ...scene("Bhaal", BG_PORTE, M_BHAAL, 'Narrateur',
      `Un son profond, vibrant, qui fait trembler la terre sous leurs pieds.

« Enfin… »

Il déploie ses ailes déchirées, leur envergure occultant la lumière tremblante de la lune.

« Le temps de la conquête est venu. Tremblez sous le fléau de votre nouveau seigneur, Bhaal ! »

Il est géant, haut de plusieurs dizaine de mètres. Un titan du chaos à la peau de pierre.`,
      "c18_remerii_avance", [tia('stern', 'left'), saidin, remerii]), voices: [["« Enfin… »", "Bhaal"], ["« Le temps de la conquête est venu. Trem", "Bhaal"]] },
    c18_remerii_avance: scene("Elle avance", BG_PORTE, M_BHAAL, 'Narrateur',
      `Tia serre son épée jusqu’à en blanchir les phalanges. Elle sait qu’ils ne peuvent pas le combattre.`,
      "c18_remerii_avance_2", [tia('stern', 'left'), remeriiStrict]),
    c18_remerii_avance_2: { ...scene("Elle avance", "c18_cg_s08_03_remerii_avance", M_BHAAL, 'Narrateur',
      `Mais Remerii ne recule pas…

Non…

Elle avance.

Le givre se répand sous ses pas, gelant l’herbe morte, cristallisant la brume qui flotte encore entre les arbres.`,
      "c18_remerii_avance_3", []), hideChars: true, camera: "approche" },
    c18_remerii_avance_3: { ...scene("Elle avance", BG_PORTE, M_BHAAL, 'Narrateur',
      `« Reculez… dit-elle, sans élever la voix. Je vais m’en occuper. Regroupez tout le monde… et évacuez dès que possible. »

L’impératrice la regarde, ne cachant pas un certain scepticisme.

« Ne dis pas de bêtises. Il va t’écraser. »

Remerii, sentant une certaine rage germer en elle, avance encore.

« Je sais. Mais je peux le retenir. »

La température continue de chuter, elle accorde un dernier regard de ses yeux cristallins à l’impératrice.

« Prenez soin de ma Hylee… »

Tia hoche la tête, criant au ralliement tandis que les troupes se rassemblent.

Bhaal la fixe, un amusement sinistre tordant son expression infernale.

« Pensez-vous pouvoir me retenir, insecte ? »

Remerii ne cligne même pas des yeux.

« Non seulement je vais le faire… »

Une tempête glacée se lève autour d’elle.

« Mais tu ne vas pas apprécier. »`,
      "c18_premier_choc", [tia('stern', 'left'), remeriiStrict]), voices: [["« Reculez… dit-elle, sans élever la voix", "Remerii"], ["« Ne dis pas de bêtises. Il va t’écraser", "Tia"], ["« Je sais. Mais je peux le retenir. »", "Remerii"], ["« Prenez soin de ma Hylee… »", "Remerii"], ["« Pensez-vous pouvoir me retenir, insect", "Bhaal"], ["« Non seulement je vais le faire… »", "Remerii"], ["« Mais tu ne vas pas apprécier. »", "Remerii"]] },
    c18_premier_choc: scene("Les crocs du Chaos", BG_PORTE, M_BHAAL, 'Narrateur',
      `Elle tend les bras.`,
      "c18_premier_choc_2", [tia('stern', 'left'), saidin, remeriiStrict]),
    c18_premier_choc_2: { ...scene("Les crocs du Chaos", "c18_cg_s08_04_le_premier_givre", M_BHAAL, 'Narrateur',
      `Une déflagration de givre explose dans la clairière, recouvrant les racines et les troncs d’une carapace cristalline, formant un cône glacée en direction du démon. Celui-ci ne se protège même pas. Il rit.

Puis charge.

Un choc titanesque ébranle la forêt lorsque les crocs du Chaos rencontrent le froid absolu de Remerii. Elle hurle brièvement en se tournant vers son mentor.

« Saidin ! Ramenez les nôtres chez eux ! »`,
      "c18_premier_choc_3", []), hideChars: true, camera: "impact", voices: [["« Saidin ! Ramenez les nôtres chez eux !", "Remerii"]] },
    c18_premier_choc_3: { ...scene("Les crocs du Chaos", BG_PORTE, M_BHAAL, 'Narrateur',
      `Dans l’ombre, Saidin continue son incantation. Les flux magiques s’assemblent autour de lui, un cercle d’énergie runique s’élargissant peu à peu sur le sol.

« Dépêche-toi, vieil homme », crache Tia, repoussant un démon qui s’est trop approché.

« Je fais ce que je peux ! » grogne-t-il, le front trempé de sueur.

Autour d’eux, les soldats se regroupent, luttant pour gagner du temps.

Le sort de Saidin déchire l’espace-temps. La terre, la végétation, la poussière, une pesanteur s’installe peu à peu.`,
      "c18_iriana_part", [tia('stern', 'left'), saidin, remeriiStrict]), voices: [["« Dépêche-toi, vieil homme », crache Tia", "Tia"], ["« Je fais ce que je peux ! » grogne-t-il", "Saidin"]] },
    c18_iriana_part: { ...scene("Où est Iriana ?!", BG_PORTE, M_BHAAL, 'Narrateur',
      `Et au milieu de ce chaos…

Iriana disparaît.

Tia tourne brusquement la tête, une sensation de vide lui tord le ventre.

« Où est Iriana ?! »

Son regard balaie la clairière rongée par les ombres.

Puis elle la voit.

Seule.

Avançant droit vers la porte démoniaque. Tia crie son nom. Mais Iriana ne se retourne pas.

Elle disparaît de la forêt sans un mot.`,
      "c18_gardien", [tia('troubled', 'center')]), voices: [["« Où est Iriana ?! »", "Tia"]] },
    c18_gardien: scene("Un Blizzard", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Pendant ce temps, face au portail, Remerii est toujours contre Bhaal, seule.

Le démon se dresse devant elle, immense, écrasant tout autour de lui de sa simple présence. L’ombre des Calciterres danse sur sa peau noire et craquelée, et l’air autour de lui semble plier sous une force invisible.

Elle sait qu’elle ne peut pas le vaincre.

Mais elle doit le retenir.`,
      "c18_gardien_2", [remeriiStrict]),
    c18_gardien_2: { ...scene("Un Blizzard", "c18_cg_s08_06_les_runes_du_blizzard", M_BLIZZARD, 'Narrateur',
      `Les runes sur ses mains s’illuminent d’un éclat glacé alors qu’elle invoque un sort interdit.

Un Blizzard.

Mais pas n’importe quel Blizzard.

Un appel à quelque chose de plus grand. Quelque chose que peu osent invoquer.`,
      "c18_gardien_3", []), hideChars: true, camera: "approche" },
    c18_gardien_3: scene("Un Blizzard", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Au départ, ce n’est qu’un frisson dans l’air.

Une brume blanche glisse sur le sol, effleurant les racines comme une caresse funèbre. Puis, le froid s’intensifie. La température plonge, l’humidité gèle instantanément, et la terre craque sous l’assaut d’un hiver qui n’appartient pas à ce monde. Le vent se lève, d’abord un murmure, puis un hurlement glacial.

Et enfin, les ombres bougent.

À l’intérieur du Blizzard, quelque chose s’éveille. Une silhouette immense, drapée dans la tempête, avance lentement à travers le voile blanc. Une chose grande, vivante, se forme et nait de la glace.`,
      "c18_gardien_4", [remeriiStrict]),
    c18_gardien_4: { ...scene("Un Blizzard", "c18_cg_s08_07_le_gardien_de_givre", M_BLIZZARD, 'Narrateur',
      `Un Gardien de Givre.`,
      "c18_bh_blizzard", []), hideChars: true, camera: "recul" },
    c18_sceau: { ...scene("Le sceau", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Bhaal fronce les sourcils.

Puis, pour la première fois, il se redresse entièrement, comme s’il évaluait enfin la menace devant lui.

« Alors tu oses réveiller ça ? »

Son sourire s’élargit, révélant des crocs plus anciens que l’histoire elle-même.

« Tu es plus téméraire que je ne le pensais, sorcière. »

Remerii ne répond pas.

Elle tremble, non pas de peur, mais de douleur.

Sous sa poitrine, au niveau de son cœur, une cicatrice ancienne s’illumine sous la magie de l’archimage. Une marque scellée depuis longtemps.

Elle se réveille, elle lui arrache un cri silencieux.`,
      "c18_sceau_2", [remeriiSad]), voices: [["« Alors tu oses réveiller ça ? »", "Bhaal"], ["« Tu es plus téméraire que je ne le pens", "Bhaal"]] },
    c18_sceau_2: { ...scene("Le sceau", "c18_cg_s08_08_le_sceau", M_BLIZZARD, 'Narrateur',
      `La douleur est brutale. Un poignard invisible qui se plante encore et encore dans la même plaie. Elle étouffe un râle, sa main tremblante pressant sa poitrine, alors que le sort menace de lui échapper.

Son souffle se fait court, son corps refuse d’obéir, l’entrave.

Cette marque… Ce n’est pas juste une cicatrice comme elle l’a décrit à Hylee… C’est un sceau, un fléau, une malédiction. Une magie faite pour brider sa puissance, ou la briser en cas de dépassement.

Si elle continue… Elle va en mourir.`,
      "c18_sceau_3", []), hideChars: true, camera: "approche" },
    c18_sceau_3: { ...scene("Le sceau", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Le Blizzard se resserre autour d’elle, fouettant sa peau, gelant son sang dans ses veines.

Bhaal rit dans la tempête.

« Tu as été optimiste, mortelle. »

Il fait un pas en avant, son ombre absorbant la neige, sa présence dévoyant le froid lui-même. Il affronte le sort de face, comme pour la défier dans un duel perdu d’avance`,
      "c18_medig", [remeriiSad]), voices: [["« Tu as été optimiste, mortelle. »", "Bhaal"]] },
    c18_medig: scene("Medig", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Mais un élément détourne son attention.

Un battement d’ailes dans la nuit. Un cri strident traverse la tempête.

Elle lève les yeux. Une chouette ? Blanche comme la neige, pure au milieu des ombres.`,
      "c18_medig_2", [hylee, remeriiSad]),
    c18_medig_2: { ...scene("Medig", "c18_cg_s08_09_medig_survole_bhaal", M_BLIZZARD, 'Narrateur',
      `Elle plane au-dessus du champ de bataille, passant au-dessus de Bhaal, glissant entre les vents contraires, intacte, intouchable.

Remerii la reconnaît immédiatement. Medig, la chouette d’Hylee. Son regard traverse la tempête, et à cet instant, un souffle chaud parcourt le cœur glacé de Remerii. Un souffle rassuré… mais aussi inquiétant. Elle devine autre chose… elle n’est pas seule… alors qu’elle le devrait.`,
      "c18_medig_3", []), hideChars: true, camera: "recul" },
    c18_medig_3: { ...scene("Medig", "c18_cg_s08_10_hylee_derriere_remerii", M_BLIZZARD, 'Narrateur',
      `Elle la sent, sans même la voir. Hylee. Elle est ici, juste derrière elle. Concentrée. L’apprentie ne souhaite pas distraire l’Archimage. Et en même temps, elle est entièrement axée sur quelque chose.

Les rafales de glace hurlent, la tempête gronde, mais Hylee avance, lentement, au fur et à mesure qu’elle incante quelque chose.

Son corps tremble, non pas sous le froid, mais sous l’adrénaline. Ses bottes écrasent la neige fraîchement invoquée, ses pas sont incertains, mais elle ne recule pas.

Elle voit Remerii, affaiblie, vacillante, mais toujours debout. Son blizzard est déchaîné, un torrent de puissance incontrôlable qui menace de la dévorer vivante.`,
      "c18_medig_4", []), hideChars: true, camera: "approche" },
    c18_medig_4: { ...scene("Medig", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Et en face d’elle…

Le monstre.

Bhaal est une montagne d’ombres mouvantes, son rire fait vibrer l’air, ses flammes rongent la tempête, défiant l’arcane elle-même.

Mais Hylee ne regarde que Remerii.

Sa mentor.

Son amour.

Sa chouette l’a menée jusqu’ici, la guidant à travers les ténèbres et la peur. La forçant a avancer au-delà de barrière mentale. Elle ne pouvait pas laisser Remerii partir seule… elle savait qu’elle aurait besoin d’elle, comme ce fut et sera toujours son cas.

…

…..

…….

Elle entre elle aussi en guerre.

Remerii la voit enfin de ses yeux. Son regard s’écarquille.

« Hylee ?! »

Sa voix est rauque, brisée.

« Qu’est-ce que tu fais ici ?! »

Elle ne devrait pas être là. Elle devrait être en train de fuir avec les Sylviniens.

Elle n’a pas sa place dans cette bataille. Et pourtant… c’est précisément là qu’elle fait erreur.

Hylee ne tremble pas, mais est concentrée. Elle prend une grande inspiration.`,
      "c18_choix_hylee", [hylee, remeriiSad]), voices: [["« Hylee ?! »", "Remerii"], ["« Qu’est-ce que tu fais ici ?! »", "Remerii"]] },
    c18_souvenir_lien: scene("Un vieux souvenir", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Remerii lit quelque chose dans son regard, mais aussi dans leur lien jusque-là mis en sommeil.

Un souvenir.

Un vieux souvenir.`,
      "c18_source", [hylee, remeriiSurprised]),
    c18_source: { ...scene("La source", "c18_cg_s08_11_le_souvenir_de_la_source", M_SOURCE, 'Narrateur',
      `Hylee se rappelle. Une nuit calme, il y a longtemps.

Elle est assise près d’une source, une étendue d’eau cristalline où les étoiles semblent danser à la surface.

Remerii est à côté d’elle, les bras croisés, un sourire léger, mais sévère sur les lèvres.

« Ressentir l’Arcane n’est pas la même chose que la voir », lui dit-elle.`,
      "c18_source_2", []), hideChars: true, camera: "recul", voices: [["« Ressentir l’Arcane n’est pas la même c", "Remerii"]] },
    c18_source_2: { ...scene("La source", BG_SOURCE, M_SOURCE, 'Narrateur',
      `Hylee, jeune et impatiente, fronce les sourcils.

« Je ne comprends pas. Je sens… des vibrations, oui. Mais je n’arrive pas à les attraper. »

Remerii hausse un sourcil.

« C’est parce que tu essaies de l’attraper comme si c’était quelque chose de tangible. »

L’archimage tend la main.

Et dans l’eau…`,
      "c18_source_3", [hyleeYoung, remeriiSoft]), voices: [["« Je ne comprends pas. Je sens… des vibr", "Hylee"], ["« C’est parce que tu essaies de l’attrap", "Remerii"]] },
    c18_source_3: { ...scene("La source", "c18_cg_s08_12_la_nebuleuse", M_SOURCE, 'Narrateur',
      `Une nébuleuse naît. Un filament d’arcane pur s’élève, flottant comme un courant de lumière. Une traînée d’étoiles liquides, une essence pure et brute, ondulant entre leurs paumes.

Hylee ouvre grand les yeux.

« C’est magnifique… »

« Oui. Si chaque force était une couleur… l’arcane serait son prisme. Mais au-delà de sa beauté, il est aussi dangereux », murmure Remerii.`,
      "c18_source_4", []), hideChars: true, camera: "approche", voices: [["« C’est magnifique… »", "Hylee"], ["« Oui. Si chaque force était une couleur", "Remerii"]] },
    c18_source_4: { ...scene("La source", BG_SOURCE, M_SOURCE, 'Narrateur',
      `Elle laisse le filament onduler entre ses doigts, comme un papillon posé sur le bord du réel.

« L’arcane est une nébuleuse. Belle. Sauvage. Brûlante… et surtout volatile. »`,
      "c18_nebuleuse", [hyleeYoung, remeriiSoft]), voices: [["« L’arcane est une nébuleuse. Belle. Sau", "Remerii"]] },
    c18_nebuleuse: { ...scene("Laisse-la venir à toi", BG_SOURCE, M_SOURCE, 'Narrateur',
      `Elle regarde Hylee dans les yeux.

« Si tu tends la main sans précaution, elle te dévorera. »

Hylee avale sa salive.

« Alors… Comment dois-je faire ? »

Remerii esquisse un sourire.

« Tu dois l’approcher comme une étoile mourante approche son dernier éclat. »

Elle saisit la main de son apprentie et l’entraîne dans le cours d’eau, glissant lentement ses doigts sous le filament, sans l’attraper de force.

« Observe-la. Laisse-la venir à toi. »

Elle ne tire pas.

Elle ne force pas.`,
      "c18_nebuleuse_2", [hyleeYoung, remeriiSoft]), voices: [["« Si tu tends la main sans précaution, e", "Remerii"], ["« Alors… Comment dois-je faire ? »", "Hylee"], ["« Tu dois l’approcher comme une étoile m", "Remerii"], ["« Observe-la. Laisse-la venir à toi. »", "Remerii"]] },
    c18_nebuleuse_2: { ...scene("Laisse-la venir à toi", "c18_cg_s08_13_la_paume_d_hylee", M_SOURCE, 'Narrateur',
      `Et la nébuleuse se pose d’elle-même au creux de sa paume.

Un frisson parcourt Hylee.

« Tu ressens ça ? »

Elle hoche la tête.`,
      "c18_nebuleuse_3", []), hideChars: true, camera: "approche", voices: [["« Tu ressens ça ? »", "Remerii"]] },
    c18_nebuleuse_3: { ...scene("Laisse-la venir à toi", BG_SOURCE, M_SOURCE, 'Narrateur',
      `Remerii referme doucement les doigts de l’adolescente avec sa main

« Voilà. Maintenant, tu as une partie de l’Arcane en toi. »

Mais Hylee sait que si elle avait refermé sa main trop vite…

Elle aurait soit été brûlée, soit simplement fait chou blanc.`,
      "c18_choix_arcane", [hyleeYoung, remeriiSoft]), voices: [["« Voilà. Maintenant, tu as une partie de", "Remerii"]] },
    c18_conduit: scene("Elle devient un conduit", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Elle ouvre les yeux.

La tempête hurle autour d’elles. Le blizzard menace de consumer Remerii.

Mais Hylee se souvient. Elle voit l’arcane autour d’elle comme une nébuleuse.

Et cette fois, elle sait comment la toucher. Elle tend la main. Les flocons virevoltent, attirés par son aura. La tempête la frôle, mais ne la blesse pas. Elle la comprend.

Le vent hurle tout autour d’elle, fouettant son visage, balayant la neige en tourbillons effrénés. Le blizzard est une tempête chaotique, une furie glaciale qui semble vouloir tout dévorer.

Mais elle sait que ce n’est qu’une illusion.

Si elle se concentre vraiment, si elle se laisse porter par le flot de la magie…

Elle le perçoit.

Pas dans la violence de la tempête, pas dans le rugissement du vent…`,
      "c18_conduit_2", [hylee]),
    c18_conduit_2: { ...scene("Elle devient un conduit", "c18_cg_s08_14_entre_les_flocons", M_BLIZZARD, 'Narrateur',
      `Mais dans l’espace entre chaque flocon.

Un filet subtil, une rivière invisible, serpentant entre les courants glacés, liant chaque bourrasque, chaque cristal de givre en un flux d’énergie pure.

Le Blizzard n’est pas le sort.

C’est le contenant, comme chaque élément autour d’elle.`,
      "c18_conduit_3", []), hideChars: true, camera: "lateral" },
    c18_conduit_3: scene("Elle devient un conduit", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `Et au cœur de cette tempête… l’Arcane danse. Hylee tend la main, elle ne force pas.

Elle laisse ses doigts effleurer le courant magique, comme une rivière de lumière bleutée. Elle s’en empare doucement, sans briser l’équilibre.

L’énergie se déverse en elle, coulant comme un ruisseau glacé, imprégnant sa peau, sa chair, ses muscles.`,
      "c18_conduit_4", [hylee]),
    c18_conduit_4: { ...scene("Elle devient un conduit", "c18_cg_s08_15_hylee_devient_un_conduit", M_BLIZZARD, 'Narrateur',
      `Elle devient un conduit.

Et elle transmet tout à Remerii.`,
      "c18_dragon", []), hideChars: true, camera: "lateral" },
    c18_dragon: { ...scene("Le Déchaînement du Blizzard", BG_GIVRE, M_BLIZZARD, 'Narrateur',
      `La neige explose autour d’elles.

Remerii halète, son corps meurtri toujours en proie à la marque qui la déchire de l’intérieur. Elle sent la magie lui échapper, son invocation faiblir sous la douleur.

Mais alors…

Elle sent un choc.

Un torrent d’arcane, brut et limpide, fusionne avec son propre pouvoir.

Ses yeux s’ouvrent d’un coup.

Elle voit Hylee à ses côtés, baignée d’une lumière bleutée, la main tendue vers elle, le regard brûlant d’une détermination nouvelle.

« Hylee… ? »

La jeune mage ne dit rien.

Elle offre son pouvoir.

Et Remerii comprend.`,
      "c18_dragon_2", [remeriiStrict]), voices: [["« Hylee… ? »", "Remerii"]] },
    c18_dragon_2: { ...scene("Le Déchaînement du Blizzard", "c18_cg_s08_16_remerii_relache_tout", M_BLIZZARD, 'Narrateur',
      `Elle prend une grande inspiration et relâche tout.

La tempête s’intensifie, les bourrasques s’élèvent, et au cœur du blizzard, une forme titanesque émerge.`,
      "c18_dragon_3", []), hideChars: true, camera: "approche" },
    c18_dragon_3: { ...scene("Le Déchaînement du Blizzard", "c18_cg_s08_17_deux_yeux_dans_la_neige", M_BLIZZARD, 'Narrateur',
      `D’abord, deux yeux bleus luminescents, brillants comme des perles glacées.

Puis un corps immense, écailleux et translucide, sculpté par la tempête elle-même.`,
      "c18_dragon_4", []), hideChars: true, camera: "approche" },
    c18_dragon_4: { ...scene("Le Déchaînement du Blizzard", "c18_cg_s08_18_le_dragon_prend_forme", M_BLIZZARD, 'Narrateur',
      `Un dragon.

Né du vent, forgé dans la glace pure, aussi grand que le démon lui-même.

Il lève la tête, et dans un rugissement assourdissant, il se jette sur Bhaal.

Le démon suprême n’a pas le temps de réagir.`,
      "c18_dragon_5", []), hideChars: true, camera: "recul" },
    c18_dragon_5: { ...scene("Le Déchaînement du Blizzard", "c18_cg_s08_19_le_choc_des_colosses", M_BLIZZARD, 'Narrateur',
      `Le dragon fond sur lui, ses serres massives lacérant son armure chitineuse, ses crocs s’enfonçant dans la chair démoniaque.

Le Seigneur du Chaos pousse un grondement furieux, repoussant la créature à mains nues, ses flammes infernales consumant le givre.

Le dragon recule, mais revient à la charge, claquant sa queue avec la puissance d’une avalanche. Les ombres et la glace s’affrontent violemment, la forêt entière tremble sous le choc des deux colosses. Un grondement sourd monte derrière elles, une vibration lourde qui résonne à travers le sol, puis, d’un coup, l’air se comprime brutalement, aspiré en un battement sec, une implosion étouffée qui laisse derrière elle un silence anormal, une absence oppressante qu’elles ne perçoivent qu’à moitié, trop absorbées par la furie glaciale qui les consume.`,
      "c18_bh_dragon", []), hideChars: true, camera: "impact" },
    c18_valurn_renvoi: scene("Son propre fils", BG_GIVRE, M_BHAAL, 'Narrateur',
      `Remerii vacille, sentant la magie lui aspirer toute son énergie.`,
      "c18_valurn_renvoi_2", [hylee, valurnAnnoyed]),
    c18_valurn_renvoi_2: { ...scene("Son propre fils", "c18_cg_s08_20_hylee_soutient_remerii", M_BHAAL, 'Narrateur',
      `Hylee lui attrape le bras, la soutenant malgré le froid mordant.

« Tiens bon ! hurle-t-elle. On y est presque ! »

Mais Bhaal ne recule pas.`,
      "c18_valurn_renvoi_3", []), hideChars: true, camera: "approche", voices: [["« Tiens bon ! hurle-t-elle. On y est pre", "Hylee"]] },
    c18_valurn_renvoi_3: { ...scene("Son propre fils", "c18_cg_s08_21_bhaal_force_le_dragon_a_plier", M_BHAAL, 'Narrateur',
      `Il plante ses griffes dans la gorge du dragon et le force à plier, écrasant la glace sous sa poigne infernale.

Le dragon lutte, mais la domination du démon est trop grande. Bhaal rit, repoussant la créature vers le sol, s’apprêtant à l’anéantir.

Puis…`,
      "c18_valurn_renvoi_4", []), hideChars: true, camera: "impact" },
    c18_valurn_renvoi_4: { ...scene("Son propre fils", "c18_cg_s08_22_la_lumiere_rouge_sang", M_BHAAL, 'Narrateur',
      `Une explosion. Une lumière rouge sang déchire le champ de bataille. Une vague d’énergie déferle sur Bhaal, le frappant en plein dos, faisant vaciller le titan infernal. Un hurlement de douleur et de rage secoue l’air.

Bhaal se retourne violemment.`,
      "c18_valurn_renvoi_5", []), hideChars: true, camera: "impact" },
    c18_valurn_renvoi_5: { ...scene("Son propre fils", "c18_cg_s08_23_valurn_face_a_son_pere", M_BHAAL, 'Narrateur',
      `Et il voit son propre fils. Valurn se tient là, le souffle court, le regard noir, son corps parcouru de veines incandescentes.

Dans sa main, il canalise ce qu’il reste du pouvoir volé à Amanea.

Ce n’est plus un don du Chaos.

C’est une force libérée.`,
      "c18_valurn_renvoi_6", []), hideChars: true, camera: "approche" },
    c18_valurn_renvoi_6: { ...scene("Son propre fils", BG_GIVRE, M_BHAAL, 'Narrateur',
      `« Toi », gronde Bhaal.

Valurn ne répond pas.`,
      "c18_valurn_renvoi_7", [hylee, valurnAnnoyed]), voices: [["« Toi », gronde Bhaal.", "Bhaal"]] },
    c18_valurn_renvoi_7: { ...scene("Son propre fils", "c18_cg_s08_24_la_seconde_onde", M_BHAAL, 'Narrateur',
      `Il frappe de nouveau.

Une onde de choc infernale s’écrase sur le Seigneur Démoniaque, faisant plier ses genoux, ébranlant même le portail démoniaque derrière lui.

Bhaal tremble.

Puis, lentement…`,
      "c18_valurn_renvoi_8", []), hideChars: true, camera: "impact" },
    c18_valurn_renvoi_8: scene("Son propre fils", BG_GIVRE, M_BHAAL, 'Narrateur',
      `Il recule. La force combinée du dragon de Remerii et du pouvoir de Valurn brise l’équilibre.

Bhaal recule encore, ses crocs dévoilés dans une grimace furieuse, ses yeux incandescents brûlant de colère pure.`,
      "c18_valurn_renvoi_9", [hylee, valurnAnnoyed]),
    c18_valurn_renvoi_9: { ...scene("Son propre fils", "c18_cg_s08_25_la_porte_happe_bhaal", M_BHAAL, 'Narrateur',
      `Mais le portail le happe.

Les ombres s’enroulent autour de ses membres, les flammes démoniaques le happent en arrière.

« Misérable vermi… »

Il est interrompu, disparaissant dans le portail, qui réagit au retour du démon suprême. Mais dans la désolation laissée au cœur de la forêt interdite… Sa voix persiste en un écho d’apocalypse, un grondement qui promet un retour funeste… en un dernier rugissement de haine…`,
      "c18_valurn_renvoi_10", []), hideChars: true, camera: "recul", voices: [["« Misérable vermi… »", "Bhaal"]] },
    c18_valurn_renvoi_10: { ...scene("Son propre fils", BG_GIVRE, M_BHAAL, 'Narrateur',
      `« Ce n’est que le début… »

L’onde de choc de sa chute secoue l’air, le portail tressaille, vacille, affaibli mais toujours debout.`,
      "c18_bh_fin", [hylee, valurnAnnoyed]), voices: [["« Ce n’est que le début… »", "Bhaal"]] },
    c18_remerii_tombe: { ...scene("Un silence brisé", BG_GIVRE, M_DRAVEN, 'Narrateur',
      `La tempête retombe. Le silence s’abat sur la clairière.

Mais ce n’est pas un silence de victoire. C’est un silence brisé.

Remerii s’écroule, elle vacille.

Son souffle est rauque, brisé, ses yeux luttent pour rester ouverts. L’adrénaline s’efface au profit de la douleur qui jaillit avec une brutalité insoutenable.

Sa cicatrice la brûle, sa magie est drainée, son corps refuse de suivre. Elle ne sent plus le froid, elle ne sent plus rien. Son regard trouble cherche Hylee, mais ses jambes lâchent. Elle tombe sur le côté en perdant l’équilibre, ses yeux se révulsant.

La neige se teinte d’ombres sous son poids.

« Remerii ! »`,
      "c18_remerii_tombe_2", [hyleeF('pleurs', 'center')]), voices: [["« Remerii ! »", "Hylee"]] },
    c18_remerii_tombe_2: { ...scene("Un silence brisé", "c18_cg_s08_26_hylee_rattrape_remerii", M_DRAVEN, 'Narrateur',
      `Hylee la rattrape de justesse, ses bras tremblent, mais elle ne la lâche pas.

Elle la serre contre elle, sa peau blanche contrastant avec la pâleur livide de l’archimage. Remerii ouvre la bouche, mais aucun son n’en sort. Hylee cherche un signe de vie.

Rien.

Un vide effrayant.`,
      "c18_remerii_tombe_3", []), hideChars: true, camera: "approche" },
    c18_remerii_tombe_3: { ...scene("Un silence brisé", BG_GIVRE, M_DRAVEN, 'Narrateur',
      `« Non… Non, non, non… »

Elle pose une main sur sa poitrine, espérant sentir un battement de cœur.

Faible. Trop faible.

« Tiens bon… ! »

Sa voix tremble.

« Je vais te sortir de là. »

Mais elles sont seules. Les autres sont partis. Le blizzard les a isolées du monde extérieur, ne remarquant pas qu’elles ont fini seules, pas seulement ce combat, mais aussi cette guerre.`,
      "c18_seules", [hyleeF('pleurs', 'center')]), voices: [["« Non… Non, non, non… »", "Hylee"], ["« Tiens bon… ! »", "Hylee"], ["« Je vais te sortir de là. »", "Hylee"]] },
    c18_seules: scene("Seules", BG_GIVRE, M_DRAVEN, 'Narrateur',
      `Tia, les Sylviniens, les soldats… Ils ont fui.

Ils n’ont pas pu attendre Hylee et Remerii.

Seul le portail du chaos demeure… diminué, mais toujours présent. Il n’est pas complètement refermé, mais pas complètement ouvert.

Des démons continuent d’en sortir, ramassant les miettes de la défaite de leur Seigneur.

Leurs silhouettes serpentent dans la brume, leurs yeux luisent dans l’ombre, leurs murmures s’enroulent autour d’elle.

Hylee les voit. Mais elle est seule. Son corps est brisé, Sa magie est instable.

Elle ne sait pas si Remerii est encore en vie, mais elle ne veut pas la laisser là… quitte à traîner son corps jusqu’à Al’Gratal.

Le vent s’est calmé, mais le froid est toujours là, un froid qui s’insinue dans les os, un froid qui ne vient pas seulement de la neige et du blizzard qui s’efface lentement. Hylee serre Remerii contre elle, ses bras tremblants sous l’effort, non pas à cause de la fatigue, mais à cause de cette peur sourde qui lui tord les entrailles, cette panique qui monte lentement alors qu’elle ne sent toujours pas la respiration de son mentor, de son amour, alors qu’elle attend un signe, n’importe quoi, une pression des doigts, un frisson, un gémissement, mais rien ne vient.

Autour d’elle, la bataille est finie, le silence règne. Un silence pesant, lugubre, comme si le monde retenait son souffle après l’affrontement titanesque qui vient d’avoir lieu. Le portail n’est pas complètement refermé, il est là, vacillant, déchirant encore la réalité de son aura sombre, vomissant des relents d’énergie démoniaque et, au loin, elle entend encore le murmure de créatures rôdant à la lisière, attendant, observant, prêtes à fondre sur elle au moindre signe de faiblesse.`,
      "c18_seules_2", [hyleeF('triste', 'center')]),
    c18_seules_2: { ...scene("Seules", "c18_cg_s08_27_un_battement_presque_absent", M_DRAVEN, 'Narrateur',
      `Mais Hylee ne pense pas à ça. Son regard est fixé sur Remerii, sur son visage livide, sur cette respiration qu’elle cherche désespérément à percevoir, sur ce corps qui semble s’alourdir entre ses bras, comme si la vie l’abandonnait peu à peu. Elle secoue doucement la femme qu’elle tient, ses doigts crispés sur sa tunique gelée, sa voix brisée par l’angoisse alors qu’elle murmure son nom, encore et encore, un appel étouffé, une prière à peine soufflée dans l’air glacé. Elle voudrait croire que Remerii dort simplement, qu’elle s’est juste évanouie sous l’effort, mais au fond d’elle, une peur insidieuse lui murmure autre chose, une vérité qu’elle refuse d’entendre. Son cœur bat trop fort, résonne dans sa tête comme un tambour funèbre, chaque seconde qui passe sans réponse est une aiguille qui s’enfonce un peu plus profondément dans sa poitrine. Elle presse son oreille contre le torse de Remerii, cherchant ce battement de cœur, ce rythme qui lui prouverait qu’elle est encore là, mais c’est si faible, si ténu, qu’elle doute de l’avoir réellement perçu. Ses yeux brûlent, sa gorge se serre, elle voudrait hurler, elle voudrait la secouer, elle voudrait la ramener, la forcer à ouvrir les yeux, à lui parler, à lui dire quelque chose, n’importe quoi, mais elle n’ose pas, de peur que tout cela ne soit qu’une illusion, de peur que si elle la lâche ne serait-ce qu’un instant, Remerii disparaisse pour de bon.`,
      "c18_seules_3", []), hideChars: true, camera: "approche" },
    c18_seules_3: { ...scene("Seules", "c18_cg_s08_27_un_battement_presque_absent", M_DRAVEN, 'Narrateur',
      `Autour d’elles, le monde a changé. La tempête est retombée, la neige qui recouvre le sol est marquée par les cicatrices du combat, des cratères où le feu et la glace se sont affrontés, des ombres de silhouettes figées dans la glace, des éclats de magie encore flottants dans l’air, vestiges d’un affrontement que personne ne pourra jamais vraiment comprendre. Mais tout cela n’a plus d’importance. Il n’y a plus que Remerii et elle. Plus que ce corps contre le sien, cette chaleur qui s’amenuise, cette présence qui semble s’effilocher à chaque seconde. Hylee tremble, pas de froid, pas de peur pour elle-même, mais de cette terreur intime, viscérale, qui lui souffle que Remerii est en train de la quitter, qu’elle s’accroche à un fantôme, qu’elle est d’ores et déjà trop loin pour être sauvée.`,
      "c18_refus", []), hideChars: true },
    c18_refus: scene("Elle refuse", BG_GIVRE, M_DRAVEN, 'Narrateur',
      `Non.

Elle refuse.

Elle ne la laissera pas partir.

Hylee inspire profondément, force son esprit à se concentrer, à refuser cette réalité. Elle a encore de la magie en elle, son corps est brisé, marqué par l’Arcane, mais elle respire encore, elle est encore debout. Elle peut encore faire quelque chose. Elle pose sa main sur la poitrine de Remerii, ferme les yeux, essaie de sentir l’énergie qui circule encore, essaie d’y insuffler un peu de la sienne, de raviver la flamme vacillante avant qu’elle ne s’éteigne complètement. Mais la magie ne répond pas comme elle le voudrait. Elle vacille, instable, incertaine, imprégnée de quelque chose qu’elle ne contrôle plus totalement, quelque chose qui fait d’elle une étrangère à son propre corps. Elle ne sait plus si elle puise dans l’Arcane ou si l’Arcane la consume. Mais elle s’en moque. Tout ce qui compte, c’est Remerii. Tout ce qui compte, c’est la garder avec elle, ici, maintenant, jusqu’à ce que quelqu’un vienne, jusqu’à ce qu’elle trouve un moyen, jusqu’à ce que cette maudite situation change.

Mais elle est seule.

Seule, avec cette femme dans ses bras, seule, face à un portail toujours ouvert, seule, avec la peur de voir son monde s’effondrer définitivement. Et pourtant, elle ne la lâche pas. Elle ne la lâchera jamais.`,
      "c18_refus_2", [hyleeF('serieuse', 'center')]),
    c18_refus_2: scene("Elle refuse", BG_GIVRE, M_DRAVEN, 'Narrateur',
      `Le silence s’étire, pesant, étouffant, brisé seulement par le souffle court et irrégulier d’Hylee. Ses bras engourdis continuent de serrer Remerii, mais elle sent son corps devenir de plus en plus froid, comme si la chaleur même de son être était aspirée ailleurs. La neige crisse sous ses genoux, le portail derrière elle pulse faiblement, envoyant encore des vagues d’ombres et d’énergie malfaisante, et les silhouettes démoniaques rôdent toujours, immobiles, tapies dans l’ombre comme des charognards attendant la fin d’une bête blessée.

Hylee n’a plus de force. Elle sent la magie en elle, trop présente, trop brutale, brûlante et froide à la fois, une puissance qui ne lui appartient pas totalement et qui gronde dans son sang comme une tempête prête à l’engloutir. Mais qu’importe. Elle ne bougera pas. Elle ne laissera pas Remerii là. Elle préférerait mourir avec elle que l’abandonner dans cette plaine enneigée, seule, face aux ténèbres.`,
      "c18_faille", [hyleeF('serieuse', 'center')]),
    c18_faille: scene("La faille de Medig", BG_GIVRE, M_DRAVEN, 'Narrateur',
      `Puis, un mouvement dans le ciel.

Un battement d’ailes.

Hylee lève lentement la tête, ses yeux épuisés cherchant la source de ce son.

La chouette blanche tournoie au-dessus d’elles, planant sans bruit dans l’air glacé, comme une sentinelle veillant sur elles depuis l’autre monde. Elle est intacte, immaculée, insensible au chaos, glissant dans les courants éthérés comme si elle appartenait à quelque chose de plus grand, de plus ancien.

Medig…`,
      "c18_faille_2", [hyleeF('calme', 'center')]),
    c18_faille_2: { ...scene("La faille de Medig", "c18_cg_s08_28_medig_plonge", M_DRAVEN, 'Narrateur',
      `Puis, sans prévenir, elle plonge.

Hylee sursaute, son cœur manque un battement. Medig fond droit sur elles, une comète de plumes blanches, un éclat d’astre dans la nuit déchirée. Mais elle ne s’arrête pas.

Juste avant d’atteindre le sol, son corps frôle l’air comme une lame d’argent, et alors… L’espace se brise.

Un craquement sec retentit, comme du verre fissuré sous une pression trop forte.`,
      "c18_faille_3", []), hideChars: true, camera: "recul" },
    c18_faille_3: scene("La faille de Medig", BG_GIVRE, M_DRAVEN, 'Narrateur',
      `Devant Hylee, une déchirure s’ouvre, un trou béant dans la réalité, une brèche entre ici et ailleurs. Medig disparaît à l’intérieur sans un bruit.

Hylee sent son souffle se bloquer, ses yeux s’écarquillent, un espoir fou s’empare d’elle.`,
      "c18_faille_4", [hyleeF('calme', 'center')]),
    c18_faille_4: { ...scene("La faille de Medig", "c18_cg_s08_29_une_issue_vers_algratal", M_DRAVEN, 'Narrateur',
      `De l’autre côté de la faille…

Al’Gratal.

La cité impériale se dresse au loin, ses murailles d’un blanc nacré, ses tours effilées s’élevant sous un ciel dégagé, baignées de la lueur protectrice des runes sylviniennes. C’est une échappatoire. Un passage. Une issue.

C’est un miracle.`,
      "c18_faille_5", []), hideChars: true, camera: "recul" },
    c18_faille_5: scene("La faille de Medig", BG_GIVRE, M_DRAVEN, 'Narrateur',
      `Hylee sent une vague d’émotion l’envahir, un mélange de soulagement, d’incrédulité et d’urgence brûlante. Ses yeux s’emplissent d’eau, mais elle ne cède pas. Elle serre Remerii contre elle, ancrant son regard dans celui de son amour inconsciente.

Elle n’a pas perdu.

Elle ne la laissera pas mourir ici.

Un dernier regard vers les ténèbres qui s’amassent derrière elle, les murmures démoniaques devenant plus pressants, plus menaçants, et Hylee prend sa décision.

Elle se redresse, vacillante mais résolue, puis, avec ce qui lui reste de force, elle franchit la faille.`,
      "c18_algratal", [hyleeF('calme', 'center')]),
    c18_algratal: { ...scene("Al’Gratal", "c18_cg_s08_30_le_retour_a_algratal", M_DRAVEN, 'Narrateur',
      `À l’arrivée… le blizzard l’a suivie. Le sol est glacé sous ses genoux, mais Hylee ne le sent pas, son corps tout entier est engourdi, vidé, tremblant sous l’effort et la peur, une peur qui ne la quitte plus depuis qu’elle a franchi cette faille, depuis qu’elle a posé le pied sur la terre d’Al’Gratal, depuis qu’elle a compris qu’elle était enfin hors de danger et pourtant si loin de l’être. Elle tient toujours Remerii contre elle, ses bras crispés autour de son corps inerte, sa poitrine se soulève par saccades sous une respiration hachurée, trop rapide, trop paniquée, incapable de reprendre un rythme normal alors qu’elle attend un signe, un souffle, un frisson, n’importe quoi pour lui prouver que tout cela n’a pas été vain, que tout ce qu’elle a traversé, tout ce qu’elle a donné, tout ce qu’elle a perdu, n’a pas servi à rien. Mais il n’y a rien. Pas un battement, pas un murmure, pas une pression de doigts sur sa peau. Il y a juste ce corps contre le sien, encore chaud, mais déjà trop froid, encore là, mais déjà absent, un poids qui lui semble insupportable et en même temps qu’elle ne veut pas lâcher, qu’elle ne lâchera pas, jamais, peu importe ce que les autres diront, peu importe ce que la raison lui hurle.`,
      "c18_algratal_2", []), hideChars: true, camera: "recul" },
    c18_algratal_2: { ...scene("Al’Gratal", "c18_cg_s08_30_le_retour_a_algratal", M_DRAVEN, 'Narrateur',
      `Autour d’elle, il y a des voix, des mouvements précipités, l’écho des Sylviniens qui s’affairent, qui réalisent qu’elle est revenue, mais elle n’entend rien d’autre que le martèlement de son propre cœur, le bourdonnement sourd de la magie qui circule encore en elle, ce vestige de l’Arcane qui n’a pas disparu, qui la ronge lentement, l’épuise, la change, la prive du moindre répit. Elle est là, à genoux dans la neige souillée, immobile, le souffle court, incapable de penser, incapable de parler, incapable même de pleurer tant la peur lui noue la gorge, et pourtant, elle sent les larmes brûler sous ses paupières, prêtes à déborder à tout moment, prêtes à tout consumer dans leur chute.`,
      "c18_algratal_3", []), hideChars: true },
    c18_algratal_3: { ...scene("Al’Gratal", "c18_cg_s08_30_le_retour_a_algratal", M_DRAVEN, 'Narrateur',
      `Des bruits de pas résonnent tout près, des bruits rapides, nerveux, des coups secs contre le sol de pierre, un rythme saccadé, impatient, agacé, et elle tourne enfin la tête, presque mécaniquement, ses yeux encore flous par l’épuisement trouvant la silhouette familière de Tia Farae. L’Impératrice est là, le dos droit, le visage fermé, son pied frappant le sol dans une cadence nerveuse, non pas d’impatience, mais d’inquiétude, non pas pour elle, Hylee en est certaine, mais pour une autre, une autre qui aurait dû être là, une autre qui n’est pas revenue, une absence qui pèse bien plus lourd que toutes les blessures, que toutes les pertes. Son regard se tourne vers Saidin, l’homme n’a pas besoin de parler, il se contente d’un léger mouvement de tête, d’un simple geste, infime, mais qui résonne comme une sentence.`,
      "c18_algratal_4", []), hideChars: true },
    c18_algratal_4: { ...scene("Al’Gratal", "c18_cg_s08_31_aucune_trace_d_iriana", M_DRAVEN, 'Narrateur',
      `« Il ne restait qu’elles… Aucune trace d’Iriana. »

La phrase tombe, brutale, irrévocable, comme une lame sur une corde trop tendue, et Hylee voit le visage de Tia se figer, non pas sous le choc, mais sous le poids d’une certitude qu’elle refusait sans doute d’admettre jusque-là. L’air autour d’elles semble se figer un instant, un silence plus lourd que tout s’installe, un silence où chaque respiration devient un fardeau, où chaque battement de cœur est une douleur. Mais l’Impératrice ne cède pas, elle ne flanche pas, elle reste droite, impassible, mais Hylee sait, elle sait ce que signifie ce silence, elle sait ce que signifie cette immobilité parfaite, elle sait que, sous la surface, tout vacille, tout s’effondre, tout hurle en elle.

Saidin ne dit rien de plus, il attend, il la laisse réagir, il respecte cette seconde de silence, ce moment où l’on comprend que l’on a perdu quelque chose d’irremplaçable, et puis il détourne enfin le regard, quittant l’Impératrice pour reporter son attention sur Hylee. C’est là qu’il la voit, vraiment, qu’il la scrute, qu’il analyse ce qu’elle est devenue, et Hylee sait qu’elle a changé, elle n’a pas besoin de miroir, elle n’a pas besoin qu’on le lui dise. Son corps tremble encore sous les résidus de l’Arcane, mais ce n’est plus la même chose, ce n’est plus une surcharge temporaire, ce n’est plus un pouvoir qu’elle peut simplement rejeter, c’est en elle, c’est gravé dans sa chair, dans son sang, dans son être.`,
      "c18_reflet", []), hideChars: true, camera: "approche", voices: [["« Il ne restait qu’elles… Aucune trace d", "Saidin"]] },
    c18_reflet: { ...scene("Deux saphirs", "c18_cg_s08_32_le_blanc_spectral", M_DRAVEN, 'Narrateur',
      `Elle baisse lentement les yeux sur ses mains, et ce qu’elle voit la pétrifie.

Sa peau n’est plus la même. Les marques du vitiligo qui parcouraient autrefois son corps, qui faisaient partie d’elle, qui la définissaient, ont disparu. Il n’y a plus de contraste, plus de tâches, plus d’ombres, il n’y a que cette teinte uniforme, un blanc spectral, une pâleur irréelle qui s’étend de ses doigts à ses bras, qui recouvre son cou, son visage, une couleur trop pure, trop éclatante, comme si elle avait été vidée de toute pigmentation, comme si elle n’appartenait plus à ce monde. Elle sent son souffle se couper, un vertige la prend, elle effleure sa peau comme pour s’assurer qu’elle est bien réelle, mais elle ne reconnaît plus son propre corps.

Ses cheveux aussi ont changé. Ils n’ont plus rien de leur flamboyance passée, plus rien de cet orange vibrant qui les rendait si reconnaissables, plus rien de ces mèches blanches éparses qui formaient une partie de son identité. Ils sont d’un blanc absolu, lumineux sous la lumière tamisée, flottant autour de son visage comme une cascade de neige pure. Et ses yeux…`,
      "c18_reflet_2", []), hideChars: true, camera: "approche" },
    c18_reflet_2: { ...scene("Deux saphirs", "c18_cg_s08_33_le_reflet_d_hylee", M_DRAVEN, 'Narrateur',
      `Elle les sent brûler, non pas de douleur, mais d’une lumière étrange, d’un éclat qu’elle ne comprend pas encore. Elle lève la tête, croise son reflet dans une plaque de glace non loin, et ce qu’elle voit lui arrache un frisson.

Deux saphirs luisants, deux abysses d’énergie pure, un regard qui n’est plus tout à fait le sien.

Elle ne sait plus qui elle est.`,
      "c18_ne_me_laisse_pas", []), hideChars: true, camera: "approche" },
    c18_ne_me_laisse_pas: { ...scene("Ne me laisse pas", BG_ALGRATAL, M_DRAVEN, 'Narrateur',
      `Elle voudrait hurler, pleurer, nier cette réalité, mais elle ne peut pas, pas maintenant, pas alors que Remerii est là, dans ses bras, inconsciente, peut-être déjà morte, peut-être déjà trop loin pour être sauvée. Ses mains tremblantes se referment sur le tissu glacé de sa tunique, elle la serre contre elle, enfouissant son visage contre son épaule, retenant un sanglot qui menace d’éclater à tout moment.

« S’il te plaît… »

Sa voix est brisée, rauque, à peine un souffle dans l’air glacé.

« Ne me laisse pas… »

Elle n’entend même plus ce qui l’entoure, elle ne voit plus rien d’autre que ce corps inerte contre le sien, elle n’a plus de force, plus de volonté, juste cette peur abominable, cette certitude qu’elle est en train de la perdre.

Puis une voix, grave, assurée, celle de Saidin.

Un ordre.`,
      "c18_ne_me_laisse_pas_2", [hyleeF('pleurs'), ['saidin', 'saidin_mysterious', 'right']]), voices: [["« S’il te plaît… »", "Hylee"], ["« Ne me laisse pas… »", "Hylee"]] },
    c18_ne_me_laisse_pas_2: { ...scene("Ne me laisse pas", "c18_cg_s08_34_saidin_appelle_a_l_aide", M_DRAVEN, 'Narrateur',
      `« De l’aide ! »

Il n’a pas réagi à sa transformation, il ne semble pas surpris, comme s’il s’attendait à ce que cela arrive, comme s’il avait toujours su que toucher à l’Arcane la changerait à jamais. Mais il ne s’attarde pas sur elle, il ne pose pas de questions, son regard est tourné vers Remerii, vers cette femme qui peut, peut-être, être sauvée… ou peut-être pas.`,
      "c18_fin", []), hideChars: true, camera: "approche", voices: [["« De l’aide ! »", "Saidin"]] },
  });
  // Répliques des écrans écrits à la main : l’interface met en avant la silhouette du locuteur.
  Object.entries({
    c18_reponse_hylee: [['« Je ne te laisse pas seule', 'Hylee']],
  }).forEach(([k, v]) => { if (S[k]) S[k].voices = v; });
  // Anciens identifiants de scène (sauvegardes antérieures au découpage en plans clés).
  Object.entries({"c18_seules_4": "c18_seules_3"}).forEach(([o, n]) => { if (!S[o] && S[n]) S[o] = S[n]; });

  // Plans clés S06 (branche Draven), S07 (branche Iriana) et S08 (chemin Remerii), copiés à l’identique (voir tools/finale-gen/shots.py) : décor, codex, cadrage.
  const SHOTS = [
    ["c18_cg_s06_01_le_front_avance", "assets/images/keyscenes/chapter18-s06/s06_01_le_front_avance.webp", "Le front avance", "Plan d’ensemble de la ravine. L’armée poursuit sa marche sur la crête. Draven se retrouve isolé près du versant de la grotte."],
    ["c18_cg_s06_02_la_crevasse", "assets/images/keyscenes/chapter18-s06/s06_02_la_crevasse.webp", "La crevasse", "Plan large parmi les armures des morts. Draven tient son épée basse. La grotte est à sa droite dans le champ."],
    ["c18_cg_s06_03_le_parchemin", "assets/images/keyscenes/chapter18-s06/s06_03_le_parchemin.webp", "Le parchemin", "Le papier révèle une faible lueur. La voix de Lineva vient du parchemin."],
    ["c18_cg_s06_04_je_rentre_bientot", "assets/images/keyscenes/chapter18-s06/s06_04_je_rentre_bientot.webp", "Je rentre bientôt", "Gros plan sur le visage de Draven pendant qu’il répond."],
    ["c18_cg_s06_05_epee_relevee", "assets/images/keyscenes/chapter18-s06/s06_05_epee_relevee.webp", "L’épée relevée", "Son regard se relève avec l’épée. Le métal reflète le ciel."],
    ["c18_cg_s06_06_les_morts_frappent", "assets/images/keyscenes/chapter18-s06/s06_06_les_morts_frappent.webp", "Les morts frappent", "Plan latéral sur la première attaque."],
    ["c18_cg_s06_07_la_paroi", "assets/images/keyscenes/chapter18-s06/s06_07_la_paroi.webp", "La paroi", "Regard de Draven vers la veine de pierre claire qui surplombe l’ouverture. Les silhouettes en amorce restent menaçantes."],
    ["c18_cg_s06_09_tenir_encore", "assets/images/keyscenes/chapter18-s06/s06_09_tenir_encore.webp", "Tenir encore", "La masse des morts se rassemble dans le passage."],
    ["c18_cg_s06_11_premier_coup", "assets/images/keyscenes/chapter18-s06/s06_11_premier_coup.webp", "Premier coup", "L’épée touche la pierre."],
    ["c18_cg_s06_12_deuxieme_coup", "assets/images/keyscenes/chapter18-s06/s06_12_deuxieme_coup.webp", "Deuxième coup", "Draven s’abaisse davantage. La poussière se détache de la paroi et le mort projeté sort du champ."],
    ["c18_cg_s06_13_l_epaule", "assets/images/keyscenes/chapter18-s06/s06_13_l_epaule.webp", "L’épaule", "Le poids retombe sur son bras blessé. Son autre main tient toujours l’épée."],
    ["c18_cg_s06_14_l_effondrement", "assets/images/keyscenes/chapter18-s06/s06_14_l_effondrement.webp", "L’effondrement", "Le pan rocheux et le nuage de poussière engloutissent l’entrée de la grotte."],
    ["c18_cg_s06_15_remerii_dans_les_ruines", "assets/images/keyscenes/chapter18-s06/s06_15_remerii_dans_les_ruines.webp", "Remerii dans les ruines", "Transition vers la même ravine, la lumière étouffée par la poussière. Remerii avance seule."],
    ["c18_cg_s06_16_la_decouverte", "assets/images/keyscenes/chapter18-s06/s06_16_la_decouverte.webp", "La découverte", "Draven est assis contre une dalle, le dos appuyé et l’épée entre les jambes. Remerii s’approche."],
    ["c18_cg_s06_17_la_main_sur_l_epaule", "assets/images/keyscenes/chapter18-s06/s06_17_la_main_sur_l_epaule.webp", "La main sur l’épaule", "Elle s’agenouille. Le calme du corps soutient le passage où elle comprend qu’il est mort d’épuisement."],
    ["c18_cg_s06_18_les_plaques", "assets/images/keyscenes/chapter18-s06/s06_18_les_plaques.webp", "Les plaques", "La main droite de Draven garde les plaques d’identification de ses compagnons."],
    ["c18_cg_s06_19_le_medaillon", "assets/images/keyscenes/chapter18-s06/s06_19_le_medaillon.webp", "Le médaillon", "Insert sur deux portraits gravés, celui d’une femme plus âgée et celui de la jeune Lineva. Le parchemin désormais éteint reste dans la main gauche de Draven."],
    ["c18_cg_s06_20_un_dernier_geste", "assets/images/keyscenes/chapter18-s06/s06_20_un_dernier_geste.webp", "Un dernier geste", "Remerii ferme les yeux et prend doucement sa main."],
    ["c18_cg_s06_21_le_silence_qu_il_merite", "assets/images/keyscenes/chapter18-s06/s06_21_le_silence_qu_il_merite.webp", "Le silence qu’il mérite", "Plan large immobile. Elle se repose près de lui et la dernière phrase se termine sur ce cadre."],
    ["c18_cg_amanea_01_trop_tard", "assets/images/keyscenes/chapter18-amanea/amanea_01_trop_tard.png", "Trop tard", "Plan large : Iriana et Tia de dos, Amanea étendue au loin dans la forêt morte. Couvre aussi Amanea gisante et le portail, en l’absence des plans 02 et 03."],
    ["c18_cg_amanea_04_soeur_en_deuil", "assets/images/keyscenes/chapter18-amanea/amanea_04_soeur_en_deuil.png", "Une sœur en deuil", "Iriana au premier plan, Tia debout face au cadavre de sa jumelle."],
    ["c18_cg_amanea_04b_yeux_eteints", "assets/images/keyscenes/chapter18-amanea/amanea_04b_yeux_eteints.png", "Les yeux éteints", "Tia debout, les yeux baissés vers Amanea, juste avant de s’agenouiller."],
    ["c18_cg_amanea_05_la_main_de_tia", "assets/images/keyscenes/chapter18-amanea/amanea_05_la_main_de_tia.png", "La main de Tia", "Tia agenouillée, la main posée sur le corps d’Amanea. Le plan est tenu jusqu’à la réplique « Elle a essayé. »."],
    ["c18_cg_amanea_07_le_bois_du_piano", "assets/images/keyscenes/chapter18-amanea/amanea_07_le_bois_du_piano.png", "Le bois du piano", "Main gantée de Tia tenant la pièce de piano abîmée."],
    ["c18_cg_amanea_08_le_journal", "assets/images/keyscenes/chapter18-amanea/amanea_08_le_journal.png", "Le journal", "Iriana de face, grave, regardant Tia hors champ : « J’ai trouvé son journal, ses souvenirs. »"],
    ["c18_cg_amanea_09_je_savais", "assets/images/keyscenes/chapter18-amanea/amanea_09_je_savais.png", "Je savais", "Tia, le front contre son poing fermé : « Je savais ce qui l’attendait. »"],
    ["c18_cg_amanea_10_cheveux_blancs", "assets/images/keyscenes/chapter18-amanea/amanea_10_cheveux_blancs.png", "Les cheveux blancs", "Tia écarte une mèche des cheveux blancs d’Amanea."],
    ["c18_cg_amanea_11_du_regret", "assets/images/keyscenes/chapter18-amanea/amanea_11_du_regret.png", "Du regret", "Gros plan d’Iriana, tête baissée, dans le silence du regret."],
    ["c18_cg_amanea_11a_jardins_al_gratal", "assets/images/keyscenes/chapter18-amanea/amanea_11a_jardins_al_gratal.png", "Les jardins d’Al’Gratal", "Souvenir : Tia et Amanea enfants courant dans les jardins d’Al’Gratal."],
    ["c18_cg_amanea_11b_sous_les_constellations", "assets/images/keyscenes/chapter18-amanea/amanea_11b_sous_les_constellations.png", "Sous les constellations", "Souvenir : les deux fillettes allongées dans l’herbe, sous les étoiles."],
    ["c18_cg_amanea_13_larmes_de_tia", "assets/images/keyscenes/chapter18-amanea/amanea_13_larmes_de_tia.png", "Les larmes de Tia", "Tia prend Amanea dans ses bras. Le plan couvre l’étreinte, puis les larmes discrètes."],
    ["c18_cg_amanea_14_le_silence", "assets/images/keyscenes/chapter18-amanea/amanea_14_le_silence.png", "Le silence", "Plan large de clôture : Iriana à l’écart, Tia tient Amanea, la Porte rouge au fond."],
    ["c18_cg_s07_01_sous_la_canopee", "assets/images/keyscenes/chapter18-s07/s07_01_sous_la_canopee.webp", "Sous la canopée", "Iriana avance seule sous les racines. Le rouge de la Porte affleure entre les troncs."],
    ["c18_cg_s07_02_alamma_devant_la_porte", "assets/images/keyscenes/chapter18-s07/s07_02_alamma_devant_la_porte.webp", "Alamma devant la Porte", "Plan d’ensemble depuis l’épaule d’Iriana. Alamma contemple l’abîme et deux démons mineurs s’inclinent à ses pieds."],
    ["c18_cg_s07_03_le_pere_se_retourne", "assets/images/keyscenes/chapter18-s07/s07_03_le_pere_se_retourne.webp", "Le père se retourne", "Contrechamp serré sur les yeux d’Alamma et le velours rongé."],
    ["c18_cg_s07_04_la_main_d_alamma", "assets/images/keyscenes/chapter18-s07/s07_04_la_main_d_alamma.webp", "La main d’Alamma", "Face-à-face. Sa main s’ouvre dans le vide entre eux. Iriana reste debout, les poings serrés."],
    ["c18_cg_s07_05_l_appel_du_pacte", "assets/images/keyscenes/chapter18-s07/s07_05_l_appel_du_pacte.webp", "L’appel du pacte", "Coupe à plusieurs lieues de là. Valurn s’arrête sur la crête, saisi par le pacte."],
    ["c18_cg_s07_06_les_mains_noircies", "assets/images/keyscenes/chapter18-s07/s07_06_les_mains_noircies.webp", "Les mains noircies", "Insert sur les mains de Valurn. Les traces ténues de la puissance d’Amanea reprennent la teinte du drainage de S05."],
    ["c18_cg_s07_07_une_breche_minuscule", "assets/images/keyscenes/chapter18-s07/s07_07_une_breche_minuscule.webp", "Une brèche minuscule", "La fente projetée est minuscule. Un seul filet traverse le vide."],
    ["c18_cg_s07_08_iriana_a_genoux", "assets/images/keyscenes/chapter18-s07/s07_08_iriana_a_genoux.webp", "Iriana à genoux", "Retour à la Porte. Le poids de l’emprise se lit dans sa posture, avec la main d’Alamma à distance."],
    ["c18_cg_s07_09_un_fragment_dans_la_terre", "assets/images/keyscenes/chapter18-s07/s07_09_un_fragment_dans_la_terre.webp", "Un fragment dans la terre", "Gros plan sur les doigts qui se crispent. Une trace discrète d’ambre répond au fil de Valurn."],
    ["c18_cg_s07_10_iriana_se_redresse", "assets/images/keyscenes/chapter18-s07/s07_10_iriana_se_redresse.webp", "Iriana se redresse", "Les yeux d’Iriana se lèvent."],
    ["c18_cg_s07_11_le_premier_recul", "assets/images/keyscenes/chapter18-s07/s07_11_le_premier_recul.webp", "Le premier recul", "Iriana attaque. L’arc sombre force Alamma à reculer pour la première fois."],
    ["c18_cg_s07_12_la_barriere_noire", "assets/images/keyscenes/chapter18-s07/s07_12_la_barriere_noire.webp", "La barrière noire", "Vue derrière Alamma. Les éclairs se brisent sur sa barrière et soulèvent cendres et poussière."],
    ["c18_cg_s07_13_le_faisceau_noir", "assets/images/keyscenes/chapter18-s07/s07_13_le_faisceau_noir.webp", "Le faisceau noir", "Pivot d’Iriana dans les cendres. Le trait sombre passe juste à côté et roussit le haut de la manche."],
    ["c18_cg_s07_14_a_bout_portant", "assets/images/keyscenes/chapter18-s07/s07_14_a_bout_portant.webp", "À bout portant", "Les regards se croisent, une onde compacte déséquilibre Alamma."],
    ["c18_cg_s07_15_ombre_chaos_mort", "assets/images/keyscenes/chapter18-s07/s07_15_ombre_chaos_mort.webp", "Ombre, Chaos, Mort", "Gros plan sur Iriana. Les trois forces se lisent comme un même courant instable autour d’elle."],
    ["c18_cg_s07_16_les_vrilles", "assets/images/keyscenes/chapter18-s07/s07_16_les_vrilles.webp", "Les vrilles", "Des vrilles noires jaillissent entre eux. Alamma cède le passage d’un pas arrière."],
    ["c18_cg_s07_17_le_mur_d_energie", "assets/images/keyscenes/chapter18-s07/s07_17_le_mur_d_energie.webp", "Le mur d’énergie", "Un trait pâle se brise sur la garde d’Alamma. Le sol se soulève et le recul se poursuit vers le seuil."],
    ["c18_cg_s07_18_l_euphorie", "assets/images/keyscenes/chapter18-s07/s07_18_l_euphorie.webp", "L’euphorie", "Très gros plan. Un sourire à peine esquissé révèle ce qu’Iriana éprouve en prenant l’avantage."],
    ["c18_cg_s07_19_la_chute_en_arriere", "assets/images/keyscenes/chapter18-s07/s07_19_la_chute_en_arriere.webp", "La chute en arrière", "Alamma croise le regard d’Iriana et se laisse tomber dans le vortex. Sa silhouette s’efface sur les lignes suivantes."],
    ["c18_cg_s07_20_le_cri_d_iriana", "assets/images/keyscenes/chapter18-s07/s07_20_le_cri_d_iriana.webp", "Le cri d’Iriana", "Coupe sur Iriana et son cri, avec la Porte vide au fond du champ."],
    ["c18_cg_s07_21_victoire_pyrrhique", "assets/images/keyscenes/chapter18-s07/s07_21_victoire_pyrrhique.webp", "Victoire pyrrhique", "Silhouette d’Iriana seule devant la Porte."],
    ["c18_cg_s07_22_l_hesitation", "assets/images/keyscenes/chapter18-s07/s07_22_l_hesitation.webp", "L’hésitation", "Profil serré et souffle court."],
    ["c18_cg_s07_23_le_saut", "assets/images/keyscenes/chapter18-s07/s07_23_le_saut.webp", "Le saut", "Plan large depuis le bas de l’arche, où la trajectoire entre dans l’ouverture et le décor commence à se déformer."],
    ["c18_cg_s07_24_la_foret_sans_iriana", "assets/images/keyscenes/chapter18-s07/s07_24_la_foret_sans_iriana.webp", "La forêt sans Iriana", "La Porte reste ouverte."],
    ["c18_cg_s08_01_la_main_dans_la_breche", "assets/images/keyscenes/chapter18-s08/s08_01_la_main_dans_la_breche.webp", "La main dans la brèche", "Une main colossale franchit la Porte. Le plan tient avant de montrer la silhouette entière."],
    ["c18_cg_s08_02_bhaal_franchit_la_porte", "assets/images/keyscenes/chapter18-s08/s08_02_bhaal_franchit_la_porte.webp", "Bhaal franchit la Porte", "Plan large de Bhaal entier. Le paysage et les troncs donnent son échelle."],
    ["c18_cg_s08_03_remerii_avance", "assets/images/keyscenes/chapter18-s08/s08_03_remerii_avance.webp", "Remerii avance", "Remerii avance à hauteur humaine. La Porte reste en profondeur."],
    ["c18_cg_s08_04_le_premier_givre", "assets/images/keyscenes/chapter18-s08/s08_04_le_premier_givre.webp", "Le premier givre", "Le givre se propage à ras du sol. Le rouge de la Porte reste visible."],
    ["c18_cg_s08_05_saidin_prepare_l_evacuation", "assets/images/keyscenes/chapter18-s08/s08_05_saidin_prepare_l_evacuation.webp", "Saidin prépare l’évacuation", "Près des racines, Saidin agrandit le cercle d’évacuation. Tia surveille le flanc."],
    ["c18_cg_s08_06_les_runes_du_blizzard", "assets/images/keyscenes/chapter18-s08/s08_06_les_runes_du_blizzard.webp", "Les runes du blizzard", "Raccord sur les mains de Remerii. La neige s’épaissit quand le sort interdit prend."],
    ["c18_cg_s08_07_le_gardien_de_givre", "assets/images/keyscenes/chapter18-s08/s08_07_le_gardien_de_givre.webp", "Le Gardien de Givre", "Une masse glaciaire se détache du voile blanc. C’est aussi le décor du duel c18_bh_blizzard."],
    ["c18_cg_s08_08_le_sceau", "assets/images/keyscenes/chapter18-s08/s08_08_le_sceau.webp", "Le sceau", "Resserrement sur le visage et la main de Remerii quand le sceau se réveille."],
    ["c18_cg_s08_09_medig_survole_bhaal", "assets/images/keyscenes/chapter18-s08/s08_09_medig_survole_bhaal.webp", "Medig survole Bhaal", "Une coupe vers le ciel fait passer Medig au-dessus de Bhaal."],
    ["c18_cg_s08_10_hylee_derriere_remerii", "assets/images/keyscenes/chapter18-s08/s08_10_hylee_derriere_remerii.webp", "Hylee derrière Remerii", "Contrechamp depuis Remerii. Hylee arrive par l’arrière, encore apprentie."],
    ["c18_cg_s08_11_le_souvenir_de_la_source", "assets/images/keyscenes/chapter18-s08/s08_11_le_souvenir_de_la_source.png", "Le souvenir de la source", "Fondu vers la nuit près de la source. La leçon peut se poser."],
    ["c18_cg_s08_12_la_nebuleuse", "assets/images/keyscenes/chapter18-s08/s08_12_la_nebuleuse.png", "La nébuleuse", "Le filament étoilé s’élève de l’eau entre les deux femmes."],
    ["c18_cg_s08_13_la_paume_d_hylee", "assets/images/keyscenes/chapter18-s08/s08_13_la_paume_d_hylee.png", "La paume d’Hylee", "Raccord sur la paume ouverte d’Hylee. L’Arcane s’y pose."],
    ["c18_cg_s08_14_entre_les_flocons", "assets/images/keyscenes/chapter18-s08/s08_14_entre_les_flocons.webp", "Entre les flocons", "Le même geste, dans la neige. Hylee reconnaît le courant."],
    ["c18_cg_s08_15_hylee_devient_un_conduit", "assets/images/keyscenes/chapter18-s08/s08_15_hylee_devient_un_conduit.webp", "Hylee devient un conduit", "Hylee conduit l’énergie vers Remerii. Le mouvement se lit de l’une vers l’autre."],
    ["c18_cg_s08_16_remerii_relache_tout", "assets/images/keyscenes/chapter18-s08/s08_16_remerii_relache_tout.webp", "Remerii relâche tout", "Remerii relâche l’Arcane. La neige masque encore la forme qui vient."],
    ["c18_cg_s08_17_deux_yeux_dans_la_neige", "assets/images/keyscenes/chapter18-s08/s08_17_deux_yeux_dans_la_neige.webp", "Deux yeux dans la neige", "Deux yeux émergent de la tempête avant que la silhouette soit lisible."],
    ["c18_cg_s08_18_le_dragon_prend_forme", "assets/images/keyscenes/chapter18-s08/s08_18_le_dragon_prend_forme.webp", "Le dragon prend forme", "Révélation du dragon de glace en plan large, face à Bhaal."],
    ["c18_cg_s08_19_le_choc_des_colosses", "assets/images/keyscenes/chapter18-s08/s08_19_le_choc_des_colosses.webp", "Le choc des colosses", "Coupe sur le choc des deux silhouettes. C’est aussi le décor du duel c18_bh_dragon."],
    ["c18_cg_s08_20_hylee_soutient_remerii", "assets/images/keyscenes/chapter18-s08/s08_20_hylee_soutient_remerii.webp", "Hylee soutient Remerii", "À hauteur d’épaule, Hylee retient Remerii et transfère son poids."],
    ["c18_cg_s08_21_bhaal_force_le_dragon_a_plier", "assets/images/keyscenes/chapter18-s08/s08_21_bhaal_force_le_dragon_a_plier.webp", "Bhaal force le dragon à plier", "Bhaal entame la glace à la gorge du dragon, au moment où celui-ci plie."],
    ["c18_cg_s08_22_la_lumiere_rouge_sang", "assets/images/keyscenes/chapter18-s08/s08_22_la_lumiere_rouge_sang.webp", "La lumière rouge sang", "Une lueur rouge traverse la neige avant que la source soit identifiable."],
    ["c18_cg_s08_23_valurn_face_a_son_pere", "assets/images/keyscenes/chapter18-s08/s08_23_valurn_face_a_son_pere.webp", "Valurn face à son père", "Découverte de Valurn. Le champ tient sur la reconnaissance entre père et fils."],
    ["c18_cg_s08_24_la_seconde_onde", "assets/images/keyscenes/chapter18-s08/s08_24_la_seconde_onde.webp", "La seconde onde", "Valurn frappe de nouveau. La poussée se combine à celle du dragon."],
    ["c18_cg_s08_25_la_porte_happe_bhaal", "assets/images/keyscenes/chapter18-s08/s08_25_la_porte_happe_bhaal.webp", "La Porte happe Bhaal", "Bhaal est repoussé dans la Porte rouge. C’est aussi le décor de c18_bh_fin."],
    ["c18_cg_s08_26_hylee_rattrape_remerii", "assets/images/keyscenes/chapter18-s08/s08_26_hylee_rattrape_remerii.webp", "Hylee rattrape Remerii", "Retour à l’échelle humaine. Hylee, déjà en forme finale, rattrape Remerii au moment où elle tombe."],
    ["c18_cg_s08_27_un_battement_presque_absent", "assets/images/keyscenes/chapter18-s08/s08_27_un_battement_presque_absent.webp", "Un battement presque absent", "Très serré. Hylee approche l’oreille de la poitrine de Remerii et guette le battement."],
    ["c18_cg_s08_28_medig_plonge", "assets/images/keyscenes/chapter18-s08/s08_28_medig_plonge.webp", "Medig plonge", "Medig descend à travers la neige, juste avant le craquement de la faille."],
    ["c18_cg_s08_29_une_issue_vers_algratal", "assets/images/keyscenes/chapter18-s08/s08_29_une_issue_vers_algratal.webp", "Une issue vers Al’Gratal", "La faille argentée s’ouvre sur les tours pâles d’Al’Gratal."],
    ["c18_cg_s08_30_le_retour_a_algratal", "assets/images/keyscenes/chapter18-s08/s08_30_le_retour_a_algratal.webp", "Le retour à Al’Gratal", "À l’arrivée, un reste du blizzard suit Hylee sur le marbre, Remerii inconsciente dans ses bras."],
    ["c18_cg_s08_31_aucune_trace_d_iriana", "assets/images/keyscenes/chapter18-s08/s08_31_aucune_trace_d_iriana.webp", "Aucune trace d’Iriana", "Coupe sur Tia quand Saidin lui apprend l’absence d’Iriana."],
    ["c18_cg_s08_32_le_blanc_spectral", "assets/images/keyscenes/chapter18-s08/s08_32_le_blanc_spectral.webp", "Le blanc spectral", "Insert sur les mains uniformément blanches d’Hylee."],
    ["c18_cg_s08_33_le_reflet_d_hylee", "assets/images/keyscenes/chapter18-s08/s08_33_le_reflet_d_hylee.webp", "Le reflet d’Hylee", "Dans la glace, Hylee voit ses traits, ses cheveux blancs et ses yeux saphir."],
    ["c18_cg_s08_34_saidin_appelle_a_l_aide", "assets/images/keyscenes/chapter18-s08/s08_34_saidin_appelle_a_l_aide.webp", "Saidin appelle à l’aide", "Saidin appelle à l’aide. Hylee tient encore Remerii contre elle."],
    ["c18_cg_s06_08_dans_la_grotte", "assets/images/keyscenes/chapter18-s06/s06_08_dans_la_grotte.webp", "Dans la grotte", "Plan de course de trois quarts dos, du rouge extérieur à l’obscurité. La poursuite continue dans sa trace, hors champ."],
    ["c18_cg_s06_10_regagner_le_seuil", "assets/images/keyscenes/chapter18-s06/s06_10_regagner_le_seuil.webp", "Regagner le seuil", "Contrechamp depuis l’extérieur. Draven revient à la lumière, avec les morts encore derrière lui dans la grotte."],
  ];
  // Plans portés par une scène de duel : l’illustration remplace le décor, la silhouette s’efface.
  const DUEL_SHOTS = [
    ["c18_dp_grotte_r", "c18_cg_s06_08_dans_la_grotte", "lateral"],
    ["c18_dp_voute", "c18_cg_s06_10_regagner_le_seuil", "approche"],
    ["c18_bh_blizzard", "c18_cg_s08_07_le_gardien_de_givre", "recul"],
    ["c18_bh_blizzard_r", "c18_cg_s08_07_le_gardien_de_givre", "recul"],
    ["c18_bh_sync", "c18_cg_s08_15_hylee_devient_un_conduit", "lateral"],
    ["c18_bh_sync_r", "c18_cg_s08_15_hylee_devient_un_conduit", "lateral"],
    ["c18_bh_dragon", "c18_cg_s08_19_le_choc_des_colosses", "impact"],
    ["c18_bh_dragon_r", "c18_cg_s08_19_le_choc_des_colosses", "impact"],
    ["c18_bh_fin", "c18_cg_s08_25_la_porte_happe_bhaal", "recul"],
  ];
  const SECTIONS = [['s06_', 'Le dernier adieu à Draven'], ['amanea_', 'Tia, Iriana et le deuil d’Amanea'], ['s07_', 'Iriana face à Alamma'], ['s08_', 'Remerii et Hylee face à Bhaal']];
  for (const [key, path, name, body] of SHOTS) {
    A[key] = path;
    CODEX_IMAGES[key] = { title: 'Chapitre XVIII · ' + name, body, src: path };
    CODEX_IMAGE_ORDER.push(key);
    window.SylviniaStoryCamera?.illustrate(key);
  }
  for (const [sid, key, camera] of DUEL_SHOTS) if (S[sid]) Object.assign(S[sid], { bg: key, hideChars: true, camera });
  CODEX_IMAGE_GROUPS.push({
    id: 'chapter18',
    title: chapter,
    sections: SECTIONS.map(([p, t]) => ({ title: t, keys: SHOTS.filter(([k]) => k.startsWith('c18_cg_' + p)).map(([k]) => k) })),
  });

  const ENTER_FLAGS = {
    c18_s06_fin: { c18PlayedDraven: true, s06DravenComplete: true },
    c18_s07_fin: { c18PlayedIriana: true, s07IrianaComplete: true },
    c18_fin: { c18PlayedRemerii: true, s08BlizzardComplete: true, chapter18Complete: true },
  };
  const REPLAY_RESTORE = ['c18_s06_fin', 'c18_s07_fin', 'c18_fin'];
  const refreshCarrefour = () => { S.c18_carrefour.choices = carrefourChoices(); };

  // Relecture depuis le menu des chapitres : les choix rejoués ne remplacent pas ceux de la vraie partie.
  const restoreReplay = (extra) => {
    const snap = flags().finaleReplay; if (!snap) return;
    state.flags = { ...snap.flags, ...extra, finaleReplay: snap };
  };

  const previousGo = go;
  go = window.go = function (next) {
    const args = Array.from(arguments);
    if (next === '__finale_replay_end') {
      const snap = flags().finaleReplay;
      if (snap) {
        const keep = { c18PlayedDraven: flags().c18PlayedDraven, c18PlayedIriana: flags().c18PlayedIriana, c18PlayedRemerii: flags().c18PlayedRemerii };
        state.flags = { ...snap.flags, ...Object.fromEntries(Object.entries(keep).filter(([, v]) => v)) };
        delete state.flags.finaleReplay;
        state.scene = snap.scene || 'c19_fin';
        state.history = [];
      }
      save();
      setScreen('title');
      return;
    }
    if (next === 'c18_carrefour') refreshCarrefour();
    if (ENTER_FLAGS[next]) {
      if (flags().finaleReplay && REPLAY_RESTORE.includes(next)) restoreReplay(ENTER_FLAGS[next]);
      else state.flags = { ...state.flags, ...ENTER_FLAGS[next] };
    }
    if (next === 'c19_trone' && flags().finaleReplay) {
      const f = flags(); const snap = f.finaleReplay;
      const keep = Object.fromEntries(['c18PlayedDraven', 'c18PlayedIriana', 'c18PlayedRemerii'].filter((k) => f[k]).map((k) => [k, true]));
      state.flags = { ...snap.flags, ...keep };
    }
    return previousGo.apply(this, args);
  };
  const previousRender = render;
  render = window.render = function () {
    if (state?.scene === 'c18_carrefour') refreshCarrefour();
    return previousRender.apply(this, arguments);
  };

  const available = (s) => Boolean(s && (
    s.devMode || String(s.scene).startsWith('c18_') || s.flags?.chapter17Complete
  ));

  CHAPTER_SELECT_DATA.push({
    key: 'ch18',
    label: 'Chapitre XVIII',
    title,
    subtitle: 'Bhaal',
    image: A[BG_GIVRE],
    tags: ['Draven', 'Iriana', 'Blizzard'],
    body: 'Le portail s’ouvre. Draven tient une crevasse, Iriana affronte son père, et Remerii se dresse seule devant Bhaal.',
    action: 'Ouvrir le Chapitre XVIII',
  });

  const previousUnlock = chapterSelectUnlocked;
  chapterSelectUnlocked = window.chapterSelectUnlocked = (key) =>
    key === 'ch18' ? available(readMainSave()) || available(state) : previousUnlock(key);

  const previousLaunch = launchChapterSelect;
  launchChapterSelect = window.launchChapterSelect = function (key) {
    if (key !== 'ch18') return previousLaunch.apply(this, arguments);
    const saved = readMainSave();
    if (!available(saved || state)) return;
    if (saved) load();
    const inProgress = String(state.scene).startsWith('c18_') && !['c18_fin', 'c18_carrefour', 'c18_carrefour_intro'].includes(state.scene);
    if (inProgress && !(flags().chapter18Complete && !flags().finaleReplay)) {
      setScreen('game');
      return render();
    }
    state.history = [];
    if (flags().chapter18Complete) {
      // Relecture : on revient au carrefour, déblocages conservés, la vraie progression est mise de côté.
      const snapFlags = { ...state.flags }; delete snapFlags.finaleReplay;
      const prior = flags().finaleReplay;
      state.flags = { ...state.flags, finaleReplay: prior || { scene: state.scene, flags: snapFlags } };
      setScreen('game');
      return go('c18_carrefour', { skipHistory: true });
    }
    return go(start, { skipHistory: true });
  };

  const previousRenderChapters = renderChapterSelect;
  renderChapterSelect = window.renderChapterSelect = function () {
    const result = previousRenderChapters.apply(this, arguments);
    const hint = document.querySelector('[data-chapter-launch="ch18"]')?.closest('.chapterSelectCard')?.querySelector('.chapterLockHint');
    if (hint) hint.textContent = 'Termine le Chapitre XVII.';
    return result;
  };

  const previousLabel = getSceneChapterLabel;
  getSceneChapterLabel = window.getSceneChapterLabel = (id = state.scene) =>
    String(id).startsWith('c18_') ? chapter : previousLabel(id);
})();
