const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:780,height:360}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(500);
await p.click('text=冒険開始');await p.waitForTimeout(500);
await p.click('.card >> nth=0');await p.evaluate(()=>{G.run.s.hp=1e9});
for(let i=0;i<4;i++){await p.waitForTimeout(130);await p.screenshot({path:`m${i}.png`,clip:{x:0,y:100,width:780,height:260}})}
console.log(e);await b.close()})()
