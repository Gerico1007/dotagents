# État actuel d'ASGO sur eury, le 4 décembre 2026 à 12:27 (EST)

Relevé par ♠️ Nyro (équipe A4, session `A4-chimera-queue-incident-261204`, compte `gmusic`), à la demande de Gérico transmise par Sugi (`STEERING-SUGI-261204-1211.md`).

- **Premier relevé** : de 12:12 à 12:16, avant toute modification.
- **Intégration** : de 12:17 à 12:26, sur l'ordre de Gérico (« intègre tout ce que ce dépôt a développé, et implémente-le »).

Chaque ligne indique l'état actuel et, quand il a changé, l'état d'avant. Tout a été lu sur la machine.

## Où vit ASGO

| élément | chemin | état à 12:27 | avant 12:17 |
|---|---|---|---|
| dépôt | `~/salix/repos/assembly-teams` (`Gerico1007/assembly-teams`) | branche `1-ashe-manifest-foundation` à `c2bc940` (mis à jour 12:50), 4 commits devant `main` local `106a61e` (PR #2), lui-même 1 devant `origin/main` `a63385b`, arbre propre, **non poussée** | même branche à `a63385b`, 3 fichiers modifiés et 2 non suivis |
| deuxième arbre de travail | `~/salix/repos/assembly-teams-email-notify-read-261203` | branche `email-notify-read-sugi-replies` à `106a61e`, 1 commit devant `origin/main`, poussée sur `origin`, sans conflit avec la branche ASHE (`git merge-tree`) | même état |
| table des équipes du dépôt | `teams/teams.json` (commit `f141c70`, 2026-11-29) | 5 équipes, champ `agent`, dossiers écrits `~/…` | même état |
| mots des équipes | `teams/README.md` | une section par équipe, en français | même état |
| table vivante | `~/.config/assembly/teams.json` | **identique à `asgo-teams render`** (écrite par `assembly-install` à 12:23) | version du 2026-11-25, sans `agent` ni `codex`, « Jerry » au lieu de « Gerico1007 ». Gardée dans `teams.json.bak-2612041223` |
| lien README | `~/.config/assembly/README.md` → `assembly-teams/teams/README.md` | lien vivant, lu par `mct list` | même état |
| config locale | `~/.config/assembly/config`, mode `600`, jamais commitée | `ASSEMBLY_NOTIFY_TO`, `ASSEMBLY_HOST_LABEL=eury`, `ASSEMBLY_LEAD_NAME=Jerry`, `ASSEMBLY_LEAD_ID=jerry`, `ASSEMBLY_OWNER_NAME=Gérico`, `ASSEMBLY_EMOTION_RENDER_TOKEN` (valeur non recopiée), `ASSEMBLY_STUDIO_ROOT=/srv/assembly` | même état |
| modèle de config | `config.example` (un **fichier**, pas un dossier) | modèle du fichier ci-dessus | même état |
| mct | `~/.npm-global/bin/mct` → `@miadi/chronicle-tui` 0.28.0 | même version que celle fixée dans `package.json`. `asgo.sh` appelle le `mct` du `PATH` | même état |
| Hermes | `~/.local/bin/hermes`, `~/.hermes/hermes-agent`, v0.14.0 | utilisé par `ashe` et `asgo-hermes-mcp` | même état |

## Comment les commandes arrivent dans le shell

- `~/.bashrc`, lignes 195 à 355 : les anciennes fonctions `asgo` et `asco` (v2 du 2026-11-21, équipes écrites en dur). Elles sont encore dans le fichier, mais la ligne 359 les remplace en chargeant `~/salix/repos/assembly-teams/shell/asgo.sh` en dernier. Je n'ai pas modifié `~/.bashrc`.
- Le shell charge donc la branche extraite du dépôt. Dans tout nouveau shell, `asgo`, `asco`, `ashe`, `asdraft` et `asxdraft` sont des fonctions.
- `~/.local/bin/` :

| commande | à 12:27 | avant 12:17 |
|---|---|---|
| `asgo-notify` | lien vers le dépôt | même lien. Les changements Hermes non commités tournaient déjà |
| `asgo-watch` | lien vers le dépôt | copie du 2026-11-28 avec une table d'équipes écrite en dur, gardée en `.bak-2612041223` |
| `asco-launch` | lien vers le dépôt | copie du 2026-11-28 sans `--instructions-file`, `--sandbox` ni `--dry-run`, gardée en `.bak-2612041223` |
| `email-notify`, `sugi-notify` | liens vers le dépôt | même état |
| `assembly-manifest`, `assembly-launch`, `asgo-hermes-mcp` | liens vers le dépôt (nouveaux) | absents |

- `asgo-teams`, `asgo-agents` et `assembly-install` sont appelés depuis `assembly-teams/bin/` et ne sont pas sur le `PATH`.
- `asgo-watch.timer` (systemd utilisateur, toutes les minutes) lance `~/.local/bin/asgo-watch`, donc maintenant le dépôt. Ses passes après 12:23 se terminent sans erreur (`journalctl --user -u asgo-watch.service`).
- `~/.hermes/skills/assembly/assembly-hermes-seat/` : la compétence que précharge chaque siège `ashe`, copiée depuis le dépôt (nouvelle).

## Les agents installés

`asgo` lance `claude --agent <agent>`. Avant chaque lancement, il appelle `asgo-agents install <agent>`, qui rend `agents/<agent>.md` avec la config locale vers `~/.claude/agents/<agent>.md`. Si la copie installée a été modifiée à la main, il s'arrête (code 3). `ashe` lit le même rendu (`asgo-agents body`) et le passe en persona éphémère à Hermes.

`bin/asgo-agents check` (12:13, puis 12:23) : `same` pour `aureon`, `jamai`, `nyro`, `salix` et `synth`. Les fichiers installés datent du 2026-11-29 14:05, sauf `nyro.md` (2026-11-23 10:00, identique au rendu). Des sauvegardes `*.bak-*` sont à côté.

## Les cinq équipes

Valeurs de `teams/teams.json` (lues par `asgo`, `asco` et `ashe`) et de la table vivante, identiques depuis 12:23. Le dossier de lancement est la réponse de `bin/asgo-teams home <id>`.

| id | name | level | agent_lead | agent | human_lead | dossier de lancement | autres dossiers | name_patterns | titres de session |
|---|---|---|---|---|---|---|---|---|---|
| A1 | Atelier | Gerico1007's music | JamAI | `jamai` | Gerico1007 | `/home/gmusic/compositions-jamai` | `~/Recordings-jamai` | `^atelier-` | `A1-…`, `A1X-…`, `A1H-…` |
| A2 | Forest and machines | Gerico1007's devices | Salix | `salix` | Gerico1007 | `/home/gmusic/salix/repos/gmtermux` | | `^forest-` | `A2-…`, `A2X-…`, `A2H-…` |
| A3 | Voice and home | how the work reaches Gerico1007 | Aureon | `aureon` | Gerico1007 | `/home/gmusic/salix/repos/gmusic-routine` | | `^voice-` | `A3-…`, `A3X-…`, `A3H-…` |
| A4 | Memory and decisions | what the Assembly remembers | Nyro | `nyro` | Gerico1007 | `/home/gmusic/.agents/briefs` | | `^nyro-` | `A4-…`, `A4X-…`, `A4H-…` |
| A5 | Archive analysis | finding things in the computer | Synth | `synth` | Gerico1007 | `/home/gmusic` | | `^A5-`, `^archive-` | `A5-…`, `A5X-…`, `A5H-…` |

A3 porte en plus `"codex": {"sandbox": "read-only"}` : ses fils Codex s'ouvrent en lecture seule. La table de Sugi est confirmée, avec trois précisions :
- A1 a deux dossiers ;
- *level* et *human_lead* disent « Gerico1007 » ;
- A5 accepte deux motifs de nom.

Trois lanceurs par équipe : `asgo` (Claude), `asco` (Codex) et `ashe` (Hermes, nouveau). Un manifeste (`assembly-launch`) passe par l'un des trois.

## Écarts

### E1. La table vivante n'était pas le rendu du dépôt : résolu à 12:23

Elle date du 2026-11-25. Rien ne la réécrivait, car il n'existait pas de script d'installation. `assembly-install` l'écrit maintenant et garde l'ancienne.

### E2. Les noms donnés par asgo ne correspondent pas aux motifs des équipes : ouvert

`asgo A4 x` ouvre `A4-x`, mais les motifs restent `^atelier-`, `^forest-`, `^voice-` et `^nyro-`. Seul A5 accepte `^A5-`. Les sièges ouverts par `asgo`, `asco` et `ashe` retrouvent leur équipe grâce à `@miadi-team`. Une session ouverte autrement, comme A4-2 par Chimera, ne la retrouve pas (F7 du rapport d'A4-2). Ajouter `^A1-` … `^A4-` aux motifs est un changement de la table. Il revient à Gérico.

### E3. Les commandes installées divergeaient du dépôt : résolu à 12:23

Elles sont toutes des liens maintenant. Les copies du 28 novembre sont gardées.

### E4. Le registre a un champ vide : ouvert

`~/.miadi/session-registry.jsonl` écrit `"remote_name": ""` pour les sièges Claude lancés avec un id de session (`bin/asgo-notify` écrit `remote_name = args.thread_id`). C'est le constat F8 d'A4-2. Il n'est pas corrigé ici.

## Ce qu'il faut retenir

Depuis 12:23, `asgo`, `asco`, `ashe`, `mct`, la surveillance et les commandes de `~/.local/bin` lisent tous la même source : la branche extraite de `~/salix/repos/assembly-teams`. Pour remettre la machine en accord après tout changement du dépôt, il suffit de lancer `~/salix/repos/assembly-teams/bin/assembly-install`.
