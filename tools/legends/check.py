import verify,json,os,collections
from raw import fn
miss=set()
def g(t,*a):
    if os.path.exists(fn(t)): return open(fn(t)).read()
    miss.add(t); return None
verify.get=g
T=json.load(open('teams0.json'));C=collections.Counter();bad=[];out={};pend=0
for i,t in enumerate(T):
    if t['src']=='final': continue
    for q in t['xi']:
        n=len(miss); k,title=verify.resolve(q[1],t['c'],t['y']); out[f"{t['y']}|{t['c']}|{q[1]}"]=[k,title]
        if k!=2 and len(miss)>n: pend+=1
        C[k]+=1
        if k!=2: bad.append((t['y'],t['c'],q[1],k))
print(C,'still need pages:',pend); json.dump(out,open('vcache.json','w'),ensure_ascii=False); json.dump(bad,open('bad.json','w'),ensure_ascii=False)

