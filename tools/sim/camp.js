const src=require('fs').readFileSync(__dirname+'/../../src/core.js','utf8');
const simsrc=require('fs').readFileSync(__dirname+'/sim.js','utf8');
const G=new Function(src+';return {POOL,newRun,step,offer,apply,pointsFor,eff,power,rate,clamp,hawkCount,hawkAtk,hawkSpd,TUNE}')();
const {POOL,newRun,step,offer,apply,pointsFor,eff,rate,power,clamp,hawkCount,hawkAtk,hawkSpd,TUNE}=G;
eval(simsrc.slice(simsrc.indexOf("function strength"),simsrc.indexOf("function report")).replace("const val=","var val="));
const base=newRun(new Set());
const order=[...POOL].sort((a,b)=>val(base,a)-val(base,b));
const MARK=[20,40,60,80,100,101];
function campaign(max){const off=new Set();let pts=0,i=0;const first=MARK.map(()=>max+1),reach=[];
  for(let n=1;n<=max;n++){const r=play(off),p=r.over==='clear'?101:r.p;reach.push(p);
    MARK.forEach((m,j)=>{if(p>=m&&first[j]>max)first[j]=n});
    if(r.over==='clear')break;
    pts+=pointsFor(r.score);while(i<order.length-30&&pts>=order[i].price){pts-=order[i].price;off.add(order[i++].id)}}
  return {first,reach,off:off.size}}
function run(t,N){Object.assign(TUNE,t);
  const a=[...Array(N)].map(()=>campaign(150)),med=v=>v.sort((x,y)=>x-y)[Math.floor(v.length/2)];
  const at=n=>Math.round(a.reduce((s,c)=>s+(c.reach[n-1]??101),0)/N);
  console.log(JSON.stringify(t),'\n  初到達の回 20/40/60/80/ボス/クリア:',MARK.map((_,j)=>med(a.map(c=>c.first[j]))).join(' / '),
    '\n  平均到達 1,5,10,20,30,40回目:',[1,5,10,20,30,40].map(at).join(' / '),
    '\n  60%初到達→クリアの回数(中央):',med(a.map(c=>c.first[5]-c.first[2])),' OFF数',med(a.map(c=>c.off)))}
for(const t of JSON.parse(process.argv[2]))run(t,+process.argv[3]||30);
