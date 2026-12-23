import subprocess,shutil,os,time,json
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
shutil.rmtree('dist',ignore_errors=True);os.makedirs('dist/fonts');os.makedirs('.f',exist_ok=True)
need="áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ×·…‹›+/%"
for out,slug,w in(('titan-one','titan-one',400),('rubik-500','rubik',500),('rubik-700','rubik',700)):
    c=f'.f/{out}.woff2'
    if not os.path.exists(c):
        fs=[]
        for sub in('latin','latin-ext'):
            t=TTFont(f'node_modules/@fontsource/{slug}/files/{slug}-{sub}-{w}-normal.woff2');t.flavor=None;p=f'.f/{out}-{sub}.ttf';t.save(p);fs.append(p)
        m=Merger().merge(fs);m.flavor='woff2';m.save(c)
    cm=TTFont(c).getBestCmap();miss=[x for x in need if ord(x) not in cm];assert not miss,(out,miss);shutil.copy(c,'dist/fonts/')
v=str(int(time.time()))
for f in('index.html','style.css'):open('dist/'+f,'w').write(open('src/'+f).read().replace('__V__',v))
open('dist/.nojekyll','w').close();
for f in('icon.svg','icon-192.png','icon-512.png','sw.js'):shutil.copy('src/'+f,'dist/')
shutil.copytree('src/test','dist/test')
json.dump({"name":"Jahodový ostrov","short_name":"Ostrov","lang":"cs","start_url":"./","display":"fullscreen","orientation":"portrait","background_color":"#4aa6c9","theme_color":"#4aa6c9","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"},{"src":"icon.svg","sizes":"any","type":"image/svg+xml","purpose":"any"}]},open('dist/manifest.webmanifest','w'),ensure_ascii=False)
es=['npx','esbuild','src/main.js','--bundle','--format=iife','--target=es2022','--minify','--legal-comments=eof','--charset=utf8','--log-level=warning']
subprocess.check_call(es+['--define:TEST=false','--alias:brokers=./src/brokers.js','--outfile=dist/app.js'])
shutil.rmtree('dist-test',ignore_errors=True);shutil.copytree('dist','dist-test')
subprocess.check_call(es+['--define:TEST=true','--alias:brokers=./test-brokers.js','--outfile=dist-test/app.js'])
print('sestaveno',os.path.getsize('dist/app.js')//1024,'kB')
