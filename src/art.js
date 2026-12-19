
/* ===== ドット絵 ===== */
const PAL={k:'#14121f',w:'#f4f1e4',s:'#e8b48a',r:'#c94452',b:'#4a78d0',d:'#2d4680',g:'#63b45c',G:'#3b7a46',y:'#f2c14e',m:'#8d92a8',M:'#565b73',p:'#7a4fa0',P:'#45295f',n:'#8a5a3a'};
const ART={
hero:['.......kkkkk........','.....kkwwwwwkk......','....kwwwwwwwwwk.....','...kwwwwmwwwwwwk....','..kwwwwmkssmwkk.....','..kwwwmkssssskk.....','..kwwmkskbsbsk......','..kwwk.kssssk.......','..kwk.kkkrrkk.......','...k.kddkbbkdk......','..kkwwkddbbddkk.....','.kwwwwkddyyddsk.....','.kwwwmkdddddkk......','kwwwmkkddddddk......','kwmmk.kkkkkkk.......','kmk...kddk.kddk.....','.k....knnk.knnk.....','.....knnnk.knnnk....'],
hawk:['n...........n...','nn.........nn...','nnn.......nnn...','.nnnn...nnnn.....','..nnnnnnnnnwww...','...knnnnnnwwkwyy.','....knnwwwwwwy...','..nnnnkwwwwk.....','.nn.....yy.......'],
hawkd:['.................','.................','.................','.................','..nnnnnnnnnwww...','nnnnnnnnnnwwkwyy.','.nnnnnnwwwwwwy...','..nnnnkwwwwk.....','..nnnn..yy.......','.nnn.............','nn...............'],
slime:['....kkkk....','..kkggggkk..','.kggwgggggk.','.kgwggggggk.','kggkggggkggk','kggkggggkggk','kgggggggggGk','kGggggggggGk','.kGGGGGGGGk.','..kkkkkkkk..'],
bat:['k............k','kk..........kk','kpk..k..k..kpk','kppk.kkkk.kppk','kpppkpppPkpppk','kPppprpprppPPk','.kPkppwwppkPk.','..k.kppppk.k..','.....kPPk.....','......kk......'],
goblin:['...kkkk.....','k.kggggk..k.','kkgggggggkk.','.kgkrgkrgk..','..kggggggk..','..kgwkwggk..','...kkkkkk...','..knnnnnnkm.','.kgknnnnkgm.','.kgknyynkmm.','...knnnnk...','...kgk.kgk..','..kGGk.kGGk.'],
skeleton:['...kkkkk....','..kwwwwwk...','..kwkwkwk...','..kwkwkwk..m','..kwwwwwk..m','...kwkwk...m','....kwk...km','..kwwwwwkkyk','..wk.kwk.kw.','.....kwk....','....kwwwk...','....kwkwk...','...kwk.kwk..','...kk...kk..'],
golem:['....kkkkkk....','...kmmmmmmk...','...kmykmykk...','.kkkmmmmmmkkk.','kmmmkMMMMkmmmk','kmMmmmmmmmmMmk','kmMkmGGmmmkMmk','kmMkmmGmmmkMmk','kmmkMmmmmMkmmk','.kkkMMMMMMkkk.','...kmmkkmmk...','...kmMk.kmMk..','..kMMMk.kMMMk.'],
dragon:['.....k...k..............','....kyk.kyk.............','....kkkkkkk.............','...kPpppppPk.....k......','..kpyypppppk....kPk.....','.kppkypppppk...kPrPk....','kpppppppppPk..kPrrrPk...','kwkwkkpppPPk.kPrrrrrPk..','.kkkk.kppPk.kPrrrrrrrPk.','......kpppkkPrrrPPPPPPk.','.....kpppppppPPPpppPk...','....kpyyppppppppppppPk..','....kyyyppppppppppppPk.k','....kyyyyppppppppppPkkPk','.....kyyykppPkkpppPkPPk.','......kkk.kpPk.kppPkkk..','.........kwwwk.kwwwk....'],
chest:['.kkkkkkkk.','knnnnnnnnk','kyyyyyyyyk','knnnkknnnk','knnkyyknnk','knnnkknnnk','kyyyyyyyyk','kkkkkkkkkk'],
shrine:['....kk....','...kwwk...','..kmmmmk..','.kmmyymmk.','..kmmmmk..','..kmMMmk..','..kmMMmk..','.kMMMMMMk.','kkkkkkkkkk']};
/* (cx, 足元y) に描く */
function sprite(c,name,cx,by,flip,tint){
  const rows=ART[name],w=Math.max(...rows.map(r=>r.length)),x0=Math.round(cx-w/2),y0=Math.round(by-rows.length);
  const face=flip&&(name==='goblin'||name==='skeleton');
  rows.forEach((row,y)=>{for(let x=0;x<row.length;x++){const ch=row[x];if(ch==='.')continue;c.fillStyle=tint||PAL[ch];c.fillRect(x0+(face?w-1-x:x),y0+y,1,1)}});
}
const PICS={};for(const k in IMG){const i=new Image();i.src=IMG[k];PICS[k]=i}
/* 鷹：羽上げ・羽下げの2コマを同じ縮尺で、中心を合わせて描く */
function hawkImg(c,key){const i=PICS[key];if(!i||!i.complete||!i.width)return;const k=.15,w=i.width*k,h=i.height*k;c.imageSmoothingEnabled=true;c.drawImage(i,-w*.5,-h*.5,w,h);c.imageSmoothingEnabled=false}
/* 黒竜：左向きに反転して、足元の中心を (x, by) に合わせる。炎を吐く絵は、ボスが攻撃した直後だけ */
const DRAG={"dragon_idle": [306, 204, 0.386], "dragon_breath": [434, 203, 0.246]};
function dragon(c,x,by,hgt,breath){const key=breath?'dragon_breath':'dragon_idle',i=PICS[key];if(!i||!i.complete||!i.width)return;const d=DRAG[key],k=hgt/DRAG.dragon_idle[1],w=d[0]*k,h=d[1]*k;
  c.save();c.imageSmoothingEnabled=true;c.translate(x,by);c.scale(-1,1);c.drawImage(i,-d[2]*w,-h,w,h);c.restore();c.imageSmoothingEnabled=false}
function put(c,name,cx,by,hgt){const i=PICS[name];if(!i.complete||!i.width)return;const w=i.width*hgt/i.height;c.drawImage(i,cx-w/2,by-hgt,w,hgt)}
/* 主人公。足元の中心を (cx, by) に合わせて描く。ポーズは run1 run2 idle idle2 atk down */
function hero(c,cx,by,pose='idle'){const d=HERO[pose],i=PICS['hero_'+pose],k=58/HERO.idle[1];if(!i||!i.complete||!i.width)return;c.drawImage(i,cx-d[0]*k*d[2],by-d[1]*k,d[0]*k,d[1]*k)}
/* 背景（夜の森と古城） */
const THEME=[
 ['#2b2f6b','#7a78c0','#3c4380','#27335c','#182540','#3f7a4a','#2b2433'],
 ['#355a8c','#9bc0d8','#4a6a90','#2f5a66','#1c3b40','#5c9a52','#3a2f2c'],
 ['#1c0f33','#6a3a86','#3a2456','#281a42','#160f28','#4a5a3c','#241a26'],
 ['#3a2a52','#c08a78','#5a466a','#3c3152','#241c36','#8a7a44','#33262a'],
 ['#2a0d18','#a0443c','#521f34','#381424','#200b16','#6a4034','#241418']];
const rand=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
/* 背景：青空＋遠景＋中景（遺跡と茂み）＋流れる地面。画像は左右反転しながら並べてつなぐ */
const TINT=[null,'#2aa88a22','#3a1a6a55','#ff8a4a38','#a01e2a55'];
/* 左右の端をなじませて、反転せずにそのまま繰り返せる画像にする（端の15%を重ねて溶かす） */
function seamless(img){
  if(img._s)return img._s;const w=img.width,h=img.height,F=Math.round(w*.15),Wn=w-F,o=document.createElement('canvas');o.width=Wn;o.height=h;
  const c=o.getContext('2d');c.drawImage(img,0,0,Wn,h,0,0,Wn,h);
  const t=document.createElement('canvas');t.width=F;t.height=h;const d=t.getContext('2d');
  d.drawImage(img,Wn,0,F,h,0,0,F,h);d.globalCompositeOperation='destination-in';
  const g=d.createLinearGradient(0,0,F,0);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');d.fillStyle=g;d.fillRect(0,0,F,h);
  /* 先頭F幅：元の画像の先頭を、末尾側の絵へ溶かし込む */
  c.clearRect(0,0,F,h);c.drawImage(img,0,0,F,h,0,0,F,h);c.drawImage(t,0,0);
  return img._s=o;
}
function bgLayer(c,img,dx,dy,w,h,par,scroll,W,flip=true){
    const off=scroll*par,b=Math.floor(off/w);
  for(let k=b;;k++){const x=k*w-off;if(x>=W)break;
    if(flip&&(k&1)){c.save();c.translate(x+w,dy);c.scale(-1,1);c.drawImage(img,0,0,w+.6,h);c.restore()}else c.drawImage(img,x,dy,w+.6,h)}
}
function backdrop(c,W,H,gy,scroll,tint){
  const g=c.createLinearGradient(0,0,0,gy+4);g.addColorStop(0,'#3f8fe0');g.addColorStop(.5,'#8cc8f4');g.addColorStop(.85,'#d5eeff');g.addColorStop(1,'#eef8ff');c.fillStyle=g;c.fillRect(0,0,W,H);
  const far=PICS.bg_far,fore=PICS.bg_fore,gr=PICS.bg_ground;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(far&&far.complete&&far.width){const h=gy*.92,w=far.width*h/far.height;bgLayer(c,far,0,gy+4-h,w,h,.08,scroll,W,false)}
  if(fore&&fore.complete&&fore.width){const h=Math.max(54,H*.31),w=fore.width*h/fore.height;bgLayer(c,fore,0,gy+7-h,w,h,.5,scroll,W,false)}
  if(gr&&gr.complete&&gr.width){const SURF=32,s=(H-gy)/(gr.height-SURF),h=gr.height*s,w=gr.width*s;bgLayer(c,gr,0,gy-SURF*s,w,h,1,scroll,W)}
  else{c.fillStyle='#4a3a30';c.fillRect(0,gy,W,H-gy);c.fillStyle='#5fb04a';c.fillRect(0,gy,W,6)}
  c.imageSmoothingEnabled=false;
  if(TINT[tint]){c.fillStyle=TINT[tint];c.fillRect(0,0,W,H)}
}
function sizeCanvas(cv){
  const W0=cv.clientWidth,H0=cv.clientHeight;if(!W0||!H0)return null;
  const dpr=Math.min(3,(devicePixelRatio||1)*(window.ZOOM||1)),scale=Math.min(H0/200,W0/(H0>W0?300:380)),W=W0/scale,H=H0/scale;
  const pw=Math.round(W0*dpr),ph=Math.round(H0*dpr);if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph}
  const c=cv.getContext('2d');c.setTransform(scale*dpr,0,0,scale*dpr,0,0);c.imageSmoothingEnabled=false;return {c,W,H};
}
function homeScene(cv){
  const v=sizeCanvas(cv);if(!v)return;const {c,W,H}=v,gy=H-(cv.clientHeight>cv.clientWidth?96:52);
  /* タイトル用の一枚絵を、画面いっぱいにはみ出し収め（縦画面は主人公のいる左寄りを中心に）で表示 */
  const paint=()=>{const i=PICS.title;if(!i||!i.complete||!i.width){c.fillStyle='#10162e';c.fillRect(0,0,W,H);return}
    const k=Math.max(W/i.width,H/i.height),w=i.width*k,h=i.height*k,fx=cv.clientHeight>cv.clientWidth?.38:.5;
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(i,-(w-W)*fx,-(h-H)*.5,w,h);c.imageSmoothingEnabled=false};
  paint();PICS.title.decode().then(paint).catch(()=>{});
}
/* 流れてくる物の種類ごとの絵・大きさ・立ち止まる位置 */
const PROP={chest:n=>['chest'+(1+n%4),36,52],shrine:()=>['altar',58,58],fork:()=>['sign',54,52]};
function render(){
  const v=sizeCanvas(G.cv);if(!v)return;const {c,W,H}=v,r=G.run;
  const gy=H-46,R=(x,y,w,hh,col)=>{c.fillStyle=col;c.fillRect(x,y,w,hh)};
  const hx=Math.round(W*.3),ex=hx+66,a=r.ahead;
  /* 地面と物は同じだけ左へ流れる */
  if(G.seg!==a){
    if(G.seg)G.scroll+=(1-G.segK)*G.segD;
    G.seg=a;G.segK=0;
    if(a)G.segD=a.kind==='boss'?W+80-(ex+56):a.foes?W+40-ex:W+40-(hx+PROP[a.kind](0)[2]);
  }
  let far=0;
  if(a){const k=clamp((r.p-a.from)/Math.max(.01,a.at-a.from),0,1);G.scroll+=(k-G.segK)*G.segD;G.segK=k;far=(1-k)*G.segD}
  backdrop(c,W,H,gy,G.scroll,ROUTES[r.route].tint);
  const walking=!r.foes.length&&!r.queue.length&&!G.modal&&!r.over&&G.wait<=0,bob=walking&&Math.floor(G.walk*6)%2?2:0,t=performance.now();
  /* 通り過ぎる物 */
  G.passed=G.passed.filter(o=>{const [img,hgt,off]=PROP[o.what](o.n);if(o.s0==null)o.s0=G.scroll;const x=hx+off-(G.scroll-o.s0);put(c,img,x,gy+4,hgt);return x>-60});
  /* 近づいてくる物 */
  if(a&&!a.foes){const [img,hgt,off]=PROP[a.kind](r.chests+1);put(c,img,hx+off+far,gy+4,hgt)}
  if(a&&a.kind==='boss')put(c,'portal',ex+96+far,gy+4,90);
  const atk=G.swing>0&&!G.modal&&!r.queue.length,lunge=atk?10:0;
  const pose=r.over==='dead'?'down':atk?'atk':walking?(Math.floor(G.walk*5)%2?'run1':'mid'):'idle';
  hero(c,hx+(r.over==='dead'?0:lunge),gy+4-bob,pose);
  const list=r.foes.length?r.foes:a&&a.foes||[],away=r.foes.length?0:far;
  const n=list.length,gap=Math.min(48,Math.max(0,W-ex-30)/Math.max(1,n-1));
  for(let i=n-1;i>=0;i--){
    const f=list[i],E=ENEMIES[f.type],elite=f.kind==='elite',hgt=E.h*(elite?1.25:1);
    const x=away+ex+(f.type==='dragon'?56:i*gap)-(G.bite>0&&i===0?10:0),fly=f.type==='bat'||f.type==='ghost'?12+Math.sin(t/160+i)*4:0;
    c.save();if(i===0&&G.swing>.08)c.filter='brightness(2)';
    if(f.type==='dragon')dragon(c,x,gy+3,hgt,G.breath>0);
    else if(E.img)put(c,E.img,x,gy+3-fly,hgt);else{c.translate(x,gy+3);c.scale(5,5);sprite(c,f.type,0,0)}
    c.restore();
    if(f.kind!=='boss'&&r.foes.length){const bw=n>1?28:40,top=gy-fly-hgt-7-(n>1&&i%2?7:0);R(x-bw/2,top,bw,5,'#14121f');R(x-bw/2+1,top+1,(bw-2)*Math.max(0,f.hp),3,'#e0565b');
      if(elite)put(c,'crown',x,top-2,14)}}
  if(G.boom>0&&r.foes.length)for(let i=0;i<8;i++)put(c,'fx_boom',ex+Math.random()*(20+(n-1)*gap)-10,gy-Math.random()*20+10,30);
  /* 鷹。6羽までは主人公の斜め上に並べ、それ以上は左上いっぱいに散らして最大60羽まで描く（重なってよい） */
  const hn=hawkCount(r);
  if(hn&&r.over!=='dead'){
    const dive=G.dive>0?Math.sin((1-G.dive/.22)*Math.PI):0,fr=v=>v-Math.floor(v);
    for(let i=0;i<Math.min(60,hn);i++){
      let x,y;
      if(i<6){x=hx-34+(i%3)*24-(i>2?12:0);y=gy-84-(i>2?18:0)}
      else{x=10+fr(Math.sin(i*12.9898)*43758.5453)*(hx+28-10);y=20+fr(Math.sin(i*78.233)*24634.6345)*(gy-62-20)}
      y+=Math.sin(t/220+i*1.7)*3;
      c.save();c.translate(x+(ex-x)*dive*.8,y+(gy-24-y)*dive);hawkImg(c,'hawkf'+(Math.floor(t/70+i*3)%8));c.restore()}
  }
  if(G.bolt>0&&r.foes.length)for(let i=0;i<Math.min(3,r.foes.length);i++)put(c,'fx_bolt',ex+i*gap,gy+4,H*.62);
  c.textAlign='center';c.lineJoin='round';
  for(const f of G.fx){const x=f.x===1?ex:f.x===0?hx:W/2,y=(f.x===.5?H*.4:gy-52)-Math.max(0,f.t)*30;
    c.font=`900 ${f.big?21:15}px "Zen Kaku Gothic New", sans-serif`;c.lineWidth=4;c.strokeStyle='#14121f';c.strokeText(f.text,x+f.dx*2,y);c.fillStyle=f.color;c.fillText(f.text,x+f.dx*2,y)}
}
/* PC：横長で大きい画面は、画面全体を拡大して表示する（中身のレイアウトは小さい横画面と同じ） */
const rotPref=()=>{try{return JSON.parse(localStorage.getItem('shusha-pref-v1')||'{}').rot!==false}catch(e){return true}};
function fitZoom(){const vw=innerWidth,vh=innerHeight,rot=rotPref()&&vh>vw,W=rot?vh:vw,H=rot?vw:vh,z=(!rot&&W>=900&&W>H)?Math.min(2.4,Math.max(1,Math.min(W/820,H/460))):1;window.ZOOM=+z.toFixed(3);const d=document.documentElement;d.style.setProperty('--z',window.ZOOM);d.style.setProperty('--h',innerHeight+'px');d.style.setProperty('--rw',vh+'px');d.style.setProperty('--rh',vw+'px');d.classList.toggle('rotm',rot);d.classList.toggle('zoomed',window.ZOOM>1.02)}
fitZoom();let _rz;addEventListener('resize',()=>{const o=window.ZOOM;fitZoom();if(o!==window.ZOOM&&!G?.run){clearTimeout(_rz);_rz=setTimeout(()=>{if(typeof home==='function'&&app.querySelector('.scene'))home()},150)}});
document.addEventListener('keydown',e=>{if(G?.modal&&(e.key==='1'||e.key==='2'||e.key==='3')){G.modal.querySelectorAll('.card')[+e.key-1]?.click()}});
home();watchUpdate();
</script>
