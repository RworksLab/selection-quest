const G=new Function(require('fs').readFileSync(__dirname+'/../../src/core.js','utf8')+';return {POOL,newRun,step,offer,apply,pointsFor,eff,power,rate,clamp,hawkCount,hawkAtk,hawkSpd,isMinus,TYPES}')();
const {POOL,newRun,step,offer,apply,pointsFor,eff,rate,power,clamp}=G;
/* 強化の良し悪し：試しに取って戦力の変化を見る */
function strength(r){let t=0;for(const [hp,n,boss] of [[1,1,false],[.6,3,false],[.25,2,false],[.8,1,true]]){
  const c={...r,hp,fight:5,foes:Array.from({length:n},()=>({kind:boss?'boss':'enemy'}))},e=eff(c);
  const dps=power(e)*rate(e)*(1-clamp(e.miss,0,.9))*(1+clamp(e.crit,0,1)*(e.critd-1))*(1+clamp(e.boom,0,1)*3*n*.6)+hawkCount(c)*hawkAtk(c.pet,e)*clamp(hawkSpd(c.pet),.1,8)*(c.pet.allcrit?e.critd:1)*(c.pet.multi?Math.min(3,n):1)*(1+c.pet.bolt*2*n*.6);
  const ehp=e.hp*(20+e.def)/(1-clamp(e.guard,0,.8))/(1+e.pain)*(1+clamp(e.leech,-.02,.05)*40+e.regen*30+e.khe*.2>0.1?1+clamp(e.leech,-.02,.05)*40+e.regen*30+e.khe*.2:.1);
  t+=Math.log10(dps)+Math.log10(ehp)*.9+Math.log10(e.xp)*.3+Math.log10(e.score)*.03}return t/4}
const val=(r,u)=>{if(!u)return 0;const c={...r,pet:{...r.pet},s:{...r.s},rules:{...r.rules},conds:[...r.conds],have:{...r.have}};apply(c,u);
  let v=strength(c)-strength(r);for(const [op,k,n] of u.fx)if(op==='rule')v+={chest:.15*n,extra:.4,horde:-.3,bounty:0,mend:.2,dark:.02}[k];return v};
function play(off){const r=newRun(off),rnd=Math.random;let picks=0;
  while(!r.over&&r.time<900){const q=r.queue.shift();
    if(q){if(q.type==='route'){r.route=q.opts.includes('calm')&&r.hp<.5?'calm':q.opts.includes('vault')?'vault':q.opts[0]}else{const o=offer(r,rnd,q.kind);let best=o[0];for(const u of o)if(val(r,u)>val(r,best))best=u;apply(r,best);picks++}continue}
    step(r,.05,rnd,[]);}
  return {...r,picks}}
function report(label,off){const N=300;let c=0,p=0,sc=0,t=0,k=0,stuck=0;for(let i=0;i<N;i++){const r=play(off);c+=r.over==='clear';stuck+=!r.over;p+=r.p;sc+=pointsFor(r.score);t+=r.time;k+=r.picks}
  console.log(label.padEnd(10),'clear',(c/N*100).toFixed(0)+'%','prog',(p/N).toFixed(0),'pts',(sc/N).toFixed(0),'sec',(t/N).toFixed(0),'picks',(k/N).toFixed(0),'stuck',stuck)}
const base=newRun(new Set());
const sorted=[...POOL].sort((a,b)=>val(base,a)-val(base,b));
console.log('pool',POOL.length,G.TYPES.map(t=>t+':'+POOL.filter(u=>u.type===t).length).join(' '));
for(const n of [0,20,60,100,140]) report('off '+n,new Set(sorted.slice(0,n).map(u=>u.id)));
