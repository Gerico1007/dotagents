import sys, mido
for p in sys.argv[1:]:
    m = mido.MidiFile(p)
    last_off = 0.0; t = 0.0
    per_track_end = []
    for tr in m.tracks:
        tick = 0
        for msg in tr:
            tick += msg.time
        per_track_end.append(tick)
    # absolute seconds via merged iteration
    t = 0.0; last_note = 0.0; meta_end = 0.0
    for msg in m:
        t += msg.time
        if msg.type in ('note_on','note_off'):
            last_note = t
    print(f"{p.split('/')[-1]}: length={m.length:.1f}s last_note_event={last_note:.1f}s tail={m.length-last_note:.1f}s ticks_per_beat={m.ticks_per_beat} track_end_ticks={per_track_end}")
