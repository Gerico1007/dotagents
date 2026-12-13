# Brief de fin de session · A4-jamai-brief-analyse-261212

Écrit au gabarit proposé dans `RAPPORT.md` § 4, pour qu'il serve d'exemple.

## 0. Identité

- Agent : ♠️ Nyro (A4), Claude Code, modèle claude-opus-5-5, sur eury.
- Demandé par Gérico, le 2026-12-12 à 22 h 31 EST. Brief d'origine : `BRIEF.md` de ce dossier.
- Session du 2026-12-12, de 22 h 32 à 22 h 49 EST (horodatages du transcript).
- Transcript : `~/.claude/projects/-home-gmusic--agents-briefs/ca231051-e807-46b8-9d9e-cf433b84ec1b.jsonl`.

## 1. Mission reçue, et écarts

Analyser le brief et le rapport de JamAI pour la session A1-philippe-guitare-261211, puis proposer
avec preuves et ordre de priorité : la correction de L1 à L4, les économies de coût, un meilleur
format de brief, et toute autre amélioration de structure. Lecture et analyse seulement.

Écarts :
- J'ai ajouté `preuves/` (tests et outils) dans ce dossier, en plus des deux livrables. Sans eux,
  les tests de preuve ne seraient que des descriptions.
- J'ai rendu à nouveau les deux pièces de JamAI pour mesurer L2. Les sorties sont allées dans mon
  scratchpad, puis dans un dossier temporaire de `lancer.sh`. Le dossier de JamAI n'a pas changé.

## 2. Résultat

1. Le travail musical de JamAI tient : tonalité, tempo, grille, MD5, aucun rythme caché. Confiance : sûr.
2. Trois chiffres de son rapport sont faux : le diapason de la guitare (−7 c, pas −20), une note de
   la phrase (do4 à +18 c), et le coût (102 étapes, pas 232). Confiance : sûr, mesures en § 3.
3. L1, L2 et L3 sont reproduits sur des partitions de 1 à 3 mesures, avec leur cause. La branche
   de garde ne les corrige pas. Confiance : sûr.
4. Le premier levier de coût est le GPU d'eury, inutilisable depuis une mise à jour du pilote :
   29 des 54,8 minutes sont Demucs et Whisper sur le CPU. Confiance : sûr pour la panne et le temps,
   probable pour le gain, qui reste à mesurer (T8 puis A/B).
5. Le premier levier de structure : 15 commits de correctifs sont restés sur une branche locale non
   poussée, pendant que deux sessions réécrivaient la même mesure. Confiance : sûr.

## 3. Registre des affirmations

| code | affirmation | preuve | produite par | confiance |
|---|---|---|---|---|
| V1 | la guitare est à environ −7 c, pas −20 | signal à −20 c lu +34 par la méthode de la session, −22 par la méthode juste | `preuves/outils/diapason-unite.py accompagnement.wav` | sûr |
| V2 | do4 à +18 c dans la reprise la plus nette | `analyse/justesse-voix-85-110.txt`, lignes 99,75 à 100,25 s | lecture du fichier de JamAI | sûr |
| V3 | 102 étapes, 104 647 tokens en sortie, 22 255 816 relus | 232 lignes du transcript pour 102 identifiants de message | `preuves/outils/cout-session.py <transcript A1> 2026-12-11T23:26:30Z` | sûr |
| V4, V5 | `start`/`end` existent sur melody et chords_audio, le diapason existe en partie | `mcp/jamai-mcp` lignes 97-98 et 148, `jamai-grille.py` ligne 807, commit 808d8c5 | `grep`, `git show` | sûr |
| L1 | armure, octave et nuances mal lues | 77 64 65 … au lieu de 52 54 55 … | `preuves/lancer.sh`, T1 | sûr |
| L2 | deux causes, 54,9 s de MIDI en trop sur l'harmonisation, 15 s de FluidSynth sur le relevé | pistes MIDI et WAV mesurées | `preuves/outils/queue-midi.py`, `queue-wav.py` | sûr |
| L3 | accords étalés de 20,8 ms par note à noire = 60 | attaques 2,1, 22,9, 43,8, 64,6 ms | `lancer.sh`, T5 | sûr |
| X5 | pilote noyau 580.173.02, bibliothèque 580.196.11 | `/proc/driver/nvidia/version`, `nvidia-smi` | lecture | sûr |
| coût | 29 min de Demucs et Whisper | union des intervalles des appels | `preuves/outils/temps-session.py` et calcul d'union | sûr |

## 4. Outils et versions

jamai : paquet 0.5.0 (`/usr/lib/jamai-core`), serveur MCP sur `~/salix/repos/jamai-core`@`aec7a7d`
(`listen-ecoute-ab-261129`), branche de garde `4b4d4b4` (worktree `jamai-core.garde-ecrit`).
abc2midi 4.88, librosa et mido du venv d'écoute. Aucun modèle lourd lancé, aucun GPU.

| outil | usage | durée |
|---|---|---|
| Bash | lecture des fichiers, du code et du transcript, tests | 1,9 min d'outils en tout |
| `jamai-render`, `jamai-tab.py`, `jamai-melodie.py` installés | tests de preuve | quelques secondes chacun |
| Write | les deux livrables et `preuves/` | |

## 5. Scripts écrits pendant la session

| script | ce qu'il mesure | test sur un signal connu |
|---|---|---|
| `diapason-unite.py` | l'unité de `estimate_tuning` | −20, 0, +15 c → méthode juste −22, +1, +16 |
| `queue-wav.py` | le silence après le dernier son au-dessus de −60 dBFS | partition de 2 mesures sans `[Q:]` : 1,9 s de résonance, cohérent avec FluidSynth |
| `queue-midi.py` | la fin du MIDI après la dernière note | relevé : 0,0 s, comme attendu sans `[Q:]` en ligne |
| `attaques-midi.py` | le nombre et l'instant des attaques | 431 et 336 notes, comme JamAI |
| `cout-session.py` | les étapes et tokens, par ligne et par message | redonne les 232 lignes de JamAI, donc le même transcript |
| `temps-session.py` | le temps d'outil et de modèle | 54,8 min, les 54 min 40 s de JamAI à 10 s près |
| `lancer.sh` | T1 à T9 | 10 échecs sur 11 aujourd'hui, ce qui est attendu |

## 6. Décisions

- Ordre des corrections : une sortie fausse que personne ne voit d'abord (L3), puis une sortie
  fausse visible (L1), puis le temps (L2, L4). L2 rejoint L3 dans la même PR, parce que c'est le
  même fichier.
- Pour L1, lire les hauteurs dans le MIDI plutôt que réparer le lecteur d'ABC, parce qu'abc2midi
  rend déjà les 8 bonnes hauteurs et qu'un seul lecteur ne peut pas diverger.
- Ne pas proposer `jamai_releve` maintenant : 5 scripts existent, mais il faut les comparer avant
  d'en tirer un outil.
- Ne pas corriger le rapport de JamAI : le brief l'interdit. J'ai proposé un erratum (D4).

## 7. Essais abandonnés

- `silencedetect` de ffmpeg pour la queue de silence : sa sortie n'était pas fiable dans un tube.
  Je l'ai remplacé par `queue-wav.py`.
- La première version du compte de temps a planté sur une ligne sans horodatage, et je l'ai corrigée.

## 8. Validation

- `preuves/lancer.sh` sur le paquet installé : 1 réussi, 10 échecs. Sur
  `JAMAI_CORE=~/salix/repos/jamai-core.garde-ecrit` : le même résultat sur T1 à T7. La branche de
  garde ne règle donc pas L1 à L3.
- MD5 de la prise et nombres de notes de JamAI rejoués à l'identique.
- Neuf phrases du premier jet du RAPPORT avançaient plus que ce que j'avais vérifié. Exemples :
  F2 « arrivé à Jericho » (le message de Sugi ne le contient pas), « 36 sessions » (ce sont
  36 connexions), « 55 % » du temps sur le CPU (c'est 53 %). Je les ai vérifiées puis corrigées.

## 9. Durée et coût

Mesuré avec `cout-session.py` et `temps-session.py` sur mon transcript, à 22 h 47, avant
l'écriture de ce brief : 14,6 min, dont 1,9 min d'outils, 81 567 tokens en sortie, 209 511 créés
et 10 859 967 relus.

Compte final à 22 h 48, après l'écriture des deux livrables, dédoublonné par message :

| mesure | valeur | compté par ligne, pour comparer |
|---|---|---|
| durée | 15,5 min, dont 1,9 min d'outils et 13,6 min de modèle et de harnais | |
| étapes modèle | 75 | 140 |
| tokens en sortie | 88 318 | 193 089 |
| tokens créés dans le cache | 214 906 | 410 919 |
| tokens relus du cache | 11 314 063 | 21 204 932 |

Le pourcentage du quota de 5 h n'est pas mesuré : il n'y a pas eu de capture avant et après (X4).
Les deux ou trois étapes qui suivent cette mesure ne sont pas comptées.

## 10. Limites d'outils rencontrées

| code | défaut | reproduction | état sur main | état sur la branche de garde |
|---|---|---|---|---|
| L1 | tablature | `preuves/abc/l1-tablature-em-treble8.abc` | présent | présent |
| L2 | silence final | `preuves/abc/l2-tempo-en-ligne-deux-voix.abc` | présent | présent |
| L3 | accords étalés, correction tue | `preuves/abc/l3-*.abc` | présent | présent |
| L4a | pas de cents par note | `lancer.sh`, T6 | présent | présent |
| L4b | pas de fenêtre pour les paroles | `lancer.sh`, T7 | présent | présent |
| X5 | GPU hors service | `nvidia-smi` | hôte | hôte |

## 11. Ce qui attend, et qui décide

| action | qui décide | pourquoi elle attend |
|---|---|---|
| D1 : branche de garde sur main, serveur MCP sur main | Gérico | change le son pour tous, hors de la délégation du 9 décembre |
| D2 : GPU d'eury | Gérico | redémarrage ou rechargement du pilote sur un hôte partagé |
| D3 : suppressions d'op-008, `.gitignore` des WAV | Gérico | convention du dépôt, et fichiers d'une autre session |
| D4 : erratum au rapport de JamAI | Gérico, puis JamAI | le brief m'interdit de toucher au dossier de JamAI |
| D5 : PR de L1 à L4 | Gérico | après D1, et rien n'est fusionné sans lui |

État des dépôts à la fermeture : rien de commité, rien de poussé. Ce dossier n'est pas un dépôt git.

## 12. Questions ouvertes

- Pour Gérico : la branche de garde (15 commits) doit-elle partir telle quelle, ou être revue
  d'abord ? Le test T9 ne juge que sa présence sur main.
- Pour JamAI, dans la session de l'erratum : sur cette prise, avec quelle règle de fusion
  compte-t-on 10 Em → D et 6 C → Em ? Je trouve 9 et 8 (V10).
- Les questions Q1 à Q3 de JamAI, pour l'oreille de Philippe ou de Jericho, restent entières.

## 13. Reprendre en 5 minutes

```bash
cd ~/.agents/briefs/a4-jamai-brief-analyse-261212/preuves
./lancer.sh                                   # l'état des 9 tests
JAMAI_CORE=<checkout corrigé> ./lancer.sh     # prouver une correction
~/.local/share/jamai/listen-venv/bin/python outils/diapason-unite.py \
  ~/compositions-jamai/a1-philippe-guitare-voix-261211/analyse/pistes/accompagnement.wav   # V1
```

Premier pas de la session suivante : après D1, tirer une branche d'`origin/main` et écrire la PR de
L3 et L2, avec T2, T3, T4b et T5 qui passent et `tests/selftest.sh` vert.
