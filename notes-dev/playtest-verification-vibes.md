# Vérification ciblée Vibes — fiches Sillage S01–S26 (v0.455 publique)

Procédure posée par Valentin (2027-01-01 22:33, confirmée à Sillage à 22:38) : vérification en mode dev / lecture seule du code et des métadonnées, sur profil de test séparé, **aucune modification du jeu**. Pour chaque fiche : verdict (reproduit / non reproduit / non vérifiable / attendu par design), preuve, et cause technique distinguée de l’observation quand la lecture l’établit. Les observations de partie réelle (parcours Sillage, parcours Vibes) restent la référence pour ce qui est « vu en jeu » ; la lecture de code tranche les mécanismes.

## Lot 1 — priorités S01 à S05

### S01 — Recommencer le Chapitre VII conserve les gains · **REPRODUIT, cause établie**
- Observation : mesurée deux fois par Vibes (reprises à Lucidité 53 puis 55 contre 48 à l’entrée) et une fois par Sillage (LU 42 → 50) ; seul le Pacte est remis à 0.
- Cause (lecture, `index.html`) : le bouton « Recommencer le Chapitre VII » pointe sur `restart_c7` ; `go()` appelle `restartChapter7()` qui se limite à `startChapter7()`. Or `startChapter7()` reconstruit l’état depuis `readMainSave()` — la sauvegarde principale **courante**, qui contient déjà les gains de la tentative échouée — en étalant `prev.stats` sur les stats de départ. Aucun snapshot d’entrée de chapitre n’existe sur ce chemin.
- Contre-exemples dans le même code : `restartC5AfterSageFailure()` restaure explicitement `state.stats = {...d.startStats}` (snapshot pris à l’entrée du duel du Cadran) — comportement propre confirmé en partie par Vibes ; le réessai du duel XVII (système des duels de finale) restaure aussi proprement (observé par Sillage).
- Écart attendu/réel : attendu = restauration de l’état d’entrée du chapitre (comme V) ; réel = conservation des gains d’histoire, seul le compteur local (Pacte) repart.

### S02 — XV007 « La machine d’Ellion », image `undefined` · **observation localisée, cause à trancher en reproduction dev**
- Observation Sillage : image visible pointant vers `/SylviniaVN/undefined`, `naturalWidth=0`, sur les deux pages de la scène (c15_007).
- Lecture : le fond de la scène (`DEPART = 'c15_bg_depart'`) n’est **pas** la source du `undefined` : `A.c15_bg_depart` est alimenté par une chaîne de secours dont le premier terme, `A.c2_algratal_gate_cg`, vaut bien un fichier réel (`assets/images/keyscenes/c2_algratal_gate.png`). En revanche, `c15_007` n’a **aucune entrée** dans `CODEX_IMAGES_BY_SCENE` (les scènes voisines c15_002, 003, 008, 009 y figurent) et aucun `setCG` propre ; une passe postérieure range c15_007 parmi les scènes « camp » repassées en sprites (`setVN(campVN,'c15_vn_camp')`, dont l’image possède un fallback littéral). Le `undefined` vient donc vraisemblablement d’un autre emplacement d’image de la scène (couche image-clé), pas du fond.
- Reste à faire : reproduction dev sur le build public pour identifier l’élément exact (balise, attribut, couche) avant tout verdict définitif.

### S03 — Voies de repli Draven verrouillées en XV malgré la préparation · **REPRODUIT par lecture, cause établie**
- Chaîne vérifiée : l’option XV « Rappeler à Draven les voies de repli tracées cette nuit » (`c15_walk_choice`) exige `requiresFlags:{c14GroupRetreatPlan:true}`.
- Ce flag n’est posé que par **un seul** contenu : le choix rédigé du chapitre XIV « Aider Draven à préparer des voies de repli et de secours » (effets Lucidité +2, `index.html`).
- Or la préparation que Sillage a jouée est l’activité de **temps libre** « Préparer ce qui arrive après le premier choc » (Cour des casernes, `fusion/story-periods.js`, activité `preparation-combat`) : son texte parle bien de replis (« Blessés, replis et civils réclament déjà une place sur les cartes », résolution « Le plan gagne des sorties et des points de rassemblement »), sa signature de gains (Lucidité +1 / relation Draven +2 via le moteur des périodes) correspond au journal de Sillage, et **elle ne pose aucun flag** — `c14GroupRetreatPlan` n’apparaît nulle part dans `story-periods.js`.
- Résultat : le rappel narratif de XV001 (écho des périodes) honore la nuit vécue, mais l’option tactique XV reste verrouillée pour qui n’a fait que l’activité de temps libre. Deux contenus de « préparation » parallèles, un seul arme le flag. Que ce soit un défaut ou deux préparations distinctes assumées relève de l’intention de Valentin ; le mécanisme, lui, est établi.

### S04 — `entree_iriana.mp3` inerte au chapitre XIV · **REPRODUIT, cause établie**
- Observation Sillage : sur XIV004 et jusqu’à XIV i019 (route Iriana), le lecteur pour `chapter14/entree_iriana.mp3` reste à `readyState 0, paused=true, currentTime 0` ; `aller_au_diable.mp3` devient actif ensuite.
- Cause (lecture + inventaire du dépôt) : le bloc d’assets local du chapitre XIV assigne `A[IRIANA]='assets/audio/chapter14/entree_iriana.mp3'` (`index.html`). Or ce fichier **n’existe pas dans le dépôt** : l’inventaire complet (`git ls-tree`) ne contient que `assets/audio/chapter14/aller_au_diable.mp3` et `assets/audio/entree_iriana.mp3` (à la racine audio, celui que la table globale `music_iriana` utilise et qui fonctionne ailleurs). Le chemin chapitre 14 renvoie donc une erreur de chargement, cohérente avec le `readyState 0` observé. Aucune audition requise pour ce verdict : c’est un défaut de chemin/fichier, pas de mixage.

### S05 — Chant de XIII sur piste instrumentale de XI · **REPRODUIT par lecture**
- Observation Sillage : pendant XIII020–032 (« Ce que nous aurions pu être »), seule `chapter11/la_complainte_imperiale_instru.mp3` est active.
- Lecture : dans le bloc du chapitre XIII, la constante musique des scènes du chant vaut `PIANO='music_c11_complainte_instru'` et **toutes** les scènes concernées l’utilisent (c13i_020 à 022 en `keyScene`, c13i_023 et les couplets `c13i_song_verse_*` en `scene`). La piste chantée existe pourtant comme asset (`music_c11_complainte` → `assets/audio/chapter11/la_complainte_imperiale.mp3`) mais n’est assignée à aucune de ces scènes.
- Limite : je ne peux pas écouter ; le verdict porte sur le câblage (fichier actif), pas sur l’intention artistique. Le texte des couplets est chanté par Amanea à l’écran et un souvenir du XIV s’intitule « Le monstre que tu as créé » (première ligne du chant) : l’hypothèse « piste chantée attendue ici » est solide, la décision reste à Valentin.

## Lots suivants
- Lot 2 : S06–S17 (visuels, compteurs, HUD, verrous). Lot 3 : S18–S21 (S18 déjà prouvé par ma partie réelle, à documenter). Lot 4 : S22–S26. S02 sera tranché par reproduction dev sur le build public.

## Lot 2 — S06 à S17 (visuels, compteurs, HUD, verrous)

### S06 — Tenue d’Hylee incohérente au chapitre III · **REPRODUIT**
Observation Sillage : image clé du miroir (III07, robe bleue/cape noire) puis `hylee_thinking.png` en ancienne tenue brune/verte après l’achat du bâton (III10). Lecture : `hylee_thinking` ne possède qu’un seul fichier sprite ; aucune variante « robe du miroir » ni variante post-Glacialis de cette pose n’existe dans les assets référencés, alors que d’autres poses ont des variantes. L’écart vient de l’absence de variante adaptée, pas d’un mauvais fichier chargé.

### S07 — Cauchemar III39–40 · **REPRODUIT (écart texte/image), intention non tranchable en lecture**
Le texte décrit Hylee enfant avec un bébé ; les scènes utilisent les sprites adultes courants (post-Glacialis) et un fond abstrait, sans sprite enfant ni bébé référencé. Si la scène est une vision subjective assumée, c’est un choix ; sinon l’illustration ne sert pas le texte. Décision d’intention : Valentin.

### S08 — Décors répétés sur des lieux incompatibles · **REPRODUIT, cause établie**
Le système des périodes affiche pour chaque lieu le fond d’une `visualScene` empruntée. Exemples établis dans les données : le lieu « Cour des casernes » de la nuit XIV utilise `visualScene: "c14_g_006"`, qui est la scène « Une nuit pour se préparer » située sur un **balcon** ; trois lieux d’une même période partagent la même `visualScene` (« p03 »). Les fonds sont donc des réemplois génériques, parfois sans rapport avec le lieu décrit (port, remparts, cour) — cohérent avec l’intérieur gothique unique vu par Sillage sur les trois lieux.

### S09 — Tia (XII007) et Allenna (XII038) · **PARTIELLEMENT ÉTABLI**
Lecture : les cartes de sprites de c12i_007 associent la scène à des variantes « jeune » (`tia_young_angry`, `amanea_young_hostile` selon la couche) et c12i_038 à `amanea_young_burned_sad` ; aucune variante « robe blanche fluide sans armure » n’existe pour Tia dans les clés référencées. L’écart texte (« blanche, fluide, sans armure ») / image (armure dorée) repose donc sur le fichier image lui-même, que la lecture de code ne peut pas juger pixel par pixel : observation de Sillage tenue pour référence, absence de variante conforme confirmée côté données. Pour XII038, la donnée associe la scène à Amanea jeune — l’attribution « Allenna » de la fiche est à reconfirmer à l’écran.

### S10 — Fragment Némésis IX prématuré, Introduction verrouillée · **REPRODUIT, cause établie**
Chaîne de déblocage lue dans le code : le gestionnaire de progression débloque le fragment du chapitre **suivant** à la fin de chaque chapitre (fin VI → `ch7` à la scène c6_32 ; fin VII → `ch8` à c7_end), et le patch du chapitre VIII débloque `ch9` dès la scène `c8_end`. Résultat mécanique : le compteur crédite le fragment IX à la fin du VIII (9/12 observé par Sillage) et la fin du IX n’ajoute rien. Par ailleurs le fragment « intro » n’est débloqué que par le flux de complétion de l’introduction, que le départ standard « Nouvelle chronique » ne traverse pas (les deux playtests ouvrent directement au chapitre I) : il reste verrouillé en partie normale.

### S11 — Annonces de lisibilité et souvenirs en retard d’un chapitre · **REPRODUIT, mécanisme établi**
La collecte des fragments est immédiate (`state.journalFragments`), mais leur **lisibilité** est une porte globale distincte (`journalFragmentsReadable()` : flags `journalFragmentsReadable`, `amaneaJournalReadable`, `irianaFoundAmaneaJournal`…), qui ne s’ouvre qu’au point d’histoire prévu (découverte du journal, chapitre XII dans le parcours de Sillage). Les annonces « désormais lisible » affichées à la collecte (fin XI) précèdent donc d’un chapitre l’ouverture réelle (fin XII) — décalage structurel entre annonce et état, pas une perte. Même schéma côté souvenirs (piano/coffret XI effectifs en XII, Allenna XII en XIII, chanson XIII en XIV, relevés quatre fois par Sillage) : enregistrement différé par rapport à l’annonce, pattern systématique.

### S12 — Verrous affichés satisfaits mais options fermées · **REPRODUIT, cause établie (affichage incomplet des conditions)**
Cadran, manche 6 : l’option parfaite exige en données `{audace:25, lucidite:25}`. Dans mon parcours, Audace 16 < 25 explique le verrou, mais l’affichage ne montrait que « Lucidité 43/10 » — exigence de Lucidité plafonnée à 10 par le patch d’équilibrage, et seconde condition (Audace) non affichée. Le joueur voit donc une exigence satisfaite et une option fermée, alors que la condition réellement bloquante est invisible. Même classe au XIII de Sillage (« Je voulais que tu sois un monstre » verrouillé avec LU 79 pour un affichage LU 42) : l’affichage du verrou ne reflète pas l’ensemble des conditions testées (`requires` multiples, `requiresAny`, plafonds d’équilibrage appliqués à l’affichage).

### S13 — Récapitulatif de fin du III et bâton · **PARTIELLEMENT ÉTABLI**
Les textes d’obtention des deux branches sont correctement différenciés dans le code (un patch réécrit explicitement le texte de la branche classique « Bâton d’apprentie renforcé » et celui de la branche accordée « Bâton en cerisier noir accordé »), et l’inventaire possède deux entrées distinctes. L’écran de « récap » vu par Sillage nommant le cerisier noir après la branche classique n’a pas été localisé dans les textes de scènes : reproduction dev ciblée (fin du III, branche classique) nécessaire pour identifier l’écran exact avant verdict.

### S14 — Compteurs au-delà du plafond affiché, gains ≠ étiquettes · **REPRODUIT, cause établie**
Deux mécanismes distincts, tous deux dans les données : (1) les valeurs (Lien/Regard, Pacte) ne sont pas plafonnées en état ; les « /30 » et « /15 » sont des plafonds d’**affichage** — d’où Regard 43/30 (Vibes), 40/30 (Sillage), Pacte 21/15 (Sillage). (2) Au duel VII, chaque réponse porte son propre champ `pacte` (1, 2 ou 3 selon la réponse et la manche) qui est la valeur réellement appliquée, alors que l’étiquette affichée au choix annonce un gain générique (« PN+1 ») : mon « PN+1 » ayant donné +2 correspond à une réponse `pacte:2`. L’écart est entre l’étiquette et la donnée, pas dans l’application.

### S15 — Composition du Cadran (V) · **REPRODUIT (deux parcours)**
Le duel du Cadran est rendu par le moteur de duel à sprite central unique (Saidin), le minuteur par manche démarre dès l’affichage du step (`startC5SageTimer`, échéance par step) sans attendre la lecture complète d’une question longue qui peut exiger un défilement. La gêne relevée (visages recouverts, texte à scroller sous chrono) est la conséquence directe de cette composition ; constat visuel confirmé indépendamment par les deux playtests, en portrait comme en paysage.

### S16 — Concaténations et recouvrements d’interface · **REPRODUIT, pattern confirmé dans le code**
Le moteur des duels de finale assemble ses panneaux par concaténation directe sans séparateur (`story-finale-duels.js` : `<b>Ce tour</b>${t}`), et les textes de réaction des duels d’histoire se terminent fréquemment sans ponctuation finale avant l’en-tête que le moteur accole (« …anticipation » + « Réaction de Remerii »). Les formes relevées en partie (« CLARTÉ1/6 », « SANTÉMENTALE », « FRACTURESO/2 » avec un zéro rendu comme la lettre O) relèvent de la même famille : libellés et valeurs accolés dans les HUD. Recouvrements toasts/onglets et panneau de duel masquant les onglets : confirmés par les deux playtests en portrait.

### S17 — Troncatures et retour de Progression · **REPRODUIT (observations concordantes)**
Troncatures de titres et d’entrées de menu relevées par les deux parcours (« COUPER LA MUSIQ… », titres de chapitres et de lieux). Pour la navigation : le chargement d’un signet restaure la page exacte (vérifié par Sillage, signet fin II page 3/3), tandis que le détour Menu → Progression → Retour repasse par le rendu standard de la scène, qui repart à la première sous-page (3/3 → 1/3) sans perte de stats — deux chemins de reprise au comportement différent, établis en partie et cohérents avec le code de rendu.

## Lot 3 — S18 à S21 (duels, QTE, valeurs, flux)

### S18 — Minuteur du VII pendant les Signets · **REPRODUIT, remède = décision de design**
Prouvé en partie réelle par Vibes (manche perdue pendant une sauvegarde). Lecture : l’échéance du duel VII est absolue (`deadline = Date.now() + durée`) et aucun gel n’existe à l’ouverture des écrans (`setScreen` ne touche ni intervalle ni deadline). Contraste interne : le moteur des duels de finale met, lui, le QTE en pause hors écran de jeu (`fusion/story-finale-duels.js`). Pause du minuteur ou refus d’ouvrir les Signets en manche chronométrée : décision Valentin.

### S19 — Labels « Hylee » sous d’autres perspectives · **REPRODUIT**
« Valeurs d'Hylee » est codé en dur dans l’interface et les en-têtes de choix des scènes pré-finale n’ont pas de champ `pov` : l’en-tête retombe sur le défaut « LE CHOIX D'HYLEE » quel que soit le personnage joué (Draven, Lineva, Valurn, Iriana). En finale, au contraire, le `POV` suit le personnage. Côté valeurs : un seul `state.stats` global sert tous les personnages (un choix de Draven peut donc être verrouillé par la Lucidité globale), tandis que le temps libre non-Hylee n’applique pas d’effets de stats (`statEffects = {}`) — pas d’inflation croisée par ce biais. Pour le cauchemar du III, le lien est bien crédité par le code : seule l’attribution narrative du toast est en question. Clarifier l’intention (valeurs globales assumées ou étiquettes à suivre le POV partout) : décision Valentin.

### S20 — Jauges Flux du XVIII · **REPRODUIT (mécanisme), design à clarifier**
Les coûts du dragon (Flux −5/−4/−2) sont appliqués sans aucun verrouillage par ressource (choix sans `requires`), puis la jauge est clampée entre 0 et 10 : Flux 1 − 5 → 0, coût effectif −1, exactement l’observation de Sillage. Flux à 0 n’est ni critique ni létal dans le code. Les jauges sont recalculées par scène depuis les flags (deltas de QTE appliqués en entier quel que soit le step), ce qui explique les valeurs transitoires différentes entre vues Valurn/Hylee. Verrouiller l’option quand la ressource est insuffisante, convertir le coût, ou assumer le clamp : décision Valentin.

### S21 — Durées QTE et accessibilité · **durées établies, aucun réglage QTE**
Chapitre VII : défenses à 5/4/3 s, au clic uniquement. Finale XVII–XVIII : toutes les durées sont divisées par deux et bornées entre 1,7 et 2,4 s (`QTE_SCALE=0.5`, `story-finale-duels.js`), soit des exécutions effectives de 1,5–2,0 s ; la canalisation du XVIII est codée à 1,8 s après 2,24 s d’attente — la fenêtre « <1 s » observée par Sillage n’est pas la valeur codée (l’écart tient vraisemblablement à la latence de pilotage, déjà documentée). Le « Mode facile » ne touche que les indications de choix (sauf un bonus QTE isolé au duel XII_G, +1 200 ms) et les profils Performances excluent explicitement les QTE. Il n’existe donc aucun réglage d’accessibilité QTE : en créer un, sans changer la difficulté standard, est une décision Valentin.

## Lot 4 — S22 à S26 (continuité, polish, exploration)

### S22 — Continuité · **PARTIELLEMENT REPRODUIT, arbitrages Valentin**
Tartelette du VI : le texte « je n'ai rien » (pour payer) est inconditionnel alors que le temps libre de fin du II crédite 5 pièces (`fusion/story-periods.js`), sans pont entre les deux systèmes. Bal du XIV : référencé sans condition de route, alors qu’il n’est joué que côté groupe. « Jamais combattu » au XVI : deux occurrences, l’une nuancée « guerre », l’autre non, malgré les duels déjà vécus. Eladri : les textes la disent « grand-mère [d’Iriana], mère d’Amanea et Tia » (c11i_024) et sont cohérents entre eux ; le chaînon « parent d’Iriana » n’est pas énoncé — question de canon signalée, non tranchée (règle : au moindre doute, Valentin arbitre).

### S23 — Coquilles et codes visibles · **REPRODUIT pour l’essentiel**
Confirmés dans les textes servis : « paupières marqués par d'anciennes cicatrice » (X06b), « brüle », « ames », « à cordées », « épée Damoclès » ; titres servis littéralement « Chapitre XI_I / XII_I » ; « The Unborn » est le titre Codex assumé dans les données. En revanche « EMPRUNT » (pourtant vu en partie par les deux playtests) et « Chapitre XIV · Chapitre XIV » n’ont pas été retrouvés en lecture : à confirmer à l’écran.

### S24 — Spoiler, export, chargements · **PARTIELLEMENT REPRODUIT**
Le souvenir du reflet spoile mot pour mot la fin dès le chapitre V (« à la fin du Tome 1 » dans le texte du souvenir). Aucun export/import de sauvegarde n’existe côté Mode Histoire (l’export est en Chronique Alternative) — déjà constaté en partie par Vibes. Les tailles de chargement sont une estimation calculée par extension avant réception (`fusion/story-chapter-preload.js`) : l’écart annonce/chargeur est structurel. Aperçus du VI différents du texte servi et clics de téléchargement sans effet visible : déjà observés en partie réelle (Vibes, D8), non tranchables en lecture.

### S25 — Musique du XVI après le combat · **REPRODUIT, cause établie (alias, pas de piste bloquée)**
`aftermathMusic = 'music_c9_foret'` (`fusion/story-finale-s01.js`), qui est un alias du thème de Naïah `music_c7_rencontre_naiah`, appliqué jusqu’au deuil de Draven. La piste active est donc celle assignée par le code — un réemploi du thème forêt/Naïah, pas une piste coincée. Sa convenance émotionnelle sur le deuil : décision artistique Valentin.

### S26 — Exploration · **PARTIELLEMENT REPRODUIT / attendu par design**
Halte I : trois lieux partagent la même `visualScene: "p03"` (`fusion/story-periods.js`) — même famille que S08. Le retour à la Croisée impossible après « Reprendre le récit principal » est le comportement du code (`completePeriod()` à sens unique, `fusion/story-world.js`) : attendu par design, la perte des gains du prolongement en cas de rechargement d’un ancien signet est le fonctionnement normal d’un rechargement. Panneau Lieux replié hors écran, description doublée et paginations IV-D : observés en partie par Vibes, non vérifiables en lecture.

## Reste ouvert après les lots 1 à 4
- S02 : reproduction dev sur le build public (élément d’image exact affichant `/SylviniaVN/undefined` sur c15_007).
- S13 : reproduction dev ciblée (fin du III, branche classique — identifier l’écran de « récap » exact).
- Décisions d’intention pour Valentin : S05 (piste chantée), S07/S09 (intention visuelle), S18 (pause minuteur), S19 (valeurs globales/étiquettes), S20 (clamp Flux), S21 (réglage QTE), S22 (monnaie, bal, généalogie), S24 (spoiler du souvenir), S25 (thème de deuil).
