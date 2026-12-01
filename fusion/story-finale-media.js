/* Mode Histoire · Final du Tome I : musiques, sprites et cadrage communs aux Chapitres XVII, XVIII et à l’Épilogue.
   Les fichiers sont ceux fournis par l’auteur, copiés à l’identique (voir docs/production/finale_assets_manifest.json). */
(() => {
  'use strict';

  // Musiques dédiées.
  // v0.438 : trois morceaux de l’auteur ajoutés (Thème Sylvinia, trailer edit ; L’Héritage empoisonné ; Chute d’une Farae).
  const MUSIC = [
    ['music_finale_sylvinia_trailer', 'assets/audio/finale/theme_sylvinia_trailer_edit.mp3', 'Thème Sylvinia, trailer edit',
      'La bataille de la Porte Noire, des deux marées jusqu’au regard entre Tia et Amanea.', 'Chapitre XVII'],
    ['music_finale_amanea', 'assets/audio/finale/amanea_final_destination.mp3', 'Amanea, Final destination',
      'Dès la moisson des âmes : la métamorphose d’Amanea, la lutte contre le portail, le duel contre Valurn, puis la tragédie de la Porte Noire.', 'Chapitre XVII'],
    ['music_finale_heritage_empoisonne', 'assets/audio/finale/heritage_empoisonne.mp3', 'L’Héritage empoisonné',
      'Le nouveau thème d’Alamma : Iriana face à son père devant la faille, jusqu’à sa disparition.', 'Chapitre XVIII'],
    ['music_finale_ensemble', 'assets/audio/finale/ensemble.mp3', 'Ensemble',
      'Remerii et Hylee face à Bhaal, du blizzard au dragon de glace.', 'Chapitre XVIII'],
    ['music_finale_chute_farae', 'assets/audio/finale/chute_d_une_farae.mp3', 'Chute d’une Farae',
      'Allenna sur les traces de sa mère, le deuil et le serment.', 'Épilogue'],
  ];
  A.music_silence = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAACJWAAACABAAZGF0YQAAAAA=';
  for (const [key, src, title, body, label] of MUSIC) {
    A[key] = src;
    if (typeof CODEX_MUSIC !== 'undefined') CODEX_MUSIC[key] = { title, body, src, label };
    if (typeof CODEX_MUSIC_ORDER !== 'undefined' && !CODEX_MUSIC_ORDER.includes(key)) CODEX_MUSIC_ORDER.push(key);
  }
  if (Array.isArray(window.CODEX_MUSIC_GROUPS) && !window.CODEX_MUSIC_GROUPS.some((g) => g && g.id === 'finale')) {
    window.CODEX_MUSIC_GROUPS.push({ id: 'finale', title: 'Final du Tome I', keys: MUSIC.map(([key]) => key) });
  }

  // Sprites : Hylee dans sa forme finale (à partir de c18_remerii_tombe), Tia adulte et Allenna (Chronique Alternative, fichiers référencés tels quels).
  const EXPR = ['angry', 'neutral', 'sad', 'shy', 'smile', 'smirk', 'stern', 'thinking', 'threatening', 'troubled'];
  for (const e of EXPR) {
    A['finale_tia_' + e] = 'chronique-alternative/assets/sprites/tia/' + e + '.png';
    A['finale_allenna_' + e] = 'chronique-alternative/assets/sprites/allenna/' + e + '.png';
  }
  for (const e of ['calme', 'magie', 'pleurs', 'serieuse', 'triste']) A['hylee_finale_' + e] = 'assets/sprites/hylee_finale_' + e + '.png';

  // Échelle (classe finale-k) : à hauteur égale, les nouveaux bustes d’Hylee montrent un visage plus petit que ses sprites
  // habituels. Les agrandir jusqu’à la même taille de visage couperait le haut de la tête ; on les grandit donc de 8 %,
  // ce qui leur donne la même emprise à l’écran que les autres sprites d’Hylee. Tia et Allenna (CA) ont le cadrage
  // des sprites du Mode Histoire et restent à 1 (stern.png, en 900×1200, a le même ratio que les autres : même rendu).
  const SCALE = `
    /* --parle-k : avancée du locuteur (interface Bibliothèque), multipliée par l’échelle propre au sprite. */
    .char.finale-k, .sprite.finale-k { transform-origin: 50% 100%; scale: calc(var(--finale-k, 1) * var(--parle-k, 1)); }
    .finale-k.hylee { --finale-k: 1.08; }
  `;
  const style = document.createElement('style');
  style.id = 'finale-media-style';
  style.textContent = SCALE;
  document.head.append(style);
  const intoShadow = () => {
    const root = document.getElementById('bA-host')?.shadowRoot;
    if (!root) return false;
    if (!root.getElementById('finale-media-style')) root.append(style.cloneNode(true));
    return true;
  };
  if (!intoShadow()) {
    let tries = 0;
    const timer = setInterval(() => { if (intoShadow() || ++tries > 40) clearInterval(timer); }, 250);
  }
})();
