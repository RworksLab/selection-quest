a=open('src/art.js').read(); i=a.index("document.addEventListener")
a=a.replace("e.key==='3')","e.key==='3'||e.key==='4')")
# 枠の画像はCSS変数にする
frames="""for(const k of ['silver','gold','blue','purple','red']){const s=document.documentElement.style,u=`url(${IMG['f_'+k]})`;s.setProperty('--f-'+k+'-src',u);if(k==='silver')s.setProperty('--f-silver',u)}
"""
import time,json
_html=(open('src/head.html').read()+open('src/assets.js').read()+frames+open('src/core.js').read()+a[:i]+open('src/sfx.js').read()+open('src/ui.js').read()+a[i:])
_b=time.strftime('%Y%m%d%H%M%S')
_html=_html.replace('__BUILD__',_b)
open('index.html','w').write('<!doctype html>\n<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><link rel="manifest" href="manifest.json"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#0f0d22">\n'+_html+'\n</html>\n')
open('version.json','w').write(json.dumps({'build':_b}))
