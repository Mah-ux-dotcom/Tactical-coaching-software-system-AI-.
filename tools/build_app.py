"""Makes the installable apps from game/index.html.
Usage: python3 tools/build_app.py <version number> [keystore file, password file]
Writes the iPhone and computer app to docs/app/, and with a keystore the Android app to build/TacticalChess.apk.
Android needs: apt-get install aapt apksigner zipalign dalvik-exchange libandroid-23-java"""
import base64,hashlib,json,pathlib,re,shutil,subprocess,sys
root=pathlib.Path(__file__).resolve().parent.parent;A=root/'app';B=root/'build';W=root/'docs/app';run=lambda *c:subprocess.run([str(x) for x in c],check=True)
ver=int(sys.argv[1]);shutil.rmtree(B,ignore_errors=True);B.mkdir();run('node',A/'icons.js',B)
EXT='U+100-24F,U+259,U+292,U+2BC,U+2C7,U+2C9,U+2DD,U+300-328,U+1E80-1EF9,U+2020,U+20A3,U+20BA,U+20BD,U+2113'
font=lambda fam,f,w:''.join(f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;{'unicode-range:'+EXT+';' if s=='latin-ext' else ''}src:url(data:font/woff2;base64,{base64.b64encode((A/f'fonts/{f}-{s}-{w}-normal.woff2').read_bytes()).decode()}) format('woff2')}}\n" for s in ('latin','latin-ext'))
css='<style>\n'+''.join(font('Barlow','barlow',w) for w in (400,500,600))+''.join(font('Barlow Condensed','barlow-condensed',w) for w in (600,700))+'</style>'
page=(root/'game/index.html').read_text();page,n=re.subn(r'<link rel="stylesheet" href="https://fonts[^>]*>',lambda m:css+'\n<!--APP-->',page);assert n==1
page=re.sub(r'<meta name="claude:search"[^>]*>\n','',page)
head='''<meta name="theme-color" content="#0c2b20"><meta name="apple-mobile-web-app-title" content="Tactical Chess"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png">
<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js'); if (navigator.storage && navigator.storage.persist) navigator.storage.persist();</script>'''
web=page.replace('<!--APP-->',head);shutil.rmtree(W,ignore_errors=True);W.mkdir(parents=True);(W/'index.html').write_text(web)
for f in (B/'web').iterdir(): shutil.copy(f,W)
(W/'sw.js').write_text((A/'sw.js').read_text().replace('/*VERSION*/',hashlib.sha256(web.encode()).hexdigest()[:12]))
icons=[dict(src=f'icon-{n}.png',sizes=f'{n}x{n}',type='image/png',purpose=p) for n in (192,512) for p in ('any','maskable')]
(W/'manifest.webmanifest').write_text(json.dumps(dict(id='./',name='Football Tactical Chess',short_name='Tactical Chess',start_url='./',scope='./',display='standalone',background_color='#0c2b20',theme_color='#0c2b20',icons=icons),indent=1))
if len(sys.argv)>3:
    key,pw=sys.argv[2:4];J='/usr/lib/android-sdk/platforms/android-23/android.jar';shutil.copytree(A/'android/res',B/'res',dirs_exist_ok=True);(B/'assets').mkdir();(B/'cls').mkdir();(B/'assets/index.html').write_text(page.replace('<!--APP-->',''))
    run('javac','--release','8','-Xlint:-options','-cp',J,'-d',B/'cls',*(A/'android/src').rglob('*.java'));run('dalvik-exchange','--dex','--min-sdk-version=24',f'--output={B}/classes.dex',B/'cls')
    run('aapt','package','-f','-M',A/'android/AndroidManifest.xml','-S',B/'res','-A',B/'assets','-I',J,'-F',B/'raw.apk','--min-sdk-version',24,'--target-sdk-version',34,'--version-code',ver,'--version-name',f'1.{ver-1}')
    subprocess.run(['aapt','add','raw.apk','classes.dex'],cwd=B,check=True);run('zipalign','-f',4,B/'raw.apk',B/'TacticalChess.apk');run('apksigner','sign','--ks',key,'--ks-pass',f'file:{pw}',B/'TacticalChess.apk')
