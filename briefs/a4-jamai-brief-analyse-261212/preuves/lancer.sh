#!/usr/bin/env bash
# lancer.sh — les tests de preuve de l'analyse A4 (2026-12-12), un par proposition.
#
# Chaque test décrit l'état VOULU après la correction. Le 2026-12-12, sur eury, ils échouent
# tous sauf T4b : c'est la preuve que le défaut existe. Une correction est prouvée quand son
# test passe, sans qu'un autre test de ce fichier ou de tests/selftest.sh ne casse.
#
# Il n'écrit que dans un dossier temporaire, effacé à la fin. Il lit le dossier de JamAI sans
# le modifier. Pour tester une branche de jamai-core au lieu du paquet installé :
#   JAMAI_CORE=~/salix/repos/jamai-core.garde-ecrit ./lancer.sh
set -u
ici="$(cd "$(dirname "$0")" && pwd)"
CORE="${JAMAI_CORE:-/usr/lib/jamai-core}"
PY="${JAMAI_LISTEN_VENV:-$HOME/.local/share/jamai/listen-venv}/bin/python"
A1="${A1_DOSSIER:-$HOME/compositions-jamai/a1-philippe-guitare-voix-261211}"
MCP_CHECKOUT="${MCP_CHECKOUT:-$HOME/salix/repos/jamai-core}"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
pass=0; fail=0
res(){ if [ "$1" = ok ]; then pass=$((pass+1)); printf 'PASS  %-4s %s\n' "$2" "$3"; else fail=$((fail+1)); printf 'FAIL  %-4s %s\n' "$2" "$3"; fi; }
render(){ "$CORE/render/jamai-render" --out "$tmp/$2" --name "$2" "$1" > "$tmp/$2.out" 2>&1; }
silent_tail(){ "$PY" "$ici/outils/queue-wav.py" "$1" | sed -E 's/.*silent_tail=([0-9.]+)s.*/\1/'; }
le(){ awk -v a="$1" -v b="$2" 'BEGIN{exit !(a<=b)}'; }

echo "jamai-core testé : $CORE"

# T1 · L1 · jamai_tab lit l'armure, l'octave de clef=treble-8, et ignore les nuances
want="52 54 55 57 59 60 62 64"
got="$(python3 "$CORE/render/jamai-tab.py" "$ici/abc/l1-tablature-em-treble8.abc" --voix 1 --out "$tmp/t1.png" 2>&1 \
       | sed -nE 's/^ +midi +([0-9]+).*/\1/p' | tr '\n' ' ' | sed 's/ $//')"
[ "$got" = "$want" ] && res ok T1 "hauteurs $got" || res ko T1 "voulu [$want], obtenu [$got]"

# T2 · L2 · pas de silence après la dernière note (tempo en ligne, deux voix)
render "$ici/abc/l2-tempo-en-ligne-deux-voix.abc" t2
s="$(silent_tail "$tmp/t2/t2.wav")"; le "$s" 1.5 && res ok T2 "silence final $s s" || res ko T2 "silence final $s s (voulu ≤ 1,5 s)"

# T3 · L2 · les deux pièces de la session A1, rendues à nouveau (lecture seule du dossier A1)
for f in philippe-261211-releve philippe-261211-harmonisation-douce; do
  render "$A1/$f.abc" "$f"
  s="$(silent_tail "$tmp/$f/$f.wav")"
  le "$s" 1.5 && res ok T3 "$f : silence final $s s" || res ko T3 "$f : silence final $s s (voulu ≤ 1,5 s)"
done

# T4 · L3 · une ligne vide après l'en-tête : corrigée ET dite
render "$ici/abc/l3-ligne-vide-apres-entete.abc" t4
n="$("$PY" "$ici/outils/attaques-midi.py" "$tmp/t4/t4.mid" | sed -E 's/.*note_on=([0-9]+).*/\1/')"
[ "$n" = 4 ] && res ok T4a "4 notes rendues" || res ko T4a "$n notes rendues (voulu 4)"
grep -Eiq '^(fixed|corrig)' "$tmp/t4.out" && res ok T4b "la correction est dite" \
  || res ko T4b "aucune ligne « fixed »/« corrigé » dans la sortie de jamai-render"

# T5 · L3 · les notes d'un accord écrit démarrent ensemble (chordattack 0 par défaut)
render "$ici/abc/l3-accord-sans-chordattack.abc" t5
on="$("$PY" "$ici/outils/attaques-midi.py" "$tmp/t5/t5.mid" | sed -E 's/.*first_onsets_ms=\[(.*)\]/\1/')"
uniq_on="$(echo "$on" | tr -d ' ' | tr ',' '\n' | sort -u | wc -l)"
[ "$uniq_on" = 1 ] && res ok T5 "attaques [$on] ms" || res ko T5 "attaques [$on] ms (voulu : une seule valeur)"

# T6 · L4a · jamai_melody rend l'écart en cents de chaque note (signal de référence à +15 c)
"$PY" - "$tmp/t6.wav" <<'EOF' >/dev/null 2>&1
import sys, numpy as np, soundfile as sf
sr = 22050; y = []
for midi in (60, 59, 57, 55):
    f = 440 * 2 ** ((midi - 69 + 0.15) / 12); t = np.arange(0, 0.8, 1 / sr)
    y.append(0.4 * np.sin(2 * np.pi * f * t) * np.hanning(len(t)) ** 0.2)
sf.write(sys.argv[1], np.concatenate(y), sr)
EOF
"$PY" "$CORE/listen/jamai-melodie.py" "$tmp/t6.wav" --methode pyin --une-voix --json "$tmp/t6.json" >/dev/null 2>&1
c="$("$PY" - "$tmp/t6.json" <<'EOF' 2>/dev/null
import json, sys
d = json.load(open(sys.argv[1])); notes = d.get('notes', d) if isinstance(d, dict) else d
cs = [n.get('cents') for n in notes if isinstance(n, dict)]
print(' '.join('none' if x is None else f'{x:+.0f}' for x in cs) or 'none')
EOF
)"
echo "$c" | awk '{ok=NF>0; for(i=1;i<=NF;i++){ if($i=="none"){ok=0} else { v=$i+0; if(v<12||v>18) ok=0 } } exit !ok}' \
  && res ok T6 "cents par note : $c" || res ko T6 "cents par note : ${c:-none} (voulu +15 ± 3 sur chaque note)"

# T7 · L4b · jamai_lyrics accepte une fenêtre (début, fin), comme jamai_melody et jamai_chords_audio
"$PY" "$CORE/listen/jamai-paroles.py" --help 2>&1 | grep -q -- '--debut' \
  && res ok T7 "--debut présent" || res ko T7 "jamai-paroles.py n'a pas --debut/--fin"

# T8 · coût · le GPU d'eury répond au venv d'écoute
g="$("$PY" -c 'import torch; print(torch.cuda.is_available())' 2>/dev/null | tail -1)"
[ "$g" = True ] && res ok T8 "CUDA disponible" || res ko T8 "CUDA indisponible ($(nvidia-smi -L 2>&1 | head -1))"

# T9 · structure · la branche de garde est sur origin/main, et le serveur MCP tourne sur origin/main
if git -C "$MCP_CHECKOUT" merge-base --is-ancestor 4b4d4b4 origin/main 2>/dev/null; then g1=oui; else g1=non; fi
h="$(git -C "$MCP_CHECKOUT" rev-parse --short HEAD 2>/dev/null)"; m="$(git -C "$MCP_CHECKOUT" rev-parse --short origin/main 2>/dev/null)"
[ "$g1" = oui ] && [ "$h" = "$m" ] && res ok T9 "garde sur main, MCP sur $h" \
  || res ko T9 "garde 4b4d4b4 sur origin/main : $g1 ; checkout MCP sur $h, origin/main $m"

echo "réussis $pass · échecs $fail"
