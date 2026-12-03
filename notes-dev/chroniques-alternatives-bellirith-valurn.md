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
