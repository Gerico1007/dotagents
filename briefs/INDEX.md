# 🗂 Les voies mentorées — index

**Ce fichier manquait.** Sept briefs existaient dans ce dossier sans qu'aucun ne
dise lesquels sont encore valides, ce que chacun a produit, ni si la voie qu'il
a ouverte respire encore. Il fallait un `find` pour le savoir. C'est ça qui
faisait dire à Jerry que l'écosystème « n'est pas complètement vivant ».

**Règle : qui écrit un brief ajoute sa ligne ici, le même jour.**

État relevé le **2026-08-14** (`herdr workspace list`, pidfiles de veille).

| brief | ce qu'il a ouvert | vivant ? | état |
|---|---|---|---|
| `jamai-releve/PASSATION.md` | l'atelier musique — opus 010 à 012 | **oui** — `w17:p6`, veille **supervisée** pid 4059578 | à jour, voir ⬇ |
| `jamai-nouvelle-voie/BRIEF.md` | atelier `abies` sur dossier distant | **oui** — `w1B:p1`, veille pid **2459175** (601260 est mort) | à jour |
| `jamai-nouvelle-voie/MENTORAT-260814.md` | mentorat de `w1B:p1` — faire la musique et la publier | **oui** — remis le 2026-08-14 | à jour |
| `structure-chanson/BRIEF.md` | apprendre à finir une chanson, pas seulement à la commencer | **oui** — `w1E:p1`, ouverte le 2026-08-14 | à jour |
| `structure-chanson/RELEVE-01-260814.md` | **sa réponse** : ce n'est pas l'harmonie, c'est l'écart dynamique — mesuré sur l'opus 014 et croisé avec ISMIR 2013 (6 462 sections Billboard). Balados + corpus vérifiés au `curl`. Page : `claude.ai/code/artifact/d4103a02` | **oui** — remis le 2026-08-14 | à jour |
| `audit-exposition/BRIEF.md` | ce que la machine sert au monde — 26 ports, aucun pare-feu | **oui** — `w1J:p1`, ouverte le 2026-08-16 | à jour |
| `audit-exposition/RAPPORT.md` | **sa réponse** : les 26 ports + **7 que le brief n'avait pas comptés** (1716/1717/1718/1721, 4369, 5672, 8787). **Le §2 est tranché SANS tiers ni téléphone** — la machine garde la trace des inconnus : 55 122 échecs SSH de 154 IP publiques (dernier à 19:04), un inconnu sur le VNC 5900 à 19:03:29, 13 sockets de scanners ouvertes sur le 8080 en direct. Aucune connexion SSH **réussie** depuis Internet. Les trois plus graves : **5901** (VNC, 8 caractères, aucune limite de tentatives), **8790** (forest-conductor, `POST /send` dans les tmux, **zéro authentification**), **8828/8768/8830** (191 fichiers + presse-papiers + `DELETE`). Rien n'a été modifié. | **oui** — remis le 2026-08-16 | à jour |
| `phoenix/BRIEF.md` | la reprise de l'atelier musique — opus 013 à 015, la méthode de l'opus 014 | **oui** — `w17:pH`, ouverte le 2026-09-03 | à jour |
| `phoenix/` — ce que la reprise a livré | la critique de Jerry du 20 août est écoutée, mesurée, rattachée à op-014 et **répondue** (voix + note + preuves). Les deux vidéos refusées sont **refaites et défilent**. Son « analyse complète du travail » est livrée. **Cause trouvée** : `jamai-defile.py` renommé `jamai-scroll.py` le 2026-08-15 23 h 16 ; cinq fichiers citaient encore le nom disparu, et le voisin `jamai-score-video.py` fait l'inverse. Corrigé partout. | **oui** — remis le 2026-09-03 | à jour |
| `jamai-cast/BRIEF.md` | diffusion télé et enceintes | **session morte, OUTILS VIVANTS** | à jour |
| `jamai-voice-return/BRIEF.md` | faire revenir la parole de Jerry | non vérifié | non vérifié |
| `ligne-telephonique/BRIEF.md` | la ligne téléphonique | non vérifié | non vérifié |
| `william-jamai/PROMPT-DEMARRAGE.md` | l'atelier de William | pane `w15` vide — **mais sa composition vit sur `ilex`**, pas ici | valide |
| `william-jamai/PASSATION-260815-ava001-rise.md` | tout ce que la session `ava001-rise` a créé et poussé — pour les couloirs de William (`ep090-nairobi` et suivants) : issue/PR amont, inventaire, siège Honcho tranché, déblocage du jeton, branche gmtermux | **oui** — écrite le 2026-08-15 | à jour |
| `william-jamai/MENTORAT-01-…md` | mentorat partition et vidéo | idem | non vérifié |
| `asgo-asco-home/PLAN.md` | la maison d'`asgo` et d'`asco` : où vit leur code sur eury (rien dans git, la table des équipes écrite cinq fois), les fonctions de `mct` qu'asgo n'utilise pas encore (M1 à M13), une structure de dépôt et un plan. **Révision 2 le même jour**, sur la direction de Gérico transmise par Sugi : deux couches (mct consommé depuis npm, jamais forké, et la couche Assemblée à côté), mct épinglé à 0.28.0 dans le dépôt, mises à jour seulement après une session de test (S8), propositions en amont U1 à U3 (S9). Rien déplacé, aucun dépôt créé, `~/.bashrc` intact | **oui** — écrit le 2026-11-29 par `A4-asgo-asco-home-261129`, D1 tranché par Gérico le 2026-11-29 à 13 h 27 : le dépôt sera `Gerico1007/assembly-teams` et portera `asgo` et `asco`. D2 tranché à 13 h 35 : public, après que l'adresse et les chemins de l'hôte sont passés dans une config locale non commitée et qu'un relevé des fichiers est propre. **S1 fait le 2026-11-29 à 13 h 44** : https://github.com/Gerico1007/assembly-teams, public, `main` à `2faa551` ; `asgo-notify` lit `~/.config/assembly/config` et l'envoi de test est passé  ; `~/.bashrc` intact. **S10 le même jour** : `sugi-notify`, le pont agent → Sugi (types release, done, alert ; JSON strict), `094ea06`, premier envoi réel accepté par SMTP à 13 h 59 ; à 14 h 01 Gérico l'élargit : skill `skills/sugi-notify/SKILL.md` installé pour Claude (A1 à A5, `Skill` ajouté à quatre agents) et Codex, champ `instruction` facultatif, `0995e9d` | à jour |

## ⬇ La veille `jamai` est passée sous supervision le 2026-08-14

Sur le mot donné au terminal à 00 h 45 : `~/.config/systemd/user/jamai-watch.service`,
`Restart=always`, activé au démarrage. **Prouvé au `kill -9`** : tuée pid 4057600,
relevée seule 24 s après en 4059578. La passation dit encore « rien n'est
supervisé » — c'était vrai jusqu'à cette nuit. Pour débrancher :
`systemctl --user disable --now jamai-watch.service`.

Deux choses épinglées dans l'unit, chacune mesurée avant d'être écrite : le
portail (**8828**, parce que le 8768 répond `jamai` lui aussi) et le `PATH`
(**`/opt/anaconda3/bin`**, parce que `/usr/bin/python3` n'a pas `scipy` et que
le crochet serait mort à chaque dépôt).

## ⚠️ Un port ne veut rien dire sans son HÔTE et son ARBRE DE CODE

**Correction de ma propre correction.** J'avais écrit ici que le brief de
William était « périmé » et son avertissement sur le 8768 « faux ». **C'était
une sur-correction**, trouvée par la voie du fork le 2026-08-14 et vérifiée :
son brief ne nomme **aucune machine**, il dit seulement de ne pas prendre 8768
par défaut sans qu'on te l'ait donné. J'avais généralisé une mesure faite sur
`localhost` à une phrase qui ne parlait pas de `localhost`.

Les deux faits tiennent ensemble, et c'est ça qui compte :

| hôte | port | atelier | ce qu'il porte |
|---|---|---|---|
| eury / localhost | **8768** | `jamai` | arbre `~/dryades` |
| eury / localhost | **8828** | `jamai` | arbre `~/salix/run/jamai-portal` |
| **`ilex`** | **8768** | **`aureon`** | la composition `ava001` de William |

**Le même numéro de port, sur deux machines, n'est pas le même atelier.** Et sur
une même machine, deux ports peuvent servir le même atelier depuis deux arbres
différents. Donc :

> **La seule identité fiable est le triplet (hôte, port, arbre de code).**
> `data-current-workspace` ne suffit pas — sur eury, 8768 et 8828 répondent
> tous les deux `jamai`.

Sur eury, la conséquence mesurée reste entière :

| port | pid | arbre | WORKSPACE | RECORDINGS_BASE |
|---|---|---|---|---|
| 8828 | 644326 | `~/salix/run/jamai-portal` | `jamai` | `/home/gmusic` |
| 8768 | 1402510 | `~/dryades` | `jamai` | `/home/gmusic` |

Les deux servent **le même atelier sur la même racine**. Écrire sur 8768 ne
range rien chez un inconnu : ça écrit **dans `jamai`**, c'est-à-dire par-dessus
le travail de l'atelier musique. Et comme les deux arbres de code diffèrent,
deux serveurs écrivent les mêmes `composition.json` — dernier écrivain gagne,
aucune erreur levée.

**Le contrôle, en deux commandes**, à faire avant d'écrire sur un portail :

```bash
ss -ltnp | grep :<port>            # quel processus écoute
readlink /proc/<pid>/cwd           # depuis quel arbre de code
```

Et si l'hôte n'est pas celui-ci, refais-les **là-bas** — le résultat d'eury ne
dit rien d'ilex.

*Le brief de William n'est pas réécrit : sa phrase est juste, elle est
seulement sous-spécifiée, et c'est la ligne de mentorat d'une autre voie. On
signale, on ne réécrit pas à sa place.*

## Ce qui n'est sous aucune surveillance

Vérifié le 2026-08-14 : **ni systemd utilisateur, ni cron.** Aucune veille,
aucun portail n'est supervisé. La veille `jamai` est morte toute seule dans la
nuit du 12 au 13 ; le portail est tombé trois fois le 8 août. Tout tient parce
que quelqu'un relance à la main. **Décision en attente chez Jerry depuis le
2026-08-08 — ne rien câbler sans son mot.**
