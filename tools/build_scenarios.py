"""Builds the question and answer booklets (HTML). Usage: python3 tools/build_scenarios.py OUTPUT_DIR"""
import sys,random,html,math,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0,str(root/'data'))
from scenarios import S
out=pathlib.Path(sys.argv[1]); out.mkdir(parents=True,exist_ok=True)
known={l.split('|')[0].strip() for l in open(root/'data/formations.txt') if l[0]!='#'}
assert len(S)==20
for i,s in enumerate(S,1):
    assert s['f'] in known and s['o'] in known,(i,s['f'],s['o'])
    pts=[s['you']]+s['us']+s['them']
    assert all(0<=x<=105 and 0<=y<=68 for x,y in pts+[s['ball']]),i
    for a in range(len(pts)):
        for b in range(a): assert math.dist(pts[a],pts[b])>=2.5,(i,pts[a],pts[b])
assert {s['f'] for s in S}|{s['o'] for s in S}==known
def svg(s):
    Y=lambda y:68-y
    L='fill="none" stroke="#fff" stroke-width=".35"'
    r=['<svg viewBox="-2 -2 109 72"><rect x="-2" y="-2" width="109" height="72" fill="#2f7d4f"/>',f'<g {L}><rect width="105" height="68"/><path d="M52.5 0V68"/><circle cx="52.5" cy="34" r="9.15"/><rect y="13.84" width="16.5" height="40.32"/><rect x="88.5" y="13.84" width="16.5" height="40.32"/><rect y="24.84" width="5.5" height="18.32"/><rect x="99.5" y="24.84" width="5.5" height="18.32"/></g>']
    for x,y in s['us']: r.append(f'<circle cx="{x}" cy="{Y(y)}" r="1.7" fill="#1d4ed8" stroke="#fff" stroke-width=".3"/>')
    for x,y in s['them']: r.append(f'<path d="M{x} {Y(y)-2}L{x+2} {Y(y)+1.6}H{x-2}Z" fill="#dc2626" stroke="#fff" stroke-width=".3"/>')
    x,y=s['you']; r.append(f'<circle cx="{x}" cy="{Y(y)}" r="2.1" fill="#facc15" stroke="#111" stroke-width=".4"/><text x="{x}" y="{Y(y)-3}" font-size="3" font-weight="700" fill="#fff" text-anchor="middle" font-family="sans-serif">YOU</text>')
    x,y=s['ball']; r.append(f'<circle cx="{x+1.9}" cy="{Y(y)+1.9}" r="1" fill="#fff" stroke="#111" stroke-width=".35"/></svg>')
    return ''.join(r)
css='''<!doctype html><meta charset=utf-8><style>@page{size:A4;margin:14mm}body{font:11.5pt/1.4 sans-serif;color:#111;margin:0}
.s{break-after:page}.s:last-child{break-after:auto}h1{font-size:20pt;margin:0 0 8pt}h2{font-size:15pt;margin:0}.m{color:#444;margin:2pt 0 8pt}
svg{width:100%;display:block;margin:0 0 8pt}li{margin:4pt 0}ol{padding-left:20pt}.a{break-inside:avoid;border-top:1px solid #bbb;padding:8pt 0}.a p,.a ul{margin:4pt 0}</style>'''
E=html.escape; rng=random.Random(5); Q=[];A=[]
for i,s in enumerate(S,1):
    o=list(enumerate(s['opts'])); rng.shuffle(o)
    best='ABCD'[[k for k,_ in o].index(0)]
    Q.append(f'<section class=s><h2>{i}. {E(s["role"])}</h2><p class=m>{s["ph"]} · {E(s["f"])} (you) v {E(s["o"])}</p>{svg(s)}<p>{E(s["t"])}</p><p><b>{E(s["q"])}</b></p><ol type=A>'+''.join(f'<li>{E(c)}</li>' for _,(c,_f) in o)+'</ol></section>')
    A.append(f'<div class=a><h2>{i}. {E(s["role"])}: {best}</h2><ul>'+''.join(f'<li><b>{"ABCD"[k]}.</b> {E(c)}. <i>{E(fb)}</i></li>' for k,(_,(c,fb)) in enumerate(o))+f'</ul><p><b>Their likely reply:</b> {E(s["reply"])}</p><p><b>Lesson:</b> {E(s["l"])}</p></div>')
intro='''<section class=s><h1>Tactical baseline: 20 scenarios</h1><p>For each scenario, choose A, B, C or D and write one short reason. Go with your real match instinct, without looking anything up.</p>
<ul><li><b>Yellow circle:</b> you</li><li><b>Blue circles:</b> your teammates</li><li><b>Red triangles:</b> opponents</li><li><b>White dot:</b> the ball</li></ul>
<p>Your team always attacks from left to right, so your left side is at the top. Only the players who matter most are shown. The formations tell you how the rest of each team is set up.</p>
<p>Send answers like this: <b>1B, he has to follow me. 2A, I would be too late.</b></p>
<p>These are drafts that no coach has reviewed yet. If you think a good option is missing, say so.</p></section>'''
(out/'questions.html').write_text(css+intro+''.join(Q))
(out/'answers.html').write_text(css+'<h1>Answers</h1><p>Finish all 20 scenarios first. These are draft answers awaiting coach review.</p>'+''.join(A))
print('ok')
