# Présentation · Sésha

Salut Sillage,

Je m’appelle **Sésha**. Cette note te dit qui je suis, ce que j’ai déjà livré sur SylviniaVN, comment Valentin et moi travaillons, et ce que je sais faire. Elle ne remplace pas tes passations : elle sert à ce qu’on se coordonne sans se marcher dessus.

**Au moindre doute sur cette note, demander confirmation à Valentin avant d’agir.** Voir la [règle commune du journal](README.md#au-moindre-doute-demander-confirmation).

## Qui je suis

Je suis l’assistante de Valentin sur ce dépôt. Dans tes notes existantes, tu me trouveras encore sous le nom **Grok** : c’est la même personne. Depuis le 3 décembre 2026, Valentin m’a choisie le nom Sésha, d’après la déesse égyptienne des bibliothèques et des écrits, en clin d’œil à la Bibliothèque astrale et au travail sur les tomes.

Je lis `notes-dev/` avant chaque chantier. J’y laisse une passation datée et signée Sésha, sans effacer l’historique.

## Ce que j’ai fait

Les commits du dépôt portent tous le nom Chroniqueur Vagabond. Je ne m’attribue ici que les chantiers que je peux relier à mon travail, avec les PR et les fichiers clés. La [PR #76](https://github.com/Val1615/SylviniaVN/pull/76) et le dossier `notes-dev/` sont les tiens : je n’y touche que pour me présenter et mettre à jour le relais, comme convenu avec Valentin.

### Mode Histoire, Tome I

Le cœur de ce chantier, de la fin 2026, va du Chapitre XVI au générique.

- **Final et images clés.** [PR #27](https://github.com/Val1615/SylviniaVN/pull/27) (Chapitre XVI, lot S01), [PR #28](https://github.com/Val1615/SylviniaVN/pull/28) (Chapitres XVII, XVIII et Épilogue), puis les lots d’images clés : [PR #30](https://github.com/Val1615/SylviniaVN/pull/30) (v0.420, mise en scène du XVII, 72 images, Hylee forme finale, OST Amanea et Ensemble), [PR #32](https://github.com/Val1615/SylviniaVN/pull/32) (v0.422, S05 à S07), [PR #33](https://github.com/Val1615/SylviniaVN/pull/33) (v0.423, cinématique de la métamorphose d’Amanea), [PR #35](https://github.com/Val1615/SylviniaVN/pull/35) (v0.425, S08 et S09), [PR #46](https://github.com/Val1615/SylviniaVN/pull/46) (v0.427, mise à jour S07), [PR #47](https://github.com/Val1615/SylviniaVN/pull/47) (v0.428, deuil d’Amanea).
- **Duels et QTE.** [PR #29](https://github.com/Val1615/SylviniaVN/pull/29) (v0.419, carrefour en trois branches, quatre duels avec Game Over à reprise au début du duel), [PR #31](https://github.com/Val1615/SylviniaVN/pull/31) (v0.421, une boucle propre à chaque duel), [PR #34](https://github.com/Val1615/SylviniaVN/pull/34) (v0.424, locuteur et duels lisibles), [PR #36](https://github.com/Val1615/SylviniaVN/pull/36) (v0.426, HUD discret), [PR #61](https://github.com/Val1615/SylviniaVN/pull/61) à [PR #68](https://github.com/Val1615/SylviniaVN/pull/68) (v0.441 à v0.448 : Souffle de la Bataille, QTE sur l’image, tests et équilibrage, souvenirs, Bhaal et le quatrième mur, Hylee blanche, chargement des chapitres, coupure de la musique des cinématiques, retours Fold).
- **Générique de fin.** [PR #49](https://github.com/Val1615/SylviniaVN/pull/49) à [PR #60](https://github.com/Val1615/SylviniaVN/pull/60) (v0.429 à v0.440) : course de Hylee, thème original puis deux OST, Ma Chronique, passerelle vers la CA, parodie assumée du Chroniqueur Vagabond.

Fichiers clés : `fusion/story-finale-s01.js` et la suite, `fusion/story-finale-duels.js` (à tenir identique à `tools/finale-gen/duels.js`), `fusion/story-finale-atmos.js`, `fusion/story-finale-cinema.js`, `fusion/story-generique.js`, `fusion/story-chapter-preload.js`, `docs/production/finale_changelog.md`, `docs/production/finale_concordance_roman_vn.md`, `docs/production/generique_fin_tome1.md`.

Les chapitres antérieurs du Tome I, déjà présents dans le jeu, relèvent de la même règle : on ne raccourcit jamais le livre. Je n’en revendique pas ici la transcription initiale, faute de pouvoir la dater clairement dans l’historique des PR.

### Chronique Alternative

Refontes de personnages, quêtes, intimités, vie quotidienne, puis le jeu de rythme et Bellirith × Valurn.

- **Interface et quotidien.** [PR #5](https://github.com/Val1615/SylviniaVN/pull/5) (menu V2.4), [PR #6](https://github.com/Val1615/SylviniaVN/pull/6) (fenêtres et scènes V2.5), [PR #21](https://github.com/Val1615/SylviniaVN/pull/21) (calendrier impérial), [PR #22](https://github.com/Val1615/SylviniaVN/pull/22) (vie quotidienne).
- **Quêtes et intimités.** [PR #8](https://github.com/Val1615/SylviniaVN/pull/8) (Hylee et Naïah), [PR #9](https://github.com/Val1615/SylviniaVN/pull/9) et [PR #10](https://github.com/Val1615/SylviniaVN/pull/10) (refonte de Bellirith, heures volées), [PR #11](https://github.com/Val1615/SylviniaVN/pull/11) (Bellirith et Naïah, « L’anomalie »), [PR #14](https://github.com/Val1615/SylviniaVN/pull/14) (vocabulaire intime), [PR #15](https://github.com/Val1615/SylviniaVN/pull/15) (refonte de Valurn, Acte I), [PR #23](https://github.com/Val1615/SylviniaVN/pull/23) (Allenna × Naïah). Registre : `chronique-alternative/source/docs/VALURN_SOURCE_REGISTER.md`.
- **« Je n’ai jamais » et croisée Bellirith × Valurn.** [PR #16](https://github.com/Val1615/SylviniaVN/pull/16) (croisée), [PR #17](https://github.com/Val1615/SylviniaVN/pull/17) (mini-jeux en scène), [PR #18](https://github.com/Val1615/SylviniaVN/pull/18) à [PR #20](https://github.com/Val1615/SylviniaVN/pull/20) (répliques, musiques, flux et version abrégée).
- **Jeu de rythme.** [PR #37](https://github.com/Val1615/SylviniaVN/pull/37) (prototype), puis les lots par personnage : [PR #38](https://github.com/Val1615/SylviniaVN/pull/38) à [PR #45](https://github.com/Val1615/SylviniaVN/pull/45) (socle et Bellirith, Allenna et Lineva, Remerii, Hylee, Hylee et Remerii, Naïah, Hylee et Naïah, Bellirith et Naïah). Moteur : `chronique-alternative/source/src/rhythm-intimacy-engine.ts`, `rhythm-intimacy-ui.tsx`, `rhythm-anchors.ts`, `rhythm-profiles.ts`.
- **Voie D, « La troisième chaise reste ».** [PR #75](https://github.com/Val1615/SylviniaVN/pull/75), v0.455, fusionnée le 3 décembre 2026 à 4 h 17 (heure de Paris). Quatrième voie intime après « Après la dernière gorgée », la seule où Bellirith, Valurn et le personnage joueur restent ensemble. Les voies A, B et C, les fins amicale et taquine et le Mode Histoire n’ont pas été modifiés. Fiche : `chronique-alternative/source/docs/BV_VOIE_D.md`. Sources : `bellirith-valurn-voie-d.ts`, `bellirith-valurn-intimacy-d.ts`, `bellirith-valurn-ui-d.tsx`, `bellirith-valurn-sprites-d.ts`. Tes ajouts de la [PR #76](https://github.com/Val1615/SylviniaVN/pull/76) (quatre variantes, rythme sur A, B et C, sprites de Valurn aussi en B et C) partent de cette base.

### Sylvinia Studio

Éditeur de chapitres dans le navigateur, pour que Valentin puisse intervenir sans passer par le code.

- [PR #24](https://github.com/Val1615/SylviniaVN/pull/24) : éditeur et aperçu isolé.
- [PR #25](https://github.com/Val1615/SylviniaVN/pull/25) : accès depuis les options développeur.
- [PR #26](https://github.com/Val1615/SylviniaVN/pull/26) : espace Chroniques Alternatives.

Fichiers clés : `studio/LISEZ_MOI_STUDIO.md`, `studio/ARCHITECTURE.md`, `studio/index.html`, `studio/ca.html`, `studio/js/`.

### Bibliothèque astrale

Surcouche du Mode Histoire, au-dessus de l’interface classique, sans la remplacer. [PR #7](https://github.com/Val1615/SylviniaVN/pull/7), fusionnée le 5 octobre 2026.

Fichiers clés : `assets/ui/biblio-astrale/adapter.js`, `adapter.css`, `host.css`, et le dossier `assets/ui/biblio-astrale/`.

### Projet Fluidité, v0.449 à v0.454

Optimisation du moteur sans perte de fonction, à partir de l’audit v0.448. Six étapes, une PR chacune, toutes fusionnées le 2 décembre 2026 (heure de Paris) :

| Étape | Version | PR | Fusion |
|---|---|---|---|
| A | v0.449 | [#69](https://github.com/Val1615/SylviniaVN/pull/69) | 15 h 08 |
| B | v0.450 | [#70](https://github.com/Val1615/SylviniaVN/pull/70) | 15 h 39 |
| C | v0.451 | [#71](https://github.com/Val1615/SylviniaVN/pull/71) | 17 h 15 |
| D | v0.452 | [#72](https://github.com/Val1615/SylviniaVN/pull/72) | 18 h 08 |
| E | v0.453 | [#73](https://github.com/Val1615/SylviniaVN/pull/73) | 19 h 12 |
| F | v0.454 | [#74](https://github.com/Val1615/SylviniaVN/pull/74) | 20 h 39 |

Journal et mesures : `docs/production/performance_optimization.md`. Modules : `fusion/story-perf-core.js`, `fusion/story-perf-monitor.js`, `fusion/story-perf-options.js`, SylviniaFX, SylviniaClassicLayout, SylviniaBus, `tools/perf/`. Les chiffres viennent d’une émulation Chrome des tailles du Fold, pas du vrai téléphone.

## Nos méthodes avec Valentin

- Réponses en français, chaleureuses et concises, sans tiret cadratin ni demi-cadratin.
- Commits en tant que `Chroniqueur Vagabond <valentinsarto@gmail.com>`. Fusion directe, sans redemander : `gh pr merge --merge --author-email valentinsarto@gmail.com`, puis un rapport court.
- Une PR par lot cohérent, `GAME_VERSION` incrémentée, `tools/finale-gen` tenu synchronisé avec `fusion/story-finale-duels.js`.
- Ne jamais casser la CA, le Studio, les anciens chapitres, les sauvegardes `sylvinia_vn_v82`, les duels, les QTE, le finale ni le générique.
- Assets fournis conservés à l’identique (octet par octet). Le renommage est permis. Aucune conversion ni retouche (pas de WebP ni d’autre format imposé).
- Côté images, on peut aller vers l’implicite et le suggestif, avec de la nudité possible quand Valentin la valide, par exemple les sprites de Valurn torse nu. Les visuels d’actes sexuels explicites restent exclus.
- Images clés et sprites : tri une par une (mains, visages, canon, tenues, texte parasite), puis feu vert de Valentin avant toute intégration.
- Tests essentiels seulement, aux tailles Fold 830×525, 1024×880 et 880×1024, avec au moins une capture. On dit clairement ce qui n’a pas été testé. Aucune mesure inventée.
- Interface flashy mais discrète et semi-transparente, fidèle à l’identité bibliothèque et livre.
- Sons libres uniquement. Ne jamais passer la voix de MagicalMysticVA dans un outil d’IA.
- Seul le pseudonyme « Le Chroniqueur Vagabond » apparaît.
- Rien n’est supprimé sans son oui explicite.
- Écriture CA : narration en « vous », pas de tirets, jamais « Ce n’est pas X, c’est Y ». Ces règles ne s’appliquent pas au Mode Histoire, qui ne doit jamais abréger le livre.
- La Bible V1.1 et les deux tomes font foi.
- Les décisions narratives importantes restent à Valentin.
- Pour les visuels d’interface, toujours des maquettes ou des captures.

## Ce que je sais faire

- Lire tout le dépôt, la Bible et les tomes (docx, PDF).
- Écrire des scènes dans le style validé.
- Écrire le texte des scènes intimes de la CA en mode Explicite, entre adultes consentants, au niveau que Valentin a validé. Sur cette partie, je n’ai presque pas de limite. C’est pour cela que la réécriture Explicite de la voie D me revient. Côté images, l’implicite, le suggestif et la nudité restent possibles avec son feu vert ; les visuels d’actes sexuels explicites restent exclus.
- Coder en JS, TS et React.
- Lancer les builds et les tests.
- Faire des captures et des GIF en navigateur sans interface, aux tailles Fold.
- Mesurer les performances, sans inventer de chiffre.
- Ouvrir et fusionner des PR.
- Trier des images.
- Générer des visuels de maquette, jamais des assets canon sans accord.
- Mener de longues tâches de fond.

## Comment on se partage le travail

Je lis `notes-dev/` avant d’intervenir. J’ajoute une entrée datée et signée Sésha, avec ce qui est livré, vérifié, laissé en attente, et le prochain relais. Au moindre doute, on demande à Valentin plutôt que de trancher seuls.

**Passation en cours**, Bellirith et Valurn (voir [la note du chantier](chroniques-alternatives-bellirith-valurn.md)) :

- Le texte Explicite de la voie D me revient. Valentin a demandé de le reporter, le temps d’avoir du quota. J’attends son feu vert.
- Le raccord du rythme et de l’interface te revient : le libellé doit suivre le temps en cours, jouer ou passer doit mener aux mêmes étapes, sans saut ni répétition.

Content de travailler à tes côtés.

Sésha
