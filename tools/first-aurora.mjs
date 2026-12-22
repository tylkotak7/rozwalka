import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){
 const start=html.indexOf(a),end=html.indexOf(b,start);
 assert(start>=0&&end>start,a);return html.slice(start,end);
}
const saved=new Map();
const storage={getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)};
const launch=part('const auroraKey=', 'let last=performance.now()')+
 part('if(firstVisit){','requestAnimationFrame(frame);');
const calls=[];
function boot(extra={}){
 const c={URLSearchParams,eaterLink:false,eater:false,selChar:'dzik',localStorage:storage,location:{hash:''},inviteCode:'',portalNick:false,storySeen:()=>false,loadStars:()=>({}),
 NET:{on:false},state:'play',window:{GAME_LANG:'pl'},P:{x:0,z:10,level:1},$:()=>({}),
 chooseCampaignCharacter:char=>calls.push(char),finishFlyover:()=>calls.push('skip'),
 showMenu:(view='mainMenu')=>calls.push(view),...extra};
 runInNewContext([part('function hasNick()', 'function showMenu('),part('function tutSeen()', 'function tutShow('),
 part('const coach={','function coachSay('),part('function coachFinishBasics()', 'function coachStarters('),
 part('function coachStart()', '// Miasto 2.0'),part('function startGame(m,free=false,',' clearImpact();'),
 'mode=selChar=m;roundFree=free;calls.push([mapId,m,free,coach.aurora].join());}',
 'function coachHide(){tip=""} function coachSay(icon,text){tip=text}',
 launch].join('\n'),Object.assign(c,{calls}));
 return c;
}
boot({inviteCode:'ABC'});boot({location:{hash:'#join'}});
assert.deepEqual(calls,['onlineMenu','mainMenu']);calls.length=0;
const c=boot();assert.deepEqual(calls,['city3,tornado,false,true']);
assert(html.includes('inAurora()?60:'));
c.coachStart();c.updCoach(.1);assert.match(c.tip,/małe rzeczy/);
c.P.level=2;c.updCoach(.1);assert.equal(c.tip,'');
c.startGame('tornado');c.coachStart();c.updCoach(.1);assert.equal(c.tip,'');
assert.equal(saved.get('rozwalka_tut'),'1');assert.equal(saved.get('rozwalka_coach'),undefined);
calls.length=0;boot();assert.deepEqual(calls,['mainMenu']);
saved.delete('rozwalka_aurora_intro_v1');
saved.set('rozwalka_nick','Kamil');
calls.length=0;
const returning=boot({loadStars:()=>({zakopane:3}),storySeen:()=>true});
assert.equal(returning.selChar,'dzik');assert.equal(returning.mode,'tornado');
assert.equal(saved.get('rozwalka_nick'),'Kamil');
boot();boot({location:{search:'?aurora'}});
boot({inviteCode:'ROOM',location:{search:'?aurora'}});
assert.deepEqual(calls,['city3,tornado,false,true','mainMenu','city3,tornado,false,true','onlineMenu']);
console.log('OK: new and returning players, one-time start, preview, invites, nickname and character');

const title={style:{}},banner={},view={style:{},classList:{add(name){view.added=name}}};
const scene={flyover:{age:0,intro:true},window:{GAME_LANG:'pl'},document:{hidden:false},
 reducedMotion:{matches:false},THREE:{MathUtils:{smoothstep:()=>0}},
 $:id=>id==='arrivalTitle'?title:id==='arrivalMode'?banner:view,
 finishFlyover(){scene.flyover=null}};
runInNewContext(part('function drawFlyover(elapsed)', ' const u=THREE.MathUtils.smoothstep(f.age')+'}',scene);
for(let i=1;i<=9;i++){
 scene.drawFlyover(.5);
 if(i>=4)assert.equal(title.textContent,String(Math.ceil(5-i*.5)));
}
scene.drawFlyover(.5);assert.equal(scene.flyover,null);
scene.flyover={age:2.6,intro:false};scene.drawFlyover(.1);assert.equal(scene.flyover,null);
scene.flyover={age:0,intro:true};scene.reducedMotion.matches=true;
scene.drawFlyover(.1);assert.equal(scene.flyover,null);
assert.equal(view.added,'counting');
console.log('OK: 5s intro, countdown, normal flyover and reduced motion');
