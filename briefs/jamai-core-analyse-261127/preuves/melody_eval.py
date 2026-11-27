"""Compare melody transcribers on a rendered melody with known notes.
usage: melody_eval.py <truth.mid> <audio.wav> [label]"""
import sys, time, json, warnings, logging
warnings.filterwarnings("ignore"); logging.disable(logging.WARNING)
import numpy as np, pretty_midi, mir_eval, librosa
truth_mid, wav = sys.argv[1], sys.argv[2]
pm = pretty_midi.PrettyMIDI(truth_mid)
inst = [i for i in pm.instruments if i.program == 53 and not i.is_drum][0]
ref = np.array([[n.start, n.end] for n in inst.notes]); refp = np.array([librosa.midi_to_hz(n.pitch) for n in inst.notes])
y, sr = librosa.load(wav, sr=22050, mono=True)

def segment(t, midi, voiced, min_dur=0.08):
    """f0 frames → notes: split where voicing stops or pitch moves more than 0.6 semitone."""
    notes, cur = [], None
    for ti, m, v in zip(t, midi, voiced):
        if v and np.isfinite(m) and cur and abs(m - np.median(cur['m'][-5:])) < 0.6:
            cur['m'].append(m); cur['e'] = ti
        else:
            if cur and cur['e'] - cur['s'] >= min_dur: notes.append(cur)
            cur = {'s': ti, 'e': ti, 'm': [m]} if (v and np.isfinite(m)) else None
    if cur and cur['e'] - cur['s'] >= min_dur: notes.append(cur)
    return np.array([[n['s'], n['e'] + 0.01] for n in notes]), np.array([librosa.midi_to_hz(np.median(n['m'])) for n in notes])

def score(name, est, estp, secs):
    if len(est) == 0:
        print(f"{name:26s} no notes"); return
    p, r, f, _ = mir_eval.transcription.precision_recall_f1_overlap(ref, refp, est, estp, onset_tolerance=0.05, pitch_tolerance=50, offset_ratio=None)
    p2, r2, f2, _ = mir_eval.transcription.precision_recall_f1_overlap(ref, refp, est, estp, onset_tolerance=0.05, pitch_tolerance=50, offset_ratio=0.2)
    # pitch only: fraction of reference notes whose time overlaps an estimate of the same pitch (rhythm ignored)
    ok = 0
    for (s, e), hz in zip(ref, refp):
        m = (est[:, 0] < e) & (est[:, 1] > s)
        if m.any() and np.min(np.abs(1200*np.log2(estp[m]/hz))) < 50: ok += 1
    print(f"{name:26s} notes {len(est):4d}/{len(ref)}  onset-F1 {f:.2f} (P {p:.2f} R {r:.2f})  onset+offset-F1 {f2:.2f}  pitch-hit {ok/len(ref):.2f}  {secs:5.1f}s")

hop = 256; t0 = time.time()
f0, vf, vp = librosa.pyin(y, fmin=80, fmax=1000, sr=sr, frame_length=2048, hop_length=hop)
t = librosa.frames_to_time(np.arange(len(f0)), sr=sr, hop_length=hop)
est, estp = segment(t, librosa.hz_to_midi(f0), vf); score("pyin (librosa, session)", est, estp, time.time() - t0)

import torch, torchcrepe
torch.set_num_threads(6)
for model in ("tiny", "full"):
    t0 = time.time()
    x = torch.tensor(librosa.resample(y, orig_sr=sr, target_sr=16000))[None]
    pitch, per = torchcrepe.predict(x, 16000, 160, 80, 1000, model, batch_size=512, device="cpu", return_periodicity=True)
    per = torchcrepe.filter.median(per, 3); pitch = torchcrepe.filter.mean(pitch, 3)
    pitch, per = pitch[0].numpy(), per[0].numpy()
    t = np.arange(len(pitch)) * 0.01
    est, estp = segment(t, librosa.hz_to_midi(pitch), per > 0.5); score(f"torchcrepe {model}", est, estp, time.time() - t0)

from basic_pitch.inference import predict
from basic_pitch import ICASSP_2022_MODEL_PATH
import pathlib
onnx = pathlib.Path(ICASSP_2022_MODEL_PATH).parent / "nmp.onnx"
t0 = time.time()
_, midi, events = predict(wav, str(onnx), onset_threshold=0.5, frame_threshold=0.3, minimum_note_length=80, minimum_frequency=80, maximum_frequency=1000, melodia_trick=True)
ev = sorted(events, key=lambda e: e[0])
est = np.array([[e[0], e[1]] for e in ev]); estp = np.array([librosa.midi_to_hz(e[2]) for e in ev])
score("basic-pitch (all notes)", est, estp, time.time() - t0)
# keep the loudest note at each moment: a melody is one note at a time
keep = []
for e in sorted(ev, key=lambda e: -e[3]):
    if not any(k[0] < e[1] and e[0] < k[1] for k in keep): keep.append(e)
keep.sort(key=lambda e: e[0])
score("basic-pitch (top line)", np.array([[e[0], e[1]] for e in keep]), np.array([librosa.midi_to_hz(e[2]) for e in keep]), 0)
