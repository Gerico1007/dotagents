#!/usr/bin/env bash
# Every number of the audit, from the final code, in one pass. CPU only.
export CUDA_VISIBLE_DEVICES=""
SP=/tmp/claude-1000/-home-gmusic--agents-briefs/0b23696a-65b0-4eb5-a3ae-75d71c7d91ec/scratchpad
L=$HOME/salix/repos/jamai-core.listen-analyse/listen
OLD=$SP/old
W=$HOME/compositions-jamai/monde-immonde-261127/monde-immonde-live.wav
A1STEM=$SP/diag/guitar-mono.wav                  # A1's Demucs stem (GPU), mono
MYSTEM=$SP/e2e/live/accompagnement.wav            # jamai-separe.py (CPU)
FX=$SP/fixture/state/renders/listen-grid/listen-grid.wav
OUT=$SP/final; mkdir -p $OUT; cd $OUT
echo "## 1. jamai-measure, old (main) vs new, on the real take (stereo WAV, 44.1 kHz, 139.99 s)"
python3 $OLD/jamai-measure.py $W > old-measure.txt 2>&1
python3 $L/jamai-measure.py $W --temps beats-live.json --json > new-measure.json
python3 - <<PY
import json, re
o = open("old-measure.txt").read()
dur = re.search(r"durée *: *([\d.]+)", o).group(1); bpm = re.search(r"→ +([\d.]+) BPM", o).group(1)
print(f"   old: duration {dur} s, tempo {bpm} BPM")
n = json.load(open("new-measure.json"))
print(f"   new: duration {n['duration_s']} s, tempo {n['tempo_bpm']} BPM, {len(n['beats'])} beats, key profile {n['key_profile'][0]}")
PY
echo "## 2. chord roots against A1's adjudicated chart (lyrics_chart.CH + bars.json), 1 s windows (old) / beats (new)"
for src in "mix:$W" "A1-stem:$A1STEM" "jamai-separe-stem:$MYSTEM"; do
  name=${src%%:*}; f=${src#*:}
  python3 $OLD/jamai-chords-audio.py $f --fenetre 1.0 > old-ca-$name.txt 2>&1
  python3 $L/jamai-measure.py $f --temps b-$name.json > /dev/null 2>&1
  python3 $L/jamai-chords-audio.py $f --temps b-$name.json --par-temps --json > new-ca-$name.json
  python3 -c "import json; json.dump(json.load(open('new-ca-$name.json'))['per_unit'], open('pu-$name.json','w'))"
  echo "   $name old: $(python3 $SP/tools/score_chords.py old-ca-$name.txt ca | head -1)  key: $(grep -A1 'Krumhansl' old-ca-$name.txt | tail -1 | xargs)"
  echo "   $name new: $(python3 $SP/tools/score_chords.py pu-$name.json json | head -1)  key: $(python3 -c "import json; d=json.load(open('new-ca-$name.json')); print(d['key_krumhansl'][0][0], '/', d['key_from_chords'][0][0])")"
  python3 - $name <<'PY'
import json, sys, numpy as np
n = sys.argv[1]; d = json.load(open(f"new-ca-{n}.json"))
lines = np.array([g["t"] for g in d["grid"]])
anch = [10.11,14.12,17.93,21.90,25.80,30.07,33.88,37.49,41.20,45.00,48.80,52.56,56.42,60.17,63.81,67.64,71.23,74.85,78.72,82.43,86.45,90.20,93.60,97.10,100.65,104.35,108.00,111.85,115.50,119.21,122.94,126.45,130.40,134.10,137.70]
dist = np.array([np.min(np.abs(lines - t)) for t in anch])
print(f"   {n} grid: {len(lines)} bars, A1 anchors on a bar line ±0.15 s: {int(np.sum(dist < 0.15))}/35")
PY
done
python3 $SP/tools/score_chords.py $HOME/compositions-jamai/monde-immonde-261127/analyse/accords-par-temps.txt bc | head -1 | sed 's/^/   session beatchroma (librosa) on A1 stem: /'
echo "## 3. the selftest fixture (stereo render, 120 BPM, E minor, 16 known bars), old vs new"
python3 $OLD/jamai-measure.py $FX > old-fx.txt 2>&1; echo "   old measure: $(grep -E 'durée' old-fx.txt | xargs) · $(grep -E '→ +[0-9.]+ BPM' old-fx.txt | xargs)"
python3 $L/jamai-measure.py $FX --json | python3 -c "import json,sys; d=json.load(sys.stdin); print('   new measure: duration', d['duration_s'], 's · tempo', d['tempo_bpm'])"
python3 $OLD/jamai-chords-audio.py $FX --fenetre 0.5 > old-fx-ca.txt 2>&1
python3 - <<'PY'
import re
grid = "Em Em B7 B7 Em Em B7 B7 G G A A G G B7 B7".split()
N = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
root = lambda c: N.index(c[:2] if len(c) > 1 and c[1] == '#' else c[0])
ok = tot = 0
for l in open("old-fx-ca.txt"):
    m = re.match(r"^\s*([\d.]+)s\s+(\S+)\s+[\d.]", l)
    if not m: continue
    bar = int((float(m.group(1)) + 0.25) // 2.0)
    if bar >= 16: continue
    tot += 1; ok += root(m.group(2)) == root(grid[bar])
print(f"   old chords-audio: {ok}/{tot} windows on the right root ({100*ok/tot:.0f} %)")
PY
python3 $L/jamai-chords-audio.py $FX --par-temps --json > new-fx-ca.json; python3 $HOME/salix/repos/jamai-core.listen-analyse/tests/listen_check.py roots new-fx-ca.json 0 | sed 's/^/   new chords-audio: /'
grep -A1 "Krumhansl" old-fx-ca.txt | tail -1 | sed 's/^ */   old key: /'; python3 -c "import json; d=json.load(open('new-fx-ca.json')); print('   new key:', d['key_krumhansl'][0][0], '/', d['key_from_chords'][0][0])"
