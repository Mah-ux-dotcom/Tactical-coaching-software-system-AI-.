import json,re,unicodedata,sys,os
from raw import get,fn
def na(s): return ''.join(c for c in unicodedata.normalize('NFKD',s.replace('ł','l').replace('Ł','L').replace('ø','o').replace('đ','d').replace('Đ','D').replace('ı','i')) if not unicodedata.combining(c)).lower()
RX={'Partizan Belgrade':r'partizan','Milan':r'(?<!inter )(?<!inter)\bmilan\b(?!ese)','Inter Milan':r'inter(nazionale| milan)|ambrosiana','Hamburger SV':r'hamburg','Red Star Belgrade':r'red star|crvena','Köln':r'koln|cologne','Győri ETO':r'gyor','Újpest':r'ujpest','Inter':r'inter','CSKA Sofia':r'cska','Budapest Honvéd':r'honved|kispest','Paris Saint-Germain':r'paris saint','Steaua București':r'steaua|fcsb','Dinamo București':r'dinamo','Standard Liège':r'standard','Real Madrid':r'real madrid|madrid cf|madrid fc','Atlético Madrid':r'atletico( de)? madrid|atletico aviacion','Athletic Bilbao':r'athletic','Borussia Mönchengladbach':r'nchengladbach','Bayern Munich':r'bayern','Deportivo La Coruña':r'deportivo','Dynamo Kyiv':r'dynamo k','Dukla Prague':r'dukla','Sparta Prague':r'sparta','Ferencváros':r'ferencvaros','Independiente':r'independiente','Racing Club':r'racing','Estudiantes':r'estudiantes','River Plate':r'river plate','PSV Eindhoven':r'psv','Austria Wien':r'austria (wien|vienna)|wiener amateur','Rapid Wien':r'rapid (wien|vienna)','IFK Göteborg':r'goteborg','RB Leipzig':r'leipzig','Zürich':r'zurich','Grêmio':r'gremio','São Paulo':r'sao paulo','Galatasaray':r'galatasaray','Sevilla':r'sevilla','Al Ahly':r'ahly','Al Hilal':r'hilal','TP Mazembe':r'mazembe','Vélez Sarsfield':r'velez','Hellas Verona':r'verona','Colo-Colo':r'colo','Leicester City':r'leicester','Urawa Red Diamonds':r'urawa','Köln':r'koln|cologne','Legia Warsaw':r'legia|cwks','Anderlecht':r'anderlecht','Panathinaikos':r'panathinaikos'}
def rx(c): return RX.get(c) or re.escape(na(c)).replace('\\ ',' ')
def clubs(x):
    g=lambda k:{int(n):v for n,v in re.findall(r'\|\s*'+k+r'(\d+)\s*=[ \t]*((?:\[\[[^\]]*\]\]|\{\{[^{}]*\}\}|<ref[^>]*>.*?</ref>|[^|\n\[{<]|[\[{<])*)',x)}
    C,Y=g('clubs'),g('years'); 
    if not C: C,Y=g('club'),g('years')
    return [(Y.get(n,''),re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',c)+' '+c) for n,c in C.items()]
def span(s):
    s=s.replace('&ndash;','–').replace('{{ndash}}','–').replace('&nbsp;',' ').replace('−','–'); s=re.sub(r'<ref.*?(/>|</ref>)|\{\{.*?\}\}','',s); out=[]
    for part in re.split(r'[,;/]|<br',s):
        m=re.search(r'(\d{4})(?:\s*[–—-]\s*(\d{2,4})?)?',part)
        if m:
            a=int(m.group(1)); b=m.group(2); b=(int(b) if b and len(b)==4 else a//100*100+int(b) if b else (2030 if re.search(r'[–—-]',part) else a)); out.append((a,b))
    return out
def isdis(x): return bool(re.search(r'may (also )?refer to|\{\{(hndis|disambig|given name|surname|human name)|disambiguation\}\}',x[:60000],re.I)) and 'nfobox football' not in x
def isfoot(x): return not isdis(x) and bool(re.search(r'infobox (association )?(football|soccer)|association football|footballer',x[:6000],re.I))
def check(x,club,y):
    r=rx(club); hit=0
    for ys,c in clubs(x):
        if re.search(r,na(c)):
            hit=1
            for a,b in span(ys):
                if a<=y and b>=y-1: return 2
    return hit
def resolve(name,club,y):
    best=(0,None)
    def t(title):
        nonlocal best
        x=get(title)
        if x and isfoot(x):
            k=check(x,club,y)
            if k>best[0]: best=(k,title)
        return x
    x=t(name)
    if best[0]==2: return best
    for c in ([f'{name} (footballer)'] if not (x and best[0]) else []):
        z=t(c)
        if best[0]==2: return best
    L=[]
    for z in (x if x and isdis(x) else None,get(name+' (disambiguation)') if not(x and isdis(x)) else None):
        for line in (z or '').split('\n'):
            b=re.search(r'\b(1[89]\d\d|20\d\d)\b',line)
            if b and not y-42<=int(b.group(1))<=y-15: continue
            if not re.search(r'foot|soccer|striker|midfield|defender|goalkeeper|Bra[sz]il',line,re.I): continue
            m=re.search(r'\[\[([^\]|#]+)',line)
            if m and ':' not in m.group(1): L.append(m.group(1))
    for l in dict.fromkeys(L[:30]):
        t(l)
        if best[0]==2: return best
    return best
if __name__=='__main__':
    bad=json.load(open('bad.json')); part,of=map(int,sys.argv[1].split('/')); out={}
    for i,(y,c,n,_) in enumerate(bad):
        if i%of==part: k,t=resolve(n,c,y); out[f"{y}|{c}|{n}"]=[k,t]
        json.dump(out,open(f'ver{part}.json','w'),ensure_ascii=False)
    print('part',part,len(out),sum(v[0]==2 for v in out.values()))
