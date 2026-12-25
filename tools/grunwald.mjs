// node tools/grunwald.mjs [three.module.mjs]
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
const c={THREE,scene:new THREE.Scene(),groundTarget:null,plane:()=>{},nightLight:()=>{},pick:a=>a[0],
 P:{x:0,z:0,scale:1},reducedMotion:{matches:false},quality:3,playT:0,S:.5,MAXV:150000,
 objs:[],vx:[],vy:[],vz:[],vcol:[],vmat:[],vobj:[],alive:[],NV:0};
// Smok to model z Krakowa. Tu wystarczy atrapa z częściami, którymi rusza kod walki.
c.krkHeatU={value:0};c.krkTime={value:0};
c.krkDragonModel=()=>{const g=new THREE.Group();for(const n of ['szyja','glowa','szczeka','skrzydloL','skrzydloP','ogon1','ogon2','ogon3','powiekaL','powiekaP']){assert(html.includes(`'${n}'`)||html.includes(`'${n.slice(0,-1)}'+c`));const p=new THREE.Group();p.name=n;g.add(p);}return g;};
runInNewContext([part('const PLASTER=0,','\n'),part('const paint=(color,material)','\n'),
 part('function obj(name,minLevel','function house(x0,z0)'),
 part('function tree(x,z)','function bin('),part('function fence(x0,z0)','\n'),part('function hay(x0,z0)','\n'),
 part('const grLand=', '// ===== Wigilia: dane i klocki ====='),'buildGrunwald();this.battle=grBattle;'].join('\n'),c);
const mesh=c.scene.children[0].children.find(m=>m.isInstancedMesh);
for(const quality of [0,1,2,3])for(let n=0;n<80;n++){
 c.quality=quality;c.playT=n*.12;c.battle.frame();
 assert(mesh.count>200&&mesh.count<=mesh.instanceMatrix.count);
 assert(mesh.instanceMatrix.array.every(Number.isFinite));
}
assert.equal(c.battle.fires.length,5);
assert(c.NV<150000);
const palace=c.objs.filter(o=>['Wieża zamkowa','Skrzydło zamku','Krużganek'].includes(o.name));
assert.equal(palace.length,7);
const blocks=new Set();
for(const o of palace)for(const i of o.ids){
 const key=[c.vx[i],c.vy[i],c.vz[i]].join();
 assert(!blocks.has(key));blocks.add(key);
 assert(Math.abs(c.vz[i])<60);
}
assert(c.battle.guns.length===2);
console.log(c.NV,c.objs.length,mesh.count);
const noop=()=>{},button={};
let craters=0;
let hits=0,shots=0,roars=0,carts=0;
Object.assign(c,{netRemote:false,shake:0,noise:noop,playFx:()=>false,heroFx:noop,dinoRoar(){roars++},scatterT:0,mi:8,MISSIONS:Array(9).fill({name:'Smok'}),timeLeft:0,score:0,roundFree:false,toast:noop,popup:noop,
 $:()=>button,bossHitPlayer:noop,bossDebris:noop,strikeGround(){craters++},stampDamage:noop,thump:noop,dustBurst:noop,
 queueBoom(){shots++},query(x,z,r,cb){for(let i=0;i<c.NV;i++)if(Math.abs(c.vx[i]-x)<=r+1&&Math.abs(c.vz[i]-z)<=r+1)cb(i)},
 damageVoxel(i){if(c.objs[c.vobj[i]].name==='Wóz z zapasami')carts++;if(c.objs[c.vobj[i]].name==='Baszta')hits++}});
const b=c.battle;
c.mode='dzik';c.mi=0;c.MISSIONS[0]={name:'Siano'};
Object.assign(c.P,{x:44,z:42,dash:0,dir:0});
for(let i=0;i<60;i++)step(.1);
assert(b.troops.some(u=>u.down));assert.equal(b.dr.kills,0);assert.equal(c.score,0);
c.buildGrunwald();
const target=b.nearest();
Object.assign(c.P,{x:target[0],z:target[2],dash:0,dir:0});
step(.01);assert(b.dr.kills>0);
assert.equal(b.dr.state,'sleep');
const broken=b.dr.kills;
step(.01);assert.equal(b.dr.kills,broken);
assert(b.clearance(9,-39)>14);
const fallen=b.troops.find(u=>u.down);
c.P.x=44;c.P.z=42;fallen.delay=0;step(.1);
assert(fallen.march&&!fallen.down);
assert(b.camps.some(camp=>camp.red===fallen.red&&Math.hypot(fallen.x-camp.x,fallen.z-camp.z)<1));
for(const camp of b.camps)if(camp.red===fallen.red)camp.o.done=true;
fallen.down=true;fallen.delay=0;step(.1);assert(fallen.down);
c.mode='tornado';c.buildGrunwald();
const [tx,,tz]=b.nearest();
Object.assign(c.P,{x:tx,z:tz,scale:3,dash:1});
step(.02);
const lifted=b.troops.filter(u=>u.flight);
assert(lifted.length>0&&lifted.length<=14);
const soldier=lifted[0],kills=b.dr.kills;
Object.assign(c.P,{x:35,z:35,dash:0,scale:1});
for(let i=0;i<10;i++)step(.1);
assert(soldier.flight.y>1&&soldier.down&&!soldier.active);
assert.equal(b.dr.kills,kills);
for(let i=0;i<30;i++)step(.1);
assert(lifted.every(u=>!u.flight));
assert.equal(b.dr.kills,kills);
for(const camp of b.camps)camp.cd=0;
soldier.delay=0;step(.1);assert(soldier.march&&!soldier.down);
c.reducedMotion.matches=true;c.buildGrunwald();
const pos=b.nearest();Object.assign(c.P,{x:pos[0],z:pos[2]});step(.01);
assert(b.dr.kills>0&&!b.troops.some(u=>u.flight));
c.reducedMotion.matches=false;
c.mi=8;
function step(dt){
 b.update(dt);c.playT+=dt;b.frame();
 assert(mesh.count<=mesh.instanceMatrix.count);
 assert(mesh.instanceMatrix.array.subarray(0,mesh.count*16).every(Number.isFinite));
}
for(const mode of ['dzik','tornado']){
 c.mode=mode;c.buildGrunwald();Object.assign(c.P,{x:0,z:0,dir:Math.PI,dash:mode==='dzik'?1:0});
 assert.equal(b.dr.state,'sleep');
 roars=carts=0;step(.1);assert.equal(b.dr.state,'entrance');
 for(let i=0;i<51;i++)step(.1);
 assert.equal(roars,1);assert(carts>0);assert.equal(c.netRemote,false);
 assert.equal(b.dr.state,'aim');assert(b.burns.length>0);
 for(let i=0;i<150&&b.dr.state!=='ride';i++)step(.1);
 assert.equal(b.dr.state,'ride');assert.equal(b.dr.hp,0);assert(shots>3);
 Object.assign(c.P,{x:9,z:-31,dash:1});hits=0;craters=0;step(.2);assert(hits>0);assert(craters>0);assert(b.dr.y>5);
 c.P.dir=0;hits=0;step(.2);assert.equal(hits,0);
 assert(b.burns.length>0&&b.burns.length<=16);
 c.P.dash=0;step(.5);assert(hits>0);
 for(let j=0;j<13;j++)step(.5);
 assert.equal(b.burns.length,0);
}
c.roundFree=true;c.buildGrunwald();assert.equal(b.camps.length,12);assert.equal(b.burns.length,0);step(.1);assert.equal(b.dr.state,'ride');
Object.assign(c.P,{x:9,z:-39});step(.1);assert(b.dr.y>14);
assert.equal(b.guns.length,2);assert.equal(button.textContent,'Ogień');
console.log('OK: both characters, dragon, siege, fire direction, restart, free play');
