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

## Texte Explicite dédié (Sésha, 7 décembre 2026)

Fichier : `src/bellirith-valurn-intimacy-d-explicite.ts`, branché par `buildD` (`bellirith-valurn-intimacy-d.ts`).
Tendre, Suggestif et Fondu au noir gardent leurs huit séquences et leurs trois plans, inchangés.

- **Douze temps par variante**, quatre variantes (homme ou femme, hétéro ou bi), tous inédits : rien n’est repris du Suggestif,
  d’une autre variante ni des voies A, B et C (contrôle BVD08). Moyenne 135 à 170 mots par temps.
- Le dévoilement de Valurn (`VALURN_REVEAL`, seule mention de la brûlure) reste ajouté en tête du deuxième temps.
- Bellirith et Valurn ne se touchent jamais : leurs gestes vont vers vous. En hétéro, l’autre convive reste présent
  (Valurn au métronome et au feu ; Bellirith qui dicte, se dévêt par défi et ne regarde que vous).
- Le désir de Bellirith naît de vos refus et de vos reprises en main ; le texte ne la récompense pas quand on lui cède.

### Points d’accroche pour le jeu de rythme

`BV_D_EXPLICIT_TEMPS` (exporté aussi par `bellirith-valurn-intimacy-d.ts`) donne l’ordre, l’index et le rôle de chaque temps,
identiques pour les quatre variantes ; `scene.d.explicite.valurnMoods` donne l’humeur torse nu de Valurn par temps
(`bvDValurnMoods(scene, mode)` choisit la bonne liste selon le mode).

| Index | Identifiant | Rôle | Jeu actuel |
|---|---|---|---|
| 0 | `x01-approche` | fil | |
| 1 | `x02-devoilement` | fil (dévoilement, `revealChapter`) | |
| 2 | `x03-vertige` | fil, puis choix « Reprendre la main » (`choiceAfter` = 2) | |
| 3 | `x04-prise` | cadence | phase 1, prise en main (`3m@V`) |
| 4 | `x05-croisement` | cadence | phase 2, croisement (`4f@B`) |
| 5 | `x06-premiere-vague` | cadence | phase 3, retombée (`5f@V`) |
| 6 | `x07-relance` | cadence | reprise du texte après une partie (`returnChapter` = 6) |
| 7 | `x08-montee` | cadence | |
| 8 | `x09-sommet` | sommet | |
| 9 | `x10-souffles` | retombée (Valurn yeux fermés) | |
| 10 | `x11-repartie` | retombée | |
| 11 | `x12-carafe` | retombée, dernière gorgée | |

L’ancrage du jeu (`BV_D_PHASES`, `BV_D_RETURN` dans `rhythm-anchors.ts`) n’a pas été modifié : il couvre les index 3 à 5
dans les deux modes. En Explicite, la troisième phase tombe sur la première vague (un premier plaisir qui retombe),
et le texte reprend à la relance. Les temps x07 à x09 restent écrits : à Sillage de décider s’ils deviennent des phases.

## Jeu de rythme (`bellirith-valurn`, route `bv-d`)

- Phases : prise en main (courte, votre cadence), croisement des cadences, retombée (tempo qui redescend avant l’appui final).
- Signatures marquées par un pictogramme et une forme : ◆ Bellirith à contretemps (long, court, plein),
  ● Valurn en pulsation régulière puis contre-pied (court, long). La phase centrale adapte l’ordre au personnage qui mène et ses répliques à la variante. Fenêtres identiques pour toutes les notes ;
  l’écart minimal entre deux coups reste au-dessus de deux fenêtres « Bien » à chaque difficulté.
- Aucun piège, aucune pénalité de relation (le score ne remplace aucun choix). Un raté amène une pique ou une reprise douce.
- Passer : la scène continue en narration. Interrompre : la nuit s’arrête. « Reprendre plus tard » : la nuit reste en attente
  et reprend directement au jeu ; après une partie finie, une reprise repart à la retombée ; après un passage en version écrite, elle reprend au premier temps écrit (pas de double lancement).
- Sauvegardes séparées `…:chronique` et `…:souvenir`. Les souvenirs n’ont aucun effet.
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
C conserve le passage de Bellirith à Valurn, au salon de musique, sans réunion des deux.
Le rythme se joue avec le personnage présent et reste facultatif. En fondu au noir, aucun lancement.

## Tests

`npm run test:bv-cross` (BVD01 à BVD13), `npm run test:rhythm` (bloc voie D), `npm run test:intimate-vocabulary`.
