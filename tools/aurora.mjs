// node tools/aurora.mjs [index.html] [ścieżka do three.module.mjs w wersji r160]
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
Object.assign(c,{CITY_TILE:{concrete:3},STYLE3_KITS:{},outskirts(){},ZERO:new THREE.Matrix4(),
 paneCuts:{image:{width:512,data:new Uint8Array(512*384)}},chinaCuts:null});
runInNewContext(section('function cityModel(','// Jedna kolumna 0,5')+
 section('function cityKit(','// Midtown.')+section('function chipPane(','// Zachowaj model'),c);
for(const [name,w,h,d] of [['Zapora',5,2,1],['Dostawa',4,4,3],['Kosz',2,3,2]]){
 const o=c.obj(name);o.cx=1.65;o.cz=7.25;
 for(let i=0;i<w;i++)for(let j=0;j<h;j++)for(let k=0;k<d;k++)c.put(o,o.cx-w/4,o.cz-d/4,i,j,k);
 c.paneCuts.image.data.fill(0);
 c.STYLE3_KITS.city3.fit(o,{prop(o,mesh,x,z){
  const pos=mesh.geometry.attributes.position;
  for(let n=0;n<pos.count;n++){
   const X=x+pos.getX(n),Z=z+pos.getZ(n);
   assert(Math.abs(X-o.cx)<w/4&&Math.abs(Z-o.cz)<d/4&&pos.getY(n)>=0&&pos.getY(n)<h/2,name);
  }
  o.skin={prop:true,visible:true,ids:o.ids,left:o.ids.length,tile:[6,262,5,0],
   matrix:new THREE.Matrix4().makeTranslation(x,0,z),pool:{setMatrixAt(){},instanceMatrix:{}}};
 }});
 assert(o.skin.keepModel);
 for(const [j,i] of o.ids.entries()){
  c.chipPane(o.skin,i);
  assert.equal(o.skin.visible,j<o.ids.length-1);
  const x=Math.floor(2*(c.vx[i]-o.skin.matrix.elements[12])),z=Math.floor(2*(c.vz[i]-o.skin.matrix.elements[14]));
  assert(c.paneCuts.image.data[512*(262+z)+6+x]&(1<<Math.floor(c.vy[i]*2)));
 }
 console.log(name,o.ids.length,'OK');
}
Object.assign(c.CITY_TILE,{plain:0,glass:1,brick:2});
const kit=c.STYLE3_KITS.city3;
for(const style of [0,1,2]){
 const tower={facade:{x:13,z:-13,style,floors:7}};
 kit.fit(tower,{floors(o,{make}){
  for(const j of [0,1,6]){
   const g=make(j).mesh.geometry;
   assert(g.attributes.position.array.every(Number.isFinite));
   assert(g.attributes.nyAnchor.array.some((v,i)=>i%4===3&&v===10));
   g.computeBoundingBox();
   assert.equal(g.boundingBox.max.y>4,j===6);
  }
 }});
}
const shapes=[0xd63c3c,0x4aa05a,0xf2f2f2,0xf0c040].map(col=>kit.car(col).geometry.attributes.position.count);
assert.equal(new Set(shapes).size,4);
console.log('OK: Aurora facades, roof fixtures, glass and four vehicle silhouettes');
