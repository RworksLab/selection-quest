const fs=require('fs');
let code=fs.readFileSync(__dirname+'/camp.js','utf8');
code=code.slice(0,code.indexOf('for(const t of JSON.parse'))+';return {run,campaign,TUNE,MARK}';
const C=new Function('require','__dirname','process',code)(require,__dirname,process);
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const real=Math.random;
const TARGET=[1,4,10,20,32,48];
const med=v=>v.sort((x,y)=>x-y)[Math.floor(v.length/2)];
const mk=x=>{const k=(o)=>{const a=[0];for(let i=0;i<5;i++)a.push(+(a[i]+Math.max(0.05,x[o+i])).toFixed(2));return a};return {hp:k(0),atk:k(5),bossHp:x[10],bossAtk:x[11],base:22,mul:x[12]}};
function evalx(x,N){seed=12345;Math.random=rnd;Object.assign(C.TUNE,mk(x));
  const a=[...Array(N)].map(()=>C.campaign(120));Math.random=real;
  const m=C.MARK.map((_,j)=>med(a.map(c=>c.first[j])));
  let e=m.reduce((s,v,j)=>s+Math.log(v/TARGET[j])**2*(j===5?2:1),0);
  e+=(Math.log(Math.max(1,med(a.map(c=>c.first[5]-c.first[4])))/12)**2)*.6;
  return {e,m}}
let best=[.92,2.51,2.52,4.47,5.16, .22,1.43,1.84,2.05,2.32, 7,2.4, 3];
let cur=evalx(best,24);const t0=Date.now();let it=0;
while(Date.now()-t0<540000){it++;
  const x=best.slice(),n=1+Math.floor(real()*3);
  for(let k=0;k<n;k++){const i=Math.floor(real()*13);if(i>=10)x[i]=Math.max(.8,+(x[i]*Math.exp((real()-.5)*.8)).toFixed(2));else x[i]=Math.max(.05,+(x[i]+(real()-.5)*(i<5?1.2:.8)).toFixed(2))}
  if(real()<.2){const f=Math.exp((real()-.5)*.3);for(let i=0;i<10;i++)x[i]=+(x[i]*f).toFixed(2)}
  const r=evalx(x,24);if(r.e<cur.e){best=x;cur=r;console.log(it,r.e.toFixed(3),r.m.join('/'),JSON.stringify(mk(x)))}
}
console.log('done',it,cur.e,cur.m,JSON.stringify(mk(best)));
