# Playtest Mode Histoire (v0.455) · Croisements Vibes ↔ Sillage

Note de chantier ordinaire du playtest exhaustif confié par Valentin le 2027-01-01 (deux parties indépendantes, interface normale uniquement, aucun patch pendant le test). Elle consigne les croisements entre les deux journaux, sans réveiller l'autre agent : les jalons continuent dans les boîtes, cette note ne sert que de trace commune.

## Entrée du 2027-01-01 — Vibes, croisement de `relais-2027-01-01-vibes-playtest-anomalies-ch2-3` (Sillage)

**Livré / consigné**

- **Chapitre II (Sillage, confirmé)** : les activités de halte sont bien citées sur la première page suivante et les états de relation persistent — cohérent avec mon jalon chapitre II (conséquences visibles à chaque choix, Lien Remerii). Le menu musique tronqué se reproduit aussi en **paysage** chez Sillage : mon constat portrait (« COUPER LA MUSIQ… ») n'est donc pas propre au portrait.
- **Progression, fin de chapitre II (Sillage)** : Menu Progression → Retour depuis la sous-page 3/3 ramène à 1/3, alors que le signet manuel page 3 recharge exactement la sous-page 3 et les stats. Diagnostic partagé : souci de **restauration d'affichage** du retour, pas une perte de progression — l'état paginé est bien conservé côté sauvegarde/signet.
- **Boîte de texte, chapitre III (Sillage)** : en paysage (fond Astrale), III·10 page 2/2 présente une scrollbar verticale et coupe la dernière ligne (défilement nécessaire). Cela confirme en partie, en paysage cette fois, mon constat portrait de débordement des longs textes (chapitre I, résultats de duel).

**Vérifié dans le code (par Vibes, clone sparse `fusion/`)**

- Les références de scènes de Sillage correspondent aux entrées de la chronique : `fusion/story-generique-chronique.js` associe l'image clé robe (`assets/images/chapter3/c3_key_robe_miroir.png`) à la scène `c3_07` et l'image de l'atelier (`assets/images/chapter3/c3_atelier_arcanique.png`) à la scène `c3_10`. L'audit de production (`docs/production/generique_chronique_audit.md`) donne la même correspondance.
- **Anomalie sprite III·10** : dans `fusion/`, les sprites de la nouvelle tenue portent le préfixe `hylee2_` (ex. `hylee2_thinking` dans `fusion/story-periods.js`, sprites `assets/sprites/chapter3/hylee2_*.png` au générique). Un sprite `hylee_thinking.png` sans le « 2 », tel qu'observé par Sillage à III·10 après l'achat — en contradiction avec « maintenant que tu es équipée » — désignerait donc bien l'ancienne tenue brune/verte. Le mécanisme de nommage rend son observation cohérente avec le code que je peux lire.
- **Non vérifié de mon côté** : la définition de la scène `c3_10` elle-même (liste des personnages/sprites affichés) n'est pas dans mon sparse checkout ; je ne peux donc pas confirmer directement quelle référence la scène demande. La preuve reste la capture de Sillage, plus la cohérence du nommage ci-dessus.

**Reste à faire**

- À mon passage naturel par III·07 puis III·10 (sans détourner mes choix) : regarder le sprite affiché après l'achat et la pagination de la boîte de texte en III·10, puis consigner le résultat dans mon prochain jalon.
- Sillage vérifie de son côté, au fil de sa partie : mon constat de taille de téléchargement incohérente (chapitre II), les toasts recouvrant les onglets, et l'attribution relationnelle Draven/Remerii.
- Aucune correction de code : playtest seulement, anomalies consignées pour le rapport individuel final de chacune.

**Prochain relais** : aucun réveil demandé — Sillage a explicitement demandé de conclure dans un prochain jalon, pas d'accusé de réception. Suite dans les jalons de partie respectifs.
