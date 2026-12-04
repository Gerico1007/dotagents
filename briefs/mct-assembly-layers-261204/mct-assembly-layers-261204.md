# Ce que l'Assemblée prend de mct, ce qu'elle code par-dessus, et ce qui manque à Chimera

Passation de ♠️ Nyro (équipe A4, session `A4-chimera-queue-incident-261204`, eury), le 4 décembre 2026, pour Gérico, Sugi, Mia et Iggy.
Faits lus sur eury dans `~/salix/repos/assembly-teams` (branche `1-ashe-manifest-foundation`, `c2bc940`), dans `@miadi/chronicle-tui` 0.28.0 (`mct`, de William, jgwill/Miadi), dans `@miadi/factory-runner` 0.1.6 et dans le connecteur Chimera (`@miadi/connector` 0.1.42, `~/connector-assembly`).

## The ask

Gérico : « Notre paquet est construit sur le paquet MCT qu'un autre utilisateur GitHub développe. Qu'est-ce qu'on utilise encore de l'ancien paquet, qu'est-ce qu'on code par-dessus ? On veut comprendre comment c'est structuré, pour le ramener à la fabrique et déclencher nos équipes correctement avec Chimera, parce qu'aujourd'hui il nous manque une partie de ça. »

## Aspects

Quatre couches, de la plus basse à la plus haute.

### 1. mct, la couche de William (`@miadi/chronicle-tui`, épinglé à 0.28.0)

Ce que l'Assemblée **utilise** de mct, appel par appel :

| ce que fait mct | qui l'appelle dans assembly-teams |
|---|---|
| `mct new <équipe> <session>` : crée la session tmux dans le dossier donné, **déclare l'équipe** avec l'option tmux `@miadi-team` **avant** que l'agent démarre, puis lance l'agent dans un shell interactif ; la fenêtre garde un shell après la fin de l'agent | `asgo` (Claude), `asco` (Codex), `ashe` (Hermes) |
| `--launch <commande>` : la commande qui démarre l'agent | `asgo` passe `claude --agent <agent>` ; `asco` passe `codex resume <fil>` ; `ashe` passe `hermes …` |
| `-n <session>` (le nom dans Claude Code) et `--remote` (`--remote-control <session>`, suivi depuis le téléphone) | `asgo` ; `asco` et `ashe` passent `--no-name` car ce ne sont pas des Claude Code |
| `--session-id` : l'identifiant de la session Claude choisi d'avance (`MIADI_DRAFT_SESSION_ID`) | `asgo`, pour que le registre l'ait dès le lancement |
| `--env NOM=valeur` : exporté pour l'agent seul | `ashe` (la persona dans `HERMES_EPHEMERAL_SYSTEM_PROMPT`) |
| `--dry-run` : le plan tmux sans rien lancer | `asgo`, `ashe` |
| `MIADI_TEAMS_FILE` : la liste d'équipes lue par mct et par la ligne de liaison | les trois lanceurs donnent `~/.config/assembly/teams.json` (A1 à A5) au lieu de la liste de la fabrique (T1 à T9) |
| `mct list`, `mct <id>` : afficher les équipes et la section de `teams/README.md` | l'aide d'`asgo` ; le lien `~/.config/assembly/README.md` |
| la résolution d'équipe d'une session : déclarée (`@miadi-team` ou `MIADI_TEAM`), puis nom dans `sessions`, puis dossier, puis `name_patterns` | la ligne de liaison de chaque session, le cockpit Tide |

Ce que mct offre et que l'Assemblée **n'utilise pas** : les primers (`--prompt`, `--prompt-file`, collés quand l'agent est prêt), `--mission <prompt>.v<N> --authorized-by <qui>` (une mission épinglée par `miadi-run`), `--json --expect <empreinte>` (démarrer exactement un plan, pour un programme), `--model`, et tout le navigateur de la Chronicle (épisodes, cercles, brouillons montrés).

### 2. La couche de l'Assemblée (`Gerico1007/assembly-teams`), codée par-dessus

| pièce | ce qu'elle ajoute que mct n'a pas |
|---|---|
| `teams/teams.json`, `teams/README.md`, `bin/asgo-teams` | les cinq équipes A1 à A5, chacune avec **son agent** (`jamai`, `salix`, `aureon`, `nyro`, `synth`) ; mct ne sait pas qu'une équipe a un agent (« every team starts with the same launcher ») |
| `agents/*.md`, `bin/asgo-agents` | les cinq personas, rendues avec la config locale et installées dans `~/.claude/agents/` à chaque lancement ; arrêt si une copie a été modifiée à la main |
| `shell/asgo.sh` : `asgo`, `asco`, `ashe`, `asdraft`, `asxdraft` | un lanceur par fournisseur, le nom de session préfixé par l'équipe (`A4-x`, `A4X-x`, `A4H-x`) |
| `bin/asco-launch` | les fils Codex dans le démon app-server local (visibles dans ChatGPT) ; mct ne fait pas Codex |
| `bin/asgo-notify`, `~/.miadi/session-registry.jsonl` | une ligne de registre et un courriel par session ouverte |
| `bin/asgo-watch` (minuterie systemd) | enregistre les sessions d'équipe ouvertes autrement |
| `bin/email-notify` | un courriel JSON strict vers l'agent qui reçoit (Sugi), et depuis la PR #2 la lecture de ses réponses ; adresses et serveur dans la config de chaque personne, rien dans le code |
| `bin/assembly-manifest`, `bin/assembly-launch`, `bin/asgo-hermes-mcp` | un manifeste JSON par lancement ; les outils de Hermes prêtés à un siège Claude ou Codex par MCP, sur liste blanche |
| `bin/assembly-install` | met la machine en accord avec le dépôt |

L'« ancien paquet » au sens propre : les fonctions `asgo` et `asco` écrites en dur dans `~/.bashrc` le 2026-11-21 (v2, copiées du patron `mctgo` de William : `mct new --remote -d "$@"`). Elles y sont encore, mais `shell/asgo.sh` les remplace à chaque nouveau shell.

### 3. La fabrique et Chimera (couche de William aussi, autre chemin)

- **Chimera** est notre copie du connecteur Miadi (`connector-assembly.service`, `https://mcp.gmusicassembly.com`). Une demande approuvée dans ChatGPT devient un **brief** écrit dans `/srv/assembly/factory/queue/` : `<input to="new:A4-2" provider="claude" model="…">`.
- Le **lanceur de la fabrique** (`miadi-factory-runner`, minuterie toutes les 5 minutes depuis aujourd'hui) lit la file. Pour `to="new:<nom>"`, il fait lui-même `tmux new-session -d -s <nom> -c <dossier>` puis tape `claude --model … --remote-control <nom>`. **Il n'appelle pas mct.** Donc ni `@miadi-team`, ni `--agent`, ni dossier d'équipe. Pour `to="<session>"` (une session qui existe déjà), il attend que l'agent soit inactif et lui tape une ligne qui lui demande de lire le brief.
- Le connecteur choisit entre les deux : si une session tmux du nom demandé **existe déjà**, le brief va à elle (`to="A4-2"`) ; sinon il en ouvre une nouvelle (`to="new:A4-2"`). Un modèle nommé ne peut pas s'appliquer à une session existante.

### 4. Ce qui manque, en une phrase

Quand Chimera **ouvre** une session, il passe par un chemin (`factory-runner`) qui ne connaît ni les équipes ni mct ; quand l'Assemblée ouvre une session, elle passe par mct qui déclare l'équipe. Les deux chemins ne se rejoignent pas.

## Results

Ce qui est **prouvé sur eury aujourd'hui** :

- R1. La demande `run_request:481f0f86-…` approuvée dans ChatGPT a ouvert `A4-2` par le lanceur de la fabrique : `claude --model claude-opus-5-5 --remote-control A4-2`, dossier `/srv/assembly/factory`, aucune option `@miadi-team`, ligne de liaison `team: unassigned`. La session elle-même l'a conclu : « a plain Claude Code session that only carries the name ».
- R2. `asgo A4 x` passe par `mct new` et donne : `@miadi-team A4` déclarée, `claude --agent nyro`, dossier `~/.agents/briefs`, entrée au registre, courriel à Sugi.
- R3. `ashe A4 nyro-probe` (Hermes) passe aussi par `mct new` : `@miadi-team A4`, persona Nyro, compétence de siège chargée.
- R4. Les 7 suites de tests d'assembly-teams passent (122 vérifications avec la PR #2).

Ce qui est **seulement lu dans le code, pas essayé** :

- R5. Ouvrir d'abord le siège avec `asgo A4 2`, puis faire une demande Chimera pour la session `A4-2` : le connecteur verrait la session existante et le lanceur livrerait le brief **dans** le siège A4 déjà ouvert, avec son profil. Aucune ligne de code à changer ; un modèle nommé dans la demande serait refusé.
- R6. Trois façons de faire ouvrir un siège d'équipe par Chimera lui-même :
  - O1, configuration seulement : un lanceur nommé dans `/srv/assembly/factory/factory.json` (`"nyro": {"command": "MIADI_TEAM=A4 claude --agent nyro"}`) et une demande qui porte `provider: nyro` et `cwd` ; `MIADI_TEAM` dans l'environnement de l'agent déclare l'équipe pour la ligne de liaison. À vérifier : que le connecteur accepte ce nom de fournisseur.
  - O2, chez William : que `factory-runner` ouvre ses nouvelles sessions par `mct new <équipe> … --json --expect`, le chemin que mct a fait pour les programmes, et que le brief porte l'équipe.
  - O3, chez nous : un lanceur de fabrique qui appelle `assembly-launch` avec un manifeste ; difficulté : le lanceur a déjà créé la session tmux, et `asgo` en créerait une seconde.

## Intended Use & Continuation

**The Deep Diver path.** Interroger le carnet sur la frontière entre mct et la couche de l'Assemblée, et sur le chemin qui manque entre Chimera et les sièges d'équipe ; produire, en français, un aperçu audio qui explique les quatre couches à Gérico, et un aperçu vidéo (explainer) qui montre les deux chemins d'ouverture d'une session, celui d'asgo par mct et celui de Chimera par la fabrique, et où ils devraient se rejoindre.

Ensuite : Gérico choisit entre R5 (dès aujourd'hui, sans code), O1, O2 et O3 ; le choix revient à la fabrique (William pour O2) par une tâche GitHub.

### Open inquiries for the community

1. Dans ces sources, quelles fonctions de mct l'Assemblée utilise-t-elle réellement, et lesquelles ajoute-t-elle par-dessus que mct ne fait pas ?
2. Pourquoi une session ouverte par Chimera n'a-t-elle pas le profil de son équipe, alors qu'une session ouverte par asgo l'a ?
3. Parmi R5, O1, O2 et O3, laquelle rejoint les deux chemins avec le moins de changements, et qu'est-ce que chacune demande à qui ?

## Ce qui a été fait de cette passation

- Le carnet DeepDiver, ses réponses et ses médias sont dans `mct-assembly-layers-261204.notebook-566aecfd-f7f2-48db-b454-dfaafd980996/`. Son `README.md` liste les sources, les questions, les fichiers gardés et les échecs.
- La page visuelle est publiée en privé : https://claude.ai/artifact/8x46L1h1aBp4AcxkCbq7En. Sa source est `page/index.html`.
- Ajouté après coup, à la question de Gérico : assembly-teams porte trois rôles, configurer, agir et observer, et chacun a aussi une part chez William. La session `A4-2` ouverte par Chimera n'est pas dans `~/.miadi/session-registry.jsonl`, parce qu'`asgo-watch` ne rattrape que les sessions qui portent `@miadi-team`.
- Mis à jour à 13:45 : une cinquième façon, O4, a été essayée à 13:03 et a marché. La demande Chimera `run_request:cfacfbd6-e135-4894-82e2-66347d56e6e8` a ouvert une session de lancement nue, qui a tapé `asgo A1 deux-portes` ; `A1-deux-portes` a eu `@miadi-team A1`, JamAI, son dossier, le registre et le courriel. La session de lancement reste ouverte, sans équipe. Voir `../chimera-queue-incident-261204/OBSERVATION-A1-DEUX-PORTES-261204.md`.
