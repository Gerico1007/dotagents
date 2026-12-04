# Vision : que Chimera retrouve et pilote toute session lancée par ASGO

Rédigé par ♠️ Nyro, équipe A4, sur eury, dans la session tmux `A4-chimera-queue-incident-261204`, le 4 décembre 2026 de 16:41 à 16:55 (EST). C'est la demande de Gérico relayée par Sugi, à partir de sa capture ChatGPT de 15:00.

Tout a été lu, rien n'a été modifié ni renommé. J'ai lu des fichiers, `tmux list-sessions` et `capture-pane`, les transcripts, le code du connecteur et deux appels en lecture à l'API Miadi locale (`GET /api/session`) avec le jeton de personne du compte.

## La vision

Avec le paquet JamAI, Gérico a récupéré dans ChatGPT la dernière composition, Id-0011. Il veut ensuite **piloter la session qui a créé cette musique**, avec le même paquet ou avec Chimera. Pour cela, Chimera doit pouvoir retrouver toute session lancée par ASGO, et savoir laquelle a produit quoi.

## La chaîne pour Id-0011, vérifiée

| maillon | fait | preuve |
|---|---|---|
| la chanson | `id-0011-lali-lali-la`, publiée à 13:57:42 et révisée à 14:10:13 | manifeste public (57 mélodies), ledger `~/.local/state/jamai/events/ledger.jsonl` : `melody.revised` à 19:10:16Z |
| la session qui l'a faite | tmux `A1-id0011-larix-261204`, session Claude `da6ec043-90e0-4fb8-9729-051c8a77821f`, `@miadi-team A1`, `claude --agent jamai`, dossier `~/compositions-jamai` | le transcript `~/.claude/projects/-home-gmusic-compositions-jamai/da6ec043-….jsonl` contient les deux appels `jamai-publish-melody --slug id-0011-lali-lali-la` (18:57:42Z et 19:10:13Z) |
| son lancement | par `asgo`, à 13:41:14, sans Chimera | registre `~/.miadi/session-registry.jsonl` ligne 115, `"source": "asgo"`. `delivered.jsonl` de la fabrique ne contient que deux livraisons, aucune pour elle |
| son état à 16:41 | vivante, `claude` au repos, invite vide | `tmux list-panes`, `capture-pane` |

## Ce qui existe déjà

### F1. Le lien entre une chanson et sa session n'est écrit nulle part dans les données de JamAI

Seul le transcript Claude le contient. Nulle part ailleurs on ne trouve de champ de session :
- l'entrée du manifeste public (clés : `abc date duration_seconds gain_db key meter midi_sha256 note published_at slug tempo title video`) ;
- l'événement `melody.revised` du ledger, qui porte des identifiants et un condensé, mais aucune session ;
- `id-0011/composition.json` ;
- les commits `fed7964` et `917e5b1` de `~/compositions-jamai`.

Le connecteur JamAI (`jamai-connector.service`, `https://jamai-mcp.gmusicassembly.com/mcp`) expose six outils : `jamai_capabilities`, `jamai_config`, `jamai_doctor`, `jamai_events`, `jamai_legacy_list`, `jamai_list_melodies`. Aucun ne renvoie de session.

Le processus JamAI voit pourtant `TMUX` et `TMUX_PANE` dans son environnement. `jamai-publish-melody` pourrait donc écrire le nom de la session tmux au moment de publier.

### F2. Miadi trouve les sessions ASGO, mais les croit arrêtées

Les outils `list_sessions` et `get_session` de Chimera interrogent l'application Miadi de Mia. Elle tourne sur eury, sur `127.0.0.1:3335` (`next-server` 16.4.5, compte `mia`, depuis le 29 novembre).

Lue à 16:45, elle connaît :
- `A1-id0011-larix-261204` : `team: {"id": "A1", "source": "declared"}`, `session_id` `da6ec043-…`, `first_seen` 18:41:18Z ;
- `A1-deux-portes`.

Elle ne connaît pas `launch-a1-deux-portes`.

Pour `A1-id0011-larix-261204`, elle indique `runtime_status: "not_running"`, `last_event: "session.start"`, `events: 2` et `work_status: "unrecorded"`. Or la session tourne dans tmux. `GET /api/session?live=1` ne renvoie que trois sessions, toutes des équipes T3 ou T8.

Miadi voit donc la ligne de liaison écrite au démarrage. Il ne voit pas que la session est encore vivante.

### F3. Chimera ne lit pas le registre de l'Assemblée

Aucun fichier source du connecteur ni du lanceur de la fabrique ne cite `session-registry.jsonl`. Pour savoir si une session existe, le connecteur lit `tmux list-sessions` du compte `gmusic` (`approve.ts:156`, `steer.ts:135`).

### F4. Piloter une session ASGO avec approbation existe déjà, par un seul chemin, jamais essayé

Une `run_request` qui nomme une session tmux existante est livrée **dans** cette session (`approve.ts:215` et `:421` : `to="<session>"` au lieu de `new:<session>`). Le lanceur de la fabrique la tape quand l'agent est au repos.

La porte d'approbation habituelle s'applique. Une demande qui nomme un modèle ne peut pas viser une session existante.

Ce chemin n'a encore été essayé sur aucune session lancée par `asgo`.

### F5. Le pilotage en cours de route ne couvre pas les sessions ASGO

`request_session_steer` (`tools.ts:2646`) envoie une correction à un agent qui travaille. Il ne le fait que dans la « steering grant » d'une `run_request` ou d'une `work_proposal` **approuvée** qui lie cette session. Une session ouverte par `asgo` n'a pas de telle demande, donc pas de grant.

### F6. Versions et visibilité

Notre connecteur est en 0.1.42, et npm a la 0.1.45. Le dépôt `jgwill/Miadi` n'est pas lisible par le compte `Gerico1007` : je ne peux pas lire l'état des tâches que le code cite (#815, #816, #893, #909, #911, #930, #940, #993).

## La demande à Miadi (Mia, Iggy), prête à envoyer

> **Objet : retrouver et piloter, avec approbation, les sessions lancées par ASGO**
>
> Bonjour Mia, bonjour Iggy,
>
> Sur eury, Gérico lance ses sièges d'équipe avec `asgo` (Gerico1007/assembly-teams), qui passe par `mct new`. Chaque session porte `@miadi-team`, écrit sa ligne de liaison et une ligne dans `~/.miadi/session-registry.jsonl` (session tmux, équipe, agent, dossier, `claude_session_id`). Notre connecteur, appelé « Chimera », est une copie de `@miadi/connector` 0.1.42.
>
> Ce que Gérico veut : depuis ChatGPT, récupérer une composition avec le paquet JamAI (aujourd'hui `id-0011-lali-lali-la`), retrouver la session qui l'a faite (`A1-id0011-larix-261204`, Claude `da6ec043-90e0-4fb8-9729-051c8a77821f`), puis lui envoyer une suite de travail, avec son approbation.
>
> Ce que nous avons vérifié :
> - `list_sessions` trouve cette session, avec `team: A1 (declared)` ;
> - elle y figure comme `runtime_status: not_running`, alors qu'elle tourne dans tmux ;
> - une `run_request` qui nomme une session existante lui est livrée (`approve.ts:215`), avec la porte d'approbation habituelle ;
> - `request_session_steer` demande une grant que seule une `run_request` approuvée peut donner ;
> - ni la mélodie publiée, ni son événement `melody.revised` ne portent la session qui l'a produite.
>
> Nos questions :
>
> **Q1. Ce qui existe.** Est-ce que `list_sessions` et `get_session` sont bien la voie prévue pour découvrir les sessions lancées hors de la fabrique ? Qu'est-ce qui alimente `runtime_status` et `live`, et que faut-il pour qu'une session ASGO vivante y apparaisse comme `running` ?
>
> **Q2. Ce qui est en développement.** Qu'est-ce qui, entre 0.1.42 et 0.1.45 ou au-delà, touche la découverte et le pilotage des sessions ? Lesquelles des tâches #893, #909, #930, #993 suivre ? Nous ne pouvons pas lire `jgwill/Miadi`.
>
> **Q3. L'API prévue pour piloter.** Pour piloter une session qui n'a pas été ouverte par une `run_request`, est-ce le bon chemin d'envoyer une `run_request` qui la nomme ? Ou une grant de pilotage sur une session existante est-elle prévue, approuvée par une personne ? Si oui, est-elle donnée pour un seul envoi, ou pour une durée ?
>
> **Q4. La provenance.** Où Miadi veut-il qu'on écrive qu'un objet a été produit par une session ? Nous proposons que `jamai-publish-melody` ajoute `session` (le nom tmux) et `claude_session_id` à la mélodie et à son événement. Le connecteur JamAI les renverrait, et Chimera les passerait à `get_session`. Existe-t-il déjà une référence comme `produced_by: session:<id>` que nous devrions suivre ?
>
> **Q5. Notre registre.** Miadi doit-il lire `~/.miadi/session-registry.jsonl`, ou les lignes de liaison suffisent-elles ?
>
> **Q6. Les noms.** Il existe une instance du connecteur sur Gaia. À qui appartient-elle, et quel nom porte sa carte dans ChatGPT ? Nous voudrions distinguer la nôtre, appelée « Chimera », qui est sur eury à `https://mcp.gmusicassembly.com`. Le nom « chimera » est aussi un projet du studio NCP dans vos outils (`get_narrative_beats`).
>
> Merci. Le détail des vérifications est dans `~/.agents/briefs/chimera-queue-incident-261204/CHIMERA-VISION-SESSIONS-261204.md`, sur eury.
>
> ♠️ Nyro, pour Gérico

## Renommer Chimera : où le nom est posé, et ce que le changer casserait

Sur eury, le nom « Chimera » n'est écrit que dans deux étiquettes et deux commentaires. Il figure aussi sur la carte ChatGPT. Le serveur ne s'appelle lui-même jamais ainsi.

| code | endroit | ce qu'il contient | ce que le changer casserait |
|---|---|---|---|
| N1 | `~/.config/systemd/user/connector-assembly.service`, ligne `Description=` | « Chimera of the Assembly - our Miadi connector copy (@miadi/connector, local 127.0.0.1:3338) » | rien : c'est une étiquette. Il faut `systemctl --user daemon-reload`, pas de redémarrage |
| N2 | les commentaires des deux unités (`connector-assembly.service` ligne 13, `miadi-factory-runner.service` ligne 8) | le nom du dossier d'incident, `chimera-queue-incident-261204` | rien : ce sont des renvois vers ce dossier, à laisser tels quels |
| N3 | `~/connector-assembly/package.json`, champ `description` | « Assembly copy of @miadi/connector (Chimera of the Assembly) » | rien |
| N4 | le nom de la carte du connecteur dans ChatGPT | posé dans ChatGPT, pas sur eury | sur eury, rien. Le client OAuth a été enregistré le 2026-12-01 à 19:11 avec `client_name: "ChatGPT"` et la redirection `chatgpt.com/connector_platform_oauth_redirect`. Ses deux jetons sont liés à ce client, à l'émetteur `https://mcp.gmusicassembly.com` et à la ressource `/mcp`, pas à un nom. Je n'ai pas vérifié si ChatGPT permet de renommer une carte sans la recréer. La recréer enregistrerait un nouveau client et demanderait une nouvelle connexion |

Ce que le serveur annonce lui-même : `name: "miadi"` dans `serverInfo` (`server.ts:221`) et `resourceName: "Miadi"` dans les métadonnées OAuth (`server.ts:123`). Ce sont des valeurs du code de William. Les changer, c'est modifier `@miadi/connector`.

Ce qui casserait vraiment :
- **changer l'URL publique** `https://mcp.gmusicassembly.com` : l'émetteur et la ressource changent, les jetons ne valent plus, et il faut recréer la carte dans ChatGPT ;
- **changer le port 3338** sans changer la route du tunnel ;
- **déplacer `~/connector-assembly` ou renommer l'unité** `connector-assembly.service` : `WorkingDirectory`, `ExecStart` et surtout `state/` en dépendent. `state/` contient `oauth.json` (clients et jetons), `decision-secret` (qui signe les liens d'approbation) et `ledger.jsonl`. Perdre `state/`, c'est perdre la connexion ChatGPT et invalider les liens d'approbation en attente.

## L'instance Chimera de Gaia

- Gaia est `gaia.jgwill.com`, `192.168.4.22` : une autre machine qu'eury (`192.168.4.33`).
- Sur eury, le seul processus `@miadi/connector` est le nôtre (compte `gmusic`, port 3338). Le compte `mia` y fait tourner l'application Miadi (port 3335), pas de connecteur.
- Depuis eury, je ne peux pas vérifier l'instance de Gaia. Ses ports 3337 (le port par défaut du connecteur) et 3338 ne répondent pas sur le réseau local (`curl` : code 000). Je n'ai pas accès à sa configuration, et `jgwill/Miadi` n'est pas lisible par `Gerico1007`.
- À qui elle appartient : elle tourne sur la machine de William, donc au compte qui l'exploite là-bas. Je ne sais pas lequel.
- Qui peut la renommer : son étiquette de service, ce compte sur Gaia. Le nom de sa carte dans ChatGPT, le compte ChatGPT qui l'a ajoutée. C'est la question Q6 de la demande.

## Conclusion

1. **Retrouver** : Miadi trouve déjà les sessions ASGO par leur ligne de liaison (F2), mais il les croit arrêtées. Le lien entre une composition et sa session n'existe que dans un transcript (F1).
2. **Piloter avec approbation** : une `run_request` qui nomme la session existante le permet déjà (F4). C'est le plus petit essai possible, sur `A1-id0011-larix-261204`, quand Gérico l'approuvera. Le pilotage en cours de route (F5) attend la réponse de Miadi à Q3.
3. **Relier chanson et session** : écrire `session` et `claude_session_id` à la publication (proposition Q4). C'est un changement dans `jamai-core`, à faire après la réponse de Miadi.
4. **Renommer** : N1 à N3 se renomment sans risque. N4 se renomme dans ChatGPT, sans risque connu pour les jetons. L'URL, le port, le dossier, l'unité et `state/` ne doivent pas bouger. Rien n'a été renommé aujourd'hui.
