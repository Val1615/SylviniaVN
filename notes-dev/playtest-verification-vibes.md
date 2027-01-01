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
