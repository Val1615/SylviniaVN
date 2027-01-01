# Sylvinia — rapport de playtest Sillage (Mode Histoire, v0.455)

**Date :** 1er janvier 2027 · **Build :** [version publique](https://val1615.github.io/SylviniaVN/) · **Résultat :** Tome I terminé, sauvegarde persistante et Ma Chronique débloquée.

## 1. Résumé et périmètre

Partie neuve, navigateur de bureau en 1363 × 936 environ, interface Astrale. Démarrage vers 19h21, générique atteint vers 21h43. Aucun mode développeur, aucune injection de données, aucun saut de chapitre. Le jeu ouvre directement le chapitre I sur un résumé « Après l'introduction » : aucun prologue narratif séparé n'a été proposé. Dix activités facultatives jouées, choix indépendants de Vibes. Vitesse de texte réglée à 100 après II via les options normales. Une seule assistance humaine : Valentin a passé le QTE de canalisation extrêmement bref au XVIII après cinq tentatives infructueuses à cause du pilotage distant. Les sceaux suivants, le combat et l'épilogue ont été achevés par Sillage.

Le Tome I est effectivement terminé. L'incident de récupération du navigateur après la deuxième musique du générique empêche d'attester la totalité des dernières secondes visuelles ; la sauvegarde et Ma Chronique ont toutefois été vérifiées dans le navigateur restauré. Ce n'est pas une panne du jeu avérée. Les musiques ont été contrôlées **techniquement** (fichier réellement actif, lecteur prêt, non muet, temps de lecture avançant), pas écoutées à l'oreille. Il faut écouter en jeu pour valider mixage, paroles et raccords.

## 2. Bilan chiffré final

| Indicateur | Sillage — fin du Tome I | Vibes — fin VII |
|---|---:|---:|
| Audace | 16 | 20 |
| Sang-froid | 42 | 16 |
| Lucidité | 85 | 55 |
| Résonance | 33 | 34 |
| Regard/Lien Remerii | 40 (affiché 40/30) | 43/30 |
| Objets | 4 | 6 |
| Fragments Némésis | 10/12 | 8/12 |
| Souvenirs marquants (Progression) | 34 | non consolidé |
| Chapitres traversés (générique) | 19 | I–VII uniquement |
| Choix (générique) | 92 | pas de compteur final comparable |

Générique : 59 souvenirs gardés, 64 entrées au Codex, trait dominant Lucidité. Progression : 34 souvenirs marquants ; Codex global 405/720, menu 20/23 chapitres. Ma Chronique : 19 chapitres, 151 rubriques, I–XVIII + « Ils se souviendront » (13 rubriques). Ces compteurs ne désignent pas nécessairement les mêmes catégories : préciser leur libellé et vérifier le calcul. Inventaire final : Jeton impérial, Bâton d'apprentie renforcé, Éclat chronal de Saidin, Cristal de navigation.

Vibes a volontairement emprunté les deux branches de IV, avec rechargement normal d'un signet avant le prolongement pour prendre l'autre branche. Son parcours est **partiel** et ses chiffres ne peuvent donc pas être comparés comme s'il s'agissait de deux fins. [Lire son rapport individuel au commit du test](https://github.com/Val1615/SylviniaVN/blob/f2325c632a817a58dd898e0c4bab2d83814fc174/notes-dev/playtest-vibes-rapport-final.md).

## 3. Journal des décisions, souvenirs et progression Sillage

AU = Audace ; SF = Sang-froid ; LU = Lucidité ; RÉ = Résonance. Valeurs à la fin de chaque chapitre, avant les haltes suivantes.

| Étape | AU | SF | LU | RÉ | Souvenirs | Némésis |
|---|---:|---:|---:|---:|---:|---:|
| I | 0 | 1 | 13 | 0 | 0 | 1/12 |
| II | 3 | 4 | 20 | 3 | 0 | 2/12 |
| III | 9 | 14 | 29 | 11 | 2 | 3/12 |
| IV-D | 12 | 16 | 32 | 11 | — | — |
| V | 13 | 22 | 38 | 14 | 10 | 5/12 |
| VI | 14 | 26 | 42 | 15 | 16 | 6/12 |
| VII (victoire propre) | 14 | 28 | 50 | 16 | 17 | 7/12 |
| VIII | 14 | 30 | 56 | 16 | 18 | 9/12 |
| IX | 14 | 33 | 61 | 18 | 21 | 9/12 |
| X-I | 14 | 34 | 67 | 19 | 25 | 10/12 |
| XI-I | 14 | 36 | 79 | 21 | 26 | 10/12 |
| XII-I | 14 | 38 | 79 | 27 | 29 | 10/12 |
| XIII-I | 15 | 41 | 79 | 32 | 30 | 10/12 |
| XIV | 16 | 42 | 82 | 32 | 32 | 10/12 |
| XV | 16 | 42 | 85 | 33 | 34 | 10/12 |
| XVI–XIX | 16 | 42 | 85 | 33 | 34 | 10/12 |

### I–III : apprentissage, halte et Al'Gratal

- I : prudence et observation des mains de Remerii, recherche de la faille sous sa sévérité ; duel d'entraînement 5/5, stabilité 10/10, fatigue 0/10, lecture 5/5, aucun avertissement. Jeton impérial, Regard 5/30, journal 41 pages.
- Halte avant Al'Gratal : demander à Remerii si elle voit réellement Hylee comme son apprentie (LU+1, relation+2), puis ce qu'elle redoute (+2 relation). Total relation 11 (affection 7, confiance 4). Paquetages débloqués, scènes déjà vécues désactivées. Les deux activités sont rappelées au début de II.
- II : écouter les explications des baies, dire la peur sans lui obéir, attendre le gardien, audace mesurée face à Iriana et questionner Forthaven. 11 choix. Signet fin II page 3/3 rechargé normalement : page et valeurs exactement restaurées ; passer par Menu → Progression → Retour revient en revanche à la première sous-page.
- Halte Al'Gratal : refuser la fausse politesse au marché ; écouter les réserves d'Iriana (+5 pièces) ; confidence débloquée en gagnant sa confiance. Relation Remerii 20 (15+5), Iriana 4 (0+4), valeurs AU4 SF5 LU20 RÉ3. Les deux activités Iriana sont rappelées au début de III.
- III : présentation du jeton, achat du bâton d'apprentie renforcé (branche classique, sans bonus de résonance), seuils robe/bâton/nécessaire effectivement bloquants. Duel des Ombres : dégâts imposés et seul Glacialis Absoluta accessible à la troisième manche, résultat narratif forcé assumé. Pas de Game Over. Deux options stratégiques réellement débloquées ; souvenirs de maîtrise du test et de patience face au secret de Remerii (Regard 24/30). Après Glacialis, mèche blanche et nouvelle tenue bien présentes dans les scènes du présent.

### IV–VI : Draven, Lineva, Saidin, Remerii

- Halte avant Mir'Aldas : distinguer cauchemar et avertissement, dire à Remerii qu'elle n'a pas à être infaillible. Relation 34 (26+8). IV-D choisi à la Croisée : parole de père à Lineva, lui rendre son droit de refuser, promettre le retour des soldats. Les options AU18/SF18 restent fermées. Branche Valurn non jouée par Sillage ; couverte par Vibes.
- Forthaven dans la peau de Lineva : ouvrir les sacs suspects (2 provisions), envoyer la garde malade à l'infirmerie. Ces activités reparaissent dans la narration de V.
- V : admirer Mir'Aldas, graver le reflet dans sa mémoire (option stratégique), demander la portée du paradoxe. Cadran : 6/6 au premier essai, zéro fracture ; Saidin rejoint la quête. Éclat chronal de Saidin, dix souvenirs (promesse de Draven, reflet, question fondatrice, fil d'or, maîtrise et patience, réactions à la lucidité). Regard 29/30.
- VI : laisser des portes de sortie à Remerii, lire entre les silences, se taire auprès d'elle. Cristal de navigation ; 16 souvenirs, notamment première tartelette, cape, ciel pourpre, silence à son épaule. Regard 35/30. Temps libre V et VI non joué par Sillage pour poursuivre le fil (Vibes le couvre).

### VII–IX : Naïah, Kuahn’Nabad et entrée dans l'intrigue suivante

- VII : choix d'écoute de Naïah et réponses mentales réussies, pacte du premier duel 11, santé 3/3. Premier Game Over au deuxième duel à cause de la latence des sceaux. Recommencer VII conserve illicitement les valeurs gagnées ; rechargement **du signet officiel fin VI** (AU14 SF26 LU42 RÉ15), mêmes décisions rejouées. Deux chaînes défensives sur trois réussies, 2/3 santé, pacte affiché 21/15, pacte conclu. Souvenir du jeu partagé avec Naïah. Aucun bénéfice issu de l'échec conservé.
- VIII : prudence face au conseiller, chercher l'information derrière son théâtre ; souvenir du masque violet. Le chapitre débloque prématurément le fragment IX, puis IX ne change pas le compteur.
- IX : demander garanties concrètes, apaiser les soldats (SF30 requis, satisfait), lire la peur derrière le rire de Naïah, observer les runes. Capture **scénarisée**, pas une défaite. Souvenirs : Naïah réelle, calme dans la brume, visage d'Alamma. Regard 40.

### X–XIV : branche Iriana

- X : choix explicite de suivre Iriana, pas la route groupe. Interroger extraction des âmes et équilibre, observer le peuple plutôt que la souveraine. Seuil LU40 effectivement franchi ; souvenir nuance à propos d'Amanea, âmes arrachées, premier regard et peuple d'Akuhn’Nabad.
- XI : observer cartes, interroger le piano, reconnaître le morceau. Le souvenir de X ouvre réellement un choix stratégique (+4 LU +2 RÉ), Amanea respecte la lucidité d'Iriana. Le carnet Némésis est annoncé lisible, mais reste illisible avant XII.
- XII : ancrage et souvenir avant jugement. Duel fratricide 12 manches, six chaînes QTE réussies/six ratées du fait du pilotage ; choix prudents, stabilité finale 1/5, clarté +4, route « Après la lumière · Clarté ». Pas de Game Over. Némésis devient lisible à la fin de XII, souvenirs piano et coffret apparaissent. Souvenir Allenna annoncé, acquis seulement au XIII.
- XIII : recevoir les deux sœurs et leur deuil, reposer le vestige du piano, reconnaître une victime et une menace à la fois, partir sans imposer dernière parole. 30 souvenirs ; deux annoncés mais présents seulement au XIV. Suspect musical : piste instrumentale de XI pendant le chant de XIII.
- XIV : récit factuel, refus intérieur de normaliser l'exécution, renvoyer les manipulations de Valurn ; route Iriana/Valurn dénouée automatiquement selon chemin atteint. L'étiquette de fin confirme la scène obtenue. Deux souvenirs XIII ajoutés (chanson et trahison) ; références à un bal non vu sur cette branche à vérifier.

### XV–XIX : guerre et finale

- Nuit avant l'offensive : « Préparer ce qui arrive après le premier choc » avec Draven, comparer avec ce que Hylee sait (+LU1/Draven+2), préparation des voies de repli enregistrée et citée en XV001. Malgré cela l'option correspondante XV est verrouillée ; autre option légitime « Ralentir jusqu'à Draven » choisie.
- XV : geler le sol plutôt que viser Remerii, reconnaître le sourire-armure de Naïah, ralentir avec Draven. 34 souvenirs et AU16 SF42 LU85 RÉ33, choix de l'aide future effectivement tracé.
- XVI : guider le soldat derrière le mur via le conseil de Draven, s'ancrer sur la voix de Remerii et le collier ; conséquence visible, soldat sauvé. Deux décisions, long passage linéaire.
- XVII : observer Démendras et croire à la promesse de Remerii. Duel Valurn/Amanea : premier échec de timing, bouton officiel Réessayer retourne posture/garde 10/10 et garde les valeurs d'histoire inchangées ; deuxième essai gagné, garde 0/10, posture 4/10, « Il a tenu ». Défaite narrative prévue ensuite, pas un Game Over.
- XVIII : point de vue Draven choisi ; reculer vers la grotte, fierté envers Lineva, reculer en combattant. Survie du passage jouable réussie, mort canonique ensuite. Rempart, main tendue à Remerii. Canalisation « La laisser venir » échouée cinq fois par latence ; l'autre choix ramène au même écran. Valentin passe uniquement ce sceau sur le même navigateur ; Sillage reprend les quatre actions suivantes, choisit de repousser Bhaal, pression 0/10, Blizzard 4/10, Flux0. Signet après victoire 21h38. Épilogue XIX/générique, puis sauvegarde persistante et Ma Chronique vérifiée. Aucune bifurcation alternative testée au final.

## 4. Fiches d'anomalies — à vérifier puis corriger, pas d'édition réalisée

**Priorité P1 : intégrité du parcours, absence d'un média ou contradiction importante.** P2 : lisibilité/continuité et fonctionnalités ; P3 : polish rédactionnel/ergonomique. « Confirmé » désigne ce qui est visible et mesuré lors de la partie, pas une cause de code déjà démontrée. Les vérifications ultérieures doivent isoler la variable, sur une sauvegarde de test et jamais celle du joueur.

| ID | Priorité | Localisation et reproduction | Constat et résultat attendu |
|---|---|---|---|
| S01 | P1 confirmé deux fois | VII : partir d'un signet avant chapitre, Game Over au duel II, bouton « Recommencer le Chapitre VII ». | AU14 SF26 LU42 RÉ15 à l'entrée, AU14 SF28 LU50 RÉ16 après échec et recommencement. Pacte seul remis à 0. Vibes confirme également LU48 → 53 puis55. Attendu : restaurer l'état d'entrée intégral ou ne reprendre le duel qu'avec un snapshot propre. Contre-tests : V fonctionne côté Vibes, XVII réessai fonctionne côté Sillage. |
| S02 | P1 confirmé | XV007 « La machine d’Ellion », deux pages. | L'image visible pointe vers /SylviniaVN/undefined et naturalWidth=0. Corriger référence/fallback ; vérifier les deux pages et les transitions. |
| S03 | P1 à vérifier | XIV nuit avant offensive, Cour des casernes → Préparer ce qui arrive après le premier choc → Comparer avec ce que Hylee sait ; puis XV scène de marche. | Conséquence enregistrée +LU1/Draven+2, XV001 rappelle les voies de repli, mais « Rappeler à Draven les voies de repli tracées cette nuit » reste verrouillée sans condition claire. Vérifier flag et éventuel prérequis, expliquer le verrou si intention. |
| S04 | P1 audio technique | XIV004, Conseil de Guerre puis confrontation jusqu'à XIV i019, route Iriana. | chapter14/entree_iriana.mp3 readyState0, paused=true, currentTime0. Aucun autre audio actif pendant ces scènes échantillonnées ; aller_au_diable.mp3 actif ensuite. Déterminer si chemin/ciblage invalide, pause involontaire ou silence voulu, et écouter la transition. |
| S05 | P1 audio technique | XIII020–032 chant « Ce que nous aurions pu être ». | Seulement chapter11/la_complainte_imperiale_instru.mp3 active pendant couplets/chorus/final. Vérifier la chanson attendue et le lien avec souvenir « Le monstre que tu as créé » au XIV. Ne pas confondre fichier actif et audition réelle. |
| S06 | P2 confirmé | III07 image devant miroir puis III10 achat bâton. | Robe bleue/cape noire sur image clé puis hylee_thinking.png affiche ancienne tenue brune/verte après achat. Ajuster variante de sprite, préserver les modifications post-Glacialis. |
| S07 | P2 confirmé visuel, intention à vérifier | III39–40 cauchemar. | Hylee décrite enfant avec bébé, sprite adulte post-Glacialis ; fond abstrait, aucun bébé visible. Vérifier si subjectif volontaire ou illustration/sprite incorrect. |
| S08 | P2 confirmé | IV-D, temps libre Forthaven/Lineva : Entrepôt du port et Remparts ville haute ; XIV Cour des casernes. | Les trois lieux affichent la salle gothique intérieure type table/bureau/fenêtres, incompatible avec descriptions de port/remparts/cour. Images chargées, possible fallback plutôt que fichier absent. |
| S09 | P2 confirmé | XII007 page 3, avant transformation XII012. | Tia porte armure d'or alors que texte dit blanche, fluide, sans armure. Vérifier modèle pré/post transformation ; XII038 Allenna décrite petite enfant mais image paraît grande adolescente/adulte (appréciation subjective à confronter à la référence). |
| S10 | P2 confirmé | VIII01 et fin VIII/IX, carnet Némésis. | VIII affiche « Chapitre IX » et crédit du fragment IX à fin VIII (9/12) ; IX achevé reste 9/12. Introduction toujours verrouillée alors que Nouvelle chronique commence après l'introduction. Contrôler ordre des flags/chapitres et accès prologue. |
| S11 | P2 confirmé | Fin XI-I → Carnet Némésis, puis fin XII-I ; mêmes retours Progression pour annonces de souvenirs. | XI annonce fragments lisibles mais I/X « illisible » même au clic ; XII les rend effectivement lisibles. Piano/coffret XI arrivent XII, Allenna XII arrive XIII, chanson/sentence XIII arrivent XIV. Vérifier si intention unlock chapitre suivant ; aligner annonces/compteurs. |
| S12 | P2 confirmé | Cadran V manche 6 et XIII-I choix stratégique. | V choix IV verrouillé « Lucidité 37/10 » (Vibes 43/10). XIII « Je voulais que tu sois un monstre » verrouillé LU42 avec LU79. Si condition masquée réelle, l'afficher ; sinon réparer condition. |
| S13 | P2 confirmé | III fin chapitre, inventaire. | Récap « bâton de cerisier noir » alors que choix branche classique a donné Bâton d'apprentie renforcé sans bonus. Robe/grimoire absents inventaire (éventuellement non gamifiés). Adapter texte récap aux objets obtenus. |
| S14 | P2 confirmé | VI/IX/XIX Progression classique, VII duel Naïah. | Regard 35/30 jusqu'à40/30 (Vibes 43/30), Pacte21/15 ; gain annoncé PN+1 peut donner +2 effectifs (Vibes). Déterminer si plafond visuel vs gameplay et aligner gains/limites. |
| S15 | P2 confirmé | V Cadran trois sprites, III10/III22, V questions et duel timer. | Saidin énorme centre recouvre deux visages. Le texte coupé nécessite scroll, chrono 30s déjà actif. Vibes confirme narration/Continuer recouverts en portrait. Ajuster composition, pagination et lecture des questions avant chrono, sans rebalancer arbitrairement. |
| S16 | P2 confirmé deux côtés | Duels I/III/V/VII, portrait et paysage. | Concaténations « rupture.Conséquence », « Glacialis Absoluta.Conséquence », « anticipationRéaction de Remerii », HUD sans espaces ; toasts recouvrent des onglets en portrait. Vérifier défilement, bandeau, accessibilité et taille des composants. |
| S17 | P2 confirmé | Navigation plein écran 1363×936 et portrait, Signets, Némésis, Progression. | Menu/titres tronqués (« COUPER LA MUSIQ… », « CHRONIQU… », lieu « Campement de la for… »), scroll horizontal superflu. Menu→Progression→Retour rembobine sous-page 3/3 à 1/3 sans perte de stats (signet Restaure OK). Vérifier mise en page et position de lecture. |
| S18 | P2 confirmé Vibes | VII, Signets ouvert pendant une manche chronométrée. | Le minuteur continue et fait perdre une manche. Ne pas entraîner une expiration involontaire pendant un écran de sauvegarde ; décision de design sur pause ou refus de sauvegarder en QTE. |
| S19 | P2 confirmé | Perspectives IV Draven/Lineva, VII Valurn, X–XIV Iriana. | Labels « LE CHOIX D'HYLEE », « État de Hylee », « La riposte d’Hylee » alors qu'autre personnage. Certaines valeurs globales d'Hylee augmentent lors du choix Draven : vérifier si global volontaire et clarifier. Vibes relève attribution de lien à Remerii absente au cauchemar III ; distinguer récompense globale de réaction narrative. |
| S20 | P2 confirmé, design à clarifier | XVIII choix du dragon, jauges. | Flux1 alors options coûtent plus que ressource ; coût annoncé -5, Flux descend à0 (coût effectif -1). Jauges changent transitoirement entre vues Valurn/Hylee ; clarifier sous-jauges, coûts et verrouillage attendu. |
| S21 | P2 limite outil + accessibilité | VII chaînes QTE ; XVII Valurn/Amanea 1,4–2 s ; XVIII canalisation 2,2 s avec fenêtre d'activation <1 s observée. | Franchissables par humain, pas un blocage humain établi. Sillage réussi VII/ XVII après reprise, aide unique XVIII ; Vibes assistée VII. Étudier réglage accessibilité QTE distinct, délai réel et entrées sur appareil lent ; conserver difficulté standard actuelle, ne pas changer les combats sans preuve. |
| S22 | P3 inquiétude continuité | VI tartelette, XIV références au bal, XVI introduction au combat, XI024 parenté Eladri. | VI Hylee sans argent malgré 5 pièces temps libre (si monnaie commune) ; XIV bal précédent non joué sur route Iriana (peut être hors champ) ; XVI « jamais combattu » malgré duels (nuancer guerre) ; Eladri mère de Tia/Amanea appelée grand-mère d'Iriana, vérifier généalogie canon. |
| S23 | P3 confirmé | X06b 3–4, X–XIV boutons, Signets et rail. | Phrase coupée « le contour de ses paupières marqués » / page « par d’anciennes cicatrice. », brüle, ames, XI « à cordées », « épée Damoclès », code XI_I/XII_I et « Chapitre XIV · Chapitre XIV » visibles, « EMPRUNT », The Unborn, codes de debug dans rail Vibes. Relecture ciblée. |
| S24 | P3 cohérence/UX | Progression V, bilan fin, chargement, Signets. | Souvenir du reflet spoile explicitement « à la fin du Tome 1 ». 6 emplacements manuels seulement, pas d'export Histoire constaté par Vibes. Les tailles annonces/chargeurs varient, aperçus VI différents du texte servi, certains clics téléchargement semblent non aboutis alors chapitre s'ouvre. Compteurs de fin à expliciter (section 2). |
| S25 | P3 audio à écouter | XVI après combat jusqu'au deuil de Draven. | c7_rencontre_naiah.mp3 reste active ; cohérence émotionnelle à contrôler plutôt que conclure erreur de déclenchement. |
| S26 | P3 exploration | Halte I, temps libre et branche IV-V. | Décor feu/paquetages réutilise chemin sans objets ; Vibes relève panneau Lieux replié hors écran et description doublée. Retour à Croisée possible avant prolongement Valurn mais ne l'est plus après « Reprendre le récit principal » ; restaurer un ancien signet perd normalement les gains ultérieurs, ce n'est pas en soi une corruption. Vibes observe page IV-D « La promesse du retour » 1/8 → fin et écran d'échec 1/3 → 3/3, à reproduire avec mode de lecture. |

## 5. Contrôles audiovisuels positifs

- I–III : sprites Hylee/Remerii/Iriana/Draven/Valurn et keyframes Gardien, cristal, entraînement, miroir, Glacialis chargés ; musiques de chapitre actives, pas d'image définitivement manquante sur les échantillons.
- V : Cadran techniquement entendu comme **lecteur actif**, c5_saidin_duel.mp3, retour au thème puis musique de fin. VI : c6_la_cite_des_mages_miraldas et c6_une_nuit_entre_deux_etoiles actives. VII : rencontre Naïah, les deux pistes de duel et images clés actives. 
- XI : La Complainte impériale instrumental puis chant et vidéo piano_iriana_sd.mp4 effectivement joués techniquement. La vidéo SD est moins nette que les illustrations, pas un échec.
- XII : vidéos c12i_005_arrivee_fresque/c12i_006_coupe_brule, musiques Confrontation_Fratricide puis une_glace_a_jamais_brisee actives.
- XVII : theme_sylvinia_trailer_edit.mp3 à l'assaut, amanea_final_destination.mp3 à la moisson. La vidéo amanea_metamorphose.mp4 (66,92 s) se termine sans Passer, audio mp3 mis en pause pendant la vidéo puis repris. Images clés de confrontation et transformation chargées.
- XVIII : storm_without_you puis draven_pere_fille sur passage Draven ; ensemble.mp3 sur arrivée Bhaal/dragon, souvenir source reprend c6_une_nuit_entre_deux_etoiles puis retour ensemble. « Ne me laisse pas » utilise storm_without_you. Épilogue : catacombes puis une_nuit_sous_ton_etoile_soft. Générique : generique_tome1.mp3 219,8 s et generique_tome1_suite.mp3 238,36 s joués jusqu'à leurs durées, vidéo V01 forêt humaine active mutée ; superposition brève du menu à la transition et vidéo de menu active en parallèle à contrôler. Pas de saut volontaire du générique. 
- Ces vérifications portent sur source/état du média rendu, pas sur l'écoute humaine des morceaux, du volume ou des raccords.

## 6. Recommandations de gameplay et couverture

Les points forts sont l'identité des choix (branches expressives avec dialogues spécifiques ; choix différés reconnus par des scènes ultérieures), le système de confiance des haltes, les vrais seuils stratégiques d'équipement/duels, les conséquences physiques persistantes après Glacialis, la mise en scène visuelle de la finale et Ma Chronique. Le parcours de Lucidité fonctionne réellement, notamment bonus Amanea au XI, et les effets des activités sont lisibles dans les scènes suivantes. Ne pas convertir chaque choix expressif en bonus artificiel. Examiner les promesses non tenues, notamment S03, les défauts de perspective et de progression. Les longues sections XVI–XVII donnent du poids dramatique, mais deux décisions sur XVI et une grande linéarité justifient un examen de rythme plutôt qu'ajout systématique de choix.

**Ordre recommandé :** S01 d'abord (intégrité sauvegarde), S02 et S03 (média/conséquence), S04–S05 audio ; ensuite S06–S17 (visuels, compteurs, HUD, choix), S18–S21 (duels et accessibilité), puis polish/continuité. Faire reproduire le défaut sur le build public avant un changement ; privilégier un test ciblé et comparer après. Ne pas assimiler chaque différence narrative à un défaut, ni confondre l'échec de pilotage d'un agent avec une difficulté réellement injuste pour un joueur.

**Limites :** pas de couverture exhaustive de toutes les routes, pas de prologue interactif distinct accessible dans ce départ, pas de branche X-groupe, pas de Valurn IV dans Sillage (Vibes l'a jouée), certaines haltes non suivies, aucun test du Studio ou Chroniques Alternatives, pas d'audition des OST. Toutes les conclusions sur les scènes hors chemin doivent être vérifiées séparément. Version publique v0.455, aucune modification du jeu ou des workflows effectuée dans cette expérience. Fin du parcours et sauvegarde attestées, assistance humaine explicitement limitée à un QTE.
