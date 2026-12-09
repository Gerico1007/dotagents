# Rapport : revue du PR miadisabelle/mightyeagle#26

Spec revue : `rispecs/events/03-a-webhook-a-person-registers.spec.md` (S1, S4, S5), tenue par Episode 548 (miadi-chronicle://548), suivie par jgwill/Miadi#1055.

- **Auteur du rapport :** ♠️ Nyro, A4, eury, session `A4-pr26-review-261206`, le 2026-12-09.
- **Code lu :** tête du PR `18a15db0` (la même que `origin/feature/person-webhooks-and-explorations-1055-1056` dans `/usr/local/src/mightyeagle`), lue avec `git show` sans rien modifier. Essai de fusion dans un clone de travail (scratchpad), pas dans `/usr/local/src`.
- **GitHub :** lecture seule. Aucun commentaire posté, aucune fusion, aucun push.

Codes utilisés : `C` = constat de Copilot (revue 6048565933), `N` = nouveau constat de cette revue, `M` = message à envoyer à Mia.

## Verdict

**Demander des changements.** Les 5 constats de Copilot sont confirmés dans le code. Trois trous de même nature s'y ajoutent. Deux constats (C1, C2) permettent à un lecteur de recevoir ce qui revient à un autre lecteur. Deux autres (C3, C4) font enseigner par S4 un receveur moins sûr que celui que la fabrique s'applique déjà à elle-même. Ce sont des corrections de texte. La conception de S4 et S5 tient et notre plateforme peut l'implémenter. La partie paquet du PR doit être renumérotée avant fusion.

## 1. Les 5 constats Copilot, vérifiés

### C1. Les faits de demande vont à tous les lecteurs (ligne 95) : **confirmé**

- La spec envoie `draft.implication.decided` (le verdict) et `draft.implication.answered` (le libellé approuvé) selon la règle d'audience de la ligne 97 : « A fact about a draft reaches only the people it is shown to ». Tout lecteur à qui le brouillon est montré reçoit donc la réponse faite à un autre.
- Le code ne montre au lecteur que sa propre demande. `latestRequestOf` filtre sur `r.asked_by.id === person` (`lib/tide-draft-readers.ts:165-167`). La route lecteur ne rend que celle-là (`app/api/tide/drafts/[id]/reader/route.ts:53-56`).
- Un brouillon garde jusqu'à 40 demandes (`REQUESTS_MAX`, `lib/tide-draft-readers.ts:33`), et une personne peut redemander après une demande close (`askRefusal`, lignes 177-184). Sans `request_id` dans le fait (l'identifiant existe : `REQUEST_ID`, ligne 27), le receveur ne peut pas relier une réponse à sa demande.

### C2. Une seule enveloppe pour des destinataires qui n'ont pas les mêmes droits (ligne 113) : **confirmé**

- S1 veut « la projection lecteur de `…/<id>/reader` » (ligne 84) et les relations « que cette personne peut ouvrir » (ligne 97). S3 veut que le corps soit « l'enveloppe que le registre a enregistrée », inchangée entre les tentatives (ligne 113).
- La projection dépend de la personne. La route appelle `readerDraft(raw, await openableFor(person, …))` (`reader/route.ts:51`). `openableFor` vérifie les sièges de cérémonie et de cercle pour cette identité (`lib/tide-drafts-access.ts:178-199`). `labelsFor` ne garde une adresse `miadi-ceremony:` ou `miadi-circle:` que si elle est ouvrable (`lib/tide-drafts.ts:101-102, 129-140`).
- Le registre range un fait par clé. Le fichier d'inbox porte le nom de la clé d'idempotence (`packages/hooks-gateway/src/inbox.ts:2, 30-39`), et `ledger/keys/<key>` est créé en exclusif. Deux corps différents pour un même fait sont donc impossibles sans changer la clé. Un seul corps expose une relation restreinte ou en retire une autorisée.

### C3. Le HMAC ne couvre que le corps, S4 route et déduplique sur des en-têtes (ligne 122) : **confirmé**

- S4 étapes 4 et 5 (lignes 122-123) et la prose (ligne 129) lisent `x-miadi-event` et `x-miadi-idempotency-key`, qui ne sont pas signés. Un corps signé rejoué avec une autre clé passe la vérification et est traité une deuxième fois. Le même corps rejoué avec `x-miadi-event: ping` est accepté sans traitement.
- La correction est du texte, parce que le corps porte déjà les deux valeurs. L'enveloppe `miadi.hooks.v1` contient `canonical_event` et `idempotency_key` (`packages/hooks-core/src/envelope.ts:53, 63`). La fabrique, quand elle reçoit, dérive elle-même la clé du corps et « ne la prend jamais telle qu'envoyée » (`lib/factory-events.ts:9-10`, `packages/hooks-core/src/service-events.ts:87-88`). S4 doit enseigner la même règle.
- Le `ping` n'a pas de corps défini. Il n'est pas dans le registre (ligne 99) et le tableau ne cite que `hook_id` et les événements choisis (ligne 65). Il lui faut un corps signé qui porte lui aussi son type.
- Quel que soit le choix de H2 (ligne 190), l'enveloppe retenue doit porter le type et la clé.

### C4. Garder la clé avant d'enfiler le corps peut perdre un fait (ligne 129) : **confirmé**

- La prose dit « keep the key, put the body on the platform's queue, and answer 202 ». Si l'enfilement échoue après que la clé est gardée, chaque reprise reçoit 200 « doublon » et le fait est perdu.
- La fabrique fait l'inverse chez elle. Le fichier est posé d'abord, puis `.handed/<key>` le marque (`packages/hooks-gateway/src/inbox.ts:2-7`). Le fait est enregistré avant d'être distribué, et une reprise après un crash entre les deux le distribue à ce moment-là (`packages/hooks-gateway/src/receive.ts:4-6`, `lib/factory-events.ts:11, 15`).

### C5. `reopened` n'a pas de fait (ligne 93) : **confirmé, et le trou est plus large**

- `reopened` rouvre un brouillon fermé sous le même id (`packages/tide-contract/src/index.ts:696-704`). S1 n'a aucun fait pour cela. Un receveur qui a traité `draft.closed` reste fermé. De plus, `draft.closed` coupe les relations (ligne 93), et un receveur ne saurait pas qu'il doit les reprendre.
- Même cas pour `unstarted` (`index.ts:691-695`) : un brouillon envoyé dont la session n'a pas démarré redevient `parked`. Aucun fait ne le dit.

## 2. Constats nouveaux

### N1. Aucun fait quand l'auteur retire un lecteur

`DELETE /api/tide/drafts/<id>/readers { person }` existe (`app/api/tide/drafts/[id]/readers/route.ts:23, 104-114`). S1 a `draft.shown` et pas de `draft.unshown`. Comme les faits ne vont qu'aux personnes à qui le brouillon est montré (ligne 97), le lecteur retiré ne reçoit même plus `draft.closed`. Son côté garde un brouillon qu'il ne peut plus ouvrir.

### N2. Pas de règle de fraîcheur possible pour le receveur

Les reprises vont jusqu'à 12 h (ligne 74) avec un corps inchangé (ligne 113), et une redélivrance demandée sur `/me` peut venir n'importe quand. Le receveur ne peut donc pas refuser un vieux corps, alors que la fabrique refuse chez elle ce qui a plus de 15 minutes (`app/api/factory/review-events/route.ts:5-7`, `lib/factory-events.ts:46-55`). La spec doit choisir : signer une date de livraison, ou dire que le receveur garde chaque clé aussi longtemps que la fabrique peut redélivrer.

### N3. La version 0.18.0 du paquet est déjà prise sur npm

Le PR monte `@miadi/episodic-memory-schema` à 0.18.0 avec un nouveau module `episode-exploration`. 0.18.0 a été publiée sur npm le 2026-11-26 avec un autre contenu : son archive n'a pas `dist/episode-exploration.js` (vérifié avec `npm pack @miadi/episodic-memory-schema@0.18.0`). npm a depuis 0.19.0, 0.20.0 et 0.21.0. Le module doit sortir sous 0.22.0.

## 3. L'état « dirty »

**Un vrai conflit, qui ne vient pas de l'empilement sur #25.**

- `gh pr view 26` : `mergeable: CONFLICTING`, `mergeStateStatus: DIRTY`.
- miadisabelle/mightyeagle#25 est un ancêtre de #26 et se fusionne sans conflit dans `main` (`git merge-tree` : sortie 0).
- `git merge-tree --write-tree main pr26` : un seul conflit, `packages/episodic-memory-schema/package.json`. La base commune `fb3097c9` a 0.17.1, le PR 0.18.0, `main` 0.21.0. `main` a 419 commits de plus depuis la base.
- `index.ts`, `episode-holdings.ts`, `lib/community/permissions.ts` et `rispecs/README.md` se fusionnent automatiquement. Le build et les tests du paquet sont à relancer après le rebase, parce que `index.ts` a reçu des exports des deux côtés.

## 4. S4 vu de notre plateforme (eury)

### Ce qui existe déjà

Nous faisons déjà S4 pour GitHub. `gmusicassembly.com/intake/github` (gateway, `nginx.conf:20-23`) mène à `assembly-intake-receiver.js` sur `127.0.0.1:8787` (service utilisateur actif). Fichier : `~/salix/repos/EchoThreads/music/packages/gmusic-assembly/bin/assembly-intake-receiver.js`.

| S4 | chez nous aujourd'hui |
|---|---|
| 1. corps brut | oui, lignes 91-93 |
| 2. HMAC-SHA256, comparaison à temps constant, 401 | oui, lignes 35-40 et 93-95 |
| 3. répondre vite, travailler après | oui : `XADD` sur le flux Upstash `assembly:intake:events`, puis 202 (lignes 118-121). Le consommateur lit le flux ensuite |
| 4. une fois par fait | **non**, aucune déduplication |
| 5. `ping` → 200 | oui, lignes 108-110, mais routé sur l'en-tête (le défaut de C3) |
| 6. relations seulement | sans objet tant que le schéma des faits n'est pas fixé |
| 7. secrets hors du dépôt | oui, `~/.config/gmusic-assembly/intake.env` |

**S4 est implémentable tel qu'écrit,** avec une route sœur `/intake/miadi` sur le même modèle. L'URL est publique et en https, ce que S2 exige.

### À construire chez nous

1. Lire le type et la clé dans le corps vérifié, pas dans les en-têtes (C3).
2. Dédupliquer chez le consommateur, après traitement, sur la clé lue dans le corps. Le flux Redis garde le corps avant l'accusé de réception, donc l'ordre de C4 est respecté.
3. Choisir le secret par `x-miadi-hook-id` si Gérico a plusieurs hooks (jusqu'à 5, S2).

### Ce qui manque dans la spec pour écrire le code

- Le schéma du corps : H2 est ouvert (`miadi.hooks.v1` ou `MiadiEventEnvelope`), et les champs des faits `draft.*` ne sont pas nommés (le champ des relations, `request_id`, la fin d'un `draft.closed`).
- Le corps du `ping`.
- La règle de fraîcheur ou la durée de garde des clés (N2).
- La rotation du secret : est-ce que l'ancien et le nouveau secret valent tous les deux pendant un moment ?

### Notre premier événement de retour (S5)

`partner.draft.seen`, le premier des trois que S5 attend (vu, demandé, répondu). Il serait envoyé quand notre consommateur a pris un `draft.ready` et l'a dit à Gérico. C'est le même geste que l'émission de `miadi.issue.triaged` par notre consommateur aujourd'hui (`assembly-intake-consumer.js:136`). Corps proposé :

```json
{
  "event": "partner.draft.seen",
  "draft": "<id du brouillon>",
  "caused_by": "<idempotency_key du draft.ready reçu>",
  "seen_at": "<ISO 8601>",
  "by": { "kind": "agent", "name": "sugi" },
  "sent_at": "<ISO 8601>"
}
```

`caused_by` reprend le champ que la fabrique utilise déjà (`ReviewTranscriptPayload.caused_by`, `service-events.ts:190-191`). `sent_at` est exigé par l'ingress modèle (`lib/factory-events.ts:54-55`). L'envoi attend H3 (quels partenaires reçoivent un ingress) et la route `partner-events`, qui n'est pas construite (S6).

## 5. Ce que Gérico peut répondre à Mia

### M1

Les faits sur une demande (`decided`, `answered`) ne doivent aller qu'à la personne qui a demandé, avec l'id de la demande.

### M2

Chaque destinataire doit recevoir son propre corps. Soit la clé du fait inclut le destinataire, soit le fait commun ne porte pas les relations de cérémonie et de cercle, et chaque livraison fige sa projection à la première tentative.

### M3

Dans S4, le receveur doit lire le type et la clé dans le corps signé, et refuser un en-tête qui ne correspond pas. Le `ping` doit avoir un corps signé qui dit qu'il est un `ping`.

### M4

Dans S4, le corps doit être mis en file durable avant que la clé soit gardée, comme le fait déjà l'inbox de la fabrique. Le receveur ne répond qu'après.

### M5

Il faut ajouter `draft.reopened`, `draft.unstarted` et `draft.unshown` (ou un seul fait de changement d'état avec l'état d'avant et l'état d'après).

### M6

La spec doit dire combien de temps le receveur garde les clés, ou signer une date de livraison pour qu'il puisse refuser un vieux corps.

### M7

La version 0.18.0 du paquet est déjà prise sur npm par un autre contenu. Il faut sortir le module d'exploration en 0.22.0 et rebaser sur `main`. C'est le seul conflit.

### M8

S4 tel quel nous convient. Nous avons déjà un receveur GitHub qui suit les étapes 1, 2, 3, 5 et 7. Dès que H3 est tranché, notre premier retour sera `partner.draft.seen`.
