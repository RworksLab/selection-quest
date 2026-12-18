const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:420}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(500);
await p.click('text=冒険開始');await p.waitForTimeout(400);
await p.evaluate(()=>{const o=G.run;o.pet.cadd=5;o.s.hp=1e12});
await p.click('.card >> nth=0');await p.waitForTimeout(2500);
for(let i=0;i<2;i++){await p.screenshot({path:`hk${i}.png`});await p.waitForTimeout(150)}
console.log(e,await p.evaluate(()=>hawkTotal(G.run.pet)));await b.close()})()
