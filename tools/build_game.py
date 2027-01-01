"""Joins the engines, data, screens and page into one file: game/index.html"""
import json,pathlib
root=pathlib.Path(__file__).resolve().parent.parent;g=root/'game'
app=(g/'app.js').read_text().replace('/*LEGENDS-UI*/',(g/'legends-ui.js').read_text());h=(g/'page.html').read_text();info={}
for line in (root/'data/formations.txt').read_text().splitlines():
    c=[x.strip() for x in line.split('|')]
    if len(c)==6 and not line.startswith('#'): info[c[0]]=dict(era=c[1].capitalize()+'.',plus=c[3]+'.',minus=c[4]+'.',how=c[5]+'.')
m=g/'matchups.json';data='const FormInfo='+json.dumps(info,ensure_ascii=False)+',Match='+(m.read_text().strip() if m.exists() else '{}')+';'
files=dict(ENGINE='engine.js',FORMS='formations.js',TEAM='team.js',SCEN='scenarios.js',LIB='library.js',LEGDATA='legends-data.js',LEG='legends.js',HIST='history.js',PLAYS='plays.js',UI='ui.js',APP='app.js')
for tag,code in [(k,app if k=='APP' else (g/v).read_text()) for k,v in files.items()]+[('DATA',data)]:
    t='/*'+tag+'*/'; assert '</script' not in code and h.count(t)==1,tag; h=h.replace(t,code)
(g/'index.html').write_text(h); print(len(h.encode())//1024,'KB')
