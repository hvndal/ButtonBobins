const {chromium}=require('playwright');
const out=process.argv[2];
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2});
 await p.goto('file:///home/user/ButtonBobins/web-playtest/index.html?test=1'); await p.waitForTimeout(800);
 for(const [lv,gun,name] of [[1,'pepper','pepper_ex'],[2,'crossbow','crossbow_ex'],[1,null,'flick_ex']]){
  const r=await p.evaluate(([lv,gun])=>{const B=window.BB;const N={throwBtn:false};B.start(lv,{testMode:true});B.setInput(N);B.advance(200);
   if(gun)B.giveGun(gun);B.givePips(2);const n0=B.events.length;
   const tap=()=>{B.setInput({throwBtn:true});B.advance(2);B.setInput(N);B.advance(2)};tap();tap();B.advance(8);
   return {ex:B.events.slice(n0).filter(e=>e.type==='ex'||e.type==='shot').map(e=>e.type+':'+e.gun),banked:B.state().purr.banked,card:B.state().card,screen:B.state().screen}},[lv,gun]);
  console.log(name,JSON.stringify(r)); await p.waitForTimeout(100); await p.screenshot({path:out+'/'+name+'.png'});
 }
 await b.close();
})();
