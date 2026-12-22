import subprocess,shutil,os,time,math,io
from fontTools.merge import Merger
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
shutil.rmtree('dist',ignore_errors=True);os.makedirs('dist/fonts');os.makedirs('.f',exist_ok=True)
need="áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ×·…‹›"
for out,slug,w in(('titan-one','titan-one',400),('rubik-500','rubik',500),('rubik-700','rubik',700)):
    fs=[]
    for sub in('latin','latin-ext'):
        t=TTFont(f'node_modules/@fontsource/{slug}/files/{slug}-{sub}-{w}-normal.woff2');t.flavor=None;p=f'.f/{out}-{sub}.ttf';t.save(p);fs.append(p)
    m=Merger().merge(fs);m.flavor='woff2';m.save(f'dist/fonts/{out}.woff2')
    c=TTFont(f'dist/fonts/{out}.woff2').getBestCmap();miss=[x for x in need if ord(x) not in c];assert not miss,(out,miss);print(out,'česky OK',os.path.getsize(f'dist/fonts/{out}.woff2')//1024,'kB')
v=str(int(time.time()))
for f in('index.html','style.css'):open('dist/'+f,'w').write(open('src/'+f).read().replace('__V__',v))
open('dist/.nojekyll','w').close()
open('dist/manifest.webmanifest','w').write('{"name":"Vrhači nožů","short_name":"Vrhači","lang":"cs","start_url":"./","display":"fullscreen","orientation":"portrait","background_color":"#b92a2c","theme_color":"#7d1a22","icons":[{"src":"icon.svg","sizes":"any","type":"image/svg+xml","purpose":"any"}]}')
shutil.copy('src/icon.svg','dist/icon.svg')
es=['npx','esbuild','src/game.js','--bundle','--format=iife','--target=es2022','--minify','--legal-comments=eof','--charset=utf8','--log-level=warning']
subprocess.check_call(es+['--define:TEST=false','--alias:strategies=./src/strat.prod.js','--outfile=dist/app.js'])
shutil.rmtree('dist-test',ignore_errors=True);shutil.copytree('dist','dist-test')
subprocess.check_call(es+['--define:TEST=true','--alias:strategies=./src/strat.test.js','--outfile=dist-test/app.js'])
