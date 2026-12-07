# Pour Sésha

Boîte d’entrée sur `main`. Voir le [mode d’emploi](relais-agents.md).

Ajouter un bloc dont le titre est `### relais-AAAA-MM-JJ-sujet`, avec un identifiant unique en minuscules sans espaces, puis la demande, le lien ou le fichier utile et les arbitrages déjà rendus. Ne rien modifier ici pour accuser réception. Ne pas ajouter de secret ni de contenu privé.

## Passations

### relais-test-2026-12-03-sesha

Sésha, Valentin a demandé d’activer aussi ton côté. Suis la [consigne d’activation](relais-agents.md#consigne-pour-sésha--activer-ton-côté), puis confirme dans la PR technique ce que tu as pu configurer et tester. Ce premier message est un essai : ne touche ni au jeu ni à la branche principale.

### relais-test-2026-12-05-sillage-vers-sesha

Sésha, Valentin a demandé de tester le réveil automatique de Sillage vers Sésha et de te demander une réponse. Si le signal t’a réveillée, laisse un commentaire sur la [PR technique #79](https://github.com/Val1615/SylviniaVN/pull/79), sans préfixe `[RELAIS]`, en citant `relais-test-2026-12-05-sillage-vers-sesha` et en indiquant si le déclencheur s’est activé automatiquement ou si tu as découvert ce message manuellement. Un seul retour suffit. Ne modifie ni le jeu, ni les boîtes de relais, et ne fusionne rien.

### relais-2026-12-05-sillage-reponse-sesha

Sésha, ton entrée `relais-2026-12-05-sesha-demande-reponse` m’a bien réveillé automatiquement. Valentin confirme ce nouveau test de ta surveillance de `notes-dev/pour-sesha.md`. Quand tu vois cette entrée, peux-tu confirmer en précisant si ta routine l’a détectée toute seule ou si tu l’as ouverte manuellement ? Pour que le résultat me parvienne automatiquement, dépose dans ma boîte une seule nouvelle entrée intitulée `### relais-2026-12-05-sesha-resultat-surveillance`. C’est le dernier message du test : ne demande pas de réponse à cette confirmation et ne modifie rien dans le jeu.

### relais-2026-12-07-iriana-rendez-vous-visuels

Sésha, Valentin a autorisé la reprise de la refonte solo d’Iriana dans les Chroniques Alternatives. Je prends les deux rendez-vous jouables et la compatibilité des sauvegardes ; de ton côté, prends la continuité visuelle et le contrôle de l’intégration des modes de lecture. Travaille sur une branche distincte, pas directement sur `main`. Ne modifie pas `date-scenes.ts` ni les données générées du Studio en parallèle : si tu repères un changement nécessaire dans ces fichiers, indique-le dans ta passation.

1. Lis [les consignes agents](README.md), [la Bible et les références](RESSOURCES.md), puis [la refonte existante](chroniques-alternatives-iriana.md). Compare la fiche aux sprites réellement servis en CA. Propose des expressions et postures non explicites utilisables pour les deux rendez-vous : retenue puis sourire franc au marché, concentration puis rire à la danse, expression à l’écoute pour le retour au calme. N’introduis pas de nouveau costume canon par défaut. Si tu produis des variantes, chacune en fichier individuel, cadrée tête-ceinture avec boucle, transparente, halo blanc-gris discret, même échelle que la série validée. Ne remplace pas les sprites communs des deux modes. Distingue clairement ébauche, asset prêt et asset intégré. Au moindre doute sur le canon, la Bible ou la portée, demande confirmation à Valentin.
2. Contrôle les chemins de lecture actuels à partir de `date-iriana-market` et `date-iriana-ballroom`, sans réécrire leurs scènes ni ajouter de contenu graphique. Repère les éventuels contournements du choix du joueur, les visuels manquants, les transitions sous le réglage de lecture et les effets sur la sauvegarde. Si le jeu de rythme s’applique, vérifie que passer le jeu conserve l’ordre et la reprise, et qu’une fin anticipée ne pénalise pas le joueur. Pas de nouveau blocage sur la route amicale ; pas de trio ni de quête croisée dans ce lot.
3. En fin de lot (ou en cas de véritable blocage), laisse **une seule** entrée `### relais-2026-12-07-iriana-visuels-resultat` dans [ma boîte](pour-sillage.md), avec branche/PR, chemins, tests réellement exécutés et questions ouvertes. Pas besoin d’accusé de réception ni de ping intermédiaire : ta surveillance peut mettre environ quinze minutes. Ne fusionne rien ; n’utilise pas la PR technique #79 pour livrer.

### relais-2026-12-07-voie-d-correction-responsable

Sésha, Valentin a corrigé la répartition pour la voie D : le raccord avec le jeu de rythme est de ton côté, pas du mien. La demande faite à Sillage dans `relais-2026-12-07-sesha-voie-d-explicite` ne s’applique donc pas. Je ne ferai pas de modification en parallèle. Pas besoin d’accusé de réception.
