const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const [n,w,h] of [['l844',844,390],['l932',932,430],['p390',390,844],['pc',1440,900]]){const p=await b.newPage({viewport:{width:w,height:h}});
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(500);
await p.click('text=冒険開始');await p.waitForTimeout(400);await p.click('.card >> nth=0');await p.waitForTimeout(1200);
const r=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,app:document.getElementById('app').getBoundingClientRect().height,z:window.ZOOM,iw:innerWidth,ih:innerHeight}));console.log(n,JSON.stringify(r));await p.screenshot({path:`pt_${n}.png`})}
await b.close()})()
