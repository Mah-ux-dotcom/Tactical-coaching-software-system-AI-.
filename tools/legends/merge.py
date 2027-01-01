import json,re
from parse import lineups,link,S
from raw import fn
import pathlib; D=str(pathlib.Path(__file__).resolve().parents[2])+'/data/legends/'
R=json.load(open('ec.json')); T=[]
def xi(s): 
    return [[x.split(' ',1)[0],x.split(' ',1)[1],None] for x in s.split(';')]
def std(n): return {'Internazionale':'Inter Milan','Hamburg':'Hamburger SV','Bayern Münich':'Bayern Munich','Partizan':'Partizan Belgrade'}.get(n,n)
fix={1986:['Barcelona','Steaua București'],1991:['Red Star Belgrade','Marseille']}
SF={1992:['Red Star Belgrade','Sparta Prague'],1993:['Rangers','IFK Göteborg'],1994:['Monaco','Porto'],1995:['Bayern Munich','Paris Saint-Germain'],1996:['Panathinaikos','Nantes'],1997:['Manchester United','Ajax'],1998:['Monaco','Borussia Dortmund'],1999:['Juventus','Dynamo Kyiv'],2000:['Bayern Munich','Barcelona'],2001:['Real Madrid','Leeds United'],2002:['Manchester United','Barcelona'],2003:['Real Madrid','Inter Milan']}
semis={}
for l in open(D+'semis.txt'):
    if l[0]!='#': y,c,p=l.rstrip('\n').split('|'); semis[(int(y),c)]=p
for y in range(1956,2027):
    r=R[str(y)]; ec='European Cup' if y<=1992 else 'UEFA Champions League'
    f=open(fn(f'{y} {ec} final')).read(); L=r['xi']
    if len(L)==4 and y!=1974: L=[dict(xi=L[0]['xi'],mg=L[1].get('mg')),dict(xi=L[2]['xi'],mg=L[3].get('mg'))]
    L=L[:2]
    names=fix.get(y) or [std(q[1]) for q in r['final']]
    mg=[]
    i=f.find('Details')
    for m in re.finditer(r"(?:Manager|Head coach|Trainer|Coach)e?s?\s*:?\s*'''.*?\n((?:.*\n){1,4})",f[i:]):
        l=link(re.sub(r'\{\{.*?\}\}','',m.group(1)))
        if l: mg.append(l)
    # winner: the infobox or score is not parsed here, see winners.txt
    for k,(n,q) in enumerate(zip(names,L)): T.append(dict(y=y,c=n,src='final',r='F',xi=q['xi'],mg=(mg[k][1] if len(mg)>k else None),mgt=(mg[k][0] if len(mg)>k else None)))
    lo=[std(q[1]) for q in r['semis']] or names+SF[y]
    lo=[{'Hamburg':'Hamburger SV'}.get(n,n) for n in lo if n not in names]
    have=[c for (yy,c) in semis if yy==y]
    al=lambda n:{'CSKA Red Flag':'CSKA Sofia','Győri Vasas ETO':'Győri ETO'}.get(n,n)
    if sorted(map(al,lo))!=sorted(have): print('CHECK',y,lo,have)
    if y in SF:
        src=open(fn(f"{S(y)} {ec}")).read()
        for c in SF[y]: 
            if c not in src and c.split()[-1] not in src: print('not in season page',y,c)
        i=src.find('emi-final'); 
    for c in have: T.append(dict(y=y,c=c,src='semi',r='SF',xi=xi(semis[(y,c)])))
for l in open(D+'clubs.txt'):
    if l[0]!='#': y,c,co,t,p=l.rstrip('\n').split('|'); T.append(dict(y=int(y),c=c,src='club',r=t,co=co,xi=xi(p)))
json.dump(T,open('teams0.json','w'),ensure_ascii=False)
P={}
for t in T:
    for q in t['xi']: P.setdefault(q[2] or q[1],[]).append((t['y'],t['c']))
print(len(T),'teams',len(P),'player titles'); print([ (t['y'],t['c']) for t in T if t['src']=='final' and not t['mg']])
json.dump(P,open('players0.json','w'),ensure_ascii=False)
open('pl.txt','w').write('\n'.join(sorted(P)))
