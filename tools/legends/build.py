import json,re,subprocess,unicodedata,os
from raw import fn
miss=[]
def get(t):
    if os.path.exists(fn(t)): return open(fn(t)).read()
    miss.append(t); return ''
from verify import isfoot,na
def linear_sum_assignment(M):  # Hungarian method, square matrices only
    n=len(M); INF=1e18; u=[0]*(n+1); v=[0]*(n+1); p=[0]*(n+1); way=[0]*(n+1)
    for i in range(1,n+1):
        p[0]=i; j0=0; mn=[INF]*(n+1); used=[False]*(n+1)
        while True:
            used[j0]=True; i0=p[j0]; d=INF; j1=0
            for j in range(1,n+1):
                if not used[j]:
                    c=M[i0-1][j-1]-u[i0]-v[j]
                    if c<mn[j]: mn[j]=c; way[j]=j0
                    if mn[j]<d: d=mn[j]; j1=j
            for j in range(n+1):
                if used[j]: u[p[j]]+=d; v[j]-=d
                else: mn[j]-=d
            j0=j1
            if p[j0]==0: break
        while j0: j1=way[j0]; p[j0]=p[j1]; j0=j1
    c={p[j]-1:j-1 for j in range(1,n+1)}; return list(range(n)),[c[i] for i in range(n)]
import os
import pathlib; R=str(pathlib.Path(__file__).resolve().parents[2]) if (pathlib.Path(__file__).resolve().parents[2]/'game').exists() else os.environ['REPO']; D=R+'/data/legends/'
T=json.load(open('teams0.json')); V={}
for f in ('vcache.json','ver0.json','ver1.json','ver2.json','ver3.json','ver4.json','ver5.json'):
    if os.path.exists(f):
        for k,v in json.load(open(f)).items():
            if v[0]>V.get(k,[0])[0]: V[k]=v
WIN={1956:'Real Madrid',1957:'Real Madrid',1958:'Real Madrid',1959:'Real Madrid',1960:'Real Madrid',1961:'Benfica',1962:'Benfica',1963:'Milan',1964:'Inter Milan',1965:'Inter Milan',1966:'Real Madrid',1967:'Celtic',1968:'Manchester United',1969:'Milan',1970:'Feyenoord',1971:'Ajax',1972:'Ajax',1973:'Ajax',1974:'Bayern Munich',1975:'Bayern Munich',1976:'Bayern Munich',1977:'Liverpool',1978:'Liverpool',1979:'Nottingham Forest',1980:'Nottingham Forest',1981:'Liverpool',1982:'Aston Villa',1983:'Hamburger SV',1984:'Liverpool',1985:'Juventus',1986:'Steaua București',1987:'Porto',1988:'PSV Eindhoven',1989:'Milan',1990:'Milan',1991:'Red Star Belgrade',1992:'Barcelona',1993:'Marseille',1994:'Milan',1995:'Ajax',1996:'Juventus',1997:'Borussia Dortmund',1998:'Real Madrid',1999:'Manchester United',2000:'Real Madrid',2001:'Bayern Munich',2002:'Real Madrid',2003:'Milan',2004:'Porto',2005:'Liverpool',2006:'Barcelona',2007:'Milan',2008:'Manchester United',2009:'Barcelona',2010:'Inter Milan',2011:'Barcelona',2012:'Chelsea',2013:'Bayern Munich',2014:'Real Madrid',2015:'Barcelona',2016:'Real Madrid',2017:'Real Madrid',2018:'Real Madrid',2019:'Liverpool',2020:'Bayern Munich',2021:'Chelsea',2022:'Real Madrid',2023:'Manchester City',2024:'Real Madrid',2025:'Paris Saint-Germain',2026:'Paris Saint-Germain'}
for y,c in WIN.items(): assert any(t['y']==y and t['c']==c and t['r']=='F' for t in T),(y,c)
# winners are also checked against the text of each final page
for y,c in WIN.items():
    x=open(fn(f"{y} {'European Cup' if y<=1992 else 'UEFA Champions League'} final")).read()
    k=na(c.split()[0] if c not in('Inter Milan','Real Madrid','Manchester United','Manchester City','Aston Villa','Red Star Belgrade','Nottingham Forest','Borussia Dortmund') else c)
    if k not in na(x[:9000]): print('winner?',y,c)
F=json.loads(subprocess.check_output(['node','-e',"const F=require('%s/game/formations.js');console.log(JSON.stringify(Object.fromEntries(F.keys.map(k=>[k,F.parse(k)]))))"%R]))
ER=[l.rstrip('\n').split('|') for l in open(D+'eras.txt') if l[0]!='#']
STAR={}
for l in open(D+'stars.txt'):
    if l[0]!='#' and l.strip(): n,t,s=l.rstrip('\n').split('|'); STAR[n]=(t.split(),s)
MORE={}
for l in open(D+'more.txt'):
    if l[0]!='#' and ':' in l: n,t=l.strip().split(':'); MORE[n]=t.split()
TAGS=set('pace slow dribbler cutin outside carry trick pressres shortpass longpass through switch crosser vision finisher longshot poacher header volley freekick drop runs roam late wide overlap stepout holdup tackler reader press rest leader strong tempo risk calm twofoot left right onetwo'.split())
for n,t in [(n,t) for n,(t,_) in STAR.items()]+list(MORE.items()):
    b=[x for x in t if x not in TAGS]
    if b: print('bad tag',n,b)
POS=dict(GK=(50,-20),RB=(9,0),LB=(91,0),CB=(50,0),SW=(50,-4),CH=(50,8),RWB=(7,28),LWB=(93,28),RH=(34,32),LH=(66,32),DM=(50,30),CM=(50,44),RM=(9,48),LM=(91,48),AM=(50,70),RW=(10,92),LW=(90,92),RF=(12,94),LF=(88,94),CF=(50,99),F9=(50,80),SS=(50,84),OR=(8,92),OL=(92,92),IR=(32,68),IL=(68,68),LWB2=(90,20),DF=(50,0),MF=(50,46),FW=(50,94))
def coords(xi):
    from collections import Counter
    n=Counter(q[0] for q in xi); seen=Counter(); out=[]
    for q in xi:
        c=q[0] if q[0] in POS else 'CM'; w,d=POS[c]; k=n[q[0]]; i=seen[q[0]]; seen[q[0]]+=1
        if k>1:
            sp={'DF':82,'MF':70 if k>2 else 30,'FW':70 if k>2 else 26,'CB':28 if k==2 else 50,'CM':28 if k==2 else 42,'DM':24,'CF':24,'AM':30 if k==2 else 50}.get(c,24); w=w-sp/2+sp*i/(k-1)
        out.append((w,d))
    return out
def fit(xi,f):
    P=F[f]; C=coords(xi); M=[[((w-p['w'])*.8)**2+((d-p['d'])*1.0)**2+(1e5 if (q[0]=='GK')!=(p['r']=='GK') else 0) for p in P] for q,(w,d) in zip(xi,C)]; M+=[[3e3]*11 for _ in range(11-len(M))]; a,b=linear_sum_assignment(M); return sum(M[i][j] for i,j in zip(a,b) if i<len(xi)),{j:i for i,j in zip(a,b) if i<len(xi)}
OLD=['2-3-5 (Pyramid)','3-2-2-3 (WM)','2-3-2-3 (Metodo)','3-2-5','3-2-3-2 (deep forward)','4-2-4']
NEG=re.compile(r"\b(not|lack\w*|limited|despite|without|poor|weak\w*|criticis\w*|never|inability|struggl\w*|absence|rather than|unable)\b[^.;]{0,45}$",re.I)
RXS=dict(pace=r'\b(pace|speed|quickness|acceleration|fast|quick|pacey|rapid|sprint\w*|lightning)\b',dribbler=r'\b(dribbl\w+|taking on|one-on-one|beat(ing)? (opponents|defenders|players))\b',cutin=r'\b(cut\w* inside|cut\w* in(to)?|inverted winger|drift\w* inside|inside forward)\b',carry=r'\b(surging runs|driving runs|forward runs with the ball|carry\w* the ball|run with the ball|runs with the ball|running with the ball|marauding)\b',trick=r'\b(feints?|step ?overs?|flair|tricks?|flicks?|elastico|nutmeg\w*|backheel\w*)\b',pressres=r'\b(ball control|close control|under pressure|first touch|ball retention|press resist\w*|control of the ball|retain\w* possession)\b',shortpass=r'\b(passing|passer|distribution|link-up)\b',longpass=r'\b(long (passes|balls|passing)|range of passing|passing range|long-range pass\w*|ball-playing|deep-lying playmaker|launch\w*)\b',through=r'\b(through[- ]balls?|assists?|final pass|defence-splitting|killer pass|creat\w+ (chances|goal)|chance creation|playmak\w+|provide\w* assists)\b',crosser=r'\b(cross(es|ing)|crosser|deliver\w* (from|balls))\b',vision=r'\b(vision|creativ\w+|imaginat\w+)\b',finisher=r'\b(finish\w*|goalscor\w*|prolific|clinical|eye for goal|strik(e|ing) (ability|the ball))\b',longshot=r'\b(long[- ](range|distance)|from (distance|outside)|powerful (shot|strike|shoot)\w*|shot power|long shots)\b',poacher=r'\b(poach\w*|opportunis\w+|in the (penalty )?(area|box)|fox in the box)\b',header=r'\b(aerial\w*|in the air|head(er|ers|ing)|heading ability)\b',volley=r'\b(volley\w*|acrobatic\w*|bicycle kick\w*)\b',freekick=r'\b(free[- ]kicks?|set[- ]pieces?|dead[- ]ball)\b',drop=r'\b(drop\w* (deep|back)|deep-lying forward|false (9|nine)|second striker|withdrawn)\b',runs=r'\b(attacking runs|runs (in )?behind|off[- ]the[- ]ball|movement|making runs|attacking space)\b',late=r'\b(late runs|box-to-box|runs into the (box|area|penalty)|attacking runs from midfield|getting forward)\b',overlap=r'\b(overlap\w*|attacking (full|wing)|offensive (full|wing)|attacking left|attacking right|wing-back)\b',stepout=r'\b(libero|ball-playing (defender|centre)|play\w* out (from|of) (the )?(back|defence)|advanc\w+ (the ball|into midfield))\b',holdup=r'\b(hold\w* up|hold-up|back to goal|target (man|forward)|shield\w*)\b',tackler=r'\b(tackl\w+|ball[- ]winn\w+|man[- ]mark\w*|marker|interceptions? and tackles)\b',reader=r'\b(anticipat\w+|read\w* (of )?(the )?(game|play)|positioning|positional sense|interception\w*|intercept\w*|reflexes|shot-stopp\w*|tactical(ly)? (intelligen\w+|aware\w+|astut\w*)|intelligen\w+)\b',press=r'\b(work[- ]?rate|stamina|tireless\w*|press(ing|es)|hard[- ]?working|hardworking|energy|energetic|tenac\w+|endurance|defensive (contribution|work))\b',leader=r'\b(leader\w*|captain\w*|charisma\w*|organis\w+|command\w* (of )?(his )?(the )?(area|defen\w*|box))\b',strong=r'\b(strength|strong|physical\w*|powerful|imposing|robust|muscular|burly)\b',tempo=r'\b(tempo|dictat\w+|orchestrat\w+|rhythm|regista|metronom\w*)\b',calm=r'\b(compos\w+|calm\w*|cool\w*|coolness|elegan\w+|consisten\w+|unflappable)\b',onetwo=r'\b(one[- ]twos?|link-up|link(ing|s)? (up )?(with|play)|combin\w+ with)\b',wide=r'\b(hug\w* the (touch)?line|stay\w* wide|traditional winger|width)\b',left=r'\b(left[- ]foot\w*|strong left foot)\b',twofoot=r'\b(two[- ]footed|both feet|either foot|ambidextrous|weaker foot|with both)\b')
def style(x):
    m=re.findall(r'\n==+ *([^=\n]*(?:style of play|playing style|playing characteristics|player profile|style and reception|profile|technique|characteristics|style)[^=\n]*) *==+\n(.*?)(?=\n==[^=]|\Z)',x,re.S|re.I)
    t=' '.join(b for a,b in m if not re.search('life|career|stat',a,re.I))
    t=re.sub(r'<ref[^>]*/>|<ref.*?</ref>|\{\{.*?\}\}',' ',t,flags=re.S); t=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',t); return t if len(t)>120 else ''
def plain(x):
    x=re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->','',x,flags=re.S)
    for _ in range(4): x=re.sub(r'\{\{[^{}]*\}\}|\{\|[^{}]*\|\}','',x)
    return re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',x)
KNOWN=re.compile(r"(?i)(known for (his|being)|noted for|renowned for|famous for|famed for|reputation (as|for)|described (him )?as an? |character[iz]s?ed by|his (pace|speed|strength|vision|technique|dribbling|passing|tackling|heading|ability|stamina|work)|was an? [^.]{0,40}(defender|forward|striker|winger|midfielder|back|player|goalkeeper) (who|with|known|capable)|excelled|specialist)")
def mentions(x):
    i=x.find("'''"); t=plain(x[i if i>0 else 0:])
    t=re.split(r'\n==+ *(personal life|career statistics|statistics|honours|managerial career|coaching career|references|death|after|later life|media)',t,flags=re.I)[0]
    return ' '.join(z for z in re.split(r'(?<=[.!?])\s+|\n',t) if KNOWN.search(z))[:3000]
def record(x,code): # height and goals per league match, from the fact box
    g=lambda k:sum(int(v) for v in re.findall(r'\|\s*'+k+r'\d*\s*=\s*\(?\+?(\d{1,3})\b',x))
    c,o=g('caps'),g('goals'); r=o/c if c>=60 else 0; out=[]
    m=re.search(r'\|\s*height\s*=\s*([^\n]{0,160})',x); h=0
    if m:
        z=re.search(r'(?<!\d)([12])[.,](\d{2})(?!\d)',m.group(1)) or re.search(r'(?:m|height)\s*[|=]\s*([12])\.(\d)()\b',m.group(1)); h=int(z.group(1))*100+int((z.group(2)+'0')[:2]) if z else 0
        f=re.search(r'ft\s*=\s*(\d)\D+(\d+)',m.group(1)); h=h or (round((int(f.group(1))*12+int(f.group(2)))*2.54) if f else 0)
    fw=code in('CF','FW','SS','RF','LF','RW','LW','OR','OL','IR','IL','F9'); mf=code in('CM','MF','AM','DM','RM','LM','RH','LH')
    if code=='GK': return []
    if fw and (r>=.42 or o>=110 and r>=.3): out.append('finisher')
    if mf and r>=.22: out.append('late')
    if code in('CF','FW','CB','CH','DF','SW') and h>=188: out.append('header')
    if code in('CB','CH','DF') and r>=.09 and 'header' not in out: out.append('setup')
    return [z for z in out if z!='setup']
def events(x,code): # what match descriptions on the page repeat: headed goals, free kicks, long shots, assists, captaincy
    i=x.find("'''"); t=plain(x[i if i>0 else 0:]); t=re.split(r'\n==+ *(personal life|career statistics|statistics|managerial career|coaching career|references)',t,flags=re.I)[0]; n=lambda r:len(re.findall(r,t,re.I)); out=[]; gk=code=='GK'
    if n(r'\b(captained|club captain|as captain|team captain|the captaincy|captain of)\b')>=2: out.append('leader')
    if gk:
        if n(r'penalt\w+ (save|shoot|shoot-out)|saved (a|the|two|three) penalt|clean sheets?')>=3: out.append('reader')
        return out
    if n(r'\b(headed|header|headers|with his head)\b')>=3: out.append('header')
    if n(r'(goal|scor\w+|strike|struck)[^.]{0,50}free[- ]kick|free[- ]kick[^.]{0,40}(goal|scor)')>=2: out.append('freekick')
    if n(r'(from|strike from|shot from)[^.]{0,18}(\d\d[- ](yards?|metres?)|long range|distance|outside the (box|area|penalty))|long-range')>=3: out.append('longshot')
    if n(r'\bassist(s|ed|ing)?\b')>=6: out.append('crosser' if code in('RB','LB','RM','LM','RW','LW','DF','RWB','LWB') else 'through')
    return out
def tags(x,t=None):
    t=t or style(x); c={}
    if not t: return None
    for k,r in RXS.items():
        n=0; f=None
        for m in re.finditer(r,t,re.I):
            if NEG.search(t[max(0,m.start()-60):m.start()]): n-=.5; continue
            n+=1; f=f if f is not None else m.start()
        if n>=1: c[k]=(n,-f)
    if re.search(r"\b(lack\w* (of )?(pace|speed)|not (particularly |very |the )?(fast|quick)\w*|slow (pace|player|speed)|lack of (pace|speed)|limited (pace|speed))\b",t,re.I): c.pop('pace',None); c['slow']=(1,0)
    return [k for k,_ in sorted(c.items(),key=lambda z:(-z[1][0],-z[1][1]))][:9]
def fitrole(ts,code): # a keyword can describe coaches, rivals or another position; drop what does not fit the role played here
    bk=code in('RB','LB','CB','SW','DF','CH','RWB','LWB'); gk=code=='GK'
    if gk: return [t for t in ts if t in('reader','calm','leader','strong','longpass','shortpass','risk','press','pressres')][:6]
    if bk: ts=[t for t in ts if t not in('poacher','drop','finisher','onetwo','cutin','holdup')]; 
    if code in('CB','SW','CH','DF'): ts=[t for t in ts if t not in('overlap','wide')] if code!='DF' else ts
    if code in('CF','SS','RW','LW','FW','OR','OL','RF','LF','F9'): ts=[t for t in ts if t not in('overlap','stepout')]
    return ts
from verify import rx
def finals(y): # result and scorers from the match box on the final's page
    x=open(fn(f"{y} {'European Cup' if y<=1992 else 'UEFA Champions League'} final")).read(); out=[]
    for m in re.finditer(r'\{\{ *(?:#invoke:)?football ?box[^\n]*\n(.*?)\n\}\}',x,re.S|re.I):
        P={}; k=None
        for l in m.group(1).split('\n'):
            z=re.match(r'\s*\|\s*(\w+)\s*=(.*)',l)
            if z: k=z.group(1); P[k]=z.group(2)
            elif k: P[k]+=' '+l
        cl=lambda s:re.sub(r'\{\{(?!goal).*?\}\}','',re.sub(r'<ref.*?(/>|</ref>)|<!--.*?-->','',s or '',flags=re.S),flags=re.I)
        def goals(s):
            r=[]
            for n,g in re.findall(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\][^{\[]*\{\{goal\|([^}]*)\}\}',cl(s),re.I): r.append(n+' '+', '.join(q.strip() for q in g.split('|') if re.match(r'\s*\d',q)))
            return r
        sc=re.search(r'(\d+)\s*[–-]\s*(\d+)',cl(P.get('score',''))); pen=re.search(r'(\d+)\s*[–-]\s*(\d+)',cl(P.get('penaltyscore','')))
        if sc: out.append(dict(t1=cl(P.get('team1','')),t2=cl(P.get('team2','')),s=(int(sc.group(1)),int(sc.group(2))),g=(goals(P.get('goals1')),goals(P.get('goals2'))),p=pen and (int(pen.group(1)),int(pen.group(2)))))
    return out
def final(y,c,foe):
    o=[]
    for b in finals(y):
        i=0 if re.search(rx(c),na(b['t1'])) else 1 if re.search(rx(c),na(b['t2'])) else None
        if i is None: return ''
        a,z=b['s'][i],b['s'][1-i]; w='Won' if a>z else 'Lost' if a<z else 'Drew'
        o.append(f"{w} {a}–{z} against {foe}"+(f" and {'won' if b['p'][i]>b['p'][1-i] else 'lost'} {b['p'][i]}–{b['p'][1-i]} on penalties" if b['p'] else '')+'.'+(f" Goals: {'; '.join(b['g'][i])}." if b['g'][i] else ''))
    return ' Replay: '.join(o)
import hashlib
CAN={}
HIT=set(); SOLO=set('Marquitos Pachín Amancio Chendo Joseíto Santana Evaristo Juanito Friaça Zito Coutinho Dorval Didi Amarildo Pepe Mengálvio Zico Tita Leandro Andrade Adílio Nunes Lico Júnior Renato Nené Toni Leão Leivinha Dudu Vavá Quarentinha Careca Juary Aldair Nando Zetti Cafu Leonardo Müller Palhinha Ronaldão Doriva Raí Valdo Giovanni Luisão Maniche Costinha Cicinho Mineiro Josué Cris Hulk Helton Rolando Ganso Arouca Cássio Paulinho Ralf Dante Rafinha Gabi Vitolo Allan Gerson Weverton Malcom Michael Fabinho Mozer Marinho Angeliño Edmílson Shéu Doriva Derlei Mazarópi'.split()); players=[];pidx={};ev={'s':0,'w':0,'m':0,'d':0,'r':0};out=[];drop=[]
def player(title,show,code):
    z=get(title)
    if z:
        title=CAN[hashlib.md5(z.encode()).hexdigest()]
    if title in pidx: return pidx[title]
    x=get(title) or ''; show=re.sub(r'\s*\(.*?\)','',show).strip() if show else title
    full=re.sub(r'\s*\(.*?\)','',title); full='Francisco Gento' if full=='Paco Gento' else full; show=full if len(full.split())>1 or len(show)<3 else show
    key=next((k for k in (title,show) if k in STAR and not (k==show and any(z.startswith(show+' (') for z in STAR) and title!=k and k not in STAR)),None)
    if key is None:
        z=[k for k in STAR if k.startswith(show+' (')]; key=None
    if key: tg,sig=STAR[key]; src='s'
    else:
        sig=''; src='w'; tg=fitrole(tags(x) or [],code) if x else []
        if not tg and x:
            src='m'; m=mentions(x); tg=fitrole(tags(x,m) or [],code)[:6] if m else []
        rec=record(x,code)+([] if src=='w' and tg else [z for z in events(x,code) if z!='x']) if x else []
        if not tg and rec: src='d'
        tg=tg+[z for z in rec if z not in tg and not(z=='late' and code in('CF','FW'))]
        if src in 'mdr' or len(tg)<3 or not tg:
            z=MORE.get(title) or (MORE.get(show) if title==show or title.startswith(show+' (') or len(show.split())>1 or show in SOLO else None)
            if z: tg=z; src='s'; HIT.add(show); HIT.add(title)
        if not tg: src='r'
    ev[src]+=1; pidx[title]=len(players); players.append('|'.join([show,'' if title==show else title,' '.join(dict.fromkeys(tg)),src,sig])); return pidx[title]
SLUG={'Real Madrid':'madrid','Inter Milan':'inter','Manchester United':'united','Manchester City':'city','Bayern Munich':'bayern','Atlético Madrid':'atleti','Paris Saint-Germain':'psg','Borussia Dortmund':'dortmund','Borussia Mönchengladbach':'gladbach','Red Star Belgrade':'redstar'}
FIX={(1957,'Fiorentina','RH'):'Aldo Scaramucci',(1957,'Fiorentina','OL'):'Claudio Bizzarri',(1971,'Panathinaikos','DF'):'Giorgos Vlachos',(1973,'Juventus','RF'):'José Altafini'}
for t in T:
    for q in t['xi']:
        if q[1] in ('','expatriate'): q[1]=FIX[(t['y'],t['c'],q[0])]; q[2]=q[1]
def refine(code,title): # the final's page may only say DF, MF or FW; the player's own page often says more
    if code not in('DF','MF','FW'): return code
    x=get(title) or ''; m=re.search(r'\|\s*position\s*=([^\n]*)',x); p=(m.group(1) if m else '').lower(); p=re.sub(r'<ref.*?(/>|</ref>)|[\[\]{}|]',' ',p)
    c=[(p.find(w),k) for w,k in (('right-back','RB'),('right back','RB'),('left-back','LB'),('left back','LB'),('centre-back','CB'),('centre back','CB'),('central defender','CB'),('center back','CB'),('sweeper','SW'),('libero','SW'),('defensive mid','DM'),('attacking mid','AM'),('left wing','LW'),('left mid','LM'),('right wing','RW'),('right mid','RM'),('outside left','LW'),('outside right','RW'),('striker','CF'),('centre-forward','CF'),('centre forward','CF'),('central mid','CM')) if w in p]
    if not c: return code
    k=min(c)[1]; ok={'DF':('RB','LB','CB','SW','DM'),'MF':('DM','CM','AM','LM','RM','LW','RW','CF'),'FW':('LW','RW','CF','AM')}[code]
    return ('LM' if k=='LW' else 'RM' if k=='RW' else k) if code=='MF' and k in('LW','RW') else k if k in ok else code
PLACE={}
for l in open(D+'places.txt'):
    if l[0]!='#' and l.strip(): y,c,f,n=l.rstrip('\n').split('|'); PLACE[(int(y),c)]=(f,n.split(','))
for k in [q[2] or q[1] for t in T for q in t['xi'] if t['src']=='final']+[v[1] for v in V.values() if v[0]==2]: # one page can have several names: use the one we wrote a profile for, if any
    z=get(k)
    if z:
        h=hashlib.md5(z.encode()).hexdigest()
        if h not in CAN or (k in STAR and CAN[h] not in STAR) or (k in MORE and CAN[h] not in STAR and CAN[h] not in MORE): CAN[h]=k
ids=set(); order={'W':0,'F':1,'S':2}
T.sort(key=lambda t:(t['y'],t['src']))
for t in T:
    y,c=t['y'],t['c']; res='S' if t['src']=='semi' else t['r'] if t['src']=='club' else ('W' if WIN[y]==c else 'F')
    e=min((e for e in ER if e[0]==c and int(e[1])<=y<=int(e[2])),key=lambda e:int(e[2])-int(e[1]),default=None)
    xi=[[refine(q[0],q[2] or q[1]),q[1],q[2]] for q in t['xi'][:11]]
    f=e[3] if e else min((k for k in F if (k in OLD)==(y<1962 and k in OLD) or (y<1962 and k in OLD)),key=lambda k:fit(xi,k)[0])
    cost,a=fit(xi,f); L=[]
    if (y,c) in PLACE and t['src']=='final':
        f,N=PLACE[(y,c)]; cost=0; a={}; left=list(range(11))
        for i,n in enumerate(N):
            h=[j for j in left if re.search(r'(^|[ -])'+re.escape(na(n))+r'($|[ -])',na(xi[j][1]))] or [j for j in left if na(n) in na(xi[j][1]) or na(n) in na(xi[j][2] or '')]
            if not h: print('place?',y,c,n,[xi[j][1] for j in left]); continue
            a[i]=h[0]; left.remove(h[0])
        if left and len(a)+len(left)==11:
            for i in range(11):
                if i not in a: a[i]=left.pop(0)
    for i in range(11):
        if i not in a: L.append(''); continue
        q=xi[a[i]]; title=q[2] or q[1]
        if t['src']!='final':
            v=V.get(f"{y}|{c}|{q[1]}"); 
            if not v or v[0]!=2: drop.append((y,c,q[1],v)); L.append(''); continue
            title=v[1]
        elif not q[2]: title=q[1]
        # follow a redirect only for the title we show
        L.append(str(player(title,q[1],q[0])))
    sl=SLUG.get(c) or re.sub(r'[^a-z]','',na(c)); i=f"{sl}{y%100:02d}" if y>=1956 or True else ''
    if i in ids: i=f"{sl}{y}"
    ids.add(i); p,pat,idea,weak=(e[4],e[5],e[6],e[7]) if e else ('midblock','', '','')
    page={'final':f"{y} {'European Cup' if y<=1992 else 'UEFA Champions League'} final",'semi':(f"{y-1}–{'2000' if y==2000 else '%02d'%(y%100)} {'European Cup' if y<=1992 else 'UEFA Champions League'}"),'club':''}[t['src']]
    evi='t' if not e or 'records are limited' in weak or 'Detailed' in weak else 'k'
    if sum(z!='' for z in L)<5: print('few players',y,c,sum(z!='' for z in L))
    out.append('|'.join([i,str(y),c,res,f,p,pat,evi,t.get('mg') or '',page,','.join(L),idea,weak,final(y,c,next(u['c'] for u in T if u['y']==y and u['r']=='F' and u['c']!=c and u['src']=='final')) if res in 'WF' and t['src']=='final' else '']))
    if t['src']=='final' and (not out[-1].split('|')[-1] or (res=='W')!=bool(re.search(r'(Won [^.]*$|Won \d|and won)',out[-1].split('|')[-1].split('Goals')[0] if 'Replay' not in out[-1] else out[-1].split('Replay')[-1]))): print('final?',y,c,out[-1].split('|')[-1])
    t['cost']=cost
    if cost>6500: print('poor fit',y,c,f,int(cost),[q[0] for q in xi])
    if e and p not in ('positional','tikitaka','gegen','total','sacchi','catenaccio','lowblock','midblock','direct','wing','fluid','vertical','passmove','wmcounter'): print('bad phil',c,y,p)
nm={}
for i,x in enumerate(players): nm.setdefault(x.split('|')[0],[]).append(i)
pairs=[]
for l in open(D+'pairs.txt'):
    if l[0]!='#' and ' + ' in l:
        a,b=l.strip().split(' + ')
        if a not in nm or b not in nm: print('pair?',l.strip()); continue
        pairs+=[f'{i}-{j}' for i in nm[a] for j in nm[b]]
un=lambda v:None
used=[k for k in STAR if not any(x.split('|')[3]=='s' and (x.split('|')[0]==k or x.split('|')[1]==k) for x in players)]
print('unused stars',used)
bare=[k for k in STAR if ' (' in k]
js='/* Made by tools/legends/build.py. Line-ups of finals: English Wikipedia. Other line-ups: drafted by hand, kept only where the player’s own page confirms club and season. */\n(function(r){const L={teams:'+json.dumps(out,ensure_ascii=False,indent=0)+',\nplayers:'+json.dumps(players,ensure_ascii=False,indent=0)+',\npairs:'+json.dumps(pairs)+'};if(typeof module!=="undefined")module.exports=L;else r.LegendsData=L})(typeof self!=="undefined"?self:this);\n'
open(R+'/game/legends-data.js','w').write(js)
print(len(out),'teams',len(players),'players',ev,'dropped',len(drop),len(js.encode())//1024,'KB','thin',sum(x.split('|')[7]=='t' for x in out))
json.dump(drop,open('drop.json','w'),ensure_ascii=False)

print('not cached yet',len(miss),miss[:5])

json.dump([x.split('|')+[sum(str(i) in t.split('|')[10].split(',') for t in out)] for i,x in enumerate(players)],open('pdump.json','w'),ensure_ascii=False)
