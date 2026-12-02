# Projet Fluidité · optimisation et consolidation du moteur

Consigne de référence : « Projet Fluidité » (Valentin, audit de référence v0.448). Six étapes, une version chacune :

| Étape | Version | Objet | État |
|---|---|---|---|
| A | v0.449 | Instrumentation et corrections immédiates | **livrée** |
| B | v0.450 | Mémoire et préchargement | à venir |
| C | v0.451 | Effets, rendu et QTE | à venir |
| D | v0.452 | Optimisation de la surcouche (adaptateur) | à venir |
| E | v0.453 | Consolidation et profils graphiques | à venir |
| F | v0.454 | Validation et stabilisation | à venir |

Invariants tenus à chaque étape : sprites et illustrations PNG intouchés (ni conversion, ni redimension, mêmes chemins), interface classique conservée, Bibliothèque astrale toujours en surcouche via `assets/ui/biblio-astrale/adapter.js`, aucune règle de duel, durée de QTE, fenêtre de validation ou équilibrage modifié, sauvegardes `sylvinia_vn_v82` compatibles sans réinitialisation, Chroniques Alternatives et Studio non touchés.

---

## Étape A · v0.449 · Instrumentation et corrections immédiates

### Méthode de mesure

- Chrome 156 sans interface (aucun GPU, rendu logiciel) piloté par Playwright, sur la machine de développement (8 cœurs). **C’est une émulation des tailles du Fold (830×525, 1024×880, 880×1024, écran tactile simulé), pas un test sur le vrai téléphone** : les chiffres servent à comparer avant et après dans les mêmes conditions, pas à prédire le ressenti sur le Fold.
- Même protocole sur `main` (v0.448, commit `562bf3f`) et sur la branche : chargement `?nopreload=1`, son coupé, partie amorcée en Chapitre XVIII, scène atteinte puis attente, fenêtre de mesure de 6 s (1,3 s pendant le QTE, 4 s pour le bris du HUD, 8 s pour le générique).
- Mesures : intervalle entre images (`requestAnimationFrame`), temps de script et recalculs de mise en page (`Performance.getMetrics` du protocole Chrome), appels par seconde à `localStorage.getItem`, `matchMedia`, `getBoundingClientRect`, `clientWidth`/`clientHeight` (comptés en enveloppant les prototypes). Deux passes par version (« passe 1 / passe 2 » dans les tableaux), puis un A/B alterné sur Bhaal pour départager le bruit.
- Outils dans `tools/perf/` : `bench_fold.py` (tableau complet), `ab_bhaal.py` (A/B alterné), `qui_appelle.py` (piles d’appel agrégées).

### Problèmes identifiés

**Confirmés par la mesure**

1. **Moteur des duels, `intensity()` et `reduced()`** : deux lectures `localStorage` et deux `matchMedia` à chaque image de la boucle de particules (≈ 120 lectures de stockage et 120 requêtes média par seconde dans un duel ; ≈ 31 et 22 par seconde pendant un QTE). *Corrigé.*
2. **Ambiances du final (`story-finale-atmos.js`)** : `matchMedia` deux fois, `getClientRects()` et `getBoundingClientRect()` à chaque image (≈ 60 + 60 lectures de mise en page par seconde pendant le blizzard de Bhaal, 240 `matchMedia`/s en comptant les duels). *Corrigé.*
3. **Boucle des duels** : `clientWidth`/`clientHeight` et `querySelector('canvas')` à chaque image (≈ 120 lectures/s). *Corrigé.*
4. **HUD des duels** : l’état « détails dépliés » relu dans `localStorage` à chaque construction du HUD (≈ 9 fois/s pendant un QTE). *Corrigé.*
5. **Cycle de vie** : la boucle de particules des duels s’arrêtait quand l’application passait en arrière-plan et ne repartait qu’à la scène suivante (plus de neige ni de braises au retour). *Corrigé.*
6. **Canvas d’ambiance** : la taille du canvas était mémorisée globalement ; un canvas recréé (reconstruction de `.jeu` par l’interface) pouvait garder sa taille par défaut 300×150. Défaut latent, révélé par le cache de dimensions. *Corrigé.*
7. **Boucle de synchronisation de la Bibliothèque astrale** : `majJeu()` appelle `syncCouches()`, qui reprogramme `planifierMaj()`, qui relance `majJeu()` 30 ms plus tard. En jeu, la surcouche se resynchronise donc **en permanence, ≈ 30 fois par seconde, ≈ 1 ms à chaque fois** (≈ 31 à 38 ms de script par seconde mesurés par le moniteur sur Bhaal), même quand rien ne change. C’est le premier poste de coût du Mode Histoire en Bibliothèque. *Non corrigé à l’étape A, volontairement* : cette scrutation sert aussi de filet pour des changements que l’observateur ne voit pas (largeurs de jauges en `style`, textes réécrits sur place). La remplacer par des mises à jour ciblées est l’objet de l’étape D (§ 17-18).
8. **QTE** : le HUD est régénéré en HTML (feuille de style comprise) toutes les 80 ms, et les scripts de mise en page de l’interface historique (`syncV32`, `syncCurrentVisualLayout`, `syncV30CurrentVisual`, `syncSceneReserve`, `syncV29Dialogue`, `syncChoiceColumn` dans `index.html`) se relancent à chaque tick : ≈ 46 `getBoundingClientRect`/s et ≈ 50 recalculs de mise en page/s pendant un QTE, alors que l’interface classique est masquée. *Étapes C et D.*
9. **Bris du HUD (`c18_sceau_2`)** : ≈ 58 recalculs de mise en page/s pendant l’animation des fragments. *Étape C.*
10. **Deux systèmes de particules simultanés pendant Bhaal** : neige d’ambiance (36 particules) et neige du duel (37 à 74 selon la taille), deux canvas plein écran. Signalé par le moniteur. *Étape C (coordination, SylviniaFXEngine).*

**Seulement suspectés (audit statique ou mesure non représentative)**

- Générique : 10 à 25 images/s dans Chrome sans GPU, avec de nombreuses frames longues, mais très peu de script (4 à 7 ms/s). Le coût vient du décodage et de la composition des vidéos en rendu logiciel ; **à mesurer sur le Fold** avant toute conclusion (étape B, § 10).
- Adaptateur : `lireMoteur()` relit tout le DOM historique à chaque synchronisation ; accès aux fonctions globales par `eval` à chaque appel (`fn()`, `val()`) ; frappe du texte par `setInterval` qui réécrit les paragraphes (§ 19). *Étape D.*
- Observateur sur `#gameCard` (sous-arbre complet, attributs `class`) : déclenche une synchronisation complète pour n’importe quel changement. *Étape D.*
- Préchargement : 6 téléchargements simultanés au chargement, limite de 16 images décodées fondée sur le nombre et non le poids. *Étape B.*
- Vidéos du menu et du générique éventuellement lues hors écran : le moniteur compte désormais les vidéos lues invisibles ; rien de tel n’a été observé dans les scènes testées. *Étape B.*
- Petits temporisateurs permanents : `setInterval` de 800 ms (pastille « Bibliothèque astrale » en mode classique, désormais suspendu en arrière-plan) et de 2,5 s (`observeShadow` des ambiances, déjà suspendu en arrière-plan). Coût négligeable.

### Solutions apportées

- **Noyau `fusion/story-perf-core.js` (`window.SylviniaPerf`)**, chargé avant les modules du final :
  - `media(q)` : requêtes `matchMedia` créées une fois, valeur en cache, mise à jour sur l’événement `change` réel.
  - `pref.get` / `pref.set` : préférences locales lues une fois puis servies depuis la mémoire, écrites immédiatement dans `localStorage` à chaque changement, invalidées par l’événement `storage`. Seules les préférences d’effets (`sylvinia_fd_fx`, `sylvinia_fd_hud_details`) et la position du moniteur passent par ce cache ; la sauvegarde `sylvinia_vn_v82` n’est pas concernée.
  - `size(el)` : dimensions en cache (`clientWidth`/`clientHeight`, boîte affichée, visibilité), recalculées par un `ResizeObserver` unique dont les notifications sont regroupées en une passe par image, et sur `resize`, `orientationchange`, `screen.orientation` et `visualViewport` (pliage et dépliage du Fold). Les éléments retirés du document sont oubliés.
  - Cycle de vie : registre de traitements (`task(nom, { pause, resume })`) suspendus et repris sur `visibilitychange` ; `later(ms, fn)` n’exécute une tâche différée que si la scène n’a pas changé ; petit bus d’événements (`onEv` / `emit` : `settings:changed`, `app:hidden`, `app:visible`).
  - Instrumentation : `add`, `time`, `gauge` ne font rien tant que le moniteur est fermé (`SylviniaPerf.on === false`).
- **Duels (`fusion/story-finale-duels.js`, synchronisé dans `tools/finale-gen/duels.js`)** : `intensity()` et `reduced()` lisent le cache ; une seule évaluation par image ; dimensions du calque via `size()` ; canvas gardé en référence ; reprise de la boucle au retour au premier plan ; le tampon de scène différé (320 ms) ne s’affiche plus sur la scène suivante ; mesure du coût de la boucle et du tick QTE. Le tick QTE garde exactement son horloge (`Date.now()`, 80 ms) et ses règles.
- **Ambiances (`fusion/story-finale-atmos.js`)** : préférence de mouvement réduit en cache ; hôte, canvas et contexte 2D gardés en référence (l’hôte est revérifié 4 fois par seconde au lieu de 60) ; taille et visibilité lues dans le cache ; redimensionnement du canvas comparé à sa taille réelle ; état de la boucle exposé au moniteur.
- **Adaptateur** : `majJeu()` chronométrée et comptée quand le moniteur est ouvert (aucun coût sinon) ; carte DEV « Sylvinia Performance Monitor » ; temporisateur de 800 ms suspendu en arrière-plan. Aucun changement de rendu.
- **Préchargement** : API en lecture seule `heldInfo()` et `limits()` pour le moniteur ; aucun changement de comportement.
- **Sylvinia Performance Monitor (`fusion/story-perf-monitor.js`)** :
  - Accès : pastille « ⏱ Perf » en bas à gauche dès que le mode développeur est actif (interface classique et Bibliothèque astrale) ; bouton dans Réglages › Système › Outils DEV ; `?perf=1` dans l’adresse.
  - Panneau compact, déplaçable au doigt ou à la souris (position mémorisée), repliable en une ligne « FPS · p95 », rafraîchi 3 fois par seconde, suspendu en arrière-plan ; son propre coût est affiché (≈ 0,4 à 0,8 ms par rafraîchissement mesuré).
  - Affiche : FPS estimés, temps moyen et médian, p95, p99 et maximum, frames de plus de 50 ms, tâches longues (API `longtask`, sinon « indisponible »), coût par module (rendu du moteur historique, synchronisation Bibliothèque, effets d’ambiance, effets des duels, tick QTE), canvas actifs et pixels alloués, particules (duel, ambiance), vidéos et audios actifs, téléchargements du préchargeur en cours et en file, images gardées décodées et leur poids estimé (largeur × hauteur × 4), mémoire JS (Chrome seulement, approximative), nœuds DOM, scène, chapitre, mode graphique, anomalies.
  - Interrupteurs temporaires : particules des duels, particules d’ambiance, animations CSS (tout est rétabli à la fermeture).
  - Export : fichier JSON (version, navigateur, appareil, scène, chapitre, résolution, profil, mesures, anomalies) et copie texte.
  - Le profil graphique est indiqué « non défini » : les profils arrivent à l’étape E.

### Fichiers modifiés

- `fusion/story-perf-core.js` (nouveau), `fusion/story-perf-monitor.js` (nouveau)
- `fusion/story-finale-duels.js` et `tools/finale-gen/duels.js` (identiques)
- `fusion/story-finale-atmos.js`, `fusion/story-chapter-preload.js`, `assets/ui/biblio-astrale/adapter.js`
- `fusion/story-generique.js` (`GAME_VERSION` v0.449, exposé en `window.SylviniaGameVersion`), `fusion/story-finale-cinema.js`, `tools/finale-gen/extra_c19.js` et `fusion/story-finale-s09.js` régénéré (texte de la bulle de mise à jour)
- `index.html` (deux scripts ajoutés, caches incrémentés), `tools/perf/` (scripts de mesure), ce document, `docs/production/finale_changelog.md`

### Mesures avant / après (Chrome sans GPU, émulation des tailles du Fold)

Valeurs « passe 1 / passe 2 ». « Script ms/s » : temps JavaScript par seconde de jeu.

#### 830x525

| Scène | FPS avant | FPS après | p95 avant (ms) | p95 après | Script ms/s avant | Script ms/s après | localStorage/s avant → après | matchMedia/s avant → après | getBoundingClientRect/s avant → après | clientWidth/Height/s avant → après |
|---|---|---|---|---|---|---|---|---|---|---|
| Menu principal | 59.8 / 60.0 | 59.7 / 59.8 | 16.8 / 16.7 | 16.7 / 16.7 | 2.5 / 2.1 | 2.4 / 2.5 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 |
| Duel Valurn/Amanea (c17_m1) | 60.0 / 60.0 | 59.3 / 60.0 | 16.8 / 16.7 | 16.7 / 16.7 | 31.5 / 33.1 | 28.3 / 34.9 | 120.3 / 120.3 → 0.0 / 0.0 | 120.3 / 120.3 → 0.0 / 0.0 | 9.3 / 9.3 → 9.3 / 9.3 | 120.3 / 120.3 → 0.0 / 0.0 |
| QTE Valurn (c17_m1_qte) | 59.2 / 59.2 | 59.2 / 59.2 | 16.7 / 16.7 | 16.7 / 16.8 | 21.2 / 22.7 | 21.1 / 22.1 | 30.8 / 30.8 → 0.0 / 0.0 | 22.3 / 22.3 → 0.0 / 0.0 | 46.2 / 46.2 → 44.6 / 46.2 | 120.0 / 120.0 → 0.0 / 0.0 |
| Bhaal, blizzard (c18_bh_blizzard) | 60.0 / 58.3 | 58.8 / 60.0 | 16.8 / 16.8 | 16.8 / 16.8 | 36.6 / 41.3 | 32.9 / 34.6 | 120.3 / 117.0 → 0.0 / 0.0 | 240.7 / 234.0 → 0.0 / 0.0 | 64.7 / 63.0 → 4.5 / 4.5 | 120.3 / 117.0 → 0.0 / 0.0 |
| Bhaal, bris du HUD (c18_sceau_2) | 59.8 / 59.8 | 60.0 / 60.0 | 16.7 / 16.7 | 16.8 / 16.8 | 40.9 / 39.3 | 28.4 / 43.2 | 120.5 / 120.5 → 0.0 / 0.0 | 241.0 / 241.0 → 0.0 / 0.0 | 74.0 / 74.0 → 12.0 / 12.8 | 120.0 / 120.0 → 0.0 / 0.0 |
| Générique (c19_bilan → c19_fin) | 25.5 / 25.4 | 25.1 / 23.4 | 66.7 / 66.7 | 66.7 / 66.7 | 6.0 / 6.6 | 5.9 / 6.5 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 |

#### 1024x880

| Scène | FPS avant | FPS après | p95 avant (ms) | p95 après | Script ms/s avant | Script ms/s après | localStorage/s avant → après | matchMedia/s avant → après | getBoundingClientRect/s avant → après | clientWidth/Height/s avant → après |
|---|---|---|---|---|---|---|---|---|---|---|
| Menu principal | 58.7 / 59.8 | 59.0 / 60.0 | 16.8 / 16.8 | 16.7 / 16.7 | 2.3 / 2.2 | 2.3 / 2.2 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 |
| Duel Valurn/Amanea (c17_m1) | 60.0 / 59.3 | 59.8 / 59.8 | 16.7 / 16.7 | 16.7 / 16.8 | 34.0 / 34.2 | 27.2 / 39.9 | 120.3 / 119.0 → 0.0 / 0.0 | 120.3 / 119.0 → 0.0 / 0.0 | 9.3 / 9.3 → 9.3 / 9.3 | 120.3 / 119.0 → 0.0 / 0.0 |
| QTE Valurn (c17_m1_qte) | 59.2 / 60.0 | 60.0 / 60.0 | 16.7 / 16.7 | 16.7 / 16.8 | 22.1 / 20.9 | 18.3 / 23.5 | 30.8 / 30.8 → 0.0 / 0.0 | 22.3 / 22.3 → 0.0 / 0.0 | 46.2 / 46.2 → 46.2 / 44.6 | 120.0 / 121.5 → 0.0 / 0.0 |
| Bhaal, blizzard (c18_bh_blizzard) | 56.0 / 56.2 | 53.2 / 49.8 | 33.3 / 33.3 | 33.4 / 33.4 | 39.5 / 40.4 | 33.4 / 44.1 | 112.3 / 112.7 → 0.0 / 0.0 | 224.7 / 225.3 → 0.0 / 0.0 | 60.7 / 60.8 → 4.5 / 4.5 | 112.3 / 112.7 → 0.0 / 0.0 |
| Bhaal, bris du HUD (c18_sceau_2) | 53.0 / 57.2 | 58.8 / 58.0 | 33.4 / 16.8 | 16.8 / 16.8 | 56.0 / 45.8 | 40.0 / 42.8 | 107.0 / 115.5 → 0.0 / 0.0 | 214.0 / 231.0 → 0.0 / 0.0 | 68.0 / 72.0 → 12.8 / 12.8 | 106.5 / 115.0 → 0.0 / 0.0 |
| Générique (c19_bilan → c19_fin) | 9.5 / 10.5 | 10.6 / 10.2 | 166.7 / 100.1 | 100.1 / 150 | 4.5 / 4.0 | 4.4 / 4.3 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 |

#### 880x1024

| Scène | FPS avant | FPS après | p95 avant (ms) | p95 après | Script ms/s avant | Script ms/s après | localStorage/s avant → après | matchMedia/s avant → après | getBoundingClientRect/s avant → après | clientWidth/Height/s avant → après |
|---|---|---|---|---|---|---|---|---|---|---|
| Menu principal | 59.8 / 60.0 | 59.7 / 59.8 | 16.8 / 16.8 | 16.7 / 16.7 | 2.3 / 2.2 | 2.4 / 2.2 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 |
| Duel Valurn/Amanea (c17_m1) | 59.8 / 59.8 | 60.0 / 57.7 | 16.8 / 16.8 | 16.7 / 16.8 | 40.8 / 37.0 | 36.7 / 36.1 | 120.0 / 120.0 → 0.0 / 0.0 | 120.0 / 120.0 → 0.0 / 0.0 | 9.3 / 9.3 → 9.3 / 9.3 | 120.0 / 120.0 → 0.0 / 0.0 |
| QTE Valurn (c17_m1_qte) | 58.5 / 60.0 | 60.0 / 60.0 | 16.8 / 16.8 | 16.8 / 16.8 | 23.7 / 21.3 | 21.4 / 22.1 | 30.8 / 30.8 → 0.0 / 0.0 | 23.1 / 22.3 → 0.0 / 0.0 | 46.2 / 46.2 → 46.2 / 46.2 | 118.5 / 121.5 → 0.0 / 0.0 |
| Bhaal, blizzard (c18_bh_blizzard) | 54.8 / 58.7 | 54.3 / 59.5 | 33.3 / 16.7 | 33.3 / 16.8 | 48.1 / 43.8 | 38.0 / 34.9 | 110.0 / 117.7 → 0.0 / 0.0 | 220.0 / 235.3 → 0.0 / 0.0 | 59.5 / 63.3 → 4.5 / 4.5 | 110.0 / 117.7 → 0.0 / 0.0 |
| Bhaal, bris du HUD (c18_sceau_2) | 57.5 / 55.8 | 58.5 / 59.5 | 16.8 / 16.8 | 16.8 / 16.8 | 42.0 / 42.8 | 35.5 / 34.7 | 116.0 / 112.5 → 0.0 / 0.0 | 232.2 / 225.0 → 0.0 / 0.0 | 72.2 / 70.5 → 12.8 / 12.8 | 115.5 / 112.0 → 0.0 / 0.0 |
| Générique (c19_bilan → c19_fin) | 11.5 / 11.5 | 10.9 / 11.4 | 133.2 / 100.1 | 150 / 166.6 | 4.8 / 4.8 | 4.9 / 5.5 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 | 0.0 / 0.0 → 0.0 / 0.0 |

**A/B alterné, Bhaal (`c18_bh_blizzard`), 1024×880, 8 s, 3 répétitions** :

| Version | FPS | p95 (ms) | Script ms/s | Tâches ms/s |
|---|---|---|---|---|
| v0.448 | 54,9 / 56,0 / 53,5 | 33,3 / 33,3 / 33,4 | 41,5 / 45,4 / 46,1 | 181 / 195 / 199 |
| v0.449 | 57,9 / 54,2 / 57,0 | 16,8 / 33,3 / 16,8 | 38,3 / 42,0 / 34,1 | 183 / 184 / 169 |

Lecture honnête :
- Les lectures inutiles par image ont disparu : 0 lecture de `localStorage`, 0 `matchMedia`, 0 `clientWidth`/`clientHeight` par seconde dans les duels et pendant Bhaal (contre 110 à 240/s), et `getBoundingClientRect` passe de ≈ 60-74/s à 4,5-12,8/s sur Bhaal.
- Le temps de script baisse d’environ 14 % en moyenne sur l’A/B Bhaal (≈ 44 → 38 ms/s) ; sur les autres scènes l’écart reste dans le bruit de mesure.
- Les FPS ne bougent pas de façon significative sur ce poste : il tient déjà ≈ 60 images/s, sauf Bhaal en grand format où le coût est surtout dans la composition sans GPU. Le gain attendu est plus net sur un téléphone, où chaque lecture de mise en page forcée coûte davantage ; à confirmer avec le moniteur sur le Fold.
- Les postes lourds restants sont identifiés et mesurés (synchronisation permanente de la surcouche, scripts de mise en page de l’interface classique pendant les QTE, deux systèmes de particules) et planifiés en C et D.

### Résultats des tests

- Parcours complet des duels du final (S04 Valurn/Amanea, S06 Draven, S07 Iriana/Alamma, S08 Bhaal, enchaînements S06→S08, S07→S08, S08 seul) et de l’épilogue jusqu’au générique : 8/8 sans erreur. QTE à fenêtre (trop tôt, réussite, échec ou retard), échec S04, sauvegarde en plein duel puis reprise, pause du QTE, ancienne sauvegarde : identiques à la v0.448.
- Duels historiques (`tools/finale-gen/old_duels_smoke.py`) : aucune erreur.
- Particules dessinées aux trois tailles (duel et ambiance, canvas à la taille de l’écran) ; bouton « Effets : intenses / doux » toujours fonctionnel et mémorisé ; coupure et rétablissement des familles d’effets ; passage en arrière-plan puis retour : boucles arrêtées puis relancées.
- Moniteur ouvert en Bibliothèque astrale et en interface classique, export JSON vérifié ; aucune erreur JavaScript nouvelle (les erreurs connues `C13G_SCENES` et les deux audios manquants du chapitre XIV sont antérieures).

### Régressions éventuelles

Aucune constatée. Point d’attention : les préférences d’effets sont désormais servies depuis la mémoire ; une modification manuelle de `localStorage` dans la console n’est vue qu’après rechargement (un autre onglet est, lui, pris en compte via l’événement `storage`).

### Limitations restantes

- Aucune mesure sur le vrai Galaxy Z Fold : voir la procédure ci-dessous.
- Les temps des modules viennent d’une instrumentation ciblée ; la composition GPU et le décodage vidéo ne sont pas visibles depuis la page (marqués indisponibles ou estimés).
- La mémoire JS (`performance.memory`) n’existe que dans Chrome et reste approximative ; le poids décodé des images est une estimation (largeur × hauteur × 4).
- Le moniteur ne voit que les téléchargements du préchargeur du Mode Histoire.

### Validation sur le Fold (5 minutes)

1. Ouvrir https://val1615.github.io/SylviniaVN/ dans Chrome et recharger la page une fois.
2. Activer le mode développeur (Réglages › Système › Mode développeur).
3. Toucher la pastille **« ⏱ Perf »** en bas à gauche (ou Réglages › Système › Outils DEV › Sylvinia Performance Monitor › Ouvrir le moniteur). Le panneau se déplace en le glissant par son titre et se replie avec « ▁ ».
4. Avec « DEV · aller à une scène », ouvrir tour à tour `c17_m1` (duel Valurn), `c18_bh_blizzard` (Bhaal), `c18_sceau_2` (bris du HUD), `c19_bilan` (générique), en attendant 10 secondes sur chacune, plié puis déplié.
5. Sur chaque scène, toucher « Exporter JSON » (ou « Copier texte ») et transmettre les fichiers. Facultatif : couper « Particules duels » puis « Particules ambiance » pour comparer.

### Prochaines optimisations pertinentes

1. Étape B : préchargement par priorités, concurrence adaptée (2-3 au chargement, 1-2 en lecture, pause pendant les QTE), budget de cache décodé en poids, progression régulée, vidéos invisibles en pause.
2. Étape C : HUD des QTE construit une fois puis mis à jour sur place, horloge des QTE indépendante de l’affichage, coordination des deux systèmes de neige de Bhaal, fragments du HUD allégés.
3. Étape D : supprimer la resynchronisation permanente de la surcouche au profit de mises à jour ciblées (chrono, jauges, dialogue, sprites), observateurs resserrés, suspension des scripts de mise en page de l’interface classique quand elle est masquée.
