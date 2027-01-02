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
 await p.screenshot({path:`${OUT}/title.png`});
 async function shot(level,x,name,extra){
   await p.evaluate(([l,x])=>window.BB.start(l,{testMode:true,startX:x,unlockAll:true}),[level,x]);
   await p.evaluate(()=>{window.BB.advance(90)});
   await p.waitForTimeout(900);
   if(extra) await extra();
   await p.screenshot({path:`${OUT}/${name}.png`});
 }
 const meta=await p.evaluate(()=>{window.BB.start(1,{testMode:true});return window.BB.state()});
 for(const x of [0,12,30,50,75,100,130,160,190,220,250,280,310,340,370,400,430,460,490,520]) await shot(1,x,'l1-'+String(x).padStart(3,'0'));
 for(const [l,xs] of [[2,[0,60,140]],[3,[0,120,250]],[4,[0,150,350]],[5,[0,120]],[6,[0,200]],[7,[0,200]],[10,[0,200]],[13,[0,200]]]) for(const x of xs) await shot(l,x,`l${l}-${String(x).padStart(3,'0')}`);
 // weapons in hand and firing
 for(const g of ['crossbow','pepper',null]){
   await p.evaluate(g=>{window.BB.start(1,{testMode:true,startX:30});window.BB.advance(30); if(g)window.BB.giveGun(g); window.BB.setInput({throw:true}); window.BB.advance(50)},g);
   await p.waitForTimeout(600); await p.screenshot({path:`${OUT}/gun-${g||'base'}.png`});
 }
 // pause / options
 await p.evaluate(()=>{window.BB.start(1,{testMode:true,startX:30});window.BB.setInput({pause:true});window.BB.advance(2);window.BB.setInput({})});
 await p.waitForTimeout(500); await p.screenshot({path:`${OUT}/pause.png`});
 console.log(errs.slice(0,20)); await b.close();
})();
