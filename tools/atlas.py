from PIL import Image
import base64,io,json
enemies='slime bat skeleton rogue ghost mage golem spider demon'.split()
big='chest1 chest2 chest3 chest4 altar portal camp sign statue'.split()
icons='sword swords blades heart heart2 shield shieldp boot wing hourglass star bag fire boom skull pfire broken question paw key scroll coin potr potg potb drop sprout target book bolt crown crown2 gear map feather'.split()
frames='f_silver f_blue f_gold f_purple f_red'.split()
out={}
def enc(n,maxh):
    im=Image.open(f'assets/sprites/{n}.png').convert('RGBA')
    if maxh and im.height>maxh: im=im.resize((round(im.width*maxh/im.height),maxh),Image.LANCZOS)
    im=im.quantize(160,method=Image.FASTOCTREE)
    b=io.BytesIO(); im.save(b,'PNG',optimize=True)
    out[n]='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
for n in enemies: enc(n,120)
for n in big: enc(n,100)
for n in icons: enc(n,64)
for n in frames: enc(n,0)
for n in ['bg_ground','bg_fore','bg_far']+['hawkf0', 'hawkf1', 'hawkf2', 'hawkf3', 'hawkf4', 'hawkf5', 'hawkf6', 'hawkf7', 'dragon_idle', 'dragon_breath', 'fx_boom', 'fx_bolt']: enc(n,0)
lg=Image.open('assets/sprites/logo.png').convert('RGBA');lg=lg.resize((460,round(lg.height*460/lg.width)),Image.LANCZOS).quantize(200,method=Image.FASTOCTREE)
b=io.BytesIO();lg.save(b,'PNG',optimize=True);out['logo']='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
import json
inf=json.load(open('tools/hero_info.json'));F=120/inf['idle'][1]
anch={}
for n,(w,h,cx) in inf.items():
    im=Image.open(f'assets/sprites/hero_{n}.png').convert('RGBA');W,H=round(w*F),round(h*F);im=im.resize((W,H),Image.LANCZOS);_a=im.getchannel('A').point(lambda v:255 if v>127 else 0);im.putalpha(_a);im=im.quantize(200,method=Image.FASTOCTREE)
    b=io.BytesIO();im.save(b,'PNG',optimize=True);out['hero_'+n]='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode();anch[n]=[W,H,cx]
out['title']='data:image/jpeg;base64,'+base64.b64encode(open('assets/sprites/title.jpg','rb').read()).decode()
open('src/assets.js','w').write('const IMG='+json.dumps(out)+';\nconst HERO='+json.dumps(anch)+';\n')
for n in frames: print(n,Image.open(f'assets/sprites/{n}.png').size)
