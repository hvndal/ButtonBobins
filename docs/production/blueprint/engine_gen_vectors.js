const {chromium}=require('playwright'); const fs=require('fs'),crypto=require('crypto');
const ROOT='/tmp/claude-0/s/310881475680/scratchpad/frozen';
const OUT='/tmp/claude-0/s/310881475680/scratchpad/blueprint/vectors.json';
const FIELDS=['x','y','vx','vy','grounded'];
const V=[];
// vector: {id, about, level, start, setup:[[fn,...args]], script:[{n,input?,record?:'end'|'each',fields?}]}
const S=(n,input,rec,fields)=>({n,input,record:rec,fields});
const MUST={"idle": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.vx']===0}", "run_accel": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.vx']>2.8}", "run_stop": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.vx']===0}", "turn_ground": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.dir']===-1}", "plant_thresholds": "r=>r.checks.some(k=>{const c=k.expect;return c['player.gait']==='plant'})", "bobbin_speed": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.vx']<2.6&&c['player.vx']>2.5}", "swap_cooldown": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.leader']==='bobbin'}", "swap_cooldown_ok": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.leader']==='button'}", "jump_full": "r=>r.checks.some(k=>{const c=k.expect;return c['player.y']>1.8})", "jump_tap": "r=>Math.max(...r.checks.map(k=>k.expect['player.y']))<0.8", "jump_release_30": "r=>Math.max(...r.checks.map(k=>k.expect['player.y']))<1.7", "jump_nofloat": "r=>Math.max(...r.checks.map(k=>k.expect['player.y']))<1.8", "jump_running": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.grounded']}", "air_release": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.vx']===0}", "air_turn": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.vx']<0}", "fall_cap": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.vy']===-10.26}", "fall_cap_down": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.vy']===-13.5}", "duck": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.duck']}", "headbutt_ground": "r=>r.checks.some(k=>{const c=k.expect;return c['player.headbutt.phase']==='recover'})", "headbutt_repeat_early": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.headbutt.phase']==='none'}", "headbutt_repeat_ok": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.headbutt.phase']==='lunge'}", "headbutt_air": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.headbutt.phase']==='none'&&c['player.headbuttsLeft']===0&&!c['player.grounded']}", "smash_crust": "r=>r.events.some(e=>e.type==='smash')", "bonk_wall": "r=>r.events.some(e=>e.type==='headbutt-bonk')", "shove_dish": "r=>r.events.some(e=>e.type==='shove')", "bobbin_refuse": "r=>r.events.some(e=>e.type==='headbutt-refused')", "flutter_cut": "r=>r.events.some(e=>e.type==='flutter')", "flutter_held": "r=>r.events.some(e=>e.type==='flutter')", "pounce_coral": "r=>r.events.some(e=>e.type==='bounce')", "pounce_coral_held": "r=>r.events.some(e=>e.type==='bounce'&&e.data.height===3.5)", "pounce_plain": "r=>r.events.some(e=>e.type==='pounce'&&!e.data.react)", "wall_kick": "r=>r.events.some(e=>e.type==='sfx')", "hazard_hits": "r=>r.events.some(e=>e.type==='restart')", "hazard_extrahit": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.bells']===4}", "pit_restart": "r=>r.events.some(e=>e.type==='restart'&&e.data.reason==='fall')", "checkpoint_light": "r=>r.events.some(e=>e.type==='checkpoint')", "flick_rate": "r=>r.events.some(e=>e.type==='shot')", "flick_first": "r=>r.events.some(e=>e.type==='shot')", "aim_up": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.aimDeg']===90}", "aim_diag": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.aimDeg']===55}", "aim_back_lock": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.aimSector']==='back'}", "aim_air_down": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.aimDeg']===-45}", "pepper_fire": "r=>r.events.some(e=>e.type==='shot')", "crossbow_fire": "r=>r.events.some(e=>e.type==='shot')", "ex_flick": "r=>r.events.some(e=>e.type==='ex')", "ex_flick_late": "r=>!r.events.some(e=>e.type==='ex')", "purr_dash_button": "r=>r.events.some(e=>e.type==='purr-dash-end')", "purr_dash_brake": "r=>r.events.some(e=>e.type==='purr-dash')", "purr_longpress": "r=>r.events.some(e=>e.type==='purr-dash')", "hush_creep": "r=>{const c=r.checks[r.checks.length-1].expect;return c['hush.x']===-14}", "hush_paused": "r=>{const c=r.checks[r.checks.length-1].expect;return c['hush.x']===-20}", "hush_leash": "r=>{const c=r.checks[r.checks.length-1].expect;return c['hush.gap']===30}", "camera_turn": "r=>{const c=r.checks[r.checks.length-1].expect;return c['camera.facing']==='left'}", "camera_jump": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.y']>1.5}", "camera_high": "r=>{const c=r.checks[r.checks.length-1].expect;return c['camera.bottom']>0}", "climb_camera": "r=>{const c=r.checks[r.checks.length-1].expect;return c['camera.bottom']>1}", "level_clear": "r=>r.events.some(e=>e.type==='clear')", "lob_throw_cube": "r=>r.events.some(e=>e.type==='throw')", "cube_forward": "r=>r.events.some(e=>e.type==='throw')", "cube_setdown": "r=>r.events.some(e=>e.type==='setdown')", "flick_kills_bunny": "r=>r.events.some(e=>e.type==='kill')", "touch_auto_pounce": "r=>r.events.some(e=>e.type==='auto-pounce')", "coyote_controller_12": "r=>r.checks.some(k=>{const c=k.expect;return c['player.vy']>5})", "coyote_controller_13": "r=>r.checks.every(k=>k.expect['player.vy']<0)", "buffer_controller_13": "r=>{const c=r.checks[r.checks.length-1].expect;return !c['player.grounded']}", "buffer_controller_14": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.grounded']}", "coyote_touch_14": "r=>r.checks.some(k=>{const c=k.expect;return c['player.vy']>5})", "coyote_touch_15": "r=>r.checks.every(k=>k.expect['player.vy']<0)", "buffer_touch_17": "r=>{const c=r.checks[r.checks.length-1].expect;return !c['player.grounded']}", "buffer_touch_18": "r=>{const c=r.checks[r.checks.length-1].expect;return c['player.grounded']}"};
const ALL0={left:false,right:false,up:false,down:false,jump:false,special:false,throwBtn:false,swap:false,pause:false,purr:false,aimLock:false};
const st=(startX,extra)=>Object.assign({startX},extra||{});
function v(id,about,script,o){V.push(Object.assign({id,about,level:99,start:st(10),setup:[],script},o||{}));}
const P=['player.x','player.y','player.vx','player.vy','player.grounded'];
const K=(...a)=>a;
// movement
v('idle','no input, stands; hush creeps',[S(60,{},'end',[...P,'hush.x','camera.x','camera.bottom','camera.lead'])]);
v('run_accel','right held from rest, per step',[S(14,{right:true},'each',['player.x','player.vx'])]);
v('run_stop','release after reaching run speed',[S(40,{right:true},'end',P),S(12,{right:false},'each',['player.x','player.vx','player.skid'])]);
v('turn_ground','instant turn on ground',[S(40,{right:true},'end',P),S(8,{right:false,left:true},'each',['player.x','player.vx','player.dir','player.skid'])]);
v('plant_thresholds','stick: 0.34 plant, 0.35 run, 0.30 stays run, 0.29 drops to plant, 0.11 still moving, 0.09 idle',
 [S(10,{axisX:0.34},'end',['player.x','player.vx','player.gait','player.dir']),S(20,{axisX:0.35},'end',['player.x','player.vx','player.gait']),S(10,{axisX:0.30},'end',['player.x','player.vx','player.gait']),S(20,{axisX:0.29},'end',['player.x','player.vx','player.gait']),S(5,{axisX:0.11},'end',['player.gait','player.vx']),S(5,{axisX:0.09},'end',['player.gait','player.vx'])]);
v('bobbin_speed','swap then run: 0.9x',[S(1,{swap:true},'end',['player.leader']),S(40,{swap:false,right:true},'end',['player.x','player.vx','player.leader'])]);
v('swap_cooldown','second press 23 steps after the first is ignored (24 steps = 0.2 s cooldown)',[S(1,{swap:true},'end',['player.leader']),S(22,{swap:false},'end',['player.leader']),S(1,{swap:true},'end',['player.leader']),S(1,{swap:false},'end',['player.leader'])]);
v('swap_cooldown_ok','second press 24 steps after first accepted',[S(1,{swap:true},'end',['player.leader']),S(23,{swap:false},'end',['player.leader']),S(1,{swap:true},'end',['player.leader'])]);
const J=['player.y','player.vy','player.grounded'];
v('jump_full','Jump held, standing',[S(100,{jump:true},'each',J)]);
v('jump_tap','Jump held 1 step (min cut after 6 steps)',[S(1,{jump:true},'each',J),S(60,{jump:false},'each',J)]);
v('jump_release_30','release at step 30',[S(30,{jump:true},'end',J),S(70,{jump:false},'each',J)]);
v('jump_nofloat','apexFloat off',[S(100,{jump:true},'each',J)],{start:st(10,{apexFloat:false})});
v('jump_running','run then jump held: airborne distance',[S(40,{right:true},'end',P),S(100,{jump:true},'each',['player.x','player.y','player.grounded'])]);
v('air_release','let go of stick mid-air (release decel)',[S(40,{right:true},'end',P),S(10,{jump:true},'end',P),S(40,{right:false},'each',['player.x','player.vx'])]);
v('air_turn','reverse mid-air',[S(40,{right:true},'end',P),S(10,{jump:true},'end',P),S(16,{right:false,left:true},'each',['player.x','player.vx'])]);
// fast fall
v('fall_cap','long fall, no stick',[S(100,{},'each',['player.y','player.vy'])],{setup:[K('placePlayer',20,30,0)]});
v('fall_cap_down','long fall, axisY 0.6 (fast-fall cap, below pounce threshold 0.8)',[S(100,{axisY:0.6},'each',['player.y','player.vy','player.pounce'])],{setup:[K('placePlayer',20,30,0)]});
// duck
v('duck','axisY 1 on ground halves hit height',[S(3,{axisY:1},'end',['player.duck','player.hitHeight','player.x'])]);
// headbutt
const H=['player.x','player.vx','player.action','player.headbutt.phase','player.headbutt.cooldownFrames','player.dodge'];
v('headbutt_ground','dash distance and follow phase',[S(1,{special:true},'each',H),S(50,{special:false},'each',H)]);
v('headbutt_repeat_early','press again at step 42: too soon (gap = max(cooldown 42, active+follow))',[S(1,{special:true}),S(40,{special:false}),S(1,{special:true},'end',H)]);
v('headbutt_repeat_ok','press again at step 43',[S(1,{special:true}),S(41,{special:false}),S(1,{special:true},'end',H)]);
v('headbutt_air','air: holds height, once per airtime',[S(20,{jump:true},'end',J),S(1,{special:true},'each',[...J,'player.x','player.headbuttsLeft']),S(30,{special:false},'each',[...J,'player.x']),S(20,{},'end',J),S(1,{special:true},'end',['player.headbutt.phase','player.headbuttsLeft','player.grounded'])]);
v('smash_crust','headbutt into crust at x 60',[S(1,{special:true}),S(40,{special:false},'end',['player.x','freeze.count','freeze.kind','freeze.total','cogs'])],{start:st(58.6)});
v('bonk_wall','headbutt into plain wall at x 80',[S(1,{special:true}),S(40,{special:false},'end',['player.x','player.vx','player.headbutt.phase'])],{start:st(78.6)});
v('shove_dish','headbutt shoves the floating dish',[S(1,{special:true}),S(60,{special:false},'end',['player.x','player.vx'])],{start:st(98.6),entsAfter:['dish1']});
v('bobbin_refuse','Bobbin special on ground refuses',[S(1,{swap:true}),S(30,{swap:false}),S(1,{special:true},'end',['player.headbutt.refuseFrames','player.vx','player.leader'])]);
v('flutter_cut','Bobbin air special with Jump released while rising: the jump cut (x0.45) also cuts the flutter',[S(1,{swap:true}),S(30,{swap:false}),S(30,{jump:true},'end',J),S(1,{special:true},'each',[...J,'player.flutter','player.fluttersLeft']),S(110,{special:false,jump:false},'each',[...J,'player.flutter'])]);
v('flutter_held','Bobbin air special with Jump held through the rise: full rise then hover',[S(1,{swap:true}),S(30,{swap:false}),S(30,{jump:true},'end',J),S(1,{special:true},'each',[...J,'player.flutter','player.fluttersLeft']),S(160,{special:false},'each',[...J,'player.flutter'])],{mustSee:'r=>Math.max(...r.checks.map(c=>c.expect["player.y"]))>3.4'});
// pounce
const PO=[...J,'player.pounce','player.x','player.pounceInCone','purr.banked'];
v('pounce_coral','jump then Down on springboard, jump not held',[S(30,{jump:true},'end',J),S(1,{jump:false,down:true},'each',PO),S(110,{down:false},'each',PO)],{start:st(20)});
v('pounce_coral_held','bounce with Jump held (higher)',[S(30,{jump:true},'end',J),S(1,{jump:false,down:true},'each',PO),S(6,{down:false}),S(150,{jump:true},'each',PO)],{start:st(20)});
v('pounce_plain','pounce on plain floor: bounce, no pip',[S(30,{jump:true},'end',J),S(1,{jump:false,down:true}),S(90,{down:false},'each',PO)],{start:st(270)});
// wall kick
v('wall_kick','start touching the tall wall (face x 120), jump, release, press again: kick (vx -6, facing flips, 18-step lock), stick held toward the wall',[S(20,{jump:true,right:true},'end',[...P,'player.dir']),S(1,{jump:false},'end',P),S(1,{jump:true},'each',[...P,'player.dir']),S(40,{right:true},'each',['player.x','player.vx','player.y','player.vy','player.dir'])],{start:st(119.6),mustSee:'r=>r.checks.some(c=>c.expect["player.vx"]<-5.9&&c.expect["player.dir"]===-1)'});
// hazard and health
const HP=['player.x','player.bells','hits','restarts','player.safe'];
v('hazard_hits','walk into hazard: 1.2 s grace between hits, third restarts',[S(40,{right:true},'end',HP),S(100,{},'end',HP),S(60,{},'end',HP),S(80,{},'end',HP),S(200,{},'end',HP)],{start:st(168.5)});
v('hazard_extrahit','extra hit assist: 4 bells',[S(1,{},'end',['player.bells','player.maxBells'])],{setup:[K('options',{extraHit:true}),K('restartAtCheckpoint')]});
v('pit_restart','fall in pit, restart at start point',[S(200,{right:true},'end',HP)],{start:st(385)});
v('checkpoint_light','night-light at x 1 lights and sets idx',[S(2,{},'end',['checkpoint.idx','checkpoint.x'])],{start:st(0.5)});
// flick and guns
const SH=['shots','gun','purr.banked'];
v('flick_rate','throw held 1 s: endless flick cadence',[S(120,{throwBtn:true},'end',['shots'])],{events:['shot']});
v('flick_first','one shot, trajectory',[S(1,{throwBtn:true},'end',['shots','player.aimDeg']),S(9,{throwBtn:false},'end',['shots'])],{world:true});
v('aim_up','stick up aims 90',[S(1,{axisY:-1},'end',['player.aimDeg','player.aimSector'])]);
v('aim_diag','stick diagonal up-right',[S(1,{axisX:0.7,axisY:-0.7},'end',['player.aimDeg','player.aimSector','player.vx'])]);
v('aim_back_lock','aimLock holds facing while stick turns gun',[S(1,{aimLock:true,left:true},'end',['player.dir','player.aimDeg','player.aimSector'])]);
v('aim_air_down','airborne soft down aims diagonal down',[S(20,{jump:true}),S(1,{axisX:0.6,axisY:0.6},'end',['player.aimDeg','player.aimSector'])]);
v('pepper_fire','pepper mill: 5 pellets, ammo',[S(1,{throwBtn:true},'end',['shots','gun']),S(119,{},'end',['gun'])],{setup:[K('giveGun','pepper')],world:true,events:['shot']});
v('crossbow_fire','crossbow cadence over 1 s',[S(120,{throwBtn:true},'end',['shots','gun'])],{setup:[K('giveGun','crossbow')],events:['shot']});
v('ex_flick','double tap throw with a pip (2nd press 30 steps later = exactly 0.25 s)',[S(1,{throwBtn:true}),S(29,{throwBtn:false}),S(1,{throwBtn:true},'end',['shots','purr.banked'])],{setup:[K('givePips',1)],events:['ex','shot']});
v('ex_flick_late','2nd press 31 steps later: no EX',[S(1,{throwBtn:true}),S(30,{throwBtn:false}),S(1,{throwBtn:true},'end',['shots','purr.banked'])],{setup:[K('givePips',1)],events:['ex','shot']});
// purr dash
const PD=['player.x','player.vx','purr.dashing','purr.dashFramesLeft','hush.x','hush.slack','player.safe','purr.banked'];
v('purr_dash_button','RT with full meter',[S(1,{purr:true},'end',PD),S(119,{purr:false},'end',PD),S(1,{},'end',PD),S(60,{},'each',['player.x','player.vx'])],{setup:[K('givePips',5)]});
v('purr_dash_brake','hold back during dash: brakes to run speed',[S(20,{purr:true},'end',PD),S(20,{purr:false,left:true},'end',PD)],{setup:[K('givePips',5)]});
v('purr_longpress','swap held to the 36th step starts the dash and undoes the swap',[S(35,{swap:true},'end',[...PD,'player.leader']),S(1,{},'end',[...PD,'player.leader'])],{setup:[K('givePips',5)]});
// hush
v('hush_creep','standing 3 s: creep 2 KL/s from -30',[S(360,{},'end',['hush.x','hush.gap'])],{start:st(10)});
v('hush_paused','pause-Hush assist freezes it',[S(360,{},'end',['hush.x','hush.gap'])],{start:st(10),setup:[K('options',{pauseHush:true})]});
v('hush_leash','placed far ahead: leash 30 KL behind',[S(1,{},'end',['hush.x','hush.gap'])],{setup:[K('placePlayer',100,0,0)]});
v('hush_contact','stand still until the Hush front reaches the hurt box: one bell lost',[S(1700,{},'end',['hush.x','hush.gap','player.bells','hits']),S(200,{},'end',['hush.x','hush.gap','player.bells','hits','player.safe'])],{mustSee:'r=>r.checks[r.checks.length-1].expect.hits>=1'});
for(const sp of [1,0.75,0.5]) v('game_speed_'+String(sp).replace('.','_'),'tickSeconds(1) at gameSpeed '+sp+': only the number of fixed steps changes',[{n:0,tickSeconds:1,record:'end',fields:['t','player.x']}],{setup:[['options',{gameSpeed:sp}]],mustSee:'r=>Math.abs(r.checks[0].expect.t-'+sp+')<0.01'});
// camera
v('camera_turn','lead mirrors after 0.2 s held, eases 0.6 s',[S(120,{right:true},'end',['camera.x','camera.lead','camera.facing']),S(22,{right:false,left:true},'end',['camera.x','camera.lead','camera.facing']),S(3,{},'each',['camera.x','camera.lead','camera.facing']),S(100,{},'end',['camera.x','camera.lead','camera.facing'])]);
v('camera_jump','vertical follow stays on floor line for a jump',[S(50,{jump:true},'end',['camera.bottom','player.y'])]);
v('camera_high','placed high: vertical follow',[S(5,{},'each',['camera.bottom','player.y'])],{setup:[K('placePlayer',20,8,0)]});
v('climb_camera','Level 2 climb camera at start and after a high placement',[S(1,{},'end',['camera.x','camera.bottom','camera.lead','player.x','player.y']),S(60,{},'end',['camera.x','camera.bottom','player.x','player.y'])],{level:2,start:{},setup:[K('placePlayer',5,12,0)]});
// clear
v('level_clear','run to the end of level 99: results',[S(100,{right:true},'end',['screen','results'])],{start:st(398.5)});
// options
v('lob_throw_cube','scoop a cube (Level 1, duck over it) and lob it',[S(30,{axisY:1},'end',['held','player.duck']),S(5,{axisY:0},'end',['held']),S(1,{up:true,throwBtn:true},'end',['held','thrown']),S(20,{up:false,throwBtn:false},'end',['thrown'])],{level:1,start:st(76.4)});
v('cube_forward','scoop and throw forward',[S(30,{axisY:1},'end',['held']),S(5,{axisY:0}),S(1,{throwBtn:true},'end',['thrown']),S(20,{throwBtn:false},'end',['thrown'])],{level:1,start:st(76.4)});
v('cube_setdown','duck again sets the cube down',[S(30,{axisY:1},'end',['held']),S(5,{axisY:0}),S(1,{axisY:1},'end',['held'])],{level:1,start:st(76.4)});
v('flick_kills_bunny','flick the napping bunny (hp 12 = 3 hits), hit-stop on kill',[S(120,{throwBtn:true},'end',['freeze.count','freeze.kind','freeze.total','t'])],{level:1,start:st(54),events:['shot','damage','kill','freeze'],entsAfter:['nap']});

function get(o,path){return path.split('.').reduce((a,k)=>a==null?a:a[k],o);}
async function run(b,vec){
 const p=await b.newPage({viewport:{width:1280,height:720}}); const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+ROOT+'/web-playtest/index.html'); await p.waitForFunction(()=>window.BB_BOOTED);
 const r=await p.evaluate(({vec,ALL0,getsrc})=>{
  const get=eval('('+getsrc+')');
  BB.start(vec.level,Object.assign({testMode:true},vec.start));
  for(const [fn,...a] of vec.setup){ if(BB[fn](...a)===false) throw new Error('setup '+fn); }
  BB.recordInputs(true); const t0=BB.state(); const out={initial:{x:t0.player.x,y:t0.player.y,hushX:t0.hush.x},checks:[]};
  let step=0; const evStart=BB.events.length;
  for(const seg of vec.script){
   if(seg.input) BB.setInput(seg.input);
   const snap=()=>{const s=BB.state();const e={};for(const f of seg.fields)e[f]=JSON.parse(JSON.stringify(get(s,f)===undefined?null:get(s,f)));out.checks.push({step,expect:e});};
   if(seg.tickSeconds){const f0=BB.world().frame;BB.tickSeconds(seg.tickSeconds);step+=BB.world().frame-f0;snap();}
   else if(seg.record==='each'){for(let i=0;i<seg.n;i++){BB.advance(1);step++;snap();}}
   else{BB.advance(seg.n);step+=seg.n;if(seg.record==='end')snap();}
  }
  out.events=BB.events.slice(evStart).map(e=>({t:e.t,type:e.type,data:e.data}));
  out.inputLog=BB.recordedLog().steps;
  if(vec.world) out.shots=BB.world().shots;
  if(vec.entsAfter) out.ents=Object.fromEntries(vec.entsAfter.map(id=>{const e=BB.ent(id);return[id,e&&{x0:e.x0,x1:e.x1,y0:e.y0,y1:e.y1,hp:e.hp,dead:!!e.dead}]}));
  return out;
 },{vec,ALL0,getsrc:get.toString()});
 await p.close(); if(errs.length) r.pageErrors=errs; return r;
}
async function findStep(b,start,setup,script,pred){
 const p=await b.newPage({viewport:{width:1280,height:720}});await p.goto('file://'+ROOT+'/web-playtest/index.html');await p.waitForFunction(()=>window.BB_BOOTED);
 const n=await p.evaluate(({start,script,pred})=>{BB.start(99,Object.assign({testMode:true},start));const f=eval(pred);let step=0;
  for(const [k,input] of script){if(input)BB.setInput(input);for(let i=0;i<(k||1000);i++){const s=BB.advance(1);step++;if(!k&&f(s))return step;}}return -1;},{start,script,pred});
 await p.close();return n;}
(async()=>{
 const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'});
 const A=await findStep(b,st(385),[],[[0,{right:true}]],'s=>!s.player.grounded');
 const L=await findStep(b,st(10),[],[[1,{jump:true}],[0,{jump:false}]],'s=>s.player.grounded');
 const C=['player.grounded','player.y','player.vy'];
 for(const [src,co,bu] of [['controller',12,14],['touch',14,18]]){
  const setup=[['setInputSource',src]];
  for(const [d,ok] of [[co,'valid'],[co+1,'invalid']]) v(`coyote_${src}_${d}`,`walk off the pit edge (first airborne step ${A}); jump pressed on step ${A-1+d}, ${d} steps after last grounded: ${ok}`,[S(A-1+d-1,{right:true},'end',C),S(1,{jump:true},'end',C),S(3,{},'end',C)],{start:st(385),setup});
  for(const [d,ok] of [[bu-1,'buffered'],[bu,'dropped']]) v(`buffer_${src}_${d}`,`tap jump, land on step ${L}; press again on step ${L-d} (${d} before landing): ${ok}`,[S(1,{jump:true}),S(L-d-2,{jump:false},'end',C),S(1,{jump:true},'end',C),S(d,{},'end',C),S(1,{},'end',C),S(2,{},'end',C)],{start:st(270),setup});
 }
 v('touch_auto_pounce','touch source: a jump over a coral surface (springboard) pounces by itself on the way down',[S(1,{jump:true},'end',J),S(110,{jump:false},'each',[...J,'player.pounce','purr.banked'])],{setup:[['setInputSource','touch']]});
 console.log('A',A,'L',L);
 const out=[];let bad=[];
 for(const vec of V){
  try{const a=await run(b,vec),c=await run(b,vec);
   if(JSON.stringify(a)!==JSON.stringify(c)){bad.push(vec.id+' nondeterministic');continue;}
   if(MUST[vec.id]&&!eval(MUST[vec.id])(a)){bad.push(vec.id+' mustSee failed');}
   if(!MUST[vec.id]&&!vec.mustSee){bad.push(vec.id+' has no mustSee');}
   if(vec.mustSee&&!eval(vec.mustSee)(a)){bad.push(vec.id+' mustSee failed');}
   out.push({id:vec.id,about:vec.about,level:vec.level,start:vec.start,setup:vec.setup,script:vec.script.map(s=>({steps:s.n,tickSeconds:s.tickSeconds,input:s.input||null,record:s.record||null})),...a});
  }catch(e){bad.push(vec.id+' '+e.message.split('\n')[0]);}
 }
 // pure save-merge rule vectors
 const p=await b.newPage();await p.goto('file://'+ROOT+'/web-playtest/index.html');await p.waitForFunction(()=>window.BB_BOOTED);
 const save=await p.evaluate(()=>{const d=BB_SAVE.defaults();const seq=[[1,{cogs:12,ribbons:['r2'],timeS:250.5,hits:3}],[1,{cogs:8,ribbons:['r1','r2'],timeS:300,hits:1}],[1,{cogs:20,ribbons:[],timeS:200.1234,hits:5}]];
  return seq.map(([n,r])=>({level:n,result:r,returned:BB_SAVE.recordClear(d,n,r),row:JSON.parse(JSON.stringify(d.levels[n])),unlocked2:BB_SAVE.isUnlocked(d,2,false),unlocked3:BB_SAVE.isUnlocked(d,3,false)}));});
 await b.close();
 const h=f=>crypto.createHash('sha256').update(fs.readFileSync(ROOT+'/'+f)).digest('hex');
 const p2=await (await chromium.launch({executablePath:'/opt/pw-browsers/chromium'})).newPage();await p2.goto('file://'+ROOT+'/web-playtest/index.html');await p2.waitForFunction(()=>window.BB_BOOTED);
 const geo=await p2.evaluate(()=>BB_LEVELS[99].entities);await p2.context().browser().close();
 fs.writeFileSync(OUT,JSON.stringify({level99:geo,meta:{source:'web-playtest run via window.BB in Chromium (each vector run twice, identical)',commit:'a224185e3ced2524a5674a15cb6ea86fa803c967',sha256:{'web-playtest/game.js':h('web-playtest/game.js'),'web-playtest/tuning.js':h('web-playtest/tuning.js'),'web-playtest/level99.js':h('web-playtest/level99.js'),'web-playtest/level1.js':h('web-playtest/level1.js')},
  fixedHz:120,dt:'1/120 s',units:'KL; x right, y UP, y = feet; velocity KL/s; 1 KL = 185.185 pt',viewport:'1280x720 (viewW 10.368 KL, viewH 5.832)',tolerance:0.0015,
  protocol:['BB.start(level,{testMode:true,...start})','apply setup calls in order (test hooks: placePlayer(x,y,vx): sets x,y,vx, vy=0, grounded=false, airKind fall, airF=1, camera NOT reset; setInputSource("touch"|"controller"), givePips(n), giveGun(id), options(obj), restartAtCheckpoint())','for each script segment: merge input into the persistent input state (keys not mentioned keep their value; setting left/right without axisX clears axisX override; down/axisY likewise), then run `steps` fixed steps; frozen hit-stop ticks do not count as steps','checks[].step = number of steps executed since start; state values are rounded to 3 decimals'],
  inputNotes:'axisX/axisY in [-1,1], +y is DOWN on the stick; down:true means axisY 1; up:true also sets jump unless throwBtn is held. Default input source is controller (coyote 12, buffer 14 steps); vectors with setup setInputSource touch use 14/18. inputLog[i] = [mask, axisX*1000, axisY*1000, throwDir] fed to executed step i+1 (the shape of Swift StepInput and recorded routes; use it instead of re-implementing script input).'},vectors:out,saveMerge:save},null,0));
 console.log(out.length,'ok',bad);
})();
