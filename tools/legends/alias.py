import json
from verify import *
A={'Míchel':['Míchel (footballer, born 1963)'],'Cris':['Cris (footballer, born 1977)','Cris (footballer, born June 1977)'],'Leandro':['Leandro (footballer, born 1959)','Leandro (footballer, born March 1959)'],'Mozer':['Carlos Mozer'],'Tita':['Tita (footballer, born 1958)'],'Júnior':['Júnior (footballer, born 1973)','Jenílson Ângelo de Souza'],'Josué':['Josué Anunciado de Oliveira','Josué (footballer, born 1979)'],'Giovanni':['Giovanni (footballer, born 1972)','Giovanni Silva de Oliveira'],'Piazza':['Wilson Piazza','Wilson da Silva Piazza'],'Dirceu Lopes':['Dirceu Lopes (footballer)','Dirceu Lopes'],'Natal':['Natal de Carvalho Baroni','Natal (footballer)'],'Aristizábal':['Víctor Aristizábal'],'Maldonado':['Claudio Maldonado'],'Toni':['Toni (footballer, born 1946)','António Oliveira (footballer, born 1946)'],'Jim Craig':['Jim Craig (footballer, born 1943)'],'Roberto Martínez':['Roberto Martínez (footballer, born 1946)','Roberto Juan Martínez'],'Peter Larsson':['Peter Larsson (footballer, born 1961)','Peter Larsson (footballer)'],'Gonzalo Martínez':['Gonzalo Martínez (footballer, born 1993)','Gonzalo Nicolás Martínez'],'Islam El Shater':['Islam El-Shater','Islam El-Shatir'],'Tarciso':['Tarciso (footballer)','José Tarciso de Souza'],'Rodri':['Rodri (footballer, born 1934)'],'Ovejero':['Ramón Cabrero','Iselín Santos Ovejero'],'Jorge':['Jorge Sacramento'],'Hacha Brava Navarro':['Rubén Navarro','Rubén Marino Navarro'],'Julio César Morales':['Julio Morales'],'Vacaria':['Vacaria (footballer)'],'Luis Ferreyra':['Bernabé Ferreyra'],'Ernesto Lazzatti':['Ernesto Lazzatti'],'Franky Van der Elst':['François Van der Elst'],'Alain Kaluyituka Dioko':['Dioko Kaluyituka','Alain Dioko'],'William':['William (footballer, born 1933)'],'Alberto Poletti':['Alberto José Poletti'],'Natal ':[] ,'Dieter Seeler':['Dieter Seeler'],'Wendel':['Wendel Geraldo Maurício e Silva','Wendel (footballer, born 1982)'],'Caio':['Caio (footballer, born 1955)'],'Bata':['Agustín Sauto Arana'],'Martín':['Josep Martín']}
V={}
for i in range(5):
    V.update(json.load(open(f'ver{i}.json')))
V0=json.load(open('vcache.json')); o={}
for k,v in V.items():
    if max(v[0],V0.get(k,[0])[0])==2: continue
    y,c,n=k.split('|'); y=int(y); done=0
    for t in A.get(n,[]):
        x=get(t)
        if x and isfoot(x):
            r=check(x,c,y)
            if r==2: o[k]=[2,t]; done=1; break
            else: print('no',k,t,r)
    if not done and v[0]==1:
        print('years',k,[a for a,b in clubs(open(fn(v[1])).read()) if re.search(rx(c),na(b))][:3])
json.dump(o,open('ver5.json','w'),ensure_ascii=False); print(len(o),[k for k in o])
