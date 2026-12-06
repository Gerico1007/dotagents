# Les sessions ASGO devraient-elles naître dans la fabrique ?

Analyse de ♠️ Nyro, équipe A4, sur eury, dans la session tmux `A4-chimera-queue-incident-261204`, le 6 décembre 2026 de 09:45 à 10:15 (EST). Elle répond à `STEERING-SUGI-261206-ASGO-DANS-FABRIQUE.md`.

J'ai seulement lu : le code de `@miadi/factory-runner` 0.1.6 et de `@miadi/connector` 0.1.42 installés sur eury, les fichiers de la fabrique et les réglages. Ce fichier est la seule chose écrite.

## Réponse courte

**Non, il ne faut pas faire naître toutes les sessions ASGO dans la fabrique (option B).**

- Chaque lancement attendrait une approbation Miadi et la prochaine passe du lanceur, jusqu'à 5 minutes.
- `asco` (fils Codex de l'app-server) et `ashe` (Hermes) ne peuvent pas y naître.
- Tout lancement dépendrait du connecteur et de l'application Miadi de Mia.

**Recommandation : l'option C, sous une forme précise.**
- `asgo` continue de lancer directement.
- La fabrique, quand Chimera ouvre une session, la fait naître comme un siège ASGO. Ce sens-là se fait dans notre couche.
- La déclaration de session que le connecteur lirait nativement est demandée à Mia, en amont.

**Le pilotage avec approbation marche déjà avec le code installé** sur un siège ASGO Claude, sans rien changer (V1). C'est donc le premier pas à essayer.

## Ce que les lectures de ce matin ajoutent

Les codes V1 à V6 désignent les vérifications faites aujourd'hui dans le code. Ils complètent F1 à F6 de `CHIMERA-VISION-SESSIONS-261204.md`.

### V1. F5 était trop strict : un siège ASGO peut recevoir une grant de pilotage

`run_request` accepte un champ `steering: {max_attempts, expires_at, pane}` (`tools.ts:2355`), couvert par l'approbation. Plus loin, `request_session_steer` n'envoie la correction qu'à la session où la fabrique a livré la mission. Il la lit dans le reçu du lanceur : « the steer goes there and nowhere else » (`tools.ts:2700`, `factory-receipt.ts:79`).

Une `run_request` qui nomme une session existante y est livrée par `deliverToExisting` (`deliver.js:122`). Son reçu lie donc cette session.

Conclusion : il suffit d'**une approbation** pour qu'un siège lancé par `asgo` reçoive une mission, puis jusqu'à N corrections en cours de route.

### V2. Cette livraison ne vaut que pour Claude Code

`deliverToExisting` attend « an idle Claude Code agent » dans la session (`deliver.js:124-125`). Une session `asco` ou `ashe` ne peut pas recevoir de mission par la fabrique, quelle que soit l'option choisie.

### V3. Le connecteur n'accepte que quatre fournisseurs, et toute mission attend une personne

- `provider` est limité à `codex`, `pi`, `copilot` et `claude` (`tools.ts:2348`). Un nom d'agent comme `jamai` ou `nyro` est refusé, donc l'ancienne piste O1 (`provider: nyro`) est fermée.
- `request_authorized_run` « waits for a person with Miadi's write tier to approve it ». Je n'ai trouvé aucune approbation permanente pour les lancements. La politique de fournisseur ne sert qu'à autoriser Codex.

### V4. Le lanceur peut ouvrir un siège ASGO sans toucher au code amont

La configuration `factory.json` remplace la commande d'un fournisseur, champ par champ (`launchers.js:26`, `config.js:95`). Le lanceur garde `agent: "claude"` et ajoute lui-même `--model …` et `--remote-control <nom>` (`deliver.js:140`).

Une commande de lancement qui lit le nom de sa session tmux peut donc faire tout ce que fait `asgo` avant de lancer Claude :
1. trouver l'équipe par le préfixe `A1-` … `A5-` ;
2. déclarer `@miadi-team` ;
3. inscrire la session au registre ;
4. faire `exec claude --agent <agent>` en passant les arguments du lanceur.

Il n'existe pas de `factory.json` dans `/srv/assembly/factory` aujourd'hui.

### V5. Le connecteur ne lit que deux choses dans la fabrique

Il lit `delivered.jsonl`, le registre des livraisons du lanceur (`factory-receipt.ts:50`), et `queue/`, l'état de la file (`queue-state.ts:18`). Une ligne de `delivered.jsonl` sans `record` est ignorée (`factory-receipt.ts:73`).

Une « déclaration de session » écrite par `asgo` ne serait donc lue par rien aujourd'hui. Et l'ajouter à `delivered.jsonl` serait falsifier le registre du lanceur.

### V6. La voie de confirmation du pilotage n'aboutit pas sur eury

Les hooks `steering_inbox` des sessions Claude de `gmusic` écrivent dans `MIADI_STEERING_DIR`, sinon dans `$MIADI_FACTORY_DIR/steering`, sinon dans `/srv/miadi/factory/steering`. Or :
- `MIADI_FACTORY_DIR` n'est pas dans `~/.claude/settings.json` ;
- `/srv/miadi/factory/steering` nous est interdit (« Permission denied ») ;
- `/srv/assembly/factory/steering` n'existe pas.

Le transport par tmux reste « operational » (`tools.ts:348`), mais la confirmation par adaptateur manque. C'est l'action A4, encore ouverte, de `RAPPORT-POUR-MIA-IGGY.md`. Elle vaut pour les trois options.

## Les trois options sur les six axes

| axe | A, l'actuelle | B, natives de la fabrique | C, hybride |
|---|---|---|---|
| **1. Découverte** | Miadi trouve les sessions ASGO par leur ligne de liaison (F2), et le connecteur voit tmux (F3). Les noms suffisent pour viser une session | Le reçu de chaque naissance est dans `delivered.jsonl`, lu nativement | Comme A, plus une déclaration native si Mia l'ajoute au connecteur (V5). En attendant, le registre `~/.miadi/session-registry.jsonl` existe déjà |
| **2. État vivant juste** | Faux dans Miadi (`not_running`, F2). Ça ne bloque pas la livraison, qui vérifie tmux et le repos de l'agent (`deliver.js:123-124`) | Le reçu dit qu'elle est née, pas qu'elle vit. L'état vivant reste celui de Miadi : même défaut | Le même défaut tant que Mia ne corrige pas `runtime_status`, ou que le connecteur ne lit pas tmux pour lister les sessions (demande amont) |
| **3. Pilotage avec approbation** | Possible dès aujourd'hui pour les sièges Claude : une `run_request` qui nomme la session, avec `steering`, puis `request_session_steer` (V1). Impossible pour `asco` et `ashe` (V2) | La grant existe dès la naissance. Mais chaque naissance coûte une approbation, et `asco` et `ashe` ne peuvent pas naître ainsi | Comme A pour les sièges ouverts par `asgo`. Pour les sièges ouverts par Chimera, la grant vise le siège lui-même, plus une session de lancement intermédiaire (V4) |
| **4. Provenance** | Absente (F1). C'est à ajouter à `jamai-publish-melody` dans tous les cas | Le reçu relie la mission à la session, mais pas la chanson à la session. Toujours à ajouter | Comme A : à ajouter dans `jamai-publish-melody`, ce qui est dans notre couche |
| **5. Amont ou notre couche** | Rien en amont pour piloter. La justesse de l'état vivant relève de Mia (l'application Miadi) | Notre couche : `asgo` réécrit pour déposer des demandes. En amont : un fournisseur Hermes, un moyen pour Codex app-server, et une approbation permanente pour que Gérico et Sugi puissent lancer sans cliquer. Rien de cela n'existe (V2, V3) | Notre couche : la commande de lancement (V4), `factory.json`, la provenance. En amont : la lecture d'une déclaration ou de tmux par le connecteur, et l'état vivant |
| **6. Effort et risques** | Effort nul pour essayer. Risque : le détour par une session de lancement intermédiaire (O4, A1-deux-portes) lie la grant à la mauvaise session (`launch-a1-deux-portes`, pane `%108`) | Effort élevé. Risques : perte de la spontanéité ; un point unique de panne (le connecteur et Miadi) pour naître ; 5 minutes d'attente par lancement ; `asco` et `ashe` perdus ; les primers de `asgo A1 x "<brief>"` remplacés par des briefs de file | Effort faible dans notre couche : un script, une configuration, quelques tests. Risque : la commande de lancement s'applique à tous les lancements Claude de la fabrique sur eury. Un nom sans préfixe d'équipe doit retomber sur le `claude` actuel |

## L'option B en détail

**Dans `asgo`.** Au lieu d'appeler `mct new`, il faudrait l'une de deux choses :
- B1 : appeler `request_authorized_run` du connecteur. `asgo` aurait alors besoin d'un jeton de personne et d'un client MCP, et chaque lancement attendrait un clic d'approbation.
- B2 : déposer directement une demande dans `/srv/assembly/factory/queue/`. C'est possible, car le lanceur accepte les demandes écrites par une personne, sans approbation. Mais une telle demande ne crée aucun enregistrement dans le connecteur, donc ni grant, ni pilotage. B2 ne gagne rien sur A.

**Dans le lanceur de la fabrique.** Il ouvre une session tmux nue et y tape une commande. Il n'appelle pas mct et ne déclare pas d'équipe. Pour le profil d'équipe, il faudrait la commande de V4. Pour Codex, il lancerait `codex` dans un terminal, pas un fil de l'app-server comme `asco`, et seulement avec l'autorisation `person_choice`. Hermes n'est pas un fournisseur.

**Dans la porte d'approbation.** Oui : avec B1, chaque lancement de Gérico ou de Sugi passerait par une approbation Miadi. Une approbation permanente n'existe pas (V3), elle serait à demander à Mia.

**Ce que B casserait dans l'usage actuel** :
- les lancements directs et spontanés : `asgo A1 id0011-larix-261204` après une prise sur Larix démarre aujourd'hui en quelques secondes ;
- les lancements de Sugi par SSH, qui attendraient le clic de Gérico ;
- `-d` et `-a`, et le primer collé quand l'agent est prêt ;
- `asco` et `ashe` ;
- tout lancement pendant une panne du connecteur ou de l'application Miadi.

## L'option C en détail

Elle a deux sens, et ils ne dépendent pas des mêmes personnes.

**C-amont : de `asgo` vers la fabrique.** `asgo` écrit à la naissance une déclaration, par exemple `/srv/assembly/factory/sessions/<nom>.json`, ou on réutilise le registre existant. Le connecteur la lit pour `list_sessions` et `get_session`, avec l'état vivant tiré de tmux. Aujourd'hui, rien ne la lirait (V5). C'est donc une demande à Mia, qui complète Q1 et Q5 de `CHIMERA-VISION-SESSIONS-261204.md`. Pour la découverte, le registre et les lignes de liaison suffisent déjà. La déclaration n'apporterait que l'état vivant juste.

**C-notre couche : de la fabrique vers ASGO.** Quand Chimera ouvre une nouvelle session nommée `A1-…`, elle naît comme un siège A1, grâce à la commande de lancement de V4 placée dans `factory.json`. Résultat :
- une seule session par mission, au lieu de deux avec O4 ;
- l'équipe, l'agent et l'inscription au registre dès la naissance ;
- le reçu du lanceur lié au siège lui-même, donc une grant de pilotage valide dès la naissance.

Aucune ligne de `@miadi/factory-runner` ni de `@miadi/connector` n'est à changer.

## Recommandation

1. **Garder `asgo` souverain** : naître ne demande pas d'approbation. Ne pas faire B.
2. **Essayer d'abord le pilotage qui existe déjà**, sans code (V1). C'est le plus petit pas :
   - une `run_request` de Gérico dans ChatGPT, qui nomme la session `A1-id0011-larix-261204` ;
   - avec `steering: {max_attempts: 2, expires_at: <dans 2 h>}` et une petite tâche de JamAI sur Id-0011 ;
   - approuvée une fois.

   Ce qu'il faut vérifier :
   - la livraison dans le siège ;
   - le reçu dans `/srv/assembly/factory/delivered.jsonl`, avec `"to": "A1-id0011-larix-261204"` ;
   - un `request_session_steer` qui arrive dans la bonne fenêtre.

   Condition : l'agent doit être au repos, et la demande ne doit pas nommer de modèle (F4).
3. **Ensuite, dans notre couche** :
   - la provenance dans `jamai-publish-melody` : le nom de la session tmux, que le processus voit par `TMUX` (F1) ;
   - la commande de lancement de la fabrique qui fait naître des sièges ASGO (V4) ;
   - la variable `MIADI_FACTORY_DIR=/srv/assembly/factory` dans les réglages Claude de `gmusic`, pour la voie de confirmation du pilotage (V6, action A4).
4. **En amont, auprès de Mia** : que le connecteur liste les sessions avec un état vivant tiré de tmux ou d'une déclaration, et que `runtime_status` soit juste pour les sessions qui ont seulement une ligne de liaison (C-amont). La demande prête dans `CHIMERA-VISION-SESSIONS-261204.md` le couvre déjà par Q1, Q3 et Q5.

Les deux premiers pas de la liste 3 sont des changements de code dans `jamai-core` et `assembly-teams`. Le troisième change un réglage du compte. Aucun n'a été fait.
