import sys, numpy as np, soundfile as sf
for p in sys.argv[1:]:
    x, sr = sf.read(p, always_2d=True)
    a = np.abs(x).max(axis=1)
    thr = 10**(-60/20)
    idx = np.nonzero(a > thr)[0]
    last = idx[-1]/sr if len(idx) else 0
    dur = len(a)/sr
    print(f"{p.split('/')[-1]}: duration={dur:.1f}s last_sound(>-60dBFS)={last:.1f}s silent_tail={dur-last:.1f}s")
