# Rapport A4 : r2-media 0.1.1 et page d'accueil de media.gmusicassembly.com (2026-12-11)

Mission : `BRIEF-A4.md` dans ce dossier. Session : miadi-tmux://gmusic@eury:A4-r2-media-update-261211.

## État

| étape du brief | état |
|---|---|
| 1. `contentTypeFor` étiquette les fichiers web, tests | fait, 56 tests sur 56 |
| 2. version 0.1.1, README, commit, push | fait, `ca8f3c3` et `c5b3241` sur `nyro-assembly/r2-media` |
| 3. publier 0.1.1 sur npm | **attend l'approbation Iroko de Gérico** : le premier lien a expiré au bout de 5 minutes sans approbation (F5, A1) |
| 4. page d'accueil, objet racine `index.html` | fait : `https://media.gmusicassembly.com/index.html` répond 200 `text/html`. `/` répond encore 404 (F1, A2) |
| 5. guide DeepDiver servi en `text/html` | fait, même lien qu'avant |
| 6. vérification en ligne | page et guide vérifiés. L'installation propre de 0.1.1 attend A1 |
| 7. ce rapport | fait |

## Ce qui a été fait

### Le paquet (étapes 1 et 2)

`src/keys.js` donne maintenant leur type aux fichiers web :

| extension | type |
|---|---|
| `.html`, `.htm` | `text/html; charset=utf-8` |
| `.css` | `text/css; charset=utf-8` |
| `.js`, `.mjs` | `text/javascript; charset=utf-8` |
| `.json` | `application/json` (déjà là) |
| `.xml` | `application/xml; charset=utf-8` |
| `.ico` | `image/x-icon` |

Tests ajoutés : un test par type dans `test/keys.test.js`, et un `put` d'un fichier `.html` dans
`test/store.test.js` qui vérifie le type reçu par le faux serveur R2 et la clé à empreinte.

```
$ npm test            # avant
ℹ tests 50   ℹ pass 50   ℹ fail 0
$ npm test            # au commit ca8f3c3, arbre de l'index seul
ℹ tests 52   ℹ pass 52   ℹ fail 0
$ npm test            # au commit c5b3241
ℹ tests 56   ℹ pass 56   ℹ fail 0
```

README : version 0.1.1, une courte section « Le type des fichiers », et dans la section DeepDiver le
lien de la page d'accueil et la façon dont elle se publie.

`npm pack --dry-run` : 12 fichiers, `version: 0.1.1`. `site/`, `scripts/` et `test/` ne sont pas
dans le paquet.

### La page d'accueil (étape 4)

Source : `site/index.html` dans le dépôt (7 634 octets, sha256 `e77904ed821019e1…`), sans police ni
script externes. Elle montre un lien r2-media découpé en trois parties colorées (dépôt, empreinte,
nom lisible). Ce lien ouvre le guide DeepDiver. Viennent ensuite le DeepDiver (lien du cahier, avec
la vidéo de 6 min 09, l'infographie et le rapport interactif, puis le guide HTML et Markdown),
`npm install r2-media`, et les liens GitHub et npm. Captures : `live-desktop.png`, `live-mobile.png`
dans ce dossier.

Publication par `node scripts/web.js home`, qui utilise la signature du paquet (`src/sigv4.js`) :

```
$ node scripts/web.js home
stored   index.html  7634 B  sha256 e77904ed821019e1
https://media.gmusicassembly.com/index.html

$ curl -sS -o /dev/null -D - https://media.gmusicassembly.com/index.html
HTTP/2 200
content-type: text/html; charset=utf-8
cache-control: public, max-age=300
```

L'octet servi est celui du dépôt : `curl … | sha256sum` donne `e77904ed…49d5`, comme `site/index.html`.

### Le guide DeepDiver (étape 5)

`r2-media put` aurait répondu `reused` (mêmes octets déjà là) sans changer le type. Le lien est donc
resté le même : `node scripts/web.js retype` a renvoyé **les mêmes octets sous la même clé** avec le
nouveau type. Il refuse si le sha256 du fichier ne correspond pas à la clé et à l'objet stocké, et
le PUT porte `If-Match` sur l'objet lu. Le fichier envoyé est la copie téléchargée depuis le lien
public, dont le sha256 complet `5e9b5876…6d0ea2` est celui de l'objet.

```
$ node scripts/web.js retype r2-media/5e9b58761fdb680f/deepdiver-r2-media-guide.html <copie>
retyped  application/octet-stream -> text/html; charset=utf-8

$ curl -sS -o /dev/null -D - https://media.gmusicassembly.com/r2-media/5e9b58761fdb680f/deepdiver-r2-media-guide.html
HTTP/2 200
content-type: text/html; charset=utf-8
cache-control: public, max-age=31536000, immutable

$ r2-media verify --all --public
ok    …/r2-media-first-upload.txt           ✓ exists ✓ hash-in-key ✓ public-link (206)
ok    …/deepdiver-r2-media-guide.html       ✓ exists: 6572 bytes, text/html; charset=utf-8 ✓ hash-in-key ✓ public-link (206)
ok    …/deepdiver-r2-media-guide.md         ✓ exists ✓ hash-in-key ✓ public-link (206)
```

Le navigateur (Playwright) ouvre le guide comme une page, titre « r2-media: The Complete Guide to
Portable, Bulletproof Media Storage », sans téléchargement. Le lien n'ayant pas changé, le README
garde le même lien. `r2-media.jsonl` note le nouveau type et `retypedAt`.

`scripts/web.js` n'est pas dans le paquet npm. `r2-media put` refuse toujours d'écraser une clé :
la conception des clés à empreinte est intacte. Quatre tests (`test/web.test.js`) couvrent `home`,
`retype`, ses refus, et la présence des liens exigés dans la page.

### npm (étape 3)

`npm publish` lancé dans la session tmux miadi-tmux://gmusic@eury:npm-publish-r2-0-1-1, avec un vrai
terminal. npm attend l'approbation et termine seul quand elle arrive :

```
npm notice Publishing to https://registry.npmjs.org/ with tag latest and default access
Authenticate your account at:
https://www.npmjs.com/auth/cli/fa185263-8b95-4be6-b72c-1aa3aa090503
Press ENTER to open in the browser...
```

Ce lien a expiré sans approbation : npm a interrogé le registre de 21:43:25 à 21:48:26 UTC (réponses
202), puis le registre a répondu 404 et npm s'est arrêté (`E404 … /-/v1/done?authId=…`). Rien n'a
été publié : `npm view r2-media dist-tags` donne toujours `latest: 0.1.0`. La session tmux reste
ouverte dans le dossier du dépôt, prête pour la prochaine tentative (A1).

## Liens

- Page d'accueil : https://media.gmusicassembly.com/index.html
- Guide DeepDiver (HTML) : https://media.gmusicassembly.com/r2-media/5e9b58761fdb680f/deepdiver-r2-media-guide.html
- Guide DeepDiver (Markdown) : https://media.gmusicassembly.com/r2-media/0dacab196a53e117/deepdiver-r2-media-guide.md
- Cahier DeepDiver : https://notebook.google.com/notebook/b2388781-211f-420f-a16c-255e5cfd1969
- Dépôt : https://github.com/nyro-assembly/r2-media (`main` à `c5b3241`)
- npm : https://www.npmjs.com/package/r2-media (`latest` encore 0.1.0 tant que A1 n'est pas fait)

## Commits (`nyro-assembly/r2-media`, poussés : `6ca33b5..c5b3241 main -> main`)

- `ca8f3c3` r2-media 0.1.1: web files get their content type
- `c5b3241` Media home page with the DeepDiver; guide served as text/html

## Constats

### F1 : un domaine R2 ne sert pas `index.html` à la racine

Le domaine personnalisé d'un bucket R2 associe le chemin à la clé. `/` correspond à une clé vide :
404, même avec l'objet `index.html` présent (vérifié après l'envoi : `/` 404, `/index.html` 200).
Cloudflare n'a pas de réglage « document d'index » pour R2. La voie connue est une règle de
réécriture d'URL sur la zone `gmusicassembly.com` (A2). Elle sort du bucket, et ni le brief ni les
identifiants R2 d'eury ne couvrent la zone.

### F2 : sans terminal, npm refuse au lieu d'attendre

Le premier `npm publish` (tâche de fond, sans TTY) s'est arrêté sur `EOTP` avec un lien masqué
(`auth/cli/***`), sans attendre. Dans tmux, npm affiche le lien en clair et attend, comme pour 0.1.0
dans la session `npm-publish-r2`. Je n'ai pas touché à cette session.

### F3 : `git commit -- <chemins>` prend le fichier de l'arbre, pas celui de l'index

La règle de `~/.claude/CLAUDE.md` (« `git commit -- <chemins>` ne commite QUE ces chemins ») est
juste pour les chemins. Mais elle commite leur contenu **dans l'arbre de travail**. Avec un README
préparé en partie (`git apply --cached`), le premier commit a emporté la partie DeepDiver. Il était
local : je l'ai défait (`reset --soft`), j'ai préparé à nouveau l'index seul et commité sans chemins,
puis vérifié l'index par `npm test` sur une copie de l'index. Rien de faux n'a été poussé. La règle
mériterait une ligne : quand un fichier est préparé en partie, commiter l'index sans `--`.

### F4 : la vidéo et l'infographie ne sont que dans le cahier

On ne les trouve nulle part sur eury. La page les mentionne et renvoie au cahier, comme le demande
le brief. Les héberger avec r2-media et les montrer dans la page serait une étape à part.

### F5 : un lien d'approbation npm vit environ 5 minutes

Un lien relayé plus tard par un autre fil arrive mort. Le lien doit être produit au moment où Gérico
a la clé Iroko en main, et approuvé dans les 5 minutes.

## Garde-fous

- Aucun secret affiché : seuls les noms des variables de `r2.env` ont été lus.
- Seul le bucket `gmtermux` a été touché : un objet nouveau (`index.html`) et un objet renvoyé avec
  les mêmes octets (le guide).
- Rien n'a été supprimé.
- Le nom `assembly-media` n'a pas été utilisé.

## En attente de Gérico

### A1 : approuver la publication de r2-media 0.1.1

Le premier lien (`…/auth/cli/fa185263-…`) a expiré (F5). Quand Gérico est prêt, avec la clé Iroko :

1. dans miadi-tmux://gmusic@eury:npm-publish-r2-0-1-1 (déjà dans le dépôt), taper `npm publish` ;
2. ouvrir le lien `https://www.npmjs.com/auth/cli/…` qu'il affiche, connecté en `nyroassembly`, et
   valider avec Iroko dans les 5 minutes ;
3. npm termine seul par `+ r2-media@0.1.1`.

Le fil miadi-tmux://gmusic@eury:A4-r2-media-package-261210 peut faire l'étape 1 et relayer le lien
en direct. Ensuite, la vérification de l'étape 6 :
`cd "$(mktemp -d)" && npm init -y >/dev/null && npm install r2-media@0.1.1 && npx r2-media help`.

### A2 : faire répondre `https://media.gmusicassembly.com/` avec la page

Tableau de bord Cloudflare, zone `gmusicassembly.com`, Rules, créer une « URL Rewrite Rule » :

- expression : `(http.host eq "media.gmusicassembly.com" and http.request.uri.path eq "/")`
- chemin : réécrire en statique vers `/index.html`, requête conservée

Ensuite `curl -sI https://media.gmusicassembly.com/` doit répondre 200 `text/html`. Les sources
consultées sont communautaires : ce sera vérifié une fois la règle en place. L'autre voie : Gérico
connecte le connecteur Cloudflare de Claude Code, et l'agent crée la règle et la vérifie.
