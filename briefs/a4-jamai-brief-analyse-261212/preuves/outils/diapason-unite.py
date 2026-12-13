#!/usr/bin/env python3
"""Preuve V1 : l'unité de librosa.estimate_tuning.

estimate_tuning rend un écart en FRACTION DE CASE. Avec bins_per_octave=36, une
case vaut 33,3 cents, pas 100. Le diapason.py de la session A1 Philippe
multipliait par 100 : son « −20 cents » de la guitare n'est pas en cents.

Ce script accorde un signal de référence à un écart connu, puis compare la
lecture « ×100 avec 36 cases » (celle de la session) à la lecture juste
(12 cases, ×100). Avec un chemin de piste en argument, il mesure aussi la piste.

  python diapason-unite.py [piste.wav ...]
"""
import sys
import numpy as np
import librosa

sr = 22050
t = np.arange(0, 4, 1 / sr)
print("signal de référence (5 notes d'un accord, même écart) :")
for vrai in (-20, 0, +15):
    f = 440 * 2 ** (vrai / 1200)
    y = sum(np.sin(2 * np.pi * f * 2 ** (k / 12) * t) / (i + 1)
            for i, k in enumerate((0, -5, -9, -12, 7)))
    a36 = librosa.estimate_tuning(y=y, sr=sr, bins_per_octave=36)
    a12 = librosa.estimate_tuning(y=y, sr=sr, bins_per_octave=12)
    print(f"  vrai {vrai:+d} c | session (36 cases ×100) {a36 * 100:+.0f} | juste (12 cases ×100) {a12 * 100:+.0f}")

for p in sys.argv[1:]:
    y, _ = librosa.load(p, sr=sr, mono=True, duration=163)
    a36 = librosa.estimate_tuning(y=y, sr=sr, bins_per_octave=36)
    a12 = librosa.estimate_tuning(y=y, sr=sr, bins_per_octave=12)
    print(f"{p.split('/')[-1]} | session (36 cases ×100) {a36 * 100:+.0f} | juste (12 cases ×100) {a12 * 100:+.0f} c")
