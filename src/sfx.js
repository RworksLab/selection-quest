
/* ===== 効果音（その場で合成する。音声ファイルは使わない） ===== */
let AC=null,OUT=null,NOISE=null;const LAST={},PLAYED={};
function audioOn(){
  try{
    if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();OUT=AC.createGain();OUT.gain.value=.5;OUT.connect(AC.destination);
      NOISE=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=NOISE.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    if(AC.state!=='running')AC.resume().catch(()=>{});
  }catch(e){}
}
for(const ev of ['pointerdown','touchend','keydown'])document.addEventListener(ev,audioOn,{capture:true,passive:true});
function env(g,t,vol,len){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len)}
function tone(f0,f1,len,type='square',vol=.12,at=0){
  const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);env(g,t,vol,len);o.connect(g).connect(OUT);o.start(t);o.stop(t+len+.02)}
function noise(len,freq,vol=.2,type='lowpass',at=0){
  const t=AC.currentTime+at,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NOISE;f.type=type;f.frequency.value=freq;env(g,t,vol,len);s.connect(f).connect(g).connect(OUT);s.start(t,Math.random()*.4);s.stop(t+len+.02)}
const seq=(notes,step,type,vol,len)=>notes.forEach((f,i)=>tone(f,f,len||step*1.6,type,vol,i*step));
const SFX={
  hawk:()=>tone(1900,1100,.09,'triangle',.07),
  bolt:()=>{noise(.18,4000,.22,'highpass');tone(1200,90,.2,'sawtooth',.14)},
  hit:()=>{noise(.07,2600,.16,'highpass');tone(320,120,.07,'square',.06)},
  crit:()=>{noise(.12,3500,.24,'highpass');tone(900,180,.14,'sawtooth',.12)},
  hurt:()=>{tone(180,70,.14,'sawtooth',.14);noise(.09,600,.18)},
  guard:()=>seq([1400,1900],.05,'triangle',.12),
  miss:()=>noise(.12,900,.1,'bandpass'),
  kill:()=>{tone(500,90,.16,'square',.1);noise(.14,1200,.12)},
  boom:()=>{noise(.45,500,.4);tone(140,40,.4,'sine',.3)},
  heal:()=>seq([520,660,880],.06,'sine',.14),
  chest:()=>{noise(.08,900,.2);seq([660,830,990,1320],.07,'square',.08)},
  shrine:()=>seq([520,780,1040,1560],.11,'sine',.14,.35),
  fork:()=>seq([590,440],.12,'triangle',.18),
  level:()=>seq([523,659,784,1047],.08,'square',.09),
  pick:()=>seq([880,1320],.05,'square',.08),
  tap:()=>tone(660,520,.05,'square',.06),
  boss:()=>{tone(90,55,.9,'sawtooth',.25);noise(.9,300,.3);tone(95,60,.9,'square',.1,.18)},
  clear:()=>seq([523,659,784,1047,784,1047,1319],.13,'square',.11,.24),
  dead:()=>seq([392,330,262,196],.2,'triangle',.2,.34)};
/* gap ミリ秒以内の同じ音は鳴らさない（倍速で音が重なりすぎないように） */
function sfx(name,gap=60){
  if(!AC||save.mute)return;const now=performance.now();if(now-(LAST[name]||0)<gap)return;LAST[name]=now;PLAYED[name]=(PLAYED[name]||0)+1;
  try{SFX[name]()}catch(e){}
}
