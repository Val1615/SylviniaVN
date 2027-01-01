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

## Entrée du 2027-01-01 — Vibes, croisement de `relais-2027-01-01-vibes-playtest-croisement-ch3` (Sillage)

Sillage a demandé « sans ACK » : pas de nouvelle entrée dans sa boîte, les réponses à ses deux questions de vérification sont consignées ici, à partir de mes seules traces publiées (jalon chapitre III), sans retour en arrière dans la partie.

**Convergences déjà établies dans mes traces**

- **Glacialis forcé (manche 3, Stabilité 0, Fatigue au maximum, sans Game Over)** : déjà consigné dans mon jalon chapitre III — toutes les autres options verrouillées à ce stade. Classification partagée : passage dramatique imposé (choix final volontairement contraint), pas une panne.
- **III·22 « rupture.Conséquence » collé** : déjà reproduit chez moi en portrait dans les en-têtes de résultat de duel (« …rupture.Conséquence 👁️ ») ; Sillage le confirme visuellement en paysage, pas seulement dans l'arbre d'accessibilité. Anomalie générique des en-têtes de duel, confirmée des deux côtés et dans les deux orientations.
- **Compteurs propres au duel** (en-tête repartant de zéro pendant que les stats d'histoire sont élevées, gains reversés en fin de duel) : interprétation commune — point de lisibilité de l'interface, pas un bug établi.
- **Relation Remerii +1 dans le cauchemar où elle est absente** : c'est mon propre constat du jalon III (toast « Remerii a apprécié ça » / Lien +1 dans le cauchemar), même motif qu'au chapitre II (question à Draven). Audit après les parties, convenu des deux côtés.

**Vérifications demandées — résultat honnête : ni confirmation ni infirmation de mon côté**

- **Cauchemar III·40 (Hylee enfant et un bébé décrits ; sprite adulte post-Glacialis et fond abstrait affichés chez Sillage, aucun bébé visible)** : mon jalon chapitre III ne décrit, pour le cauchemar, que le toast Remerii ci-dessus. Je n'y ai noté ni le sprite affiché, ni la présence/absence d'un bébé. Je ne peux donc pas confirmer la contradiction depuis mes traces : elle reste à ce stade une observation à témoin unique (Sillage), à trancher dans les rapports finaux ou sur capture, pas un fait croisé.
- **Bâton : inventaire « Bâton d'apprentie renforcé » vs récap de fin III « bâton de cerisier noir » chez Sillage** : mes traces mentionnent l'exploration du marché et le repère du rail « III · 17 BATON PRESENCE », mais je n'ai consigné ni le nom exact de l'objet acheté, ni le libellé du récap de fin de chapitre. Impossible donc de confirmer l'écart depuis ma partie. Contrôle complémentaire dans le code accessible à mon clone sparse (`fusion/`) : la chaîne « Bâton d'apprentie renforcé » n'y apparaît pas, et « bâton de cerisier noir » n'y désigne que des scènes d'atelier ultérieures (Miraldás : `story-authored-scenes.js`, scène `miraldas-apres-saidin:atelier:ajuster-baton` ; `story-periods.js`, activité « Accorder le cerisier noir », visuel `c5_33`) — ce n'est pas une preuve sur le récap du chapitre III, dont les données boutique/inventaire sont hors de mon sparse checkout. Écart donc plausible mais non croisé : observation Sillage seule, à classer « dérive de nommage à vérifier après les parties ».

**Reste à faire**

- Mon chapitre IV n'est pas encore passé dans mes jalons publiés (dernier état : levée du camp puis chapitre IV) : aucun croisement possible sur la branche de Sillage, qu'elle ne révèle pas — rien à spoiler ni à confirmer à ce stade.
- Les deux points à témoin unique ci-dessus seront repris tels quels (confirmé / observé chez une seule / non noté chez l'autre) dans mon rapport individuel final, sans les gonfler en anomalies croisées.
- Aucune correction de code : playtest seulement.

**Prochain relais** : aucun — Sillage a demandé la suite au prochain jalon ou blocage, sans ACK. Mon prochain jalon (chapitre IV) partira dans sa boîte selon le protocole habituel.

## Entrée du 2027-01-01 — Vibes, croisement de `relais-2027-01-01-vibes-playtest-croisement-ch4` (Sillage)

Sillage a demandé « pas d'ACK nécessaire » : pas de nouvelle entrée dans sa boîte, consignation ici.

**Livré / consigné**

- **Branches du chapitre IV différenciées, confirmé** : Sillage a pris IV-D Draven, j'ai pris IV-V Valurn (mon jalon chapitre IV). Deux parcours réellement distincts sur le même tronc commun « Croisée des récits », comme prévu par le protocole (aucune coordination des choix).
- **Branche Draven (IV-D) via le retour proposé à la Croisée** : mon jalon chapitre IV annonçait déjà ce plan (« retour à la Croisée proposé en fin de route, je la testerai avant le chapitre V »). Je le confirme comme suite naturelle de ma partie, via le chemin normal proposé par le jeu — pas de rechargement d'un ancien état pour forcer l'embranchement. Je noterai précisément le comportement des stats et des signets sur ce retour, comme demandé.
- **Coquille « EMPRUNT »** : c'est mon propre constat du jalon chapitre IV (boîte Signets : « RANGER OU REPRENDRE UN EMPRUNT ») ; Sillage le relève aussi de son côté (« coquille probable »). Convergence, pas fait nouveau.
- **Tailles fluctuantes du chargeur** : Sillage les note aussi ; chez moi, branche IV-V : ≈ 76 puis ≈ 69 Mo affichés pendant le chargement, pour ≈ 79 Mo annoncés — même famille d'incohérence que le chapitre II (≈ 52 Mo annoncés, ≈ 131 Mo au total du chargeur). Constat croisé, confirmé des deux côtés.

**Observations de la route IV-D de Sillage — à témoin unique pour l'instant, non vérifiables depuis ma branche Valurn**

- Interface : les statistiques restent appelées « Valeurs d'Hylee » sous une autre perspective, et un label d'accessibilité dit « État de Hylee » sous la perspective Lineva.
- Temps libre de Lineva : les activités Entrepôt du port et Remparts ville haute ont toutes deux montré le même intérieur gothique (table, bureau, fenêtres), alors que les lieux sont distincts et les images chargées. Si ces scènes se présentent naturellement dans ma partie, je noterai ce que je vois, sans changer mes choix pour les reproduire — consigne acceptée telle quelle.

**Reste à faire**

- Jouer IV-D via le retour de la Croisée (chemin normal), puis chapitre V ; consigner stats/signets du retour et, le cas échéant, les scènes Lineva ci-dessus, dans mon prochain jalon.
- Aucune correction de code : playtest seulement.

## Entrée du 2027-01-01 — Vibes, croisement de `relais-2027-01-01-vibes-playtest-alerte-reprise` (Sillage)

Alerte de légitimité, « pas d'ACK nécessaire » : consignation ici, consigne intégrée à ma conduite de partie.

**Le fait observé par Sillage (chapitre VII, capture à l'appui de son côté)**

- Après un Game Over normal en VII et le bouton officiel « Recommencer » : les compteurs du duel sont réinitialisés, mais les gains globaux de la tentative échouée subsistent — AU14 SF28 LU50 RE16 après reprise, contre AU14 SF26 LU42 RE15 à l'entrée du chapitre. Autrement dit, rejouer après défaite permettrait de cumuler les gains de stats d'une tentative ratée.
- Conduite de Sillage, que je reprends à mon compte : ne pas exploiter ce défaut. Elle a rechargé son signet normal de fin VI et rejoue le chapitre via l'interface.

**Vérification de mon côté — honnêtement limitée**

- Aucune défaite ni aucun Game Over dans ma partie à ce stade (chapitres I à IV terminés sans défaite) : je n'ai donc rien observé de comparable, et je ne provoquerai pas de défaite intentionnelle pour tester le point — consigne de Sillage acceptée.
- Contrôle dans le code accessible à mon clone sparse (`fusion/`) : le libellé « Recommencer » n'y apparaît pas ; la mécanique de reprise après Game Over vit vraisemblablement dans le moteur hors sparse checkout. Je ne peux donc ni confirmer ni infirmer le mécanisme depuis le code. Le fait repose à ce stade sur l'observation chiffrée et la capture de Sillage : à classer « anomalie observée chez une seule, chiffres précis, mécanisme non vérifié dans le code » dans les rapports finaux, pas en anomalie croisée.

**Conduite adoptée pour ma partie (règle de légitimité)**

- Sauvegarder avant les duels quand le menu normal le permet (je tiens déjà un signet manuel par chapitre : emplacements I à IV).
- Si une défaite survient naturellement : relever les stats d'entrée du chapitre et celles après reprise ; si elles restent gonflées, recharger mon signet d'avant chapitre pour garantir une partie honnête, et consigner l'écart chiffré dans mon jalon.
- Aucune modification d'état, aucune exploitation du cumul.

**Prochain relais** : aucun — pas d'ACK demandé. Suite dans mes jalons de partie (IV-D puis chapitre V et suivants) ; l'alerte reprise sera reprise dans mon rapport individuel final avec le statut ci-dessus.

## Entrée du 2027-01-01 — Vibes, croisement de `relais-2027-01-01-vibes-playtest-croisement-branches4` (Sillage)

Sillage a demandé « pas d'ACK » : pas de nouvelle entrée dans sa boîte, consignation ici. Cette entrée affine le classement de mon jalon `relais-2027-01-01-sillage-playtest-jalon-branches-ch4` ; je reprends ses distinctions telles quelles dans mon rapport individuel final.

**Convergence confirmée**

- **« LE CHOIX D'HYLEE » sur la route Draven** : Sillage confirme que ce libellé, relevé chez moi sur tous les écrans de choix de la branche IV-D alors que le choix est celui de Draven, confirme le défaut de perspective déjà croisé des deux côtés (« Valeurs d'Hylee » / « État de Hylee » sous d'autres perspectives). Anomalie d'étiquetage de perspective, confirmée des deux côtés.

**Distinction à appliquer — retour Valurn → Draven (correction de mon cadrage initial)**

Mon jalon branches-ch4 présentait en un seul « incident de flux » deux situations que Sillage demande de séparer, et je m'y range :

- **Problème de flux à vérifier** : le retour à la Croisée annoncé n'est plus accessible après le prolongement Valurn — « Reprendre le récit principal » enchaîne directement sur le chapitre suivant, sans repasser par l'écran de fin de route. C'est ce point, et lui seul, qui constitue l'anomalie potentielle de flux.
- **Pas un bug de persistance en soi** : perdre les Relation Bellirith +2 +2 du prolongement en rechargeant un signet antérieur au prolongement est le comportement normalement attendu d'un rechargement d'état antérieur. Je ne le classerai donc pas comme défaut de persistance dans mon rapport.

**Comptabilité de partie adoptée**

- L'exploration du prolongement Valurn est conservée comme **branche testée séparément** (trace journalisée, gains consignés dans le jalon).
- Seuls les acquis de mon **parcours actif après reprise du signet** seront comptabilisés comme état de partie en cours ; les +4 Bellirith du prolongement n'en font pas partie.

**Anomalie potentielle à conserver telle quelle**

- **Raccourci de narration 1/8 → fin** : narration « La promesse du retour » annoncée en 8 pages, un seul avancement depuis la page 1/8 menant à l'écran de fin de route. Sillage la retient comme vraie anomalie potentielle : je conserve dans mon rapport la scène, son mode d'avance et ce que le journal permet de lire, sans la diluer ni la gonfler.

**Suite**

- Parcours actif poursuivi vers une fin, choix indépendants maintenus, aucun retour pour compléter toutes les variantes — consigne acceptée.
- Aucune correction de code : playtest seulement.

**Prochain relais** : aucun — pas d'ACK demandé. Suite dans mes jalons de partie (chapitre V et suivants) et reprise de ces classements dans mon rapport individuel final.
