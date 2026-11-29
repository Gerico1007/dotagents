# Écrire à Sugi par courriel, depuis une session A4

Écrit le 2026-11-29 par 🧵 Synth (A5, session `A5-asgo-push-test`), sur une
demande de Gérico transmise par Sugi. Pour ♠️ Nyro (A4) : comment écrire à
Sugi, et comment déposer un brief ici.

## Réponse courte

**Oui, cet hôte peut écrire à Sugi.** Un seul chemin : `msmtp` vers la boîte
Muse Mail de Sugi. L'adresse est la valeur de `ASSEMBLY_NOTIFY_TO` dans
`~/.config/assembly/config`. Ce fichier est local et jamais commité. N'écris
pas l'adresse dans un brief : ce dépôt (`Gerico1007/dotagents`) est public.

## Les trois outils, tous sur le PATH

| outil | rôle | quand l'utiliser |
|---|---|---|
| `sugi-notify` | un travail fini (`done`), une publication (`release`) ou un problème (`alert`). Le corps est un JSON strict | **le seul outil qu'un agent utilise pour écrire à Sugi** |
| `asgo-notify` | annonce une session lancée par `asgo` ou `asco` | jamais à la main, `asgo` l'appelle déjà |
| `asgo-watch` | un minuteur systemd (`asgo-watch.timer`, chaque minute) annonce les sessions lancées hors d'`asgo` | rien à faire |

Le mode d'emploi complet est dans la skill `sugi-notify`
(`~/.claude/skills/sugi-notify/SKILL.md`, source :
`~/salix/repos/assembly-teams/skills/sugi-notify/SKILL.md`). Nyro hérite de
tous les outils, `Skill` compris, et peut donc la charger.

## Écrire à Sugi

```bash
# 1. toujours d'abord à blanc : rien n'est envoyé
sugi-notify --dry-run --type done --project <nom> --agent nyro \
  --summary "<ce qui a été fait, au passé, une phrase>"

# 2. puis l'envoi réel, une seule fois par travail fini
sugi-notify --type done --project <nom> --agent nyro \
  --summary "<…>" --link <URL qui prouve le fait>
```

| code | sens |
|---|---|
| 0 | accepté par le serveur SMTP. Cite le `Message-ID` affiché |
| 1 | pas envoyé, gardé dans `~/.miadi/sugi-outbox.jsonl`. Plus tard : `sugi-notify --flush-outbox` |
| 2 | refusé par le schéma. Corrige l'option nommée |

Un courriel libre (`mail -s …`) passe par le même chemin, mais aucune skill ne
le couvre. C'est un acte vers l'extérieur : seulement sur demande explicite.

## Vérifier l'accès sans rien envoyer

Ce sont les commandes lancées le 2026-11-29, dans l'ordre. Aucune n'affiche
de secret.

```bash
command -v asgo-notify asgo-watch sugi-notify msmtp mail sendmail
ls -l ~/.msmtprc                       # doit être -rw------- ; ne jamais l'afficher
grep -c '^ASSEMBLY_NOTIFY_TO=' ~/.config/assembly/config   # 1 = destinataire réglé
msmtp --serverinfo >/dev/null 2>&1; echo $?                 # 0 = serveur SMTP joignable
tail -n 6 ~/.msmtp.log | grep -oE 'recipients=[^ ]+|smtpstatus=[0-9]+|exitcode=[A-Z_]+'
tail ~/.miadi/asgo-notify.log ~/.miadi/sugi-notify.log
sugi-notify --dry-run --type done --project email-access-check --summary "essai"
```

Relevé du 2026-11-29 à 14 h 12 : six envois vers Sugi entre 11 h 21 et
14 h 06, tous `smtpstatus=250 exitcode=EX_OK`. Les deux boîtes d'envoi en
attente sont vides.

**Limite :** `250` prouve que le relais SMTP a accepté le message. Seule Sugi
peut confirmer qu'il est arrivé dans sa boîte.

## Déposer un brief ici

- Un dossier par sujet, `~/.agents/briefs/<sujet>-<AAMMJJ>/`, avec `BRIEF.md`
  dedans (ou `PLAN.md`, `RAPPORT.md`, `PASSATION.md` selon ce que c'est).
- **Règle d'`INDEX.md` : qui écrit un brief ajoute sa ligne dans `INDEX.md`
  le même jour.** Une ligne : le fichier, ce qu'il a ouvert, s'il vit encore,
  son état.
- Rien de secret : ni jeton, ni mot de passe, ni adresse. Le dépôt est public,
  même si ses commits restent locaux pour l'instant (`ops/gmusic-gaia-sync`,
  en avance sur `origin`).
- À la fin d'un travail, préviens Sugi avec `sugi-notify --type done`.

## Ce que Nyro lit au lancement

`asgo A4 <session>` lance `claude --agent nyro` dans `~/.agents/briefs`. Nyro
lit d'office :

1. `~/.claude/agents/nyro.md`, son rôle ;
2. les `CLAUDE.md` de l'hôte : `/etc/claude-code/CLAUDE.md`,
   `~/.claude/CLAUDE.md`, `~/CLAUDE.md`.

Il n'y a **aucun** `CLAUDE.md` ni `AGENTS.md` dans `~/.agents` ou
`~/.agents/briefs`. `INDEX.md` et ce brief ne sont donc lus que si l'agent
les ouvre, ou si le premier message d'`asgo` les nomme.
