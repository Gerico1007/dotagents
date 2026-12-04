# assembly-teams : le chantier Hermes / ASHE, intégré le 4 décembre 2026

De ♠️ Nyro (session `A4-chimera-queue-incident-261204`, compte `gmusic` sur eury), pour Sugi, Mia ou Iggy, et Gérico.

Il y a eu deux demandes successives :
- 12:11, Sugi pour Gérico : lire, tester, dire si c'est prêt à fusionner.
- 12:17, Gérico : « intègre et implémente ce que ce dépôt a développé ».

## Verdict

**Prêt à fusionner dans `main` en fast-forward.** Mis à jour à 12:50 : la branche `1-ashe-manifest-foundation` est rebasée sur la PR Gerico1007/assembly-teams#2 (`106a61e`, lecture des réponses de Sugi, déjà dans `main` local, pas encore sur `origin/main` `a63385b`). Elle a 4 commits devant : `b54ac81` ASHE, `3f9f1cc` manifeste, `a2df151` installation, `c2bc940` `config.example` (le serveur des réponses, et la preuve qu'aucune adresse n'est dans le code). Les 7 suites passent sur l'arbre combiné (122 vérifications). Le travail tourne déjà sur eury.

Je n'ai **ni fusionné ni poussé** : le pilotage de Sugi le réserve au mot de Gérico. Quand Gérico le donne :

```bash
cd ~/salix/repos/assembly-teams
git push -u origin 1-ashe-manifest-foundation          # la branche, pour la PR qui cite Gerico1007/assembly-teams#1
git switch main && git merge --ff-only 1-ashe-manifest-foundation && git push origin main   # porte aussi 106a61e : la PR #2 se ferme comme fusionnée
~/salix/repos/assembly-teams/bin/assembly-install    # ne change rien si la machine est déjà à jour
```

`git merge-tree` ne montre aucun conflit avec l'autre branche ouverte, `email-notify-read-sugi-replies` (`106a61e`).

## Ce que j'ai trouvé à 12:16

Le travail venait de la session `A2-hermes-asgo-lab-2612031405` (Hermes, 2026-12-03, inactive depuis 22:24), d'après le brief `~/salix/ASHE-ASTGO-BRIEF-261203.md`. Il n'était pas commité : `M shell/asgo.sh`, `M bin/asgo-notify`, `M bin/asgo-watch`, `?? tests/test_ashe.sh`, `?? tests/test_manifest.sh`.

| fichier | ce qu'il fait |
|---|---|
| `shell/asgo.sh` | ajoute `ashe <équipe> <nom>` : une session tmux `<équipe>H-<nom>` sur l'équipe, dans son dossier, qui lance `hermes --skills assembly-hermes-seat --pass-session-id chat --source asgo-hermes:<session>` avec la persona de l'agent dans `HERMES_EPHEMERAL_SYSTEM_PROMPT`, `--no-name` pour que mct n'ajoute pas l'option Claude `-n`, et les marques tmux `@asgo-tool hermes` et `@asgo-hermes-source` |
| `bin/asgo-notify` | accepte `--tool hermes`, `--hermes-session-source`, `--hermes-session-id`. Dédoublonne par source Hermes, objet de courriel `[ashe] <session>` |
| `bin/asgo-watch` | lit `@asgo-tool` et `@asgo-hermes-source` dans tmux et les transmet à `asgo-notify` |
| `tests/test_ashe.sh` | 13 vérifications d'`ashe` avec des faux `mct` et `asgo-notify` |
| `tests/test_manifest.sh` | le contrat de la tranche 2 (manifeste, lanceur, pont MCP), dont le code n'avait pas été écrit |

### Bloqueurs trouvés

| code | bloqueur | preuve |
|---|---|---|
| B1 | `test_ashe.sh` échouait : `printf %q` écrivait `--toolsets terminal\,file` | test « ashe manifest toolsets » en `FAIL` |
| B2 | `test_manifest.sh` échouait 4 fois sur 5 : `bin/assembly-manifest`, `bin/assembly-launch` et `bin/asgo-hermes-mcp` n'existaient pas | `No such file or directory`. Le seul succès était un faux positif |
| B3 | un vrai `ashe` n'aurait pas démarré : la compétence `assembly-hermes-seat` n'existait nulle part, et Hermes refuse une compétence préchargée inconnue | `~/.hermes/hermes-agent/cli.py` : `raise ValueError(f"Unknown skill(s): …")`. Les tests remplacent `mct` par un faux, donc ils ne pouvaient pas le voir |
| B4 | les changements non commités tournaient déjà en production | `~/.local/bin/asgo-notify` et `shell/asgo.sh` (chargé par `~/.bashrc`) pointent sur l'arbre de travail |
| B5 | un commentaire de `shell/asgo.sh` (`_assembly_draft_args`) avait été écrasé par erreur | diff |

## Ce que j'ai implémenté (12:17 à 12:26)

### Tranche 1 : ASHE, commit `b54ac81`

- `skills/assembly-hermes-seat/SKILL.md`, la compétence du siège : qui il est, où il travaille, ce qu'il garde pour le mot de Gérico, comment il rapporte par `email-notify` (résout B3).
- `--toolsets` est passé tel quel et vérifié comme une liste de noms séparés par des virgules (résout B1).
- `mct` reçoit la table rendue, comme pour `asgo` et `asco`.
- Le commentaire est restauré (résout B5).

### Tranche 2 : le manifeste, commit `3f9f1cc`

- `bin/assembly-manifest validate|mcp <fichier>` vérifie un manifeste : version, session, équipe, agent de l'équipe, dossier, `runner` (`claude`, `codex` ou `hermes`), modèle, `toolsets` Hermes, outils Hermes prêtés. Il refuse toute clé qui nomme un identifiant secret (`token`, `secret`, `password`, `api key`). Jev ne peut valoir que `disabled`. Il produit la configuration MCP au format de Claude Code (`mcpServers`) ou de Codex (`mcp_servers`).
- `bin/assembly-launch [--plan] <fichier>` choisit `ashe`, `asgo` ou `asco` et lance le siège. Il refuse un dossier que le lanceur n'ouvrirait pas, et un modèle donné pour Codex.
- `bin/asgo-hermes-mcp --tools a,b [--check]` est le serveur MCP d'outils de Hermes, réduit à une liste blanche : `web_search`, `web_extract`, `skills_list`, `skill_view`.
- Deux refus ont été ajoutés aux tests : une clé secrète, et un dossier étranger (résout B2).

### Installation, commit `a2df151`

- `bin/assembly-install [--dry-run]` réalise l'étape que le README annonçait. Il écrit la table rendue, lie les commandes dans `~/.local/bin`, copie la compétence du siège dans `~/.hermes/skills/assembly/` et vérifie les agents. Il garde ce qu'il remplace, et une seconde passe ne change rien.
- `tests/test_install.sh` vérifie tout cela dans un dossier personnel temporaire.
- `README.md` et `TESTED.md` (entrée datée du 2026-12-04) sont à jour.

L'état de la machine après installation est dans `ASGO-ETAT-ACTUEL-261204.md`.

## Preuves

| quoi | résultat |
|---|---|
| suites | `test_teams` 9, `test_asgo` 40, `test_agents` 17, `test_email_notify` 15, `test_ashe` 13, `test_manifest` 7, `test_install` 8 vérifications, toutes réussies. Aucune ne lance de session ni n'envoie de courriel |
| compétence | la fonction d'Hermes `build_preloaded_skills_prompt(["assembly-hermes-seat"])` répond `loaded: ['assembly-hermes-seat'] missing: []`, sans avertissement depuis qu'elle est copiée (un lien déclenchait l'avertissement « outside the trusted skills directory ») |
| siège réel | `ashe A4 nyro-probe`, lancé à 12:24 sans prévenir Sugi : session `A4H-nyro-probe` dans `~/.agents/briefs`, `@miadi-team A4`, `@asgo-tool hermes`, `@asgo-hermes-source asgo-hermes:A4H-nyro-probe`. Hermes est arrivé à son invite avec `Activated skills: assembly-hermes-seat` et la persona Nyro complète dans son environnement. Aucun message n'a été envoyé au modèle. La session a été fermée et n'apparaît pas dans le registre |
| pont MCP | `asgo-hermes-mcp --tools web_search,skills_list` a répondu à `initialize` et listé `skills_list` seul |
| installation | table = rendu, 8 liens, compétence copiée, 5 agents `same`, `asgo-watch` sans erreur depuis 12:23 |

## Ce qui reste hors de cette intégration

| code | point | pourquoi |
|---|---|---|
| R1 | les lanceurs ne transmettent pas encore la configuration MCP d'un manifeste à Claude ou à Codex (`"mcp_wired": false` dans le plan) | `asgo` lance `claude --agent <agent>` sans option MCP. Pour le faire, il faut changer `asgo` et `asco`, ce qui dépasse « ce qui a été développé » |
| R2 | `web_search` et `web_extract` ne sont pas servis par le pont sur eury | aucun service de recherche web (Firecrawl) n'est configuré pour Hermes. Il faudrait une clé, et c'est à Gérico d'en décider |
| R3 | ASTGO, le mode équipe avec un siège Hermes superviseur, n'est pas construit | le brief du 2026-12-03 demande d'abord de le concevoir, après les tranches 1 et 2 |
| R4 | `asgo.sh` appelle le `mct` du `PATH`, pas la copie fixée (S4) | les deux sont en 0.28.0 aujourd'hui |
| R5 | E2 (les motifs de nom des équipes) et E4 (`remote_name` vide) de l'état ASGO | changements de table et d'outil hors de ce chantier |
| R6 | la session de laboratoire `A2-hermes-asgo-lab-2612031405` tourne encore (inactive) | si elle reprend, elle trouvera son travail commité sur sa branche, avec mes ajouts. Je ne lui ai rien envoyé |
