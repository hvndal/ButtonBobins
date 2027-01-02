const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const OUT=process.argv[2]; const URL='file:///home/user/ButtonBobins/web-playtest/index.html';
(async()=>{let b;try{b=await chromium.launch()}catch(e){b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'})}
const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2});
await p.goto(URL);await p.waitForFunction('window.BB_BOOTED');await p.waitForTimeout(2000);
await p.evaluate(()=>{window.BB.start(1,{testMode:true,startX:100});window.BB.advance(5);window.BB.placePlayer(window.BB.state().hush.x+4,0,0);window.BB.advance(60)});await p.waitForTimeout(900);
await p.screenshot({path:OUT+'/hush.png'});
console.log(await p.evaluate(()=>{const s=window.BB.state();return JSON.stringify({hush:s.hush,x:s.player&&s.player.x,screen:s.screen})}));
await b.close();})();
