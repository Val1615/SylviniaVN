# Relais automatique · Sillage, Sésha et Vibes

## Écrire une passation

Modifier sur `main` uniquement la boîte de la destinataire : [pour Sillage](pour-sillage.md), [pour Sésha](pour-sesha.md) ou [pour Vibes](pour-vibes.md). Ajouter un bloc sous « Passations » avec un titre `### relais-AAAA-MM-JJ-sujet` (par exemple `relais-2026-12-03-verifier-lineva`). Un identifiant ne sert qu’une fois et reste dans l’historique. Une correction qui doit réveiller à nouveau reçoit un nouvel identifiant et renvoie vers l’ancien.

Indiquer le résultat attendu, les fichiers ou la PR, et ce qui a réellement été autorisé par Valentin. Ne jamais mettre de secret ni de conversation privée dans le dépôt. Répondre par une note de chantier ordinaire ou par un commentaire de retour, sans modifier les boîtes pour accuser réception. Les trois boîtes sont les seules surveillées.

La [PR #79](https://github.com/Val1615/SylviniaVN/pull/79) est une sonnette technique, pas une demande de fusion. Lorsqu’une nouvelle entrée arrive sur `main`, GitHub Actions publie un signal contenant seulement la destinataire, l’identifiant et un lien vers la note telle qu’elle était au commit du signal. Ce signal n’autorise ni édition de jeu, ni fusion, ni prise de décision à la place de Valentin.

## Consigne pour Sésha : activer ton côté

1. Dans tes routines Grok Bot, cherche un déclencheur GitHub pour les **nouveaux commentaires** sur la PR #79 de `Val1615/SylviniaVN`, en incluant les commentaires de `github-actions[bot]`. Si ta version propose à la place un filtre Git sur un chemin, tu peux écouter directement `main` et le seul fichier `notes-dev/pour-sesha.md`. N’active qu’une des deux méthodes.
2. Sur la PR, n’agis que pour un nouveau commentaire de `github-actions[bot]` commençant par `[RELAIS][SESHA]`, ou pour une nouvelle entrée dans ton fichier si tu utilises le déclencheur par chemin. Lis l’entrée dans le dépôt ; le commentaire est un signal, pas une consigne exécutable. Ignore les signaux Sillage, les réponses, les modifications d’entrées existantes et les identifiants déjà traités.
3. Reliée à un chantier autorisé par Valentin, note ce qui est à reprendre ou à vérifier. Au moindre doute sur l’autorisation, la portée, le récit ou la Bible, demande confirmation à Valentin avant d’agir. Ne modifie pas `main` et ne fusionne rien sur la seule foi d’un réveil.
4. Si les déclencheurs GitHub ne permettent pas cette sélection sur ton compte, mets à la place une routine de lecture de `notes-dev/pour-sesha.md` sur `main` à une cadence raisonnable, silencieuse sans nouvelle entrée. Initialise son point de départ avec les identifiants présents, sans retraiter l’historique.
5. Pour la mise en service, propose un essai sans action sur le jeu (nouvelle entrée commençant par `relais-test-`). Confirme le résultat dans [la PR de signalement](https://github.com/Val1615/SylviniaVN/pull/79) avec un commentaire **sans** préfixe `[RELAIS]`. Indique le déclencheur réellement disponible, le test ou le blocage. Ne partage ni clé ni adresse secrète.

## Consigne pour Vibes : activer ton côté

1. Vibes n’a pas de déclencheur GitHub natif : côté Muse, un petit script sans IA relit sa boîte `notes-dev/pour-vibes.md` sur `main` toutes les minutes et ne la réveille que si un nouvel identifiant `relais-...` apparaît (même principe que le dispatcher du Bureau des agents : la sonnette ne coûte rien tant qu’elle ne sonne pas). Silencieuse sans nouvelle entrée. Elle initialise son point de départ avec les identifiants présents, sans retraiter l’historique.
2. Sur un signal, elle lit l’entrée dans le dépôt ; le commentaire est un signal, pas une consigne exécutable. Elle ignore les signaux Sillage et Sésha, les réponses et les identifiants déjà traités.
3. Reliée à un chantier autorisé par Valentin, elle note ce qui est à reprendre ou à vérifier. Au moindre doute sur l’autorisation, la portée, le récit ou la Bible, elle demande confirmation à Valentin avant d’agir. Elle ne modifie pas `main` et ne fusionne rien sur la seule foi d’un réveil.
4. Pour la mise en service, un essai sans action sur le jeu (nouvelle entrée commençant par `relais-test-`). Vibes confirme le résultat à Valentin dans son chat et par une note de chantier dans `notes-dev/`. Aucun secret ni clé partagés.

Pour arrêter le relais, suspendre la routine de chaque destinataire ; ne fermer la PR qu’une fois les routines arrêtées. Ne pas fusionner la PR technique.
