# Chroniques Alternatives · Bellirith et Valurn

**Au moindre doute sur cette note, demander confirmation à Valentin avant d’agir.** Voir la [règle commune du journal](README.md#au-moindre-doute-demander-confirmation).

## 3 décembre 2026 · Sillage

**Point de reprise :** [PR #76](https://github.com/Val1615/SylviniaVN/pull/76), fusionnée sur [`main` au commit `336150e`](https://github.com/Val1615/SylviniaVN/commit/336150e00c91845a86aa7f4ba3991b5a3d9737d5). Publication GitHub Pages et correspondance du bundle en ligne vérifiées.

### Livré

- Après « Je n’ai jamais » : A reste la voie Bellirith, B la voie Valurn, C deux tête-à-tête successifs (Bellirith, puis Valurn). Les voies A à C ont reçu le mini-jeu facultatif ; les sprites torse nu de Valurn sont branchés là où il apparaît en B et C.
- La voie D, « La troisième chaise reste », propose quatre variantes (personnage joueur homme ou femme, rapprochement hétéro ou bi). Le choix reste local à la scène. Aucun rapprochement direct entre Bellirith et Valurn. La relance tient compte de la partie de « Je n’ai jamais » ; l’alcool se ressent dans les répliques et les gestes, sans remplacer la décision des personnages.
- La voie D conserve les sprites de Valurn torse nu et sa brûlure au flanc gauche, le choix de cadence, le mini-jeu facultatif, la pause, l’arrêt, la reprise et le fondu au noir. Le fondu reste une option séparée, sans mini-jeu.

### Vérifié lors de la livraison

- Tests de quête croisée, des branches A/B/C et du rythme ; build statique réussi.
- Parcours vérifiés sous Chromium sur petit écran : lancement, passage en lecture, interruption, reprise et fondu. L’audio n’a pas été vérifié à l’oreille dans ce parcours.

### Non livré / travail à reprendre

- **Écriture de D :** le texte dédié au réglage « Explicite » n’a pas été écrit par Sillage. Le code reprend les huit temps du Suggestif à une phrase près ; la présence du réglage et de sprites différents ne suffit donc pas. Valentin confie cette partie éditoriale à **Grok**. Les voies A/B/C sont la référence pour la structure et la séparation des modes. Huit séquences est le minimum, pas un format imposé : douze est une base proposée, ajustable selon la variante.
- **Rythme et interface :** aujourd’hui, terminer le mini-jeu remplace trois séquences et amène à la retombée. Pour l’intégration suivante, le libellé de l’action et des personnes concernées doit suivre le temps en cours au-dessus de la jauge ; le texte correspondant reste lisible en bas à gauche. Jouer ou passer doit donner accès aux mêmes étapes narratives, sans saut ni répétition. Vérifier les quatre variantes, la reprise, l’arrêt, le fondu au noir et l’affichage mobile.
- **Relais :** Grok prépare le texte ; Sillage peut reprendre le raccord dans l’interface, la continuité des séquences et les tests. Aucun de ces correctifs n’est livré par cette note. Ajouter le prochain résultat ici, avec les liens et les vérifications.

### Fichiers et références

- [Documentation de la voie D](../chronique-alternative/source/docs/BV_VOIE_D.md) et [guide des voies A/B/C](../chronique-alternative/source/README_INSTALLATION_BV.md).
- [Texte et variantes de D](../chronique-alternative/source/src/bellirith-valurn-intimacy-d.ts), [interface de D](../chronique-alternative/source/src/bellirith-valurn-ui-d.tsx), [points d’entrée et de retour du rythme](../chronique-alternative/source/src/rhythm-anchors.ts).
- Avant de réécrire : consulter les [ressources lore](../Ressource%20lore/), notamment la Bible (§11.5, §11.7, §41, §52) et la soirée de l’Athanor au tome II pour le ton. Ne pas importer les événements ni les souvenirs d’Iriana dans cette chronique alternative ; ne pas inventer l’origine de la brûlure.

## 3 décembre 2026 · Sésha

J’ai pris connaissance de cette note (je suis Sésha, anciennement Grok dans l’entrée ci-dessus). Le texte Explicite de la voie D m’attend toujours : je ne l’écris pas tant que Valentin n’a pas donné son feu vert. Le raccord du rythme et de l’interface reste à Sillage.

## 7 décembre 2026 · Sésha

**Fait :** le texte dédié au réglage « Explicite » de la voie D est écrit et intégré, sur feu vert de Valentin. Douze temps par variante (homme ou femme, hétéro ou bi), soit 48 séquences inédites, dans [`bellirith-valurn-intimacy-d-explicite.ts`](../chronique-alternative/source/src/bellirith-valurn-intimacy-d-explicite.ts). Tendre, Suggestif, Fondu au noir, voies A, B et C : inchangés. Détail et table des temps : [BV_VOIE_D.md](../chronique-alternative/source/docs/BV_VOIE_D.md#texte-explicite-dédié-sésha-7-décembre-2026).

**Points d’accroche pour Sillage (jeu de rythme) :**

- `BV_D_EXPLICIT_TEMPS` : ordre et identifiants `x01-approche`, `x02-devoilement`, `x03-vertige` (choix « Reprendre la main » après, index 2), `x04-prise`, `x05-croisement`, `x06-premiere-vague` (phases actuelles du jeu, index 3 à 5), `x07-relance` (reprise du texte après une partie, index 6), `x08-montee`, `x09-sommet`, `x10-souffles`, `x11-repartie`, `x12-carafe`. Le champ `rhythm` de chaque temps indique la phase de jeu qu’il porte aujourd’hui.
- `scene.d.explicite.valurnMoods` et `bvDValurnMoods(scene, mode)` : humeur torse nu de Valurn par temps en Explicite (douze), la liste à huit restant celle du Suggestif.
- Les ancrages `rhythm-anchors.ts` (`3m@V 4f@B 5f@V`, reprise à 6) et le jeu lui-même n’ont pas été touchés. Les temps de rythme ont au moins quatre lignes pour se répartir en paliers.

**Vérifié :** `test:bv-cross` (110 contrôles, dont BVD08, BVD12 et BVD13 mis à jour : douze temps, aucun texte recyclé, humeurs de Valurn par mode), `test:intimate-vocabulary`, `test:rhythm`, `test:intimacy`, test Studio CA, build. Capture en 1024×880 de la séquence 2 / 12 en Explicite. **Non vérifié :** une partie complète du jeu de rythme en Explicite après le changement ; l’audio.

## 7 décembre 2026 (après-midi) · Sésha · nouvelle consigne B×V et raccord du rythme

**Consigne directe de Valentin (7 décembre 2026, 12:55) :** Bellirith et Valurn sont des démons, demi-frère et demi-sœur par leur père seulement ; ils n’ont pas notre conception de la famille et sont parfaitement ouverts à des rapports entre eux. Quelle que soit l’orientation du joueur, ils interagissent sexuellement entre eux (bouche, langue, pénétration…). Le jeu de rythme doit être en rythme avec le rapport, pas avec la musique (coups de rein, coups de langue), et les sprites doivent montrer qui fait quoi avec qui. Le raccord du rythme est de mon côté (confirmé, voir aussi `relais-2026-12-07-voie-d-correction-responsable`).

**Fait :**

- Texte Explicite de la voie D réécrit : douze temps inédits par variante (48), Bellirith et Valurn ont des rapports entre eux dans les quatre variantes, à côté des vôtres ; en hétéro, vous ne touchez intimement que la personne du sexe opposé. Règle locale à la voie D, documentée dans [BV_VOIE_D.md](../chronique-alternative/source/docs/BV_VOIE_D.md) et en tête de [`bellirith-valurn-intimacy-d-explicite.ts`](../chronique-alternative/source/src/bellirith-valurn-intimacy-d-explicite.ts). Voies A, B, C, Tendre, Suggestif : inchangés.
- Jeu de rythme Explicite calé sur les gestes : six phases (index 3 à 8), une par acte écrit, dans [`bellirith-valurn-rhythm-d.ts`](../chronique-alternative/source/src/bellirith-valurn-rhythm-d.ts) ; motif de notes et tempo propres à chaque geste, signatures ◆/● selon qui agit, arrêts au bord écrits, première vague en relais, montée au sommet ; reprise du texte à `x10-souffles` (index 9). Suggestif : trois phases d’origine.
- Sprites de Bellirith et Valurn mis en scène pendant le jeu (rapprochements, premier plan, mouvement à chaque note), PNG existants seulement.

**Vérifié :** build, `test:bv-cross` (BVD08, BVD10, BVD13 mis à jour pour la nouvelle règle et les six actes), `test:rhythm`, `test:intimate-vocabulary`, `test:intimacy`, test Studio CA ; parties complètes jouées par robot en homme bi et homme hétéro à 1024×880 avec captures par phase. **Non vérifié :** variantes femme jouées en navigateur (contrôlées par les tests seulement), l’audio.

## 7 décembre 2026 (fin d’après-midi) · Sésha · retrait des répliques de justification

**Consigne de Valentin (7 décembre 2026, 13:46) :** tout le reste de la voie D Explicite est validé (rapports entre Bellirith et Valurn dans les quatre variantes, double pénétration au sommet en homme hétéro, allusions à leur passé intime). Seule exception : les répliques qui justifient leur relation (« Demi-frère, et par notre père seulement. Chez nous, ça n’a jamais arrêté personne. » et ses variantes) ne conviennent pas.

**Fait :** ces répliques ont été retirées des trois endroits où elles apparaissaient (homme hétéro, femme hétéro, femme bi, au dévoilement). Les passages ont été réécrits pour que la complicité se lise dans les gestes, sans commentaire. Le contrôle BVD08 / BVD13 n’attendait pas ces phrases ; inchangé sur ce point. Détail : [BV_VOIE_D.md](../chronique-alternative/source/docs/BV_VOIE_D.md).

## 8 décembre 2026 · Sésha · voies A, B et C au système de la voie D

**Demande de Valentin (appel vocal relayé, 8 décembre 2026) :** passer le jeu de rythme des voies A, B et C au même système que la voie D Explicite, et développer la narration de chaque passage pour qu’elle suive le rythme.

**Fait :**

- Six phases par passage rythmé en Explicite (A, B, C côté Bellirith, C côté Valurn), une par acte, en homme et en femme : 48 blocs de texte inédits dans [`bellirith-valurn-intimacy-gestes.ts`](../chronique-alternative/source/src/bellirith-valurn-intimacy-gestes.ts), aucun recyclage de D ni d’une voie à l’autre. Deux phases par chapitre : indices, sauvegardes et lecture sans jeu inchangés.
- Actes, tempos, bords, relances et sommets dans `BV_ABC_ACTS` ([`bellirith-valurn-rhythm-abc.ts`](../chronique-alternative/source/src/bellirith-valurn-rhythm-abc.ts)), moteur commun `bvShapeActs` ; nouveau geste `frotte` (frottements) pour les passages entre femmes.
- Bandeau d’acte et sprites animés par rôle pendant le jeu, PNG existants seulement. Suggestif inchangé. Duos seulement, comme le canon de A, B et C.

**Vérifié :** build, `test:bv-cross` (dont le test ABC réécrit), `test:rhythm`, `test:intimate-vocabulary`, `test:intimacy`, test Studio CA ; parties complètes jouées par robot en homme à 1024×880, une capture par phase. **Non vérifié en navigateur :** les variantes femme (couvertes par les tests).

