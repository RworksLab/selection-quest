from PIL import Image
import numpy as np, cv2
from scipy import ndimage as nd
im=np.array(Image.open('/mnt/user-data/attachments/05d08f16-8183-590b-9172-2fbc1e881bec/6c498a65-image.png').convert('RGB'))
def row(y0,y1,names,xs): return {n:(a,y0,b,y1) for n,(a,b) in zip(names,xs)}
B={}
B.update(row(28,264,['f_silver','f_blue','f_gold','f_purple','f_red'],[(22,195),(214,387),(406,577),(598,768),(789,966)]))
B['panel']=(988,8,1512,266)
B.update(row(290,445,['slime','bat','skeleton','rogue','ghost','mage','golem','spider','demon'],[(32,180),(188,384),(394,536),(548,682),(712,812),(844,990),(998,1152),(1180,1346),(1360,1500)]))
B.update(row(458,598,['chest1','chest2','chest3','chest4','altar','portal','camp','sign','statue'],[(32,188),(210,356),(372,530),(550,692),(704,882),(894,1040),(1054,1234),(1254,1366),(1370,1510)]))
B.update(row(620,718,['sword','swords','blades','heart','heart2','shield','shieldp','boot','wing','hourglass','clover','star','bag'],[(46,138),(166,256),(282,402),(444,532),(560,650),(676,756),(776,878),(900,998),(1016,1112),(1168,1238),(1256,1336),(1342,1420),(1428,1512)]))
B.update(row(724,810,['fire','snow','bolt','poison','drop','swirl','spark','target','boom','bomb','magnet','feather','paw','bone','fang','sprout'],[(44,122),(144,222),(240,302),(322,394),(418,480),(502,592),(624,698),(722,802),(820,908),(926,996),(1024,1096),(1120,1188),(1208,1290),(1298,1370),(1380,1436),(1442,1512)]))
B.update(row(814,902,['skull','pfire','broken','shielddn','down','up','snow2','dust','swirl2','ban','question','bang','key','map','gear'],[(38,108),(132,206),(230,314),(340,414),(436,506),(530,606),(630,704),(728,808),(832,908),(944,1022),(1052,1112),(1152,1204),(1234,1308),(1328,1418),(1428,1508)]))
B.update(row(916,1006,['coin','gem','crystal','potr','potb','potg','orb','crown','crown2','medal','book','scroll','dice'],[(58,134),(178,250),(292,366),(404,470),(502,568),(598,664),(698,780),(814,920),(948,1040),(1062,1142),(1164,1258),(1290,1372),(1416,1492)]))
out={}
GC='f_purple f_red bat rogue mage golem spider demon altar camp sign statue chest3 snow swirl pfire dust swirl2 orb spark bomb'.split()
for n,(x0,y0,x1,y1) in B.items():
    c=im[y0:y1,x0:x1]
    dark=(c.max(axis=2)<58).astype(np.uint8)
    dark=cv2.morphologyEx(dark,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
    m=nd.binary_fill_holes(dark)
    m=nd.binary_opening(m,iterations=1)
    lab,k=nd.label(m)
    if k:
        sizes=nd.sum(m,lab,range(1,k+1))
        m=np.isin(lab,[i+1 for i,s in enumerate(sizes) if s>max(60,sizes.max()*0.06)])
    ys,xs=np.where(m)
    if len(ys)==0 and n not in GC: print("EMPTY",n); continue
    if len(ys): rgba=np.dstack([c,(m*255).astype(np.uint8)])[ys.min():ys.max()+1,xs.min():xs.max()+1]
    if n in GC:
        pad=10
        c2=im[y0-pad:y1+pad,x0-pad:x1+pad]; big=cv2.cvtColor(c2,cv2.COLOR_RGB2BGR)
        mk=np.full(c2.shape[:2],cv2.GC_PR_BGD,np.uint8)
        dk=(c2.max(axis=2)<58)
        mk[pad:-pad,pad:-pad]=cv2.GC_PR_FGD
        mk[:pad,:]=mk[-pad:,:]=mk[:,:pad]=mk[:,-pad:]=cv2.GC_BGD
        mk[dk & (mk==cv2.GC_PR_FGD)]=cv2.GC_FGD
        cv2.grabCut(big,mk,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK)
        m=nd.binary_fill_holes((mk==cv2.GC_FGD)|(mk==cv2.GC_PR_FGD))
        lab,k=nd.label(m); sizes=nd.sum(m,lab,range(1,k+1))
        m=np.isin(lab,[i+1 for i,z in enumerate(sizes) if z>max(60,sizes.max()*0.08)])
        ys,xs=np.where(m)
        rgba=np.dstack([c2,(m*255).astype(np.uint8)])[ys.min():ys.max()+1,xs.min():xs.max()+1]
    out[n]=Image.fromarray(rgba,'RGBA'); out[n].save(f'spr/{n}.png')
# 確認用
names=list(out); W=13; cell=150
sheet=Image.new('RGB',(W*cell,((len(names)+W-1)//W)*cell),(255,0,255))
from PIL import ImageDraw
d=ImageDraw.Draw(sheet)
for i,n in enumerate(names):
    s=out[n].copy(); s.thumbnail((cell-14,cell-18)); x,y=(i%W)*cell,(i//W)*cell
    sheet.paste(s,(x+7,y+4),s); d.text((x+4,y+cell-12),n,fill=(0,0,0))
sheet.save('sheet.png')

# 背景がぼけている（なめらか）ことを利用して、外周から塗りつぶして抜く
for n in 'bat rogue mage golem spider demon camp sign statue bomb'.split():
    x0,y0,x1,y1=B[n]; pad=8
    c=im[y0-pad:y1+pad,x0-pad:x1+pad].copy(); h,w=c.shape[:2]
    big=cv2.cvtColor(c,cv2.COLOR_RGB2BGR)
    barrier=(c.max(axis=2)<34)
    mask=np.zeros((h+2,w+2),np.uint8); mask[1:-1,1:-1][barrier]=1
    seeds=[(x,y) for x in range(0,w,4) for y in (0,h-1)]+[(x,y) for y in range(0,h,4) for x in (0,w-1)]
    for s in seeds:
        if mask[s[1]+1,s[0]+1]: continue
        cv2.floodFill(big,mask,s,0,(5,5,5),(5,5,5),4|cv2.FLOODFILL_MASK_ONLY|(2<<8))
    m=nd.binary_fill_holes(mask[1:-1,1:-1]!=2)
    m=nd.binary_opening(m,iterations=2)
    lab,k=nd.label(m); sizes=nd.sum(m,lab,range(1,k+1))
    m=np.isin(lab,[i+1 for i,z in enumerate(sizes) if z>max(150,sizes.max()*0.08)])
    ys,xs=np.where(m)
    Image.fromarray(np.dstack([c,(m*255).astype(np.uint8)])[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA').save(f'spr/{n}.png')
chk=Image.new('RGB',(1500,320),(255,0,255))
for i,n in enumerate('bat rogue mage golem spider demon camp sign statue bomb'.split()):
    s=Image.open(f'spr/{n}.png'); s.thumbnail((290,155)); chk.paste(s,((i%5)*300,(i//5)*160),s)
chk.save('chk.png')
