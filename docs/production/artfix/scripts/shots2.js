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

 const seen=new Set(); const list=[];
 for(let l=1;l<=15;l++){
  const es=await p.evaluate(l=>{window.BB.start(l,{testMode:true,unlockAll:true});const out=[];for(const id of window.BB.entIds()){const e=window.BB.ent(id);out.push({id,k:e.k,skin:e.skin||e.art||e.type||'',x:e.x!==undefined?e.x:e.x0,y:e.y!==undefined?e.y:e.y0})}return out},l);
  for(const e of es){const key=e.k+':'+e.skin; if(seen.has(key)||!isFinite(e.x))continue; seen.add(key); list.push({l,...e,key});}
 }
 console.log(list.map(e=>`L${e.l} ${e.key} x=${e.x} y=${e.y}`).join('\n'));
 for(const e of list){
   await p.evaluate(e=>{window.BB.start(e.l,{testMode:true,unlockAll:true,startX:Math.max(0,e.x-6),startY:isFinite(e.y)&&e.y>4?e.y-2:0});window.BB.advance(40)},e);
   await p.waitForTimeout(700);
   await p.screenshot({path:`${OUT}/k-${String(list.indexOf(e)).padStart(3,'0')}-L${e.l}-${e.k}${e.skin?'_'+e.skin:''}.png`});
 }
 // projectiles in flight
 for(const g of ['base','crossbow','pepper']){
   await p.evaluate(g=>{window.BB.start(1,{testMode:true,startX:100});window.BB.advance(30);if(g!=='base')window.BB.giveGun(g);window.BB.setInput({throw:true});window.BB.advance(40)},g);
   await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/fire-${g}.png`});
   for(let i=1;i<3;i++){await p.evaluate(()=>window.BB.advance(5));await p.waitForTimeout(150);await p.screenshot({path:`${OUT}/fire-${g}-${i}.png`});}
 }
 console.log(errs.slice(0,20)); await b.close();
})();
