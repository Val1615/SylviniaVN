# Outils, code et vérifications

Revenir à l’[entrée obligatoire](README.md) pour les consignes et les passations. Les liens mènent aux outils d’origine : pas de copie à maintenir.

| Chantier | Point d’entrée |
|---|---|
| Comprendre les deux modes et leur séparation | [Architecture de la fusion](../FUSION_ARCHITECTURE.md) |
| Éditer un chapitre avec le Studio | [Guide du Studio](../studio/LISEZ_MOI_STUDIO.md) et [architecture du Studio](../studio/ARCHITECTURE.md) |
| Mode Histoire | [Entrée du jeu](../index.html), [code de fusion](../fusion/), [tests](../tests/) |
| Générer ou contrôler le final Tome I | [Guide du générateur du final](../tools/finale-gen/README.md) |
| Chronique Alternative | [Guide du mode](../chronique-alternative/README.md), [sources React](../chronique-alternative/source/src/), [commandes du projet](../chronique-alternative/source/package.json) |
| Bellirith–Valurn | [Passation](chroniques-alternatives-bellirith-valurn.md) et [fiche technique de la voie D](../chronique-alternative/source/docs/BV_VOIE_D.md) |

Pour un changement CA, lancer les vérifications pertinentes depuis `chronique-alternative/source/` : par exemple `npm run test:bv-cross` et `npm run test:rhythm` pour Bellirith–Valurn. Le manifeste fait foi pour les commandes, dont `npm test` et `npm run build`. Tester aussi dans l’interface réellement utilisée avant d’annoncer un résultat publié. Indiquer dans la passation ce qui n’a pas été vérifié.
