# Journal · Final du Tome I

## v0.454 (branche `perf/fluidite-f`) · Projet Fluidité, étape F

Validation et stabilisation, sans nouvelle fonctionnalité. Détail, synthèse des critères et procédure Fold : `docs/production/performance_optimization.md`.

- Scènes de référence du §22 comparées à la v0.448 (3 tailles du Fold, émulation) : temps de script des scènes de jeu divisé par 4 à 16, aucune erreur.
- Session longue accélérée (15 cycles par version) : l'écran titre de la Bibliothèque retenait à chaque visite un écouteur clavier et l'ancien écran (18 écouteurs, 109 nœuds) ; corrigé, compteurs stables.
- Sauvegarde v0.448 rechargée en v0.454 : état identique (flags, statistiques, Codex, chronique du générique, mode DEV).
- Générique annoncé sur le bus interne (`cinematic:start` / `cinematic:end`), sans effet sur son déroulement.

## v0.453 (branche `perf/fluidite-e`) · Projet Fluidité, étape E

Consolidation et profils graphiques, mêmes règles, mêmes images, mêmes délais. Détail et mesures : `docs/production/performance_optimization.md`.

- Passe commune de mise en page de l'interface classique : les dix correctifs gardent leurs règles et leurs délais, mais les demandes en double sont regroupées et rien ne tourne sous la Bibliothèque (≈ 230 à 390 → 28 à 75 exécutions par changement de scène). Captures classiques identiques.
- Bus d'événements internes `SylviniaBus` (scène, interface, duel, QTE, réglages, cinématique), branché sur l'existant.
- Profils graphiques Automatique (par défaut), Cinématique, Équilibré, Performance : résolution des canvas, particules, effets décoratifs, téléchargements simultanés, cache décodé ; jamais les sprites, le récit, les combats, les QTE ni les images clés. Animations réduites et « Effets doux » restent prioritaires.
- Option « Performances » dans les Réglages de la Bibliothèque et dans les Options de l'écran titre classique.

## v0.452 (branche `perf/fluidite-d`) · Projet Fluidité, étape D

Optimisation de la surcouche Bibliothèque astrale, même architecture (moteur → interface classique → adaptateur → Bibliothèque), même apparence. Détail et mesures : `docs/production/performance_optimization.md`.

- Fin de la boucle qui relançait la synchronisation ≈ 33 fois par seconde sans changement : mutations classées par catégorie, observateur élargi aux jauges et aux textes réécrits sur place, contrôle léger par empreinte toutes les 400 ms (coût de la synchro 15 à 37 → moins de 1 ms par seconde).
- Globales du moteur lues par des lecteurs compilés une fois, plus d'`eval` à chaque lecture.
- Frappe de la Bibliothèque : seul le paragraphe en cours est modifié (mêmes vitesse, instantané, auto, choix, pagination, journal).
- Frappe de l'interface classique masquée sans réécriture ni défilement à chaque tick ; texte des combats plus relancé pendant la frappe du moteur.
- Bris de `c18_sceau_2` : ≈ 66 → 30 mises en page par seconde. Captures de la Bibliothèque identiques au pixel près ; bascule Classique / Bibliothèque vérifiée dans les deux sens.

## v0.451 (branche `perf/fluidite-c`) · Projet Fluidité, étape C

Effets, rendu et QTE, sans changement de règles, de durées ni d’images. Détail et mesures : `docs/production/performance_optimization.md`.

- SylviniaFX (`fusion/story-fx-engine.js`) : une seule boucle d’animation pour les effets, suspension en arrière-plan, budget de particules commun et niveaux de qualité (« haute » par défaut = quantités d’origine).
- Bhaal : neige du duel et blizzard narratif dans la même image (≈ 120 → 60 rappels d’animation par seconde).
- Particules réutilisées, couleurs en cache, halos posés seulement quand ils changent (≈ 1 300 à 2 770 → 60 par seconde) ; rendu identique à l’octet près.
- HUD des QTE construit une fois puis mis à jour sur place (20 → 0,8 `innerHTML` par seconde, mises en page ÷ 3 pendant le QTE de Valurn / Amanea) ; barre du réflexe en `transform`.
- Horloge des QTE monotone, appui jugé à son horodatage réel ; durées, fenêtres, pénalités et pauses inchangées.
- Bris du HUD de Bhaal : un écouteur délégué au lieu d’un par éclat, observateurs limités au duel, écritures seulement si elles changent ; image identique au pixel près.

## v0.450 (branche `perf/fluidite-b`) · Projet Fluidité, étape B

Mémoire et préchargement, sans changement de règles ni d’images. Détail et mesures : `docs/production/performance_optimization.md`.

- Préchargement par priorités : scène courante, scènes imminentes sur le chemin suivi, reste du chapitre, branches non prises ; aucun fichier en double.
- Concurrence adaptée : 3 à 4 fichiers à l’écran de chargement, 2 en lecture (1 seul pour les fichiers lointains), rien de non essentiel pendant les QTE, la cinématique, le générique et les transitions de combat.
- « Commencer tout de suite » baisse aussitôt la concurrence ; la scène courante (musique comprise) est prête ≈ 1,5 s plus tôt dans la mesure du Chapitre XVI.
- Progression régulée (8 rafraîchissements par seconde au lieu de ≈ 2 700 mutations) et honnête sur les échecs.
- Changement de chapitre propre : jetons de session, minuteurs annulés, fichiers partagés gardés, fichiers annulés retentés.
- Images décodées gardées dans un budget de 128 Mo (96 Mo sur appareil modeste) au lieu de 16 images quelle que soit leur taille.
- Les vidéos d’ambiance masquées (fond du menu, écran titre) ne tournent plus pendant la partie ; elles repartent quand elles réapparaissent.
- Fondus du générique sans minuteur orphelin. Aucune règle, durée de QTE, image ni sauvegarde modifiée.

## v0.449 (branche `perf/fluidite-a`) · Projet Fluidité, étape A

Instrumentation et corrections immédiates, sans changement visible pour le joueur. Détail, mesures et procédure de test sur le Fold : `docs/production/performance_optimization.md`.

- **Sylvinia Performance Monitor** (mode DEV) : pastille « ⏱ Perf », bouton dans les Outils DEV ou `?perf=1`. FPS, temps de frame (médiane, p95, p99), frames longues, coût des modules, canvas, particules, vidéos, téléchargements, images gardées décodées, mémoire, anomalies, interrupteurs d’effets, export JSON/texte.
- Noyau `SylviniaPerf` : préférences et `matchMedia` en cache, dimensions en cache (ResizeObserver regroupé, rotation et pliage), suspension des boucles en arrière-plan, garde de scène pour les tâches différées.
- Duels : plus aucune lecture de `localStorage`, `matchMedia` ou `clientWidth` à chaque image ; la neige ou les braises repartent après un passage en arrière-plan ; le tampon différé ne déborde plus sur la scène suivante.
- Ambiances du final : plus de `getBoundingClientRect`/`getClientRects`/`matchMedia` à chaque image ; un canvas recréé reprend la taille de l’écran.
- Aucune règle, durée de QTE, image ni sauvegarde modifiée.

## v0.448 (branche `feat/retours-v0448`)

Retours de Valentin sur la v0.447 (testée sur le Fold) : décor de Tia, Hylee aux cheveux blancs, générique, réflexes, titres, clignotements.

- Épilogue, partie Tia (`c19_trone_4`, `c19_pertes`, `_3`, `_5`, `_7`) : le décor était `iriana_throneroom` (la salle du trône d’Akuhn’Nabad). Il est remplacé par `c10g_palais_salle`, la grande salle impériale d’Al’Gratal (même décor que le palais du Chapitre X, codex : « La grande salle impériale d’Al’Gratal »). Carte du chapitre et fiche de l’Épilogue dans la Chronique alignées. Source : `tools/finale-gen/extra_c19.js` (`BG_TRONE`), `fusion/story-finale-s09.js` régénéré.
- Hylee aux cheveux blancs (`c18_remerii_tombe`) : cause trouvée. L’animation d’apparition (`svSwapIn`) remplaçait l’animation de base du sprite (`spriteIn`), puis la classe était retirée au bout de 1,1 s : `spriteIn` repartait de zéro, le sprite s’éteignait et réapparaissait (double apparition, effet « buggé »). La classe reste désormais en place (remplissage `both`, filtre final non figé), l’animation attend que l’image soit décodée, démarre légèrement après le halo et dure 1,5 s.
- Générique : il part maintenant à l’arrivée sur `c19_bilan`, juste après `c19_serment_6` (`fromBilan`, hooks `go`). La partie est sauvegardée sur `c19_fin` quand le voile couvre l’écran ; le drapeau `tome1CreditsShown` évite de le rejouer au « Retour au menu ». Une sauvegarde d’avant la v0.448 (sur `c19_bilan` ou `c19_fin`) lance le générique au passage suivant, comme avant.
- Générique : aucune illustration avant la partie III (Votre Chronique), hors bustes de la partie II, tant qu’une vidéo de fond est lue ou en cours de chargement (avant, les cartons de l’Acte I et le fond de repli 2,5 s apparaissaient si la vidéo tardait). Sans vidéo (mouvement réduit, appareil modeste, fichiers absents), les illustrations plein écran restent le fond.
- Générique : la musique du chapitre ne peut plus masquer l’OST. L’interface relance `#music` au moindre toucher quand il est en pause ; `play()` est neutralisé tant que la projection est ouverte (le retour du thème du menu à la fin passe par `restoringMenu`).
- Générique : fondus. Voile de lecture en fondu enchaîné (avant : changement de dégradé instantané à l’arrivée de la vidéo), brume des enchaînements plus lente, cartons de l’Acte I en 1,2 s / 1,1 s (avant 0,8 / 0,7). Le rythme du défilement se recale seul sur l’OST.
- Réflexes (QTE) : durées ramenées à 1,7 à 2,4 s (moitié des durées d’origine, bornées), délai de grâce 0,7 s → 0,45 s, fenêtre des réflexes d’attente 1,8 s au plus et attente d’armement ×0,8, barre de chrono plus épaisse avec temps plus gros et pulsation rouge sous 1 s, tic à chaque demi-seconde. Bouton de réflexe inchangé (≥ 96 px).
- Titre du duel du dragon : il s’ouvre au début du déchaînement (`c18_dragon`) et non plus à `c18_bh_dragon` (après cinq écrans de récit). Les bandeaux de titre attendent que `.jeu` soit stable (120 ms) : lancés trop tôt, ils partaient dans l’ancien `.jeu` reconstruit par l’interface et se perdaient. Si l’interface reconstruit `.jeu` pendant que le bandeau est affiché, il est reposé sur la nouvelle couche pour le temps restant (`liveBurst`).
- Titres en bulle flottante supprimés (« Une faille dans l’espace », « Al’Gratal », « Elle se voit », « Une autre Hylee », « Pendant ce temps… », « Retour au combat », « Souvenir », « Souvenir · La Source », « Retour au présent ») : les effets de transition restent, sans texte.
- Clignotements : (1) le HUD des réflexes était réécrit en entier toutes les 80 ms, ce qui relançait ses animations ; seul le chrono est maintenant mis à jour sur place (`writeHud` côté duels, `majHud` dans l’adaptateur) ; (2) les attributs de l’hôte d’effets étaient réécrits à chaque image (60 fois par seconde) et le nettoyage des hôtes rejoué : on n’écrit que ce qui change ; (3) le sprite qui s’éteignait puis réapparaissait (voir Hylee).
- Tests : walks S04, S06, S07, S08, S06→S08, S07→S08, S08 seul, Épilogue ; QTE attente/échec/pause ; sauvegarde et reprise ; anciennes sauvegardes ; tailles Fold 830×525, 1024×880 et 880×1024 ; générique depuis `c19_bilan`, repli `c19_fin`, mouvement réduit.

## v0.447 (branche `feat/cine-mute-musique-v0447`)

Musique coupée pendant les cinématiques sonores, destruction de l’interface déplacée à c18_sceau_2 et corrigée.

- Quand une vidéo avec du son démarre (métamorphose d’Amanea), la musique de fond baisse en fondu (~0,4 s) puis se met en pause. Elle reprend au même point à la fin, si on la passe, ou si la vidéo échoue. Les vidéos muettes (bannières, titre, générique, intro, CA) ne coupent rien.
- La destruction de l’interface par Bhaal a lieu à `c18_sceau_2`, plus à `c18_gardien`. L’original est masqué au moment où les fragments apparaissent, ils tombent vraiment puis sont retirés du DOM (animation en `transform`, coordonnées locales, overflow le temps de la chute).

## v0.446 (branche `feat/chargement-tous-v0446`)

Écran de chargement étendu à tous les chapitres du Mode Histoire, chargement intégral par défaut, libération mesurée de la mémoire.

- `fusion/story-chapter-preload.js` remplace `story-finale-preload.js` : à l’entrée de chaque chapitre (nouvelle partie, passage de chapitre, reprise de sauvegarde), le jeu charge le chapitre en entier (fonds, sprites, CG, musiques) avec une vraie progression (fichiers, Mo, %). L’écran n’apparaît que si le chargement dépasse 0,3 s.
- Bouton « Commencer tout de suite » (remplace « Passer ») : la lecture démarre, le reste du chapitre continue en arrière-plan, avec la mention que de petits temps de chargement sont possibles. Échap fait de même.
- Délai par fichier (15 s sans octet reçu, 90 s au maximum) : un fichier lent ne bloque jamais le chapitre.
- Connexion mobile ou économie de données : rien n’est imposé, un bandeau propose « Charger le chapitre (≈ N Mo) » ou « Non merci ».
- Au changement de chapitre, les ressources du chapitre précédent qui servent aussi au nouveau sont conservées (ni libérées ni rechargées, comptées comme déjà prêtes) ; seule la différence est libérée (images décodées en mémoire, requêtes inutiles annulées).
- Mesure sur 8 chapitres enchaînés : tas JS, nœuds DOM, écouteurs et fps stables (voir rapport de PR).

## v0.445 (branche `feat/chargement-bhaal-v0445`)

Transition de Hylee corrigée, destruction visible de l’interface par Bhaal, écran de chargement du final.

- Hylee : la transition (fondu lumineux, halo, carton « Une autre Hylee ») ne concerne plus que son dernier sprite, aux cheveux blancs (`hylee_finale_*`), à sa première apparition (`c18_remerii_tombe`). Si un sprite de Hylee était affiché plus tôt dans le combat, il s’efface en fantôme vers le nouveau. La jeune Hylee des souvenirs (`hylee_soft`) et le retour au présent n’animent plus rien. Les souvenirs gardent leurs images clés et leurs sprites actuels, rien n’est ajouté.
- Bhaal : à son arrivée (`c18_gardien`), l’interface reste visible 0,7 s puis éclate : fissures lumineuses, secousse, flash, son d’éclats synthétisé, puis les fragments (clones découpés en polygones) tombent en tournant. À la fin du duel, après une défaite et au retour, les éclats reviennent et l’interface se reconstitue. Intensité « doux » : moitié moins d’éclats ; « réduit » : simple fondu et flash doux. Animations en `translate` / `rotate` / `opacity`, sans reflow.
- Écran de chargement (`fusion/story-finale-preload.js`) à l’entrée des Chapitres XVII, XVIII et de l’Épilogue, y compris à la reprise d’une sauvegarde : il apparaît seulement si le chargement dure (au-delà de 0,3 s), préfigure le livre qui s’ouvre, affiche une progression, charge et décode les fonds, sprites et la première musique des 8 premières scènes, avec un plafond de 10 s et 12 s par fichier. Bouton « Passer » et Échap. Le reste du chapitre est ensuite récupéré en arrière-plan à basse priorité (arrêté sur économie de données, réseau mobile ou lent). L’audio n’est pas touché. Désactivation : `?nopreload=1`.

## v0.444 (branche `feat/souvenirs-bhaal-v0444`)

Entrée et sortie des souvenirs, tenues de Hylee, et duel de Bhaal en brisage du quatrième mur.

- Cause des oublis des v0.441 et v0.442 : les calques d’ambiance et les effets de Bhaal étaient montés sur `#stage`, qui reste caché ; l’interface visible vit dans le shadow DOM de la Bibliothèque astrale. Calques, styles et effets sont maintenant montés dans ce shadow DOM (et sur `#stage` seulement pendant un QTE).
- Souvenirs : iris sombre et anneau de lumière à l’entrée, flash et carton « Souvenir » / « Souvenir · La Source » ; à la sortie, iris chaud, anneau doré et carton « Retour au présent ». Expression corrigée : les scènes `c18_souvenirs` et `c18_souvenirs_fin` (au présent) ne sont plus traitées comme des souvenirs.
- Hylee : fondu lumineux avec halo et sprite fantôme lors du changement de tenue. Sprites existants uniquement : `hylee_soft` (jeune Hylee, souvenir de la Source) ↔ `hylee2_determined`, et `hylee_finale_*` à la chute de Remerii. Le souvenir de Tia et Amanea n’a pas de sprite de Hylee : images clés seules.
- Bhaal (S08) : pendant le duel, interface en haut à droite et nom du lieu masqués (un coin en haut à droite les révèle 3,4 s au toucher ou au survol ; Échap ouvre toujours le menu), tremblement continu du HUD, boîtes de combat et plaque de nom décalées. À chaque coup de Bhaal (QTE et attaques au tour) : zoom soudain de l’image clé, secousse brutale de toute l’interface, flash rouge, son d’impact. Le sceau de QTE ne bouge jamais.
- Niveaux : « intense » complet, « doux » atténué (amplitudes réduites), « réduit » (`prefers-reduced-motion` ou réglage de l’interface) sans zoom ni secousse, seulement un flash doux. Tout est restauré après le duel, une défaite et « Réessayer ».
- Animations en `translate` / `rotate` / `scale` / `opacity` uniquement (pas de reflow), compatibles avec les mouvements de caméra existants.

## v0.443 (branche `feat/tests-duels-v0443`)

Passe de tests des routes finales, correction des anomalies reproductibles, et équilibrage des duels S04–S08.

- QTE inatteignable au renversement d’Iriana : les choix calculés (getter) réécrasaient l’injection. L’injection recoud maintenant les getters et les `next` dynamiques (y compris les Game Over de `withNext`).
- Double QTE sur le même flux d’Iriana retiré : une scène qui a déjà un QTE chronométré n’en reçoit plus un second.
- Les drapeaux de QTE sont remis à zéro avec le reste du duel au « Réessayer ».
- Densité : S06 passe à 6 QTE (posture dans la grotte, tenir avant la voûte) ; S07 à 7 (se relever après le fragment, plus le renversement enfin joignable) ; S08 à 10 (coup avant la fin du tour, conduit, charge du dragon, onde sur le portail). Aucun texte hors canon.
- « Ménager Remerii, tenir la ligne » n’est plus une défaite automatique après un bon parcours. Fenêtre « laisse-la venir » élargie à 3 s, sceau centré et plus grand sur le Fold (830×525).


## v0.442 (branche `feat/debug-qte-v0442`)

Correctif du Souffle de la Bataille : QTE en boutons sur l’image clé, souvenir visible dans la Bibliothèque, optimisation, coupures musicales brèves.

- QTE : les nouveaux (et existants) QTE de S04, S06, S07 et S08 ne sont plus des choix de dialogue. Un sceau à appuyer est incrusté sur l’image clé, sur le modèle du souvenir Tia contre Amanea (couche `QteLayer`, passage `ba-passe`). « Laisse-la venir à toi » : consigne visible, bouton inactif pendant l’attente, puis « Maintenant. Appuie sur le sceau ». Un appui trop tôt affiche « Pas encore » sans quitter la scène ; un oubli de fenêtre mène au brûlis déjà écrit, puis au retry. Clavier (Espace / Entrée) accepté.
- Souvenirs Tia/Amanea et Source : l’ambiance (désaturation 22 %, vignette, bords adoucis, grain statique) est montée sur `.jeu` de la Bibliothèque astrale, plus seulement sur le `#stage` masqué. Effet retiré à `c18_souvenirs_fin`.
- Performance : particules capées (36 max), DPR ≤ 1,5, pas de filter ni backdrop-filter animé en plein écran, grain statique, rAF arrêté hors écran et hors ambiance, canvas redimensionné seulement au changement de taille. Nettoyage en sortie.
- Musique : plus de long silence en S05 ni après le saut d’Iriana. Coupure brève (2,8 s) à `c17_trois` puis complainte instrumentale ; coupure brève à `c18_avant_le_saut` puis thème d’horreur jusqu’au saut.
- Bhaal : phases rééquilibrées (familiarité, intrusion dès l’après-première manche, domination, Arcane, dragon). Une réplique déjà écrite peut s’afficher sur l’illustration en phase III. Interface d’Arcane un peu plus reconstruite (glyphes de bord). Une intrusion signale « Il frappe avant la fin du tour » une seule fois.

## v0.441 (branche `feat/souffle-bataille`)

Le Souffle de la Bataille : portail éteint, plages musicales revues, sessions de duel continues, identité des transitions, et exception Bhaal.

- Portail : asset `bg_porte_noire_fermee.png` (1672×941, byte-identique). Clé `finale_bg_porte_noire_fermee`. Toutes les scènes avant l’ouverture réelle utilisent le fond éteint (chapitre XVII, deuil d’Iriana, carton de branche, préambule de S08). Bascule exacte à `c18_ouverture_faille`, qui commence au paragraphe « Le portail s’ouvre. », avec éclair rouge, onde et grondement. L’état du portail en S07 suit la chronologie d’Iriana, pas l’ordre de visite des branches.
- Musique : le thème Sylvinia s’atténue pendant les adieux Hylee/Remerii (même clé, pas de relance). Amanea, Final destination reste sur la moisson et la métamorphose, respire pendant les échanges stratégiques, reprend à la lutte puis au duel S04, et sort après la défaite de Valurn. S05 (supplique et Naïah) reste en silence, sans piste de substitution non validée. L’Héritage empoisonné sort à la chute d’Alamma ; le saut n’en hérite plus. Storm, Bond, Ensemble, Nuit étoilée et Chute d’une Farae conservent leurs déclenchements validés. Horde de Draven : Storm conservé (aucune OST de combat existante n’a été substituée).
- Duels : session persistante (entrée/sortie explicites). Les passages de récit internes gardent le HUD et les FX, sans « Duel en suspens ». Les vraies parenthèses (pacte de Valurn, souvenir de la Source, mots à Lineva) gèlent le chrono et retirent le HUD, sans détruire la session. QTE d’exécution ajoutés après les manches existantes, plus quelques fenêtres autour du texte déjà présent. Un QTE raté coûte une ressource ; les Game Over restent aux seuils critiques. « Laisse-la venir à toi » devient un QTE d’attente (clic trop tôt ou trop tard : brûlis déjà écrit).
- Bhaal : phases de familiarité, d’intrusion (fissure jusqu’aux jauges), de domination (commande voilée, jauge moins lisible), d’Arcane reconstruit et de dragon. Pas de sprite inventé. Pause, réglages et sortie restent disponibles.
- Transitions : moteur `fusion/story-finale-atmos.js` (souvenirs Tia/Amanea, Source, ouverture du portail, pacte, Naïah, faille de Medig, blizzard, champ de bataille, surcharge d’Arcane). Hylee : préparation pendant la canalisation, bascule unique des sprites à `c18_remerii_tombe`, prise de conscience à `c18_reflet` sans seconde métamorphose.
- Voix : « Ça, tu ne l’avais pas vu venir, père. » est dite par Valurn (texte original). Les scènes du pacte ne montrent plus le sprite d’Iriana.
- Studio Histoire : champs `ftrans` et `fatmos` éditables. CA et générique inchangés.
- Bulle : « v0.441 · Le Souffle de la Bataille ».

## v0.440 (branche `feat/generique-v0440`)

Correction de l’auteur sur la v0.439 : la séquence « Sans oublier / Le Chroniqueur Vagabond / le mec qui rajoute son nom partout. » appartient à la fin de la première partie (cartons), juste avant « Un jeu, comme toujours, du Chroniqueur Vagabond », et non avant « Fin du Tome I ».

- Nouveau carton `D.cartons.sans` (centré, 3,4 s) entre le dernier carton à adverbe et le carton final ; bloc `nom-partout` retiré de l’acte V. Adverbes, deux OST et rythme inchangés (le défilement se recale seul sur la musique).
- Adverbes (retour de l’auteur) : plus de répétition ni de « encore » dès le premier carton. Les quatre premiers cartons n’en ont aucun ; ils commencent au 5e carton sur 8, tous différents, en gradation : encore, toujours, une nouvelle fois, décidément. Carton final : « Un jeu, bien sûr, du Chroniqueur Vagabond » (plus de doublon avec « toujours »).
- Bulle de mise à jour : « v0.440 · Générique : le clin d’œil du nom déplacé avant « Un jeu du… » ».

## v0.439 (branche `feat/generique-v0439`)

Deux OST au générique et clins d’œil de parodie (consigne de l’auteur). Aucune scène, aucun choix, flag, duel, QTE, sauvegarde `sylvinia_vn_v82`, Studio ni CA touché.

- Musique : `assets/audio/generique_tome1_suite.mp3` (seconde OST de l’auteur, byte-identique, renommée seulement ; clé `music_generique_2`). Le générique enchaîne l’OST 1 (219,84 s) puis l’OST 2 (238,39 s), sans boucle : jonction de 1,2 s, 4,8 s avant la fin de la première (decrescendo naturel puis entrée en fondu de la seconde). Le générique s’arrête avec la seconde piste ; fondu de sortie et retour du thème du menu inchangés.
- Durée : le défilement s’ajuste (`D.pace`, ralentissement seulement, plancher 0,55) pour que le dernier carton tombe avec la fin de l’OST 2. Pas de vide ajouté.
- « Votre chronique » étoffée à partir de la partie : bloc « Le chemin parcouru » (chapitres traversés, choix pris, souvenirs gardés, entrées au Codex) et bloc « Votre manière d’avancer » (trois caractéristiques dominantes avec une phrase chacune, trait dominant). Données figées dans la capture (`cap.bilan`), repli sur la sauvegarde ; un bloc sans donnée n’est pas affiché.
- Parodie : chaque carton de l’acte I qui cite Le Chroniqueur Vagabond reçoit un adverbe (encore, toujours, une nouvelle fois, à nouveau, une fois de plus, toujours, encore, décidément ; jamais deux fois le même d’affilée), le dernier carton devient « Un jeu, comme toujours, du Chroniqueur Vagabond », et juste avant la fin : « Sans oublier / Le Chroniqueur Vagabond / le mec qui rajoute son nom partout. » Pseudonyme uniquement.
- Conservés : un seul bake, DPR ≤ 1,5, aucune transition dans une même boucle vidéo.
- Bulle de mise à jour : « v0.439 · Générique : deux OST, chronique étoffée, clins d’œil ».

## v0.438 (branche `feat/refonte-musicale-final`)

Refonte musicale du final du Tome I (consigne de l’auteur) et nouvelles images du souvenir de la Source. Texte, choix, flags, duels, QTE, cinématiques, sauvegardes `sylvinia_vn_v82` et générique inchangés. Chapitre XVI, anciens chapitres, CA et Studio non touchés.

- Chapitre XVII. Prélude `c17_rassemblement` → `c17_feu_5` (choix de regard compris) : `music_c10_horreur` seul (arbitrage proposé, à valider). Bataille `c17_assaut` → `c17_regard_tia_3` (adieux compris) : « Thème Sylvinia, trailer edit » (`music_finale_sylvinia_trailer`, nouveau). `music_finale_amanea` dès `c17_moisson`, maintenu jusqu’à `c17_lutte_4`, puis en continuité pendant le duel S04 jusqu’à `c17_fin` (constante `M_DUEL_S04`, aucune relance à `c17_revelation`). Game Over : `music_c10_amanea` inchangé.
- Chapitre XVIII, S06. Storm de `c18_dp_intro` à `c18_effondrement_4`, Lineva comprise ; Bond de `c18_remerii_draven` à `c18_dp_adieu`, et sur `c18_s06_fin` (raccord proposé : paramètre `music` de `branchEnd`, Tension par défaut pour les autres usages).
- S07. Complainte instrumentale de `c18_ip_intro` à `c18_etreinte_2` (plus de version chantée, plus de `music_iriana`). « L’Héritage empoisonné » (`music_finale_heritage_empoisonne`, nouveau) de `c18_ip_portail` à `c18_saut_2` et sur `c18_s07_fin` (raccord proposé), sauf l’interlude du pacte (`c18_pacte_valurn` → `_6`, `music_c8_valurn_pacte`).
- S08. Ensemble toujours à `c18_bhaal`, Nuit étoilée de `c18_source` à `c18_nebuleuse_3`, reprise d’Ensemble à `c18_choix_arcane` (inchangés). Storm de `c18_remerii_tombe` jusqu’au carton `c18_fin`, sans relance à Al’Gratal (`music_algratal` reste en place ailleurs).
- Épilogue. « Chute d’une Farae » (`music_finale_chute_farae`, nouveau) de `c19_allenna` à `c19_serment_6`. Reste de l’épilogue et générique inchangés.
- Souvenir de la Source : `s08_11`, `s08_12`, `s08_13` remplacées par les PNG de l’auteur (1672×941, byte-identiques, renommées seulement). Clés graphiques, Codex et galerie conservés ; chemins passés de `.webp` à `.png` (`shots.py`, scripts générés, manifeste).
- Codex musical : trois entrées ajoutées au groupe « Final du Tome I », descriptif d’Amanea, Final destination mis à jour.
- Game Over S06 à S08 : toujours sur la complainte instrumentale, en attente d’arbitrage de l’auteur.
- Sources génératrices (`beats.py`, `extra_c17.js`, `extra_c18.js`, `extra_c19.js`, `shots.py`) synchronisées ; `gen.py` reproduit à l’identique les scripts déployés.
- Bulle de mise à jour : « v0.438 · Refonte musicale du final et souvenir de la Source ».

## v0.437 (branche `feat/generique-v0437`)

Retour de l’auteur sur la v0.436 (Fold, Chrome Android) : « ça rame et saccadé ».

- Cause : le fondu cuit de la v0.436 était encodé en PNG (`toBlob`) à la taille affichée × DPR 2 (canvas de 1106×1654). Pire, `syncBg()` tourne à chaque frame et `showBg` relançait un nouveau bake tant que le précédent n’était pas fini : un encodage PNG de plus à chaque frame, soit 41 à 53 long tasks par scénario et 23 à 25 i/s à CPU x4 (4,1 s de `toBlob` sur 9,7 s de profil). Le canvas de particules était aussi à DPR 2.
- Correctif : un seul bake par image (une image en préparation n’est plus relancée) ; plus de PNG, le canvas est affiché tel quel ; taille = taille affichée × min(DPR, 1,5), plafonnée à 1400 px ; plus de filtre de contexte ; canvas libéré quand le calque est fondu ; cache de 3 images décodées au plus ; recuisson seulement si la taille change vraiment. Calques promus réduits au strict nécessaire (plus de `translateZ`, `will-change` ni `contain` sur les couches fixes) ; particules à DPR 1,25 au plus.
- Mesure (CPU x4, 1024×880, DPR 2,625, 14 à 20 s par scénario) : v0.436, 23 à 25 i/s, 41 à 53 long tasks par scénario. v0.437, 52 à 58 i/s, 0 à 2 long tasks, tenue à 59 i/s (la v0.435 était à 45 à 47 i/s sur les souvenirs). Mémoire JS stable (11 Mo). Détail : `perf-resume.md`.
- Stabilité conservée (écart de luminance image par image, zone opaque) : souvenir 0,002 (0,738 en v0.435), buste 0,061 (0,055 en v0.436).
- Fichiers d’images inchangés. Scénario, routes, choix, combats, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.437 · Générique : incrustations stables et fluides ».

## v0.436 (branche `feat/generique-v0436`)

Retours de l’auteur sur la v0.435 : les bustes et les souvenirs clignotaient encore un peu (le texte, lui, était stable).

- Cause : le masque CSS (`mask-image`) et les filtres (`drop-shadow`, `brightness`, `saturate`) étaient recalculés en permanence au-dessus de la vidéo, surtout sur Chrome Android. Sur les souvenirs, la dérive de caméra (`gqDrift`) animait aussi le calque masqué, ce qui produisait un scintillement mesurable (écart de luminance plus élevé, et des sauts en fin d’animation).
- Correctif : le fondu (bas pour les bustes, elliptique pour les souvenirs) est cuit une fois dans un calque pré-rendu (canvas, à l’exécution, fichiers inchangés). L’image affichée n’a plus ni masque CSS ni filtre, ni animation pendant le maintien. Elle est décodée avant d’apparaître. Le calque est isolé sur le GPU.
- Mesure (screencast, 1024×880, 16 à 22 s, y compris une reprise de boucle). Buste, zone du visage : déjà stable avant (écart moyen 0,062) et après (0,055). Souvenir, centre opaque : avant, écart moyen 0,738, étendue 2,27, quelques sauts (masque CSS, opacité 0,97 laissant passer un peu de vidéo, dérive de caméra). Après le calque pré-rendu, à opacité 1 et sans dérive : écart 0, étendue 0, aucun saut, alors que la vidéo à côté continue de bouger. Les fichiers sources des images restent byte-identiques.
- Scénario, routes, choix, combats, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.436 · Générique : incrustations stables, sans clignotement ».

## v0.435 (branche `feat/generique-v0435`)

Retours de l’auteur sur la v0.434.

- Boucles V01 à V05 : reprise native, sans fondu. Un fondu court n’a lieu qu’entre deux vidéos différentes (et vers V06). Les fondus de reprise cassaient la foulée et, toutes les 15 s environ, forçaient une recomposition de tout l’écran isolé, ce qui faisait clignoter le texte et les images incrustées. Le calque texte/interface est désormais composé à part, indépendant des événements vidéo. Instrumentation sur 60 s (boucle V02, 4 reprises) : 0 mutation DOM et 0 relance d’animation sur le texte et les incrustations ; seules les reprises natives de la vidéo ont été observées.
- Sprites de « Avec la participation de… » : bustes plus grands, à droite, avec le même fondu bas que dans le VN (`#000 78%` vers transparent). Recadrage CSS uniquement.
- Souvenirs : environ 53 % de la largeur à droite en paysage, environ 48 % de la hauteur en haut en portrait. Centre plus opaque (0,97), bords toujours fondus, sans cadre. Le texte est tenu sur le côté opposé (gauche en paysage, dessous en portrait).
- Boutons d’accélération et de passage inchangés.
- Scénario, routes, choix, combats, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.435 · Générique : boucles nettes, souvenirs et bustes plus présents ».

## v0.434 (branche `feat/generique-illus-fondu`)

Retour de l’auteur sur les illustrations v0.433, trop franches, « posées » sur la course.

- Juste milieu : souvenirs à environ 38 % de la largeur en paysage, bandeau haut en portrait, un peu plus discrets que le grand panneau de la v0.433, nettement plus présents que la vignette de la v0.432.
- Contours très fondus (masque elliptique progressif jusqu’à la transparence, aucun bord net), légère transparence, pour que l’image émerge de la course comme un souvenir.
- Visages et action restent lisibles ; Hylee n’est pas masquée. Boutons d’accélération et de passage inchangés.
- Scénario, routes, choix, combats, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.434 · Générique : souvenirs fondus dans la course ».

## v0.433 (branche `feat/generique-musique`)

Thème original de l’auteur pour le générique de fin du Tome I, à la place de la musique du menu.

- Piste byte-identique : `assets/audio/generique_tome1.mp3` (3 min 39,8 s), clé `music_generique`, configurable dans `fusion/story-generique-credits.js`.
- Démarre avec le titre frontal (préchargée pendant le prélude), accompagne tout le générique, muette si la musique est désactivée.
- Illustrations latérales nettement plus présentes (environ la moitié de la largeur en paysage, bandeau haut en portrait, bords estompés). Les petites vignettes dans le texte sont masquées tant que la course de Hylee est visible, pour laisser les souvenirs émerger autour d’elle.
- Clignotement corrigé : raccord en fondu entre deux boucles d’une même vidéo (plus de flash à chaque reprise), hystérésis d’orientation sur écran presque carré, et plus de recréation inutile des poussières au moindre redimensionnement.

- Boucle en fondu enchaîné discret (4 s, en évitant la queue silencieuse de la piste) : pas de coupure sèche ni de silence.
- Fin de V06 : fondu de sortie du thème du générique. Passerelle : retour propre au thème du menu, sans double lecture.
- Scénario, routes, choix, combats, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.433 · Générique : le thème de la course de Hylee ».

## v0.432 (branche `feat/generique-course-hylee`)

Consigne de l’auteur « Évolution du générique de fin du Tome I » (détails : `generique_course_hylee.md`).

- Composition en trois couches : course de Hylee en vidéo plein écran permanente, illustrations par-dessus (latérales, bords estompés), texte et interface au premier plan.
- Six vidéos de l’auteur intégrées à l’identique (sha256 vérifié) dans `assets/video/generique/` : V01 forêts humaines, V02 forêts sylviniennes, V03 Mir’Aldas, V04 Forêt Interdite, V05 champ de bataille, V06 dernier sourire. Muettes dans le lecteur.
- Acte I « À l’origine des Chroniques » : huit cartons individuels, alternés gauche/droite, puis « Un jeu du Chroniqueur Vagabond ». Pseudonyme seul.
- Acte II « Avec la participation de… » : douze faux crédits avec portraits authentiques du jeu, puis « Et bien évidemment… Vous ».
- Votre Chronique, vrais crédits et mot de l’auteur inchangés (renumérotés III à V).
- Finale « Le dernier sourire » : V06 seule, une fois, sans texte, puis la passerelle habituelle.
- Rotation sans relance, pause et reprise synchronisées, replis propres (clip absent, aucune vidéo, V06 absente).
- Scénario, routes, choix, combats, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.432 · Générique : la course de Hylee ».

## v0.431 (branche `feat/generique-choix-marquants`)

Retours de l’auteur sur le générique v0.430 (≈ 11 min à ×1).

- Générique resserré sur les choix marquants, durée mesurée ≈ 5 min 54 s à ×1 (bande 327 s + prélude, ouverture et maintien ≈ 27 s) et ≈ 2 min 16 s à ×3, à 1024x880. Poids déterministe (route +100, souvenir de Progression +40, flag à variantes +30, final +20, flag simple +10), 3 décisions au plus par chapitre, repère de chapitre pour garder la structure entière, tous les souvenirs illustrés conservés. Règle documentée dans `generique_chronique_audit.md`.
- Espacements et vitesse de défilement ajustés (0,06 hauteur d’écran par seconde) ; chapitres sans souvenir avec un en-tête court.
- Passerelle : titre « Et maintenant ? » en or plein avec ombre portée et cartouche sombre diffus derrière la carte, lisible sur les flashs de la vidéo sans la masquer.
- Progression : rubrique « Ma Chronique » à part (fenêtre du registre) qui montre tout le parcours prouvé, chapitre par chapitre : décisions, souvenirs illustrés, souvenirs de Progression. Liste des chapitres à gauche, page défilante à droite, boutons « Revoir en projection » et « Revoir le générique ».
- Réglages › Lecture : entrée « Générique de fin du Tome I » avec « Revoir le générique » (sans prélude ni passerelle, retour à l’écran d’origine).
- Ma Chronique et « Revoir le générique » se débloquent en finissant le Tome I (`tome1Complete`). Avant : cadenas, rien de cliquable. Mode développeur : aperçu. Interface classique : bouton « Ma Chronique » seulement une fois débloqué.
- Chronique v0.430 déjà enregistrée : mise à niveau automatique (registre complet gardé, générique recalculé).
- Scénario, routes, seuils, déblocages, duels, CA, Studio et sauvegardes `sylvinia_vn_v82` inchangés.
- Bulle de mise à jour : « v0.431 · Ma Chronique et générique de fin ».

## v0.430 (branche `fix/generique-passerelle`)

Retours de l’auteur sur le générique v0.429.

- Votre Chronique ne montrait qu’une rubrique. Deux causes : en mode développeur (et pendant une relecture), aucune chronique n’était capturée et le générique n’affichait que le texte neutre ; dans une vraie partie, la sélection était plafonnée à 10-16 souvenirs illustrés, un par sous-section. La chronique retranscrit désormais tout le parcours prouvé, chapitre par chapitre, sans plafond :
  - souvenirs illustrés du catalogue (tous ceux que la sauvegarde prouve) ;
  - décisions réellement cliquées, notées dans un journal de parcours (`localStorage.sylvinia_vn_parcours_v1`, une décision par écran, remis à zéro par « Nouvelle aventure » et « Nouveau départ ») ;
  - décisions reconstituées à partir des flags qu’un seul libellé de choix du jeu peut poser (anciennes parties) ;
  - souvenirs de Progression (textes du jeu).
  Navigation, reprises, Game Over, manches de duel et portes de développement sont exclues. Rien n’apparaît sans preuve.
- Capture v2 figée à `c19_bilan` (chapitres et textes résolus). Une chronique v0.429 est mise à niveau à partir de ses preuves. En mode développeur, le générique montre un aperçu calculé, jamais enregistré.
- Transition depuis l’épilogue : voile noir tombant du haut, deux lignes (« Ainsi s’achève le Tome I. », « Les pages se referment, mais votre chronique demeure. »), trait de lumière qui lance le titre frontal. Le thème du menu démarre avec le titre.
- Deux boutons discrets, semi-transparents, toujours présents : « » ×1 / ×3 » (accélérer) et « Passer » (avec confirmation).
- Passerelle finale sur la vidéo du menu de la Chronique Alternative (fichier existant) : « Retour au menu principal » ou « Poursuivre dans la Chronique Alternative » (accès habituel du sélecteur de mode, sauvegarde de l’Histoire faite avant).
- Scénario, routes, seuils, déblocages, duels, CA, Studio et sauvegardes `sylvinia_vn_v82` inchangés.
- Bulle de mise à jour : « v0.430 · Générique : votre chronique complète ».

## v0.429 (branche `feat/generique-fin-tome1`)

- Générique de fin du Mode Histoire, Tome I, selon `docs/production/generique_fin_tome1.md` : titre frontal « Les Chroniques de / SYLVINIA / TOME I », puis quatre actes défilant du bas vers le haut (« Le silence après la tempête », « Votre Chronique », « Derrière les Chroniques », « Un monde qui continue de vivre »), crédits exacts, auteur sous pseudonyme seul.
- Déclencheur : le choix « menu » de `c19_fin` (fin de l’épilogue). Le générique se joue avant le retour au menu ; Passer (avec confirmation), Pause et Plein écran restent discrets. Fin : retour au titre de la Bibliothèque Astrale.
- Musique : thème du menu principal (`music_menu`, `assets/audio/menu.mp3`), configurable dans `fusion/story-generique-credits.js`. Respecte les réglages son existants.
- Deux ambiances : « Panoramas » en paysage, « Au-delà des cendres » en portrait (image cadrée, fond flouté). Rotation sans perte de position ni coupure de musique. Fonds existants uniquement, aucun asset modifié.
- Votre Chronique : 10 à 16 souvenirs prouvés par des flags de choix exacts (catalogue de 99 souvenirs, `docs/production/generique_chronique_audit.md`). Capture figée à `c19_bilan` dans la sauvegarde (`tome1Chronicle`) avec copie de secours ; jamais réécrite par une rejouabilité, le mode développeur, la CA ou une reprise de duel. Anciennes sauvegardes terminées : capture rétroactive.
- Progression : bouton « Ma Chronique » (rejoue seulement l’Acte II).
- Scénario, routes, seuils, déblocages, duels, CA, Studio et sauvegardes `sylvinia_vn_v82` inchangés. Test : `node test/story-generique.test.cjs`.
- Bulle de mise à jour : « v0.429 · Générique de fin du Tome I ».

## v0.428 (branche `ch18-amanea-cg`)

- 13 images clés livrées par l’auteur pour le deuil d’Amanea (Tia et Iriana, point de vue Iriana du chapitre XVIII), dans `assets/images/keyscenes/chapter18-amanea/`. Copie à l’identique (sha256 vérifié). Aucune conversion, aucun redimensionnement.
- Les scènes `c18_trop_tard` à `c18_etreinte_2` sont découpées comme le duel contre Alamma : un plan par écran, silhouettes masquées. Le texte du roman est inchangé ; le souvenir des jardins est simplement séparé en deux écrans (course, puis constellations) pour poser les deux images.
- Les plans manquants du storyboard (02 Amanea gît, 03 la Porte, 06 Elle a essayé, 12 l’étreinte) sont couverts en tenant l’image voisine. Les écrans sans plan gardent le fond et les silhouettes habituels.
- Duels, pacte, images S07, branches, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.428 · Images clés du deuil d’Amanea ».


## v0.427 (branche `assets/finale-s07-maj`)

- Mise à jour des 24 images clés de la S07 (Iriana face à Alamma), livrée par l’auteur pour remplacer les plans intégrés en v0.422. Mêmes noms, mêmes chemins (`assets/images/keyscenes/chapter18-s07/`). Copie à l’identique (sha256 vérifié). Scènes, textes et duels inchangés.
- Tenues d’Iriana et d’Alamma mieux alignées sur la S02 (blanc, or, émeraude / pourpre et or).
- La Porte monumentale (œil rouge, anneau d’épines, plus proche de `BG_PORTE` et des lots 1 et 3) revient clairement aux plans 21, 23 et 24, qui cadrent la même clairière. Pendant une grande partie de l’affrontement, elle n’est pas dans le cadre : forêt brumeuse.
- Couverture du roman, duels, Game Over, branches, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.427 · Images clés S07 ».

## v0.426 (branche `feat/hud-combat-discret`)

- Retour de l’auteur : le cartouche de duel masquait l’image clé (capture Fold, `c18_bh_dragon`). Le HUD des 4 duels (S04, S06, S07, S08) devient une barre fine et semi-transparente, collée sous l’en-tête et arrêtée avant les onglets.
- Barre : une rangée de jauges fines (porteur, nom court, valeur), boutons « ? » (règles, met le chrono en pause) et « ▾ » (détails). Le nom complet de chaque jauge reste en infobulle.
- Consigne « Ce tour », intention (S04) et conséquences : une seule ligne sous la barre. Toucher la ligne ou « ▾ » déplie la carte S06, les runes S07, le tandem S08, les seuils et le réglage des effets. L’état replié/déplié est mémorisé (`sylvinia_fd_hud_details`).
- QTE : barre du chrono compacte dans le HUD ; sur écran bas (≤ 600 px), la consigne redondante se masque pendant le réflexe.
- Interfaces épurée et cinématique : la barre suit (tout en haut en cinématique). Interface classique : même barre compacte.
- Persistance v0.424 conservée (HUD tenu pendant les interludes « Duel en suspens »), panneau de règles à l’entrée de chaque duel inchangé.
- Nouveau test `tools/finale-gen/hud_discret.py` (géométrie aux 3 formats Fold, ▾, ?, modes, règles à l’entrée). `duels_e2e.py` lit aussi les infobulles des jauges.
- Bulle de mise à jour : « v0.426 · Interface de combat discrète ».

## v0.425 (branche `feat/finale-lot3-s08-s09`)

- Images clés du lot 3 livrées par l’auteur : 56 plans (S08 : 34, S09 : 22), dans `assets/images/keyscenes/chapter18-s08/` et `chapter19-s09/` (dossiers `chapter16-s08/s09` de l’archive renommés). Copie à l’identique (sha256 vérifié). Les 16 PNG joints, variantes des mêmes plans, ne sont pas intégrés.
- Placement selon la structure du VN, pas selon le découpage du livre :
  - S08 sur le chemin Remerii, après le carrefour (`c18_ouverture` et la suite). `s08_05` (cercle d’évacuation de Saidin) est à `c18_fuir`, avant Bhaal, et non au moment plus tardif du manuscrit.
  - Hylee apparaît en forme finale à partir de `s08_26` / `c18_remerii_tombe`, comme les sprites `hylee_finale_*`.
  - Le duel du blizzard (`c18_bh_blizzard`) porte `s08_07` (le Gardien, conservé tel quel). Les duels de synchronisation, du dragon et de la fin portent `s08_15`, `s08_19` et `s08_25`.
  - S09 dans l’Épilogue (`c19_trone` à `c19_serment`). `s09_14` illustre aussi `c19_promesse`.
- Codex : section « Remerii et Hylee face à Bhaal » ajoutée au Chapitre XVIII, nouveau groupe Épilogue (« Le poids du deuil »). Clés `c18_cg_s08_*` et `c19_cg_s09_*`.
- La Porte de S08 et S09 est l’œil rouge dans le massif d’épines du lot 1, pas l’arche du lot 2 en S07.
- Couverture du roman, duels, Game Over, branches, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.
- Bulle de mise à jour : « v0.425 · Images clés S08 et S09 ».


## v0.424 (branche `feat/finale-vn-combats-clairs`)

VN
- Cause du locuteur jamais mis en avant : tous les écrans générés du final portaient le locuteur « Narrateur » (les répliques sont dans le texte du roman), donc l’interface ne trouvait aucune silhouette à éclairer ; et même dans les anciens chapitres, `.sprite.parle` ne changeait que la luminosité.
- Nouveau `tools/finale-gen/voices.py` : locuteur de chacune des 149 répliques du roman. Les écrans générés portent `voices` (début de réplique, locuteur) ; l’interface choisit, page par page, la dernière réplique d’un personnage visible, affiche son nom sur la plaque et met sa silhouette en avant. Écrans écrits à la main : table `voices` dans `extra_c17/18/19.js`.
- Le locuteur s’avance (échelle 1,07, lumière, premier plan) ; les autres reculent (0,95, pénombre). L’échelle propre des sprites (`finale-k`) est conservée (multiplication). Valable dans tout le Mode Histoire.
- Écrans sans silhouette ni image clé : 51 → 0. Scènes du roman complétées avec des sprites existants (Tia et Allenna en CA png, Hylee forme finale seulement à partir de `c18_remerii_tombe`), plans clés tenus plus longtemps (`HOLD` : jusqu’au plan suivant, et reprise du dernier plan de la scène précédente), cartons de fin et Game Over habillés.
- Personnages ajoutés là où ils parlent : Tia (`c17_fuyards`, `c18_remerii_avance`, `c18_premier_choc`), Allenna (`c17_fermer`, `c17_double_jeu`), Iriana (`c18_pacte_valurn`), Hylee (`c18_valurn_renvoi`).
- Sans sprite (plans clés uniquement) : Amanea transformée, Alamma, Bhaal, Démendras, Ellion ; Lineva reste une voix hors champ (parchemin).
- Les anciens identifiants d’écran v0.423 restent valides (alias vers le premier paragraphe).

Combats
- Cause du HUD qui disparaît : les duels alternent écrans de combat et passages du roman. Sur ces passages (sans `fduel`), le moteur quittait `combatMode` et l’interface masquait le HUD, puis le réaffichait au tour suivant (11 coupures sur les 4 duels, jusqu’à 18 s). Ces passages sont maintenant des interludes : HUD compact « Duel en suspens », toujours visible jusqu’à la fin du duel.
- Panneau de règles avant chaque duel (objectif, 4 règles, défaite), style bandeau incliné, rappelable par « ? Règles » dans le HUD ; il met le chrono des QTE en pause. Pas de réaffichage automatique à la reprise après un Game Over.
- Consigne de tour (« Ce tour »), conséquences du tour précédent (« Conséquences », jauge par jauge), et sous chaque choix ce qu’il fait (S04 : nature du geste ; S06, S07, S08 : coût).
- Ambiances propres à chaque duel inchangées. Game Over, reprise au début du duel, branches, sauvegardes `sylvinia_vn_v82`, CA et Studio inchangés.

Tests : `vn_audit.py` (fond nu, locuteur), `test_locuteur.py` (mise en avant page par page), `hud_persist.py` (HUD tenu sur tout le duel, règles, consigne).
- Bulle de mise à jour : « v0.424 · VN et combats plus lisibles ».

## v0.423 (branche `feat/cinematique-metamorphose`)

- Cinématique de la métamorphose d’Amanea, fichier fourni par l’auteur, copié à l’identique dans `assets/video/finale/amanea_metamorphose.mp4` (sha256 `8f154599d9cc31911eeb3dbb172484cd7f7d0b2a26b389ac951596fd5359379a`, 852×480, 1 min 07, h264+aac).
- Lecture plein écran au début du beat `c17_metamorphose`, avec bouton « Passer » discret. Le texte de la scène reprend juste après (passer, fin de la vidéo, ou erreur de lecture).
- Musique du jeu fondue puis coupée le temps de la vidéo (la bande-son est dans le fichier) ; elle reprend ensuite (à ce moment du récit : `music_c10_horreur` ; « Amanea, Final destination » commence plus tard, à la bascule du duel).
- Une seule lecture par passage : un `render()` sur la même scène ne la relance pas ; y revenir (relecture du Chapitre XVII, ou nouvel arrivage sur le beat) la rejoue. API `SylviniaFinaleCinema.replay()` pour un rejeu manuel.
- Autoplay bloqué (mobile) : écran « Toucher pour lancer », le bouton « Passer » reste disponible. Formats Fold (830×525, 1024×880, 880×1024) en letterbox, sans recadrage (`object-fit: contain`). `prefers-reduced-motion` et « Effets : doux » n’empêchent pas la lecture.
- Nouveau fichier `fusion/story-finale-cinema.js`. Sauvegardes `sylvinia_vn_v82`, Game Over, duels, CA et Studio inchangés.
- Bulle de mise à jour : « v0.423 · Cinématique de la métamorphose ».

## v0.422 (branche `assets/finale-lot2`)

- Images clés du lot 2 livrées par l’auteur : 67 plans (S05 : 22, S06 : 21, S07 : 24), dans `assets/images/keyscenes/chapter17-s05/`, `chapter18-s06/`, `chapter18-s07/` (dossiers `chapter16-s0x` de l’archive renommés). Copie à l’identique (sha256 vérifié), sauf s06_17 et s06_20 : retouches validées par l’auteur (les plaques sont dans la main droite de Draven, raccord avec s06_18 et `c18_dp_adieu`).
- Placement selon la structure du VN, pas selon le découpage du livre :
  - S05 dans le tronc du Chapitre XVII, de `c17_trois` à `c17_brasier`.
  - S06 dans la branche Draven, de `c18_draven_seul` à `c18_remerii_draven` (Remerii trouve Draven), avant `c18_dp_adieu`. s06_08 (« Dans la grotte ») et s06_10 (« Regagner le seuil ») illustrent les scènes de duel `c18_dp_grotte_r` et `c18_dp_voute`, qui portent ce passage du roman.
  - S07 dans la branche Iriana, de `c18_alamma` à `c18_saut`. L’aiguillage « À quelques lieux de là » du découpage S06 est ignoré : Draven → S08, Iriana → S08.
- Un paragraphe porte au plus un plan : s05_20 (regard de Naïah) passe au § 10766 et s05_21 (la terre) au § 10768, le § 10764 portant déjà le drainage.
- Codex : section « La dernière main tendue » ajoutée au Chapitre XVII, nouveau groupe Chapitre XVIII (« Le dernier adieu à Draven », « Iriana face à Alamma »). Clés `c18_cg_*` pour S06 et S07, clés `c17_cg_*` inchangées.
- Fin de S06 (`c18_s06_fin`) : « Remerii laisse Draven à son dernier silence et rejoint les siens. Là-bas, la nuit bascule. », cohérent avec la découverte qui précède, et plus court pour tenir sans défilement à 830x525.
- À signaler : s05_16 et s06_19 sont intégrés tels quels (plans « à trancher » au tri) ; en S07, la Porte est une arche à côtes dorées, et non l’œil rouge dans le massif d’épines de S02 à S05.
- Couverture du roman inchangée : 1365/1365, 293 écrans.
- Bulle de mise à jour : « v0.422 · Images clés S05 à S07 ».

## v0.421 (branche `feat/finale-duels-epiques`)

- Mise en scène épique des quatre duels du final, entièrement dans `tools/finale-gen/duels.js` (copié vers `fusion/story-finale-duels.js` v2). Chaque scène de duel reçoit une humeur :
  - **Urgence** : bords de l’écran qui battent comme un pouls (plus vite si une jauge est critique, encore plus pendant un QTE), HUD qui tressaille, braises / éclats / neige rapides, flash coloré et son d’impact quand une jauge chute, compte à rebours qui rougit et cliquette dans les 3 dernières secondes.
  - **Désespoir** : décor et sprites désaturés, vignettage sombre dont la lueur faiblit lentement, HUD fissuré et pâli, jauges qui se vident lentement, cendres / poussière / neige lentes, double battement de cœur sourd, musique en retrait (62 %).
  - **Bascule épique** : coupure noire, éclair aux couleurs du duel, titre d’attaque propre à chaque duel (bandeau incliné pour S04, bloc de pierre pour S06, sceau d’encre pour S07, bandeau de glace pour S08), montée de la musique ; le QTE éventuel attend la fin du bandeau.
  - Game Over : l’interface se retire (HUD gris et effacé), décor presque monochrome. Fin du combat contre Bhaal : apaisement (neige lente, HUD qui s’efface).
- Thèmes : flammes noires et violet (Amanea), roche et poussière (Draven), arcane bleu et chaos pourpre (Iriana / Alamma), blizzard et glace (Bhaal).
- Bascules : « Puissance révélée » (c17_revelation), « Une minute volée » (c17_qte_ok), « Effondrement » (c18_dp_voute_r), « Chaos filtré » (c18_ip_flux), « Renversement » (c18_ip_renversement_r), « Synchronisation » (c18_bh_sync), « Dragon de glace » (c18_bh_dragon).
- Accessibilité : `prefers-reduced-motion` et le réglage « Animations réduites » de la Bibliothèque coupent particules, secousses, tremblements, flashs et glissements (bandeau en simple fondu). Bouton « ✦ Effets : intenses / doux » dans le HUD (mémorisé dans `sylvinia_fd_fx`) : « doux » retire flashs, secousses et tremblements et allège les particules. Flashs ≤ 36 % d’opacité, jamais plus d’un par seconde.
- La barre du QTE s’affiche dès l’entrée de la scène (en pause pendant le voile ou le bandeau).
- Sons : Web Audio synthétisée (impact, battement de cœur, bascule, tic du compte à rebours), coupés si les sons sont désactivés. Aucun nouvel asset.
- Duel S04 « ontologique » (Valurn contre Amanea) : l’interface raconte ce qu’Amanea est en train de devenir.
  - Trois phases nommées dans le HUD : « Phase I · Ce qu’il lit » (manches I à III), « Phase II · Ce qu’elle est » (révélation, manche IV), « Phase III · Le temps volé » (manche V et riposte).
  - Intention d’Amanea affichée avant chaque échange en phase I (« elle guette les bords du brasier », « frapper le sol, pas lui », « flanc gauche couvert · garde haute ouverte »), comme le texte l’annonce (« c’est lui qu’il faut lire »). À la révélation, l’intention devient illisible (texte brouillé), en accord avec « Ses coups n’ont plus besoin d’être lus ».
  - Ordre des tours : alterné en phase I (V / A), puis la Reine Noire agit deux fois (R R V R R), puis le sablier du temps volé.
  - Le nom vacille : à partir de la révélation, les jauges d’Amanea portent « ~~Amanea~~ Reine Noire » ; cadre du HUD qui vire au violet et vert, cases de Valurn fissurées.
  - Tampons de résultat après chaque manche (« Lecture juste », « Lu par elle », « Garde rompue », « Temps volé +2 s », « Une minute »…).
  - Ressource réelle : chaque seconde gagnée en phase II élargit de 300 ms la fenêtre de la riposte finale (QTE `c17_qte`).
- Sources d’inspiration et emprunts : voir `docs/production/finale_duels_inspirations.md`.
- **Chaque duel a sa propre boucle** (rien de répété d’un combat à l’autre) :
  - S04 garde intentions, ruban de tours, tampons et trois phases.
  - S06 Draven : plan de terrain (Dehors · Crevasse · Couloir · Grotte), horde case par case, « Tenir · vague N/5 », veine de la voûte repérée en reculant ; dalles de pierre, tambour lent, bascule « pierre ».
  - S07 Iriana : sceau de runes (Arcane, Ombre, Chaos, Mort) à défaire puis à combiner ; recettes du Renversement qui dépensent le Chaos filtré (Enserrer 1, Trait 2, Tresse 3) ; HUD inversé sous l’emprise ; encre, carillons, bascule en sceau.
  - S08 Remerii et Hylee : tandem à rôles alternés, lien qui s’allume, terrain qui change avec le blizzard, fenêtre de synchronisation détaillée (main brûlée : −0,6 s), dragon de glace qui coûte l’Arcane d’Hylee ; verre de givre, souffle, bascule de glace.
- Bulle de mise à jour : « v0.421 · Duels épiques ».

## v0.420 (branche `feat/finale-mise-en-scene`)

- Mise en scène du Chapitre XVII : 72 plans clés fournis par l’auteur (S02 à S04), copiés à l’identique dans `assets/images/keyscenes/chapter17-s02/03/04/`, branchés au paragraphe qu’ils illustrent, avec mouvement de caméra, cadrage portrait et entrée au Codex. Huit plans livrés restent écartés (s02_02, s02_24, s04_06, s04_11, s04_12, s04_14, s04_16, s04_18).
- Hylee dans sa forme finale : cinq sprites (`assets/sprites/hylee_finale_*.png`) à partir de `c18_remerii_tombe`, Épilogue compris.
- Tia adulte et Allenna : sprites de la Chronique Alternative, référencés tels quels.
- Musiques dédiées : « Amanea, Final destination » (bascule du duel S04 → fin du Chapitre XVII) et « Ensemble » (combat contre Bhaal), copiées à l’identique dans `assets/audio/finale/`.
- Nouveau fichier `fusion/story-finale-media.js` (musiques, sprites, échelle) ; `story-finale-s01.js` expose le cadrage des plans clés aux chapitres suivants.
- Correctif : ligne vide rétablie avant « Valurn succombe avant de forcer Amanea à se révéler. » (`c17_gameover_a`).
- Bulle de mise à jour : « v0.420 · Mise en scène du final ».

## v0.419 (branche `feat/finale-duels-branches`)

- Mise en conformité avec le cahier de production : le carrefour du Chapitre XVIII ouvre trois branches séparées (S06 Draven, S07 Iriana, S08 Remerii / Hylee / Bhaal) avec cartons « Pendant ce temps… » / « Au même moment… ». S06 et S07 reviennent directement à S08.
- Quatre vrais duels (S04, S06, S07, S08) : jauges nommées, voile de combat natif, secousses et sons, QTE sur les pivots majeurs.
- Game Over réels en fin de duel, avec « Réessayer le duel » qui relance la scène de départ du duel en cours (pas le début du chapitre) en ne remettant à zéro que l’état du duel.
- Relecture du Chapitre XVIII depuis le menu des chapitres : retour au carrefour, « (déjà jouée) », vraie partie restaurée à la fin.
- En-tête de choix dynamique (« Le choix de Valurn / Draven / d’Iriana / d’Hylee ») via `adapter.js` v51.
- Nouveau fichier `fusion/story-finale-duels.js` (généré depuis `tools/finale-gen/duels.js`).
- Bulle de mise à jour : « v0.419 · Fin du Tome I ».

## v0.418 (branche `content/finale-suite`)

- Ajout du Chapitre XVII « La Porte Noire » (S02 à S05), du Chapitre XVIII « Début de la fin » (S06 à S08) et de l’Épilogue du Tome I (S09) : 178 scènes.
- `c16_s01_fin` : « À suivre : Chapitre XVII · La Porte Noire. », avec un bouton **Continuer**.
- Cartes de chapitre `ch17`, `ch18` et `ch19` dans le menu Chapitres.
- Duel jouable Valurn contre Amanea : jauges en texte, défaite obligatoire.
- Carrefour avec points de vue optionnels Draven et Iriana, débloqués par les routes précédentes.
- Bulle de mise à jour : « v0.418 · Fin du Tome I ».
- Documentation : `finale-suite.md`, `finale_concordance_roman_vn.md`, `finale_flags_audit.md`, `finale_assets_manifest.json`, `finale_divergences.md`.
- Scène 5 validée par l’auteur : révélation découpée en `c17_dernier_souffle` (sans silhouette) puis `c17_naiah_revelee` (silhouette de Naïah au moment où elle est nommée).
- Décors fournis par l’auteur branchés à l’identique : Porte Noire (`BG_PORTE`), blizzard (`BG_GIVRE`), champ de bataille (`BG_CHAMP`), ravin de Draven (`BG_CREVASSE`). Fiches personnages rangées en référence dans `Ressource lore/Charactersheet/finale/`, non affichées en jeu. Al’Gratal (dont `c18_reflet`) passe sur `bg_algratal_portes`.
