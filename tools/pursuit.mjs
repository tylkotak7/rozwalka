// node tools/pursuit.mjs [three.module.mjs]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const THREE=await import(process.argv[2]?pathToFileURL(process.argv[2]).href:'three');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function part(a,b){
 const start=html.indexOf(a),end=html.indexOf(b,start);
 assert(start>=0&&end>start,a);return html.slice(start,end);
}
const noop=()=>{},P={level:1,scale:1.6,x:0,z:0,dir:0,dash:1};
const car={g:new THREE.Group(),on:true,x:4,z:0,dir:0,spd:0,red:{},blue:{}};
const c={TORNADO_POWER:[0,2,3,4],TORNADO_CARS:[0,1,3,5],objs:[],THREE,P,chasers:[car,{dead:30},{dead:30}],state:'play',mapId:'miasto',mode:'tornado',
 epi:null,eater:false,in2050:()=>false,eatDown:()=>false,chaseOn:false,chaseFled:false,chaseBreak:0,scatterT:0,hitCd:0,slowT:0,invulnT:0,hitsTaken:0,
 NET:{on:false},reducedMotion:{matches:false},flyingDragon:()=>false,clock:0,startChase(){c.chaseOn=true},
 updScatter:noop,wading:()=>false,isDemo:()=>false,S:.5,occ:new Map(),occKey:(x,y,z)=>x+','+y+','+z,alive:[],CHASE_LOOK:{miasto:{body:1,stripe:2,name:'Patrol'}},
 spawnRaw:noop,carWreck:()=>null,tossed:[],DN:8,dHead:1,GLASS:1,METAL:2,query:noop,strikeGround:noop,score:0,combo:0,
 comboT:0,maxCombo:0,popup:noop,thump:noop,haptic:noop,shake:0,toast:noop,noise:noop,heroFx:()=>true,playFx:()=>true,
 spawnChaser(v){v.on=true;v.g.visible=true;v.x=20;v.z=20}};
runInNewContext([part('const destructionLevel=', '\n'),part('const skyCars=[]','function smashCar(c)'),part('function smashChaser(','function scatterPlayer('),
 part('const chaseLim=','function chaseVisual(')].join('\n'),c);
c.updChase(.01);assert(!c.chaseOn&&!car.flying9);P.level=2;
for(let n=0;n<3;n++)c.liftCar9({mesh:new THREE.Mesh()});
assert(!c.canLift9());c.updChase(.01);assert(car.flying9);
c.smashCar=noop;
for(let i=0;i<120;i++){c.flyCars9(1/60);c.updChase(1/60)}
assert(car.g.position.y>3);assert.equal(c.hitsTaken,0);assert.equal(c.score,0);
for(let i=0;i<120;i++){c.flyCars9(1/60);c.updChase(1/60)}
assert(!car.on&&!car.flying9);assert.equal(c.score,1000);assert.equal(c.combo,1);
c.updChase(8);assert(car.on&&car.g.visible);assert.equal(car.g.rotation.x,0);
P.dash=0;c.hitCd=0;car.plan='gon';car.pt=9;car.x=1;car.z=0;c.updChase(.01);assert.equal(c.hitsTaken,1);
P.dash=1;c.updChase(.01);assert(car.flying9);
c.clearCars9();assert(!car.on&&!car.flying9);
c.NET.on=true;assert(!c.canLift9(true));c.NET.on=false;c.reducedMotion.matches=true;assert(!c.canLift9(true));
console.log('OK: full orbit, patrol lift, impact, reward, respawn, catch, reset and guards');
