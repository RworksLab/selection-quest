a=open('src/art.js').read(); i=a.index("document.addEventListener")
a=a.replace("e.key==='3')","e.key==='3'||e.key==='4')")
# 枠の画像はCSS変数にする
frames="""for(const k of ['silver','gold','blue','purple','red']){const s=document.documentElement.style,u=`url(${IMG['f_'+k]})`;s.setProperty('--f-'+k+'-src',u);if(k==='silver')s.setProperty('--f-silver',u)}
"""
open('index.html','w').write(open('src/head.html').read()+open('src/assets.js').read()+frames+open('src/core.js').read()+a[:i]+open('src/sfx.js').read()+open('src/ui.js').read()+a[i:])
