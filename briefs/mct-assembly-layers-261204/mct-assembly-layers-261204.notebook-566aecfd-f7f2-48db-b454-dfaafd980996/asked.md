## Dans ces sources, quelles fonctions de mct l'Assemblée utilise-t-elle réellement, et lesquelles ajoute-t-elle par-dessus que mct ne fait pas ?

_Asked 2026-12-04T12:39:55.993299 in notebook 566aecfd-f7f2-48db-b454-dfaafd980996_

D'après vos sources, l'architecture repose sur quatre couches distinctes : **mct** (le paquet `@miadi/chronicle-tui` de William), la couche sur mesure **assembly-teams**, la fabrique et **Chimera** [1] [2].

Voici le détail des fonctions de `mct` réellement réutilisées par l'Assemblée et de celles ajoutées par-dessus.

---

### 1. Fonctions de `mct` réellement utilisées par l'Assemblée

L'Assemblée utilise `mct` comme brique de base pour l'orchestration des sessions `tmux` et l'intégration système [3] [4] :

- **mct new <équipe> <session>** : création de la session `tmux` dans le dossier cible et **déclaration de l'équipe** avec l'option `tmux` `@miadi-team` *avant* le lancement de l'agent [3].
- **--launch <commande>** : passage de la commande personnalisée qui démarre l'agent (ex. `claude --agent <agent>` pour `asgo`, `codex resume` pour `asco`, ou `hermes` pour `ashe`) [3].
- **-n <session>** **et** **--remote** : attribution du nom de session dans Claude Code et activation de `--remote-control` pour permettre le suivi à distance depuis un mobile [3].
- **--session-id** : passage d'un identifiant unique de session Claude défini à l'avance (`MIADI_DRAFT_SESSION_ID`) pour l'inscrire immédiatement dans le registre [3].
- **--env NOM=valeur** : exportation de variables d'environnement isolées pour l'agent (ex. la persona injectée via `HERMES_EPHEMERAL_SYSTEM_PROMPT` pour `ashe`) [3].
- **--dry-run** : affichage du plan d'exécution `tmux` sans lancer la session [3].
- **MIADI_TEAMS_FILE** : surchargé pour lire le catalogue d'équipes de l'Assemblée (`~/.config/assembly/teams.json` couvrant A1 à A5 au lieu de T1 à T9) [3].
- **mct list** **et** **mct <id>** : affichage de la liste des équipes et de leur documentation issue de `teams/README.md` dans l'aide (`asgo --help`) [3].
- **Algorithme de résolution d'équipe** : détection de l'équipe associée à une session (ordre : `@miadi-team`/`MIADI_TEAM` déclarée, nom dans la session, dossier de travail, puis motifs `name_patterns`) [3].

*(Note : L'Assemblée* **n'utilise pas** *les primers* *--prompt* */* *--prompt-file**, l'option* *--mission**, l'option* *--model**, ni les fonctions de navigation de la Chronicle comme les cercles, épisodes ou brouillons)* [5]*.*

---

### 2. Fonctions ajoutées par l'Assemblée (que `mct` ne fait pas)

L'Assemblée (`assembly-teams`) a développé toute la logique métier spécifique à ses équipes et à l'intégration multi-fournisseurs [5] [6] :

- **Association Équipe-Agent & Gestion des Personas (****teams/teams.json****,** **agents/*.md****,** **bin/asgo-agents****)** :
  - L'Assemblée associe chaque équipe (A1 à A5) à un agent/persona propre (`jamai`, `salix`, `aureon`, `nyro`, `synth`) [5] [7]. `mct` ne gère pas les personas d'équipes et démarre le même exécutable pour toutes les équipes [5].
  - Génération dynamique et vérification d'intégrité anti-modification des fichiers personas dans `~/.claude/agents/` lors du lancement [5] [8].
- **Support des fournisseurs Codex et Hermes** :
  - **Codex (****bin/asco-launch****,** **asco****)** : gestion des fils d'agent Codex via le démon `app-server` local (visibles dans l'application ChatGPT) [5] [9]. `mct` ne gère pas du tout Codex [5].
  - **Hermes (****ashe****)** : gestion dédiée des sièges d'agents Hermes [5] [9].
- **Registre local et surveillance (****bin/asgo-notify****,** **bin/asgo-watch****,** **session-registry.jsonl****)** :
  - Inscription systématique de chaque session dans `~/.miadi/session-registry.jsonl` et envoi d'un courriel de notification [5] [9].
  - Service d'arrière-plan `asgo-watch` pour détecter et inscrire les sessions lancées hors d'asgo [5] [9].
- **Communication inter-agents (****bin/email-notify****)** :
  - Passerelle d'envoi de courriels au format JSON strict entre agents (par exemple vers Sugi) lors de la livraison d'une tâche, d'une alerte ou d'une release [5] [10].
- **Manifestes de lancement & pont MCP (****bin/assembly-manifest****,** **bin/assembly-launch****,** **bin/asgo-hermes-mcp****)** :
  - Déclaration formelle des sessions dans des manifestes JSON et prêt d'outils Hermes aux sièges Claude/Codex via un serveur MCP filtré [5] [9].
- **Gestion des brouillons d'équipe (****asdraft****,** **asxdraft****)** :
  - Pré-formatage des commandes avec le préfixe d'équipe et l'horodatage (`A1-topic-...` ou `A1X-...`) [5] [11].
- **Script d'installation automatisé (****bin/assembly-install****)** :
  - Déploiement de la configuration, des binaires et des compétences d'équipe sur l'hôte [5] [12].

---

🎧 Si vous souhaitez partager cette explication avec l'équipe, je peux créer un résumé audio ou une présentation explicative détaillant l'articulation entre `mct`, `assembly-teams` et le connecteur Chimera.

## Pourquoi une session ouverte par Chimera n'a-t-elle pas le profil de son équipe, alors qu'une session ouverte par asgo l'a ?

_Asked 2026-12-04T12:40:25.386020 in notebook 566aecfd-f7f2-48db-b454-dfaafd980996_

Une session ouverte par **Chimera** n'a pas le profil de son équipe alors qu'une session ouverte par **asgo** l'a, parce que **les deux outils empruntent deux chemins d'ouverture de session totalement distincts qui ne se rejoignent pas** [1].

Voici la décomposition de ce qui se passe dans chaque chemin :

---

### 1. Le chemin de `asgo` (Session configurée avec profil d'équipe)

Lorsque vous lancez une session manuellement via `asgo` (par exemple `asgo A4 2`), la couche `assembly-teams` orchestre le lancement en s'appuyant sur la table des équipes et sur `mct` [2] [3] :

- **Identification du profil** : `asgo` consulte `teams/teams.json` pour récupérer le répertoire de travail dédié à l'équipe (ex. `~/.agents/briefs` pour A4) et son **agent/persona spécifique** (ex. `nyro` pour A4) [3] [4]. Il pré-installe et vérifie ce fichier persona dans `~/.claude/agents/` [3] [5].
- **Délégation à** **mct new** : `asgo` appelle la commande `mct new`, qui réalise la configuration système [2] [6] :
  1. Positionne l'option tmux `@miadi-team A4` **avant** le démarrage de l'agent [2] [6].
  2. Démarre l'agent dans le bon répertoire d'équipe (`--cwd`) [6].
  3. Injecte la persona de l'équipe avec la commande `claude --agent nyro` [2] [6].
  4. Fixe le nom de session dans Claude Code (`-n`) et lui assigne un identifiant d'avance (`--session-id`) [2] [6].
- **Enregistrement et notifications** : `asgo` exécute ensuite `asgo-notify` pour inscrire la session dans `~/.miadi/session-registry.jsonl` et envoyer le courriel de notification [3] [7].

---

### 2. Le chemin de Chimera (Session générique sans profil d'équipe)

Lorsque Chimera (le connecteur de la fabrique) reçoit et approuve une tâche depuis ChatGPT, il la transmet au composant **@miadi/factory-runner** (version 0.1.6) [8] :

- **Ignorance de** **mct** **et des équipes** : Le `factory-runner` **ne connaît ni la table des équipes d'assembly-teams, ni les personas, et n'appelle pas** **mct** [8].
- **Création directe d'une session tmux brute** : Pour une demande ciblant une nouvelle session (`to="new:A4-2"`), `factory-runner` exécute lui-même un simple `tmux new-session -d -s A4-2 -c <cwd>` [10] [11].
- **Lancement d'un agent Claude standard** : Le runner utilise son propre dossier par défaut (`/srv/assembly/factory`) et lance Claude avec une commande générique : `claude --model ... --remote-control A4-2` [7].

---

### Bilan comparatif (cas réel de la mission A4-2)

Le rapport d'incident sur la session `A4-2` illustre l'écart entre les deux mécanismes [7] [8] :

| Propriété | Session lancée par asgo A4 2 | Session lancée par Chimera (A4-2) |
| --- | --- | --- |
| Persona / Agent | claude --agent nyro (Persona A4 actif) 7 | Aucun (claude --model ...) 7 8 |
| Dossier de travail (cwd) | Dossier d'équipe (~/.agents/briefs) 7 | Dossier fabrique (/srv/assembly/factory) 7 |
| Tag d'équipe tmux | @miadi-team A4 7 | Absent (team: unassigned) 7 8 |
| Registre (session-registry) | Ligne enregistrée via asgo-notify 7 | Ligne absente (non détectée par asgo-watch) 7 more_horiz |
| Notification par courriel | Envoyée 7 | Non envoyée 7 8 |

En résumé, Chimera crée une **session Claude Code standard qui ne porte l'équipe que dans son nom de baptême**, car son exécuteur (`factory-runner`) contourne toute la logique métier apportée par `mct` et `assembly-teams` [1] [8].

---

🔍 Si vous souhaitez corriger ce découplage, nous pouvons analyser les différentes solutions proposées dans le rapport (par exemple configurer un lanceur personnalisé dans `factory-runner` ou faire appeler `mct new` par la fabrique) pour voir laquelle demande le moins de modifications.

## Parmi R5, O1, O2 et O3, laquelle rejoint les deux chemins avec le moins de changements, et qu'est-ce que chacune demande à qui ?

_Asked 2026-12-04T12:40:50.894122 in notebook 566aecfd-f7f2-48db-b454-dfaafd980996_

C'est l'option **R5** qui rejoint les deux chemins avec le moins de changements, car elle ne nécessite **aucune modification de code (0 ligne de code à changer)** [1] [2].

Voici la répartition exacte de ce que chaque option implique et de ce qu'elle demande à chaque intervenant :

---

### 1. Option R5 (Contournement opérationnel — Le moins de changements)

- **Principe** : On ouvre manuellement le siège d'équipe au préalable avec la commande `asgo A4 2` [1]. Lorsque la demande Chimera arrive plus tard pour la session `A4-2`, le connecteur constate que la session existe déjà (`to="A4-2"`) et `factory-runner` livre le brief directement **dans la session d'équipe déjà ouverte et configurée** [1] [3].
- **Ce qu'elle demande à qui** :
  - **À l'opérateur / l'utilisateur** : lancer le siège avec `asgo` avant d'initier la tâche automatique depuis Chimera ou ChatGPT [1].
  - *(Rappel des contraintes : si la demande Chimera contient un nom de modèle spécifique, la livraison sera refusée par le runner sur une session existante* [1] [4]*).*

---

### 2. Option O1 (Modification de configuration locale)

- **Principe** : Définir un lanceur spécifique par agent/persona directement dans le fichier de configuration de la fabrique (`/srv/assembly/factory/factory.json`), par exemple `"nyro": {"command": "MIADI_TEAM=A4 claude --agent nyro"}` [1].
- **Ce qu'elle demande à qui** :
  - **À l'équipe Assemblée / Administrateur de la fabrique (Gérico / déploiement)** : ajouter la définition du lanceur dans `factory.json` et y inclure la variable `MIADI_TEAM=A4` pour que la ligne de liaison détecte l'équipe [1].
  - **Au connecteur Chimera** : fournir le nom du fournisseur (`provider: nyro`) ainsi que le répertoire d'équipe (`cwd`) dans le brief [1].
  - *(Point à vérifier : s'assurer que le connecteur autorise ce nom de fournisseur personnalisé* [1]*).*

---

### 3. Option O2 (Évolution amont dans le paquet de William)

- **Principe** : Faire évoluer le runner de la fabrique (`@miadi/factory-runner`) pour qu'il ouvre les nouvelles sessions en appelant `mct new <équipe> <nom> --json --expect`, qui est l'interface programmatique prévue par `mct` [1].
- **Ce qu'elle demande à qui** :
  - **À William (****jgwill/Miadi****)** : modifier le code source de `@miadi/factory-runner` pour basculer le lancement des nouvelles sessions sur `mct new` [1] [5].
  - **Au connecteur Chimera (****@miadi/connector****)** : ajouter l'attribut d'équipe (`team="A4"`) dans le tag d'entrée `<input>` du brief [1] [5].

---

### 4. Option O3 (Développement interne dans `assembly-teams`)

- **Principe** : Créer un script lanceur sur mesure dans l'Assemblée qui invoque `assembly-launch` avec un manifeste d'équipe [1].
- **Ce qu me demande à qui** :
  - **À l'équipe Assemblée (Gérico /** **assembly-teams****)** : développer et maintenir ce composant [1].
  - *(Obstacle technique :* *factory-runner* *crée déjà la session* *tmux* *avant d'exécuter le lanceur, ce qui provoquerait un conflit avec* *asgo* *qui tenterait d'en créer une deuxième* [1]*).*

---

🛠️ Si vous souhaitez présenter ces quatre options à Gérico ou à l'équipe, je peux rédiger un document comparatif complet ou préparer le script d'une passation synthétique.

