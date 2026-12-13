import json, sys, collections, datetime as dt
p=sys.argv[1]; cut=sys.argv[2]
T=lambda s: dt.datetime.fromisoformat(s.replace('Z','+00:00'))
use={}; res={}; order=[]
rows=[json.loads(l) for l in open(p)]
rows=[d for d in rows if d.get('timestamp') and d['timestamp']<=cut]
for d in rows:
    if d.get('type')=='assistant':
        for c in d['message']['content']:
            if c.get('type')=='tool_use':
                use[c['id']]=(T(d['timestamp']), c['name'], json.dumps(c.get('input'),ensure_ascii=False))
    if d.get('type')=='user' and isinstance(d['message'].get('content'),list):
        for c in d['message']['content']:
            if c.get('type')=='tool_result':
                res[c['tool_use_id']]=T(d['timestamp'])
tool_t=collections.Counter(); n=collections.Counter(); long=[]
for k,(t0,name,inp) in use.items():
    if k in res:
        s=(res[k]-t0).total_seconds(); tool_t[name]+=s; n[name]+=1
        if s>45: long.append((round(s),name,inp[:130]))
start=T(rows[0]['timestamp']); end=T(rows[-1]['timestamp'])
wall=(end-start).total_seconds()
# tool intervals union (parallel calls)
iv=sorted((use[k][0],res[k]) for k in use if k in res)
tot=0; cs=ce=None
for a,b in iv:
    if cs is None: cs,ce=a,b
    elif a<=ce: ce=max(ce,b)
    else: tot+=(ce-cs).total_seconds(); cs,ce=a,b
if cs: tot+=(ce-cs).total_seconds()
print(f"wall {wall/60:.1f} min ; tools running (union) {tot/60:.1f} min ; model+harness {(wall-tot)/60:.1f} min")
for name,s in tool_t.most_common(): print(f"  {name:32s} calls={n[name]:3d} time={s/60:5.1f} min")
print("calls over 45 s:")
for x in sorted(long,reverse=True): print("  ",x)
