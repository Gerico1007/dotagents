import sys, mido
for p in sys.argv[1:]:
    try:
        m = mido.MidiFile(p)
    except Exception as e:
        print(p, 'unreadable', e); continue
    t=0; ons=[]
    for msg in m:
        t+=msg.time
        if msg.type=='note_on' and msg.velocity>0: ons.append(round(t*1000,1))
    print(f"{p.split('/')[-1]}: note_on={len(ons)} first_onsets_ms={ons[:6]}")
