# Projet Fluidité · optimisation et consolidation du moteur

Consigne de référence : « Projet Fluidité » (Valentin, audit de référence v0.448). Six étapes, une version chacune :

| Étape | Version | Objet | État |
|---|---|---|---|
| A | v0.449 | Instrumentation et corrections immédiates | **livrée** |
| B | v0.450 | Mémoire et préchargement | **livrée** |
| C | v0.451 | Effets, rendu et QTE | **livrée** |
| D | v0.452 | Optimisation de la surcouche (adaptateur) | **livrée** |
| E | v0.453 | Consolidation et profils graphiques | **livrée** |
| F | v0.454 | Validation et stabilisation | **livrée** |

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

---

## Étape B · v0.450 · Mémoire et préchargement

### Méthode de mesure

- Même poste que l’étape A : Chrome 156 sans interface ni GPU, piloté par Playwright. **Émulation des tailles du Fold, pas le vrai téléphone.** Préchargement **actif** (sans `?nopreload`), son coupé, réseau bridé par le protocole Chrome à **40 Mbit/s, 40 ms de latence** (« 4G correcte ») pour que les files d’attente existent ; sans bridage, un chapitre entier se charge en moins d’une seconde depuis le serveur local et rien n’est mesurable.
- Comparaison `main` (v0.449, commit `5b62ce5`) contre la branche, mêmes scénarios, plusieurs passes :
  - **premier écran jouable** : partie reprise sur la première scène du Chapitre XVI (30 fichiers, ≈ 43 Mo), « Commencer tout de suite » touché dès que l’écran apparaît ; on mesure le moment où le fond, les sprites affichés et la musique de la scène sont arrivés (Resource Timing) ;
  - **chapitre complet** : même chapitre, sans toucher au bouton, jusqu’au retrait de l’écran ;
  - **pics de téléchargements** : `fetch` du préchargeur enveloppé, compteur de requêtes simultanées (les images chargées par le jeu lui-même ne sont pas comptées) ;
  - **progression** : mutations du DOM de l’écran de chargement par seconde (MutationObserver) ;
  - **changement de chapitre pendant un chargement** : Chapitre XVI puis Chapitre IX 0,6 s plus tard ;
  - **suspension** : un QTE actif simulé (`SylviniaFinaleDuels.qteActive` renvoie un QTE) pendant 6 s de lecture ;
  - **mémoire** : 8 changements de chapitre (Introduction → I → V → IX → X-G → XII_G → XIV → XVII → XVIII), 6 s par chapitre, ramasse-miettes forcé avant chaque relevé (tas JS, nœuds DOM, poids décodé estimé, vidéos lues invisibles).
- Outils : `tools/perf/mesure_prechargement.py PORT ÉTIQUETTE jouable|complet|course|qte|memoire`, `tools/perf/fold_prechargement.py` (écran de chargement et reprise de sauvegarde aux trois tailles), `tools/perf/economie_donnees.py` (proposition « Charger le chapitre » en économie de données).

### Problèmes identifiés

**Confirmés par la mesure**

1. **Progression recalculée à chaque paquet reçu** : `update()` reparcourait toute la liste du chapitre (fichiers finis, octets, estimation) et réécrivait la barre et le texte à chaque morceau de flux : **≈ 2 650 à 2 720 mutations du DOM par seconde** pendant le chargement du Chapitre XVI. *Corrigé.*
2. **Concurrence fixe** : 6 téléchargements simultanés à l’écran de chargement, et **encore 6 après « Commencer tout de suite »** (les 6 en cours continuaient, la file d’arrière-plan s’y ajoutait) : la musique de la scène arrivait en ≈ 4,4 s, en concurrence avec des fichiers de scènes lointaines. *Corrigé.*
3. **Pas de suspension pendant les QTE** : 4 nouveaux téléchargements lancés pendant 6 s de QTE simulé. *Corrigé.*
4. **Changement de chapitre pendant un chargement** : l’ancienne session continuait de lancer des fichiers propres à l’ancien chapitre (3 mesurés), **jusqu’à 12 téléchargements simultanés** et **5 décodages d’images simultanés**. Par lecture du code : les minuteurs de l’ancienne session (affichage à 320 ms, plafond de 180 s, surveillance des 25 s sans progrès) n’étaient pas annulés et pouvaient retirer l’écran de la nouvelle session ou relancer l’ancien chapitre en arrière-plan. *Corrigé.*
5. **Cache décodé limité en nombre (16 images) et non en poids** : jusqu’à **182,6 Mo** d’images décodées estimées (12 images) gardés pendant le parcours des 8 chapitres. *Corrigé : budget de 128 Mo.*
6. **Deux vidéos d’ambiance lues alors qu’elles sont masquées** : le fond du menu classique (`splashVideo`) et la vidéo de l’écran titre (`titleVideo`) tournaient en boucle pendant toute la partie, dans les deux interfaces (non relevé à l’étape A, dont les mesures se faisaient sans préchargement ni parcours de chapitres). *Corrigé.*
7. Journal du dernier changement faux : `stats.last.from` valait le nouveau chapitre (« Chapitre IX → Chapitre IX »). *Corrigé.*

**Vérifiés sans problème**

- `AudioContext` : tous partagés et créés une seule fois (sons d’interface, duels, adaptateur, deux modules de `index.html`) ; le seul contexte temporaire (grondement des ambiances du final) est fermé 800 ms après usage.
- Fondus de musique (`story-finale-cinema.js`, `story-finale-atmos.js`, `story-music-hold.js`, fondus croisés du générique) : chaque nouveau fondu annule le précédent et se termine seul. Seuls les deux fondus de gain du générique pouvaient, en théorie, survivre à une projection arrêtée sans passer par la fermeture normale (le minuteur continuait sans rien faire) : ils s’arrêtent désormais d’eux-mêmes. Aucune différence audible.
- Vidéos du générique, de la cinématique et de l’introduction : déjà mises en pause et vidées à la fermeture (`teardown`), non touchées.
- Tas JS stable sur les 8 changements de chapitre dans les deux versions ; nœuds DOM stables (≈ 31 600).

**Seulement suspectés**

- Vidéos d’ambiance : la mise en pause libère le décodeur côté page, mais l’occupation réelle de mémoire vidéo et GPU n’est pas visible depuis la page ; à observer sur le Fold.
- Le graphe des scènes ne connaît que `next` et `choices` : les scènes atteintes par du code (certains duels, embranchements scriptés) tombent en P4 alors qu’elles peuvent être jouées. Elles restent chargées en arrière-plan (sauf économie de données), seulement plus tard.

### Solutions apportées

- **Une seule file à quatre priorités** (`fusion/story-chapter-preload.js`), recalculée à chaque scène depuis la scène courante, en suivant d’abord les suites directes puis les choix :
  - **P1** : fond, images clés, sprites et musique de la scène courante ;
  - **P2** : les 12 scènes suivantes sur le chemin suivi (les 8 premières sont aussi gardées décodées) ;
  - **P3** : le reste du chapitre atteignable depuis la scène courante ;
  - **P4** : branches non prises, scènes déjà passées, scènes non reliées.
  Un fichier n’est jamais en double : déjà chargé, déjà en route (sa priorité est seulement relevée) ou déjà en file.
- **Concurrence adaptative** : écran de chargement 3 (écran tactile, mémoire ≤ 4 Go ou économie de données) ou 4 ; en lecture 2 au plus, dont **1 seul** pour P3/P4 ; **pendant un QTE, un combat critique, la cinématique, le générique ou une transition de combat : seulement P1, un à la fois**, la file reprend d’elle-même ensuite.
- **« Commencer tout de suite »** : la concurrence tombe immédiatement à 2 ; les téléchargements P3/P4 en trop sont annulés puis remis en file (sans être comptés en échec) ; P3/P4 reprennent après 1,5 s ; P1 et P2 partent d’abord. L’option « charger tout le chapitre » reste le comportement par défaut ; l’économie de données garde sa proposition « Charger le chapitre (≈ N Mo) » / « Non merci », la scène courante et les prochaines se chargent en attendant la réponse.
- **Progression** : compteurs incrémentaux (réussis, en échec, octets reçus, estimation corrigée à l’arrivée de chaque fichier) ; affichage rafraîchi **8 fois par seconde** au plus, et seulement si le texte ou la barre changent. Le texte dit la vérité : « 28 / 30 fichiers · 2 en échec · … » quand des fichiers manquent.
- **Sessions** : chaque changement de chapitre ouvre une nouvelle session ; tous les minuteurs de l’ancienne sont annulés, ses rappels n’ont plus d’effet (jeton de session), l’écran retiré en différé est celui de sa propre session. Les téléchargements devenus inutiles sont annulés par `AbortController`, ceux du nouveau chapitre continuent ; les fichiers partagés restent chargés et décodés. Un fichier annulé volontairement est retenté s’il resert ; un fichier en échec est retenté une fois après 30 s.
- **Cache décodé** (§ 9) : budget en poids estimé (largeur × hauteur × 4) de **128 Mo** (96 Mo si la mémoire annoncée est ≤ 4 Go ou en économie de données) ; éviction des images les moins prioritaires d’abord (hors chapitre, P4, P3, puis P2 la plus lointaine), les plus anciennes à priorité égale ; la scène courante n’est jamais évincée ; une image évincée n’est redécodée que si sa priorité s’améliore ; **2 décodages simultanés au plus** (1 pendant une suspension).
  - Ce que recouvre chaque mémoire : le **cache HTTP** du navigateur garde les fichiers téléchargés (le préchargeur ne fait que le remplir, `cache: force-cache`) ; les **références JS** sont les objets `Image` gardés par le préchargeur ; l’**image décodée** est le bitmap que le navigateur garde tant qu’une référence existe (c’est lui que vise le budget, estimé à 4 octets par pixel) ; la **texture GPU** est créée par le compositeur à l’affichage et n’est ni visible ni pilotable depuis la page.
- **Vidéos d’ambiance** (`fusion/story-video-veille.js`, nouveau) : une vidéo en boucle qui joue sans être affichée est mise en pause ; elle repart dès qu’elle redevient visible (≈ 0,5 s mesuré au retour à l’écran titre), uniquement si c’est cette veille qui l’avait arrêtée, et jamais contre un choix de l’interface (animations réduites de la Bibliothèque, couvertures lues au survol sur ordinateur). Les vidéos sans boucle (introduction, cinématique, générique) ne sont pas touchées ; aucune source n’est retirée.
- API du préchargeur conservée (`stats`, `active`, `skip`, `reset`, `chapterKey`, `chapters`, `chapterAssets`, `held`, `heldInfo`, `limits`) ; `stats()` ajoute le mode, la suspension en cours, les annulations, les nouvelles tentatives, le pic de concurrence, les évictions ; `queueInfo()` donne la file par priorité. Le moniteur de l’étape A les lit sans changement.

### Fichiers modifiés

- `fusion/story-chapter-preload.js` (file à priorités, concurrence, sessions, progression, cache décodé)
- `fusion/story-video-veille.js` (nouveau)
- `fusion/story-generique.js` (`GAME_VERSION` v0.450, fondus de gain auto-arrêtés, texte de la bulle), `fusion/story-finale-cinema.js`, `tools/finale-gen/extra_c19.js` et `fusion/story-finale-s09.js` régénéré (texte de la bulle)
- `index.html` (script ajouté, caches incrémentés), `tools/perf/` (trois scripts), ce document, `docs/production/finale_changelog.md`
- Aucun fichier d’image, de son ou de vidéo touché.

### Mesures avant / après (Chrome sans GPU, 830×525, réseau bridé à 40 Mbit/s)

| Mesure | v0.449 | v0.450 |
|---|---|---|
| Premier écran jouable, Chapitre XVI, bouton touché dès l’apparition (fond + sprites + musique de la scène, 3 passes) | 4 414 / 4 399 / 4 391 ms | 2 902 / 2 873 / 2 873 ms |
| dont fond de la scène (chargé par le jeu lui-même) | ≈ 0,38 s | ≈ 0,32 s |
| Chapitre complet (écran laissé jusqu’au bout, 2 passes) | 9 357 / 9 342 ms | 9 358 / 9 364 ms |
| Téléchargements simultanés au plus, écran de chargement | 6 | 4 (3 avec écran tactile, test aux tailles du Fold) |
| Téléchargements simultanés au plus, après « Commencer tout de suite » | 6 | 2 |
| Mutations de l’écran de chargement par seconde | 2 653 / 2 723 | 7,2 / 7,4 |
| Changement de chapitre pendant le chargement : fichiers de l’ancien chapitre lancés après le changement | 3 | 0 |
| … téléchargements simultanés au plus | 12 | 4 |
| … décodages d’images simultanés au plus | 5 | 2 |
| Nouveaux téléchargements pendant 6 s de QTE (simulé) | 4 | 0 (4 dans les 3 s qui suivent) |

**Mémoire sur 8 changements de chapitre** (sans bridage, ramasse-miettes forcé) :

| Mesure | v0.449 | v0.450 |
|---|---|---|
| Tas JS, Introduction → après le 8ᵉ changement | 7,7 → 8,5 Mo | 7,8 → 9,0 Mo |
| Poids décodé estimé gardé (plus haut relevé) | 182,6 Mo | 127,4 Mo (budget 128) |
| Images gardées décodées (plage) | 7 à 12 | 8 à 12 |
| Vidéos lues alors que masquées (à chaque relevé) | 2 | 0 |
| Nœuds DOM | ≈ 31 620 à 31 960 | ≈ 31 620 à 31 950 |

Lecture honnête :
- Le temps jusqu’au premier écran **réellement complet** (musique comprise) baisse d’environ 1,5 s sur ce chapitre, parce que la scène courante passe en tête et que les fichiers lointains ne lui disputent plus la bande passante. Le fond, lui, arrivait déjà vite dans les deux versions.
- Charger tout le chapitre prend le même temps : la limite est le débit, pas le nombre de requêtes.
- Le tas JS monte d’environ 0,5 Mo de plus sur 8 chapitres (tables de priorités et cache des fichiers par scène) ; il reste stable d’un chapitre à l’autre, sans fuite visible.
- La suspension pendant un QTE a été vérifiée par simulation de l’état QTE ; les vrais QTE ont été rejoués par le parcours complet des duels (sans préchargement) et le parcours aux tailles du Fold (avec préchargement), sans erreur.

### Résultats des tests

- Écran de chargement aux trois tailles (830×525, 1024×880, 880×1024, tactile) après **reprise d’une sauvegarde** `sylvinia_vn_v82` au Chapitre XVIII : écran affiché, progression honnête (« 3 / 129 fichiers · 9,4 / ≈ 139 Mo · 7 % »), bouton accessible au doigt, lecture immédiate au toucher, puis 12 scènes enchaînées sans erreur ; moniteur à jour (2 en cours, file, 9 images ≈ 64 Mo, 0 vidéo active sur 4).
- Économie de données (simulée) : proposition affichée ; « Non merci » ne charge que P1 et P2 ; « Charger le chapitre » ouvre l’écran et met tout le chapitre en file.
- Parcours complet des duels du final, épilogue et générique (`walk`) : identique à la v0.449 (mêmes résultats, même échec S04 attendu, mêmes QTE, sauvegarde et pause), aucune erreur JavaScript.
- Duels historiques (`tools/finale-gen/old_duels_smoke.py`) : aucune erreur.
- Interface classique : la vidéo de l’écran titre est en pause pendant la partie et repart au retour à l’écran titre.
- `tools/finale-gen/duels.js` et `fusion/story-finale-duels.js` toujours identiques.

### Régressions éventuelles

Aucune constatée. Points d’attention :
- Au retour à l’écran titre, sa vidéo reprend là où elle s’était arrêtée (et non à la position qu’elle aurait atteinte en tournant en fond) ; c’est une boucle d’ambiance, sans conséquence visible.
- Avec un écran tactile, l’écran de chargement télécharge 3 fichiers à la fois au lieu de 6 ; sur une connexion très rapide à forte latence, le chargement complet pourrait être un peu plus long. À observer sur le Fold.

### Limitations restantes

- Aucune mesure sur le vrai Fold : réseau, décodage et mémoire GPU réels restent à confirmer (procédure ci-dessous).
- Le poids décodé est une estimation ; le navigateur peut décoder ou jeter des bitmaps de son côté.
- Les images chargées directement par le jeu (balises et fonds CSS) ne passent pas par la file et ne sont pas comptées par le moniteur.
- Les scènes atteintes uniquement par du code sont classées P4 (voir plus haut).

### Validation sur le Fold (5 minutes)

1. Ouvrir https://val1615.github.io/SylviniaVN/ dans Chrome, recharger une fois, activer le mode développeur et ouvrir le moniteur (« ⏱ Perf »).
2. Reprendre une partie : l’écran de chargement doit afficher fichiers, Mo et pourcentage sans saccade ; toucher « Commencer tout de suite » : le moniteur doit montrer au plus 2 téléchargements en cours.
3. Pendant un QTE (par exemple `c17_m1`), la ligne « Téléchargements en cours / file » doit rester à 0 ou 1.
4. Jouer quelques chapitres : « Images gardées » doit rester sous ≈ 128 Mo, « Vidéos actives » ne doit compter que des vidéos visibles.
5. Exporter le JSON du moniteur à l’écran de chargement et en lecture, puis le transmettre.

### Prochaines optimisations pertinentes

1. Étape C : HUD des QTE mis à jour sur place, horloge des QTE indépendante de l’affichage, coordination des deux neiges de Bhaal, fragments du HUD allégés.
2. Étape D : fin de la resynchronisation permanente de la surcouche, observateurs resserrés, scripts de mise en page de l’interface classique suspendus quand elle est masquée.
3. Plus tard, si le Fold le montre utile : déclarer dans les données les suites scriptées (duels, embranchements) pour que le préchargeur les voie en P2.

---

## Étape C · v0.451 · Effets, rendu et QTE

### Méthode de mesure

- Même poste que les étapes A et B : Chrome 156 sans interface ni GPU (rendu logiciel), piloté par Playwright, son coupé, `?nopreload=1`. **Émulation des tailles du Fold (830×525, 1024×880, 880×1024), pas le vrai téléphone.**
- `main` (v0.450, commit `3fc8d89`) contre la branche, deux passes chacune, mêmes scènes dans le même ordre : Porte Noire (`c17_assaut`), Valurn / Amanea (`c17_m1`, puis son QTE `c17_m1_qte`), Iriana / Alamma (`c18_ip_maitrise`, puis le QTE `c18_ip_flux`), Bhaal (`c18_bh_blizzard`, son QTE, puis `c18_sceau` → `c18_sceau_2` pendant le bris et après), générique (`c19_serment_6` → `c19_bilan`).
- Relevés : FPS et temps d’image (p95), temps de script, mises en page et recalculs de style (protocole Chrome), rappels `requestAnimationFrame` par seconde, mutations du DOM (document et Bibliothèque astrale), affectations `innerHTML`, halos de canvas posés (`shadowBlur`), éclats présents.
- Preuves d’identité visuelle, toutes dans Chrome :
  - **particules** : ancien et nouveau dessin du même jeu de 120 particules, comparés octet par octet ;
  - **bris du HUD** : base contre v0.451 avec la même graine aléatoire posée juste avant `c18_sceau_2`, toutes les animations (document et Bibliothèque) figées aux mêmes instants (0 à 1 400 ms), image retenue quand deux captures successives sont identiques ; une version « isolée » masque le fond, les sprites, le canvas et le texte pour ne comparer que le HUD et ses éclats ;
  - **barre du réflexe** : `width` contre `transform: scaleX` à 100, 73,5, 41,2 et 8 %.
- Outils (`tools/perf/`) : `mesure_effets.py`, `bris_hud_visuel.py`, `equivalence_particules.py`, `equivalence_rendu.py`, `qte_logique.py`, `bhaal_cycle.py`, `sources_raf.py` (qui demande les images d’animation). Ils supposent la base servie sur le port 8931 et la branche sur le 8932.

### Problèmes identifiés

**Confirmés par la mesure**

1. **Deux boucles d’animation sur Bhaal** : la neige du duel (`story-finale-duels.js`) et le blizzard narratif (`story-finale-atmos.js`) demandaient chacune leur image : **≈ 118 à 121 rappels par seconde** pour 60 images. Même chose pendant le QTE de Bhaal (≈ 120). *Corrigé.*
2. **Pendant le QTE d’Iriana / Alamma**, le fondu de volume de la musique ajoutait sa propre boucle (≈ 110 rappels par seconde). *Corrigé (même boucle partagée, fondu identique).*
3. **Halos des particules posés à chaque particule** : **≈ 1 300 à 2 770 changements de `shadowBlur` par seconde** sur les duels à braises (Valurn / Amanea, Iriana / Alamma), avec une chaîne de couleur `rgba(…)` créée pour chaque particule à chaque image et un nouvel objet à chaque réapparition. *Corrigé.*
4. **HUD des QTE régénéré toutes les 80 ms** : tout le HTML du HUD reconstruit puis comparé par expressions régulières, plus le calque du réflexe réécrit (indice en `innerHTML`, texte du bouton, classes) à chaque tick : **20 `innerHTML` par seconde**, **≈ 52 mises en page par seconde** et ≈ 80 mutations par seconde pendant le QTE de Valurn / Amanea. *Corrigé.*
5. **Barre du réflexe animée par `width`** (transition de 90 ms) : une mise en page à chaque image de la transition. *Corrigé (transform).*
6. **Horloge des QTE dépendante du tick d’affichage** : l’appui était jugé sur le temps restant au dernier tick (jusqu’à 80 ms d’écart avec le vrai moment de l’appui), avec `Date.now()` (horloge murale, sensible aux changements d’heure). *Corrigé.*
7. **Bris du HUD de Bhaal** : un écouteur `animationend` posé sur **chacun des 32 éclats** (et 32 de plus à la reconstitution) ; les deux observateurs de la Bibliothèque (`#ecran`, `#couche`) restaient branchés pour toute la partie dès la première scène, et un ancien observateur n’était jamais débranché quand l’écran changeait ; `fdbSync` réécrivait classes, attributs et variables CSS même identiques (chaque écriture crée une mutation). *Corrigé.*
8. **« shards: 0 » à `c18_sceau_2`** : ce n’était pas un bris manquant. Le test cherchait les éclats dans `document`, alors qu’ils vivent dans la racine de la Bibliothèque astrale (`BibliothequeAstrale.racine`, calque `#fdbLayer`). Mesuré : 32 éclats, présents d’environ 0,2 s à 1,8 s après l’entrée dans la scène, puis retirés.

**Vérifiés sans problème**

- Éclats : uniquement `transform` et `opacity`, `will-change` déjà posé ; conteneur et clones retirés en fin d’animation (ou par le minuteur de secours) ; un seul bris par duel, même en rejouant la scène ou en forçant des rendus ; rien ne reste après une défaite, une reprise ou un changement de scène en plein bris (mesuré, voir plus bas).
- Les ambiances du final posaient déjà l’opacité par `globalAlpha` ; leur canvas suit déjà les dimensions en cache de l’étape A.
- Contexte audio du grondement : fermé après usage (étape B).

**Seulement suspectés, laissés à l’étape D**

- Les **≈ 65 mises en page par seconde** pendant le bris à `c18_sceau_2` (≈ 38 après) ne viennent presque pas du bris : la machine à écrire de l’adaptateur (≈ 86 mutations de `.para` par seconde) et les scripts de mise en page de l’interface classique (`#gameCard`) en sont la source principale. C’est le chantier de l’étape D ; le bris lui-même n’ajoute qu’une salve au démarrage (lecture des positions, une fois).
- Pendant le QTE d’Iriana / Alamma, ≈ 62 mises en page par seconde subsistent, hors du HUD du réflexe (mêmes sources que ci-dessus).

### Solutions apportées

- **SylviniaFXEngine** (`fusion/story-fx-engine.js`, nouveau, `window.SylviniaFX`), sans réécrire les effets :
  - **une seule boucle `requestAnimationFrame`** pour tous les effets : chacun demande « la prochaine image » sous son nom, une seule demande en attente par nom (jamais deux boucles du même effet) ; sur Bhaal, blizzard narratif et neige du duel sont dessinés dans la même image ;
  - **suspension des effets invisibles** : rien n’est appelé onglet masqué, reprise automatique au retour ; les effets gardent en plus leurs propres arrêts (calque de taille nulle, interrupteurs du moniteur) ;
  - **budget de particules commun** et **niveaux de qualité** (`haute`, `moyenne`, `basse`, réglage `sylvinia_fx_qualite`) : en `haute`, le niveau par défaut, les quantités sont **strictement celles d’avant** (le plafond commun de 260 est au-dessus du besoin réel, ≈ 110 sur Bhaal) ; `moyenne` et `basse` préparent les profils graphiques de l’étape E et ne sont proposés nulle part pour l’instant ;
  - **nettoyage au changement de scène** (demandes de budget périmées oubliées), surfaces de dessin en cache (`surface()` : contexte, taille lue dans le cache de dimensions, résolution plafonnée), statistiques pour le moniteur (`SylviniaFX.stats()`).
- **Particules des duels** (`story-finale-duels.js`) : objets réutilisés à la réapparition (même tirage aléatoire, dans le même ordre) ; chaînes `rgba(…)` gardées en cache par couleur et par millième d’opacité (**identiques** à l’ancien `toFixed(3)`, vérifié sur 200 000 tirages) ; couleur, couleur du halo et flou posés seulement quand ils changent. Aucune chaîne ni objet créé par image.
- **Ambiances du final** (`story-finale-atmos.js`) : boucle partagée, budget commun, couleur posée seulement si elle change.
- **HUD des QTE construit une fois** : ensuite seuls la classe d’urgence, la largeur de la jauge, le chrono et l’étiquette sont mis à jour, par références en cache et seulement s’ils changent ; un contrôle toutes les ~0,5 s reconstruit le HUD comme avant si autre chose a changé (intensité, ambiance, reste du HUD). La jauge du HUD reste en `width` : la Bibliothèque la recopie par cette propriété (adaptateur non modifié, le gros du travail sur l’adaptateur reste pour D).
- **Calque du réflexe** : références en cache, indice, texte du bouton, état désactivé et classes écrits seulement s’ils changent ; barre vidée par `transform: scaleX` (origine à gauche, déjà prévue par la feuille) au lieu de `width`.
- **Horloge des QTE** : `performance.now()` (monotone) pour l’écoulement et le délai d’entrée ; l’appui est jugé à son **horodatage réel** (`event.timeStamp`) : temps restant = dernier relevé − temps écoulé depuis, seulement si le chrono tournait (pas pendant une pause, le délai d’entrée ou une coupe). Durées, fenêtres, délai d’entrée, QTE inversés (« attends la fenêtre »), pénalités, pauses et Game Over **inchangés** ; seule l’imprécision de 0 à 80 ms disparaît.
- **Bris du HUD de Bhaal** : un seul écouteur délégué sur le conteneur au lieu d’un par éclat (aucun écouteur sur les éclats), retiré à la fin ; `contain: layout` sur les éclats ; `fdbSync` n’écrit plus que ce qui change ; observateurs branchés seulement pendant le duel contre Bhaal (et sa reconstitution), jamais en double, débranchés ensuite. Le dessin, les durées, les délais et l’ordre aléatoire des éclats ne changent pas.

### Fichiers modifiés

- `fusion/story-fx-engine.js` (nouveau)
- `fusion/story-finale-duels.js` et sa source identique `tools/finale-gen/duels.js` (particules, fondu de volume, HUD et calque des QTE, horloge, bris du HUD)
- `fusion/story-finale-atmos.js` (boucle partagée, budget)
- `fusion/story-generique.js` (`GAME_VERSION` v0.451, texte de la bulle), `fusion/story-finale-cinema.js`, `tools/finale-gen/extra_c19.js` et `fusion/story-finale-s09.js` régénéré (texte de la bulle)
- `index.html` (script ajouté après `story-perf-core.js`, caches incrémentés), `tools/perf/` (sept scripts), ce document, `docs/production/finale_changelog.md`
- Aucun fichier d’image, de son ou de vidéo touché ; adaptateur de la Bibliothèque non modifié.

### Mesures avant / après (Chrome sans GPU, v0.450 passe 1 / passe 2 → v0.451 passe 1 / passe 2)

**830×525**

| Scène | FPS | rAF / s | halos canvas / s | `innerHTML` / s | mises en page / s | mutations / s |
|---|---|---|---|---|---|---|
| Porte Noire | 59,2 / 59,4 → 60,0 / 59,6 | 59,8 / 60,0 → 60,6 / 60,2 | 0 → 0 | 0,2 → 0,2 | 33,4 / 33,4 → 33,0 / 33,6 | 37,0 / 36,6 → 37,0 / 37,0 |
| Valurn / Amanea | 58,8 / 59,8 → 59,4 / 60,0 | 60,6 / 61,6 → 61,2 / 61,8 | **1 354 / 1 377 → 59,6 / 60,2** | 0 → 0 | 0,2 → 0,2 | 2,6 → 2,6 |
| Valurn / Amanea, QTE | 59,2 / 59,2 → 59,2 / 59,2 | 60 → 60 | 0 → 0 | **20,0 / 20,0 → 0,8 / 0,8** | **53,8 / 53,8 → 16,2 / 16,9** | **83,8 / 83,8 → 50,0 / 50,0** |
| Iriana / Alamma | 57,0 / 59,2 → 58,4 / 60,0 | 57,2 / 59,4 → 58,6 / 60,2 | **1 314 / 1 365 → 58,6 / 60,2** | 0,4 → 0,4 | 1,2 → 1,4 / 1,2 | 2,2 → 2,4 / 2,2 |
| Iriana / Alamma, QTE | 60,0 / 60,0 → 59,2 / 59,2 | **110,0 / 110,8 → 60,0 / 60,0** | 0 → 0 | 0 → 0 | 60,8 / 66,2 → 63,1 / 62,3 | 33,8 / 33,1 → 32,3 / 30,8 |
| Bhaal, blizzard | 60,2 / 58,6 → 60,0 / 59,8 | **120,8 / 117,6 → 60,2 / 60,0** | 0 → 0 | 0 → 0 | 0,2 → 0,2 | 0,2 → 0,2 |
| Bhaal, QTE | 59,2 / 60,0 → 59,2 / 60,0 | **120,0 / 121,5 → 60,0 / 60,8** | 0 → 0 | 0 → 0 | 20,8 → 21,5 | 25,4 → 26,2 |
| Bhaal, bris (`c18_sceau_2`, 2,5 s) | 60,0 / 59,6 → 56,4 / 60,0 | **121,2 / 120,0 → 57,2 / 60,8** | 0 → 0 | 0,4 / 0 → 0,4 | 68,4 / 66,0 → 65,6 / 66,4 | 89,6 / 81,2 → 86,8 / 87,6 |
| Bhaal, après le bris (3 s) | 59,3 / 60,3 → 60,0 / 60,0 | **118,7 / 120,7 → 60,0 / 60,0** | 0 → 0 | 0,3 → 0,3 | 37,0 / 39,0 → 37,7 / 37,7 | 101,3 / 102,0 → 102,3 / 101,7 |
| Générique | 21,0 / 22,8 → 22,2 / 7,8 | 26,5 / 28,3 → 27,7 / 10,7 | 0 → 0 | 0 → 0 | 0,7 → 1,0 / 0,3 | 50,7 / 53,2 → 47,3 / 13,2 |

**1024×880 et 880×1024** (mêmes tendances) : halos de canvas 2 737 à 2 765 → ≈ 60 par seconde sur Valurn / Amanea, ≈ 1 750 à 1 950 → 34 à 39 sur Iriana / Alamma ; QTE de Valurn / Amanea : `innerHTML` 20 → 0,8, mises en page ≈ 51 → 15,4, mutations ≈ 80 → 48 ; rappels d’animation sur Bhaal ≈ 105 à 121 → 47 à 61 (une image demandée par image affichée). La seconde passe v0.451 en 1024×880 a été perturbée par une charge extérieure sur le poste (FPS de toute la page à 15 à 50, y compris sur des scènes sans changement) ; elle est notée dans `tools/perf` mais n’est pas interprétée.

Lecture honnête :
- Sur ce poste, la plupart des scènes tournaient déjà près de 60 images par seconde : le gain ne se voit pas en FPS, il se voit dans le travail retiré (moitié moins de rappels d’animation sur Bhaal, ≈ 20 à 45 fois moins de changements de halo, HUD des QTE sans régénération, trois fois moins de mises en page pendant le QTE de Valurn / Amanea). C’est ce travail qui coûte sur un téléphone ; l’effet réel est à confirmer sur le Fold.
- Le **temps de script** total varie trop d’une passe à l’autre (± 10 ms/s) pour départager les versions dans le tableau ; en alternant base et branche dans la même session (880×1024, 3 passes, 5 s) : Valurn / Amanea 47,3 / 42,8 / 40,4 → 42,8 / 39,1 / 40,1 ms/s, Bhaal blizzard 44,5 / 46,1 / 47,3 → 44,8 / 45,8 / 39,6 ms/s. Égal ou un peu plus bas, pas davantage.
- Le bris à `c18_sceau_2` garde ses ≈ 65 mises en page par seconde : elles viennent de la surcouche (étape D), pas des éclats.
- Le générique reste limité par le décodage vidéo logiciel de ce poste sans GPU (FPS bas dans les deux versions, la passe 2 de la branche plus basse encore pendant la même perturbation) ; il n’a pas été touché.

**Identité visuelle**

| Vérification | Résultat |
|---|---|
| Particules : ancien contre nouveau dessin, 120 particules, 10 912 pixels dessinés | **0 octet différent** ; chaînes de couleur identiques sur 200 000 tirages |
| Bris du HUD isolé (HUD et éclats seuls), base contre v0.451, 8 instants de 0 à 1 400 ms | **0 pixel différent** aux trois tailles |
| Bris du HUD, écran complet (texte en cours de frappe masqué), 8 instants | **0 pixel différent** en 830×525 et 880×1024 ; en 1024×880, 0 de 800 à 1 400 ms, et des écarts entre 0 et 600 ms dus au coup d’entrée de Bhaal (minuteur à 280 ms) qui part avant ou après le gel selon la passe : écarts de même nature qu’entre deux passes de la base |
| Même géométrie des 32 éclats (styles identiques) quand la graine est la même | oui |
| Éclats avec et sans `contain: layout`, même image figée | 0 pixel différent (en 880×1024, à deux instants, écart égal au bruit entre deux captures identiques) |
| Barre du réflexe, `scaleX` contre `width` | identique à 100 % ; ailleurs, une seule colonne de pixels au bout de la barre est lissée différemment (10 pixels sur 7 360, écart ≤ 36 / 255), le dégradé est le même |

Captures : animations GIF côte à côte base / v0.451 produites par `tools/perf/bris_hud_visuel.py` (`bris-base-vs-v0451-<taille>[-isole].gif`).

**Logique des QTE (base contre v0.451, mêmes actions)**

| Scénario | v0.450 | v0.451 |
|---|---|---|
| `c17_m1_qte` sans appui : durée jusqu’à l’échec (8 essais, délai d’entrée 450 ms + 2 000 ms) | 2 490 à 2 573 ms | 2 488 à 2 571 ms |
| Appui avant le délai d’entrée | ignoré | ignoré |
| Appui à 750 ms (`c17_m1_qte`, `c18_ip_flux`, `c18_bh_blizzard_qte`) | réussite (`_r`) | réussite (`_r`) |
| Couche ouverte 1 s pendant le QTE | chrono suspendu, échec ≈ 1 s plus tard | idem |
| QTE inversé `c18_arcane_wait` sans appui | échec à 4 485 ms (`c18_arcane_brule`) | 4 468 ms (`c18_arcane_brule`) |
| … appui pendant l’armement | « Pas encore. Laisse-la venir à toi. », QTE continue | idem |
| … appui dans la fenêtre | `c18_bh_sync` | `c18_bh_sync` |

**Bris du HUD, cycle complet** (`bhaal_cycle.py`, 830×525)

| Mesure | v0.450 | v0.451 |
|---|---|---|
| Éclats au plus / conteneurs au plus | 32 / 1 | 32 / 1 |
| Rejouer `c18_sceau_2` et forcer deux rendus | aucun second bris | aucun second bris |
| Écouteurs posés sur des éclats (bris, puis reconstitution) | 32, puis 64 | 0 |
| Après défaite (`c18_bh_gameover_bhaal`), reprise, nouveau bris, changement de scène en plein bris | 0 éclat restant, classes retirées | idem |
| Observateurs actifs hors du duel contre Bhaal | 15 (les 2 du bris restent) | 13 |

### Résultats des tests

- Parcours complet des duels du final, épilogue et générique (`walk`, ports et dossier adaptés) : **identique à la v0.450** (1 035 relevés, seules différences : le texte de la bulle de version et les durées de lecture automatique, à ± 2 %), mêmes QTE, même échec S04 attendu, sauvegarde reprise en plein duel de Bhaal sans calque résiduel, pause des QTE, ancienne sauvegarde, calque du réflexe aux tailles du Fold, aucune erreur JavaScript.
- Duels historiques (`tools/finale-gen/old_duels_smoke.py`) : aucune erreur.
- Aucune erreur JavaScript dans les 12 parcours de mesure.
- `tools/finale-gen/duels.js` et `fusion/story-finale-duels.js` identiques ; `gen.py` relancé (1 366 paragraphes couverts, 0 manquant).

### Régressions éventuelles

Aucune constatée. Points d’attention :
- Les effets passent maintenant par une boucle commune : si un effet lève une erreur, seule sa propre boucle s’arrête (comme avant), les autres continuent.
- La fin de la barre du réflexe est lissée au sous-pixel près différemment (voir plus haut), sans effet visible.

### Limitations restantes

- Aucune mesure sur le vrai Fold ; le rendu GPU réel, le coût réel des halos et des éclats restent à confirmer.
- Les mises en page pendant le bris de Bhaal et le QTE d’Iriana viennent de la surcouche : étape D.
- Les sprites de halo précalculés n’ont pas été introduits : le halo canvas d’origine est désormais posé ≈ 60 fois par seconde au lieu de plusieurs milliers, et un sprite n’aurait pas été rigoureusement identique.

### Validation sur le Fold (5 minutes)

1. Ouvrir https://val1615.github.io/SylviniaVN/ dans Chrome, recharger une fois, mode développeur, moniteur « ⏱ Perf ».
2. `c17_m1` puis son QTE : les QTE doivent se jouer comme avant (même durée, même délai d’entrée) ; la barre doit se vider sans à-coup.
3. `c18_bh_blizzard` : neige et blizzard présents ensemble, comme avant.
4. `c18_sceau` puis `c18_sceau_2` : le HUD se brise une fois, les éclats tombent puis disparaissent.
5. Exporter le JSON du moniteur sur ces scènes et le transmettre.

### Prochaines optimisations pertinentes

1. Étape D : fin de la resynchronisation permanente de la surcouche (machine à écrire, `#gameCard`), observateurs resserrés, recopie du HUD par mises à jour ciblées.
2. Étape E : brancher les niveaux de qualité de SylviniaFX sur les profils graphiques.

## Étape D · v0.452 · Optimisation de la surcouche

### Méthode de mesure

- Même poste que les étapes précédentes : Chrome 156 sans interface ni GPU, piloté par Playwright, son coupé, `?nopreload=1`. **Émulation des tailles du Fold (830×525, 1024×880, 880×1024), pas le vrai téléphone.**
- `main` (v0.451, commit `119420c`) contre la branche, mêmes scènes dans le même ordre : récit en cours de frappe puis au repos (`s01`), Porte Noire (`c17_assaut`), Valurn / Amanea (`c17_m1` et son QTE), Iriana / Alamma (`c18_ip_maitrise`, QTE `c18_ip_flux`), Bhaal (`c18_bh_blizzard`, son QTE, `c18_sceau_2` pendant et après le bris), générique (`c19_bilan`).
- Relevés : passes de synchronisation `majJeu` par seconde et leur coût (moniteur interne activé 2 s, même coût des deux côtés), temps de script, mises en page et recalculs de style (protocole Chrome), mutations du DOM (document et Bibliothèque), `innerHTML`, FPS et p95.
- Identité visuelle : captures figées de la Bibliothèque (animations et vidéos arrêtées au même instant, même hasard déterministe, particules d'ambiance masquées des deux côtés) dans le récit, un choix, un duel, `c18_sceau`, `c19_serment_6` et après un aller-retour Classique → Bibliothèque, comparées pixel par pixel ; état lu dans les deux versions (scène, texte, locuteur, choix, HUD, interface visible).
- Outils (`tools/perf/`) : `mesure_surcouche.py`, `surcouche_visuel.py` + `surcouche_comparer.py`, `frappe_surcouche.py`, `profil_surcouche.py`. Ils prennent le port en argument (base 8941, branche 8942 pendant cette étape).

### Problèmes identifiés

**Confirmés par la mesure**

1. **`majJeu()` relancée ≈ 33 fois par seconde sans aucun changement.** Ce n'était pas le moteur : `majJeu` appelait `syncCouches()`, qui replanifiait `majJeu` 30 ms plus tard. Une boucle auto-entretenue, active sur tout l'écran de jeu, qui jouait aussi le rôle de « synchro permanente » (largeurs de jauges et textes réécrits sur place, que les observateurs ne voyaient pas). Coût : 15 à 37 ms de script par seconde. *Corrigé.*
2. **`lireMoteur()` relisait tout à chaque passe** : boutons clonés pour leurs libellés, expressions régulières sur le texte, `offsetWidth` des vidéos (lecture de mise en page forcée), HUD complet. *Corrigé (empreinte légère avant la relecture).*
3. **Globales du moteur lues par `eval`** à chaque accès (`state`, `S`, `A`, fonctions du moteur), y compris dans `SylviniaPerf.sceneNow`. *Corrigé.*
4. **Frappe de la Bibliothèque** : à chaque tick (33 ms), le `textContent` de **tous** les paragraphes était réécrit. *Corrigé.*
5. **Texte des combats relu pendant la frappe du moteur** : la première fois, le texte mémorisé était un fragment ; le texte qui grandissait changeait la clé et relançait la page entière ≈ 31 fois par seconde au début de `c18_sceau_2` (et d'autres scènes de combat), d'où un affichage plus tardif. *Corrigé.*
6. **Machine à écrire de l'interface classique tournant alors qu'elle est masquée** (`#app` en `display:none` sous la Bibliothèque) : réécriture de tous les nœuds texte et défilement (`scrollHeight`, lecture de mise en page) toutes les 24 ms. *Corrigé.*
7. **Recherche du calque de QTE** (`moteurPasse`) : un sélecteur `#stage [class*='QteLayer']` parcourait tout le document à chaque passe (≈ 0,2 ms). *Corrigé (même résultat, recherche limitée à `#gameCard`).*

**Seulement suspectés, laissés pour la suite**

- Les scripts de mise en page de l'interface classique (`syncCurrentVisualLayout`, `syncSceneReserve`, `syncV29Dialogue`, `syncV32`…) tournent encore à chaque `render()` et sur redimensionnement, même masqués. Ils ne tournent plus en continu (relevé au profileur : moins de 3 ms sur 5 s hors QTE) ; les couper à l'aveugle risquerait de fausser la mise en page des QTE rendus par le moteur, qui en dépendent. Non modifiés.
- Le badge DEV de scène était réécrit à chaque passe : corrigé au passage, sans effet mesurable hors mode développeur.

### Solutions apportées

- **Boucle cassée** : `syncCouches(depuisMaj)` ne replanifie plus `majJeu` quand elle est appelée par `majJeu`. Les autres appels (bascule, observateurs, fin de monde libre) gardent leur comportement.
- **Catégories de mise à jour** : chaque mutation de l'écran classique est classée (scène, décor, sprites, dialogue, choix, jauges, chrono, interface). Les écritures de mise en page sur `#gameCard` lui-même (variables CSS de l'interface classique) sont « interface » et ne réveillent plus la Bibliothèque. Les catégories sont comptées dans le moniteur (`adapter.cat.*`) seulement quand il est ouvert.
- **Rattrapage de la synchro permanente** : l'observateur de `#gameCard` regarde désormais aussi `style`, `hidden`, `src` et les textes réécrits sur place (`characterData`) ; c'est ce qui couvrait jusque-là la boucle (largeurs des jauges, décomptes). En plus, un **contrôle léger par empreinte toutes les 400 ms** sert de filet de sécurité.
- **Empreinte** : scène, définition de scène, mode DEV, décor, classes de la scène, vidéos, sprites, locuteur, titres, texte, boutons (avec leur identité, pour garder des boutons du moteur frais), HUD en combat. Si elle n'a pas bougé, rien n'est relu ni réécrit. Sinon : chemin léger d'avant (HUD sur place, sprites, texte du combat) si la clé de la page est la même, reconstruction complète sinon (inchangée).
- **Regroupement** : une passe au plus toutes les 30 ms ; une rafale de mutations ne la repousse plus indéfiniment. Pendant un QTE rendu par le moteur ou le monde libre, seules la structure et les classes réveillent l'adaptateur, comme avant.
- **Globales** : un lecteur compilé une fois par nom (`new Function`, portée globale, voit les `let`/`const`) remplace l'`eval` à chaque lecture ; les rares écritures gardent l'ancien mécanisme.
- **Frappe de la Bibliothèque** : même vitesse, même progression, même pas de 33 ms ; seul le nœud texte du paragraphe en cours change. Affichage instantané (vitesse 100, mode réduit, chronos de duel), auto, choix en fin de page, locuteur, pagination et journal passent par le même code qu'avant.
- **Frappe de l'interface classique masquée** : même cadence et même fin de frappe (lecture auto du mode bande-annonce inchangée), mais le texte complet est posé une fois et la boîte n'est plus défilée tant que la Bibliothèque la recouvre. Dès qu'elle redevient visible (QTE, bascule en Classique), la frappe reprend là où elle en est. Hors Bibliothèque, seuls les nœuds qui changent sont réécrits (même texte affiché).
- **Texte du combat** : le crochet qui mémorise le texte complet du moteur est posé dès la première passe, avant que la frappe ne commence.

### Fichiers modifiés

- `assets/ui/biblio-astrale/adapter.js` (cache `?v=58`)
- `index.html` (machine à écrire classique, caches incrémentés)
- `fusion/story-perf-core.js` (`sceneNow` sans `eval`, cache `?v=2`)
- `fusion/story-generique.js` (`GAME_VERSION` v0.452, bulle), `fusion/story-finale-cinema.js`, `tools/finale-gen/extra_c19.js` et `fusion/story-finale-s09.js` régénéré (bulle)
- `tools/perf/` (cinq scripts), ce document, `docs/production/finale_changelog.md`
- Aucun fichier d'image, de son ou de vidéo touché. `tools/finale-gen/duels.js` et `fusion/story-finale-duels.js` restent identiques (non modifiés).

### Mesures avant / après (Chrome sans GPU, v0.451 → v0.452)

**830×525**

| Scène | `majJeu` / s | coût `majJeu` ms/s | script ms/s | mises en page / s | mutations / s | FPS |
|---|---|---|---|---|---|---|
| Récit, frappe | **32,5 → 2,5** | **20,0 → 0,4** | 36,5 → 14,7 | **79 → 41** | 160 → 140 | 59,5 → 59,5 |
| Récit, repos | **32,5 → 2,5** | **22,9 → 0,3** | 28,6 → 3,5 | 0 → 0 | 1,7 → 1,7 | 60 → 59,7 |
| Porte Noire | **33 → 2,5** | 15,9 → 0,2 | 32,4 → 6,5 | **33,2 → 13,8** | 36,6 → 14,6 | 59,8 → 60 |
| Valurn / Amanea | 32,5 → 2,5 | 21,7 → 0,5 | 29,7 → 8,2 | 0,2 → 0,2 | 2,6 → 2,6 | 59,8 → 60 |
| Valurn / Amanea, QTE | 12,3 → 11,5 | 10,9 → 1,9 | 20,6 → 13,1 | 15,4 → 15,4 | 47,7 → 47,7 | 59,2 → 60 |
| Iriana / Alamma | 32,5 → 2,5 | 29,0 → 0,5 | 29,4 → 7,7 | 1,0 → 1,2 | 2,2 → 2,2 | 58,6 → 60 |
| Iriana / Alamma, QTE | 0 → 0 | 0 → 0 | 8,9 → 10,0 | 64,6 → 62,3 | 31,5 → 30,8 | 60 → 59,2 |
| Bhaal, blizzard | 33 → 2,5 | 17,3 → 0,5 | 27,5 → 9,0 | 0,2 → 0,2 | 0,2 → 0,2 | 60 → 58,2 |
| Bhaal, QTE | 0 → 0 | 0 → 0 | 9,3 → 10,7 | 21,5 → 20,8 | 26,2 → 25,4 | 59,2 → 60 |
| Bhaal, bris (`c18_sceau_2`) | **34 → 2,5** | **28,3 → 0,4** | 33,2 → 12,6 | **67,6 → 30,4** | **87,6 → 34,8** | 60 → 59,6 |
| Bhaal, après le bris | 32,5 → 2,5 | 21,9 → 0,6 | 31,6 → 10,3 | 9,0 → 9,0 | 32,3 → 9,3 | 60 → 60 |
| Générique | 0 → 0 | 0 → 0 | 6,2 → 6,3 | 0,7 → 0,7 | 52 → 56 | 22 → 24 |

**1024×880 et 880×1024** (mêmes tendances) : `majJeu` 30,5 à 33 → 2,5 par seconde partout hors QTE, son coût 15 à 37 → 0,2 à 0,75 ms/s ; temps de script hors QTE ÷ 2,5 à 5 (ex. Bhaal après le bris 63,0 → 11,7 ms/s en 1024×880) ; bris de `c18_sceau_2` 64 à 67 → 30 à 31 mises en page par seconde et ≈ 80 → 35 mutations ; récit en frappe 79 → 41 mises en page par seconde.

Lecture honnête :
- Les 2,5 passes par seconde restantes sont le contrôle d'empreinte (rien n'est relu si rien n'a changé) ; la passe coûte ≈ 0,15 ms.
- Les ≈ 30 mises en page par seconde qui restent pendant le bris et la frappe viennent de la frappe elle-même (une lettre à l'écran = une mise en page), le minimum pour garder la même animation.
- Pendant les QTE, rien ne change dans les chiffres : c'est l'interface classique qui est affichée, et l'adaptateur y était déjà presque au repos. Le temps de script des fenêtres QTE de 1,3 s varie de ± 5 ms/s d'une passe à l'autre ; au profileur, aucune fonction de l'adaptateur n'y dépasse 1 ms.
- Le générique reste limité par le décodage vidéo logiciel de ce poste sans GPU ; non touché.
- C'est le travail retiré qui compte sur le Fold ; l'effet réel est à confirmer sur l'appareil.

**Identité visuelle et comportement**

| Vérification | Résultat |
|---|---|
| Captures figées de la Bibliothèque, récit, duel, `c18_sceau`, `c19_serment_6`, retour de bascule, 3 tailles | **0 pixel différent** |
| Choix de combat (`c18_choix_arcane`) | 0 pixel en 880×1024 ; en 830×525 et 1024×880 seul un bandeau « Codex mis à jour » encore visible dans la v0.452, parce que le texte y est complet ≈ 0,5 s plus tôt (779 ms contre 1 262 ms, la page n'est plus relancée pendant la frappe du moteur) ; 7 s plus tard, **0 pixel différent** |
| État lu (scène, texte, locuteur, choix, HUD, interfaces visibles) dans les 5 scènes et pendant les bascules | identique aux 3 tailles |
| Bascule Bibliothèque → Classique → Bibliothèque (récit et duel) | même scène, même texte classique, même texte et HUD dans la Bibliothèque au retour |
| Frappe (`c19_serment_6`) | même progression lettre par lettre (3, 6, 9… 24), mêmes mutations, page complète, affichage instantané à vitesse 100 identique |
| Clic sur la page complète puis « Passer » | même enchaînement (`c19_bilan` puis `c19_fin`) ; la Bibliothèque affiche la scène suivante en moins de 60 ms au lieu de plusieurs centaines |

Captures côte à côte base / v0.452 : produites par `tools/perf/surcouche_visuel.py` (dossiers de base et de branche) puis comparées par `surcouche_comparer.py`.

### Résultats des tests

- Parcours complet des duels du final, épilogue et générique (`walk`, port et dossier adaptés) : **identique à la v0.451** (seules différences : le texte de la bulle de version et l'arrondi d'un temps restant de QTE en pause, 1 679,9 → 1 680 ms), mêmes QTE, même échec S04 attendu, QTE inversé, sauvegarde reprise en plein duel de Bhaal, ancienne sauvegarde, calque du réflexe aux tailles du Fold, aucune erreur JavaScript.
- Duels historiques (`tools/finale-gen/old_duels_smoke.py`) : sortie identique à la v0.451, aucune erreur.
- Aucune erreur JavaScript dans les mesures et les captures.

### Régressions

- Aucune constatée.

### Limitations restantes

- Mesures dans Chrome sur ordinateur, pas sur le Fold.
- Une modification de style seule sur un élément non observé (hors `#gameCard`) serait rattrapée par le contrôle d'empreinte en 400 ms au plus, au lieu de ≈ 30 ms avec l'ancienne boucle. Aucun cas de ce genre trouvé dans le parcours.
- Si l'on repasse en Classique pendant une frappe, le texte classique reprend à la position courante (il était complet sous la Bibliothèque) : un retour en arrière d'une fraction de seconde, invisible auparavant puisque masqué.

### Prochaines optimisations pertinentes

1. Étape E : profils graphiques (niveaux de qualité de SylviniaFX) et consolidation.
2. Scripts de mise en page de l'interface classique : les regrouper en une passe quand l'interface est visible, sans changer leurs règles.

## Étape E · v0.453 · Consolidation et profils graphiques

### Méthode de mesure

- Même poste : Chrome sans interface ni GPU, Playwright, son coupé, `?nopreload=1`. **Émulation des tailles du Fold (830×525, 1024×880, 880×1024), pas le vrai téléphone.**
- `main` (v0.452, `56788f3`, port 8941) contre la branche (port 8942), deux passes alternées par version.
- Interface classique : captures figées (animations arrêtées, canvas masqués, même hasard) du récit (`s01`), d'un choix (`c18_choix_arcane`), d'un duel (`c17_m1`), de `c18_sceau` et `c19_serment_6`, variables CSS de mise en page de `#gameCard` relevées, exécutions des correctifs de mise en page comptées par changement de scène (`tools/perf/classique_e.py`).
- Bibliothèque : mêmes captures figées et bascules que l'étape D, mesures `mesure_surcouche.py`.
- Profils : Bhaal (`c18_bh_blizzard`, `c18_sceau_2`) en Cinématique puis en Performance, facteur d'échelle 2 pour que la résolution des canvas compte (`bhaal_profils.py`, `bhaal_captures.py`) ; profil Automatique soumis à une charge artificielle de 30 ms par image puis relâché (`auto_hysteresis.py`) ; écran d'options dans les deux interfaces (`options_e.py`).

### Inventaire des scripts correctifs (§20)

- `index.html` enveloppe `render` **49 fois**, `go` **28 fois**, `choose` 2 fois, `setScreen` 2 fois. Chaque enveloppe ajoute un comportement de chapitre (anciens chapitres compris) : aucune n'a été fusionnée, l'ordre d'appel en dépend.
- **Dix planificateurs de mise en page de l'interface classique** relancés à chaque `render()` et redimensionnement, chacun avec un `requestAnimationFrame` et 2 à 4 minuteries : `syncSceneReserve` [60, 260 ms], `syncCurrentVisualLayout` [60, 240], `syncChoiceColumn` [70, 260], `syncV29Dialogue` [50, 180, 420], `syncV30CurrentVisual` [40, 140, 360], `syncV31MobileCurrent` [40, 160, 420], `syncV32` [40, 140, 360, 700], `syncV33Stats` [40, 160], v37 [35, 130, 340], v38 [30, 120, 330].
- Laissés de côté volontairement : la barre d'outils (`syncToolbar`) et la pulsation du décor (`forceBgKey`), que l'adaptateur lit.

### Problèmes identifiés

**Confirmés**
1. Les dix planificateurs tournaient chacun pour son compte : ≈ 230 à 390 exécutions de correctifs par changement de scène, dont beaucoup en double (plusieurs `render()` rapprochés), y compris sous la Bibliothèque où l'interface classique est masquée.
2. Aucun signal commun entre modules : chaque module observait le DOM ou enveloppait le moteur pour savoir qu'une scène, un duel, un QTE ou une cinématique commençait.
3. Pas de réglage pour alléger les effets sur un appareil qui peine.

**Suspectés, non traités**
- Plusieurs enveloppes de `render` relisent la scène à chaque appel ; leur coût n'apparaît pas au profileur (moins de 1 ms par rendu). Non modifiées.

### Solutions apportées

- **Passe commune de mise en page classique** (`window.SylviniaClassicLayout`, `story-perf-core.js`) : chaque planificateur garde ses fonctions, ses règles et **ses délais**, mais confie sa demande à un ordonnanceur unique : exécution dans l'ordre d'installation, une demande déjà prévue à moins de 12 ms près n'est pas dupliquée, une seule minuterie pour l'échéance la plus proche. Quand la Bibliothèque recouvre l'interface classique (hors QTE), les demandes sont mises de côté, puis rejouées ([0, 60, 240 ms]) dès que l'interface classique redevient visible (QTE, bascule). L'ancien code reste en repli si l'ordonnanceur est absent.
- **Bus d'événements internes** (`window.SylviniaBus`, branché sur `SylviniaPerf`, sans rien remplacer) : `scene:enter`, `scene:exit`, `scene:rendered`, `ui:ready`, `ui:changed`, `duel:start`, `duel:update`, `duel:end`, `qte:start`, `qte:tick` (seulement s'il est écouté), `qte:end`, `settings:changed`, `cinematic:start`, `cinematic:end`, plus `perf:profile`, `app:hidden`, `app:visible`. API `on`, `off`, `once`, `emit`, `events()`, `listeners()`, `history()` (60 derniers, moniteur ouvert).
- **Profils graphiques (§21)**, réglage `sylvinia_perf_profil` :

| Profil | Qualité SylviniaFX | Résolution max. des canvas | Particules secondaires (ambiances) | Effets décoratifs (particules de la Bibliothèque) | Téléchargements simultanés (chargement / jeu) | Cache décodé |
|---|---|---|---|---|---|---|
| Automatique (par défaut) | suit l'appareil | | | | | |
| Cinématique | haute (quantités d'origine) | inchangée | 60 i/s | toutes | inchangés | inchangé (128 Mo) |
| Équilibré | moyenne | ×1,25 | 60 i/s | 60 % | 3 / 2 | 112 Mo |
| Performance | basse | ×1 | 30 i/s | aucune | 2 / 1 | 96 Mo |

  - Les profils ne font que **baisser** des valeurs ; Cinématique est exactement le comportement d'avant. « Nombre d'effets simultanés » = plafond du budget de particules commun à tous les effets (260 / 150 / 80).
  - Jamais touchés : sprites, narration, règles des combats, durées des QTE, images clés, cinématiques essentielles.
  - Priorités : animations réduites et accessibilité d'abord ; le réglage « Effets intenses / doux » des duels s'applique en plus (le plus sobre des deux l'emporte).
  - **Automatique** : commence au niveau Cinématique ; fenêtres de 2 s ; descend d'un cran après 2 fenêtres de médiane > 24 ms (au plus une fois toutes les 6 s), remonte d'un cran après 5 fenêtres de médiane < 18 ms (au plus une fois toutes les 15 s) ; une pause de plus de 250 ms (onglet en arrière-plan) remet la fenêtre à zéro.
- **Option dans les deux interfaces** : onglet « Performances » des Réglages de la Bibliothèque (quatre fiches dorées semi-transparentes), et carte « Performances » dans l'accordéon Options de l'écran titre classique (`fusion/story-perf-options.js`, mêmes polices Cinzel et Cormorant). Fiches de 50 à 56 px de haut, lisibles au doigt aux trois tailles.

### Fichiers modifiés

- `fusion/story-perf-core.js` (bus et passe commune, `?v=3`), `fusion/story-fx-engine.js` (profils, `?v=2`), `fusion/story-chapter-preload.js` (`?v=5`), nouveau `fusion/story-perf-options.js`
- `tools/finale-gen/duels.js` = `fusion/story-finale-duels.js` (identiques : événements de duel et de QTE, résolution via le profil), `fusion/story-finale-atmos.js`, `fusion/story-finale-cinema.js`
- `assets/ui/biblio-astrale/adapter.js` (`?v=59`), `adapter.css`
- `index.html` (dix planificateurs, caches), `fusion/story-generique.js` (`GAME_VERSION` v0.453), `tools/finale-gen/extra_c19.js` et `fusion/story-finale-s09.js` régénéré (bulle)
- `tools/perf/` (cinq scripts), ce document, `docs/production/finale_changelog.md`
- Aucun fichier d'image, de son ou de vidéo touché.

### Mesures avant / après (Chrome sans GPU, v0.452 → v0.453)

**Interface classique, exécutions des correctifs de mise en page par changement de scène (3,5 s)**

| Taille | Récit | Choix | Duel | `c18_sceau` | `c19_serment_6` |
|---|---|---|---|---|---|
| 830×525 | 231 → 43 | 390 → 28 | 255 → 43 | 305 → 41 | 251 → 41 |
| 1024×880 | 239 → 43 | 348 → 75 | 259 → 43 | 309 → 37 | 239 → 43 |
| 880×1024 | 223 → 39 | 358 → 59 | 229 → 43 | 263 → 41 | 223 → 43 |

Côté v0.452, les passes des planificateurs v37 et v38 (fonctions anonymes nommées `sync`) sont déduites : total des `sync` moins ceux qui restent en v0.453 (barre d'outils et décor, non regroupés).

Mises en page Chrome par changement de scène inchangées (13 à 148 selon la scène, ± 3), temps de script dans le bruit (± 5 ms) : le navigateur regroupait déjà une partie des passes. C'est le travail en double qui disparaît.

**Bibliothèque, profil par défaut** : mêmes chiffres qu'en v0.452 à la marge de bruit près (deux passes par version ; ex. Bhaal bris 830×525, script 11,7 / 16,6 → 16,3 / 14,2 ms/s, 30 mises en page par seconde des deux côtés). Attendu : l'étape ne touche pas la synchronisation de la surcouche, et le profil par défaut reste au niveau Cinématique tant que l'appareil suit.

**Bhaal, Cinématique → Performance (facteur d'échelle 2, deux passes)**

| Taille | Scène | Particules (duel / ambiance) | Canvas | Temps de tâche ms/s | FPS |
|---|---|---|---|---|---|
| 830×525 | blizzard | 37 / 36 → 17 / 16 | 1245×788 → 830×525 | 141 à 150 → 84 à 85 | 60 → 59 |
| 830×525 | `c18_sceau_2` | idem | idem | 144 à 149 → 86 à 97 | 60 → 60 |
| 1024×880 | blizzard | 74 / 28 → 33 / 16 | 1536×1320 → 1024×880 | 165 à 175 → 99 à 100 | **50,5 à 50,8 → 58,3 à 58,5** |
| 1024×880 | `c18_sceau_2` | idem | idem | 202 à 220 → 105 à 110 | 60 → 60 |
| 880×1024 | blizzard | 74 / 28 → 33 / 16 | 1320×1536 → 880×1024 | 170 à 173 → 105 à 106 | 52,7 à 56,7 → 54,3 à 58,5 |
| 880×1024 | `c18_sceau_2` | idem | idem | 207 à 216 → 107 à 109 | 59 à 60 → 60 |

**Automatique** (charge artificielle de 30 ms par image pendant 14 s, puis rien) : Cinématique → Équilibré à 3,5 s → Performance à 9,6 s ; fin de la charge à 14 s ; Performance → Équilibré à 25,7 s → Cinématique à 41,8 s. Aucune oscillation.

**Identité visuelle et comportement**

| Vérification | Résultat |
|---|---|
| Interface classique, 5 scènes × 3 tailles | 0 pixel différent sur 13 captures ; 8 et 3 pixels sur `c18_sceau` (830×525, 880×1024), sous le seuil visible |
| Variables de mise en page classiques | identiques, sauf `--vnContentColumn` sur 2 captures, qui varie aussi d'un lancement à l'autre de la v0.452 (64 % / 70 %) sans effet à l'écran |
| Bibliothèque, mêmes captures que l'étape D | 0 pixel différent, sauf le bandeau « Codex mis à jour » du choix (même cause qu'en D) et un écart de lissage moyen de 0,19 / 255 sur le sprite en Classique après bascule (880×1024), sans décalage |
| État lu, bascules dans les deux sens, 3 tailles | identique |

Captures : écran d'options des deux interfaces, avant et après choix du profil Performance, et comparaisons Bhaal côte à côte (`options_e.py`, `bhaal_captures.py`).

### Résultats des tests

- Parcours complet des duels du final, épilogue et générique : identique à la v0.452 (bulle de version et arrondi d'un temps de QTE en pause, 1 680 → 1 679,9 ms), aucune erreur JavaScript.
- Duels historiques (`old_duels_smoke.py`) : sortie identique à la v0.452.
- `tools/finale-gen/duels.js` et `fusion/story-finale-duels.js` identiques ; `node --check` sur tous les fichiers modifiés.

### Régressions

- Aucune constatée.

### Limitations restantes

- Mesures dans Chrome sur ordinateur, pas sur le Fold. Sur un poste lent sans GPU, le profil Automatique peut descendre d'un cran sur les scènes lourdes, ce qui est son rôle.
- Le générique n'émet pas encore `cinematic:start` / `cinematic:end`.
- Les 49 enveloppes de `render` restent en place : les fusionner demanderait de rejouer chaque chapitre historique, pour un gain non mesurable.

### Prochaines optimisations pertinentes

1. Étape F : validation et stabilisation, procédure de test sur le Fold (livrée en v0.454).
2. Faire écouter le bus aux modules qui observent encore le DOM pour savoir qu'un duel ou un QTE commence.

## Étape F · v0.454 · Validation et stabilisation

### Méthode de mesure

- Même poste : Chrome sans interface ni GPU, Playwright, son coupé, `?nopreload=1`, hasard déterministe. **Émulation des tailles du Fold (830×525, 1024×880, 880×1024), pas le vrai téléphone.**
- Référence : **v0.448** (`562bf3f`, avant le Projet Fluidité, port 8941) contre la branche v0.454 (port 8942), mêmes scènes, même ordre, 2,5 s d'attente puis 3 s de mesure par scène.
- Outils (`tools/perf/`) : `parcours_f.py` (scènes de référence du §22), `session_longue.py` (session longue accélérée), `fuites_f.py` (chaque action répétée seule pour trouver l'origine d'une croissance), `sauvegardes_f.py` (§25).
- La passe en 1024×880 du premier parcours a été faussée par une régénération lancée en parallèle sur le même poste (Studio à 135 ms de script par seconde alors qu'il n'est pas touché) ; elle a été refaite seule, ce sont ces chiffres qui sont donnés.

### Scènes de référence (§22), v0.448 → v0.454

Temps de script (ms par seconde de jeu), 1024×880 :

| Scène | Script ms/s | Mises en page / s | FPS |
|---|---|---|---|
| Menu (Bibliothèque) | 1,8 → 2,1 | 0,3 → 0,3 | 9,7 → 10,3 (vidéo du titre, décodage logiciel) |
| Ancien chapitre (`s01`) | 26,7 → 3,2 | 5,7 → 5,0 | 60 → 60 |
| Ancien chapitre (`c10_02`) | 24,8 → 3,2 | 0,3 → 0,3 | 60 → 60 |
| Tia / Amanea (`c16_tia_eclat`) | 23,9 → 2,8 | 0,3 → 0,3 | 59,7 → 60 |
| Porte Noire (`c17_assaut`) | 28,4 → 7,9 | 61 → 30,3 | 58 → 60 |
| Métamorphose d'Amanea | 23,6 → 3,1 | 14,7 → 4,0 | 60 → 60 |
| Valurn / Amanea (`c17_m1`) | 40,2 → 10,7 | 0 → 0 | 60 → 60 |
| Draven (`c18_dp_intro`) | 52,2 → 2,8 | 0,3 → 0,3 | 58,7 → 60 |
| Iriana / Alamma | 35,4 → 8,1 | 2,0 → 2,0 | 38,7 → 43,3 |
| Souvenirs des jumelles | 24,0 → 4,0 | 43 → 31 | 59,7 → 60 |
| Bhaal, blizzard | 46,1 → 11,4 | 0,3 → 0,3 | 46,7 → 50,7 |
| Bhaal, bris (`c18_sceau_2`) | 62,6 → 12,8 | 39,3 → 30,3 | 57 → 60 |
| Source | 48,1 → 10,2 | 17,7 → 12,3 | 60 → 60 |
| Transformation d'Hylee (`c18_remerii_tombe`) | 36,4 → 2,9 | 22,3 → 0 | 36,3 → 43,7 |
| Retour à Al'Gratal (`c19_trone`) | 36,2 → 3,1 | 32 → 26 | 59,7 → 60 |
| Générique | 20,7 → 13,3 | 4,0 → 5,0 | 18 → 21 (vidéo, décodage logiciel) |
| Codex | 9,0 → 9,2 | 0,3 → 0,3 | 39 → 43 |
| Studio | 1,3 → 1,2 | 0 → 0 | 60 → 60 |

830×525 et 880×1024 : même tendance, temps de script des scènes de jeu divisé par 4 à 16 (médiane × 0,13 en 830×525, × 0,18 en 880×1024), temps de tâche total médian × 0,73 et × 0,88. Les images de plus de 50 ms restent rares des deux côtés (2 → 5 et 6 → 7 sur 15 scènes, dans le bruit de ce poste). Aucune erreur JavaScript dans les deux versions.

### Session longue (≥ 30 minutes, accélérée)

Un cycle = 15 scènes de 6 chapitres, un QTE laissé filer, sauvegarde, Game Over, reprise de la sauvegarde, souvenirs, Bhaal et son bris, Source, transformation d'Hylee, Al'Gratal, bascule Classique ↔ Bibliothèque (avec un duel en Classique), Codex, Réglages, écran titre, passage en arrière-plan simulé (2,5 s), changement de taille du Fold, et le générique un cycle sur quatre. Relevé après ramassage de la mémoire, toujours sur `s01`. 15 cycles par version (≈ 21 minutes réelles chacune, l'équivalent de plusieurs heures de jeu en actions), puis 8 cycles sur la version corrigée.

| Compteur, cycle 1 → 15 | v0.448 | v0.453 (avant correctif) | v0.454 (cycles 1 → 8) |
|---|---|---|---|
| Écouteurs d'événements | 424 → 730 (**+18 par cycle**) | 440 → 749 (+18 par cycle) | 440 → 471 (+24 une fois au générique, puis stable) |
| Nœuds du DOM (vivants + retenus) | 32 612 → 35 380 (+110 par cycle) | 32 886 → 35 654 | 32 886 → 33 830 (générique une fois, puis stable) |
| Intervalles actifs | 15 à 16 | 18 à 19 | 18 à 19, stable |
| Observateurs actifs | 17 | 18 | 18, stable |
| Canvas | 1 → 4 (après le premier générique) | 1 → 4 | 1 → 4, stable |
| Tas JavaScript | 8,6 → 10,0 Mo | 8,8 → 10,4 Mo | 8,9 → 10,0 Mo |
| Erreurs JavaScript | 0 | 0 | 0 |

**Cause confirmée et corrigée** : l'écran titre de la Bibliothèque posait à chaque affichage un écouteur clavier sur `window` qui ne se retirait qu'à la touche suivante. Sur téléphone, sans clavier, il ne partait jamais et retenait l'ancien écran titre : **109 nœuds et 18 écouteurs détachés par visite** (mesuré par `fuites_f.py` : titre → jeu répété 6 fois). Désormais un seul écouteur à la fois, retiré quand un nouvel écran titre est construit ; même comportement des touches. Après correctif : 0 nœud et 0 écouteur par visite.

**Vérifié sans croissance** (par action répétée seule) : changements de scène et de chapitre, duels, Bhaal et son bris, bascules d'interface, Codex et Réglages, arrière-plan, changements de taille, Game Over et reprise, générique terminé par « Retour au menu principal ».

**Restes, seulement suspectés, non corrigés** :
- Aller-retour artificiel entre un souvenir (`c18_souvenirs_2`) et `c18_choix_hylee` : ≈ 21 nœuds et 1 écouteur par aller-retour. Ce saut n'existe pas en jeu normal.
- Tas JavaScript : ≈ + 0,15 Mo par cycle de 25 scènes dans les deux versions, sans nœuds ni écouteurs en plus ; vraisemblablement le journal de lecture, non vérifié.
- Dans la session, le générique est quitté de force (scène suivante imposée) : la passerelle de fin reste alors ouverte avec sa vidéo. En jeu, le bouton « Retour au menu principal » la ferme bien (vérifié : 0 vidéo en lecture ensuite).

### Sauvegardes et compatibilité (§25)

- Partie jouée en v0.448 (chapitre XVIII par le moteur, générique à `c19_bilan` passé, statistiques non nulles, mode DEV actif), sauvegardée (`sylvinia_vn_v82`, `sylvinia_vn_parcours_v1`, `sylvinia_vn_chronique_tome1_v1`, réglages), puis rechargée telle quelle en v0.454 : **état complet chargé identique octet pour octet** (scène, 17 flags, statistiques, Codex : 3 entrées, 13 images, 6 musiques ; chronique du générique personnalisé identique ; mode DEV conservé), reprise sur `c19_fin` sans erreur.
- Reprise en plein duel de Bhaal, ancienne sauvegarde sur `c18_ouverture`, échec de QTE puis reprise, pause pendant un QTE : identiques à la v0.453 (`walk`).
- Duels historiques (`old_duels_smoke.py`) : sortie identique.
- `tools/finale-gen` : régénération complète (`gen.py`) sans aucune différence avec les fichiers du dépôt ; `tools/finale-gen/duels.js` et `fusion/story-finale-duels.js` identiques.

### Fichiers modifiés

- `assets/ui/biblio-astrale/adapter.js` (écouteur clavier de l'écran titre, cache `?v=60`)
- `fusion/story-generique.js` (`GAME_VERSION` v0.454, bulle, annonce `cinematic:start` / `cinematic:end` sur le bus, sans écouteur ni effet sur le générique, cache `?v=27`)
- `fusion/story-finale-cinema.js` (bulle, `?v=24`), `tools/finale-gen/extra_c19.js` et `fusion/story-finale-s09.js` régénéré (bulle, `?v=27`)
- `tools/perf/` (quatre scripts), ce document, `docs/production/finale_changelog.md`
- Aucun fichier d'image, de son ou de vidéo touché.

### Résultats des tests

- Parcours complet des duels du final, épilogue et générique : identique à la v0.453. Une première passe a sauté une page (`c18_attaque`, 71 → 70 pas) ; refaite, 71 pas comme avant : artefact de cadence du robot de test.
- Aucune erreur JavaScript dans les parcours, la session longue et les tests.

### Régressions

- Aucune constatée.

### Limitations restantes

- Tout est mesuré dans Chrome sur ordinateur, sans GPU. Le Fold reste à confirmer avec la procédure ci-dessous.
- Le menu et le générique restent limités par le décodage vidéo logiciel de ce poste (≈ 10 et ≈ 20 images par seconde ici) ; sur le téléphone, le décodage est matériel.
- Les points seulement suspectés ci-dessus.

## Synthèse finale · critères d'acceptation (§28)

| Critère | État | Preuve |
|---|---|---|
| Amélioration mesurable de la fluidité | **Atteint en émulation** | Script des scènes de jeu ÷ 4 à 16 contre la v0.448 ; Bhaal blizzard 46,7 → 50,7 FPS (Cinématique) et jusqu'à 58 en Performance (1024×880) ; transformation d'Hylee 36 → 44 FPS. À confirmer sur le Fold. |
| Traitements inutiles significativement réduits | **Atteint** | Synchro de la surcouche 33 → 2,5 par seconde (D) ; halos de particules 2 770 → 60 par seconde (C) ; lectures du stockage 110 à 240 → 0 par seconde (A) ; correctifs de mise en page classiques ≈ 230 à 390 → 28 à 75 par changement de scène (E) ; vidéos du menu en pause pendant la partie (B). |
| Mémoire plus stable | **Atteint en émulation** | Cache décodé plafonné à 128 Mo (B) ; écouteurs et nœuds stables sur une session longue après correctif (F, + 18 écouteurs par visite du titre supprimés). |
| QTE fiables | **Atteint** | Durées, fenêtres, QTE inversés, pénalités, Game Over et pauses identiques (C, rejoués à chaque étape) ; appui jugé à son horodatage réel. |
| Bibliothèque : architecture et apparence | **Atteint** | Même chaîne moteur → interface classique → adaptateur → Bibliothèque ; captures identiques au pixel près à chaque étape. |
| Interface classique fonctionnelle | **Atteint** | Captures classiques identiques (E), bascule dans les deux sens vérifiée (D, E, F). |
| Sprites en PNG | **Atteint** | Aucun fichier d'image, de son ou de vidéo modifié de A à F. |
| Effets cinématographiques intacts | **Atteint** | Profil par défaut = rendu d'origine ; bris du HUD, blizzard, souvenirs, transformation d'Hylee identiques au pixel près. |
| Sauvegardes compatibles | **Atteint** | Sauvegarde v0.448 rechargée en v0.454 avec un état identique (F). |
| Aucune fonctionnalité importante disparue | **Atteint** | Parcours des duels, Codex, Studio, Chroniques Alternatives non touchées, mode DEV, générique personnalisé. |

## Validation sur le vrai Fold (5 minutes)

1. Ouvrir https://val1615.github.io/SylviniaVN/ dans Chrome, recharger une fois, vérifier la bulle « v0.454 » sur l'écran titre.
2. Reprendre ta partie habituelle : la scène, les statistiques et le Codex doivent être ceux d'avant (aucune réinitialisation).
3. Réglages › Performances : laisser **Automatique**. Activer le mode développeur, toucher la pastille **« ⏱ Perf »**.
4. Avec « DEV · aller à une scène », 30 secondes chacune, plié puis déplié : `c17_m1` (lancer le QTE), `c18_bh_blizzard`, `c18_sceau_2` (le HUD doit se briser une seule fois), `c18_remerii_tombe` (Hylee aux cheveux blancs), `c19_bilan` (générique jusqu'à la passerelle, puis « Retour au menu principal »).
5. Noter les FPS du moniteur et toucher « Exporter JSON » sur Bhaal ; si ça saccade, passer en **Performance** et refaire `c18_bh_blizzard` pour comparer.
6. Basculer une fois en Classique puis revenir, mettre l'appli en arrière-plan 10 secondes puis revenir : la neige doit repartir, rien ne doit rester figé.

## Bilan global A → F (Chrome sans GPU, émulation du Fold)

| Étape | Version | Gain principal mesuré |
|---|---|---|
| A | v0.449 | Moniteur de performances ; lectures du stockage par les duels 110 à 240 → 0 par seconde ; dimensions de l'écran relues 60 à 74 → 4 à 13 fois par seconde ; reprise des effets après l'arrière-plan |
| B | v0.450 | Scène courante prête 4,4 → 2,9 s (chapitre XVI) ; écran de chargement 2 700 → 7 dessins par seconde ; cache d'images 183 → 128 Mo ; vidéos du menu en pause pendant la partie |
| C | v0.451 | Une seule boucle d'effets ; halos 2 770 → 60 par seconde ; HUD des QTE reconstruit une fois (mises en page ≈ 52 → 16 par seconde) ; appui de QTE à l'horodatage réel |
| D | v0.452 | Synchro de la Bibliothèque 33 → 2,5 par seconde ; script hors QTE ÷ 2,5 à 5 ; frappe 79 → 41 et bris 68 → 30 mises en page par seconde |
| E | v0.453 | Correctifs classiques ≈ 230 à 390 → 28 à 75 par changement de scène ; bus d'événements ; profils graphiques (Bhaal 50,5 → 58,4 FPS en Performance) |
| F | v0.454 | Rétention de l'écran titre supprimée (18 écouteurs et 109 nœuds par visite) ; v0.448 → v0.454 : script des scènes de jeu ÷ 4 à 16 ; sauvegardes v0.448 compatibles |
