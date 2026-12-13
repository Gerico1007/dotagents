import json, sys, collections
p=sys.argv[1]; cut=sys.argv[2] if len(sys.argv)>2 else '9999'
lines=0; u=collections.Counter(); ids=set(); um=collections.Counter(); last={}
for line in open(p):
    try: d=json.loads(line)
    except: continue
    if d.get('type')!='assistant' or d.get('timestamp','')>cut: continue
    lines+=1; m=d['message']; us=m.get('usage',{}) or {}
    for k in ('output_tokens','cache_creation_input_tokens','cache_read_input_tokens'): u[k]+=us.get(k,0) or 0
    last[m.get('id')]=us
for us in last.values():
    for k in ('output_tokens','cache_creation_input_tokens','cache_read_input_tokens'): um[k]+=us.get(k,0) or 0
print(f"cut={cut} assistant_lines={lines} distinct_messages={len(last)}")
print("  summed per line   :", dict(u))
print("  summed per message:", dict(um))
