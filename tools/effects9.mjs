// node tools/effects9.mjs [three.module.mjs]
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
const rates=[],bass=[],P={dir:0,x:0,z:0,level:3,scale:1.5};
const ctx={THREE,P,mode:'tornado',materialSound(){},haptic(){},scene:new THREE.Scene(),NET:{on:false},scatterT:0,reducedMotion:{matches:false},
 flyingDragon:()=>false,STYLE3_KITS:{},mapId:'miasto',streetModels:{car:()=>new THREE.Mesh()},stat:{setMatrixAt(){}},ZERO:new THREE.Matrix4(),
 alive:[1,1],scoreVoxel(){ctx.points++},points:0,statDirty:false,fieldDirty:false,
 strikeGround(){ctx.dents=(ctx.dents||0)+1},spawnRaw(){},tossed:[],clock:0,dHead:1,DN:10,GLASS:1,METAL:2,
 query(){},smashCar(c){ctx.hits++;ctx.scene.remove(c.mesh)},hits:0,
 theme:{source:{playbackRate:{setTargetAtTime:v=>rates.push(v)}},bass:{gain:{setTargetAtTime:v=>bass.push(v)}}},
 AC:{currentTime:0},state:'play',musicLevel:()=>1,combo:0,
 objs:[],worldHalf:()=>80,camera:{aspect:.5},boarBody:new THREE.Group(),vcol:[0xffeeff]};
runInNewContext(part('const skyCars=[]','function smashCar(c)')+
 part('function comboHeat','async function syncTheme')+
 part('function wreckView9','function reportCamera')+
 part('const grit9=','function resetBoarGroundFx')+';this.grit=grit9;',ctx);
const o={ids:[0,1],parked:{c:0xff0000},cx:2,cz:0};
ctx.liftParked9(o);ctx.liftParked9(o);
assert.equal(ctx.points,2);assert.equal(ctx.scene.children.length,1);
for(let n=0;n<120;n++)ctx.flyCars9(1/60);
assert(ctx.scene.children[0].position.y>3);
for(let n=0;n<140;n++)ctx.flyCars9(1/60);
assert.equal(ctx.hits,1);assert.equal(ctx.dents,1);assert.equal(ctx.scene.children.length,0);
const car={mesh:new THREE.Mesh()};
ctx.liftCar9(car);ctx.clearCars9();assert.equal(car.flying9,false);
ctx.NET.on=true;assert(!ctx.canLift9());ctx.NET.on=false;
ctx.reducedMotion.matches=true;assert(!ctx.canLift9());
for(const combo of [0,4,5,8,15,0]){ctx.combo=combo;ctx.comboMusic9()}
assert.deepEqual(rates,[1,1.02,1.045,1.075,1]);assert.deepEqual(bass,[0,.8,1.6,2.6,0]);
ctx.combo=51;assert.equal(ctx.comboHeat(),4);
ctx.comboMultiplier=()=>5;ctx.comboMusic9();assert.equal(ctx.comboHeat(),5);assert.equal(bass.at(-1),4.6);
ctx.state='paused';ctx.comboMusic9();assert.equal(rates.at(-1),1);
ctx.state='play';delete ctx.comboMultiplier;ctx.combo=0;
assert.equal(ctx.wreckView9().target.x,0);
ctx.objs.push({broken:1,x0:5,x1:15,z0:2,z1:6},{broken:0,x0:-70});
assert.equal(ctx.wreckView9().target.x,10);
for(let n=0;n<50;n++){ctx.clock+=.1;ctx.catchGrit9(0)}
assert.equal(ctx.grit.count,24);
console.log('OK: orbit, scoring, reset, guards, music, camera, grit');
ctx.mode='dzik';ctx.hits=0;
const thrown={mesh:new THREE.Group()};
ctx.tossCar(thrown);ctx.tickToss(.17);
assert(thrown.mesh.position.z>0);
ctx.tickToss(.35);assert(thrown.mesh.position.y>3);
ctx.tickToss(.33);assert(thrown.mesh.position.z<0);
assert.equal(ctx.hits,1);assert(!thrown.flying9);
Object.assign(ctx,{inWater:()=>false,WOOD:3,LEAVES:5,WATER:9,SAND:7,
 vx:[2.6,5.2,7.8],vy:[0,0,0],vz:[0,0,0],vmat:[3,3,3],vobj:[0,0,0],objs:[{}],
 query(x,z,r,visit){for(let i=0;i<3;i++)visit(i)},burned:new Set(),damageVoxel(i){ctx.burned.add(i)}});
runInNewContext(part('const embers=[]','function explode(b)')+';this.blazes=embers;this.fireMesh=flames;',ctx);
ctx.kindle(0,0,0,0);
for(let i=0;i<5;i++)ctx.burnBlast(.3);
assert.equal(ctx.blazes.length,3);assert.equal(ctx.fireMesh.count,18);
assert(ctx.burned.has(0)&&ctx.burned.has(1)&&!ctx.burned.has(2));
ctx.burnBlast(7);assert.equal(ctx.fireMesh.count,0);
console.log('OK: tusk throw, fire propagation, damage, expiry');
