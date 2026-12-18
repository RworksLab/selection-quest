const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:420}});
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(500);
await p.click('text=冒険開始');await p.waitForTimeout(400);await p.click('.card >> nth=0');
await p.evaluate(()=>{window.LOG=[];const o=window.hero;window.hero=function(c,cx,by,pose){LOG.push([G.run.foes.length,G.run.queue.length,!!G.modal,pose||'idle',+G.swing.toFixed(2)]);return o.apply(this,arguments)}});
await p.waitForTimeout(12000);
const r=await p.evaluate(()=>{const m={};LOG.forEach(l=>{const k=(l[0]?'fight':'nofoe')+(l[2]?'+modal':'')+':'+l[3];m[k]=(m[k]||0)+1});return m});console.log(JSON.stringify(r));await b.close()})()
