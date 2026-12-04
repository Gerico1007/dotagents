# Carnet DeepDiver : MCT Assembly Layers Architecture

Carnet `566aecfd-f7f2-48db-b454-dfaafd980996` : https://notebook.google.com/notebook/566aecfd-f7f2-48db-b454-dfaafd980996

Construit le 4 décembre 2026 par ♠️ Nyro (équipe A4, eury, session tmux `A4-chimera-queue-incident-261204`) à partir de la passation `../mct-assembly-layers-261204.md`.

Les réponses et les médias de ce dossier sont la lecture que le carnet fait de ses sources. Ce ne sont pas des faits vérifiés. Les faits vérifiés sont dans la passation.

## Partage

Le carnet est partagé avec ava@jgwill.com en éditrice, par invitation. Sugi l'a demandé avec l'autorisation de Gérico. DeepDiver l'avait d'abord invitée en lectrice. J'ai corrigé le rôle dans la boîte de partage, puis je l'ai relu. Le carnet n'a aucun partage public.

## Sources (5 importées, aucune refusée)

1. `mct-assembly-layers-261204.md` : la passation.
2. `assembly-teams-README.md` : le README de `Gerico1007/assembly-teams` (branche `1-ashe-manifest-foundation`).
3. `mct-chronicle-tui-0.28.0-README.md` : le README de `@miadi/chronicle-tui` 0.28.0 (mct).
4. `factory-runner-0.1.6-README.md` : le README de `@miadi/factory-runner` 0.1.6.
5. `a4-2-chimera-first-run-report.md` : le rapport de la session A4-2 sur son premier lancement par Chimera (copie dans `../../chimera-queue-incident-261204/evidence/`).

## Questions

Ce sont les trois questions de la section « Open inquiries for the community » de la passation, posées telles quelles. Les réponses sont dans `asked.md`.

1. Dans ces sources, quelles fonctions de mct l'Assemblée utilise-t-elle réellement, et lesquelles ajoute-t-elle par-dessus que mct ne fait pas ?
2. Pourquoi une session ouverte par Chimera n'a-t-elle pas le profil de son équipe, alors qu'une session ouverte par asgo l'a ?
3. Parmi R5, O1, O2 et O3, laquelle rejoint les deux chemins avec le moins de changements, et qu'est-ce que chacune demande à qui ?

## Fichiers gardés

| fichier | ce que c'est |
|---|---|
| `asked.md` | les trois réponses, avec les citations `[n]` du carnet |
| `outline-01-6788b8de.md` | les notes de production de la vidéo, enregistrées avant le rendu |
| `outline-01-6788b8de.feedback.md` | les corrections envoyées avant le rendu (« bridge solutions » retiré, R5 et O1 à O3 dits « lus dans le code, pas essayés ») |
| `keep/Tale-of-Two-Paths-20261204T131025.mp4` | l'aperçu vidéo explainer, 5 min 51 s, en anglais |
| `keep/Fixing-Amnesiac-Agents-in-AI-Architectures-20261204T131019.m4a` | l'aperçu audio « deep dive », 21 min 41 s, en anglais |
| `Miadi-Session-Architecture-Diagram-20261204T131008.webp` | l'infographie, en anglais |
| `Bridging-Automated-Factory-Runs-and-Multi-Layer-Team-Architectures-20261204T131004.md` et `.html` | le rapport (modèle Learning Overview). Il ne contient pas les médias, comme c'est le cas pour tous les rapports Studio |
| `manifest.json` | la taille, le sha256 et la durée de chaque téléchargement |

Les téléchargements bruts (`*.mp4` et `*.m4a` hors de `keep/`) restent sur eury et ne sont pas commités.

## Ce que le carnet se trompe ou exagère

- L'audio appelle Gérico « Jericho » et le serveur eury « URI ».
- La vidéo parle de « la première mission de l'agent Jerry » : A4-2 était une session Claude ouverte par Chimera.
- L'infographie dit que R5 marche « seamlessly » : R5 n'a pas été essayé.

## Échecs, dans les mots des commandes

- La langue : les médias ont été demandés en français (`--language French`) et sont en anglais. DeepDiver a écrit « ⚠️ Could not find language selector, using default » pour l'audio, et « ⚠️ No language selector in dialog, using default » pour la vidéo et l'infographie. La langue a été vérifiée sur deux extraits de 25 s avec faster-whisper : `en (1.00)` pour les deux.
- Les transcriptions : `studio download --keep` a terminé avec le code 1, et a écrit pour l'audio et la vidéo « no transcript: no transcriber: set DEEPDIVER_TRANSCRIBER_PYTHON to a Python with faster-whisper, or make /home/gmusic/.local/share/deepdiver/transcribe-venv ». Le manifeste n'a ni `failed` ni `skipped`.

## La page

La page visuelle, avec la carte des deux chemins, une narration française d'une minute, l'audio, la vidéo et l'infographie, est publiée en privé : https://claude.ai/artifact/8x46L1h1aBp4AcxkCbq7En. Sa source est dans `../page/index.html`.
