/* ===== ルール（画面に依存しない部分） ===== */
const STAT={atk:'攻撃力',hp:'最大HP',def:'防御力',spd:'攻撃速度',move:'移動速度',crit:'クリティカル率',critd:'クリティカルダメージ',leech:'吸血',regen:'自然回復',xp:'獲得経験値',score:'獲得スコア',boom:'爆発',guard:'ダメージ無効化',khe:'撃破時回復',miss:'空振り',pain:'痛恨',cut:'被ダメージ軽減',hcap:'被ダメージ上限',reflect:'反射',first:'初撃軽減',open:'先制',fin:'トドメ',combo:'連撃'};
const POINT=['crit','leech','regen','boom','guard','khe','miss','pain']; /* 足し合わせる割合 */
const TYPES=['加算・減算','倍率','確率','条件付き','トレードオフ','ルール変更','ペット'];
const COND={
  low:['HPが30%以下の間',c=>c.hp<=0.3],half:['HPが50%以下の間',c=>c.hp<=0.5],full:['HPが満タンの間',c=>c.hp>=0.999],
  many:['敵が3体以上なら',c=>c.n>=3],solo:['敵が1体なら',c=>c.n===1],boss:['ボス戦中は',c=>c.boss],elite:['エリート戦では',c=>c.elite],
  long:['戦闘が10秒を超えると',c=>c.t>10],fast:['攻撃速度が3回/秒以上なら',c=>c.spd>=3],sharp:['クリティカル率50%以上なら',c=>c.crit>=0.5],
  tough:['最大HPが1,000以上なら',c=>c.mhp>=1000],cursed:['マイナス強化を3回以上取得すると',c=>c.minus>=3],
  vigor:['残りHPが多いほど',()=>true]};
const RULE={
  chest:v=>'宝箱の選択肢が1つ減る（最小1択）',
  extra:()=>'レベルアップ時の選択肢が1つ増える（最大4択）',horde:()=>'敵の出現数 ×2（最大8体）',
  bounty:()=>'ボス撃破報酬 ×3',mend:()=>'強化を取得するたびHPが10%回復する',
  dark:()=>'以後、マイナス強化を取得するたび攻撃力 ×1.3'};

/* ===== ペット。種類を増やすときは PETS に足し、強化の fx の4番目に種類を書く ===== */
const PETS={hawk:{name:'鷹',atk:5,spd:0.8,downChance:0.1}};
const PET_TEXT={
  summon:v=>`鷹を${v}羽召喚する（被弾時10%で1羽が戦闘終了まで離脱）`,
  cadd:v=>`鷹の数 ${v<0?'−':'+'}${Math.abs(v)}`,cmul:v=>`鷹の数 ×${v}`,
  aadd:v=>`鷹の攻撃力 ${v<0?'−':'+'}${Math.abs(v)}`,amul:v=>`鷹の攻撃力 ×${v}`,
  aref:v=>`プレイヤーの攻撃力の${v*100}%を鷹の攻撃力に加算`,href:v=>`プレイヤーの最大HPの${v*100}%を鷹の攻撃力に加算`,
  spct:v=>`鷹の攻撃速度 ${v<0?'−':'+'}${Math.abs(v)*100}%`,smul:v=>`鷹の攻撃速度 ×${v}`,
  bdef:v=>`鷹1羽につき防御力 ${v<0?'−':'+'}${Math.abs(v)}`,batk:v=>`鷹1羽につき攻撃力 ${v<0?'−':'+'}${Math.abs(v)}`,bhp:v=>`鷹1羽につき最大HP ${v<0?'−':'+'}${Math.abs(v)}`,
  bdodge:v=>`鷹1羽につき回避率 ${v<0?'−':'+'}${+(Math.abs(v)*100).toFixed(1)}%（上限40%）`,bxp:v=>`鷹1羽につき獲得経験値 ${v<0?'−':'+'}${+(Math.abs(v)*100).toFixed(1)}%`,bcritd:v=>`鷹1羽につきクリティカルダメージ ${v<0?'−':'+'}${+(Math.abs(v)*100).toFixed(1)}%`,
  pierce:()=>'鷹の攻撃が貫通する（後ろの敵全員に50%）',multi:()=>'鷹の攻撃が前の敵3体まで命中する',
  bolt:v=>`鷹の攻撃時${v*100}%で雷（敵全体に鷹の攻撃の2倍）`,poison:()=>'鷹の攻撃で毒（3秒間、毎秒 鷹の攻撃の30%）',
  mend:()=>'鷹が攻撃するたび最大HPの0.2%回復（1羽ごと・1回5%まで）',rally:()=>'鷹が攻撃するたび攻撃力 +0.1（1羽ごと・冒険中ずっと）',
  immortal:()=>'鷹が倒されなくなる（離脱しない）',allcrit:()=>'鷹の攻撃が必ずクリティカル（倍率はプレイヤーと同じ）',
  cost:v=>`鷹が攻撃するたびHP −${v}（1羽ごと）`};
const REMOVED={}; /* 廃止した強化と、解放に使ったポイント */
const POOL=(()=>{
  const list=[],add=(id,name,type,fx,price)=>list.push({id,name,type,fx,price});
  const adj={0.1:'呪われた',0.5:'錆びた',0.8:'鈍い',0.9:'くたびれた',1.05:'ささやかな',1.1:'たしかな',1.2:'磨いた',1.3:'鍛えた',1.5:'猛き',2:'倍加の',3:'三重の',5:'英雄の',10:'竜の',100:'巨神の',1000:'神話の'};
  const noun={atk:'腕力',hp:'生命',spd:'早業',guard:'守り',critd:'急所突き',xp:'学び',score:'名声',move:'健脚'};
  const mults={
    atk:[0.1,0.5,0.8,0.9,1.05,1.1,1.2,1.3,1.5,2,3,5,10,100,1000],
    hp:[0.1,0.5,0.8,0.9,1.05,1.1,1.2,1.3,1.5,2,3,5,10,100],
    spd:[0.1,0.5,0.8,0.9,1.05,1.1,1.2,1.5,2,3,5],
    guard:[0.5,0.8,0.9,1.05,1.1,1.2,1.5,2,3,10],
    critd:[0.5,0.8,1.1,1.2,1.5,2,3,10],
    xp:[0.1,0.5,0.8,1.1,1.2,1.5,2,3,10,100],
    score:[0.5,0.8,1.1,1.2,1.5,2,3,10]};
  for(const k in mults) for(const m of mults[k]) add(k+'x'+m,adj[m]+noun[k],'倍率',[['mul',k==='guard'?'def':k,m]]);
  /* 加算・減算 */
  const flat={atk:['研ぎ石',[-5,-3,0.5,2,5,10,30,100,1000]],hp:['干し肉',[-50,-20,10,30,100,500,5000]],def:['鉄の鋲',[-20,-10,-0.1,3,10,50,500]],
    move:['靴底',[-3,-1,1,2,5,10]],spd:['手甲',[-0.3,-0.1,0.1,0.3,0.5]],critd:['眼鏡',[-0.5,-0.1,0.5,1]]};
  for(const k in flat) flat[k][1].forEach((v,i)=>add(k+'+'+v,(v<0?'欠けた':['並の','良い','上等な','特上の','秘伝の','宝の','王の','天の','星の'][flat[k][1].slice(0,i).filter(x=>x>0).length])+flat[k][0],'加算・減算',[['add',k,v]]));
  const points={crit:['会心の目',[[-0.1,'曇った'],[-0.05,'迷える'],[0.01,'かすかな'],[0.03,'小さな'],[0.05,'澄んだ'],[0.1,'鋭い'],[0.25,'千里の']]],
    leech:['吸血の牙',[[-0.01,'逆向きの'],[0.002,'乳歯の'],[0.005,'小さな'],[0.01,'赤い'],[0.03,'夜王の']]],
    regen:['再生',[[-0.01,'猛毒の'],[-0.003,'微毒の'],[0.002,'気休めの'],[0.005,'穏やかな'],[0.01,'泉の'],[0.03,'不死鳥の']]]};
  for(const k in points) for(const [v,a] of points[k][1]) add(k+'a'+v,a+points[k][0],k==='crit'?'確率':'加算・減算',[['add',k,v]]);
  const probs={boom:['火薬袋',[[0.05,'湿った'],[0.1,'乾いた'],[0.2,'大ぶりの'],[1,'底なしの']]],guard:['身かわし',[[0.05,'まぐれの'],[0.1,'慣れた'],[0.2,'達人の']]],
    khe:['勝利の美酒',[[0.1,'薄めの'],[0.2,'芳しい'],[0.5,'極上の'],[1,'尽きない']]],miss:['手ぶれ',[[0.05,'わずかな'],[0.15,'ひどい'],[0.3,'致命的な']]],pain:['急所さらし',[[0.1,'うっかり'],[0.25,'無防備な']]]};
  for(const k in probs) for(const [v,a] of probs[k][1]) add(k+v,a+probs[k][0],'確率',[['add',k,v]]);
  /* 条件付き。[名前, 条件, 能力, 値, 方式] */
  [['背水の構え','low','atk',3],['窮鼠の牙','low','atk',10],['死に際の鉄壁','low','def',3],['手負いの焦り','half','spd',1.5],['怖気','low','atk',0.5],
   ['万全の一撃','full','atk',1.5],['慢心','full','def',0.5],['乱戦の舞','many','spd',1.5],['多勢に奮う','many','atk',2],['人混み酔い','many','atk',0.7],
   ['一騎打ちの作法','solo','atk',1.5],['大物の守り','boss','def',2],['竜殺しの誓い','boss','atk',2],['本番に弱い','boss','atk',0.5],['強者狩り','elite','atk',3],
   ['粘り腰','long','atk',2],['息切れ','long','spd',0.6],['連撃の勘','fast','crit',0.2,'add'],['極めた眼','sharp','critd',2],['巨躯の力','tough','atk',2],['呪いの対価','cursed','atk',3],
   ['意気軒昂','vigor','atk',1.5],['覇気','vigor','atk',2],['天衝く気迫','vigor','atk',4]
  ].forEach(([n,c,s,v,op],i)=>add('c'+i,n,'条件付き',[[op||'mul',s,v,c]]));
  /* トレードオフ（先頭30件の順番は変えない：OFFの記録が番号で残る） */
  const M=(s,v)=>['mul',s,v],P=(s,v)=>['pct',s,v],A=(s,v)=>['add',s,v];
  [['狂戦士の契約',M('atk',3),M('hp',0.5)],['硝子の剣',M('atk',10),M('hp',0.1)],['鉄塊の鎧',M('def',3),M('spd',0.5)],['重すぎる大剣',M('atk',5),M('spd',0.3)],['羽根の短剣',M('spd',2),M('atk',0.6)],['巨人の胃袋',M('hp',5),M('spd',0.6)],['守銭奴の誓い',M('score',5),M('atk',0.5)],['苦行僧の誓い',M('xp',5),M('hp',0.6)],['臆病者の盾',M('def',2),M('atk',0.5)],['博打打ちの刃',M('critd',5),M('atk',0.7)],['早熟の代償',M('xp',3),M('atk',0.8)],['目立ちたがり',M('score',3),M('def',0.6)],['血の代価',M('atk',2),M('def',0.7)],['亀の構え',M('hp',3),M('atk',0.7)],['韋駄天の呪い',M('spd',3),M('hp',0.5)],['賢者の不摂生',M('xp',10),M('def',0.5)],['痩せ我慢',M('def',1.5),M('hp',0.8)],['力任せ',M('atk',1.5),M('spd',0.8)],['忙しない手',M('spd',1.5),M('atk',0.8)],['分厚い腹',M('hp',1.5),M('def',0.8)],['無謀な突撃',M('atk',100),M('def',0.05)],['英雄気取り',M('score',10),M('hp',0.5)],['朝寝坊',M('hp',1.2),M('xp',0.8)],['早起き',M('xp',1.2),M('hp',0.9)],['素振り',M('atk',1.05),M('spd',1.05)],['準備運動',M('spd',1.02),M('hp',1.02)],['深呼吸',M('def',1.01),M('hp',1.01)],['靴ひも',M('spd',1.01),M('atk',0.99)],['昼ごはん',M('hp',1.3),M('spd',0.9)],['拾った木の枝',M('atk',1.02),M('score',1.02)],
   ['赤鬼の盃',P('hp',-0.5),M('atk',3)],['風の外套',M('spd',2),M('def',0.5)],['勉強漬け',M('xp',3),M('score',0.5)],['忍び足',P('move',-0.3),A('crit',0.5)],['全力疾走',P('move',0.5),P('def',-0.3)],['重装行軍',A('def',100),A('move',-3)],['血の契り',A('leech',0.02),P('hp',-0.3)],['火遊び',A('boom',0.2),P('def',-0.3)],['紙一重',A('guard',0.2),P('hp',-0.4)],['大振り',A('miss',0.2),M('atk',2.5)]
  ].forEach((p,i)=>add('p'+i,p[0],'トレードオフ',p.slice(1)));
  /* ルール変更 */
  [['chest3','目利きの鍵','chest',1],['chestm','錆びた鍵','chest',-1],['extra','二度学び','extra',1],['horde','呼び子の笛','horde',1],['bounty','賞金首の手配書','bounty',1],['mend','癒やしの教本','mend',1],['dark','裏返しの護符','dark',1]
  ].forEach(([id,n,k,v])=>add(id,n,'ルール変更',[['rule',k,v]]));
  /* ペット：[id, 名前, 効果, 値, 強さ(価格用)] */
  [['summon','鷹の召喚','summon',1,1.5],
   ['c+1','雛の加勢','cadd',1,.6],['c+5','群れの合流','cadd',5,1.2],['c+10','大群の到来','cadd',10,1.6],['c-1','はぐれ鷹','cadd',-1,.6],['c-5','群れの離散','cadd',-5,1.2],
   ['cx0.5','巣分かれ','cmul',0.5,.5],['cx2','つがいの絆','cmul',2,1],['cx5','大営巣','cmul',5,1.5],['cx10','空を覆う翼','cmul',10,2],
   ['a+10','研いだ爪','aadd',10,.5],['a+100','鋼の爪','aadd',100,1.2],['a-10','欠けた爪','aadd',-10,.5],['a-100','折れた爪','aadd',-100,1.2],
   ['ax0.1','鈍りきった爪','amul',0.1,1.2],['ax0.5','丸い爪','amul',0.5,.5],['ax2','猛禽の爪','amul',2,.8],['ax5','狩王の爪','amul',5,1.4],['ax10','天空の爪','amul',10,1.8],
   ['r10','主の手ほどき','aref',0.1,.5],['r50','主との連携','aref',0.5,1.1],['r100','一心同体','aref',1,1.6],['rh1','生気の分与','href',0.01,.8],
   ['s+10','軽い羽ばたき','spct',0.1,.2],['s+50','鋭い滑空','spct',0.5,.8],['s-10','重い羽','spct',-0.1,.2],['s-50','濡れ羽','spct',-0.5,.8],
   ['sx0.5','眠たい鷹','smul',0.5,.5],['sx2','追い風','smul',2,.9],['sx5','疾風の翼','smul',5,1.5],['sx10','音速の翼','smul',10,2],
   ['bdef','群れの加護','bdef',1,.5],['batk','狩人の鼓舞','batk',2,.7],['bhp','生命の共有','bhp',10,.6],['bdodge','群れの回避','bdodge',0.001,.4],['bxp','共鳴','bxp',0.01,.6],['bcritd','群れの王','bcritd',0.02,.5],
   ['pierce','貫きの嘴','pierce',1,1],['multi','扇の急襲','multi',1,1],['bolt','雷雲の使い','bolt',0.2,1],['poison','毒の爪','poison',1,1],['mend','癒やしの羽音','mend',1,1],['rally','勝ち鬨','rally',1,1],['immortal','不死の翼','immortal',1,.8],['allcrit','鷹の目','allcrit',1,1],
   ['cost','大食らいの鷹','cost',1,.8],['bdef-','群れの足手まとい','bdef',-1,.5]
  ].forEach(([id,n,k,v,w])=>list.push({id:'h_'+id,name:n,type:'ペット',fx:[['pet',k,v,'hawk']],weight:w}));
  /* ===== 追加分（OFFの記録がずれないよう、必ず末尾に足す） ===== */
  const seen=new Set(list.map(u=>u.id)),names=new Set(list.map(u=>u.name));
  const gen=(id,name,type,fx,weight)=>{if(seen.has(id))return;seen.add(id);let n=name,k=2;while(names.has(n))n=name+(k++);names.add(n);list.push({id,name:n,type,fx,weight})};
  const NOUN={atk:'腕力',hp:'生命',def:'守り',spd:'早業',critd:'急所突き',xp:'学び',score:'名声',crit:'会心',leech:'吸血',regen:'再生',boom:'爆炎',guard:'見切り',khe:'戦勝',miss:'空回り',pain:'痛み'};
  const RK=['小粒の','並の','良質な','上質な','極上の','名工の','秘蔵の','古の','伝説の','神代の','星降りの','終焉の'],NG=['ひび割れた','色褪せた','錆びついた','朽ちた','呪われた','砕けた'];
  const ADJ2={0.3:'朽ちかけの',0.7:'緩んだ',1.15:'馴染んだ',1.25:'練れた',1.7:'豪胆な',4:'四重の',7:'七星の',20:'二十重の',50:'五十の',100:'百の',500:'五百の',1e4:'万夫の',1e6:'百万の'};
  /* 倍率の段階違い */
  const MX={atk:[0.3,0.7,1.15,1.25,1.7,4,7,20,50,500,1e4,1e6],hp:[0.3,0.7,1.15,1.25,1.7,4,7,20,50,500,1e4],def:[0.3,0.7,1.15,1.25,1.7,4,7,20,50,100],spd:[0.3,0.7,1.15,1.25,1.7,4],critd:[0.3,0.7,1.15,1.25,1.7,4,7,20],xp:[0.3,0.7,1.15,1.25,1.7,4,7,20,50,500,1e4],score:[0.3,0.7,1.15,1.25,1.7,4,7,20,50,500]};
  for(const s in MX)for(const v of MX[s])gen('g_'+s+'x'+v,ADJ2[v]+NOUN[s],'倍率',[['mul',s,v]]);
  /* 加算・減算の段階違い */
  const FL={atk:['砥粒',[-50,-1,1,3,8,20,50,300,3000]],hp:['携行食',[-200,-100,-5,5,20,50,200,1000,20000]],def:['当て布',[-50,-5,-1,1,5,20,100,1000]],spd:['革手袋',[-0.5,-0.05,0.05,0.2,1,2]],critd:['照準器',[-1,-0.2,0.2,0.3,1.5,3]]};
  for(const s in FL){let p=0,q=0;for(const v of FL[s][1])gen('g_'+s+'+'+v,(v<0?NG[q++%6]:RK[p++%12])+FL[s][0],'加算・減算',[['add',s,v]])}
  const PX={crit:[-0.3,-0.02,0.02,0.07,0.15,0.4,0.6],leech:[-0.03,-0.003,0.001,0.003,0.02,0.05],regen:[-0.03,-0.001,0.001,0.003,0.02,0.05],boom:[0.02,0.03,0.4,0.6],guard:[0.02,0.03,0.3,0.4],khe:[0.05,0.3,0.75],miss:[0.01,0.4,0.6],pain:[0.05,0.5]};
  for(const s in PX){let p=0,q=0;for(const v of PX[s]){const bad=v<0||s==='miss'||s==='pain';gen('g_'+s+'a'+v,(bad?NG[q++%6]:RK[p++%12])+NOUN[s]+'の欠片',s==='leech'||s==='regen'?'加算・減算':'確率',[['add',s,v]])}}
  /* 条件付き（条件 × 能力 × 強さ） */
  const CS={low:'背水',half:'手負い',full:'万全',many:'乱戦',solo:'一騎打ち',boss:'対竜',elite:'対強敵',long:'持久',fast:'連撃',sharp:'会心',tough:'巨躯',cursed:'因果'};
  const T3=[[1.5,'・小'],[3,'・中'],[10,'・大'],[0.5,'・呪']];
  const CV={atk:T3,def:[[1.5,'・小'],[3,'・中'],[0.5,'・呪']],spd:[[1.5,'・小'],[2.5,'・大'],[0.6,'・呪']],hp:[[1.5,'・小'],[3,'・大'],[0.6,'・呪']],critd:[[1.5,'・小'],[3,'・大'],[0.6,'・呪']],xp:[[2,'・小'],[10,'・大'],[0.5,'・呪']],score:[[2,'・小'],[10,'・大'],[0.5,'・呪']],crit:[[0.15,'・小'],[0.4,'・大'],[-0.15,'・呪']]};
  for(const c in CS)for(const s in CV)for(const [v,t] of CV[s])gen('g_c'+c+s+v,CS[c]+'の'+NOUN[s]+t,'条件付き',[[s==='crit'?'add':'mul',s,v,c]]);
  /* トレードオフ */
  const S7=['atk','hp','def','spd','xp','score','critd'];
  for(const g of S7)for(const b of S7){if(g===b)continue;
    for(const [m,d,t] of g==='spd'?[[1.2,.8,'・小'],[1.5,.5,'・中'],[2,.2,'・大']]:[[1.5,.8,'・小'],[3,.5,'・中'],[10,.2,'・大']])gen(`g_t${g}${b}${m}`,NOUN[g]+'の代償・'+NOUN[b]+t,'トレードオフ',[['mul',g,m],['mul',b,d]])}
  for(const [g,v,t] of [['crit',0.2,'・小'],['crit',0.5,'・大'],['leech',0.01,'・小'],['leech',0.03,'・大'],['regen',0.005,'・小'],['regen',0.02,'・大'],['boom',0.15,''],['guard',0.15,''],['khe',0.3,'']])
    for(const [b,d] of [['atk',.7],['hp',.7],['def',.6],['spd',.7]])gen(`g_u${g}${v}${b}`,NOUN[g]+'の誓い・'+NOUN[b]+t,'トレードオフ',[['add',g,v],['mul',b,d]]);
  /* ペットの段階違い・取引 */
  const PS={cadd:[2,3,-2,-3,20],cmul:[3,0.2,1.5,20],aadd:[30,300,1000,-30,-300],amul:[0.2,1.5,3,20,50],aref:[0.25,0.02,0.05,0.75,2],href:[0.02,0.05,0.1],spct:[0.25,1,-0.25,2],smul:[0.2,0.7,1.5,3,20],bdef:[3,5,10,-2,-3,-5],batk:[5,10,20,-2,-5],bhp:[30,100,300,-10,-30],bdodge:[0.002,0.005,0.01,-0.001],bxp:[0.02,0.05,0.1,-0.01,-0.02],bcritd:[0.05,0.1,-0.02,-0.05]};
  const PN={cadd:'羽根束',cmul:'営巣地',aadd:'爪痕',amul:'鉤爪',aref:'手綱',href:'血脈',spct:'羽ばたき',smul:'風切り羽',bdef:'盾羽',batk:'狩りの号令',bhp:'羽毛布団',bdodge:'風読み',bxp:'空の知恵',bcritd:'王冠羽'};
  for(const k in PS){let p=0,q=0;for(const v of PS[k])gen('h_g'+k+v,(v<0||(['cmul','amul','smul'].includes(k)&&v<1)?NG[q++%6]:RK[p++%12])+PN[k],'ペット',[['pet',k,v,'hawk']],1)}
  const PT={cmul:'繁栄',amul:'牙',smul:'翼',aadd:'爪',cadd:'増員'};
  for(const [k,v] of [['cmul',2],['amul',3],['smul',2],['aadd',100],['cadd',5]])for(const [b,d] of [['atk',.5],['hp',.5],['def',.5],['spd',.5],['xp',.5],['score',.5]])gen(`h_t${k}${b}`,'鷹の'+PT[k]+'・'+NOUN[b],'ペット',[['pet',k,v,'hawk'],['mul',b,d]],1);
  for(const [g,v] of [['atk',2],['hp',2],['def',2],['xp',2],['score',3]])for(const [k,d] of [['cmul',.5],['amul',.5],['smul',.5]])gen(`h_r${g}${k}`,NOUN[g]+'の見返り・鷹の'+PT[k],'ペット',[['mul',g,v],['pet',k,d,'hawk']],1);
  /* ===== 第2弾：スコア・経験値は1個あたり最大×1.5まで（複数取得で伸ばす）。融合しても意味が変わらない純粋な数値のみ ===== */
  for(const s of ['xp','score'])for(const v of [1.03,1.05,1.08,1.1,1.2,1.3,1.4,1.5])gen('n_'+s+'x'+v,['小さな','確かな','堅実な','手堅い','熟れた','達人の','名人の','極みの'][[1.03,1.05,1.08,1.1,1.2,1.3,1.4,1.5].indexOf(v)]+NOUN[s],'倍率',[['mul',s,v]]);
  for(const s of ['xp','score'])for(const v of [0.9,0.8])gen('n_'+s+'x'+v,(v===0.9?'薄れた':'曇った')+NOUN[s],'倍率',[['mul',s,v]]);
  for(const c in CS)for(const s of ['xp','score'])for(const [v,t] of [[1.2,'・微'],[1.5,'・上']])gen('n_c'+c+s+v,CS[c]+'の'+NOUN[s]+t,'条件付き',[['mul',s,v,c]]);
  for(const g of ['atk','hp','def','spd','critd'])for(const s of ['xp','score'])for(const [m,d,t] of [[1.5,.9,'・軽'],[2,.7,'・重']])gen(`n_t${g}${s}${m}`,NOUN[g]+'の代償・'+NOUN[s]+t,'トレードオフ',[['mul',g,m],['mul',s,d]]);
  /* 2能力セット（融合の素材にしやすい） */
  const DU=[['atk','def',5,5],['atk','hp',5,50],['atk','spd',5,0.1],['def','hp',5,50],['atk','critd',5,0.1],['def','spd',5,0.1],['hp','spd',50,0.1],['atk','def',30,30],['atk','hp',30,300],['def','hp',30,300]];
  const NA={atk:'剣',def:'盾',hp:'命',spd:'風',critd:'牙'};
  for(const [a,b,x,y] of DU)gen(`n_d${a}${b}${x}`,NA[a]+'と'+NA[b]+'の心得'+(x>10?'・上':''),'加算・減算',[['add',a,x],['add',b,y]]);
  for(const [a,b,x,y] of [['crit',0.03,'atk',10],['crit',0.05,'critd',0.2],['leech',0.002,'hp',20],['regen',0.002,'def',3],['guard',0.03,'def',3],['boom',0.03,'atk',10],['khe',0.1,'hp',30]])gen(`n_e${a}${b}${x}`,NOUN[a]+'と'+NA[b]+'の合わせ','確率',[['add',a,b],['add',x,y]]);
  for(const [a,b] of [['atk','hp'],['atk','def'],['def','hp'],['atk','spd'],['hp','spd'],['atk','critd']])for(const v of [1.1,1.3])gen(`n_m${a}${b}${v}`,NA[a]+'と'+NA[b]+'の調和'+(v>1.2?'・上':''),'倍率',[['mul',a,v],['mul',b,v]]);
  for(const s of ['crit','guard','boom','khe','leech','regen'])for(const v of s==='leech'||s==='regen'?[0.004,0.01]:[0.04,0.08])gen('n_p'+s+v,'細工の'+NOUN[s],s==='leech'||s==='regen'?'加算・減算':'確率',[['add',s,v]]);
  for(const s of ['atk','hp','def'])for(const v of s==='atk'?[2,15,100]:s==='hp'?[10,100,500]:[2,10,50])gen('n_a'+s+v,RK[[2,15,100,10,100,500,2,10,50].indexOf(v)%12]+NOUN[s]+'の粉','加算・減算',[['add',s,v]]);
  for(const s of ['atk','hp','def','spd'])for(const v of [1.4,1.5])gen('n_x'+s+v,'練磨の'+NOUN[s]+(v>1.4?'・上':''),'倍率',[['mul',s,v]]);
  for(const s of ['crit','khe'])for(const v of [0.1,0.2])gen('n_k'+s+v,'磨いた'+NOUN[s]+(v>0.1?'・上':''),'確率',[['add',s,v]]);
  /* 「1にする」系：その時点の能力を1に戻す（あとから取った強化は普通に効く） */
  for(const [s,n] of [['atk','腕力'],['hp','生命'],['def','守り'],['spd','早業'],['critd','急所突き'],['xp','学び'],['score','名声']])gen('n_set'+s,n+'の初期化','加算・減算',[['set',s,1]]);
  /* 防御・攻撃まわりの新効果（どれも数値だけ。融合しても意味が変わらない） */
  [['かすり傷の心得','cut',3],['擦り減らしの鎧','cut',20],['鉄壁の心得','cut',200],
   ['受け流しの型','hcap',0.5],['不動の構え','hcap',0.3],['明鏡止水','hcap',0.15],
   ['棘の外套','reflect',0.2],['報復の棘','reflect',0.5],['倍返しの誓い','reflect',1],
   ['初見殺し封じ','first',0.3],['予見の盾','first',0.6],['見切りの初手','first',0.9],
   ['抜き打ち','open',2],['奇襲の一太刀','open',4],['先手必勝','open',10],
   ['追い打ち','fin',1.3],['トドメの一撃','fin',1.6],['介錯','fin',2],['死に体狩り','fin',3],
   ['二の太刀','combo',0.1],['燕返し','combo',0.25],['乱れ斬り','combo',0.5],['連刃','combo',0.75]
  ].forEach(([n,k,v])=>gen('n_x_'+k+v,n,k==='cut'||k==='reflect'||k==='first'||k==='combo'?'確率':'倍率',[[['hcap','open','fin'].includes(k)?'mul':'add',k,v]]));
  for(const u of list){
    let w=u.weight||0;
    for(const [op,s,v] of u.fx){
      if(op==='pet')continue;
      if(op==='rule')w+=2;
      else if(op==='mul')w+=Math.abs(Math.log10(v));
      else if(op==='pct')w+=Math.abs(Math.log10(1+v));
      else if(POINT.includes(s))w+=Math.min(1,Math.abs(v)*(s==='leech'||s==='regen'?40:4));
      else w+=Math.min(2,Math.log10(1+Math.abs(v)/{atk:5,hp:50,def:10,move:3,spd:0.3,critd:0.5}[s])*1.2);
    }
    u.price=20; /* 解放のポイントは一律 */
  }
  /* 移動速度を変えるものと、選択肢の数を変えるものは出さない（番号がずれないよう、作ったあとで除く） */
  const drop=u=>['p24','p25','p26','p29'].includes(u.id)||u.fx.some(f=>f[3]==='tough'&&f[1]==='hp')||(u.fx.length>1&&u.type!=='トレードオフ'&&u.type!=='ペット')||u.fx.some(([op,s,v,c])=>(s==='hp'&&['low','half','full'].includes(c))||s==='move'||(op==='pet'&&s==='summon')||(op==='rule'&&(s==='extra'||s==='chest'))||((s==='xp'||s==='score')&&op==='mul'&&v>1.5));
  for(const u of list)if(drop(u))REMOVED[u.id]=u.price;
  return list.filter(u=>!drop(u));
})();
const BY_ID=Object.fromEntries(POOL.map(u=>[u.id,u]));
const isBadFx=([op,s,v])=>s==='hcap'?v>1:op==='pet'?(s==='cost'||(['cadd','aadd','spct','bdef','batk','bhp','bdodge','bxp','bcritd'].includes(s)&&v<0)||(['cmul','amul','smul'].includes(s)&&v<1)):op==='rule'?v<0:op==='set'?true:op==='mul'?v<1:(s==='miss'||s==='pain')?v>0:v<0;
const isMinus=u=>u.fx.every(isBadFx);

/* 数値表示：1,000 → 1M → 1B → 1T → 指数 */
function fmt(v){
  const a=Math.abs(v);
  if(a<10)return String(+v.toFixed(2));
  if(a<1000)return String(+v.toFixed(a<100?1:0));
  if(a<999999.5)return Math.round(v).toLocaleString('en-US');
  for(const [d,u] of [[1e6,'M'],[1e9,'B'],[1e12,'T']]) if(a<d*999.95)return +(v/d).toFixed(a/d<10?2:1)+u;
  let e=Math.floor(Math.log10(a)),m=v/10**e;if(Math.abs(m)>=9.995){m/=10;e++}return +m.toFixed(2)+'e'+e;
}
const NEWFX={cut:(v,a)=>`被ダメージを1回ごとに${fmt(a)}減らす`,hcap:v=>`1回の被ダメージを最大HPの${+(v*100).toFixed(1)}%までに抑える（重ねると掛け算）`,reflect:(v,a,p)=>`被ダメージの${p}%を前の敵に反射`,first:(v,a,p)=>`戦闘で最初に受ける攻撃を${p}%軽減`,open:v=>`戦闘の最初の一撃のダメージ ×${fmt(v)}`,fin:v=>`敵のHPが30%以下のとき与ダメージ ×${fmt(v)}`,combo:(v,a,p)=>`攻撃のあと${p}%で追加攻撃`};
function fxText([op,s,v,c]){
  if(op==='pet')return PET_TEXT[s](v);
  if(op==='rule')return RULE[s](v);
  const sign=v<0?'−':'+',a=Math.abs(v),pct=+(a*100).toFixed(1);
  if(c==='vigor')return `残りHPが多いほど攻撃力上昇（満タンで ×${fmt(v)}）`;
  let t;
  if(NEWFX[s])t=NEWFX[s](v,a,pct);
  else if(op==='set')t=`${STAT[s]}を${fmt(v)}にする（それまでの上昇は消える）`;
  else if(op==='mul')t=`${STAT[s]} ×${fmt(v)}`;
  else if(op==='pct')t=`${STAT[s]} ${sign}${pct}%`;
  else if(s==='boom')t=`攻撃時${pct}%で爆発（全体に攻撃力の3倍）`;
  else if(s==='guard')t=`被弾時${pct}%でダメージ無効化`;
  else if(s==='khe')t=`敵撃破時${pct}%でHPを15%回復`;
  else if(s==='miss')t=`攻撃時${pct}%で空振り`;
  else if(s==='pain')t=`被弾時${pct}%でダメージ2倍`;
  else if(POINT.includes(s))t=`${STAT[s]} ${sign}${pct}%${s==='regen'?'/秒':''}`;
  else t=`${STAT[s]} ${sign}${fmt(a)}`;
  return c?`${COND[c][0]}、${t}`:t;
}

const ENEMIES={
  slime:{name:'ぷるスライム',note:'平均的な相手',hp:1,atk:1,cd:1.6,img:'slime',h:30},
  bat:{name:'洞コウモリ',note:'攻撃が速いが打たれ弱い',hp:0.6,atk:0.55,cd:0.8,img:'bat',h:30},
  ghost:{name:'まよい白猫',note:'ふわふわ漂う。打たれ弱め',hp:0.8,atk:0.8,cd:1.5,img:'ghost',h:34},
  goblin:{name:'頭巾の追いはぎ',note:'手数が多い',hp:1.1,atk:1,cd:1.3,img:'rogue',h:46},
  spider:{name:'赤紋の大蜘蛛',note:'素早く噛みつく',hp:0.9,atk:0.9,cd:1.2,img:'spider',h:36},
  skeleton:{name:'古参の骸骨',note:'しぶとい',hp:1.6,atk:1.1,cd:1.7,img:'skeleton',h:54},
  mage:{name:'紫衣の呪術師',note:'詠唱は遅いが一撃が痛い',hp:1.2,atk:1.6,cd:2.2,img:'mage',h:50},
  demon:{name:'赤の小悪魔',note:'硬くて攻撃的',hp:2.2,atk:1.4,cd:1.5,img:'demon',h:52},
  golem:{name:'苔むしゴーレム',note:'非常に硬く、一撃が重い',hp:2.8,atk:2.2,cd:2.8,img:'golem',h:64},
  dragon:{name:'最奥の黒竜',note:'ボス。戦いが長引くほど荒ぶる',hp:22,atk:2.6,cd:2,h:84}};
const ROUTES={
  plain:{name:'草原',note:'旅の始まり',pow:1,rew:1,gap:4.2,w:{enemy:8,chest:1,elite:0,shrine:0},tint:0},
  calm:{name:'平穏な道',note:'敵が弱く、報酬も少ない',pow:0.6,rew:0.7,gap:4.6,w:{enemy:8,chest:1,elite:0,shrine:1},tint:1},
  nest:{name:'魔物の巣',note:'強敵が多いが、報酬が多い',pow:1.35,rew:1.7,gap:3,w:{enemy:9,chest:1,elite:1,shrine:0},tint:2},
  vault:{name:'宝物庫',note:'宝箱が多い',pow:1.1,rew:1,gap:3.8,w:{enemy:5,chest:5,elite:0,shrine:0},tint:3},
  danger:{name:'危険地帯',note:'強力な敵やエリートが出現する',pow:1.6,rew:2.4,gap:4,w:{enemy:5,chest:1,elite:4,shrine:1},tint:4}};
const FORKS=[20,40,60,80];
const RATE_MAX=30, RATE_MIN=0.2;
const APPROACH=2.2; /* 画面の右端から目の前まで歩く秒数（×1のとき） */
const TUNE={hp:[0.0,0.33,2.26,3.71,8.33,13.23],atk:[0.0,0.34,1.64,3.66,5.81,8.39],bossHp:7,bossAtk:2.27,bossT:25,bossK:30,base:20,mul:15,exp:0.6};
const curve=(k,p)=>{const i=Math.min(4,Math.floor(p/20));return k[i]+(k[i+1]-k[i])*(p/20-i)};
const LIM={cut:[0,1e300],hcap:[0.02,1],reflect:[0,1e6],first:[0,0.95],open:[1,1e12],fin:[1,1e12],combo:[0,0.9],atk:[1,1e300],hp:[1,1e300],def:[0,1e300],spd:[0.1,1e300],move:[3,1000],critd:[1,1e300],xp:[0.01,1e12],score:[0.01,1e9]};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function change(s,[op,k,v]){
  if(op==='set')s[k]=v; else if(op==='add')s[k]+=v; else if(op==='mul')s[k]*=v; else s[k]*=1+v;
  if(LIM[k])s[k]=clamp(s[k],...LIM[k]);
}
function newRun(off){
  return {pool:POOL.filter(u=>!off.has(u.id)),flagTaken:[],
    s:{atk:10,hp:100,def:20,spd:1,move:10,crit:0.05,critd:2,leech:0,regen:0,xp:1,score:1,boom:0,guard:0,khe:0,miss:0,pain:0,cut:0,hcap:1,reflect:0,first:0,open:1,fin:1,combo:0},
    conds:[],rules:{chest:0,extra:0,horde:0,bounty:0,mend:0,dark:0},minus:0,
    pet:{summon:0,cadd:0,cmul:1,aadd:0,amul:1,aref:0,href:0,spct:0,smul:1,bdef:0,batk:0,bhp:0,bdodge:0,bxp:0,bcritd:0,pierce:0,multi:0,bolt:0,poison:0,mend:0,rally:0,immortal:0,allcrit:0,cost:0,down:0,cd:0},
    hp:1,lv:1,xp:0,score:0,p:0,next:3,route:'plain',forks:0,foes:[],ahead:null,fight:0,queue:[],have:{},kills:0,elites:0,chests:0,time:0,cd:0,over:null};
}
const need=lv=>8*1.2**(lv-1);
/* 条件付き効果を反映した、いまの能力 */
/* 鷹の数は（増減）×倍率。鷹の数を増やす強化がそのまま召喚になる */
const hawkTotal=P=>Math.min(1e9,Math.max(0,Math.floor((P.summon+P.cadd)*P.cmul)));
const hawkCount=run=>Math.max(0,hawkTotal(run.pet)-run.pet.down);
const hawkAtk=(P,e)=>Math.min(1e300,Math.max(0,(PETS.hawk.atk+P.aadd+P.aref*e.atk+P.href*e.hp)*P.amul));
const hawkSpd=P=>PETS.hawk.spd*Math.max(0.1,1+P.spct)*P.smul;
function eff(run){
  const e={...run.s},P=run.pet,n=hawkCount(run);
  e.dodge=clamp(n*P.bdodge,0,0.4);
  if(n){
    e.atk=Math.max(1,e.atk+n*P.batk);e.hp=Math.max(1,e.hp+n*P.bhp);e.def=Math.max(0,e.def+n*P.bdef);e.critd=Math.max(1,e.critd+n*P.bcritd);e.xp=Math.max(0.01,e.xp*(1+n*P.bxp));
  }
  const ctx={hp:run.hp,n:run.foes.length,boss:run.foes.some(f=>f.kind==='boss'),elite:run.foes.some(f=>f.kind==='elite'),
    t:run.fight,spd:clamp(e.spd,RATE_MIN,RATE_MAX),crit:e.crit,mhp:e.hp,minus:run.minus};
  for(const f of run.conds){
    if(!COND[f[3]][1](ctx))continue;
    if(f[3]==='vigor')change(e,['mul',f[1],1+(f[2]-1)*clamp(run.hp,0,1)]); else change(e,f);
  }
  return e;
}
const rate=e=>clamp(e.spd,RATE_MIN,RATE_MAX);
const power=e=>e.atk*Math.max(1,e.spd/RATE_MAX); /* 上限を超えた攻撃速度は威力になる */
function offer(run,rnd,kind){
  const k=kind==='chest'?clamp(2+run.rules.chest,1,4):kind==='level'?2+run.rules.extra:2;
  if(!run.pool.length)return [null];
  const bag=[...run.pool],out=[];
  while(out.length<k&&bag.length)out.push(bag.splice(Math.floor(rnd()*bag.length),1)[0]);
  if(out.length<k&&k>1)out.push(null);
  return out;
}
const PET_FLAGS=new Set(['immortal','allcrit','pierce','multi']); /* 重ねても変わらない（あるかないかだけの）鷹の効果 */
function apply(run,u){
  if(!u)return;
  const R=run.rules;
  for(const f of u.fx){
    const [op,k,v,c]=f;
    if(op==='pet'){const P=run.pet;if(k==='cmul'||k==='amul'||k==='smul')P[k]=Math.min(1e12,P[k]*v);else P[k]+=v}
    else if(op==='rule'){R[k]=k==='chest'?clamp(R[k]+v,-1,2):k==='extra'?Math.min(2,R[k]+v):k==='horde'?Math.min(3,R[k]+v):R[k]+v}
    else if(c)run.conds.push(f);
    else change(run.s,f);
  }
  if(isMinus(u)){run.minus++;if(R.dark)change(run.s,['mul','atk',1.3**R.dark])}
  if(R.mend)run.hp=Math.min(1,run.hp+0.1*R.mend);
  run.have[u.id]=(run.have[u.id]||0)+1;
  /* 重ねても意味がない効果は、一度取ったらその冒険では二度と出さない（鷹が倒されなくなる、貫通 など） */
  const flags=u.fx.filter(f=>f[0]==='pet'&&PET_FLAGS.has(f[1])).map(f=>f[1]);
  if(flags.length){run.flagTaken.push(...flags);run.pool=run.pool.filter(x=>!x.fx.some(f=>f[0]==='pet'&&flags.includes(f[1])))}
  if(R.horde>=3)run.pool=run.pool.filter(x=>!x.fx.some(f=>f[0]==='rule'&&f[1]==='horde'&&f[2]>0)); /* 上限に達した効果も同様 */
}
/* ボス戦は「一瞬で終わる」「手も足も出ない」にならないよう、今の主人公の強さに合わせて下限を決める。
   ・主人公が1秒間に与えられるダメージ×TUNE.bossT 秒ぶんは、ボスの体力がある
   ・防御なしなら TUNE.bossK 秒で主人公のHPを削り切れるだけの攻撃力がある */
function scaleBoss(run){
  const b=run.foes[0];if(!b)return;
  const keep=run.foes;run.foes=[{kind:'boss'}];const e=eff(run);run.foes=keep;
  const P=run.pet,n=hawkCount(run),sp=hawkSpd(P);
  const mine=rate(e)*power(e)*(1+clamp(e.crit,0,1)*(e.critd-1))*(1-clamp(e.miss||0,0,0.9));
  const hawk=n?n*hawkAtk(P,e)*Math.max(1,sp/RATE_MAX)*clamp(sp,0.1,RATE_MAX)*(P.allcrit?e.critd:1):0;
  b.max=Math.max(b.max,Math.min(1e300,(mine+hawk)*TUNE.bossT));
  b.atk=Math.max(b.atk,Math.min(1e300,e.hp*b.every/TUNE.bossK*(20+e.def)/40));
}
function spawn(run,kind,rnd){
  const R=ROUTES[run.route],p=run.p,pick=()=>{const t=p<15?['slime','slime','bat','ghost']:p<45?['slime','bat','goblin','goblin','skeleton','spider','mage']:['bat','goblin','skeleton','golem','mage','demon','spider'];return t[Math.floor(rnd()*t.length)]};
  let n=1;
  if(kind==='enemy'){if(p>12&&rnd()<0.35)n++;if(p>35&&rnd()<0.2)n++;if(run.route==='nest')n++}
  const base=n;
  if(kind!=='boss')n=Math.min(8,n*2**run.rules.horde);
  run.foes=[];
  for(let i=0;i<n;i++){
    const type=kind==='boss'?'dragon':pick(),E=ENEMIES[type],el=kind==='elite',pw=kind==='boss'?1:R.pow;
    const hp=20*E.hp*pw*(el?3:1)*10**curve(TUNE.hp,p)/base**0.6*(kind==='boss'?TUNE.bossHp:1);
    run.foes.push({type,kind,hp:1,max:hp,atk:6*E.atk*pw*(el?1.7:1)*10**curve(TUNE.atk,p)/base**0.7*(kind==='boss'?TUNE.bossAtk:1),cd:E.cd*(0.8+i*0.17),every:E.cd});
  }
  if(kind==='boss')scaleBoss(run);
  run.cd=0.3;run.fight=0;run.pet.cd=0.5;run.pet.down=0;
}
function nextEvent(run,rnd){
  const w=ROUTES[run.route].w,tot=w.enemy+w.chest+w.elite+w.shrine;let r=rnd()*tot;
  for(const k of ['enemy','chest','elite','shrine']){r-=w[k];if(r<0)return k}
  return 'enemy';
}
function gainXp(run,amt){
  run.xp+=amt;let n=0;
  while(run.xp>=need(run.lv)&&n<3){
    run.xp-=need(run.lv);run.lv++;n++;
    run.queue.push({type:'upgrade',why:'レベル'+run.lv,kind:'level'});
  }
}
function addScore(run,v){run.score=Math.min(1e15,run.score+Math.round(v*run.s.score))}
function killDead(run,rnd,ev){
  const dead=run.foes.filter(f=>f.hp<=0);if(!dead.length)return;
  run.foes=run.foes.filter(f=>f.hp>0);
  const R=ROUTES[run.route],s=run.s;
  for(const f of dead){
    ev.push({k:'kill',type:f.type,kind:f.kind});run.kills++;
    if(f.kind==='boss'){addScore(run,2000*3**run.rules.bounty);run.over='clear';return}
    const m=f.kind==='elite'?4:1;
    if(f.kind==='elite')run.elites++;
    addScore(run,(f.kind==='elite'?60:8)*(1+run.p/40)*R.rew);
    if(rnd()<s.khe){run.hp=Math.min(1,run.hp+0.15);ev.push({k:'say',text:'回復'})}
    gainXp(run,6*(1+run.p/22)*R.rew*m*eff(run).xp);
  }
  if(!run.foes.length)run.hp=Math.min(1,run.hp+0.07);
}
/* 鷹は群れでまとめて攻撃する */
function hawks(run,dt,rnd,ev){
  const P=run.pet;if(!hawkTotal(P))return;
  /* 毒 */
  for(const f of run.foes)if(f.poison>0){const t=Math.min(dt,f.poison);f.poison-=t;f.hp-=f.venom*t/f.max}
  killDead(run,rnd,ev);if(run.over)return;
  P.cd-=dt;
  while(P.cd<=0&&run.foes.length){
    const e=eff(run),sp=hawkSpd(P),r=clamp(sp,0.1,RATE_MAX);P.cd+=1/r;
    const n=hawkCount(run);if(!n)continue;
    const dmg=Math.min(1e300,n*hawkAtk(P,e)*Math.max(1,sp/RATE_MAX)*(P.allcrit?e.critd:1));
    const main=P.multi?3:1;
    run.foes.forEach((f,i)=>{
      const d=i<main?dmg:P.pierce?dmg*0.5:0;if(!d)return;
      f.hp-=d/f.max;if(P.poison){f.poison=3;f.venom=dmg*0.3*P.poison}
    });
    ev.push({k:'hawk',dmg,crit:!!P.allcrit});
    if(rnd()<P.bolt){for(const f of run.foes)f.hp-=dmg*2/f.max;ev.push({k:'bolt'})}
    if(P.mend)run.hp=Math.min(1,run.hp+Math.min(0.05,0.002*n*P.mend));
    if(P.rally)change(run.s,['add','atk',0.1*n*P.rally]);
    if(P.cost)run.hp-=n*P.cost/e.hp;
    killDead(run,rnd,ev);if(run.over||run.hp<=0)return;
  }
}
/* dt 秒進める。起きた出来事を ev に積む */
function step(run,dt,rnd,ev){
  if(run.over||run.queue.length)return;
  run.time+=dt;
  const die=()=>{if(run.hp<=0){run.hp=0;run.over='dead';return true}return false};
  if(run.s.regen)run.hp=Math.min(1,run.hp+run.s.regen*dt);
  if(die())return;
  if(run.foes.length){
    run.fight+=dt;run.cd-=dt;
    while(run.cd<=0&&run.foes.length){
      const e=eff(run);run.cd+=1/rate(e);
      if(rnd()<e.miss){ev.push({k:'say',text:'空振り'});continue}
      const t=run.foes[0],crit=rnd()<e.crit;let dmg=power(e)*(crit?e.critd:1);
      if(!run.opened){run.opened=true;dmg*=e.open}
      if(t.hp<=0.3)dmg*=e.fin;
      if(e.combo&&rnd()<clamp(e.combo,0,0.9))run.cd-=1/rate(e);
      t.hp-=dmg/t.max;ev.push({k:'hit',dmg,crit});
      if(rnd()<e.boom){for(const f of run.foes)f.hp-=dmg*3/f.max;ev.push({k:'boom'})}
      if(e.leech)run.hp=Math.min(1,run.hp+clamp(e.leech,-0.02,0.05));
      killDead(run,rnd,ev);
      if(run.over||die())return;
    }
    hawks(run,dt,rnd,ev);
    if(run.over||die())return;
    for(const f of run.foes){
      f.cd-=dt;if(f.cd>0)continue;
      f.cd+=f.every;
      const e=eff(run);
      if(rnd()<Math.min(0.8,e.guard)){ev.push({k:'say',text:'無効',hero:true});continue}
      if(rnd()<e.dodge){ev.push({k:'say',text:'回避',hero:true});continue}
      const rage=1.2**Math.max(0,run.fight-(f.kind==='boss'?20:10));
      let d=f.atk*40/(20+e.def)*rage*(rnd()<e.pain?2:1);
      d=Math.max(0,d-e.cut);
      if(!run.shielded){run.shielded=true;d*=1-e.first}
      d=Math.min(d,e.hp*e.hcap);
      run.hp-=d/e.hp;ev.push({k:'hurt',dmg:d});
      if(e.reflect&&run.foes[0]){run.foes[0].hp-=d*e.reflect/run.foes[0].max;killDead(run,rnd,ev);if(run.over)return}
      if(die())return;
      if(!run.pet.immortal&&hawkCount(run)&&rnd()<PETS.hawk.downChance){run.pet.down++;ev.push({k:'say',text:'鷹が離脱',hero:true})}
    }
    return;
  }
  run.fight=0;run.opened=false;run.shielded=false;
  /* 次に出会うものを先に決めて、遠くから近づいていく */
  if(!run.ahead)plan(run,rnd);
  const a=run.ahead;
  /* 距離にかかわらず同じ秒数で届く。画面を流れる速さがそろう */
  run.p=Math.min(a.at,run.p+dt*(a.at-a.from)/APPROACH);
  if(run.p>=a.at)arrive(run,a,rnd,ev);
}
function plan(run,rnd){
  const fork=FORKS[run.forks],lim=fork?fork-2.5:96;
  const at=Math.max(run.next,run.p+0.5);
  const a={from:run.p,at,kind:at<=lim?nextEvent(run,rnd):fork?'fork':'boss'};
  if(a.kind==='fork')a.at=fork;
  if(a.kind==='boss')a.at=100;
  if(a.kind==='enemy'||a.kind==='elite'||a.kind==='boss'){
    const p=run.p;run.p=a.at;spawn(run,a.kind,rnd);run.p=p;a.foes=run.foes;run.foes=[];
  }
  run.ahead=a;
}
function arrive(run,a,rnd,ev){
  run.ahead=null;
  const R=ROUTES[run.route],k=a.kind;
  if(k==='fork'){
    run.forks++;addScore(run,40);
    const keys=['calm','nest','vault','danger'],opts=[];
    while(opts.length<3)opts.push(keys.splice(Math.floor(rnd()*keys.length),1)[0]);
    run.queue.push({type:'route',opts});ev.push({k:'arrive',what:k});return;
  }
  if(a.foes){
    run.foes=a.foes;run.cd=0.3;run.fight=0;run.pet.cd=0.5;run.pet.down=0;
    ev.push({k:'meet',types:a.foes.map(f=>f.type),boss:k==='boss'});
    if(k==='boss')return;
  }
  run.next=run.p+R.gap*(0.8+rnd()*0.4);
  if(k==='chest'){run.chests++;addScore(run,30*R.rew);run.queue.push({type:'upgrade',why:'宝箱',kind:'chest'});ev.push({k:'arrive',what:k})}
  else if(k==='shrine'){run.hp=Math.min(1,run.hp+0.35);addScore(run,50*R.rew);run.queue.push({type:'upgrade',why:'古い祠（HPも回復した）'});ev.push({k:'arrive',what:k})}
}
const pointsFor=score=>TUNE.base+Math.floor(TUNE.mul*Math.max(0,score)**TUNE.exp);
