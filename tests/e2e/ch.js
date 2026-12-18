const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:844,height:390}});const e=[];p.on('pageerror',x=>e.push(x.message));
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(500);
await p.click('text=冒険開始');await p.waitForTimeout(600);
await p.screenshot({path:'ch1.png'});
await p.click('.modal .tools >> text=×2');
console.log('speed',await p.evaluate(()=>G.speed),await p.evaluate(()=>[...document.querySelectorAll('[data-n][aria-pressed=true]')].map(b=>b.dataset.n).join()));
await p.click('text=今の強化を見る');await p.waitForTimeout(200);await p.screenshot({path:'ch2.png'});
await p.click('text=選択に戻る');await p.waitForTimeout(500);
console.log('cards',await p.locator('.modal .card').count(),'modal',await p.evaluate(()=>!!G.modal));
await p.click('.card >> nth=0');await p.waitForTimeout(800);
console.log('after pick modal',await p.evaluate(()=>!!G.modal),'speed',await p.evaluate(()=>G.speed),e);await b.close()})()
