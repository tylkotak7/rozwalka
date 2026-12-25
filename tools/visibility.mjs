// node tools/visibility.mjs [index.html] [ścieżka do three.module.mjs w wersji r160]
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {runInNewContext} from 'node:vm';
const THREE=await import(process.argv[3]?pathToFileURL(process.argv[3]).href:'three');
assert.equal(THREE.REVISION,'160');
const source=readFileSync(process.argv[2]||'index.html','utf8');
function section(a,b){
 const start=source.indexOf(a),end=source.indexOf(b,start);
 assert(start>=0&&end>start,a);return source.slice(start,end);
}
const noop=()=>{},yes=()=>true,no=()=>false,vec=()=>new THREE.Vector3();
const c={NET:{on:false},reducedMotion:{matches:false},tuskCars:[],tossCar(t){t.dead=1},
 THREE,P:{},keys:{},input:{x:0,z:1},mode:'dzik',mapId:'zakopane',state:'play',flyover:null,cine:0,
 boar:new THREE.Group(),tor:new THREE.Group(),camera:new THREE.PerspectiveCamera(50,1,.1,320),
 sightRay:vec(),hiddenTarget:new THREE.Object3D(),pullField:{value:vec()},sightTint:{},windSheet:{},nightOn:false,
 reducedMotion:{matches:false},camYaw:0,camLook:vec(),camPos:vec(),camTarget:vec(),inAurora:no,ruins5:no,domed:no,deepDig:no,
 AUTO:4,freeZoom:null,ZOOMS:[1,1.45,1.95,2.5],follow:{speed:0,dash:0,distance:0,dx:0,dz:0},
 jumpCd:0,scatterT:0,slowT:0,blockMsgT:0,upgradeRange:1,ramT:0,toughHintT:0,shake:0,
 worldHalf:()=>60,isDemo:no,roundUpgrades:{},style3:yes,wading:no,jumpReady:no,growthTarget:()=>c.P.scale,
 eater:false,eatHop:()=>0,mutIs:()=>false,destructionLevel:()=>c.P.level,depthAt:()=>0,windReach:()=>6,AC:null,grid:new Map(),vx:[],vy:[],vz:[],vobj:[],alive:[],objs:[],
 deb:{count:0},bodyCrush:noop,gritty:()=>false,toast:noop,noise:noop,impactDust:noop,boarImpact:noop,haptic:noop,damageVoxel:()=>c.damage++,
 queryRubble:noop,breakV:i=>c.alive[i]=0,traffic:[],ppl:[],BN:0,aaaT:0,
 pplMesh:{instanceMatrix:{}},birdMesh:{instanceMatrix:{}},carVoice(){},smashCar:car=>car.dead=8
};
runInNewContext([
 section('const ck=(cx,cz)', '\n'),
 section('function facadeReach(', 'function updDebris('),
 section('function carGap(', 'const LANES='),
 section('function updLife(', '// ===== Misje'),
 section('function separateDino(', 'function dnPlayerHitsDino('),
 section('function followPlayer(', 'function updCamera('),
 section('function playerVisibility()', '\n}')+'\n}'
].join('\n')+'\nthis.cell=ck;',c);
function reset(){
 Object.assign(c.P,{x:0,z:0,px:0,pz:0,dir:0,spd:0,level:1,scale:1,dash:0,cd:0});
 c.ramT=0;c.damage=0;c.input.z=1;c.input.x=0;c.camYaw=0;c.mode='dzik';c.grid.clear();c.objs.length=0;c.traffic.length=0;
}
function wall(facade,z=1.5){
 c.objs.push({minLevel:5,facade});
 for(let i=0;i<21;i++){
  const x=(i-10)*.5;c.vx[i]=x;c.vy[i]=.25;c.vz[i]=z;c.alive[i]=1;c.vobj[i]=0;
  const key=c.cell(Math.floor(x),Math.floor(z));if(!c.grid.has(key))c.grid.set(key,[]);
  c.grid.get(key).push(i);
 }
}
for(const fps of [15,30,60,120]){
 for(const facade of [true,false]){
  reset();wall(facade);
  for(let i=0;i<fps;i++)c.updPlayer(1/fps);
  assert.equal(c.P.z,0);assert(c.damage>=3);
  reset();wall(facade);c.input.z=.15;
  for(let i=0;i<fps*4;i++)c.updPlayer(1/fps);
  assert.equal(c.P.z,0,'slow contact '+fps+' fps, facade='+facade);
  if(!facade)assert.equal(c.damage,0);
  c.input.z=-1;c.P.dir=Math.PI;c.updPlayer(1/fps);
  assert(c.P.z<0);
  reset();wall(facade);c.objs[0].minLevel=1;c.P.spd=6;
  c.updPlayer(1/fps);assert.equal(c.alive[10],0);
  reset();wall(facade);c.vy.fill(30);c.P.spd=6;
  c.updPlayer(1/fps);assert(c.P.z>0);
 }
}
// Szybkie auto dogania wolne na tym samym pasie i zwalnia, zamiast w nie wjechać.
{
 reset();c.P.x=c.P.px=400;c.P.z=c.P.pz=400;
 const lane={ax:'x',d:1,c:1.4},auto=(t,sp)=>({mesh:new THREE.Group(),lane,t,dead:0,sp,cur:sp});
 c.traffic=[auto(-30,7.5),auto(-20,5)];
 for(let i=0;i<600;i++){c.updLife(1/60);assert(c.traffic[1].t-c.traffic[0].t>3.9||c.traffic[1].t<c.traffic[0].t-20,'auta w sobie');}
}
for(const ax of ['x','z'])for(const d of [-1,1]){
 function car(side,along){
  const t={mesh:new THREE.Group(),lane:{ax,d,c:side},t:along*d,dead:0,sp:0,cur:0};
  c.traffic=[t];c.updLife(1/60);return t.dead>0;
 }
 reset();c.P.spd=6;c.P.level=2;c.P.dir=ax==='z'?0:Math.PI/2;
 assert(car(0,3.05));assert(!car(2.08,.65));assert(car(1.7,.65));
 const coord=ax==='z'?'z':'x';
 c.P.level=1;c.P[coord]=1;c.P['p'+coord]=.9;
 car(0,-.3);assert.equal(c.P[coord],1);
 c.P.spd=.5;assert(!car(0,4));assert.equal(c.P[coord],.9);
 c.P.dash=.3;c.P.spd=10;assert(car(0,4));
}
reset();
for(let i=0;i<8;i++){
 c.P.dir=i*Math.PI/4;
 const before={...c.P};
 for(const x of [0,.5,4]){
  const d={x,z:0};
  for(let n=0;n<60;n++)c.separateDino(d,2);
  assert(Math.abs(Math.hypot(d.x,d.z)-Math.max(x,2))<1e-6);
  assert.deepEqual(c.P,before);
 }
}
let frames=0,worst=0;
for(const mode of ['dzik','tornado'])for(const scale of (mode==='dzik'?[1,2.5,4.1]:[1,1.8]))
for(const [width,height] of [[320,740],[360,800],[412,915],[768,1024],[915,412]])
for(const zoom of (mode==='dzik'?[0,1,2,3,4]:[0,1,2,3]))for(let angle=0;angle<8;angle++){
 reset();c.mode=mode;c.innerHeight=height;c.zoomI=zoom;c.camYaw=angle*Math.PI/4;
 const w=mode==='tornado',actor=w?c.tor:c.boar;
 c.P.scale=scale;c.P.level=w?(scale>1?2:1):Math.min(6,Math.round(scale*2-1));
 actor.scale.set(scale,w?(3+scale*2.6)/5.6:scale,scale);
 c.camera.aspect=width/height;c.camera.updateProjectionMatrix();c.followPlayer(0,true);
 c.camera.position.copy(c.camPos);c.camera.lookAt(c.camLook);c.playerVisibility();
 const anchor=vec().set(0,actor.scale.y*(w?2.75:.91),0).project(c.camera);
 const mark=c.hiddenTarget.position.clone().project(c.camera);
 assert(c.hiddenTarget.visible);assert(Math.hypot(anchor.x-mark.x,anchor.y-mark.y)<1e-6);
 worst=Math.max(worst,Math.abs(anchor.x),Math.abs(anchor.y));
 assert(mark.z<anchor.z&&mark.z>-1);
 frames++;
}
assert(worst<1);assert.equal(frames,920);
for(const patch of [{state:'menu'},{state:'paused'},{flyover:{}},{cine:1},{mapId:'nevada',nev:{launch:true}}]){
 const saved={...c};
 Object.assign(c,patch);c.playerVisibility();assert(!c.hiddenTarget.visible);
 Object.assign(c,saved);
}
c.tor.visible=false;c.playerVisibility();assert(!c.hiddenTarget.visible);
console.log('OK: walls, traffic, dino separation, marker projection',frames,'views');
