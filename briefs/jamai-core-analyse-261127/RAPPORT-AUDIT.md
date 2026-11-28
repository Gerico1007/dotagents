# Rapport d'audit — JamAI Core et les outils d'analyse

**Mission :** `MISSION.md` (Gérico, via Sugi, 2026-11-27) · **Exécutée par :** ♠️ Nyro (A4), 2026-11-27
**Code :** branche locale `listen-analyse-261127` de `~/salix/repos/jamai-core`, worktree
`~/salix/repos/jamai-core.listen-analyse` · **Rien n'est poussé, fusionné ni publié.**
**Preuves :** `preuves/` dans ce dossier (chiffres, scripts de mesure, évaluation mélodie).

## 1. En bref

Le 2026-11-27, A1 a relevé « Monde immonde » presque entièrement hors du package. La cause
est triple et chaque branche est prouvée : le MCP n'offrait aucun outil pour un
enregistrement, ni la définition d'agent ni la skill chargée ne les nommaient, et les deux
outils qu'A1 a trouvés par hasard étaient faux sur cette prise.

Ce qui existe maintenant sur la branche :

- `jamai-measure.py` et `jamai-chords-audio.py` réécrits sur un module numpy partagé. Sur la
  prise réelle : 139,99 s et 129,4 BPM au lieu de 279,98 s et 64,6 BPM. Fondamentales justes :
  68 % sur le mix et 73 % sur la guitare séparée, au lieu de 30 % et 38 %, et mieux que la
  recette librosa de la session (58 %). Tonalité : mi mineur au lieu de « ré majeur — franc ».
- Trois outils nouveaux pour ce qui demande des bibliothèques lourdes : `jamai-separe.py`
  (Demucs), `jamai-paroles.py` (faster-whisper), `jamai-melodie.py` (basic-pitch). Une
  commande les installe : `jamai listen-setup`, aux versions de `listen/requirements.txt`.
- `jamai-grille.py --bpm` : la grille se mesure sur le pouls de la prise.
- Six outils MCP (16 → 22), des instructions serveur et une skill qui donnent l'ordre de travail.
- Selftest : 137 contrôles, dont 13 nouveaux pour l'écoute. Tous ceux qui touchent mon
  travail passent. Les 7 qui échouent échouaient déjà sur `main` (MuseScore sur eury, F9).

## 2. Ce que l'inventaire de Sugi disait faux

**F1 — « aucune trace d'exécution de ces scripts » est faux pour deux d'entre eux.**
A1 a exécuté `jamai-chords-audio.py` sur la piste guitare Demucs (transcript
`~/.claude/projects/-home-gmusic-compositions-jamai/53fdfe07-63a1-414d-9b18-89ee100dd168.jsonl`,
lignes 306/310) et `jamai-chords.py` sur son MIDI final (lignes 1008/1012). Il les a lancés par
les liens de `~/.agents/skills/jamai-morning/scripts/`, qui pointent vers le `listen/` du
package. `analyse/accords-chroma-1s.txt` est la sortie de `jamai-chords-audio.py`, en-tête
compris. `jamai-measure.py`, `jamai-grille.py` et `jamai-midi.py` n'ont pas été exécutés.

**F2 — Les binaires système sont déclarés et vérifiés.** Le paquet Debian déclare
`Depends: abcmidi, fluidsynth, ffmpeg…` et `Recommends: abcm2ps…`
(`packaging/deb/build.sh`), et `jamai doctor` vérifie abc2midi, fluidsynth, lame, ffprobe,
ffmpeg et abcm2ps. Ce qui manquait : le doctor ne disait pas que `listen/` a besoin de ffmpeg.

**F3 — music21 vient du Python par défaut d'eury** (`/opt/anaconda3/bin/python3`, music21
9.9.1), pas d'un environnement propre au MCP MuseScore. `build_score.py` a tourné avec `python3`.

**F4 — Toute l'analyse n'a pas tourné dans le venv d'emotion-render.** Les scripts librosa
et Whisper oui. `jamai-chords-audio.py`, `melody.py`, `build_score.py` et `write_*.py` ont
tourné avec `python3` (anaconda).

**F5 — Le package est installé deux fois sur eury.** Le paquet apt `jamai 0.4.4`
(`/usr/bin`, `/usr/lib/jamai-core`) et des liens de `~/.local/bin` vers le checkout. La
définition d'agent `jamai.md` lance le MCP du checkout, pas celui du paquet.

## 3. Diagnostic de `listen/` : les trois hypothèses

Les trois sont vraies, et elles s'enchaînent.

**F6 — (b) Pas exposés dans le MCP : prouvé.** Les 16 outils de `jamai-mcp` (version
`main`) ne contiennent aucun outil qui lise un enregistrement. `jamai_chords` et
`jamai_midi_notes` lisent un MIDI. Les instructions du serveur ne parlent que d'ABC. Et la
liste `tools:` de `~/.claude/agents/jamai.md` restreint l'agent à ces 16 outils : même
exposé, un outil nouveau serait resté hors de portée d'A1 sans cette liste.

**F7 — (c) L'agent ne les connaît pas : prouvé.** `jamai.md` décrit le MCP comme « render,
chords, tablature, MuseScore, published melodies ». La skill `jamai` du plugin nomme bien
`jamai-chords-audio.py`, `jamai-measure.py` et `jamai-grille.py`, mais A1 ne l'a jamais
chargée (aucun appel Skill dans le transcript, SKILL.md lu une seule fois, plus tard, pour
« legacy »). A1 a trouvé `jamai-chords-audio.py` en listant le dossier de `jamai-on-drop`
pendant qu'il cherchait comment Whisper était appelé (lignes 83–113).

**F8 — (a) Pas assez bons : prouvé pour les deux outils qui comptaient, avec deux défauts.**
Test décisif sur `~/compositions-jamai/monde-immonde-261127/monde-immonde-live.wav` :

| outil | sortie de `main` | sortie de la branche | référence de la session |
|---|---|---|---|
| `jamai-measure.py` durée | **279,98 s** | 139,99 s | 139,99 s (ffprobe) |
| `jamai-measure.py` tempo | **64,6 BPM** | 129,4 BPM, 301 temps | librosa 129,2 BPM, 301 temps |
| `jamai-chords-audio.py` fondamentales, mix | 30 % | 68 % | — |
| `jamai-chords-audio.py` fondamentales, guitare (piste A1) | 38 % | 73 % | beatchroma.py (librosa) 58 % |
| `jamai-chords-audio.py` fondamentales, guitare (`jamai-separe`) | 38 % | 73 % | — |
| tonalité | **ré majeur, « franc »** | mi mineur, deux méthodes d'accord | mi mineur (lead sheet) |
| grille : ancres de mesure d'A1 retrouvées à ±0,15 s | (pas de grille) | 20/35 guitare, 2/35 mix | — |

- Défaut 1, `jamai-measure.py` : il lisait un WAV stéréo avec `wave` comme si c'était du
  mono. Les échantillons entrelacés doublent la durée, divisent le tempo par deux et faussent
  les hauteurs. Son chroma venait de cases de 21,5 Hz, trop larges sous 500 Hz.
- Défaut 2, `jamai-chords-audio.py` : deux gabarits faits des mêmes notes (G6 = Em7,
  Asus4 = Dsus2) recevaient le même score, et l'ordre alphabétique tranchait, faute de basse.
  Erreurs les plus fréquentes sur la guitare : Em→G6 ×33, Asus4→Dsus2 ×10.

Sur la prise, A1 avait donc raison de quitter `jamai-chords-audio.py` après un essai. Il
n'avait aucun moyen de savoir que `jamai-measure.py` aurait été faux aussi.

Limite de la mesure : la « référence » est la grille qu'A1 a retenue après l'écoute, les
images du manche et beatchroma.py. Elle n'est pas une vérité indépendante, et elle penche
vers beatchroma.py. Le cas à vérité connue est la prise de rendu du selftest
(`tests/listen-grid.abc`, stéréo, 120 BPM, mi mineur) : `main` y mesure 75,05 s et 60,1 BPM
pour 37,52 s et 120, et 81 % des fondamentales. La branche : 37,53 s, 120,0 BPM, 63/63 temps
justes, mi mineur.

## 4. Audit outil par outil

Forme : outil → constat → décision → effort. « Fait » veut dire implémenté et testé sur la branche.

| code | outil | constat | décision | effort |
|---|---|---|---|---|
| D1 | `jamai-measure.py` | stéréo lu comme mono, chroma trop grossier, pas de temps | réécrit sur `lib/jamai_audio.py` : ffmpeg, chroma à 1,35 Hz, temps (Ellis 2007), `--temps`, `--json`. Les lignes que lisent les veilleurs de dépôts gardent leur format (écarts < 3 %) | fait, ½ j |
| D2 | `jamai-chords-audio.py` | gabarits égaux départagés par l'alphabet, tonalité fausse | réécrit : basse à part, Viterbi, grille par programmation dynamique avec mesures irrégulières, tonalité deux fois | fait, ½ j |
| D3 | `jamai-grille.py` | son pouls tiré de la voix manquait le temps (0,21/0,42/0,63 s contre 0,464 s) | `--bpm` ajouté. Avec 129,4 : 4/4 en croches, la grille d'A1 | fait, 1 h |
| D4 | `jamai-chords.py`, `jamai-midi.py` | justes, utilisés par A1 pour vérifier son MIDI | inchangés | — |
| D5 | faster-whisper | 7 passes à la main, installé dans un scratchpad | nouvel outil `jamai-paroles.py`, dépendance déclarée, MCP `jamai_lyrics`, méthode des passes dans sa doc | fait, 2 h |
| D6 | Demucs | dépendances assemblées à la main | nouvel outil `jamai-separe.py`, MCP `jamai_separate`, CPU par défaut | fait, 2 h |
| D7 | librosa | emprunté au venv d'emotion-render | pas une dépendance du cœur : ses recettes utiles (temps, chroma basse/aigu) sont portées en numpy et font mieux. Présent dans le venv d'écoute pour `--methode pyin` | fait |
| D8 | basic-pitch | absent, cherché par A1 | retenu pour la mélodie : `jamai-melodie.py`, MCP `jamai_melody`, MIDI pour `jamai-grille.py`. Installé sans TensorFlow | fait, 2 h |
| D9 | CREPE | absent, cherché par A1 | rejeté : une courbe de hauteur seulement, attaques F1 0,43 contre 0,70, 459 s sur CPU, torch en plus (§5) | — |
| D10 | music21 | emprunté, a construit la partition MusicXML | rejeté comme dépendance : son import ABC fusionne les voix et perd les paroles (testé, 9.9.1). La route du package : ABC → `musescore_export` | — |
| D11 | essentia | absent | rejeté : licence AGPL-3.0 dans un package MIT, et ce qu'il apporterait (temps, tonalité, accords) est couvert | — |
| D12 | madmom | absent | rejeté : dernière version 0.16.1 du 2018-11-14, modèles sous CC BY-NC-SA | — |
| D13 | ffmpeg, abcm2ps, abc2midi, fluidsynth | déjà déclarés et vérifiés (F2) | le doctor nomme ffmpeg pour `listen/`, et les bibliothèques optionnelles sous `listen+` | fait |
| D14 | les 9 scripts d'`analyse/outils/` | jetables | promus : `wh.py` → `jamai-paroles.py`, `beatchroma.py`/`win.py` → `jamai-chords-audio.py`, `pitch.py`/`melody.py` → `jamai-melodie.py` (+ `jamai-grille.py`). `build_score.py`, `write_midi.py`, `write_txt.py`, `lyrics_chart.py` restent propres à la chanson : leurs données sont « Monde immonde », pas une méthode | fait |

## 5. Mélodie : basic-pitch ou CREPE

Mesuré sur la ligne de Kimberley de `monde-immonde.abc`, rendue en voix « oohs » (144 notes
connues), CPU, `preuves/melodie-evaluation.txt` :

| méthode | attaques F1 (50 ms) | hauteur juste | calcul |
|---|---|---|---|
| basic-pitch | **0,70** | **0,99** | **2 s** |
| pyin (la méthode de la session) | 0,64 | 0,90 | 39 s |
| CREPE tiny / full (torchcrepe) | 0,38 / 0,43 | 0,96 / 0,95 | 16 s / 459 s |
| les mêmes sous une guitare | ≤ 0,22 | — | — |
| sous une guitare, séparée par `jamai-separe.py` (CPU, 432 s), puis basic-pitch | 0,44 | — | 2 s |
| basic-pitch `--une-voix` (une note à la fois, pour `jamai-grille`) : seule / séparée | 0,55 / 0,31 | — | — |

Demucs apprend sur des voix réelles : sur une voix « oohs » de synthèse, le 0,44 est plutôt
un plancher. La hauteur est presque toujours juste. Le rythme dépend des attaques, et c'est là que pyin
perdait. CREPE ne donne qu'une courbe, comme pyin. D'où D8 et D9, et la règle : séparer
avant de relever (D6).

## 6. Où chaque outil entre dans le package

- **Cœur `listen/`, numpy seulement :** `jamai-measure`, `jamai-chords-audio`, `jamai-grille`,
  `jamai-chords`, `jamai-midi`, sur `lib/jamai_audio.py`. Marche sur toute installation.
- **Écoute optionnelle :** `jamai-separe`, `jamai-paroles`, `jamai-melodie`. Leurs bibliothèques
  vivent dans un seul environnement, `JAMAI_LISTEN_VENV` (réglage nouveau, défaut
  `~/.local/share/jamai/listen-venv`), installé par `jamai listen-setup`. Chaque outil se
  relance de lui-même dans cet environnement (`lib/jamai_extras.py`). Sans lui, il dit quoi
  faire et sort en 3.
- **MCP :** les six outils, préfixés LISTEN et numérotés dans l'ordre de travail.
- **Recette documentée dans le code :** la méthode des passes Whisper (docstring de
  `jamai-paroles.py`), l'ordre de travail (skill `jamai`, instructions du serveur MCP).

## 7. Implémenté, testé

Sur la branche `listen-analyse-261127`, six commits locaux, un par raison :

  - `7c4b9ed` listen: one numpy module hears a recording; measure and chords-audio stand on it
  - `0672dc9` listen: jamai-grille takes the pulse jamai-measure found (--bpm)
  - `12280e3` listen: lyrics, separation and melody, and jamai listen-setup for their libraries
  - `834be54` mcp: six LISTEN tools, and the order of work for an agent
  - `bbb7a06` selftest: the listen tools on a rendered take with known chords
  - `c8fda0f` CHANGELOG and README: what moved, for the documentation agent

| code | quoi | fichiers |
|---|---|---|
| A1 | module d'écoute partagé | `lib/jamai_audio.py`, `lib/jamai_extras.py` |
| A2 | mesure, accords, grille | `listen/jamai-measure.py`, `listen/jamai-chords-audio.py`, `listen/jamai-grille.py` |
| A3 | trois outils optionnels et leur installation | `listen/jamai-separe.py`, `listen/jamai-paroles.py`, `listen/jamai-melodie.py`, `listen/requirements.txt`, `settings`, `bin/jamai`, `install.sh` |
| A4 | six outils MCP, instructions serveur | `mcp/jamai-mcp` |
| A5 | éducation de l'agent dans le package | `claude/jamai/skills/jamai/SKILL.md` |
| A6 | tests | `tests/selftest.sh`, `tests/listen_check.py`, `tests/listen-grid.abc` |
| A7 | notes pour l'agent de documentation | `CHANGELOG.md`, `README.md` (comptes et tableau) |
| A8 | environnement d'écoute créé sur eury, pour la preuve | `~/.local/share/jamai/listen-venv` (4 s, tout venait du cache uv) |
| A9 | définition d'agent ajustée, prête | `jamai.md.apres-fusion` dans ce dossier (§8) |

Preuves d'exécution sur eury, CPU seulement :

- `tests/selftest.sh` (branche) : 130 passés, 7 échoués, 0 sautés. Les 13 contrôles d'écoute et
  de MCP nouveaux passent. Sur `main` : 116 passés, 8 échoués.
- `jamai listen-setup` : « ok: faster-whisper 1.2.1 · demucs 4.1.0 · torch 2.6.0+cu124 ·
  basic-pitch · onnxruntime 1.32.0 · librosa 0.11.0 ».
- `jamai-separe.py` sur la prise : 407 s, `voix.wav` et `accompagnement.wav`. Sur cette piste,
  `jamai-chords-audio.py` trouve 73 % des fondamentales, comme sur la piste GPU d'A1.
- `jamai-paroles.py voix.wav --langue fr` (CPU, large-v3) : 110 s. Les sept premiers vers
  sont mot pour mot ceux de la passe d'A1, et « Aidez-moi à changer ce monde » sort là où la
  passe d'A1 entendait « Et puis moi, j'ai changé ce monde » : deux passes qui diffèrent, ce
  que la méthode des passes attend.
- `jamai-melodie.py --une-voix` sur `voix.wav` : 344 notes (433 sans `--une-voix`), 7 s. Puis
  `jamai-grille.py ligne1.mid --bpm 129.4 --abc` : 4/4 en croches, 82 mesures, ABC accepté
  par abc2midi sans avertissement (`preuves/ligne-voix-separee.abc`). Ce n'est pas une
  partition relue : c'est la preuve que la chaîne du package va de la prise à l'ABC.
- Les chiffres du §3 : `preuves/chiffres-finaux.txt`. `preuves/LISEZMOI.md` dit ce que prouve chaque fichier.

## 8. Ce qui reste suspendu, et pourquoi

Code H = suspendu (« held ») : chaque point attend une décision de Gérico, et rien ne bouge
d'ici là.

**H1 — Fusion, poussée et version.** La branche est locale. Le checkout partagé
`~/salix/repos/jamai-core` est resté sur `main` : le MCP d'A1 et les veilleurs de dépôts
lisent ses fichiers, et le basculer aurait mis le code nouveau en service sans décision.
Pour l'adopter : fusionner `listen-analyse-261127` dans `main`, puis choisir le numéro de
version (une version mineure, 0.5.0, colle à six outils nouveaux). La poussée de `main`
déclenche aussi l'agent de documentation (`~/jamai-docs-pipeline`).

**H2 — `jamai.md`.** La version ajustée est `jamai.md.apres-fusion` dans ce dossier.
L'original est sauvé sous `jamai.md.avant-261127`. Elle ajoute les six outils à la liste
`tools:` (sans quoi A1 ne peut pas les appeler, F6), nomme l'écoute dans la phrase des outils,
et donne l'ordre de travail, la règle du CPU et l'interdiction d'assembler des bibliothèques
dans un scratchpad. Elle n'est pas appliquée : elle nomme des outils que le MCP du checkout ne
sert pas avant H1. Après H1 : `cp jamai.md.apres-fusion ~/.claude/agents/jamai.md`.

**H3 — L'environnement d'écoute d'eury** (`~/.local/share/jamai/listen-venv`) existe. Il
sert dès H1. Sans H1, `rm -rf` le retire sans laisser de trace.

## 9. Risques et points ouverts

**R1 — La grille sur un mix est faible** (2 des 35 ancres). Sur la guitare séparée, 20/35.
La doc de l'outil et du MCP le dit, et la skill demande de séparer d'abord.

**R2 — Un seul enregistrement réel.** Les réglages (lissage 0,2, poids de la basse 0,6) ont
été choisis sur « Monde immonde », avec une référence qui n'est pas une vérité (§3). Le
selftest les vérifie sur une prise à vérité connue, mais une deuxième chanson réelle, relevée
par un musicien, dirait s'ils tiennent.

**R3 — Paroles et accords ne vont pas jusqu'au MusicXML** par la route du package (ABC →
MIDI → MuseScore). La lead sheet d'A1 les avait grâce à music21, construite à la main.
Candidat à évaluer : abc2xml (Willem Vree, LGPL, hors PyPI). Effort estimé : ½ jour pour
évaluer, 1 jour pour l'intégrer à `jamai-musescore`.

**R4 — Le GPU.** A1 a lancé Demucs sur le GPU pendant que le serveur emotion-render
l'occupait (transcript, ligne 281). Les outils nouveaux tournent sur CPU par défaut. `cuda`
exige un argument explicite, et `jamai.md.apres-fusion` dit de ne le passer que sur la
parole de Jerry.

**F9 — Échecs du selftest sans lien avec ce travail, présents sur `main` :**
- 7 contrôles MuseScore : sur eury l'AppImage de MuseScore ne démarre pas sans écran
  (« no Qt platform plugin could be initialized »), le même défaut qui a fait échouer
  `jamai_musescore` pour A1 (transcript, ligne 1625).
- Sur `main` seulement, « no house value in the packaged code » : le fichier non suivi
  `workshop/REGISTRY-outside-mcp.md`, laissé par une autre session dans le checkout partagé,
  contient `/home/gmusic/workspace/…`. Je n'y ai pas touché.

## 10. Comment c'est relié

```
prise (wav, m4a, mp4)
  └─ jamai-separe ──► voix.wav ───────► jamai-paroles   (plusieurs passes)
        │                       └────► jamai-melodie ──► ligne.mid ─┐
        └──────────► accompagnement.wav ─► jamai-chords-audio (accords, grille, tonalité)
  └─ jamai-measure ─► temps, tempo ─────► jamai-chords-audio --temps │
                                   └────► jamai-grille --bpm ◄──────┘ ─► ABC ─► jamai-render, musescore_export
```

L'invariant : un outil d'écoute dit ce qu'il n'entend pas, et ce qu'il affirme a été mesuré
sur une prise réelle. Chaque docstring porte sa mesure, et le selftest retrouve tempo,
accords, grille et tonalité sur une prise de vérité connue à chaque changement.

## 11. Exécution de H1, H2, H3 (2026-11-27, sur l'accord de Gérico)

- **H1 fait.** `28ea194` fusionne `listen-analyse-261127` dans `main` (`--no-ff`), `cdd4ee7`
  passe la version à 0.5.0 aux mêmes six endroits que 0.4.4 et date l'entrée du CHANGELOG.
  `git push origin main` : `4826b74..cdd4ee7`, `main` = `origin/main`. L'agent de
  documentation a reçu la poussée (`hook.log` : 202, `pipeline.log` : « agent step for
  cdd4ee7 (0.5.0) »). Pas d'étiquette ni de release GitHub : le dépôt apt sert encore 0.4.4.
- **H2 fait.** `jamai.md.apres-fusion` copié vers `~/.claude/agents/jamai.md`, après
  vérification que le fichier en place était encore celui sauvé sous `jamai.md.avant-261127`.
  Les six outils LISTEN sont dans `tools:` et dans le texte.
- **H3.** `~/.local/share/jamai/listen-venv` reste. `jamai_doctor` (MCP du checkout) : les
  sept lignes `listen` et `listen+` sont `ok`.
- **Vérifications.** Le MCP du checkout répond `jamai-core 0.5.0`, 22 outils dont les six
  LISTEN, et `jamai_measure` rend 139,99 s, 129,4 BPM, 301 temps sur la prise.
  Selftest sur le checkout `main` : 129 passés, 8 échoués, les 7 MuseScore (F9) et « no house
  value », causé par le seul fichier non suivi `workshop/REGISTRY-outside-mcp.md` (F9).
  Sur une copie propre de `main` (worktree détaché) : 130 passés, 7 échoués (MuseScore).

**F10 — `tests/test_suno.py` écoute sur un port fixe, 41798**, dans la plage des ports
éphémères (32768–60999). Une connexion sortante d'un autre processus vers
`red.tail3b11eb.ts.net` l'occupait pendant un passage : « Address already in use ». Le test
passe une fois le port libre. Défaut présent depuis 0.4.4 (`d102e97`), non corrigé ici.
