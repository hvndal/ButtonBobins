const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const OUT=process.argv[2]; const URL='file:///home/user/ButtonBobins/web-playtest/index.html';
(async()=>{let b;try{b=await chromium.launch()}catch(e){b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'})}
const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:2,hasTouch:true,isMobile:true});const p=await c.newPage();
await p.goto(URL);await p.waitForFunction('window.BB_BOOTED');await p.waitForTimeout(2000);
const s=async n=>{await p.waitForTimeout(900);await p.screenshot({path:`${OUT}/${n}.png`})};
await p.evaluate(()=>{window.BB.start(1,{testMode:true,startX:100});window.BB.setInputSource('touch');window.BB.advance(30)});await s('touch-hud');
for(const l of [2,5,8,11,14]){await p.evaluate(l=>{window.BB.start(l,{testMode:true,unlockAll:true,startX:0});window.BB.advance(30)},l);await s('climbstart-L'+l);}
// flicked buttons in flight, shot by shot
for(const g of ['base','crossbow','pepper']){await p.evaluate(g=>{window.BB.start(1,{testMode:true,startX:120});window.BB.advance(20);if(g!=='base')window.BB.giveGun(g);window.BB.setInput({throwBtn:true});window.BB.advance(14)},g);await s('shot-'+g);}
await p.evaluate(()=>{window.BB.start(1,{testMode:true,startX:120});window.BB.setInput({throwBtn:false});window.BB.givePips(5);window.BB.advance(10);window.BB.setInput({purr:true});window.BB.advance(20)});await s('ex');
await b.close();})();
