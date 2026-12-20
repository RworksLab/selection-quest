
/* ===== 画面 ===== */
const KEY='shusha-save-v1';
const fresh=()=>({points:0,off:[],unlocked:[],mute:false,seen:{},picked:{},foes:{},st:{topAtk:10,runs:0,clears:0,kills:0,elites:0,chests:0,best:0,far:0,earned:0,spent:0}});
let save=fresh();
try{const d=JSON.parse(localStorage.getItem(KEY));if(d){const f=fresh();save={...f,...d,st:{...f.st,...d.st}}}}catch(e){}
/* 廃止した強化の解放に使ったポイントは返す */
for(const i of new Set([...save.unlocked,...save.off]))if(i in REMOVED){save.points+=REMOVED[i];save.st.spent=Math.max(0,save.st.spent-REMOVED[i])}
save.off=save.off.filter(i=>BY_ID[i]);
save.unlocked=[...new Set([...save.unlocked,...save.off])].filter(i=>BY_ID[i]); /* 以前OFFにした分は解放済み */
try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};
const app=document.getElementById('app');
const h=(tag,attrs,...kids)=>{const e=document.createElement(tag);for(const k in attrs||{}){if(k.startsWith('on'))e[k]=attrs[k];else if(attrs[k]!==false&&attrs[k]!=null)e.setAttribute(k,attrs[k]===true?'':attrs[k])}e.append(...kids.flat().filter(x=>x!=null&&x!==false));return e};
const btn=(label,fn,attrs)=>h('button',{type:'button',onclick:e=>{if(!e.currentTarget.classList.contains('card'))sfx('tap');fn(e)},...attrs},label);
function muteBtn(){const label=()=>save.mute?'音：切':'音：入';const b=btn(label(),()=>{save.mute=!save.mute;persist();b.textContent=label();sfx('pick')},{class:'mute'});return b}
/* 自前のプルダウン（OSのメニューは画面を回転しても縦のままになるため、ページ内に描く） */
const dd=(opts,value,onchange,label,id)=>{
  let cur=value;const items=opts.map(o=>Array.isArray(o)?o:[o,o]);
  const btnEl=h('button',{type:'button',class:'ddbtn','aria-haspopup':'listbox','aria-label':label},'');
  const listEl=h('div',{class:'ddlist',role:'listbox',hidden:true},items.map(([v,t])=>h('button',{type:'button',role:'option','data-v':v,onclick:e=>{e.stopPropagation();sfx('tap');set(v);close();onchange&&onchange(v)}},t)));
  const set=v=>{cur=v;const it=items.find(x=>x[0]===v);btnEl.textContent=it?it[1]:v;listEl.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b.dataset.v===v))};
  const close=()=>{listEl.hidden=true;btnEl.setAttribute('aria-expanded','false')};
  btnEl.onclick=e=>{e.stopPropagation();const open=listEl.hidden;document.querySelectorAll('.ddlist').forEach(l=>l.hidden=true);if(open){listEl.classList.remove('up');listEl.hidden=false;btnEl.setAttribute('aria-expanded','true');const app=document.getElementById('app');let y=0,el=w;while(el&&el!==app){y+=el.offsetTop;el=el.offsetParent}const below=app.clientHeight-(y+w.offsetHeight)-6,above=y-6;listEl.style.maxHeight='';const nat=listEl.scrollHeight+6;const up=nat>below&&above>below;listEl.classList.toggle('up',up);listEl.style.maxHeight=Math.max(120,Math.min(nat,up?above:below))+'px'}};
  const w=h('div',{class:'dd',id},btnEl,listEl);
  Object.defineProperty(w,'value',{get:()=>cur,set});set(value);return w};
document.addEventListener('click',()=>document.querySelectorAll('.ddlist').forEach(l=>l.hidden=true));
const offSet=()=>new Set(save.off);
const fxMark=f=>h('span',{class:'fxl'},h('b',{class:isBadFx(f)?'dn':'up'},isBadFx(f)?'▼':'▲'),fxText(f));
const fxJoin=u=>u.fx.flatMap((f,i)=>i?[h('span',{class:'sub'},' ／ '),fxMark(f)]:[fxMark(f)]);
const fxLines=u=>u.fx.map(fxMark);
let G=null;
const pic=(n,cls)=>h('img',{src:IMG[n],alt:'',class:cls||'ic',draggable:'false'});
const STAT_IC={atk:'sword',hp:'heart',def:'shield',spd:'blades',move:'boot',crit:'target',critd:'swords',leech:'drop',regen:'sprout',xp:'book',score:'bag',boom:'boom',guard:'shieldp',khe:'potr',miss:'question',pain:'broken',cut:'shield',hcap:'shieldp',reflect:'broken',first:'shieldp',open:'blades',fin:'swords',combo:'blades'};
const COND_IC={low:'fire',half:'pfire',full:'heart2',many:'paw',solo:'sword',boss:'crown',elite:'crown2',long:'hourglass',fast:'bolt',sharp:'target',tough:'potb',cursed:'skull',vigor:'star'};
const RULE_IC={chest:'key',extra:'scroll',horde:'paw',bounty:'coin',mend:'potg',dark:'pfire'};
const icon=u=>{if(!u)return 'question';const [op,s,,c]=u.fx[0];return op==='pet'?'feather':op==='rule'?RULE_IC[s]:c?COND_IC[c]:STAT_IC[s]};
function show(...nodes){app.replaceChildren(...nodes)}
const head=(title,...extra)=>h('div',{class:'row'},btn('← 戻る',home),h('h2',{},title),h('span',{class:'sp'}),...extra);

const rotBtn=()=>{if(innerHeight<=innerWidth&&!document.documentElement.classList.contains('rotm'))return null;const on=document.documentElement.classList.contains('rotm');
  return btn(on?'縦向き表示にする':'横向き表示にする',()=>{let p={};try{p=JSON.parse(localStorage.getItem('shusha-pref-v1')||'{}')}catch(e){}p.rot=!on;try{localStorage.setItem('shusha-pref-v1',JSON.stringify(p))}catch(e){}fitZoom();home()},{class:'small'})};
function home(){
  G=null;const off=offSet().size;
  const cv=h('canvas',{class:'bg'});
  const tile=(label,ic,fn,cls)=>btn([pic(ic),h('span',{},label)],fn,{class:'tile '+(cls||'')});
  show(h('div',{class:'screen scene'},cv,
    h('div',{class:'title'},h('h1',{class:'logo'},pic('logo','logoimg'),h('span',{class:'vh'},'厳選クエスト')),h('div',{class:'sub'},'強化を捨てて、強くなる。')),
    h('div',{class:'corner'},muteBtn(),rotBtn()),h('div',{class:'ver'},'ver '+(BUILD.startsWith('__')?'dev':BUILD.slice(4,8)+'-'+BUILD.slice(8,12))),
    h('div',{class:'box info'},h('div',{class:'sub'},'所持ポイント'),h('div',{class:'num gold'},save.points+' P'),h('div',{class:'sub'},`出現 ${POOL.length-off} 種 ／ OFF ${off} 種`)),
    h('div',{class:'grow'}),
    h('div',{class:'sub rot'},'スマホを横向きにすると遊びやすくなります。'),
    h('div',{class:'tiles'},tile('冒険開始','swords',start,'sel'),tile('選択肢管理','gear',()=>manage()),tile('図鑑','book',()=>codex()),tile('統計','scroll',stats))));
  requestAnimationFrame(()=>homeScene(cv));
}

/* 強化候補の管理 */
const view={cat:'すべて',tgt:'すべて',eff:'すべて',q:'',sort:'標準',state:'すべて'};
/* 強化が作用する先。「対象」の絞り込みに使う */
const TGT_ORDER=['攻撃力','最大HP','防御力','攻撃速度','クリティカル率','クリティカルダメージ','吸血','自然回復','獲得経験値','獲得スコア','爆発','ダメージ無効化','撃破時回復','空振り','痛恨','被ダメージ軽減','被ダメージ上限','反射','初撃軽減','先制','トドメ','連撃','鷹','ルール'];
const tgtOf=f=>f[0]==='pet'?'鷹':f[0]==='rule'?'ルール':({guard:'ダメージ無効化',khe:'撃破時回復'}[f[1]]||STAT[f[1]]);
const targets=u=>[...new Set(u.fx.map(tgtOf))];
function manage(){
  const DEF={cat:'すべて',tgt:'すべて',eff:'すべて',q:'',sort:'標準',state:'すべて'};
  const list=h('div',{class:'list'}),pts=h('span',{class:'gold'}),count=h('span',{class:'sub'}),msg=h('span',{class:'gold sub'});
  let armed=null,timer=0,shown=[];
  const disarm=()=>{armed=null;clearTimeout(timer)};
  let quick=null,sortSel=null;
  const draw=()=>{
    const sf=document.getElementById('f-state');if(sf)sf.value=view.state;const se=document.getElementById('f-eff');if(se)se.value=view.eff;if(sortSel)sortSel.value=view.sort;if(quick){const k=view.eff==='すべて'?view.state:view.eff;quick.value=k}
    const off=offSet();pts.textContent=`所持 ${save.points.toLocaleString()} P ／ OFF ${off.size}/${POOL.length}`;
    const words=view.q.trim().split(/\s+/).filter(Boolean);
    let items=POOL.filter(u=>{
      if(view.cat!=='すべて'&&u.type!==view.cat)return false;
      if(view.tgt!=='すべて'&&!targets(u).includes(view.tgt))return false;
      const bad=u.fx.filter(isBadFx).length;
      if(view.eff==='プラスのみ'&&bad)return false;
      if(view.eff==='マイナスのみ'&&bad!==u.fx.length)return false;
      if(view.eff==='プラスとマイナス'&&(!bad||bad===u.fx.length))return false;
      const isOff=off.has(u.id),open=save.unlocked.includes(u.id);
      if(view.state==='ON'&&isOff)return false;if(view.state==='OFF'&&!isOff)return false;if(view.state==='未解放'&&open)return false;
      const text=u.name+' '+u.type+' '+u.fx.map(fxText).join(' ');
      return words.every(w=>text.includes(w));
    });
    const score=u=>u.fx.reduce((a,f)=>a+(isBadFx(f)?-1:1),0)/u.fx.length;
    if(view.sort==='マイナスが先')items.sort((a,b)=>score(a)-score(b));
    if(view.sort==='プラスが先')items.sort((a,b)=>score(b)-score(a));
    if(view.sort==='能力別')items.sort((a,b)=>TGT_ORDER.indexOf(targets(a)[0])-TGT_ORDER.indexOf(targets(b)[0])||score(a)-score(b));
    if(view.sort==='名前順')items.sort((a,b)=>a.name.localeCompare(b.name,'ja'));
    shown=items;
    const onList=items.filter(u=>!off.has(u.id)),offList=items.filter(u=>off.has(u.id)),need=onList.filter(u=>!save.unlocked.includes(u.id)).length*20;
    count.textContent=`${items.length}件`;
    const act=['cat','tgt','eff','state','sort'].filter(k=>view[k]!==DEF[k]).length;
    filterBtn.textContent='絞り込み';filterBtn.classList.toggle('on',['cat','tgt','eff','state'].some(k=>view[k]!==DEF[k]));closeBtn.textContent=`結果を見る（${items.length}件）`;
    bulkOff.textContent=armed==='off'?'もう一度押すと実行':`表示中をOFF（${onList.length}件・解放 ${need} P）`;bulkOff.disabled=!onList.length;
    bulkOn.textContent=armed==='on'?'もう一度押すと実行':`表示中をON（${offList.length}件・無料）`;bulkOn.disabled=!offList.length;
    const top=list.scrollTop;
    list.replaceChildren(...items.map(u=>{const isOff=off.has(u.id),open=save.unlocked.includes(u.id),poor=!open&&save.points<u.price;
      return h('div',{class:'item'+(isOff?' off':'')},pic(icon(u)),
        h('div',{},h('span',{class:'gold'},u.name),' ',h('span',{class:'sub'},u.type),h('br'),...fxJoin(u)),
        h('button',{type:'button',class:'toggle'+(isOff?'':' on'),role:'switch','aria-checked':String(!isOff),'aria-label':u.name,disabled:poor,onclick:()=>{
          if(!open){if(save.points<u.price)return;save.points-=u.price;save.st.spent+=u.price;save.unlocked.push(u.id)}
          if(isOff)save.off=save.off.filter(i=>i!==u.id);else save.off.push(u.id);
          msg.textContent='';disarm();sfx('pick');persist();draw()}},h('b',{},isOff?'OFF':'ON'),h('i')),
        h('span',{class:'price'+(open?' open':'')},open?'解放済み':`解放 ${u.price.toLocaleString()} P`))}));
    if(!items.length)list.append(h('p',{class:'sub'},'条件に合う強化はありません。'));
    list.scrollTop=top;
  };
  /* 一括操作は2回押して実行する。OFFは解放済みを先に、足りなければポイントの範囲で */
  const bulk=(kind)=>{
    if(armed!==kind){disarm();armed=kind;timer=setTimeout(()=>{armed=null;draw()},3500);msg.textContent='';draw();return}
    disarm();const off=offSet();let done=0,skipped=0;
    if(kind==='on'){for(const u of shown)if(off.has(u.id)){save.off=save.off.filter(i=>i!==u.id);done++}msg.textContent=`${done}件をONに戻しました`}
    else{
      const todo=shown.filter(u=>!off.has(u.id)).sort((a,b)=>save.unlocked.includes(b.id)-save.unlocked.includes(a.id));
      for(const u of todo){
        if(!save.unlocked.includes(u.id)){if(save.points<u.price){skipped++;continue}save.points-=u.price;save.st.spent+=u.price;save.unlocked.push(u.id)}
        save.off.push(u.id);done++}
      msg.textContent=`${done}件をOFFにしました`+(skipped?`（ポイント不足で${skipped}件は見送り）`:'');
    }
    sfx('pick');persist();draw();
  };
  const bulkOff=btn('',()=>bulk('off'),{class:'small'}),bulkOn=btn('',()=>bulk('on'),{class:'small'});
  const sel=(key,opts,label)=>dd(opts,view[key],v=>{view[key]=v;list.scrollTop=0;disarm();draw()},label,'f-'+key);
  const field=(label,el)=>h('label',{class:'field'},h('span',{class:'sub'},label),el);
  const q=h('input',{id:'f-q',placeholder:'検索（空白で複数語）',value:view.q,'aria-label':'検索',oninput:e=>{view.q=e.target.value;disarm();draw()}});
  const filterBtn=btn('',()=>openPanel(),{class:'filterbtn'}),closeBtn=btn('',()=>closePanel(),{class:'main'});
  const scr=h('div',{class:'screen mg'});let panel=null;
  const closePanel=()=>{disarm();panel?.remove();panel=null};
  const openPanel=()=>{
    if(panel)return;
    panel=h('div',{class:'modal panel',role:'dialog'},h('h2',{},'絞り込み'),
      h('div',{class:'grid'},field('種類',sel('cat',['すべて',...TYPES],'種類')),field('対象',sel('tgt',['すべて',...TGT_ORDER],'対象')),field('表示',quick)),
      h('div',{class:'sub'},'いま表示している強化をまとめて操作'),
      h('div',{class:'row'},bulkOff,bulkOn),msg,
      h('div',{class:'row'},btn('条件をリセット',()=>{Object.assign(view,DEF);q.value='';closePanel();draw();openPanel()},{class:'small'}),closeBtn));
    scr.append(panel);draw();
  };
  quick=dd([['すべて','すべて'],['ON','ONのみ'],['OFF','OFFのみ'],['未解放','未解放のみ'],['プラスのみ','▲プラスのみ'],['マイナスのみ','▼マイナスのみ']],'すべて',v=>{view.state=['ON','OFF','未解放'].includes(v)?v:'すべて';view.eff=['プラスのみ','マイナスのみ'].includes(v)?v:'すべて';list.scrollTop=0;disarm();draw()},'表示切り替え');
  sortSel=sel('sort',['標準','能力別','マイナスが先','プラスが先','名前順'],'並び替え');
  scr.append(head('強化候補の管理',pts),h('div',{class:'row bulk'},sortSel,filterBtn,q,count),list);
  show(scr);
  draw();
}
function codex(tab='強化'){
  const list=h('div',{class:'list'});
  if(tab==='強化')list.append(...POOL.map(u=>{const n=save.picked[u.id]||0;return h('div',{class:'item'},pic(icon(u)),h('div',{},h('span',{class:'gold'},u.name),' ',h('span',{class:'sub'},u.type),h('br'),...fxJoin(u)),h('span',{class:'sub'},`取得 ${n}回`))}));
  else list.append(...Object.entries(ENEMIES).map(([k,E])=>{const f=save.foes[k];let art;
    if(!f)art=pic('question','foe');else if(E.img)art=pic(E.img,'foe');
    else{art=h('canvas',{width:28,height:20,class:'foe'});sprite(art.getContext('2d'),k,14,19)}
    return h('div',{class:'item'},art,h('div',{},f?[h('span',{class:'gold'},E.name),h('br'),E.note]:h('span',{class:'sub'},'？？？（まだ出会っていない）')),h('span',{class:'sub'},f?`討伐 ${f.k}`:''))}));
  const found=tab==='強化'?`取得済み ${POOL.filter(u=>save.picked[u.id]).length}/${POOL.length}`:`発見 ${Object.keys(save.foes).length}/${Object.keys(ENEMIES).length}`;
  show(h('div',{class:'screen'},head('図鑑',h('span',{class:'sub'},found),...['強化','敵'].map(t=>btn(t,()=>codex(t),{'aria-pressed':String(t===tab)}))),list));
}
function stats(){
  const s=save.st;let armed=false;
  const reset=btn('記録をすべて消す',()=>{if(!armed){armed=true;reset.textContent='もう一度押すと消えます';return}save=fresh();persist();home()});
  show(h('div',{class:'screen'},head('プレイ統計'),h('div',{class:'list'},h('table',{},[
    ['冒険回数',s.runs],['黒竜の討伐',s.clears],['敵の討伐',s.kills],['エリート討伐',s.elites],['開けた宝箱',s.chests],['最高スコア',fmt(s.best)],['最長到達',Math.floor(s.far)+'%'],['最大の攻撃力',fmt(s.topAtk)],['獲得ポイント',s.earned],['使ったポイント',s.spent]
  ].map(([a,b])=>h('tr',{},h('td',{class:'sub'},a),h('td',{},String(b))))),h('p',{class:'sub'},'記録はこの端末のブラウザに保存されます。'),reset)));
}

/* 冒険 */
/* 倍速ボタン。画面下と選択画面の両方に置くので、押したら全部の表示をそろえる */
const SPD=[1,2,4];let SPBTNS=[];
function speedBtns(cur){
  const bs=SPD.map(n=>btn('×'+n,()=>{G.speed=n;SPBTNS=SPBTNS.filter(b=>b.isConnected);SPBTNS.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.n===n)))},{'aria-pressed':String(n===cur()),'data-n':String(n)}));
  SPBTNS=SPBTNS.filter(b=>b.isConnected).concat(bs);return bs;
}
function start(){
  const run=newRun(offSet());
  run.queue.push({type:'upgrade',why:'旅立ちの支度'});
  const el={hp:h('span'),atk:h('span'),def:h('span'),spd:h('span'),lv:h('span',{class:'lv'}),xp:h('i'),left:h('span',{class:'sub'}),score:h('span',{class:'num'}),hawk:h('span'),route:h('span',{class:'gold sub'}),hpbar:h('i'),boss:h('i'),bossbox:h('div',{class:'bossbar',hidden:true},h('span',{},'ボス'),h('div',{class:'bar red'}))};
  el.bossbox.lastChild.append(el.boss);
  const cv=h('canvas'),stage=h('div',{class:'stage'},cv),play=h('div',{class:'play'},stage);
  let speed=1; /* 冒険のたびに×1から */
  const sp=speedBtns(()=>speed);
  const row=(ic,label,v)=>{v.classList.add('v');return h('div',{class:'st'},pic(ic),h('span',{class:'k'},label),v)};
  play.append(
    h('div',{class:'ov stats box'},row('heart','HP',el.hp),h('div',{class:'bar red'},el.hpbar),row('sword','攻撃力',el.atk),row('shield','防御力',el.def),row('blades','攻速',el.spd),el.hawkrow=row('feather','鷹',el.hawk)),
    h('div',{class:'ov top'},h('div',{class:'lvrow'},el.lv,h('div',{class:'bar xp'},el.xp),el.left),el.route,el.bossbox),
    h('div',{class:'ov right'},h('div',{},h('div',{class:'sub'},'スコア'),el.score),btn('Ⅱ',()=>panel('pause'),{class:'pause','aria-label':'一時停止'})),
    h('div',{class:'ov bottom'},sp,h('span',{class:'grow'}),muteBtn(),btn('強化を確認',()=>panel('build')),btn('撤退',()=>panel('quit'))));
  show(h('div',{class:'screen'},play));
  G={run,speed,el,cv,stage:play,modal:null,fx:[],foeSeen:null,walk:0,scroll:0,seg:null,segK:0,segD:0,passed:[],wait:0,swing:0,bite:0,breath:0,boom:0,dive:0,bolt:0,last:performance.now(),ended:false};
  requestAnimationFrame(loop);
}
function openModal(...kids){closeModal();G.modal=h('div',{class:'modal',role:'dialog'},kids);G.stage.append(G.modal)}
function closeModal(){G.modal?.remove();G.modal=null;G.hold=false}
function panel(kind,back){
  if(G.run.over||(G.modal&&!G.hold))return;
  const r=G.run,s=r.s;
  if(kind==='pause'){openModal(h('h2',{},'一時停止中'),btn('再開する',closeModal,{class:'main'}))}
  else if(kind==='quit'){openModal(h('h2',{},'ここで撤退しますか？'),h('div',{class:'sub'},'今のスコア分のポイントは受け取れます。'),h('div',{class:'row'},btn('続ける',closeModal),btn('撤退する',()=>{closeModal();r.queue=[];r.over='quit'})))}
  else{const have=Object.entries(r.have),e=eff(r),R=r.rules;
    openModal(h('h2',{},'今回の強化'),
      h('div',{class:'sub'},`攻撃力 ${fmt(e.atk)} ／ 最大HP ${fmt(e.hp)} ／ 防御力 ${fmt(e.def)} ／ 攻撃速度 ${fmt(e.spd)}回/秒${e.spd>RATE_MAX?`（実際の攻撃は最大${RATE_MAX}回/秒。超えた分は攻撃力に上乗せ）`:''}`),
      h('div',{class:'sub'},`クリティカル率 ${Math.round(clamp(e.crit,0,1)*100)}% ×${fmt(e.critd)} ／ 爆発 ${Math.round(clamp(e.boom,0,1)*100)}% ／ 無効化 ${Math.round(clamp(e.guard,0,0.8)*100)}% ／ 経験値 ×${fmt(e.xp)} ／ スコア ×${fmt(e.score)} ／ マイナス取得 ${r.minus}回`),
      h('div',{class:'sub'},`鷹 ${hawkTotal(r.pet)?hawkTotal(r.pet)+'羽':'未召喚'} ／ 1羽の攻撃力 ${fmt(hawkAtk(r.pet,e))} ／ 攻撃速度 ${fmt(hawkSpd(r.pet))}回/秒`),
      h('div',{},have.length?have.map(([id,n])=>h('div',{},`${BY_ID[id].name}${n>1?' ×'+n+'回':''}：`,...fxJoin(BY_ID[id]))):'まだ何も持っていません。'),
      btn(back?'選択に戻る':'閉じる',()=>{closeModal();if(back){G.stage.append(back);G.modal=back}}))}
  G.hold=true;
}
function showChoice(q){
  choiceBody(q);const m=G.modal;if(!m)return;
  m.append(h('div',{class:'row tools'},h('span',{class:'sub'},'速度'),speedBtns(()=>G.speed),btn('今の強化を見る',()=>{m.remove();G.modal=null;panel('build',m)})))
}
function choiceBody(q){
  const r=G.run;
  if(q.type==='route'){
    const look={calm:['sign','f_blue'],nest:['demon','f_purple'],vault:['chest2','f_gold'],danger:['skeleton','f_red']};
    openModal(h('h2',{},'どの道に進みますか？'),h('div',{class:'cards'},q.opts.map(k=>btn([h('div',{class:'view v-'+k},pic(look[k][0],'big')),h('strong',{},ROUTES[k].name),h('div',{class:'sub'},ROUTES[k].note)],()=>{r.route=k;r.next=r.p+3.5;r.queue.shift();closeModal()},{class:'card route '+look[k][1]}))));
    return;
  }
  if(q.why.startsWith('レベル'))sfx('level');
  const opts=offer(r,Math.random,q.kind);
  opts.forEach(u=>{if(u)save.seen[u.id]=(save.seen[u.id]||0)+1});persist();
  const cards=opts.map(u=>btn(u?[pic(icon(u),'big'),h('strong',{},u.name),...fxLines(u),r.have[u.id]?h('div',{class:'sub'},`取得済み ${r.have[u.id]}回`):null]:[pic('question','big'),h('strong',{},'見送る'),h('span',{},'何も変わらない')],()=>{
    if(!G?.modal)return;sfx('pick');apply(r,u);if(u){save.picked[u.id]=(save.picked[u.id]||0)+1;persist()}r.queue.shift();closeModal()},{class:'card',disabled:true}));
  openModal(q.kind==='chest'?pic('chest'+(1+r.chests%4),'chest'):q.why.startsWith('古い')?pic('altar','chest'):null,h('h2',{},q.kind==='chest'?'宝箱の中身は…？':q.why),h('div',{class:'sub'},opts.length>1?`${opts.length}つから1つを選ぶ`:'選べるのは1つだけ'),h('div',{class:'cards'},cards));
  const m=G.modal;setTimeout(()=>{if(G?.modal===m)cards.forEach(c=>c.disabled=false)},350); // 連打の誤選択を防ぐ
}
function finish(){
  const r=G.run,pts=pointsFor(r.score),s=save.st;
  sfx(r.over==='clear'?'clear':r.over==='dead'?'dead':'fork');
  G.fx=[];save.points+=pts;s.earned+=pts;s.runs++;s.clears+=r.over==='clear';s.kills+=r.kills;s.elites+=r.elites;s.chests+=r.chests;
  s.best=Math.max(s.best,r.score);s.far=Math.max(s.far,r.p);s.topAtk=Math.max(s.topAtk,r.s.atk);persist();
  openModal(h('h2',{class:'gold'},{clear:'黒竜を討ち取った',dead:'力尽きた',quit:'撤退した'}[r.over]),
    h('div',{class:'sub'},`到達 ${Math.floor(r.p)}% ／ Lv${r.lv} ／ 討伐 ${r.kills} ／ 宝箱 ${r.chests}`),
    h('div',{class:'result'},pic('camp','camp'),h('div',{class:'box'},h('div',{class:'sub'},'今回のスコア'),h('div',{class:'num gold'},fmt(r.score)),h('div',{class:'sub'},'→ 獲得ポイント'),h('div',{class:'num orange'},'+'+pts),h('div',{class:'sub'},`所持 ${save.points} P`))),
    h('div',{class:'row'},btn('選択肢を整理する',()=>{G=null;manage()},{class:'main'}),btn('ホームへ',home),btn('もう一度出る',start)));
}
function note(ev){
  const say=(o)=>{if(G.fx.length<18)G.fx.push({t:0,dx:Math.random()*14-7,...o})};
  for(const e of ev){
    if(e.k==='hit'){sfx(e.crit?'crit':'hit',90);G.swing=.12;say({x:1,text:fmt(e.dmg),color:e.crit?'#f2c14e':'#f1ecdc',big:e.crit})}
    else if(e.k==='hurt'){sfx('hurt',120);G.bite=.16;if(G.run.foes[0]?.kind==='boss')G.breath=.6;say({x:0,text:fmt(e.dmg),color:'#ff8086'})}
    else if(e.k==='say'){sfx(e.text==='回復'?'heal':e.text==='無効'?'guard':'miss',120);say({x:e.hero?0:.2,text:e.text,color:'#5fc7a8'})}
    else if(e.k==='hawk'){sfx('hawk',200);G.dive=.22;say({x:1,text:fmt(e.dmg),color:e.crit?'#f2c14e':'#9fe0ff',big:e.crit})}
    else if(e.k==='bolt'){sfx('bolt',150);G.bolt=.2}
    else if(e.k==='boom'){sfx('boom',150);G.boom=.25;say({x:1,text:'爆発',color:'#ff9d4d',big:true})}
    else if(e.k==='meet'){for(const k of e.types)save.foes[k]=save.foes[k]||{k:0};if(e.boss)sfx('boss');if(e.boss)G.fx.push({x:.5,t:-.6,text:'黒竜があらわれた',color:'#f2c14e',big:true,dx:0})}
    else if(e.k==='kill'){sfx('kill',90);(save.foes[e.type]=save.foes[e.type]||{k:0}).k++}
    else if(e.k==='arrive'){sfx(e.what);G.wait=.45;G.passed.push({what:e.what,n:G.run.chests,s0:null})} /* 少し立ち止まって見せてから選ぶ */
  }
}
function loop(now){
  if(!G)return;
  const r=G.run,dt=Math.min(.1,(now-G.last)/1000);G.last=now;
  if(!G.modal&&!document.hidden){
    if(r.queue.length){if(G.wait>0)G.wait-=dt;else showChoice(r.queue[0])}
    else if(r.over){if(!G.ended){G.ended=true;finish()}}
    else{const ev=[];let left=dt*G.speed;while(left>0&&!r.queue.length&&!r.over){step(r,Math.min(.05,left),Math.random,ev);left-=.05}note(ev);
      if(!r.foes.length&&!r.queue.length)G.walk+=dt*G.speed;
      G.dive-=dt*G.speed;G.bolt-=dt*G.speed;G.swing-=dt*G.speed;G.bite-=dt*G.speed;G.boom-=dt*G.speed;G.breath-=dt*G.speed;G.fx.forEach(f=>f.t+=dt);G.fx=G.fx.filter(f=>f.t<.8)}
  }
  const e=G.el,s=eff(r);
  e.hpbar.style.width=r.hp*100+'%';e.hp.textContent=`${r.hp>0?fmt(Math.max(1,Math.ceil(s.hp*r.hp))):0}/${fmt(s.hp)}`;
  e.lv.textContent='Lv.'+r.lv;e.xp.style.width=Math.min(100,r.xp/need(r.lv)*100)+'%';
  e.atk.textContent=fmt(s.atk);e.def.textContent=fmt(s.def);e.spd.textContent=fmt(s.spd)+'回/秒';
  e.hawkrow.hidden=!hawkTotal(r.pet);e.hawk.textContent=fmt(hawkCount(r))+'羽';
  e.score.textContent=fmt(r.score);e.left.textContent=r.p>=100?'ボス戦':`ボスまで ${Math.ceil(100-r.p)}%`;e.route.textContent=ROUTES[r.route].name;
  const boss=r.foes.find(f=>f.kind==='boss');e.bossbox.hidden=!boss;if(boss)e.boss.style.width=Math.max(0,boss.hp)*100+'%';
  render();requestAnimationFrame(loop);
}

/* ===== 更新のお知らせ =====
   公開先に新しい版があれば「アップデートがあります［更新］」を出す。自動では再読み込みしない（冒険中の画面を壊さないため）。
   セーブ（localStorage）は更新しても消えない。version.json が無い環境（単体で開いた場合など）では何もしない。 */
const BUILD='__BUILD__';
function watchUpdate(){
  if(!/^https?:/.test(location.protocol)||BUILD.startsWith('__'))return;
  let shown=false,armed=false;
  const bar=h('div',{class:'updbar',role:'status',hidden:true});
  const msg=h('span',{},'アップデートがあります');
  const go=btn('更新',()=>{
    if(G&&!G.run.over&&!armed){armed=true;msg.textContent='冒険中の進行は失われます（ポイントは残ります）';go.textContent='このまま更新';return}
    location.replace(location.pathname+'?v='+Date.now())});
  bar.append(msg,go);document.body.append(bar);
  const check=async()=>{if(shown)return;try{
    const r=await fetch('version.json?'+Date.now(),{cache:'no-store'});if(!r.ok)return;
    const j=await r.json();if(j.build&&j.build!==BUILD){shown=true;bar.hidden=false}}catch(e){}};
  setTimeout(check,3000);setInterval(check,300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
}
/* PC：ドラッグ（クリックしたまま動かす）でスクロール。タッチは元々スクロールできるので対象外 */
(()=>{let d=null,moved=false;
  const sc=el=>{for(;el&&el!==document.body;el=el.parentElement){const o=getComputedStyle(el).overflowY;if((o==='auto'||o==='scroll')&&el.scrollHeight>el.clientHeight+1)return el}return null};
  document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('input,select,textarea'))return;const el=sc(e.target);d=el?{el,y:e.clientY,top:el.scrollTop}:null;moved=false});
  document.addEventListener('pointermove',e=>{if(!d)return;const dy=e.clientY-d.y;if(!moved&&Math.abs(dy)<5)return;moved=true;d.el.scrollTop=d.top-dy/(window.ZOOM||1);d.el.style.cursor='grabbing'});
  const end=()=>{if(d)d.el.style.cursor='';d=null};
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
  document.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
})();
