# Bellirith × Valurn · voie D « La troisième chaise reste » (v0.455)

Seule voie où Bellirith, Valurn et vous restez ensemble. Aucun rapprochement intime direct
entre Bellirith et Valurn. La Bible (§11.5, §11.7, §41, §52) fixe leurs voix et leur passif ;
la soirée de l’Athanor (Tome II) guide les réparties, sans transposer les actes, les révélations ou les souvenirs d’Iriana.

## Déblocage (`src/bellirith-valurn-voie-d.ts`)

Trois conditions, toutes nécessaires. Le choix D apparaît dans « Après la dernière gorgée »
(cross-bv-04) à côté des autres issues, jamais lancé d’office.

1. **Les deux voies individuelles ouvertes** : critères A et B réutilisés tels quels
   (`bvPathOpen`) : Bellirith étape ≥ 3, désir ≥ 20, tenue tête ; Valurn étape ≥ 3, désir ≥ 20, confiance ≥ 20.
2. **La partie s’est emballée avec chacun des deux** :
   - partie terminée, style `equilibre` ou `double-provocateur` ;
   - dernier mouvement = le dernier tiers des tours joués (au moins 3 tours), donc valable quel que soit le nombre de tours ;
   - pour Bellirith comme pour Valurn, dans ce mouvement : au moins une provocation de votre part vers lui ou elle,
     au moins une riposte vers vous, et au moins 3 échanges en tout (provocations + ripostes + réactions :
     il ou elle boit sur votre affirmation, ou vous reconnaissez / buvez sur la sienne) ;
   - vous n’avez pas décroché (au moins une provocation, et pas toutes vos réponses esquivées).
   Un spectateur, ou un convive avec qui rien ne s’est joué à la fin, ferme D.
3. **Ivresse par convive, dans une plage** (jamais la somme de la table) :
   - plancher : chacun au moins « gris » sur son propre barème (`bvIvresseSeuils`, déjà proportionné à la version abrégée) ;
   - plafond : verres par tour joué, ≤ 1 pour vous, ≤ 2,2 pour Bellirith et pour Valurn. Au-delà, la soirée a tourné à la beuverie.

### Pourquoi ces seuils

Simulation (80 parties par stratégie et par format, toutes réponses reconnues sauf « Tout esquiver ») :

| Format | Double provocation | Provocation tardive | Sage | Bellirith seule | Tout esquiver |
|---|---|---|---|---|---|
| Complète | 49/80 | 0/80 | 0 | 0 | 2/80 |
| Abrégée | 63/80 | 16/80 | 0 | 0 | 0 |

- Les PNJ boivent bien au-delà du maximum de la jauge (complète : Bellirith 20 à 35 verres, Valurn 26 à 39),
  donc la jauge ne peut pas servir de plafond. Le rythme par tour est stable entre les deux formats :
  Bellirith ≈ 1,45 verre par tour, Valurn ≈ 1,75 (complète) à 2,0 (abrégée), p90 ≈ 2,2 ; vous ≈ 0,8 en reconnaissant tout, p90 = 1,0.
- Plafond PNJ à 2,2 : ferme environ 5 à 10 % des parties qui déborderaient sinon. Plafond joueur à 1 : vous ne pouvez
  le dépasser qu’en buvant à presque chaque affirmation.
- Le plancher « gris » exige que vous ayez bu : une partie où vous niez tout ne vous désinhibe pas assez.

## Écriture

- **Relance** : la dernière provocation réellement jouée revient dans l’échange. Les trois ont bu ; le verre confondu, la mauvaise addition et la réponse trop franche le montrent.
- **Choix avant l’accord** : se rapprocher de la personne principale, des deux, ou en rester là. Le choix reste local à la scène.
- **Accord** : chacun dit qu’il reste ; « une seconde » arrête tout.
- **Homme** : Bellirith au centre dans les deux versions ; rapprochement réciproque joueur-Valurn dans la version bi seulement.
- **Femme** : Valurn prend l’initiative auprès des deux ; rapprochement réciproque joueuse-Bellirith dans la version bi seulement.
- **Vous perdez le fil** (séquences 1 à 3), puis **vous reprenez la main** : leur rendre la pareille, ralentir,
  « Une seconde » (tout s’arrête, vous décidez de reprendre ou d’en rester là), ou arrêter.
- **Vous imposez votre cadence** (séquences 4 à 6, jouées au jeu de rythme en Explicite et Suggestif).
- **Retombée** (7 et 8) : silence, souffles, répartie qui revient.
- **Fondu au noir** : l’approche, le choix de rapprochement et l’accord, puis l’ellipse ; pas de choix de cadence ni de jeu.
- **Interruption** : jamais racontée comme si elle avait continué (Journal « interrompue », lendemains adaptés).
- **Lendemains** : interrogés séparément, chacun soutient que l’autre a perdu contenance le premier.
- Brûlure de Valurn : une seule mention neutre, flanc gauche, sans origine.

## Texte Explicite dédié (Sésha, 7 décembre 2026, réécrit le même jour)

Fichier : `src/bellirith-valurn-intimacy-d-explicite.ts`, branché par `buildD` (`bellirith-valurn-intimacy-d.ts`).
Tendre, Suggestif et Fondu au noir gardent leurs huit séquences et leurs trois plans, inchangés.

### Règle locale à la voie D (consigne directe de Valentin, 7 décembre 2026)

Bellirith et Valurn sont des démons, demi-frère et demi-sœur par leur père seulement ; ils n’ont pas notre conception
de la famille et sont parfaitement ouverts à des rapports entre eux. En Explicite, **dans les quatre variantes, quelle
que soit l’orientation du joueur**, ils ont des rapports entre eux (bouche, langue, mains, pénétration), intégrés au trio
à côté de ceux qu’ils ont avec vous. L’ancienne règle « ils ne se touchent jamais, Valurn simple témoin » est abandonnée
pour ce texte. L’orientation ne règle que vos propres rapports : en hétéro, vous ne touchez intimement que la personne du
sexe opposé (contrôle BVD08). Voies A, B et C : inchangées.

- **Douze temps par variante**, quatre variantes, tous inédits : rien n’est repris du Suggestif, d’une autre variante ni des
  voies A, B et C (contrôle BVD08). Environ 110 à 170 mots par temps pendant les actes.
- Rotation des acteurs : Bellirith, Valurn et vous menez chacun au moins un acte principal ; celui qui agit s’anime.
- Le dévoilement de Valurn (`VALURN_REVEAL`, seule mention de la brûlure) reste ajouté en tête du deuxième temps.
- Le désir de Bellirith naît de vos refus et de vos reprises en main (« Non », « C’est moi qui décide »).
- En jeu, personne ne justifie leur relation : la complicité se lit dans les gestes, sans commentaire (consigne de Valentin, 7 décembre 2026). Les répliques de justification (« Demi-frère… par notre père seulement… chez nous… ») ont été retirées là où elles apparaissaient (homme hétéro, femme hétéro, femme bi).

| Index | Identifiant | Rôle |
|---|---|---|
| 0 | `x01-approche` | fil |
| 1 | `x02-devoilement` | fil (dévoilement, `revealChapter`) |
| 2 | `x03-vertige` | fil, puis choix « Reprendre la main » (`choiceAfter` = 2) |
| 3 à 8 | `x04-premier-acte` … `x09-sommet` | six actes joués (jeu de rythme) |
| 9 | `x10-souffles` | retombée, reprise du texte après une partie (Valurn yeux fermés) |
| 10 | `x11-repartie` | retombée |
| 11 | `x12-carafe` | retombée, dernière gorgée |

## Jeu de rythme (`bellirith-valurn`, route `bv-d`)

### Explicite : le rythme suit le rapport (raccord fait par Sésha, 7 décembre 2026)

Consigne de Valentin : le jeu suit le rapport sexuel, pas la musique. Fichier `src/bellirith-valurn-rhythm-d.ts`
(`BV_D_ACTS`) ; construction dans `buildRhythmKit` (`rhythm-anchors.ts`, `bvDShapeActs`) ; mise en scène dans
`bellirith-valurn-ui-d.tsx` et `bellirith-valurn.css`.

- Six phases, une par acte écrit (index 3 à 8), reprise du texte à l’index 9. Chaque acte dit **qui fait quoi à qui**
  (acte principal et, souvent, un acte simultané), son tempo, un éventuel arrêt au bord ou une première vague (relais).
- Motif de notes par geste (`bvDActMotif`) : coups de rein (lent : deux longues poussées et un appui au fond ; moyen :
  trois coups et une pause au fond ; vif : coups serrés), chevauchée (descente, remontée vive, roulis), coups de langue
  (deux petits coups vifs, un appuyé, une longue caresse tenue), va-et-vient de la bouche (descente tenue puis
  va-et-vient), caresses (traction, tour du poignet). Tempos propres au geste (60 à 96 coups/min), montée finale jusqu’à
  136 au sommet, petite montée et tenue sur une première vague, silence de trois temps sur un arrêt au bord écrit.
- Signatures : ◆ sur les notes où Bellirith agit, ● où Valurn agit, note simple quand c’est vous ; la dernière note de
  chaque tour revient à l’acte simultané. Le libellé de phase et un bandeau discret au-dessus des sprites l’écrivent
  en clair (« ● Valurn → ◆ Bellirith · coups de rein »).
- Sprites (PNG existants, aucun asset touché) : entre eux, Bellirith et Valurn se rapprochent au centre (celui qui agit
  avec la bouche ou la langue se baisse, celui qui donne les coups de rein se place derrière) ; vers vous, celui qui agit
  vient au premier plan ; par vous, celui qui reçoit vient au centre ; l’acte simultané reste proche, le troisième se met
  en retrait. À chaque note réussie, le geste part de celui qui agit vers sa cible (variables de secousse du jeu), et une
  respiration discrète suit le tempo de l’acte (désactivée si le système demande moins d’animations ; la préférence
  « Secousses » coupe le mouvement aux notes).
- Aucun leurre ; les seuls silences sont les arrêts au bord écrits (les toucher ne coûte qu’un peu d’élan, jamais de relation).

| Variante | Index 3 | 4 | 5 | 6 | 7 | 8 (sommet) |
|---|---|---|---|---|---|---|
| Homme hétéro | ◆ B → ● V, bouche (vous tenez sa chevelure) | vous → B, langue (V tient ses poignets) | ● V → B, rein ; B bouche sur vous ; première vague | vous → B, rein (V la caresse) | B chevauche vous, main sur V ; bord | V et vous en elle, rein vif |
| Homme bi | vous → V, bouche, en relais avec B | ● V → B, langue ; B vous caresse | vous → B, rein ; B bouche sur V ; première vague | B chevauche V ; vous embrassez V ; bord | V et vous, caresses ; B langue dans votre dos | V → B, rein ; B bouche sur vous |
| Femme hétéro | ● V → vous, langue ; B le caresse | ◆ B → V, bouche, en relais avec vous | V → B, rein ; ses doigts en vous ; première vague | V → vous, rein ; B pousse ses reins | vous chevauchez V ; B l’embrasse ; bord | V → vous, rein vif ; sa main en B |
| Femme bi | ● V → B, langue ; vous à sa bouche | ◆ B → V, bouche ; vos doigts en elle ; bord | V → vous, rein ; votre bouche sur B ; première vague | V → B, rein ; B langue sur vous | vous chevauchez V ; V langue sur B ; bord | V → vous, rein vif ; vos doigts et ceux de B |

### Suggestif (inchangé)

- Phases : prise en main (courte, votre cadence), croisement des cadences, retombée (tempo qui redescend avant l’appui final).
- Signatures marquées par un pictogramme et une forme : ◆ Bellirith à contretemps (long, court, plein),
  ● Valurn en pulsation régulière puis contre-pied (court, long). Fenêtres identiques pour toutes les notes ;
  l’écart minimal entre deux coups reste au-dessus de deux fenêtres « Bien » à chaque difficulté (vrai aussi en Explicite).
- Aucun piège, aucune pénalité de relation (le score ne remplace aucun choix). Un raté amène une pique ou une reprise douce.

### Commun

- Passer : la scène continue en narration. Interrompre : la nuit s’arrête. « Reprendre plus tard » : la nuit reste en attente
  et reprend directement au jeu ; après une partie finie, une reprise repart à la retombée ; après un passage en version écrite, elle reprend au premier temps écrit (pas de double lancement).
- Sauvegardes séparées `…:chronique` et `…:souvenir`. Les souvenirs n’ont aucun effet. Une partie Explicite en cours
  enregistrée avant ce changement est refusée par l’empreinte de partition et recommence au début du jeu (la nuit, elle, est conservée).
- Valurn n’a pas de banque de voix : il reste silencieux plutôt que d’emprunter une autre voix.

## Sprites de Valurn torse nu

Sept PNG fournis par Valentin, copiés octet pour octet dans `assets/sprites-intimate/valurn/` (seul le nom change).
Valurn reste habillé à l’accord et à la première séquence, puis passe torse nu (Explicite et Suggestif) ; il n’est jamais retiré
de l’image en voie D. Valurn n’entre pas dans `INTIMATE_SPRITE_MOODS` : ses autres scènes sont inchangées.

| Fichier | Pièce jointe | sha256 | Usage |
|---|---|---|---|
| `taquin.png` | f01dc5c3 | a73c4a1effc9be4159e6b3035d997e3a04ca108a83eed6d80fbbcdfeeb8fc60a | séquence 2 (dévoilement, joute) |
| `joute.png` | 9d316c1d | 76be65ac7ff0a897397b97899cff275bc991df0085966b0c3554261110c10cb4 | séquence 3 (regard en coin) |
| `complice.png` | 825c3089 | 89a2db99638df035f9e0e5de307057bf4abb0be405eac960322463621ef3427e | séquence 4, prise en main |
| `sourire-essouffle.png` | 617a5504 | 94c187171b32a0a91dc3663a19342d3f0743857e08651873fcd60117279a7ba5 | séquence 5, croisement |
| `souffle-court.png` | 04655aca | 8bae79bf0af47e4dc6dce0a7f5b038f16c558e6b25811e4eed461cb68f9b370e | séquence 6, montée |
| `yeux-fermes.png` | d212f891 | bdbc70bbfd7f47a0f8788375aa6faa946f62c4ae9ec78181bc352caf919cd132 | séquence 7, retombée |
| `provocateur.png` | 50851534 | b834cd85a1cd7563711ce4c1297bc6bf2e9a99ecb818e183fc79904a6d42ada1 | séquence 8, la répartie revient |

## Sauvegardes

`BVState` conserve `dVariant`, `dBranch`, `dRhythmDone`, `dRhythmSkipped` et `dStop`, optionnels et refusés hors voie D à l’hydratation.
Trois états : voie choisie (en attente), terminée (`bv-intimacy:bv-d`), interrompue (`bv-d:interrompue`).
Une ancienne sauvegarde D terminée garde son statut. Une ancienne nuit en attente sans variante repasse par le choix avant l’accord.

## Voies A, B et C

A garde Bellirith seule ; B garde Valurn seul, avec les PNG torse nu dans les séquences correspondantes.
C conserve le passage de Bellirith à Valurn, au salon de musique, sans réunion des deux : ce sont des duos, jamais un trio.
Le rythme se joue avec le personnage présent et reste facultatif. En fondu au noir, aucun lancement.

### Explicite : même système que la voie D (Sésha, 8 décembre 2026)

Chaque passage rythmé (A : Bellirith ; B : Valurn ; C : Bellirith puis Valurn) devient six phases, une par acte écrit.

- Texte : six blocs inédits par passage et par variante (homme, femme), dans
  [`bellirith-valurn-intimacy-gestes.ts`](../src/bellirith-valurn-intimacy-gestes.ts), 48 phases en tout.
  `bvAbcChapter(clé, k)` recompose les trois chapitres du passage, deux phases par chapitre :
  les indices de chapitre ne bougent pas (sauvegardes, « Lire la version écrite », contrôles BV50 à BV60).
- Actes : table `BV_ABC_ACTS` dans [`bellirith-valurn-rhythm-abc.ts`](../src/bellirith-valurn-rhythm-abc.ts)
  (qui agit, geste, cible, tempo, geste secondaire, arrêt au bord ou relance, humeur du sprite, réplique).
  Le partenaire et vous menez chacun au moins un acte ; la sixième phase est toujours le sommet, au tempo vif.
- Moteur partagé avec D : `bvShapeActs` et `bvDActMotif` (`rhythm-anchors.ts`) donnent tempo, motif de notes,
  signatures ◆ / ●, arrêts au bord, vague de relance et montée finale. Nouveau geste `frotte` (frottements),
  utilisé entre deux femmes : jamais de coups de rein ni de chevauchée entre Bellirith et une joueuse.
- Mise en scène : bandeau discret « qui fait quoi à qui » (`.bv-d-acte`), sprite existant animé selon son rôle
  (agent ou cible), classe `bv-gestes` qui reprend les règles CSS de la voie D, respect de « réduire les animations ».
  Aucun asset modifié ni créé.
- Suggestif : inchangé (trois phases, texte d’origine).
- Sauvegarde : identifiant de scène inchangé (`rythme-bv-<voie>-<partenaire>-<sexe>-explicite`) ; une partie Explicite
  en cours sur l’ancienne partition reprend au début de la phase.

## Tests

`npm run test:bv-cross` (BVD01 à BVD13, puis `validate-bellirith-valurn-rhythm-abc.mjs` : six actes par passage Explicite,
gestes, tempos, bords, relances, sommet, duo seulement, texte joué identique au chapitre), `npm run test:rhythm` (bloc voie D),
`npm run test:intimate-vocabulary`.
