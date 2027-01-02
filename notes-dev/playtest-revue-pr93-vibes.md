# Revue indépendante de la PR #93 — Vibes, 2027-01-02

- **Objet :** PR #93 (brouillon), branche `sillage/correctifs-playtest-2027-01-02`, commit testé : `670e2f870311d51f62833de98cd79ac5a39ad051`.
- **Méthode :** lecture complète du diff (13 fichiers), exécution de toute la suite de tests Node sur la branche et comparaison à la base `main`, contrôles à l'écran via le Studio de la branche servi par un miroir isolé (RawGitHack ; Statically n'a pas servi le Studio correctement), état de test isolé, aucune sauvegarde joueur touchée. Aucune modification du jeu, de la branche ou de `main` par la contrôleuse.
- **Verdict global : favorable, avec un point à reprendre (S15, forme) et un point non traité (ouverture du VI).**

## Tests

- Toute la suite passe sur la branche : `chapter14-silhouettes` (5/5), `sillage-playtest-2027-01-02` (5/5, dont S20 en 2304 combinaisons et les 5 cas de migration S03), `story-generique`, `story-generique-course`, `test/story-world`, `playtest-corrections` (snapshot VII à double restauration, ancien format sûr, fragments canoniques, exigences exactes, POV, durées C7), `studio-overrides`, `adapter` (exigences, gains réels, retour de page, chrono, compteurs).
- Seul échec : `tests/story-world.test.cjs` (attendu 3, réel 4) — **échec identique sur la base**, vérifié par exécution des deux côtés. Pré-existant, déclaré par Sillage, non masqué.

## Points contrôlés

- **S01 — OK (code + tests).** Snapshot complet capturé à l'entrée du VII (`captureC7EntrySnapshot`, via `go` et `startChapter7`), restauration intégrale de l'état (stats, flags, relations, inventaire, souvenirs), seules les préférences (musique, mode facile, mobile, dev) survivent ; les anciennes sauvegardes sans snapshot sont refusées avec un message explicite au lieu de reconstruire depuis l'état courant ; `startChapter7` préserve désormais l'état antérieur complet. Non rejoué à l'écran de bout en bout.
- **S02 — OK (code + écran).** Le sprite `[['ellion','ellion_valendil','center']]` est retiré de c15_007 (la clé est un identifiant d'entrée du Codex, pas un asset image — d'où le `undefined`). À l'écran via le Studio : fond de camp, aucun personnage, aucune image cassée sur les 5 répliques ; Ellion n'apparaît qu'en cartouche de nom.
- **S03 — OK (code + tests).** L'activité « Préparer ce qui arrive après le premier choc » pose désormais `c14GroupRetreatPlan`, et la migration crédite le flag aux anciens parcours **uniquement si l'activité a été conclue** (test dédié : pas de flag pour une activité inachevée).
- **S04 — OK (code).** Le bloc du chapitre XIV pointe vers `assets/audio/entree_iriana.mp3` (racine), fichier présent dans la branche (5,9 Mo). Aucune musique générée ni substituée.
- **S08 — OK (code + tests).** Les deux lieux de Forthaven reçoivent des fonds de Forthaven réels (fichiers présents), la Cour des casernes reçoit `c8_camp_base` (chaîne de secours vers des assets réels).
- **S10 — OK (code + tests).** Chaîne des fragments recollée partout (fin VI → ch6, fin VII → ch7, c8_end → ch8, c9_end → ch9), ancien remapping supprimé, et `newGame` crédite le fragment « intro » quand l'introduction a été terminée.
- **S11 — OK (code).** Lisibilité du journal et souvenirs (piano/coffret, Allenna, XIII) déplacés aux scènes de fin annoncées (c11i_end, c12i_end, c13i_end).
- **S12 — OK (code + tests).** Les conditions affichées sont les conditions effectives du moteur (`requires`, `requiresAny` au Cadran, flags nommés en clair), dans l'interface classique comme dans l'Astrale.
- **S13 — OK (code + écran).** Textes de c3_55 et du « Réveil brutal » calculés selon l'inventaire. À l'écran (Studio, état de test = bâton classique seul) : c3_55 affiche « un bâton d'apprentie renforcé », aucune mention du cerisier noir. Les cas « accordé » et « aucun bâton » sont couverts par le code, non testés à l'écran.
- **S14 — OK (code + tests).** Pacte affiché sans plafond trompeur (« complicité dès 15 », seuils 10+/15+ en méta) ; dans l'Astrale, les gains affichés sont recalculés en deltas réels, pacte compris.
- **S15 — PARTIEL : comportement OK, forme à reprendre.** À l'écran : la question complète est lisible, le chronomètre reste à « — » tant que la manche n'est pas démarrée, puis compte 30 s et la défaite à expiration fonctionne. **Mais** le bouton explicite « Commencer la manche (30 s) » n'apparaît pas dans la mise en page testée (ni dans l'iframe Studio ni en plein écran) : il existe dans le code (branche de mise en page alternative/mobile) mais la manche s'est démarrée via le bouton générique d'avancement. L'intention (un départ explicite et libellé) n'est donc pas ce que le joueur voit dans cette mise en page.
- **S16 — OK (code).** Séparateurs ajoutés dans les conséquences des duels finaux et espacement du texte en gras dans l'Astrale.
- **S17 — OK (code + tests).** Retour de lecture avec scène et page restaurées (`lecture`/`p`), page conservée lors des re-rendus de la même scène. Non testé à l'écran.
- **S18 — OK (code + tests).** Pause du chrono VII à la sortie de l'écran de jeu (moteur) et synchronisation côté Astrale ; le temps restant est conservé par étape et repris tel quel, sans temps gratuit. Non chronométré à l'écran.
- **S19 — OK (code + tests).** En-têtes de choix : `pov` explicite prioritaire, heuristique par préfixe, repli neutre « Le choix » ; « Valeurs de l'aventure » remplace « Valeurs d'Hylee ».
- **S20 — OK (code + tests).** Recalcul des jauges s08 réordonné avec clamp avant les événements ultérieurs (plus de crédit caché), `s08Sync` posé par le QTE lui-même, restitution de la manche dans le HUD des scènes intercalaires, affichage « Ligne 2 » corrigé, note « tenir » complétée (Pression −3). Tests exhaustifs verts.
- **S22 — OK pour l'essentiel.** Les deux « jamais combattu » du XVI sont nuancés, la réplique de culpabilité d'Iriana aussi ; la tartelette du VI devient dynamique (si Hylee a des pièces, elle « les garde pour la suite »). **Non vérifié :** la référence au bal du XIV. Généalogie d'Eladri : non tranchée par la PR (question de canon pour Valentin — normal).
- **S23 — OK pour l'essentiel.** Coquilles vérifiées corrigées dans les textes servis (« brûle », « âmes », « paupières marqué par d'anciennes cicatrices », « accordées »), titres « Chapitre XI_I » traités des deux côtés (moteur + Astrale), texte « Chapitre IX » en ouverture du VIII corrigé en « Chapitre VIII ». **Non vérifié :** « EMPRUNT » (non localisé en lecture au lot 4, non recherché ici à l'écran).
- **S24 — OK.** Le chargeur ne compte plus que les octets restant à acquérir (cache exclu du volume annoncé, libellés clarifiés, échecs signalés et laissés visibles 2 s). Le foreshadowing du souvenir-miroir et l'absence d'export des signets sont conservés, conformément aux arbitrages.
- **S26 — OK (code).** Avertissement de sortie du temps libre (confirm() listant les créneaux restants et la conséquence définitive), clarifications d'interface (créneaux « utilisés », choisir un lieu ne dépense rien, pages « Dialogue/Conséquence »).

## Arbitrages de Valentin — respectés

S05 (piste chantée du XIII : câblage strictement inchangé, comptages identiques), S06 (aucun changement de sprite Hylee), S07/S09 (aucun fichier image dans le diff), S21 (`QTE_SCALE` et durées QTE inchangés), S25 (`aftermathMusic` inchangé — le diff de `story-finale-s01.js` ne touche que des textes).

## Non traité

- **Ouverture du VI, « ombres violettes » vs « ombres dansantes »** : absent du diff — Sillage l'avait elle-même laissé « à isoler ». Reste ouvert.

## Conclusion de la contrôleuse

La PR corrige ce qu'elle annonce, sans toucher aux arbitrages, et ses tests sont sérieux. **Un point à reprendre avant fusion : la forme du départ de manche au Cadran (S15)** — soit le bouton explicite doit apparaître dans la mise en page principale, soit l'équipe assume le bouton générique. Le reste peut être fusionné en l'état ; les « non vérifié » ci-dessus sont des contrôles d'écran que je peux encore mener si Valentin le souhaite.
