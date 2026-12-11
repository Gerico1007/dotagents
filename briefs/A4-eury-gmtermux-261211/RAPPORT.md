# RAPPORT A4 : le legacy gmtermux dans jgwill/eury

Fil-pilote : ♠️ A4-eury-gmtermux-261211 (side chat Muse de Sugi).
Séance : `miadi-tmux://gmusic@eury:A4-eury-gmtermux-261211`.

| phase | état |
|---|---|
| 1. Analyse comparative | faite le 2026-12-11, §1 à §8 |
| 2. Test réel sur Larix | faite le 2026-12-11 : studio 33 sur 33, salle des épisodes 18 sur 18, par SSH et par Tailscale (§9) |
| 3. Tranches d'intégration | faite : T1 à T8, dont trois livrées (§10) |
| 4. Choix du stockage à l'installation | conçu sur r2-media 0.1.0 réel, chiffré sur Larix (§4.3, §11) |
| 5. Branche et proposition de PR | **jgwill/eury#24**, brouillon, 4 commits, rien fusionné (§12) |

Sur le mot de Gérico dans le fil-pilote à 16 h 58 : push des briefs, puis phases 2 à 5, PR seulement.

## En clair (à écouter d'abord)

Les deux dépôts font le même métier : enregistrer, ranger des compositions, les rejouer.
Ils le font de deux façons.

gmtermux, c'est ta maison sur le téléphone. Un portail par agent, chacun sur son port, chacun
avec sa couleur : vert pour Aureon, violet pour Nyro, ambre pour JamAI, cyan pour Synth, rose
pour Episodes. Le téléphone enregistre lui-même quand on lui envoie un ordre, même par SSH.
Il n'y a aucun mot de passe.

eury, c'est la maison de Guillaume sur Ilex. Deux applications seulement : le studio des
compositions et la salle des épisodes. Le studio montre tous les agents sur un seul port, c'est
ce que tu as remarqué. Il est construit avec les paquets Miadi publiés, et toute écriture
demande un jeton. Une seule palette pour tout le monde, d'où l'impression de monotonie.
L'enregistrement passe par le navigateur, pas par un ordre envoyé au téléphone.

Ce que ça veut dire pour la suite : la couleur revient facilement (cinq couleurs et cinq
emblèmes à rendre au studio). Le déclenchement par SSH, lui, n'existe pas dans eury. C'est le
premier point à trancher (Q2).

## Sources lues

| source | état lu |
|---|---|
| jgwill/eury | `main` à `3ff4a88` (2026-12-08), clone `~/salix/repos/eury`, privé, droit WRITE pour Gerico1007 |
| Gerico1007/gmtermux | `main` à `c7d8632` (2026-08-28), clone superficiel dans le scratchpad de la séance |
| gmtermux sur Larix | `main` à `cdc1fdf` (un commit derrière), remote `miadisabelle/gmtermux`, 86 entrées modifiées, mode `full` |
| plan de Guillaume | `rispecs/gmtermux-migration/composition-reuse-map.md` (29 lignes M01 à M29, P1 à P7 publiés les 12 et 13 octobre) et `episode-app-phase1.md` (906 lignes, briefs A3 à A19) |
| r2-media | `0.1.0` depuis npm (mainteneur `nyroassembly`), installé dans `…/scratchpad/r2-media-test`, API exercée hors réseau |
| Larix | lecture seule par SSH : branche, sessions tmux, codes HTTP des ports, dossiers. Rien n'a été modifié |

## 1. Architecture

| | gmtermux | eury |
|---|---|---|
| forme | un serveur Node/Express écrit à la main (`web/pixel-recorder.js`), pages HTML générées en JS (`pixel/views/*.js`, 5 597 lignes pour les deux vues principales) | deux apps Next 15 (`apps/studio`, `apps/episodes`) en espace de travail npm, plus le site de doc à la racine |
| logique métier | dans le dépôt (`web/pixel/compositions/*`, `web/lib/*`) | dans les paquets `@miadi/*` publiés, versions épinglées exactement (`@miadi/musical-composition` 0.1.4, `@miadi/songbird` 0.1.1, etc.) |
| une instance par agent | oui : Pixel Recorder lancé cinq fois, un `WORKSPACE` par processus | non : un studio, une étagère (`shelf`) par agent dans un même processus |
| où il vit | home de Gérico sur Larix | home de Guillaume sur Ilex (`~` est le checkout eury depuis le 2026-10-14, jgwill/eury#7) |
| gestion des services | `web-portals.sh`, `ensure-portals.sh`, `gmusic-service-mode.sh focus/full` | `bin/ensure-eury-studio.sh`, `bin/ensure-eury-episodes.sh` (tmux, idempotents), `bin/build-guard` pour la mémoire |
| écriture | aucune authentification | jeton `MIADI_API_TOKEN_WRITER` (en-tête `Authorization`, `x-miadi-token` ou `?token=`), sinon 401 |

## 2. Ports

| service | gmtermux (mesuré sur Larix, code HTTP) | eury (défauts des scripts) |
|---|---|---|
| Ritual Console | HTTPS 8443 (200) | absent |
| Pixel / Aureon | HTTPS 8768 (200) | étagère `aureon` du studio |
| Pixel / Nyro | HTTPS 9768 (200) | étagère `nyro` |
| Pixel / JamAI | HTTPS 4768 (200) | étagère `jamai` |
| Pixel / Synth | HTTPS 5768 (200) | étagère `synth` |
| Pixel / Episodes | HTTPS 3768 (200) | sur Ilex, 3768 est repris par la salle des épisodes eury (front HTTPS) |
| Clipboard Gallery | HTTP 8766 (200) | absent |
| Workspace Portal | HTTP 8770 (200) | absent |
| studio eury | | app `127.0.0.1:3344`, front HTTPS `0.0.0.0:3345` |
| épisodes eury | | app `127.0.0.1:3341`, front HTTPS `3768`, compagnon phone-capture `127.0.0.1:8771` |

« Un seul port » : le studio sert les cinq étagères sur 3345 là où gmtermux ouvre cinq ports.
Sur Larix, 3341, 3344, 3345 et 8771 sont libres (aucune réponse), donc la phase 2 peut s'y
installer sans toucher aux huit portails.

## 3. Routes

Le Pixel Recorder de gmtermux déclare **68 routes** (relevé des `app.get/post/put/delete` de
`web/pixel*`). Les six autres portails ont les leurs. eury en a **27 fichiers de route** : 17
pour le studio, 10 pour les épisodes.

| famille | gmtermux | eury studio |
|---|---|---|
| liste, lecture, création, édition, suppression d'une composition | `GET/POST /api/compositions`, `GET/PUT/DELETE /api/compositions/:slug` | `POST /api/shelves/{shelf}/compositions`, `GET/PATCH/DELETE /api/compositions/{shelf}/{slug}` |
| clips : ajout, suppression, découpe, BPM, transcription | `…/clips`, `…/clips/:f/crop`, `…/bpm`, `…/clips/:f/transcribe` | les mêmes, sous `{shelf}/{slug}` |
| images, textes, MIDI, prise Songbird | oui | oui |
| analyse Nyro (hauteur, notes) | `POST /api/nyro/analyze` | `POST /api/shelves/{shelf}/analyze` |
| fichiers médias | `/audio/:f`, `…/audio/:f`, `…/images/:f` | `GET …/files/{name}` (plages d'octets), servi seulement en loopback ou au jeton |
| enregistreur | `POST /start`, `/pause`, `/resume`, `/stop`, `GET /status`, `/recordings` : le micro du **téléphone** (`termux-microphone-record`) | barre d'enregistrement dans la page, micro du **navigateur** (`MediaRecorder`). Aucune route serveur pour démarrer ou arrêter |
| composition ↔ épisodes | `POST …/chronicle` | `GET/POST …/episodes` |
| mouvement | `…/movement/perform`, `stop`, `status`, `attach` | absent |
| synchro git des compositions | `…/sync/status`, `fetch`, `push` | absent |
| forêt (enregistrement synchronisé entre téléphones) | `/api/forest/record/*`, `/api/forest/compositions/:slug` | absent |
| divers | `/playground`, `/songbird`, `/qr`, `/cert`, `/bugs`, `/api/clipboard/*`, `/send-gmday/:f`, `/api/app/pull`, `/api/restart-portals`, `/api/workspace/switch` | `GET /api/access` |

Les 10 routes de la salle des épisodes n'ont pas d'équivalent dans le Pixel Recorder : réponses
aux questions d'attention, cérémonies et leurs notes, nouvel épisode (`mint`), dessins et
marques, fichiers d'un épisode, compagnon Mia (`/api/companion`, `/api/tide/companion`).

## 4. Stockage

### 4.1 gmtermux

- Compositions : `~/compositions-<agent>/<slug>/composition.json` (Larix : aureon 4, nyro 10,
  jamai 16, synth 0, episodes 1).
- Prises : `/sdcard/Recordings-<agent>`.
- Synchro : un dépôt git de compositions, poussé et tiré par les routes `sync/*`.
- R2 : prototype complet sur la branche `141-r2-integration` (`web/lib/r2.js`, `mesh-sync.js`,
  +1 788 lignes), **jamais fusionné** depuis le 2026-07-17. Sa config `~/.config/gbravo/r2.env`
  existe sur eury et sur Larix.

### 4.2 eury

- Studio : `MIADI_STUDIO_DIR/<étagère>/<slug>/composition.json` (défaut Ilex :
  `/data/data/com.termux/files/srv/miadi/episodes/miadi-studio`).
- Prises : `MIADI_EURY_STUDIO_RECORDINGS`, un modèle avec `{shelf}` (défaut
  `/sdcard/Recordings-{shelf}`, le même schéma que gmtermux).
- Épisodes : `MIADI_CHRONICLE_ROOT` (la Chronicle de William).
- Aucun stockage distant. Un clip dont le fichier n'est pas sur l'hôte s'affiche « not in the
  composition on this host » (`components/Clips.tsx:130`). Sur gaia, 196 des 255 clips étaient
  dans ce cas (plan A12).

### 4.3 r2-media 0.1.0, l'API réelle

Installé depuis npm, rien envoyé. Commandes passées et sorties réelles :

```text
$ R2_MEDIA_NAMESPACE=eury-test npx r2-media put essai.m4a --dry-run
dry-run eury-test/bcb5b16fc5ad317a/essai.m4a  19.5 KB
https://media.gmusicassembly.com/eury-test/bcb5b16fc5ad317a/essai.m4a
exit=0

$ npx r2-media doctor
env file: /home/gmusic/.config/gbravo/r2.env
bucket           gmtermux  [file R2_BUCKET]
publicUrl        https://media.gmusicassembly.com  [file R2_PUBLIC_URL]
no network call made
exit=0
```

Exports du paquet : `createMediaStore`, `loadConfig`, `describeConfig`, `makeKey`, `parseKey`,
`safeName`, `cleanNamespace`, `defaultNamespace`, `contentTypeFor`, `sha256File`, `signRequest`,
`httpTransport`, `R2Error`, `KeyConflictError`, `ConfigError`, `FIELDS`, `MAX_SINGLE_PUT`,
`CACHE_CONTROL`. Un store offre : `put`, `plan`, `url`, `keyFromUrl`, `head`, `headBucket`,
`list`, `verify`, `remove`, `namespace`. `plan('essai.m4a', { namespace: 'eury/aureon' })` rend
la clé `eury/aureon/bcb5b16fc5ad317a/essai.m4a` : un espace de noms à deux niveaux marche, donc
une clé par étagère est possible sans changer le paquet.

| ce que r2-media couvre pour eury | ce qui manque pour eury |
|---|---|
| envoyer un fichier d'une composition et garder son lien (`put`) | **lire** : aucun `get`. Pas de retour d'un média vers le disque local, donc pas de migration R2 → local ni de cache |
| pas de doublon : la clé contient l'empreinte, renvoyer est sans effet (`reused`) | `put` prend un **chemin**, pas des octets. Sans gravité : eury écrit déjà chaque clip sur disque avant tout |
| vérifier un lien sans télécharger (`verify`, `--public`) | liens **publics seulement**. Pas d'URL signée pour un bucket privé, alors que les compositions portent la voix de Jerry |
| lister et supprimer (`list`, `remove`, refus d'écraser une clé occupée) | aucune notion de « stockage local ou R2 » : l'interface de choix est à écrire côté eury |
| configuration par variables ou fichier, `chmod 600` vérifié, lit l'ancien `gbravo/r2.env` | le manifeste (`@miadi/musical-composition`) n'a pas de champ pour un lien distant |
| aucune dépendance, Node 18 et plus (Larix : Node 26.2.0) | pas d'envoi en plusieurs parties (fichiers de plus de 5 Gio) ni de reprise |

## 5. Installation

| | gmtermux | eury |
|---|---|---|
| guide | `README.md` (326 lignes) et `setup.sh` (196 lignes : paquets Termux, npm, dossiers, droits, `.env`, roue Chronicle) | `README.md` de deux lignes, mais un vrai guide de téléphone : `docs/termux-device/README.md` (F10) |
| paquets | listés dans le README | registre `bin/termux-packages` et `etc/termux/*.list` (jgwill/eury#8) |
| lancement | `web-portals.sh` | `ensure-eury-studio.sh build` puis `ensure-eury-studio.sh`, idem pour les épisodes |
| réglages | `~/.env` | `~/.config/eury/studio.env`, `~/.config/eury/episodes.env`, secrets lus dans `~/.env` |
| choix du stockage | aucun | aucun |

## 6. Ce que gmtermux fait et que eury ne fait pas encore

Codes `L` : propre au legacy.

### L1. Une identité par agent
Couleur et emblème par atelier (`web/pixel/config.js` `WORKSPACE_INFO` : aureon `#22c55e` 🌿,
nyro `#a855f7` ♠️, jamai `#f59e0b` 🎸, synth `#06b6d4` 🧵, episodes `#ec4899` 🎙️), badge et
menu de navigation entre ateliers.

### L2. L'enregistrement déclenché par le serveur
`POST /start`, `/pause`, `/resume`, `/stop` enregistrent avec le micro du téléphone. Une
commande SSH ou un appel par le tailnet suffit, sans page ouverte.

### L3. Les portails hors compositions
Ritual Console (8443), Clipboard Gallery (8766), Workspace Portal (8770), lecteur ABC
(`abc-player.js`), MIDI Playground, Movement Studio, conducteur de forêt.

### L4. La synchro des compositions
Synchro git (`sync/*`) et, sur la branche 141, R2 et synchro de téléphone à téléphone.

### L5. Une installation en un script
`setup.sh` sur un Termux neuf.

## 7. Ce que eury fait et que gmtermux ne fait pas

Codes `N` : propre au nouveau.

### N1. Un portier sur chaque écriture
Le jeton d'écrivain, comparé en temps constant. gmtermux n'a rien (relevé
`audit-exposition`, 2026-08-16 : `DELETE` sans authentification sur 8768 et 8828).

### N2. La logique dans des paquets versionnés et testés
Le plan de Guillaume a sorti P1 à P7 sur npm (12 et 13 octobre), avec leurs tests.

### N3. La salle des épisodes
Épisodes Chronicle, attention, cérémonies, nouvel épisode, dessins, compagnon Mia.

### N4. Une composition reliée à ses épisodes
`…/episodes` dans le studio, `561fc68`.

### N5. La garde mémoire du téléphone
`bin/build-guard` arrête une construction avant que Termux ne soit tué.

## 8. Le plan de Guillaume, pour ne pas le refaire

- La carte de réemploi couvre le Pixel Recorder ligne par ligne (M01 à M29). Depuis `b977491` et
  `31539c8` (2026-11-07), le studio porte la page de composition : enregistrer, transcrire,
  chanter (Songbird), découper, BPM, supprimer (routes du §3).
- Le plan dit lui-même que la Ritual Console et Movement Studio (M18 à M25) sont des apps à part,
  hors de la page de composition.
- Le plan ne traite pas : l'identité par agent (L1), l'enregistrement déclenché par le serveur
  (L2), le presse-papiers, le Workspace Portal, la forêt, la synchro (L3, L4), l'installation
  hors Ilex (L5), le stockage distant.

C'est là qu'une contribution de Gérico ajoute sans marcher sur le plan.

## Constats

### F1. eury ne peut pas être déclenché par SSH pour enregistrer
Le studio enregistre dans le navigateur (`components/RecorderBar.tsx`, `MediaRecorder`). Aucune
route serveur ne démarre ni n'arrête une prise. L'exigence « déclencher facilement par SSH » est
remplie par gmtermux (L2), pas par eury.

### F2. Une étagère en lien symbolique est invisible, mais Larix n'en a pas besoin
`apps/studio/lib/studio.ts:34-35` garde les dossiers où `Dirent.isDirectory()` est vrai, ce qui
est faux pour un lien symbolique. La phase 2 a montré que Larix n'est pas touché :
`~/compositions-<agent>` sont des liens vers `~/studio/larix/<agent>/`, de vrais dossiers, déjà
dans la forme `<racine>/<étagère>/<slug>` qu'attend le studio. `MIADI_STUDIO_DIR=~/studio/larix`
suffit.

### F3. Le guide d'eury remplace le home
`docs/termux-device/README.md` étape 3 déplace le `.git` d'eury dans `~`. Sur Larix cela
remplacerait gmtermux et casserait les portails (`~/web`, `~/node_modules`). La phase 2 se fait
dans un clone séparé et ne fait jamais cette étape.

### F4. Les défauts des scripts sont ceux d'Ilex
`ensure-eury-*.sh` pointe vers `/data/data/com.termux/files/srv/miadi/…` (absent sur Larix) et
`MIADI_EURY_PERSON` vaut `William`. Tout se règle par `~/.config/eury/*.env` et les variables
`EURY_*_CONFIG`, sans changer de code.

### F5. Une palette pour tout le monde
Les deux apps prennent `@miadi/episode-ui/chronicle-theme`. Le titre et chaque carte du studio
utilisent `P.accent`, quelle que soit l'étagère (`apps/studio/app/page.tsx:43`, `:93`).

### F6. Appeler eury par le tailnet demande le jeton
Les médias ne sont servis qu'en loopback ou au porteur du jeton. Les écritures aussi. Un lien API
par Tailscale lit les pages, mais une prise ou un envoi demande `?token=` ou un en-tête.

### F7. R2 existe déjà deux fois
La branche gmtermux 141 (non fusionnée) et r2-media 0.1.0. Les deux lisent
`~/.config/gbravo/r2.env`, présent sur eury et sur Larix (bucket `gmtermux`, liens
`https://media.gmusicassembly.com`).

### F8. Le point d'accroche de R2 dans eury est déjà marqué
Un clip sans fichier local s'affiche déjà comme absent de l'hôte. Pour R2, le studio servirait le
lien distant à cet endroit précis au lieu de dire « absent ». La phase 4 nomme le fichier exact.

### F9. Larix, mesuré
`main` à `cdc1fdf`, remote `miadisabelle/gmtermux` (pas `Gerico1007`), 86 entrées modifiées.
Disque : 13 Go libres, 89 % utilisés avant le test, 12 Go et 90 % après (le test occupe 1 Go,
§9.6). Mémoire : 2,7 Go disponibles sur 7,4. Node 26.2.0. Aucun
`tide`. `~/node_modules` : 239 paquets, dont dépendent les portails.

### F10. eury a un guide d'installation, pour Ilex
Le relevé de Sugi (« aucun guide ») vaut pour le README. `docs/termux-device/README.md` est un
guide complet d'un téléphone eury, écrit pour le cas où eury devient le home (F3).

## Risques

### R1. Construire eury sur Larix
`npm ci` et `next build` de deux apps sur un téléphone à 89 % de disque. `build-guard` est là
pour la mémoire, rien pour le disque. Mesurer l'espace avant, construire une app à la fois.

### R2. Liens publics et voix privée
r2-media ne fait que des liens publics. Une prise de voix envoyée devient lisible par quiconque a
le lien.

## Questions pour Gérico

### Q1. Le jeton sur le tailnet
eury ne sert les médias et les écritures qu'au porteur du jeton (F6). Recommandation : garder le
jeton et donner à Larix un raccourci qui le porte, plutôt qu'ouvrir eury sans portier comme
gmtermux.

### Q2. L'enregistrement par SSH
eury n'a pas de route serveur pour enregistrer (F1). Deux voies : proposer à Guillaume une route
`start/stop` côté serveur dans le studio (micro Termux, comme gmtermux), ou laisser gmtermux
tenir ce rôle à côté d'eury. Recommandation : la proposer en tranche à part, petite, et laisser
Guillaume dire si elle entre dans son studio.

### Q3. R2 public pour des voix
Accepter des liens publics pour les prises (R2), ou attendre des liens signés (une version 0.2 de
r2-media) avant d'offrir R2 pour la voix ? Recommandation : offrir R2 dès la phase 4 pour les
rendus publiés et les images, garder la voix brute en local tant que les liens signés n'existent
pas.

## 9. Phase 2 : le test sur Larix, route par route

### 9.1 Ce qui a été posé

| quoi | où |
|---|---|
| sauvegarde avant tout | `/data/data/com.termux/files/eury-test/backup-261211/` : `studio-larix.tgz` (157 Mo, `~/studio/larix`) et `state-before.txt` (home, studio, tmux, codes des 8 portails, mémoire, disque) |
| clone séparé | `/data/data/com.termux/files/repos/jgwill/eury`, hors du home, branche `gerico/gmtermux-integration-261211` |
| copie du studio | `eury-test/studio` (159 Mo, 26 compositions) et `eury-test/recordings/<étagère>` (deux prises par étagère) |
| Chronicle de test | `eury-test/chronicle` : épisodes 250, 252, 253 et 256 copiés, avec son propre git et une origine locale |
| réglages | `eury-test/studio.env`, `eury-test/episodes.env`, `eury-test/secrets.env` (jeton d'essai aléatoire, mode 600). Rien d'écrit dans `~/.config` |
| roue, Miadi, compagnon | dirigés vers `http://127.0.0.1:9` (injoignable) : aucune requête n'a quitté le téléphone |

### 9.2 Studio (`apps/studio`)

Le script `test/studio-routes.mjs` crée sa propre composition, y fait chaque écriture et la
supprime. Résultats bruts sur Larix : `eury-test/routes-ssh-loopback.jsonl` (avant) et
`routes-ssh-loopback-2.jsonl` (après). Côté eury : `…/scratchpad/routes-tailnet.jsonl`.

| famille | routes | `main` par SSH | branche par SSH | branche par Tailscale (HTTPS 3345) |
|---|---|---|---|---|
| pages : liste, filtre par étagère, composition | 3 | marche | marche | marche |
| accès, manifeste, épisodes d'une composition | 5 | marche | marche | marche |
| média par plage d'octets | 2 | marche | marche | marche, **sans jeton** (F16) |
| portier : création sans jeton | 1 | 401, voulu | 401 | 401 |
| créer, éditer, supprimer une composition (avec et sans confirmation) | 4 | marche | marche | marche |
| importer une prise, importer un MIDI | 2 | **casse : 500 EACCES** (F11) | marche | marche |
| attacher un clip, lire, tempo, analyse Nyro, transcription Groq, retirer le texte, découper, retirer les clips | 8 | non testable (pas de prise) | marche | marche |
| image : ajouter, retirer | 2 | marche | marche | marche |
| MIDI attaché, prise Songbird absente refusée | 2 | non testable / marche | marche | marche |
| épisodes : choix, relier (essai à blanc) | 2 | marche | marche | marche |
| liste des prises | 1 | marche | marche | marche |
| total | **33** | **21 sur 23 testées** | **33 sur 33** | **33 sur 33** |

### 9.3 Salle des épisodes (`apps/episodes`)

`test/episodes-routes.mjs`, sur la Chronicle de test : **18 sur 18** par SSH (3341) et par
Tailscale (HTTPS 3346).

| marche | absent sur Larix, et refusé proprement |
|---|---|
| étagère, page d'épisode, page « nouvel épisode », accès, fichiers d'un épisode, cérémonies, portier (401 sans jeton), réponse vide refusée (422), nouvel épisode à blanc (200), marque de dessin refusée sans dessin | compagnon Mia : pas de phone-capture du kit sur Larix (502). `tide` : pas installé (400). Ouverture de cérémonie : validée, refusée sans cercle réel (400) |

Mes trois premiers écarts venaient du script (chemin du compagnon, référence manquante au
`mint`, paramètre `file` des dessins). Corrigés dans le script, pas dans eury.

### 9.4 Le déclenchement par SSH et par Tailscale

- **Par SSH :** chaque route s'appelle par `ssh -p 8022 larix … 'curl …127.0.0.1:3344/…'`. C'est
  ainsi que le test entier a tourné. Le jeton se lit dans le fichier de secrets, jamais sur la
  ligne de commande.
- **Par Tailscale :** `https://larix.ferret-harmonic.ts.net:3345/` (studio) et `:3346`
  (épisodes), avec le certificat du Pixel Recorder. Les écritures demandent le jeton (Q1).
- **Ce qui manque :** enregistrer avec le micro du téléphone sans page ouverte (F1, T5).

### 9.5 Constats nouveaux

#### F11. Android refuse les liens physiques
`storeUpload` et `cutClip` (`apps/studio/lib/takes.ts`) nommaient le fichier par
`fs.linkSync`. Sur Larix : `link EACCES` dans le stockage de Termux et sur `/sdcard`,
`copyFile COPYFILE_EXCL` accepté, et une seconde copie exclusive refusée `EEXIST`. Corrigé
(`fad24c3`). Ilex est aussi un Android : l'import du studio y casse probablement de la même
façon.

#### F12. Les scripts perdaient leur réglage dans tmux
Une fenêtre tmux part de l'environnement du serveur tmux. `EURY_STUDIO_CONFIG` atteignait
`status` mais pas l'app. Au premier lancement, `status` annonçait le studio de test et l'app
lisait les **vraies** compositions. Je l'ai vu en lecture seule, arrêté aussitôt, et
`git status` de `~/studio` est resté propre. Corrigé (`45c1bea`), prouvé sur le serveur tmux
principal de Larix.

#### F13. Un réglage des prises gagnait une accolade
`${MIADI_EURY_STUDIO_RECORDINGS:-/sdcard/Recordings-{shelf}}` se ferme à la première `}`.
Corrigé dans le même commit.

#### F14. La salle des épisodes veut les ports de gmtermux
Son front prend 3768 et 3767 par défaut, tenus par le portail Episodes de gmtermux. Le script
n'a pas le garde-fou du studio. Le test a pris 3346 et `EURY_FRONT_HTTP_PORT=0`. Noté dans la
PR, pas corrigé (T6).

#### F15. Larix et eury n'ont pas la même adresse R2
Le `gbravo/r2.env` de Larix donne l'adresse `r2.dev` du bucket (réservée aux essais, 429 sous
charge). Celui d'eury donne `media.gmusicassembly.com`. Même bucket `gmtermux`.

#### F16. Par le front HTTPS, les médias se lisent sans jeton
Le studio lié à la boucle locale sert les médias à qui passe par le front (206 mesuré par
Tailscale). C'est le choix d'A12 de Guillaume, noté dans la PR.

#### F17. Larix avait déjà un réglage eury
`~/.config/eury/studio.env`, daté du 6 décembre, pointe `MIADI_STUDIO_DIR` vers
`~/studio/larix`, le vrai studio. Quiconque lance `ensure-eury-studio.sh` sur Larix sans autre
réglage écrit dans les vraies compositions.

### 9.6 Ce qui reste sur Larix

| quoi | état | pour l'arrêter ou l'enlever |
|---|---|---|
| studio de test, branche avec la couleur | **ouvert**, session tmux `eury-test-studio`, HTTPS 3345 | `tmux kill-session -t eury-test-studio` |
| salle des épisodes de test | arrêtée | |
| dossier de test | `/data/data/com.termux/files/eury-test`, 332 Mo | `rm -r` du dossier, la sauvegarde en premier si on la garde |
| clone eury | `/data/data/com.termux/files/repos/jgwill/eury`, 659 Mo avec `node_modules` | `rm -r` du dossier |
| portails gmtermux | les 8 à 200 avant et après, home `cdc1fdf` avec les mêmes 86 entrées, `~/studio` propre | |

## 10. Phase 3 : les tranches

Une tranche est petite, se défait seule, et ne marche pas sur le plan de Guillaume (§8).

| code | tranche | risque | état |
|---|---|---|---|
| T1 | le studio range une prise sur Android (F11) | faible : la copie exclusive refuse un nom pris comme le lien | **dans la PR**, `fad24c3` |
| T2 | les scripts gardent leur réglage, accolade corrigée (F12, F13) | faible | **dans la PR**, `45c1bea` |
| T3 | la couleur et l'emblème de chaque agent (L1) | faible : un module, deux pages | **dans la PR**, `897c979` |
| T4 | le choix du stockage, tranches S1 à S5 (§11) | moyen : écrit dans R2 | conception dans la PR, `c62099a`. Le code attend Q3 |
| T5 | enregistrer par une route serveur (L2) | moyen : touche au studio de Guillaume | attend Q2 |
| T6 | garde-fou de ports dans `ensure-eury-episodes.sh` (F14) | faible | noté dans la PR |
| T7 | les portails hors compositions : presse-papiers, Workspace, Ritual Console (L3) | élevé : de vraies apps | restent dans gmtermux tant qu'eury n'en a pas besoin |
| T8 | un guide « eury à côté de gmtermux », sans l'étape 3 (F3, F17) | faible | à écrire après la PR |

### La couleur (T3)

Ce qui prend la couleur : les pastilles d'étagère, une bordure gauche et le nom de l'étagère sur
chaque carte de la liste, l'en-tête de la page de composition. Le reste garde la palette
Chronicle : titres, boutons, formulaires. Captures : `images/studio-liste-couleur.png`,
`images/studio-composition-couleur.png`. L'ambre de JamAI (`#f59e0b`) est proche de l'or de la
palette (`#d4a843`) : la bordure le distingue, le titre non.

## 11. Phase 4 : le stockage à l'installation

La conception complète est dans la PR : `rispecs/gmtermux-migration/storage-choice.md`. En bref :

- **Le choix :** `EURY_STUDIO_STORAGE=local` (par défaut) ou `r2`, dans
  `~/.config/eury/studio.env`. Les clés R2 restent dans le fichier de r2-media, jamais dans
  eury.
- **Ce qui part :** images et vidéos par défaut. La voix seulement si on l'ajoute
  (`EURY_STUDIO_R2_KINDS`), parce que r2-media 0.1.0 ne fait que des liens publics.
- **Ce qui reste toujours local :** `composition.json`, les transcriptions, les analyses, MIDI
  et ABC, le dossier des prises, le jeton, les clés.
- **Le lien :** une ligne par média dans `r2-media.jsonl`, à côté du manifeste, au format de
  r2-media. Le schéma de `@miadi/musical-composition` ne change pas.
- **Jouer un média parti :** le studio garde le fichier local d'abord. S'il manque et que le
  registre le nomme, il donne le lien public.
- **Migrer :** `bin/eury-media plan | push | verify | offload | restore`. `restore` relit le
  lien public et vérifie le sha256, ce qui contourne l'absence de `get` dans r2-media.
- **Chiffré sur Larix** avec le vrai paquet (`test/eury-media-plan.mjs`, aucun appel réseau) :
  72 médias, 157,2 Mo, dont 69 prises de voix (42,1 Mo), 2 vidéos (113,2 Mo), 1 image.

Ce qui manque à r2-media pour eury : `get` (G1), liens signés (G2), le format du registre exporté
(G3), l'envoi en plusieurs parties (G4).

## 12. Phase 5 : la proposition

- Branche `gerico/gmtermux-integration-261211` poussée sur jgwill/eury (jamais `main`).
- **jgwill/eury#24**, en brouillon : <https://github.com/jgwill/eury/pull/24>. Quatre commits,
  une raison chacun, corps en cinq sections. Rien fusionné.
- Pas d'issue dans jgwill/eury. Le modèle de décision répondait `open_new`, la séance a répondu
  `none` : c'est le dépôt de Guillaume, et la PR autorisée est la seule chose qui l'atteint.
  Inscrit sous `isd-20261211221737563`.

## Questions pour Gérico, état

Q1 (le jeton sur le tailnet), Q2 (l'enregistrement par SSH) et Q3 (R2 public pour des voix)
restent ouvertes, avec les recommandations ci-dessus. Q2 décide T5, Q3 décide le code de T4.

## Voix des rapports d'étape (deux timbres)

### Phase 1

Timbre 1 :
« Gérico, ici Nyro. J'ai lu les deux maisons. gmtermux, c'est ta maison sur Larix : un portail
par agent, chacun sa couleur, et le téléphone enregistre dès qu'on lui envoie un ordre, même par
SSH. eury, c'est la maison de Guillaume : deux applications, tous les agents sur un seul port,
un jeton pour écrire, et une seule couleur pour tout le monde. »

Timbre 2 :
« La couleur revient facilement : cinq teintes et cinq emblèmes à rendre au studio. Le vrai
choix, c'est l'enregistrement par SSH, qu'eury ne fait pas encore. Pour le stockage, j'ai
installé le vrai paquet r2-media : il envoie et vérifie, mais il ne sait pas encore rapatrier un
fichier ni faire de lien privé. »

### Phases 2 à 5

Timbre 1 :
« Gérico, le test sur Larix est fini. Tes huit portails n'ont pas bougé. Le studio d'eury
passe toutes ses routes, par SSH comme par Tailscale, mais il a fallu réparer deux choses :
Android refusait de ranger une prise, et les scripts pouvaient viser tes vraies compositions.
Je l'ai vu à temps, rien n'a été écrit dedans. »

Timbre 2 :
« Les couleurs sont revenues : vert pour Aureon, violet pour Nyro, ambre pour JamAI. Tu peux les
voir sur ton téléphone, le studio de test est ouvert sur le port trois mille trois cent
quarante-cinq. Tout est proposé à Guillaume dans une demande en brouillon, la vingt-quatre.
Rien n'est fusionné. Deux choix restent ouverts : l'enregistrement par SSH, et les liens publics
pour ta voix. »
