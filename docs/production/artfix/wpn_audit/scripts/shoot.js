const {chromium}=require('playwright');
const path='file:///home/user/ButtonBobins/web-playtest/index.html?test=1';
const out=process.argv[2];
(async()=>{
 let b; try{b=await chromium.launch()}catch(e){b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'})}
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2});
 await p.goto(path); await p.waitForTimeout(800);
 const errs=[];
 async function scene(level,gun,ex,name){
  await p.evaluate(([l])=>window.BB.start(l,{testMode:true}),[level]);
  await p.waitForTimeout(600);
  await p.evaluate(([g,ex])=>{const B=window.BB; for(let i=0;i<8;i++){B.setInput({jump:i%2===0});B.advance(30)} B.setInput({}); B.advance(120);
    if(g)B.giveGun(g); B.givePips(5); B.setInput({throwBtn:true}); B.advance(100);
    if(ex){B.setInput({});B.advance(40);B.setInput({throwBtn:true});B.advance(3);B.setInput({});B.advance(3);B.setInput({throwBtn:true});B.advance(8)}},[gun,ex]);
  await p.waitForTimeout(400);
  await p.screenshot({path:out+'/'+name+'.png'});
 }
 for(const a of [[1,null,false,'flick'],[1,'pepper',false,'pepper'],[1,'pepper',true,'pepper_ex'],[2,'crossbow',false,'crossbow'],[2,'crossbow',true,'crossbow_ex'],[1,null,true,'flick_ex']]) { try{await scene(...a)}catch(e){console.log(a[3],e.message.split('\n')[0])} }
 await b.close();
})();
