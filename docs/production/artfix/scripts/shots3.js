const path=require('path');
const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const URL='file:///home/user/ButtonBobins/web-playtest/index.html';
const OUT=process.argv[2];
(async()=>{
 let b; try{b=await chromium.launch()}catch(e){b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'})}
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(URL); await p.waitForFunction('window.BB_BOOTED');
 await p.waitForTimeout(2500);

 async function snap(n){await p.waitForTimeout(700);await p.screenshot({path:`${OUT}/${n}.png`})}
 // bosses from inside the arena, after the wake
 for(const [l,x] of [[3,207],[6,272],[9,272],[12,272],[15,288]]){
  await p.evaluate(([l,x])=>{window.BB.start(l,{testMode:true,unlockAll:true,startX:x});window.BB.options({extraHit:true});window.BB.setInput({right:true});window.BB.advance(100);window.BB.setInput({right:false});window.BB.advance(200)},[l,x]); await snap('boss-L'+l);
  await p.evaluate(()=>window.BB.advance(240)); await snap('boss-L'+l+'b');
 }
 for(const [l,ys] of [[2,[12,24]],[5,[12,30]],[8,[10,26]],[11,[10,26]],[14,[10,26]]]) for(const y of ys){
  await p.evaluate(([l,y])=>{window.BB.start(l,{testMode:true,unlockAll:true,startX:20,startY:y});window.BB.advance(60)},[l,y]); await snap(`climb-L${l}-${y}`);}
 await p.evaluate(()=>{window.BB.start(1,{testMode:true,startX:100});window.BB.setInputSource('touch');window.BB.advance(30)}); await snap('touch');
 await p.goto(URL); await p.waitForFunction('window.BB_BOOTED'); await p.waitForTimeout(2000);
 await p.click('text=Tap to start'); await p.waitForTimeout(800); await snap('menu');
 await p.click('text=Level Select').catch(e=>console.log(e.message)); await snap('levels');
 await p.evaluate(()=>{window.BB.start(1,{testMode:true,startX:537});window.BB.setInput({right:true});window.BB.advance(400)}); await snap('results');
 await p.evaluate(()=>{window.BB.start(1,{testMode:true,opening:true});window.BB.advance(120)}); await snap('opening');
 await p.evaluate(()=>{window.BB.start(3,{testMode:true});window.BB.advance(10)}); await snap('titlecard');
 console.log(errs.slice(0,20)); await b.close();
})();
