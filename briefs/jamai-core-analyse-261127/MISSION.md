# MISSION — Audit JamAI Core et intégration des outils d'analyse

**Pour :** Nyro (A4) — session A4-jamai-core-analyse-261127
**Donnée par :** Gérico, via Sugi, le 2026-11-27
**Fichier joint (inventaire de Sugi, vérifié) :** `~/.agents/briefs/jamai-core-analyse-261127/inventaire-outils-analyse-jamai.md` — lis-le au complet avant de commencer.
**Ce fichier de mission :** `~/.agents/briefs/jamai-core-analyse-261127/MISSION.md`

---

Mission : audit du package JamAI Core et intégration des outils d'analyse — à partir de l'inventaire de Sugi (fichier joint, vérifié sur la session A1-monde-immonde-261127).

Contexte : le 2026-11-27, JamAI (A1) a extrait la partition complète de « Monde immonde » depuis une vidéo live. Résultat utile mais imparfait (rythme médiocre, fidélité moyenne). L'inventaire montre que l'analyse s'est faite presque entièrement HORS package : faster-whisper et Demucs installés à la volée dans un scratchpad, librosa emprunté au venv d'emotion-render, music21 emprunté à l'anaconda de MuseScore, binaires système non déclarés, 9 scripts jetables — pendant que le module listen/ du package (jamai-measure, jamai-chords-audio, jamai-chords, jamai-grille, jamai-midi) n'a pas été exécuté du tout. JamAI a aussi cherché basic-pitch, CREPE, essentia, madmom sans les trouver.

Ton travail, dans le repo du package (~/salix/repos/jamai-core — vérifie toi-même où et comment le package est publié, VERSION, dist/, l'inventaire peut contenir des erreurs) :

1. AUDIT : pour chaque outil de l'inventaire (dans le package / hors package / cherché-mais-absent), statue : intégré où, comment, ou rejeté — et pourquoi. Forme : outil → constat → décision → effort estimé.
2. DIAGNOSTIC listen/ : pourquoi les outils listen/ n'ont-ils pas été utilisés par A1 ? Hypothèses à trancher AVEC PREUVES : (a) pas assez bons / dépassés face à librosa, (b) pas exposés ou mal décrits dans le MCP, (c) l'agent ne les connaît pas assez (définition jamai.md, descriptions d'outils). Test décisif : roule jamai-measure et jamai-chords-audio sur l'enregistrement réel (~/compositions-jamai/monde-immonde-261127/monde-immonde-live.wav) et compare leurs sorties à celles des scripts de la session (dossier analyse/ : accords-chroma, tempo ≈128, grille) — qualité, écarts, verdict outil par outil.
3. INTÉGRATION : décide où chaque outil utile entre dans le package (dépendance déclarée ? nouvel outil listen/ ? nouvel outil MCP ? simple recette documentée dans le code ?) pour : faster-whisper (paroles), Demucs (séparation), librosa, music21 (export), basic-pitch ou CREPE (mélodie — évalue lequel, ou les deux en option), binaires système (ffmpeg, abcm2ps, abc2midi, fluidsynth — les déclarer/vérifier dans jamai_doctor ?).
4. IMPLÉMENTATION : implémente ce qui doit l'être et mets à jour ce qui doit l'être, dans le repo, avec les tests du package verts. Comprend aussi l'éducation de l'agent : descriptions d'outils MCP et définition jamai.md ajustées pour qu'A1 utilise adéquatement les outils du package la prochaine fois (si le diagnostic montre que c'est le problème). Promouvoir dans listen/ les recettes des scripts d'analyse qui ont fait leurs preuves (wh.py, beatchroma.py, pitch.py, build_score.py dans le dossier analyse/ du projet) plutôt que les laisser mourir dans un scratchpad.
5. LIVRABLES : (i) un rapport d'audit dans le repo ou ~/.agents/briefs (décisions + preuves du diagnostic + ce qui a été implémenté/ mis à jour / rejeté et pourquoi); (ii) le code implémenté et testé. PAS de documentation publique/site : un agent hebdomadaire régénère la documentation — laisse-lui des notes de changements claires dans le repo (changelog/notes) pour qu'il les ramasse, mais ne fais pas son travail. PAS de publication de nouvelle version du package sans le mot de Gérico : implémente, teste, commite localement si c'est l'usage du repo, et arrête avant le release.

Travaille de façon autonome. Aucun crédit Suno. Ne touche pas au serveur emotion-render (il est fermé en ce moment à la demande de Gérico, GPU réservé) : si tu as besoin de son venv pour comparer librosa, lis-le sans le relancer comme service.
