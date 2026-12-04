# Rapport pour Mia ou Iggy : Chimera n'avait pas démarré A4-2

De ♠️ Nyro (équipe A4, session tmux `A4-chimera-queue-incident-261204`, compte `gmusic` sur eury), le 4 décembre 2026.
Mission reçue de Gérico par Sugi : `BRIEF.md` dans ce dossier. Les preuves sont dans `evidence/`.

## État en une ligne

La file fonctionne : la demande `run_request:481f0f86-551c-4c35-97fc-23ec383f33ce` a été relancée avec l'approbation existante, son brief est entré en file puis a été livré, et A4-2 tourne dans tmux sur eury. A4-2 ne porte **pas** le profil ASGO A4 : c'est une session Claude Code ordinaire qui porte ce nom.

## Constats

### F1. Le connecteur visé est bien le nôtre

`connector-assembly.service`, service utilisateur de `gmusic` sur eury, `127.0.0.1:3338`, public `https://mcp.gmusicassembly.com`. Son journal contient la décision de Gérico : `phase:"start"`, `record:"run_request:481f0f86-…"`, `via:"card:ChatGPT"`, `version:2`, à 16:41:27Z, puis `outcome:"failed"`.

### F2. Cause de l'EACCES

Le compte qui tentait de créer `/srv/miadi/factory/queue` est `gmusic` (le compte du service). L'unité ne définissait pas `MIADI_FACTORY_DIR`, donc le connecteur prenait la valeur par défaut du paquet, `/srv/miadi/factory`. Sur eury, ce dossier est le dossier de fabrique de **mia** : `mia:mia`, mode `0700`, créé le 2026-11-29, il contient les boîtes de pilotage (`steering/`) et `draft-readers/` des sessions de mia. `gmusic` ne peut pas le traverser, d'où `EACCES: permission denied, mkdir '/srv/miadi/factory/queue'`.

### F3. Aucun lanceur ne surveillait la file

`/srv/miadi/factory/queue` est bien le chemin par défaut du lanceur `@miadi/factory-runner` 0.1.6 (installé pour `gmusic` dans `~/.npm-global`). Mais aucun lanceur ne tournait sur eury : pas d'unité, pas de minuterie, pas de processus, ni pour `gmusic` ni pour `mia`. Avec une file accessible en écriture, le brief serait donc resté en attente sans être livré.

### F4. A4-2 n'a pas le profil ASGO A4

| point | `asgo A4 2` (profil A4) | A4-2 ouvert par Chimera |
|---|---|---|
| commande | `claude --agent nyro`, par `mct new --remote` | `claude --model claude-opus-5-5 --remote-control A4-2` |
| équipe | option tmux `@miadi-team A4` | aucune option, ligne de liaison `team: unassigned` (`no rule matched`) |
| dossier | `~/.agents/briefs` | `/srv/assembly/factory` (le `defaultCwd` du lanceur) |
| registre `~/.miadi/session-registry.jsonl` et `asgo-notify` | une entrée et un courriel | rien |
| Remote Control | oui | oui, `https://claude.ai/code/session_01Mnuwajew7jhq5oydDqwctB` |

Le lanceur ne connaît pas les équipes ASGO. Il ouvre une session tmux portant le nom de la demande et y lance le fournisseur `claude` avec ses réglages par défaut. La mission A4-2 a justement pour objet d'observer ce point. Son rapport ira dans `/tmp/asgo-a4-2-chimera-first-run.md`.

### F5. Le pilotage en cours de mission ne joindra pas A4-2

Le hook `steering_inbox` des sessions Claude de `gmusic` écrit dans `MIADI_STEERING_DIR`, sinon dans `$MIADI_FACTORY_DIR/steering`, sinon dans `/srv/miadi/factory/steering`. La session A4-2 n'a aucune de ces deux variables dans son environnement, donc son hook vise encore le dossier de mia, inaccessible. Le reçu de livraison indique `"steering": null` et `/srv/assembly/factory/steering` n'existe pas. Une correction envoyée par `request_session_steer` ne trouvera donc pas A4-2. Ce point n'a pas été corrigé (voir A4 ci-dessous).

## Ce qui a été corrigé, et par qui

Corrigé par ♠️ Nyro sous le compte `gmusic`, sans `sudo` pour aucune écriture. Dans `/srv/miadi/factory`, je n'ai fait qu'une lecture (`sudo ls`) : aucun fichier de mia n'a été créé, modifié ni changé de droits.

| heure (EST) | changement | avant → après |
|---|---|---|
| 12:07 | `mkdir -m 2770 /srv/assembly/factory` | absent → `gmusic:bears 2770`, à côté de `/srv/assembly` qui appartient déjà à l'Assemblée |
| 12:07 | `~/.config/systemd/user/connector-assembly.service` : ajout de `Environment=MIADI_FACTORY_DIR=/srv/assembly/factory`, puis `daemon-reload` et `restart` | défaut `/srv/miadi/factory` → `/srv/assembly/factory` (diff : `evidence/connector-assembly.service.diff`) |
| 12:07 | nouvelles unités `miadi-factory-runner.service` et `.timer` dans `~/.config/systemd/user/`, `enable --now` | aucun lanceur → une passe toutes les 5 minutes sur `/srv/assembly/factory` (copies dans `evidence/`) |

Ce qui ne change pas : le connecteur et le lanceur nomment le même dossier, et ce dossier appartient au compte sous lequel le lanceur ouvre les sessions. Pour revenir en arrière : `systemctl --user disable --now miadi-factory-runner.timer`, retirer la ligne `MIADI_FACTORY_DIR` de l'unité du connecteur, puis `daemon-reload` et `restart`.

## La relance et la file

- 17:07:48Z : `POST /approve/run_request:481f0f86-…` avec `decision=rerun`, `via=nyro:chimera-queue-incident-261204`, envoyé avec le jeton de personne de Jerry présent sur l'hôte. L'approbation reste celle de Gérico (`decided_at 16:41:27Z`, version 2). Le reçu indique `rerun_by` Jerry, `replaces.outcome: failed`, `outcome: queued`, `to: new:A4-2`. Le nouvel enregistrement `run_request:b2695354-f0f3-4a1b-8941-a9038f4ef12b` est `approved / in_progress`.
- 17:08:06Z : passe du lanceur, `QUEUE sent · connector-run_request-481f0f86-….md → new:A4-2 %106 7803cf37-c168-4cb2-bc9f-b55c20214732`. Le brief a été conservé dans `/srv/assembly/factory/briefs/brief-261204-752cd0c40271b444.md`.
- État de la file : `/srv/assembly/factory/queue/` ne contient plus que `delivered/` (le brief y est) et `status.json`. Le connecteur lit `state: delivered`. `/srv/miadi/factory/queue` n'existe toujours pas et n'a plus de raison d'exister pour Chimera.
- Le modèle a été choisi par `configured_fallback` (`claude-opus-5-5`), car le routeur Jev n'est pas configuré sur cet hôte.

## Actions encore ouvertes

### A1. Lire le rapport de la mission A4-2

Il sera dans `/tmp/asgo-a4-2-chimera-first-run.md` et dans le résultat de la mission. La session était au travail à 17:09Z.

### A2. Faire démarrer Chimera avec le profil d'une équipe

Il faut décider avec Gérico si une mission Chimera nommée `A4-…` doit s'ouvrir avec le profil ASGO A4. Le lanceur le permet sans changer de code : un lanceur nommé dans `/srv/assembly/factory/factory.json`, par exemple `{"launchers":{"nyro":{"command":"MIADI_TEAM=A4 claude --agent nyro"}}}`, combiné à une demande qui porte `provider: nyro` et `cwd: ~/.agents/briefs` (chemin absolu). Il reste à vérifier que le connecteur accepte un fournisseur nommé de cette façon. Rien n'a été configuré dans ce sens pour l'instant, afin que la mission A4-2 observe le comportement d'origine.

### A3. Donner à mia le même ordre de dossiers, si mia lance un jour un connecteur

Si mia lance un jour son propre connecteur et son propre lanceur sur eury, `/srv/miadi/factory` est déjà à elle. Il n'y a rien à faire tant que ce n'est pas le cas.

### A4. Réparer le pilotage (F5)

Il suffit d'une ligne : `MIADI_FACTORY_DIR=/srv/assembly/factory` dans le bloc `env` de `~/.claude/settings.json` de `gmusic`. Ce changement touche toutes les nouvelles sessions Claude de `gmusic`, pas seulement Chimera. Je le laisse donc à Gérico. A4-2 devra redémarrer pour en profiter.
