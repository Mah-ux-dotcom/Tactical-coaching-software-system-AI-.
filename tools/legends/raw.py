"""Polite fetcher: wikitext by title, cached in p/. usage: raw.py titles.txt"""
import urllib.request,urllib.parse,sys,time,os,re
def fn(t): return 'p/'+re.sub(r'[^\w–-]+','_',t)+'.txt'
def get(t,depth=0):
    f=fn(t)
    if os.path.exists(f): return open(f).read()
    u='https://en.wikipedia.org/w/index.php?title='+urllib.parse.quote(t.replace(' ','_'))+'&action=raw'
    x=''
    for k in range(6):
        try: x=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'claude-code/1.0 (football history research)'}),timeout=40).read().decode();break
        except urllib.error.HTTPError as e:
            if e.code==404: x='';break
            time.sleep(max(int(e.headers.get('Retry-After') or 0),3*(k+1)))
        except Exception: time.sleep(3*(k+1))
    else: return None
    time.sleep(.35)
    m=re.match(r'\s*#redirect\s*:?\s*\[\[([^\]|#]+)',x,re.I)
    if m and depth<3: x=get(m.group(1).strip(),depth+1) or ''
    open(f,'w').write(x); return x
if __name__=='__main__':
    T=[l.strip() for l in open(sys.argv[1]) if l.strip()]; bad=[]
    for t in T:
        x=get(t)
        if not x: bad.append(t)
    print('done',len(T),'missing',bad)
