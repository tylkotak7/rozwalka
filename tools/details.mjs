// node tools/details.mjs [index.html] [ścieżka do three.module.mjs w wersji r160]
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
const c={THREE,cityModels:new Map(),cityCutBox:null,tileCount:16,
 cityMaterial:()=>new THREE.MeshLambertMaterial(),vx:[],vy:[],vz:[],objs:[],
 obj(name){const o={name,ids:[]};c.objs.push(o);return o},
 put(o,x,z,i,j,k){o.ids.push(c.vx.length);c.vx.push(x+i*.5+.25);c.vy.push(j*.5+.25);c.vz.push(z+k*.5+.25)},
 paint:x=>x,pick:a=>a[0],S:.5,METAL:1,GLASS:2,WOOD:3,SNOW:4,LIGHT:5,PLASTER:6};
const line=name=>source.split('\n').find(l=>l.startsWith('function '+name+'('));
runInNewContext([section('function cityModel(','// Rozmiar piętra'),section('function bambooDetail(','function basicStreetModel'),
 line('bench'),line('lamp'),section('function kram(','function koksownik('),
 'bench(0,0);lamp(0,0);kram(0,0);',section('for(let n=0;n<44;n++){\n  const x=n<22','for(let i=0;i<8;i++){')].join('\n'),c);
const api={prop(o,mesh,x,z){
 const key=(a,b,d)=>[a,b,d].map(v=>Math.floor(2*v)).join();
 const ids=new Set(o.ids.map(i=>key(c.vx[i]-x,c.vy[i],c.vz[i]-z)));
 const {position,nyAnchor:a}=mesh.geometry.attributes;
 assert(position.array.every(Number.isFinite));
 const seen=new Set();
 for(let i=0;i<a.count;i++)seen.add(key(a.getX(i),a.getY(i),a.getZ(i)));
 assert.deepEqual(seen,ids,o.name);
}};
assert.equal(c.objs.length,47);
for(const o of c.objs)(o.name==='Bambus'?c.bambooDetail:c.poznanDetail)(o,api);
c.paneCuts={image:{width:256,data:new Uint8Array(256*384)}};
c.chinaCuts=null;c.revealProp=s=>s.visible=false;
runInNewContext(section('function chipPane(','// Zachowaj model'),c);
for(const o of c.objs){
 const s={prop:true,visible:true,ids:o.ids,left:o.ids.length,tile:[6,262,5,0],matrix:new THREE.Matrix4()};
 for(const i of o.ids){
  c.chipPane(s,i);
  assert.equal(s.visible,s.left>o.ids.length*.2);
  if(!s.visible)break;
 }
}
let windows=0;
const ctx=new Proxy({fillRect(x,y,w,h){if(w===3&&h===4)windows++}},{get:(t,k)=>t[k]||(()=>{})});
Object.assign(c,{skyline:{width:4096,height:512,getContext:()=>ctx},backdrop:{},skyColors:{poznan:{},rzym:{},grunwald:{}},horizonMap:null});
runInNewContext(section('function paintHorizon(','const skyUniforms='),c);
c.paintHorizon('rzym');c.paintHorizon('grunwald');assert.equal(windows,0);
c.paintHorizon('poznan');assert(windows>0);
console.log('OK: 47 models, voxel anchors, 80% damage, historical skylines');
