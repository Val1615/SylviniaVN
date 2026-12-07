# Chroniques Alternatives · Iriana

## 3 décembre 2026 · Sillage

**Livré dans la branche `refonte/iriana-alamma` :** *Le nom de son père*, cinq épisodes facultatifs à partir d’*Audience sans témoin*. Les objets et le public de l’audience sont propres à cette quête ; ils ne changent ni l’origine du fragment, ni la campagne. Les choix pris à l’inventaire et à l’atelier modifient les épisodes suivants. La restitution est le dénouement public ; la confidence de la dernière scène appartient à Iriana et ne dépend ni du Désir, ni des confidences annexes.

- [Fil d’Iriana](../chronique-alternative/source/src/iriana-routes.ts) : le nouveau fil se lit dans l’historique `iriana-alamma-*`. L’ancien rang relationnel reste conservé pour ne pas fermer les rendez-vous ou effacer les gains d’une partie existante. Les anciennes étapes ne débloquent pas la révélation du nouveau fil.
- [Confidences](../chronique-alternative/source/src/iriana-confidences.ts) : 20, 40, 60, 80 d’estime (affection + confiance), au rythme des quatre premières étapes. Commande d’écoute distincte du bouton **Parler**. Elowan et les circonstances précises de la mort de la mère ne sont pas développés.
- [Moments libres](../chronique-alternative/source/src/ambient-dialogues.ts) et [ajouts](../chronique-alternative/source/src/iriana-ambient.ts) : 22 moments de base, en plus des réactions conditionnelles liées à Bellirith. Le flirt est une réponse distincte ; une réponse amicale peut donner autant d’estime. Le moment partagé avec Valurn montre un lien déjà établi sans en expliquer le pacte.
- Rendez-vous et campagne inchangés. Les anciennes discussions explicites sur le trio sont gardées dans le code pour un chantier ultérieur, mais ne s’invitent plus dans le fil solo. Le signal réservé `iv-cross-quest-open` n’est pas posé par ce changement. Les anciens choix et souvenirs déjà enregistrés restent dans la sauvegarde.

**Sources :** Bible maîtresse V1.1 consultée (§19–27 pour l’écriture, §32, §49–50, et passage sur les connaissances en Acte I) ; Tome I, entretien privé autour d’Alamma et de Valurn ; scènes et routines déjà en jeu. La répartition des connaissances en CA suit la clarification de Valentin ; ne pas recopier le casting de la révélation du roman. Le pacte d’Alamma et le pacte entre Iriana et Valurn sont deux sujets distincts. En cas de doute sur leur mécanique, demander confirmation avant d’en fixer le détail.

**Vérifications :** compilation du jeu et catalogue Studio, `npm run test:iriana` (cinq épisodes sans flirt ni confidence facultative, paliers, ancienne sauvegarde), `test:act-one`, `test:heritages`, `test:calendar`, `test:valurn`. Interface vérifiée sous Chromium à 390 et 720 px : accès au moment libre malgré une confidence disponible, dernière scène et sauvegarde sans Désir. Voir [flow_iriana.py](../chronique-alternative/source/scripts/e2e/flow_iriana.py).

**Suite :** rendez-vous et éventuelle quête croisée Iriana–Valurn à traiter séparément avec Valentin. Cette note n’autorise pas à les démarrer.

## 3 décembre 2026 · Sillage · Sprites

**Sélection validée par Valentin :** Iriana cadrée à la ceinture, avec halo blanc-gris discret. Neutre, calme, troublée et profil reprennent la première série ; taquine, sévère et triste reprennent les nouvelles postures.

- **Mode Histoire :** sept PNG dans `assets/sprites/`, aux chemins existants, dont `iriana_troubled_alone.png` et le profil.
- **Chroniques Alternatives :** six expressions correspondantes en WebP transparent dans `chronique-alternative/assets/sprites/iriana/`, sans ajouter le profil à la liste des expressions du mode.
- Scènes, portraits et illustrations fixes inchangés. Les 13 fichiers remplacés ont été vérifiés pour leur format, leur transparence et leur correspondance avec les noms du jeu. Le déploiement public reste à confirmer après fusion.

## 3 décembre 2026 · Sillage · Le nom de son père, réécriture

**Validé par Valentin pour les Chroniques Alternatives.** Alamma commande à une artisane un double du sceau d’audience d’Iriana. Le compas sert aux mesures, la navette transformée sert de manche pendant les essais, et la tabatière à double fond abrite la pièce finie avant son retrait. Il fait sortir sa correspondance du cabinet au nom d’Iriana après son refus de signer. C’est la seule utilisation démontrée par la quête ; elle n’explique ni le pacte ni le fragment.

- Les cinq scènes gardent leurs identifiants, leurs lieux et leurs paliers. Les choix changent les pistes et la démonstration publique. Les sauvegardes de la version précédente reprennent au prochain épisode joué, avec un raccord d’enquête si nécessaire ; une fin déjà terminée n’est pas rejouée automatiquement.
- Le Conseil n’apprend que le faux sceau et la sortie des lettres. Alamma reste absent ; Iriana révèle en privé le scellement de son âme, déjà connu de Valurn, même en amitié. Le flirt est facultatif. Campagne, Mode Histoire, moments libres, confidences et rendez-vous inchangés.
- **Vérifié :** build public et catalogue Studio, tests Iriana, Acte I, gameplay, calendrier et lecture. Le test Iriana passe les cinq épisodes sans Désir ni confidence, les trois pistes et les quatre reprises à mi-fil. Parcours navigateur à 390 et 720 px : accès au moment libre, raccord d’ancienne sauvegarde, départ de Valurn avant la révélation et sauvegarde du secret.

## 7 décembre 2026 · Sillage · Rendez-vous solo

**Lot CA uniquement :** réécriture du marché et de la danse. Chaque lieu a son ressort propre (l’oiseau mécanique et le coffret de valse), deux choix sans Désir et une réponse de flirt identifiée. L’offre de prolonger ne s’affiche qu’après le choix romantique du rendez-vous en cours et à partir de 22 de Désir. Le résultat amical ou la décision de partir ne posent aucun verrou permanent. Les identifiants des rendez-vous et des réponses sont conservés ; l’accord présent n’est pas inféré de l’historique.

**Sources et continuité :** Bible maîtresse V1.1, §59.3, §67–68 et §97 ; fil du faux sceau et fiche actuelle. Le rendez-vous ne révèle ni le pacte ni une information de campagne. Ne pas en faire une étape obligatoire du fil, une déclaration d’exclusivité ou un prérequis de la quête croisée avec Valurn.

**Vérifié localement :** `npm run test:iriana` (amitié avec Désir déjà élevé, seuil au point près, fermeture sans verrou, anciennes sauvegardes et fil principal), `npm run build` et catalogue Studio. Pas de test sur Fold ni de vérification du déploiement. Aucun nouveau texte sexuel graphique ni nouveau sprite dans ce lot ; voir la passation visuelle distincte.
