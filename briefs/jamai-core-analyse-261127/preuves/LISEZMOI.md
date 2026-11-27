# Preuves de l'audit du 2026-11-27

| fichier | ce qu'il prouve |
|---|---|
| `chiffres-finaux.txt` | §3 du rapport : ancien et nouveau `jamai-measure` / `jamai-chords-audio` sur la prise réelle, la piste guitare d'A1, celle de `jamai-separe`, et la prise du selftest |
| `final.sh` | le script qui a produit `chiffres-finaux.txt`. Il relit des fichiers du scratchpad de la session A4 (pistes converties en mono, rendu du selftest) : il se relance tant que ce scratchpad existe |
| `score_chords.py` | la notation contre la grille retenue par A1 (`analyse/outils/lyrics_chart.py` et `analyse/bars.json`) |
| `melody_eval.py`, `melodie-evaluation.txt` | §5 : pyin, CREPE et basic-pitch sur 144 notes connues, seules et sous une guitare (mir_eval, attaque à 50 ms, hauteur à 50 cents) |
| `paroles-jamai-paroles-cpu.txt` | `jamai-paroles.py --langue fr` sur la voix séparée par `jamai-separe.py`, CPU, 110 s |
| `grille-voix-separee-bpm129.txt`, `ligne-voix-separee.abc` | `jamai-melodie.py --une-voix` puis `jamai-grille.py --bpm 129.4 --abc` sur la voix séparée |
