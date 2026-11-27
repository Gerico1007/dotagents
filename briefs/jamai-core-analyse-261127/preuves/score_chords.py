"""Score a chord timeline against A1's adjudicated chart (lyrics_chart.CH + bars.json).
usage: score_chords.py <timeline.txt> <format: ca|bc|json>  [analyse_dir]
  ca   = jamai-chords-audio text output (temps label force ...)
  bc   = session beatchroma output (time label (second +m) bass=X)
  json = list of {"t":..,"chord":..}
Prints root accuracy and root+quality accuracy over bars 1..70 (10.1 s to ~137.7 s)."""
import json, re, sys, os, importlib.util
A = sys.argv[3] if len(sys.argv) > 3 else os.path.expanduser('~/compositions-jamai/monde-immonde-261127/analyse')
spec = importlib.util.spec_from_file_location('lc', os.path.join(A, 'outils', 'lyrics_chart.py'))
lc = importlib.util.module_from_spec(spec); spec.loader.exec_module(lc)
bars = {int(k): v for k, v in json.load(open(os.path.join(A, 'bars.json'))).items()}
N = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
def parse(lbl):
    m = re.match(r'^([A-G]#?)(.*)$', lbl or '')
    if not m: return None, None
    root, q = N.index(m.group(1)), m.group(2)
    minor = q.startswith('m') and not q.startswith('maj')
    return root, ('min' if minor else 'maj')
def ref_at(t):
    b = max([k for k in bars if bars[k] <= t] or [0])
    if b < 1 or b > 70: return None
    beat = 1 + 4 * (t - bars[b]) / (bars[b + 1] - bars[b])
    cur = None
    for bt, c in lc.CH.get(b, [(1, 'Em')]):
        if bt <= beat: cur = c
    return cur
rows = []
fmt = sys.argv[2]
for line in open(sys.argv[1]):
    if fmt == 'ca':
        m = re.match(r'^\s*([\d.]+)s\s+(\S+)\s+([\d.]+)', line)
        if m: rows.append((float(m.group(1)) + 0.5, m.group(2), float(m.group(3))))
    elif fmt == 'bc':
        m = re.match(r'^\s*([\d.]+)\s+(\S+)', line)
        if m: rows.append((float(m.group(1)) + 0.23, m.group(2), None))
if fmt == 'json':
    for r in json.load(open(sys.argv[1])):
        rows.append((r['t'] + r.get('d', 0) / 2, r['chord'], r.get('force')))
tot = okr = okq = 0; confusion = {}
for t, lbl, f in rows:
    ref = ref_at(t)
    if ref is None: continue
    tot += 1
    rr, rq = parse(ref); pr, pq = parse(lbl)
    if pr == rr: okr += 1
    if pr == rr and pq == rq: okq += 1
    if pr != rr: confusion[(ref, lbl)] = confusion.get((ref, lbl), 0) + 1
print(f"windows scored {tot} · root right {okr} ({100*okr/max(tot,1):.0f} %) · root+quality right {okq} ({100*okq/max(tot,1):.0f} %)")
print("most frequent root errors: " + ", ".join(f"{a}→{b}×{n}" for (a, b), n in sorted(confusion.items(), key=lambda x: -x[1])[:6]))
