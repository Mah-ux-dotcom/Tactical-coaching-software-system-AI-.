import re,json
from raw import fn
def S(y): return f"{y-1}–{'2000' if y==2000 else str(y)[2:]}"
def link(x):
    m=re.search(r'\[\[([^\]|]+)(?:\|([^\]]+))?\]\]',x); return (m.group(1).strip(),(m.group(2) or m.group(1)).strip()) if m else None
def lineups(x):
    out=[]
    i=x.find('Details'); 
    i=max(0,x.find("|GK",i)-5); y=x[i:]
    cur=None
    for ln in y.split('\n'):
        m=re.match(r"\|\s*([A-Z]{2,3}|SW|[A-Z]/[A-Z])\s*\|\|\s*'*\s*(\d*|–|-)\s*'*\s*\|\|(.*)",ln)
        if m:
            c=m.group(1)
            l=link(re.sub(r'\{\{flag.*?\}\}|\{\{#invoke:flag.*?\}\}','',m.group(3)))
            if not l: 
                nm=re.sub(r'\{\{.*?\}\}|\|\|.*|\(.*','',m.group(3)).strip(); l=(None,nm)
            if c=='GK' and (cur is None or cur.get('done')): cur={'xi':[],'done':False}; out.append(cur)
            if cur is not None and len(cur['xi'])<11 and not cur['done']: cur['xi'].append([c,l[1],l[0]])
            continue
        if re.search('Substitut|Manager|Head coach|Trainer|Coach',ln) and cur is not None: cur['done']=True; cur['mg']=cur.get('mg',None) if cur.get('mg') else ('next' if re.search('Manager|oach|Trainer',ln) else None)
        if cur is not None and cur.get('mg')=='next' and not re.search("'''",ln):
            l=link(re.sub(r'\{\{flag.*?\}\}','',ln)); 
            if l: cur['mg']=l
    return [o for o in out if len(o['xi'])>=8]
if __name__=='__main__':
    R={}
    for y in range(1956,2027):
        s=S(y); ec='European Cup' if y<=1992 else 'UEFA Champions League'
        f=open(fn(f'{y} {ec} final')).read(); se=open(fn(f'{s} {ec}')).read()
        t=[re.search(r'\|\s*team'+k+r'\s*=(.*)',f[f.find('Details'):]) for k in '12']; fin=[link(m.group(1)) if m else None for m in t]
        L=lineups(f)
        src=se
        try: src=open(fn(f'{s} {ec} knockout '+('phase' if y>=2010 else 'stage'))).read()+se
        except OSError: pass
        semis=[]
        for m in re.finditer(r'=+\s*Semi-?finals?\s*=+',src):
            seg=src[m.end():m.end()+9000]; seg=seg.split('Final=')[0]
            for z in re.finditer(r'\|\s*team[12]\s*=(.*)',seg):
                l=link(z.group(1)); 
                if l and l[0] not in [q[0] for q in semis]: semis.append(l)
            if len(semis)<4:
                for z in re.finditer(r'(?:TwoLegResult|TLS)[^\n]*',seg):
                    for l in re.findall(r'\[\[([^\]|#]+)(?:\|([^\]]+))?\]\]',z.group(0)):
                        if l[0] not in [q[0] for q in semis]: semis.append((l[0],l[1] or l[0]))
            if len(semis)>=4: break
        R[y]=dict(final=fin,xi=L,semis=semis)
        ok=len(L)==2 and all(len(q['xi'])==11 for q in L) and len(semis)==4
        print(y,'ok ' if ok else 'BAD',[q and q[1] for q in fin],[len(q['xi']) for q in L],[q.get('mg') and q['mg'][1] for q in L],'| SF',[q[1] for q in semis])
    json.dump(R,open('ec.json','w'),ensure_ascii=False)
