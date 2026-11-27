# Inventaire — outils d'analyse utilisés pour « Monde immonde » (2026-11-27)

Vérifié sur eury : transcript de la session A1-monde-immonde-261127, repo `~/salix/repos/jamai-core`, scratchpad de la session, dossier `analyse/` du projet.

## 1. Ce qui fait partie de JamAI Core

### Le MCP jamai (16 outils, binaire `~/salix/repos/jamai-core/mcp/jamai-mcp`)
jamai_doctor, jamai_config, jamai_render, jamai_midi_notes, jamai_chords, jamai_tab, jamai_publish_melody, jamai_legacy_list, jamai_musescore, musescore_live_status, musescore_get_score, musescore_live, musescore_export, musescore_video, jamai_list_melodies, jamai_events.

Utilisés pour de vrai sur cette mission : jamai_publish_melody (publication Legacy), jamai_legacy_list, musescore_export (PDF de la partition), jamai_render (rendu ABC → mp3 publié), + doctor/config/list en soutien.

### Le module `listen/` du package (analyse maison, numpy/scipy)
- `jamai-measure.py` — structure, tempo, hauteurs, timbre. Son en-tête dit : « Pas de librosa sur cette machine — tout à la main avec numpy/scipy. »
- `jamai-chords-audio.py` — accords et tonalité depuis un enregistrement (chroma).
- `jamai-chords.py` — accords temps par temps depuis un MIDI.
- `jamai-grille.py` — choisir la grille AVANT d'écrire la partition (règle de Gérico, 2026-09-07).
- `jamai-midi.py` — parseur MIDI note à note (mido absent, parseur maison).

⚠️ Constat : aucune trace d'exécution de ces scripts dans le transcript de la session. JamAI les a lus/explorés, puis a écrit ses propres scripts librosa. Ils existent dans le package, mais l'agent ne s'en est pas servi pour l'analyse audio.

### Le reste du package
Modules `render/`, `publish/`, `musescore/`, `broadcast/`, `moments/`, `workshop/`, `suno/` (suno intégré au package, mais 0 crédit dépensé sur cette mission). La définition d'agent `~/.claude/agents/jamai.md` + le lanceur asgo/gmtermux Legacy complètent le dispositif.

## 2. Ce qui ne fait PAS partie du package (emprunté ou improvisé)

| Outil | Rôle dans l'analyse | D'où il vient |
|---|---|---|
| faster-whisper 1.2.1 + Whisper large-v3 | Transcription des paroles FR (7 passes) | Installé à la volée par JamAI : `pip install --target <scratchpad>/pylib --no-deps` |
| Demucs 4.1.0 | Séparation voix / guitare | Idem, dépendances assemblées à la main (dora-search, julius, openunmix, sphn, lameenc…) |
| librosa | pyin (ligne vocale), beat tracking (~128 BPM), chroma (accords) | Emprunté au venv d'assembly-emotion-render — en fait, TOUTE l'analyse a roulé sur le python de ce venv-là |
| music21 | Construction de la partition (MusicXML, MIDI) | Emprunté à l'anaconda `/opt/anaconda3` du MCP MuseScore |
| ffmpeg, abcm2ps, abc2midi, fluidsynth | Extraction audio, rendu ABC, audio | Binaires système d'eury — le package s'appuie dessus sans les fournir ni les déclarer |
| 9 scripts jetables (`analyse/outils/`) | wh.py, beatchroma.py, pitch.py, melody.py, lyrics_chart.py, build_score.py, write_midi.py, write_txt.py, win.py | Écrits pour l'occasion dans le scratchpad — non réutilisables, non sauvés dans le package |

### Outils que JamAI a cherchés et n'a PAS trouvés sur la machine
basic-pitch, CREPE, essentia, madmom (sa propre ronde de vérification, dans le transcript). basic-pitch / CREPE = transcription mélodique automatique nettement plus fidèle que pyin — leur absence explique en partie le rythme médiocre et la fidélité moyenne du relevé.

## 3. Candidats à ajouter au package (pour les prochaines analyses)

1. **Transcription de paroles** : faster-whisper (modèle large-v3) comme outil `listen/` officiel.
2. **Séparation de sources** : Demucs, déclaré et installé avec le package au lieu d'un pip improvisé.
3. **Transcription mélodique** : basic-pitch ou CREPE, pour remplacer/compléter pyin.
4. **librosa** comme dépendance déclarée de `listen/` — ou y porter ses recettes (chroma, beat, pyin) pour que les scripts maison deviennent des outils.
5. **music21** déclaré pour l'export partition (MusicXML/MIDI), au lieu de l'emprunt anaconda.
6. **Sauver les recettes** : les scripts d'`analyse/outils/` qui ont fait leurs preuves devraient être promus dans `listen/` (wh, beatchroma, pitch, build_score), pas laissés dans un scratchpad.
7. **Câbler `listen/` dans les réflexes de l'agent** : les outils existants (measure, chords-audio, grille) n'ont pas été exécutés — soit l'agent ne les connaît pas assez, soit librosa les rend redondants; trancher en connaissance de cause.
