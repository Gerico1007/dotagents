# A4 · Analyse du travail de JamAI, session A1-philippe-guitare-261211 · rapport de Nyro, 2026-12-12

Mission : `BRIEF.md` de ce dossier, lancée par Gérico le 2026-12-12 à 22 h 31 EST.
Lu : `~/.agents/briefs/a1-philippe-261211/` (BRIEF.md, BRIEF-POUR-NYRO.md, RAPPORT.md), le dossier
`~/compositions-jamai/a1-philippe-guitare-voix-261211/`, le transcript de la session
(`~/.claude/projects/-home-gmusic-compositions-jamai/b6da9a4b-8268-426b-9a51-d1ff4cfb641a.jsonl`),
le code de jamai-core (paquet installé 0.5.0, checkout du serveur MCP, branches locales).
Rien n'a été modifié chez JamAI ni dans jamai-core. Tout ce que j'ai produit est dans ce dossier.

Codes de ce rapport : **V** ce que j'ai vérifié du travail de JamAI, **L** les limites d'outils
(numérotation de JamAI gardée), **T** les tests de preuve, **E** les économies, **N** ce qu'il ne
faut pas toucher, **M** ce qui manque au brief, **X** les autres points de structure, **D** les
décisions qui attendent Gérico.

## Ce qu'il faut retenir

1. Le travail musical tient. La tonalité (mi mineur), le tempo, la grille, le MD5 et l'absence de
   rythme caché se vérifient. Trois chiffres du rapport sont faux : le diapason de la guitare (V1),
   une partie de la justesse chantée (V2) et le coût (V3).
2. Le coût réel est de **102 étapes modèle**, pas 232. Le compte de JamAI additionne chaque ligne
   du transcript, et une étape en écrit deux ou trois.
3. **29 des 54,8 minutes (53 %)** sont Demucs et Whisper sur le CPU. Le GPU d'eury ne répond plus : le
   pilote du noyau (580.173.02) et la bibliothèque (580.196.11) ne sont pas à la même version (X5).
4. Une branche locale de jamai-core, `rendu-ecrit-garde-261209` (15 commits, jamais poussée),
   corrige déjà la justesse mesurée sur un MIDI. La session ne l'avait pas. Le même soir, deux
   sessions A1 ont réécrit chacune leur propre `diapason.py`, et celle de Philippe avec une erreur
   d'unité (X1, X3).
5. `preuves/lancer.sh` rejoue un test par proposition. Le 2026-12-12, 10 tests sur 11 échouent,
   sur le paquet installé comme sur la branche de garde. Une correction est prouvée quand son test
   passe sans casser `tests/selftest.sh`.

## 1. Ce que j'ai vérifié du travail de JamAI

| code | affirmation de JamAI | verdict | preuve |
|---|---|---|---|
| V1 | F2 : « la guitare est accordée à −20 cents de la 440 » | **faux, ≈ −7 c** | `diapason.py` multiplie par 100 la sortie de `librosa.estimate_tuning` réglée à 36 cases par octave. Cette sortie est en fraction de case, soit 33,3 c. Sur un signal accordé à −20 c, ce calcul donne +34. Le calcul juste (12 cases) donne −22 sur le signal et **−7 c** sur `accompagnement.wav`. `preuves/outils/diapason-unite.py` |
| V2 | F4 : reprise la plus nette « à moins de 5 cents du tempérament » | **en partie** | `justesse-voix-85-110.txt` : si3 −2, la3 +3 et −2, sol3 +3, mais **do4 +18 c** de 99,75 à 100,25 s. Par rapport à la guitare (−7 c), ce do est à environ +25 c |
| V3 | coût : 232 étapes, 286 567 tokens de sortie, 795 439 créés, 50 433 099 relus | **gonflé de 2,3 à 2,7 fois** | dédoublonné par identifiant de message, jusqu'à 18 h 26 : **102 étapes, 104 647 en sortie, 333 621 créés, 22 255 816 relus**. `preuves/outils/cout-session.py` donne les deux comptes |
| V4 | L4 : « pas d'option start/end » | **en partie** | `jamai_melody` et `jamai_chords_audio` ont `start`/`end`, et JamAI s'en est servi (17 h 56, 18 h 01). Il manque à `jamai_lyrics`, `jamai_measure` et `jamai_separate` |
| V5 | L4 : « aucun outil ne donne le diapason » | **en partie** | sur main, `jamai_grid` donne une médiane non signée sur un enregistrement. Sur un MIDI il rend 0,0, ce qui est le cas de `grille-phrase-chantee.json`. L'écart signé et l'avertissement sur un MIDI existent dans le commit 808d8c5 de la branche de garde, non poussée |
| V6 | L3 : accords étalés, ligne vide corrigée en silence | **confirmé** | 20,8 ms par note à noire = 60, donc 16 ms à 77. `abc2midi` seul sur une ligne vide sort avec le code 0 et 0 note, sans message. La branche de garde ne contient pas `chordattack` |
| V7 | L2 : 15 à 56 s de silence | **confirmé, deux causes** | voir L2 |
| V8 | L1 : tablature fausse en `treble-8` | **confirmé, trois défauts** | voir L1 |
| V9 | MD5, nombres de notes 431 et 336 avec et sans `-NGUI` | **confirmé** | MD5 `914c09be…` des deux côtés, 431/431 et 336/336 rejoués |
| V10 | F1 : Em → D 10 fois, C → Em 6 fois, D → G jamais, basse sur mi 90 s sur 163 | **confirmé à ±2** | recompté : 9, 8, 0 et 90 s. Les écarts viennent de la règle de fusion des accords voisins, que le rapport ne donne pas (M2) |

Un point commun ressort. Les vérifications de JamAI sur le rendu sont solides et ont trouvé L3. Les
erreurs sont entrées par les scripts écrits pendant la session (V1) et par les comptes faits à la
main (V3, V10). Aucun de ces scripts n'a été testé sur un signal dont on connaît la réponse.

La conclusion de F2 tient (accordage standard, les noms d'accords restent justes), mais le
chiffre est faux. Le message envoyé à Jericho par Sugi ne contient pas F2. Le RAPPORT de JamAI,
que ce message cite, le contient. Je ne touche pas au rapport de JamAI : D4.

## 2. Les limites L1 à L4 : quoi corriger, dans quel ordre, avec quel test

L'ordre suit trois critères, dans cet ordre : une sortie fausse que personne ne voit, puis une
sortie fausse visible, puis le temps perdu. Chaque test est dans `preuves/lancer.sh`. Il échoue
aujourd'hui et doit passer après la correction. Pour tester une branche :
`JAMAI_CORE=<checkout> preuves/lancer.sh`.

| ordre | limite | défaut | où | test |
|---|---|---|---|---|
| 0 | X1 | les correctifs existants ne tournent nulle part | branche de garde, checkout MCP | T9 |
| 1 | L3 | un accord écrit sonne grattée, une correction se fait sans être dite | `render/jamai-render`, `publish/` | T4b, T5 |
| 2 | L2 | silence après la dernière note | même fichier, même PR que L3 | T2, T3 |
| 3 | L1 | tablature fausse, sans avertissement | `render/jamai-tab.py` | T1 |
| 4 | L4a | pas d'écart en cents par note | `listen/jamai-melodie.py` | T6 |
| 5 | L4b | paroles : ni fenêtre, ni filtre de voix, 6 passes pour 1 gardée | `listen/jamai-paroles.py`, `mcp/jamai-mcp` | T7 |
| 6 | L4d | le portail Larix ne liste pas les enregistrements | portail Larix (port 4768), hors jamai-core | à écrire dans ce dépôt |

### Étape 0 · Mettre en service ce qui existe déjà (X1)

Tant que la branche de garde et D13 attendent, une correction de L1 à L4 arrive sur une base que
personne n'utilise. Le détail est en X1. Test **T9** : 4b4d4b4 est un ancêtre de `origin/main`, et
le checkout du serveur MCP est sur `origin/main`. Aujourd'hui : non, et `aec7a7d`.

### L3 · Le rendu ne joue que ce qui est écrit, et dit ce qu'il corrige

- **Cause, accords.** Sans `%%MIDI chordattack 0`, abc2midi décale chaque note d'un accord. Ni le
  paquet installé ni la branche de garde n'écrivent cette directive.
- **Cause, ligne vide.** `awk 'NF'` retire toutes les lignes vides sans le dire. Un `abc2midi`
  lancé seul sur le même fichier rend 0 note, avec le code de sortie 0.
- **Correction proposée.** `lib/jamai_written.py` (branche de garde) ajoute déjà
  `nobeataccents` à chaque voix. Il ajoute aussi `chordattack 0`, sauf si la partition en donne un.
  Le rendu imprime une ligne `fixed<TAB>blank line after the header removed (line N)`.
- **Tests.** T5 : les 4 notes de `[EGBe]` démarrent ensemble. Aujourd'hui elles démarrent à 2,1,
  22,9, 43,8 et 64,6 ms. T4b : la sortie du rendu contient la ligne `fixed`. T4a vérifie que les
  4 notes sont toujours rendues.

### L2 · Rien après la dernière note

- **Cause α, mesurée.** Un `[Q:]` en ligne, même dans une seule voix, fait finir la piste 0 du
  MIDI au tick du changement de tempo plus la longueur de la voix. Sur l'harmonisation, la piste 0
  finit au tick 74 905, les voix au tick 44 186 : **54,9 s de MIDI après la dernière note**.
- **Cause β, mesurée.** FluidSynth continue après la fin. Sur le relevé, le MIDI se termine à
  163,3 s, le dernier son à 166,3 s et le WAV à 178,3 s.
- **Correction proposée.** Après FluidSynth, couper le WAV au dernier échantillon au-dessus de
  −60 dBFS, plus 1 s, avec un fondu de 0,5 s, puis encoder. Le rendu imprime
  `trimmed<TAB>N s`. Une seule correction traite les deux causes, et le MP3 publié en hérite.
- **Tests.** T2 : la pièce minimale à deux voix et `[Q:]` en ligne finit avec au plus 1,5 s de
  silence (aujourd'hui 7,3 s). T3 : les deux pièces de la session, rendues à nouveau, aussi
  (aujourd'hui 11,9 s et 55,3 s).

### L1 · La tablature lit la hauteur que le MIDI joue

- **Trois défauts, reproduits sur 8 notes** (`preuves/abc/l1-tablature-em-treble8.abc`) :
  1. L'armure n'est lue que si la ligne `K:` contient la lettre G. Avec `K:Em`, fa reste naturel.
     Avec `K:D` aussi, et `K:Gm` reçoit un fa dièse.
  2. `clef=treble-8` est ignoré, donc toutes les notes sortent une octave trop haut.
  3. Les lettres d'une nuance comme `!mf!` sont lues comme des notes. Le `f` devient un fa5.
  Les accords `[...]` sont aussi lus comme une suite de notes, et seules les lignes `[V:n]` sont lues.
- **Correction proposée.** Lire les hauteurs dans le MIDI qu'abc2midi écrit pour la voix, en
  groupant les notes qui démarrent ensemble. Sur le même fichier, abc2midi rend exactement
  52 54 55 57 59 60 62 64 : l'armure, l'octave et la nuance sont déjà justes. Cela retire un
  second lecteur d'ABC, qui était la source des trois défauts.
- **Test.** T1 : hauteurs 52 54 55 57 59 60 62 64. Aujourd'hui : 77 64 65 67 69 71 72 74 76.

### L4 · Ce qui manque à l'écoute

- **L4a, cents par note.** Une fois la branche de garde en service, `jamai_grid` dit l'écart
  global signé et qu'un MIDI ne se mesure pas. Il manque l'écart **par note** dans le JSON de
  `jamai_melody`. JamAI l'a refait avec `cents.py`. La session Ariane a écrit pour la même
  question `diapason.py` et `justesse-sections.py`, avec une autre méthode.
  Test T6 : sur 4 notes de référence accordées à +15 c, chaque note porte `cents` entre +12 et +18.
  Aujourd'hui les 4 notes sont trouvées, sans champ `cents`.
- **L4b, paroles.** La dégénérescence est déjà détectée et dite en tête du résultat (commit C6).
  Ce qui coûte, c'est de lancer Whisper là où il n'y a pas de mots. Proposition : `start`/`end`
  comme `jamai_melody`, et une option `vad` qui passe `vad_filter=True` à faster-whisper. Elle
  est forcée à `False` aujourd'hui, à la ligne 149 de `jamai-paroles.py`. Test T7 : `--debut`
  existe. Test de justesse à ajouter avec la correction : sur cette prise,
  `start=160 end=204` sur le mix redonne les lignes gardées dans
  `transcription_20261211232259_FR.txt`.
- **L4c, fenêtre.** Elle est couverte par L4b pour les paroles, et par E3 pour la séparation.
- **L4d, portail Larix.** Le `find` par SSH a trouvé la prise en 40 s. Ce point est le moins
  urgent, et il appartient au dépôt du portail, pas à jamai-core. Test à écrire là-bas :
  une route liste `/sdcard/Recordings-jamai` et y montre `261211172803.m4a`, 350 753 octets.

## 3. Le coût

### Où sont passées les 54,8 minutes

Mesuré dans le transcript avec `preuves/outils/temps-session.py`, heures EST du 2026-12-11.

| phase | heures | durée | ce qui l'occupe |
|---|---|---|---|
| trouver et copier la prise | 17:31:31 à 17:33:23 | 2 min | 20 appels Bash : survol, SSH, `find`, MD5 |
| séparation | 17:33:47 à 17:52:25 | 18,6 min | Demucs `htdemucs_ft` (4 modèles) sur le CPU. En parallèle, une passe de paroles et une mesure sur le mix. **14,1 min d'attente bloquée** |
| écoute | 17:52:25 à 18:10:18 | 17,9 min | 4 passes de paroles (3 rejetées), accords ×2, mélodie ×3, scripts de justesse. 6,3 min d'attente des 3 passes de paroles lancées ensemble sur le CPU (355 s pour 28 s de son) |
| relevé | 18:10:18 à 18:17:53 | 7,6 min | `ecrire-releve.py` et 6 relances, rendu, découverte de L3 (7 appels) |
| harmonisation | 18:17:53 à 18:22:33 | 4,7 min | écriture de l'ABC, rendu, découverte de L2 (4 appels) et de L1 (3 appels) |
| rapport | 18:22:58 à 18:25:44 | 2,8 min | composition.json, portail Larix, RAPPORT, mémoire, Sugi |

Outils en cours : 37,7 min, dont Demucs 18,6 et Whisper 18,4 en somme sur 6 passes. Modèle et
harnais : 17,1 min. Le contexte part de **98 090 tokens** à la première étape (les instructions de
l'hôte et les schémas d'outils) et finit à 333 623. Chaque étape relit tout le contexte, d'où les
22,3 millions de tokens relus du cache, environ 218 000 par étape en moyenne.

### Où économiser

| code | économie | gain attendu | preuve que la justesse tient |
|---|---|---|---|
| E1 | rendre le GPU d'eury utilisable (X5, D2) | Demucs et Whisper passent d'environ 30 min sur le CPU à quelques minutes, à mesurer | T8, puis séparation de cette prise sur `cuda` : écart en cents de 99,6 à 101,5 s à ±3 c du stem CPU, grille d'accords identique mesure par mesure |
| E2 | paroles seulement là où la voix est présente, après L4b | 2 passes au lieu de 6 ici, environ 12 min de CPU | le protocole à 2 passes redonne `transcription_…_FR.txt` |
| E3 | `htdemucs` (1 modèle) au lieu de `htdemucs_ft` (4) pour une prise de téléphone sous 64 kb/s | environ 4 fois moins de calcul de séparation | A/B sur la fenêtre chantée : mêmes notes, cents à ±3 c, mêmes fenêtres de présence de la voix. Si l'A/B échoue, `_ft` reste |
| E4 | ne pas lancer plusieurs passes CPU lourdes ensemble sur un hôte déjà chargé (charge 3 à 4, 8 cœurs) | le temps de chaque passe redevient prévisible | rien à prouver : cela ne change pas les résultats |
| E5 | corriger L1 à L3 dans l'outil | 14 appels et environ 4 min par session qui les rencontre, et rien à redécouvrir | T1 à T5 |
| E6 | mesurer le coût avec un script partagé, dédoublonné par message | des décisions d'économie prises sur les vrais chiffres | V3 : `cout-session.py` redonne 232 par ligne et 102 par message |

Le plancher de 98 000 tokens par étape vient des instructions de l'hôte, pas de JamAI. Le réduire
toucherait toutes les sessions d'eury. Je le note sans le proposer ici.

### Ce qu'il ne faut pas toucher

- **N1.** Séparer avant de mesurer la justesse de la voix. Les cents de F4 n'existent que sur le stem.
- **N2.** La règle « une ligne de paroles n'est gardée que si deux passes l'entendent ». E2 réduit
  les passes inutiles, pas la règle.
- **N3.** La vérification qu'aucun rythme caché ne sonne : nombres de notes avec et sans `-NGUI`,
  attaques, `jamai_chords` sur le rendu. C'est elle qui a trouvé L3.
- **N4.** Le MD5 de la copie.
- **N5.** Les `?` sur les accords douteux, et les accords tenus quand la main droite ne s'entend pas.
- **N6.** Regarder l'image de la partition rendue. C'est ainsi que la tablature fausse a été vue.
- **N7.** Laisser le dossier hors commit tant que le dépôt contient le travail d'autres sessions (X2).

## 4. Le format du brief

Le brief de JamAI est clair et honnête : il dit ce qui a été rejeté, ce qui attend, et pourquoi.
Pour qu'un autre agent reprenne ou critique sans relire le transcript, il lui manque ceci :

| code | ce qui manque | ce que ça aurait permis ici |
|---|---|---|
| M1 | les versions : paquet jamai, branche et commit du checkout MCP, modèles, `cpu` ou `cuda` | voir tout de suite que la session tournait sur `aec7a7d` sans la branche de garde (V5) |
| M2 | un registre des affirmations : chaque chiffre avec son fichier, la commande exacte qui l'a produit et sa confiance | V1 trouvé en une minute, V10 reproductible |
| M3 | pour chaque script écrit pendant la session, son test sur un signal connu, ou « non testé » | V1 n'aurait pas atteint le rapport |
| M4 | le temps par phase, et comment le coût a été mesuré | V3 évité, et la question « où économiser » déjà à moitié répondue |
| M5 | le chemin du transcript et l'identifiant de session | aller à la source sans chercher |
| M6 | chaque limite d'outil avec sa reproduction minimale et son état sur main et sur les branches | L1 à L3 testables tout de suite |
| M7 | l'état du dépôt à la fermeture, puisque le dossier est laissé hors commit exprès | le risque X2 visible |
| M8 | « reprendre en 5 minutes » : trois commandes qui revérifient les résultats clés, et le premier pas de la session suivante | reprise sans transcript |
| M9 | l'écart entre la demande et le résultat, dit en tête (« paroles transcrites » : il n'y en a pas) | présent dans le rapport, absent du brief |

### Gabarit proposé, pour toutes les sessions JamAI

Il garde l'ordre du brief actuel et ajoute M1 à M9. Je l'applique à ma propre session dans
`BRIEF-POUR-NYRO.md`, à côté.

```markdown
# Brief de fin de session · <identifiant>

## 0. Identité
Agent, hôte, début et fin (heure et fuseau), demandé par, brief d'origine (chemin),
transcript (chemin et identifiant de session).

## 1. Mission reçue, et écarts
La mission citée. Ce qui n'a pas pu être fait comme demandé, et pourquoi.

## 2. Résultat
Cinq lignes au plus, chacune avec sa confiance (sûr, probable, à vérifier à l'oreille).

## 3. Registre des affirmations
| code | affirmation | preuve (fichier, clé ou ligne) | produite par (commande exacte) | confiance |

## 4. Outils et versions
jamai : paquet <version>, serveur MCP <checkout>@<commit> (<branche>), modèles, cpu ou cuda.
| outil | paramètres | durée | résultat gardé ? |

## 5. Scripts écrits pendant la session
| script | ce qu'il mesure | test sur un signal connu (entrée → valeur attendue → valeur obtenue) |

## 6. Décisions
Chacune : la règle appliquée, ou le jugement et sa raison.

## 7. Essais abandonnés
Ce qui a été essayé et retiré, et pourquoi.

## 8. Validation
Ce qui a été revérifié, avec la commande et sa sortie réelle.

## 9. Durée et coût
Par phase. Coût mesuré avec cout-session.py et temps-session.py (dédoublonnés par message).

## 10. Limites d'outils
| code | défaut | reproduction minimale | état sur main | état sur les branches |

## 11. Ce qui attend, et qui décide
| action | qui décide | pourquoi elle attend |
État du dépôt à la fermeture (résumé de `git status`).

## 12. Questions ouvertes
Pour qui (l'oreille de Philippe, Gérico, un autre agent).

## 13. Reprendre en 5 minutes
Trois commandes qui revérifient les résultats clés. Le premier pas de la session suivante.
```

## 5. Autres points de structure que le travail rend visibles

### X1 · Quatre états de jamai-core sur eury, et des correctifs qui ne tournent nulle part

| état | commit | qui s'en sert |
|---|---|---|
| paquet installé `jamai` 0.5.0 | `/usr/lib/jamai-core` | les commandes `jamai-*` du PATH |
| checkout `~/salix/repos/jamai-core` | `aec7a7d`, branche `listen-ecoute-ab-261129` | le serveur MCP (`~/.claude.json`), 5 processus en cours |
| `origin/main` | `1cc61c2` (ajoute `jamai_composition`) | personne : l'outil manque à la session, qui a écrit composition.json à la main (A7) |
| `rendu-ecrit-garde-261209` | `4b4d4b4`, 15 commits, **local seulement, aucune PR** | personne |

Le titre du commit `f3337e2` de compositions-jamai, « garde-fous fusionnés et poussés », parle
de `composition-schema-261209`. On peut le lire comme si la branche de garde était partie. Elle ne
l'est pas, et D13 attend depuis le 2026-12-09.

**Risque si on ne fait rien.** Le 11 décembre, deux sessions A1 ont écrit chacune leur
`diapason.py`, à 18 h 14 pour Philippe et à 22 h 15 pour Ariane. Celui d'Ariane prend une
moyenne circulaire juste. Celui de Philippe porte l'erreur d'unité de V1. Une version testée existait depuis le 6 décembre dans le commit 808d8c5, que
personne n'a fait tourner. Ces 15 commits n'existent que dans le dépôt local d'eury.
Aucune copie n'est sur GitHub.

### X2 · L'arbre de travail de compositions-jamai porte le travail de plusieurs sessions

170 entrées non suivies, 5 fichiers suivis modifiés, et **5 fichiers suivis supprimés** : les
quatre enregistrements `.m4a` d'`op-008-reve-vulnerable` et son `composition.json`. Il n'y a pas
de `.gitignore`. Ce dossier A1 seul pèse 72 Mo de stems WAV et 43 Mo de rendus WAV, tous
régénérables.

**Risque.** Un `git add -A` ou un `git commit -a` de n'importe quelle session pousse sur `main` la
suppression des enregistrements d'op-008, et `main` alimente la page Compositions. D3.

### X3 · Les mesures écrites pendant une session deviennent des faits sans test

Depuis le 24 novembre, le dépôt contient 5 écrivains de relevé ou de partition dans
4 compositions (`beat-philippe-asgo`, `a1-ariane-utile` ×2, `a1-philippe`, `a1-magical-night`),
et 3 façons différentes de mesurer la justesse. Chaque session repart de zéro, et une erreur comme V1 passe dans le rapport.

**Proposition.** Une règle dans le brief (M3), puis L4a. Un outil `jamai_releve` qui écrit l'ABC à
partir des accords et de la mélodie mesurés est le candidat suivant. Je ne le propose pas encore :
il faut d'abord comparer les quatre scripts pour savoir ce qu'ils ont en commun.

### X4 · Le coût mesuré par l'agent lui-même

V3 montre que le compte fait à la main se trompe d'un facteur 2,3. `cout-session.py` et
`temps-session.py`, dans `preuves/outils/`, donnent le compte juste. Leur place durable est
l'observabilité des sessions, pas jamai-core. Le pourcentage du quota de 5 h ne se lit pas dans le
transcript : il faut une capture avant et après, ce que JamAI avait déjà noté.

### X5 · Le GPU d'eury ne répond plus

`nvidia-smi` : « Failed to initialize NVML: Driver/library version mismatch ». Le module du noyau
est en 580.173.02 et la bibliothèque en 580.196.11. C'est l'état habituel après une mise à jour du
pilote sans redémarrage. La séparation a tourné avec `--device cpu`, et `jamai-paroles.py` est sur
le CPU par défaut. Son aide dit « cuda seulement quand le GPU est libre et qu'on te l'a permis » :
un brief qui veut le GPU doit donc le permettre.

**Risque.** Chaque session d'écoute paie environ 30 min de CPU, sur un hôte qui avait
36 connexions ouvertes au moment de la mesure (`uptime`). D2.

## 6. Ce qui attend une décision de Gérico

### D1 · Mettre la branche de garde sur main, et le serveur MCP sur main

Fusionner `rendu-ecrit-garde-261209` sur `origin/main`, pousser, et basculer le checkout MCP sur
`main` (c'est D13 de RAPPORT-A4). Cela change le son pour tout le monde, donc la délégation du 9
décembre ne le couvre pas. Preuve : `tests/selftest.sh` passe, puis T9.

### D2 · Rendre le GPU utilisable

Redémarrer eury, ou recharger le module nvidia. Un redémarrage interrompt toutes les sessions en
cours. Recharger le module peut suffire si aucun processus ne tient le GPU. Le choix et le moment
vous reviennent. Preuve : T8, puis l'A/B de E1.

### D3 · Les suppressions d'op-008 et les WAV régénérables

Restaurer ou valider la suppression des 5 fichiers d'op-008. Décider si `analyse/pistes/` et
`rendu/*.wav` sortent de git par un `.gitignore`. Cela change la convention du dépôt.

### D4 · Un erratum au rapport de JamAI

V1 (−7 c, pas −20), V2 (do4 à +18 c) et V3 (102 étapes). Le brief m'interdit de toucher au
dossier de JamAI. Je propose que JamAI ajoute un erratum à son RAPPORT.md, et que Jericho reçoive
la correction de F2 par Sugi, si F2 lui a été envoyé.

### D5 · La correction de L1 à L4

Après D1, une session JamAI ou A4 sur une branche tirée d'`origin/main`, une PR pour L3 et L2
(même fichier), une pour L1, une pour L4. Chaque PR montre son test passé et `selftest.sh` vert.
Rien n'est fusionné sans vous.

## Fichiers de ce dossier

- `RAPPORT.md` : ce rapport.
- `BRIEF-POUR-NYRO.md` : mon brief de fin de session, au gabarit proposé.
- `preuves/lancer.sh` : les tests T1 à T9.
- `preuves/abc/` : les quatre partitions minimales qui reproduisent L1 à L3.
- `preuves/outils/` : `queue-midi.py`, `queue-wav.py`, `attaques-midi.py`, `diapason-unite.py`,
  `cout-session.py` et `temps-session.py`.
