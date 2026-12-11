# RAPPORT A4 — Paquet de stockage média Cloudflare R2 réutilisable

Écrit le 2026-12-10 au soir par ♠️ Nyro (session tmux `A4-r2-media-package-261210`).
Travail local seulement. Aucun push, aucune publication, aucun achat, aucun compte créé.
Aucune valeur de secret n'apparaît ici.

## Réponse courte

Un prototype existe et marche en local : `/home/gmusic/salix/repos/r2-media`, nouveau dépôt git local
sans remote, commit `37cd728`. Une commande, `r2-media put fichier.m4a`, envoie le fichier dans R2 et
affiche son lien. Aucune dépendance (Node 18+). 50 tests passent sans compte Cloudflare.

Il lit déjà `~/.config/gbravo/r2.env`, le fichier de gmtermux #141, donc sur eury il est prêt à
écrire dans le bucket `gmtermux` dès qu'on le lance sans `--dry-run`. Je ne l'ai pas fait.

Avant le premier vrai usage, une question compte plus que les autres : **Q5, le domaine des liens**.
Un lien écrit dans un dépôt garde son domaine. Passer de `pub-….r2.dev` à `media.gmusicassembly.com`
plus tard oblige à réécrire chaque lien, comme pour les 126 liens de gmtermux (RAPPORT-A5, F2).

## Ce qui existait (lu avant de concevoir)

- `RAPPORT-A5.md` est arrivé pendant ce travail. Ses constats tiennent : bucket `gmtermux`
  (132 objets, 1,22 Go), domaine r2.dev, API S3 via `@aws-sdk/client-s3`, clé `<slug>/<fichier>`,
  identifiants dans `~/.config/gbravo/r2.env` (mode 600), code non fusionné (Gerico1007/gmtermux#221).
- J'ai lu `web/lib/r2.js` et `tests/r2-media-lifecycle.test.js` dans
  `/home/gmusic/salix/repos/gmtermux-141-r2-integration`. Trois idées sont reprises : HEAD avant PUT,
  refus d'écraser un objet différent, garde sur l'origine des liens (`isAllowedR2Url`).
- `gmusicassembly.com` est servi par Cloudflare (`dig NS` : `carlos.ns.cloudflare.com`,
  `grannbo.ns.cloudflare.com`). `jgwill.com` ne l'est pas (directnic). Un domaine personnalisé pour R2
  doit être dans le **même compte** que le bucket : à vérifier dans le tableau de bord.

## La conception

Codes `C` = choix de conception, faits dans le prototype et réversibles.

### C1 — Interface minimale

| commande | bibliothèque | effet |
|---|---|---|
| `r2-media put <fichier>… [--record]` | `store.put(path)` | envoie, rend `{ key, url, size, sha256, status }` |
| `r2-media url <clé>` | `store.url(key)` | lien public, sans réseau |
| `r2-media list [préfixe]` | `store.list()` | objets du dépôt courant |
| `r2-media verify <clé ou lien> [--file] [--public]` | `store.verify()` | existe, empreinte, fichier local, lien public |
| `r2-media verify --all` | | vérifie chaque lien noté dans `r2-media.jsonl` |
| `r2-media rm <clé> --yes` | `store.remove()` | supprime, refuse sans `--yes` |
| `r2-media doctor [--online]` | | config trouvée, clés cachées, réseau seulement avec `--online` |

Le lien sort seul sur la sortie standard : `LIEN=$(r2-media put prise.m4a)` marche dans n'importe
quel script, et un dépôt Python l'appelle par `subprocess`.

### C2 — Clés à empreinte de contenu

`<namespace>/<16 premiers hex du sha256>/<nom nettoyé>`, par exemple
`sugi/7737a5b44377899e/prise-jamai-1.m4a`. Une clé ne désigne jamais deux contenus. Renvoyer le même
fichier rend le même lien sans rien réenvoyer. Un objet différent sous la même clé est refusé, rien
n'est écrasé. C'est la garantie que le paquet doit tenir : **un lien écrit dans un dépôt désigne pour
toujours les octets qu'il désignait ce jour-là**. Le namespace vaut par défaut le nom du dépôt git
courant, ou `R2_MEDIA_NAMESPACE`.

Chaque objet porte son sha256 complet en métadonnée (`x-amz-meta-sha256`) et
`Cache-Control: public, max-age=31536000, immutable`, ce que permet une clé qui ne change jamais.
L'envoi utilise `If-None-Match: *`, donc deux machines qui envoient le même fichier en même temps
ne s'écrasent pas.

### C3 — Configuration sans secret dans le code

Variables `R2_ACCOUNT_ID` (ou `R2_ENDPOINT`), `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`,
`R2_BUCKET`, `R2_PUBLIC_URL`, `R2_MEDIA_NAMESPACE` facultatif. Fichier cherché dans
`$R2_MEDIA_ENV_FILE`, `~/.config/r2-media/r2.env`, puis `~/.config/gbravo/r2.env` avec les anciens
noms `R2_ACCESS_KEY` et `R2_SECRET_KEY` acceptés. Avertissement si le fichier est lisible par
d'autres. `http://` refusé sauf sur 127.0.0.1.

### C4 — Le dépôt ne garde que le lien

`put --record` ajoute une ligne JSON par fichier dans `r2-media.jsonl` à la racine du dépôt
(`key`, `url`, `size`, `sha256`, `contentType`, `source`, `at`), une seule fois par clé. C'est la
réponse à « où vivent les audios quand on archive » : le dépôt garde la liste, `verify --all`
contrôle qu'elle est toujours vraie. Repris de RAPPORT-A5 P2, sans le bloc `.gitignore` automatique
(chaque dépôt décide quoi ignorer).

### C5 — Aucune dépendance

Signature SigV4 écrite avec `node:crypto`, envoi en flux avec `node:https` : un fichier de 1 Go
n'est jamais chargé en mémoire. 32 Ko de code au total. Pas de `@aws-sdk/client-s3` (des dizaines
de paquets dans gmtermux).

### C6 — Intégration en une commande

```bash
npm install --save-dev /home/gmusic/salix/repos/r2-media    # aujourd'hui, local
npm install --save-dev github:<compte>/<nom>                # quand le dépôt existera (Q1, Q2)
```

`package.json` porte `"private": true`, ce qui empêche une publication npm par accident.

## Le prototype

```
/home/gmusic/salix/repos/r2-media/
  bin/r2-media.js          la commande
  src/sigv4.js             signature AWS SigV4
  src/keys.js              clés, noms, namespace, types MIME
  src/config.js            variables, fichier, masquage
  src/store.js             put, head, list, verify, remove
  src/transport.js         le seul endroit qui touche le réseau
  src/cli.js               commandes et codes de sortie (0, 1, 2)
  test/                    50 tests, faux serveur R2, garde réseau
  README.md                en français, pour Gérico
  r2.env.example
```

## Preuves

Suite complète, sans Cloudflare :

```
$ cd /home/gmusic/salix/repos/r2-media && npm test
ℹ tests 50
ℹ pass 50
ℹ fail 0
ℹ skipped 0
```

- Signature : quatre exemples publiés par AWS (`get-vanilla`, GET avec Range, PUT avec clé encodée,
  liste avec requête) donnent la signature attendue. Sur les trois requêtes exactes que r2-media
  envoie à R2 (PUT avec métadonnée et clé accentuée, HEAD, liste paginée), la requête canonique et la
  signature sont identiques à celles de botocore 1.29.165, le signataire de la commande `aws`.
- Faux serveur R2 sur 127.0.0.1 (`test/fake-r2.js`) : il recalcule chaque signature avec le secret
  de test et vérifie l'empreinte de chaque PUT, comme R2. Les tests couvrent l'envoi, la réutilisation
  (un seul PUT pour deux envois), le refus d'écraser, la course entre deux envois (412 → réutilisé),
  un mauvais secret (403 sans secret dans le message), la pagination, `verify` et `rm`.
- Garde réseau (`test/no-network.js`) : dans les tests qui font des requêtes, toute requête https
  est bloquée avant de partir. Un test prouve que la garde arrête une requête vers
  `*.r2.cloudflarestorage.com`.
- Installation en une commande, depuis l'archive du paquet dans un dépôt vide :

```
$ npm pack && npm install …/r2-media-0.1.0.tgz
$ npx r2-media put "Prise JamAI 1.m4a" --dry-run
dry-run demo-repo/7737a5b44377899e/prise-jamai-1.m4a  14 B
https://media.example.org/demo-repo/7737a5b44377899e/prise-jamai-1.m4a
```

- `r2-media doctor` sur la vraie config d'eury, sans réseau : la sortie cite le fichier, le bucket
  `gmtermux`, le domaine r2.dev, « set (hidden) » pour les deux clés, et l'identifiant de compte
  raccourci. Contrôle par programme : aucune des trois valeurs sensibles n'est dans la sortie (0 trouvée).

## Un appel réel non voulu, corrigé

Pendant la première exécution des tests, un test (« configuration manquante ») a lu la vraie
`~/.config/gbravo/r2.env`, parce que `loadConfig` prenait le dossier personnel du processus et non
celui de l'environnement du test. La commande `list` a alors fait **une** requête `ListObjectsV2` sur
le vrai bucket `gmtermux`, préfixe `misc/`. Lecture seule, rien écrit ni effacé, coût : une opération
de classe A, dans la gratuité. Le test attendait un refus et a reçu un succès, ce qui confirme, comme
A5 (F6), que les identifiants d'eury marchent encore.

Corrigé : `loadConfig` prend `HOME` dans l'environnement reçu, et la garde réseau des tests bloque
désormais tout https. Les exécutions suivantes passent toutes (49 tests, puis 50 avec le test de la garde), sans appel sortant.

## Questions à trancher avec Gérico

Pour chacune : les options, ce que je recommande, et pourquoi. Rien n'est décidé.

### Q1 — Nom du paquet

Options : `r2-media` (nom de travail), `assembly-media`, `gmusic-media`, `@gerico1007/r2-media`.
Recommandation : `r2-media`, qui dit ce que fait l'outil. Le nom npm ne compte que si on publie sur
npm. Installé depuis GitHub, seul le nom du dépôt compte.

### Q2 — Où il vit

Options : nouveau dépôt `Gerico1007/r2-media`, nouveau dépôt sous `gmusic1007`, ou dossier dans
`assembly-teams`.
Recommandation : nouveau dépôt sous **Gerico1007**. La règle de l'hôte met sous gmusic1007
l'atelier musical (outils `jamai-*`) et le reste sous Gerico1007, et ce paquet sert tous les dépôts.
Un dépôt à part permet `npm install github:…` depuis n'importe où. Le code ne contient aucun secret,
il peut être public. Le dossier local `/home/gmusic/salix/repos/r2-media` reçoit le remote le jour du go.

### Q3 — Compte Cloudflare

Options : le compte actuel (bucket `gmtermux`, R2 déjà activé) ou un nouveau compte.
Recommandation : le compte actuel. R2 y marche déjà, et si `gmusicassembly.com` est dans ce même
compte, le domaine personnalisé de Q5 devient possible. Un nouveau compte ne servirait qu'à séparer la
facturation. À vérifier par Gérico : la zone `gmusicassembly.com` et le bucket `gmtermux` sont-ils dans
le même compte ?

### Q4 — Quel bucket

Options : réutiliser `gmtermux` (les nouvelles clés à trois niveaux ne peuvent pas heurter les
anciennes `<slug>/<fichier>`), ou créer un bucket dédié, par exemple `gmusic-media`.
Recommandation : un bucket dédié. `gmtermux` reste en place pour ses 126 liens publiés, et le nouveau
part avec le bon domaine et un jeton neuf.

### Q5 — Domaine des liens (à trancher avant le premier vrai envoi)

Options : l'adresse r2.dev, ou un sous-domaine à soi, par exemple `media.gmusicassembly.com`.
Recommandation : le sous-domaine. Cloudflare réserve r2.dev aux essais (débit limité, réponses 429
possibles, pas de cache ni de règles). Le domaine est gratuit à brancher si la zone est dans le même
compte (Q3). Les liens écrits dans les dépôts dureront, alors le domaine doit être choisi avant.

### Q6 — Accès d'un collaborateur

Trois voies, toutes sans coût en soi. Ce que le collaborateur envoie est facturé au compte qui
possède le bucket.

| voie | ce qu'il faut | portée | coût |
|---|---|---|---|
| jeton R2 limité à un bucket (« Object Read & Write », « Apply to specific buckets only ») | rien côté collaborateur, Gérico crée le jeton et le lui transmet | lire, écrire, lister dans ce bucket seulement, révocable | 0 $ |
| membre du compte avec le rôle R2 Admin ou R2 Read | un compte Cloudflare gratuit pour le collaborateur, invitation par un Super Administrator | **tous** les buckets du compte | 0 $ (limite de membres sur le plan gratuit non trouvée dans la doc) |
| son propre compte et son propre bucket | le collaborateur active R2 chez lui | son bucket, sa facture | 0 $ dans la gratuité |

Recommandation : un jeton limité à un bucket par personne et par machine. C'est la seule voie qui ne
donne accès qu'à un bucket, et on révoque une personne sans toucher les autres. Elle corrige aussi le
risque R1 de A5 (la même clé d'écriture copiée sur chaque téléphone). Cloudflare propose aussi des
identifiants temporaires limités à un chemin du bucket. Ce serait utile plus tard, pour un accès d'un
jour.

### Q7 — Prix à l'échelle de Gérico

R2, classe Standard, par mois : 10 Go stockés, 1 million d'opérations de classe A (envoi, liste) et
10 millions de classe B (lecture, HEAD) gratuits. Au-delà : 0,015 $ par Go, 4,50 $ par million A,
0,36 $ par million B. Sortie de données (egress) gratuite, y compris par r2.dev. Suppressions gratuites.

| volume stocké | coût mensuel du stockage |
|---|---|
| 1,22 Go (le bucket `gmtermux` aujourd'hui) | 0 $ |
| 10 Go | 0 $ |
| 50 Go | 0,60 $ |
| 100 Go | 1,35 $ |

Chaque `put` coûte un HEAD (B) et un PUT (A). Il faudrait un million d'envois par mois pour sortir
de la gratuité des opérations. À son échelle, le coût attendu est 0 $.

## Risques

Numérotés à la suite de RAPPORT-A5 (R1 à R3).

### R4 — Un lien public est lisible par quiconque l'a

Une voix personnelle envoyée par erreur est publique. Le README le dit. Si un usage privé arrive,
il faudra des liens signés temporaires (non construits).

### R5 — Le prototype écrit dans le vrai bucket dès qu'on le lance sur eury

Il trouve `~/.config/gbravo/r2.env` tout seul. Pour l'essayer sans risque : `--dry-run`, ou
`R2_MEDIA_ENV_FILE` vers un autre fichier.

### R6 — Fichiers de plus de 5 Gio moins 5 Mio

Refusés avec un message clair. L'envoi en plusieurs parties n'est pas construit.

## Prochaines étapes, sur le go de Gérico

### A1 — Trancher Q5 et Q3 dans le tableau de bord Cloudflare

Vérifier que la zone et le bucket sont dans le même compte, puis brancher le domaine. Seul Gérico
y a accès.

### A2 — Créer le bucket (Q4) et un premier jeton limité (Q6)

Le jeton va dans `~/.config/r2-media/r2.env` sur eury, mode 600.

### A3 — Créer le dépôt (Q1, Q2) et pousser `37cd728`

### A4 — Premier usage réel : les deux audios JamAI du Space Muse

`r2-media put --record`, puis `verify --all --public`, puis le lien dans le Space.

Pas de mélodie JamAI publiée pour cette session : le brief interdit toute publication.

## Sources

- [R2 pricing](https://developers.cloudflare.com/r2/pricing/)
- [R2 authentication, API tokens](https://developers.cloudflare.com/r2/api/tokens/)
- [R2 temporary credentials](https://developers.cloudflare.com/r2/api/s3/temporary-credentials/)
- [R2 public buckets, r2.dev et domaine personnalisé](https://developers.cloudflare.com/r2/buckets/public-buckets/)
- [R2 limits](https://developers.cloudflare.com/r2/platform/limits/)
- [Account roles](https://developers.cloudflare.com/fundamentals/manage-members/roles/)
- [Manage account members](https://developers.cloudflare.com/fundamentals/manage-members/manage/)
