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
const launch=part('const firstVisit=', 'let last=performance.now()')+
 part('if(firstVisit){','requestAnimationFrame(frame);');
const calls=[];
function boot(extra={}){
 const c={localStorage:storage,location:{hash:''},inviteCode:'',portalNick:false,storySeen:()=>false,loadStars:()=>({}),
 NET:{on:false},state:'play',window:{GAME_LANG:'pl'},P:{x:0,z:10,level:1},$:()=>({}),
 chooseCampaignCharacter:char=>calls.push(char),finishFlyover:()=>calls.push('skip'),
 showMenu:(view='mainMenu')=>calls.push(view),...extra};
 runInNewContext([part('function hasNick()', 'function showMenu('),part('function tutSeen()', 'function tutShow('),
 part('const coach={','function coachSay('),part('function coachFinishBasics()', 'function coachStarters('),
 part('function coachStart()', '// Miasto 2.0'),part('function startGame(m,free=false,',' clearImpact();'),
 'mode=m;roundFree=free;calls.push([mapId,m,free,coach.aurora].join());}',
 'function coachHide(){tip=""} function coachSay(icon,text){tip=text}',
 launch].join('\n'),Object.assign(c,{calls}));
 return c;
}
boot({inviteCode:'ABC'});boot({location:{hash:'#join'}});boot({loadStars:()=>({zakopane:1})});
assert.deepEqual(calls,['onlineMenu','mainMenu','mainMenu']);calls.length=0;
const c=boot();assert.deepEqual(calls,['tornado','city3,tornado,false,true','skip']);
assert(html.includes('inAurora()?60:'));
c.coachStart();c.updCoach(.1);assert.match(c.tip,/małe rzeczy/);
c.P.level=2;c.updCoach(.1);assert.equal(c.tip,'');
c.startGame('tornado');c.coachStart();c.updCoach(.1);assert.equal(c.tip,'');
assert.equal(saved.get('rozwalka_tut'),'1');assert.equal(saved.get('rozwalka_coach'),'1');
calls.length=0;boot();assert.deepEqual(calls,['mainMenu']);
console.log('OK: Aurora first run, hints, retry, return, saves, invite and link');
